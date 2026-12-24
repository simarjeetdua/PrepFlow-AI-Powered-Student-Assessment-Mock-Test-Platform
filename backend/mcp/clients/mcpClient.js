import { randomBytes } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";

import { CONTEXT_META_KEY, signContext } from "../context.js";

const backendDirectory = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../.."
);

const SERVERS = ["databaseServer", "researchServer"];
const TOOL_TIMEOUT_MS = 30_000;

// Only this backend process and the MCP servers it starts know this key.
const contextSecret = randomBytes(32).toString("hex");

// The servers get only the settings they need. No user is named here:
// one server process handles every user, and each call says who it is for.
const serverEnvironment = () =>
    Object.fromEntries(
        Object.entries({
            NODE_ENV: process.env.NODE_ENV,
            MONGO_URI: process.env.MONGO_URI,
            TAVILY_API_KEY: process.env.TAVILY_API_KEY,
            MCP_CONTEXT_SECRET: contextSecret,
        }).filter(([, value]) => value !== undefined)
    );

const connections = new Map();

const connect = async (serverName) => {
    const client = new Client({ name: "prepflow-backend", version: "2.0.0" });

    // Start a new process on the next call if this one stops.
    client.onclose = () => connections.delete(serverName);

    await client.connect(
        new StdioClientTransport({
            command: process.execPath,
            args: [
                path.join(backendDirectory, "mcp", "servers", `${serverName}.js`),
            ],
            cwd: backendDirectory,
            env: serverEnvironment(),
            stderr: "inherit",
        })
    );

    const { tools } = await client.listTools();
    return { client, tools };
};

const getConnection = (serverName) => {
    if (!connections.has(serverName)) {
        const connection = connect(serverName).catch((error) => {
            connections.delete(serverName);
            throw error;
        });
        connections.set(serverName, connection);
    }

    return connections.get(serverName);
};

const findClient = async (toolName) => {
    for (const serverName of SERVERS) {
        const { client, tools } = await getConnection(serverName);
        if (tools.some((tool) => tool.name === toolName)) return client;
    }

    throw new Error(`Unknown MCP tool: ${toolName}`);
};

// Definitions are the same for every user.
export const getAvailableTools = async () => {
    const all = await Promise.all(SERVERS.map(getConnection));
    return all.flatMap(({ tools }) => tools);
};

/**
 * Run an MCP tool for the user in the trusted execution context.
 * Returns { success, data } or { success: false, error: { code, message } }.
 */
export const executeMcpTool = async (toolName, toolArguments, context) => {
    const client = await findClient(toolName);

    const result = await client.callTool(
        {
            name: toolName,
            arguments: toolArguments ?? {},
            _meta: { [CONTEXT_META_KEY]: signContext(context, contextSecret) },
        },
        { timeout: TOOL_TIMEOUT_MS }
    );

    const text = result.content
        .filter((item) => item.type === "text")
        .map((item) => item.text)
        .join("\n");

    try {
        return JSON.parse(text);
    } catch {
        // The SDK reports invalid arguments as plain text.
        return {
            success: false,
            error: { code: "INVALID_ARGUMENTS", message: text.slice(0, 1000) },
        };
    }
};

export const closeMcpClients = async () => {
    const open = [...connections.values()];
    connections.clear();

    await Promise.allSettled(
        open.map(async (connection) => (await connection).client.close())
    );
};
