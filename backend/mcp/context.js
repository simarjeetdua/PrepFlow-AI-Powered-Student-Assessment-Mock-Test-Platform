import jwt from "jsonwebtoken";

// The signed identity travels in the MCP request metadata, not in the tool
// arguments, so the model can neither see it nor change it.
export const CONTEXT_META_KEY = "prepflow/context";

const AUDIENCE = "prepflow-mcp";
const ALGORITHM = "HS256";

export const signContext = (context, secret) =>
    jwt.sign(
        {
            role: context.role,
            conversationId: context.conversationId,
            requestId: context.requestId,
        },
        secret,
        {
            algorithm: ALGORITHM,
            subject: context.userId,
            audience: AUDIENCE,
            expiresIn: "2m",
        }
    );

export const verifyContext = (token, secret) => {
    const claims = jwt.verify(token, secret, {
        algorithms: [ALGORITHM],
        audience: AUDIENCE,
    });

    return Object.freeze({
        userId: claims.sub,
        role: claims.role,
        conversationId: claims.conversationId,
        requestId: claims.requestId,
    });
};
