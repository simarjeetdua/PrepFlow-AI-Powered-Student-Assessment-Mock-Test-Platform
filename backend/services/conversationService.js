import mongoose from "mongoose";

import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import UserMemory from "../models/UserMemory.js";
import ApiError from "../utils/ApiError.js";

const TITLE_LENGTH = 60;
const MAX_CONVERSATIONS = 100;
const PAGE_SIZE = 50;

export const makeTitle = (text) => {
    const clean = text.replace(/\s+/g, " ").trim();

    return clean.length > TITLE_LENGTH
        ? `${clean.slice(0, TITLE_LENGTH - 1).trimEnd()}…`
        : clean;
};

const requireObjectId = (id, message) => {
    // The type check also rejects query objects such as { "$ne": null }.
    if (typeof id !== "string" || !mongoose.isObjectIdOrHexString(id)) {
        throw new ApiError(message, 404);
    }
};

const formatConversation = (conversation) => ({
    id: conversation._id.toString(),
    title: conversation.title,
    lastMessageAt: conversation.lastMessageAt,
    createdAt: conversation.createdAt,
});

export const formatMessage = (message) => ({
    id: message._id.toString(),
    role: message.role,
    content: message.content,
    practiceTest: message.practiceTest?.testId
        ? {
              testId: message.practiceTest.testId.toString(),
              title: message.practiceTest.title,
          }
        : null,
    agents: message.agentRuns?.map((run) => run.agent) ?? [],
    createdAt: message.createdAt,
});

export const createConversation = async (userId, title = "New conversation") =>
    formatConversation(
        await Conversation.create({ user: userId, title: makeTitle(title) })
    );

// Someone else's conversation is reported exactly like a missing one,
// so nobody can find out which ids exist.
export const getConversation = async (userId, conversationId) => {
    requireObjectId(conversationId, "Conversation not found.");

    const conversation = await Conversation.findOne({
        _id: conversationId,
        user: userId,
    }).lean();

    if (!conversation) throw new ApiError("Conversation not found.", 404);
    return formatConversation(conversation);
};

export const getUserConversations = async (userId) => {
    const conversations = await Conversation.find({ user: userId })
        .sort({ lastMessageAt: -1 })
        .limit(MAX_CONVERSATIONS)
        .lean();

    return conversations.map(formatConversation);
};

// Newest page first; pass the oldest known message id as `before` for more.
export const getMessages = async (
    userId,
    conversationId,
    { before, limit = PAGE_SIZE } = {}
) => {
    await getConversation(userId, conversationId);

    const filter = { conversation: conversationId, user: userId };

    if (before !== undefined) {
        requireObjectId(before, "Message not found.");
        filter._id = { $lt: before };
    }

    const messages = await Message.find(filter)
        .sort({ _id: -1 })
        .limit(limit + 1)
        .lean();

    return {
        hasMore: messages.length > limit,
        messages: messages.slice(0, limit).reverse().map(formatMessage),
    };
};

export const saveMessage = async (userId, conversationId, message) => {
    // Updating first proves ownership, and that it was not deleted meanwhile.
    const conversation = await Conversation.findOneAndUpdate(
        { _id: conversationId, user: userId },
        { lastMessageAt: new Date() }
    );

    if (!conversation) throw new ApiError("Conversation not found.", 404);

    return formatMessage(
        await Message.create({
            ...message,
            conversation: conversationId,
            user: userId,
        })
    );
};

export const renameConversation = async (userId, conversationId, title) => {
    requireObjectId(conversationId, "Conversation not found.");

    if (typeof title !== "string" || !title.trim()) {
        throw new ApiError("Title is required.", 400);
    }

    const conversation = await Conversation.findOneAndUpdate(
        { _id: conversationId, user: userId },
        { title: makeTitle(title) },
        { returnDocument: "after" }
    ).lean();

    if (!conversation) throw new ApiError("Conversation not found.", 404);
    return formatConversation(conversation);
};

// Also removes the memories that were learned from this conversation.
export const deleteConversation = async (userId, conversationId) => {
    await getConversation(userId, conversationId);

    await Conversation.deleteOne({ _id: conversationId, user: userId });
    await Promise.all([
        Message.deleteMany({ conversation: conversationId, user: userId }),
        UserMemory.deleteMany({
            sourceConversation: conversationId,
            user: userId,
        }),
    ]);
};
