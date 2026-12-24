import mongoose from "mongoose";

import { CONTEXT_META_KEY, verifyContext } from "../context.js";

// An error whose message is safe to show to the model and the user.
export class ToolError extends Error {
    constructor(message, code = "TOOL_ERROR") {
        super(message);
        this.code = code;
    }
}

let connectionPromise;

const connectDatabase = async () => {
    if (mongoose.connection.readyState === 1) return;

    if (!process.env.MONGO_URI) {
        throw new Error("MONGO_URI is missing");
    }

    connectionPromise ??= mongoose
        .connect(process.env.MONGO_URI)
        .finally(() => {
            connectionPromise = null;
        });

    await connectionPromise;
};

// Every tool call must carry an identity signed by the backend.
const readContext = (request) => {
    try {
        const context = verifyContext(
            request.mcpReq._meta?.[CONTEXT_META_KEY],
            process.env.MCP_CONTEXT_SECRET
        );

        if (!mongoose.isValidObjectId(context.userId)) {
            throw new Error("Invalid user id");
        }

        return context;
    } catch {
        throw new ToolError(
            "A verified user is required to use this tool.",
            "UNAUTHENTICATED"
        );
    }
};

const toResponse = (payload, isError = false) => ({
    content: [{ type: "text", text: JSON.stringify(payload) }],
    isError,
});

/**
 * Register a tool whose handler receives (args, context).
 * context.userId is verified; handlers must use it for every user query.
 */
export const registerTool = (
    server,
    name,
    { description, inputSchema, readOnly = true, usesDatabase = true },
    handler
) => {
    server.registerTool(
        name,
        {
            description,
            inputSchema,
            annotations: { readOnlyHint: readOnly },
        },
        async (args, request) => {
            try {
                const context = readContext(request);
                if (usesDatabase) await connectDatabase();

                return toResponse({
                    success: true,
                    data: await handler(args, context),
                });
            } catch (error) {
                const isSafe = error instanceof ToolError;

                // stdout belongs to the MCP protocol, so logs go to stderr.
                if (!isSafe) console.error(`Tool ${name} failed:`, error);

                return toResponse(
                    {
                        success: false,
                        error: {
                            code: isSafe ? error.code : "INTERNAL_ERROR",
                            message: isSafe
                                ? error.message
                                : "This information could not be loaded.",
                        },
                    },
                    true
                );
            }
        }
    );
};
