import { runSupervisor } from "../ai/agents/supervisorAgent.js";
import AssistantConfig from "../models/AssistantConfig.js";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import MockTest from "../models/MockTest.js";
import Question from "../models/Question.js";
import StudyPlan from "../models/StudyPlan.js";
import UserMemory from "../models/UserMemory.js";
import { createExecutionContext } from "../utils/executionContext.js";

import { removeAssistantAvatar } from "./assistantConfigService.js";
import { buildAssistantContext } from "./contextService.js";
import {
    createConversation,
    getConversation,
    saveMessage,
} from "./conversationService.js";
import { scheduleMemoryExtraction } from "./memoryService.js";

/**
 * Handle one chat message from start to finish.
 * `user` must be req.student from the auth middleware.
 */
export const handleChatMessage = async ({
    user,
    conversationId,
    message,
    onEvent = () => {},
}) => {
    const userId = user._id.toString();

    const conversation = conversationId
        ? await getConversation(userId, conversationId)
        : await createConversation(userId, message);

    onEvent({ type: "conversation", conversation });

    const { history, userContext, background } = await buildAssistantContext({
        user,
        conversationId: conversation.id,
        message,
    });

    await saveMessage(userId, conversation.id, {
        role: "user",
        content: message,
    });

    const { reply, practiceTest, agentRuns } = await runSupervisor({
        message,
        history,
        userContext,
        background,
        context: createExecutionContext(user, conversation.id),
        onEvent,
    });

    const savedReply = await saveMessage(userId, conversation.id, {
        role: "assistant",
        content: reply,
        agentRuns,
        practiceTest: practiceTest ?? undefined,
    });

    void scheduleMemoryExtraction({
        userId,
        conversationId: conversation.id,
        message,
    });

    return { conversation, message: savedReply };
};

// Called when an account is deleted: nothing the assistant stored may stay.
export const deleteAssistantData = async (userId) => {
    await removeAssistantAvatar(userId);

    const practiceTests = await MockTest.distinct("_id", {
        generatedFor: userId,
    });

    await Promise.all([
        AssistantConfig.deleteMany({ user: userId }),
        Conversation.deleteMany({ user: userId }),
        Message.deleteMany({ user: userId }),
        UserMemory.deleteMany({ user: userId }),
        StudyPlan.deleteMany({ user: userId }),
        Question.deleteMany({ mockTest: { $in: practiceTests } }),
        MockTest.deleteMany({ _id: { $in: practiceTests } }),
    ]);
};
