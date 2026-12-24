import { randomUUID } from "node:crypto";

/**
 * Who an AI request runs for.
 * `user` must be req.student, which the auth middleware loaded from the
 * verified JWT. Never build this from the request body or from chat text.
 */
export const createExecutionContext = (user, conversationId) =>
    Object.freeze({
        userId: user._id.toString(),
        role: user.role,
        conversationId: conversationId.toString(),
        requestId: randomUUID(),
    });
