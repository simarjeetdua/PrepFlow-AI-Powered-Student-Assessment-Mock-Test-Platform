import { registerPerformanceTools } from "../tools/performanceTools.js";
import { registerPlannerTools } from "../tools/plannerTools.js";
import { registerStudentTools } from "../tools/studentTools.js";
import { registerTestGeneratorTools } from "../tools/testGeneratorTools.js";

import { startServer } from "./startServer.js";

startServer({
    name: "prepflow-database-server",
    description: "PrepFlow student, performance, planner and test tools",
    register: [
        registerStudentTools,
        registerPerformanceTools,
        registerPlannerTools,
        registerTestGeneratorTools,
    ],
});
