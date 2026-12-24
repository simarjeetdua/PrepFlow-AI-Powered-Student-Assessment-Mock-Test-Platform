import express from "express";

import {
    addConversation,
    chatWithAI,
    editAssistantConfig,
    editConversation,
    editMemory,
    listConversations,
    listMemories,
    readAssistantConfig,
    readConversation,
    removeAllMemories,
    removeAvatar,
    removeConversation,
    removeMemory,
    streamChatWithAI,
    uploadAvatar,
} from "../controllers/aiController.js";
import { protect } from "../middleware/authMiddleware.js";
import { avatarUpload } from "../middleware/avatarUploadMiddleware.js";

const router = express.Router();

// Every AI route needs a verified login.
router.use(protect);

router.post("/chat", chatWithAI);
router.post("/chat/stream", streamChatWithAI);

router.route("/conversations").get(listConversations).post(addConversation);
router
    .route("/conversations/:id")
    .get(readConversation)
    .patch(editConversation)
    .delete(removeConversation);

router.route("/memories").get(listMemories).delete(removeAllMemories);
router.route("/memories/:id").patch(editMemory).delete(removeMemory);

router.route("/assistant").get(readAssistantConfig).put(editAssistantConfig);
router
    .route("/assistant/avatar")
    .post(avatarUpload, uploadAvatar)
    .delete(removeAvatar);

export default router;
