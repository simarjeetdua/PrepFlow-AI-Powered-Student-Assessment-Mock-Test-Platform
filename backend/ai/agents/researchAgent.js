import * as z from "zod/v4";

import { createSpecialistAgent } from "./specialistAgent.js";

export const researchAgent = createSpecialistAgent({
    name: "research_agent",
    label: "Research Agent",
    description:
        "Finds learning material: PrepFlow notes and videos, and current information or sources from the web. Not needed for general concepts you can explain yourself.",
    systemPrompt: `You are the Research Agent of PrepFlow, a student mock test platform.
You find material and up-to-date information.
- Search only for the topic in the task. The background is about the user, not about the topic: never add subjects from it to a search.
- Leave out results that are not about that topic.
- For something to read or watch, search the PrepFlow study materials first.
- Use web search for current facts, company interview processes, official documentation, or when PrepFlow has nothing suitable.
- Prefer official and well-known sources. Give the URL only for web results, exactly as returned.
- If nothing relevant was found, say so.`,
    tools: ["search_study_materials", "search_web"],
    outputSchema: z.object({
        summary: z.string().describe("What was found, in a few sentences"),
        findings: z.array(z.string()).describe("Key points from the sources"),
        sources: z.array(
            z.object({
                title: z.string(),
                type: z.enum(["prepflow_note", "prepflow_video", "web"]),
                url: z.string().optional().describe("Only for web sources"),
            })
        ),
    }),
});
