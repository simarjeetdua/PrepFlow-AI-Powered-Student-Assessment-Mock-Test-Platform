import { TavilySearch } from "@langchain/tavily";
import * as z from "zod/v4";

import Note from "../../models/Note.js";
import VideoLesson from "../../models/VideoLesson.js";

import { escapeRegex } from "./resultHelpers.js";
import { ToolError, registerTool } from "./toolKit.js";

const MAX_MATERIALS = 10;

const formatMaterial = ({ title, subject, description }) => ({
    title,
    subject,
    description,
});

// Published notes and videos that match any word of the query.
export const findStudyMaterials = async (query) => {
    const words = query
        .split(/[\s,]+/)
        .filter((word) => word.length > 1)
        .slice(0, 8)
        .map(escapeRegex);

    if (words.length === 0) return { notes: [], videos: [] };

    const pattern = new RegExp(words.join("|"), "i");
    const find = (model) =>
        model
            .find({
                isPublished: true,
                $or: [
                    { title: pattern },
                    { subject: pattern },
                    { description: pattern },
                ],
            })
            .select("title subject description")
            .sort({ createdAt: -1 })
            .limit(MAX_MATERIALS)
            .lean();

    const [notes, videos] = await Promise.all([find(Note), find(VideoLesson)]);

    return {
        notes: notes.map(formatMaterial),
        videos: videos.map(formatMaterial),
    };
};

export const registerResearchTools = (server) => {
    registerTool(
        server,
        "search_study_materials",
        {
            description:
                "Search the notes (PDF) and video lessons published on PrepFlow by subject or topic. Use when the user wants something to read or watch.",
            inputSchema: z.object({
                query: z
                    .string()
                    .min(2)
                    .max(200)
                    .describe("Subject or topic, for example 'SQL joins'"),
            }),
        },
        ({ query }) => findStudyMaterials(query)
    );

    registerTool(
        server,
        "search_web",
        {
            description:
                "Search the web for current information or sources: recent releases, company interview processes, official documentation. Never include personal details of the user in the query.",
            inputSchema: z.object({
                query: z.string().min(2).max(300).describe("The search query"),
            }),
            usesDatabase: false,
        },
        async ({ query }) => {
            if (!process.env.TAVILY_API_KEY) {
                throw new ToolError(
                    "Web search is not configured.",
                    "NOT_CONFIGURED"
                );
            }

            const tavily = new TavilySearch({
                maxResults: 5,
                tavilyApiKey: process.env.TAVILY_API_KEY,
            });
            const response = await tavily.invoke({ query });

            if (!Array.isArray(response?.results)) {
                throw new ToolError("The web search failed.", "SEARCH_FAILED");
            }

            return {
                query,
                results: response.results.map((item) => ({
                    title: item.title,
                    url: item.url,
                    content: item.content?.slice(0, 1200) ?? "",
                })),
            };
        }
    );
};
