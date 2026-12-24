import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";

export const startServer = ({ name, description, register }) => {
    void serveStdio(() => {
        const server = new McpServer({ name, version: "2.0.0", description });

        register.forEach((registerTools) => registerTools(server));
        return server;
    });

    // The backend owns this process: stop when it goes away.
    process.stdin.on("close", () => process.exit(0));
    console.error(`${name} started`);
};
