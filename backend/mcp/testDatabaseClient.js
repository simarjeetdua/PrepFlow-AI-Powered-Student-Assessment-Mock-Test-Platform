// Manual check of the read-only MCP tools for one account:
//   npm run mcp:check -- student@example.com
import "dotenv/config";

import mongoose from "mongoose";

import Student from "../models/Student.js";
import { createExecutionContext } from "../utils/executionContext.js";

import {
    closeMcpClients,
    executeMcpTool,
    getAvailableTools,
} from "./clients/mcpClient.js";

const toolCalls = [
    ["get_my_profile", {}],
    ["get_my_mock_test_history", { limit: 5 }],
    ["get_my_available_mock_tests", { onlyUnattempted: true }],
    ["get_my_recent_activity", { days: 30 }],
    ["get_my_performance", {}],
    ["get_my_performance_by_subject", {}],
    ["get_my_missed_questions", { limit: 5 }],
    ["get_my_planning_context", {}],
    ["get_my_study_plan", {}],
    ["get_my_test_generation_context", {}],
    ["search_study_materials", { query: "DBMS" }],
];

const main = async () => {
    const email = process.argv[2]?.trim().toLowerCase();
    if (!email) throw new Error("Usage: npm run mcp:check -- <account email>");

    await mongoose.connect(process.env.MONGO_URI);
    const user = await Student.findOne({ email });
    if (!user) throw new Error("No account has that email.");

    const tools = await getAvailableTools();
    console.log(tools.map((tool) => `- ${tool.name}`).join("\n"));

    const context = createExecutionContext(user, "manual-check");

    for (const [name, toolArguments] of toolCalls) {
        const result = await executeMcpTool(name, toolArguments, context);
        console.log(`\n--- ${name}\n${JSON.stringify(result, null, 2)}`);
    }
};

try {
    await main();
} catch (error) {
    console.error(error.message);
    process.exitCode = 1;
} finally {
    await closeMcpClients();
    await mongoose.disconnect();
}
