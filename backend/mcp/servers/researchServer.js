import { registerResearchTools } from "../tools/researchTools.js";

import { startServer } from "./startServer.js";

startServer({
    name: "prepflow-research-server",
    description: "PrepFlow study material and web search tools",
    register: [registerResearchTools],
});
