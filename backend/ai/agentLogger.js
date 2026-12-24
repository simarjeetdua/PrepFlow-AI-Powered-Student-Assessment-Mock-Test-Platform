/**
 * One JSON line per agent run. Messages and results are left out,
 * because logs must not contain what users write or their data.
 */
export const logAgentRun = (context, run) => {
    console.log(
        JSON.stringify({
            type: "agent_run",
            requestId: context.requestId,
            conversationId: context.conversationId,
            userId: context.userId,
            ...run,
        })
    );
};
