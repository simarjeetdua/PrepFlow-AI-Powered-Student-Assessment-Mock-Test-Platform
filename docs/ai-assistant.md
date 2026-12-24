# AI assistant

A personal assistant inside the PrepFlow chat. Every user has their own assistant name, avatar, style, conversations and memories.

## How a message is answered

```
React chat ── POST /api/ai/chat/stream (JWT) ──> protect ──> aiController
                                                                 │
                                         assistantService: load settings, history, memories
                                                                 │
                                                        Supervisor Agent ──> answers directly
                                                                 │
      ┌──────────────┬──────────────────┬────────────────────────┼──────────────────┐
   Student        Research         Performance                Planner         Test Generator
      └──────────────┴──────────────────┴────────────────────────┴──────────────────┘
                                                                 │
                                          MCP client ──> database / research MCP servers
```

1. The Supervisor answers simple questions itself and delegates the rest.
2. Agents that analyse run before agents that build (Planner, Test Generator), which receive their findings.
3. The Supervisor combines the results and streams one answer.
4. The messages are saved. Facts worth remembering are extracted after the answer was sent.

Limits against loops: 4 rounds, 5 delegations and 2 runs per agent for each message. Specialists cannot call other agents.

| Agent | MCP tools |
| --- | --- |
| Student | `get_my_profile`, `get_my_mock_test_history`, `get_my_available_mock_tests`, `get_my_recent_activity` |
| Performance | `get_my_performance`, `get_my_performance_by_subject`, `get_my_missed_questions` |
| Planner | `get_my_planning_context`, `get_my_study_plan`, `save_my_study_plan` |
| Test Generator | `get_my_test_generation_context`, `save_my_practice_test` |
| Research | `search_study_materials`, `search_web` |

The model never decides to write data. An agent returns a validated result, and code saves it.

## Identity and privacy

- The user comes from the login JWT (`req.student`). User IDs in a message, body or URL are ignored.
- `createExecutionContext` builds a frozen context for each request. Nothing about a user is stored globally or in environment variables.
- Each MCP call carries that context as a token that expires after 2 minutes. It is signed with a random secret created when the backend starts and shared only with its MCP processes. Calls without a valid token are refused.
- Tool inputs have no user ID, so the model has nothing to change.
- Every database query on conversations, messages, memories, settings and plans filters by the owner. Another user's ID gives 404.
- Practice tests have `generatedFor` set and are visible only to that user.
- Custom instructions and memories are given to the model as preferences. They cannot change access, because access is not decided by the model.
- Memories that look like passwords, keys, contact details or ID numbers are rejected.

## Practice tests

A second model call solves each new question without seeing the answer. A question is kept only if that call finds exactly one correct option and it matches. This removes most wrong or ambiguous questions, not all, so the test description says it was written by AI.

## Data

New collections: `conversations`, `messages`, `usermemories`, `assistantconfigs`, `studyplans`. `mocktests` has one new optional field, `generatedFor`. Existing data needs no migration.

- Deleting a conversation deletes its messages and the memories learned from it. Memories the user edited are kept.
- Deleting a user in the admin panel deletes all of their assistant data, including the avatar and practice tests.

## API

All routes start with `/api/ai` and need `Authorization: Bearer <token>`.

| Route | Purpose |
| --- | --- |
| `POST /chat`, `POST /chat/stream` | Send `{ message, conversationId? }`. Without an ID a conversation is created. |
| `GET, POST /conversations` | List or create |
| `GET, PATCH, DELETE /conversations/:id` | Messages (`?before=<messageId>` for older ones), rename, delete |
| `GET, DELETE /memories` | List or delete all |
| `PATCH, DELETE /memories/:id` | Edit or delete one |
| `GET, PUT /assistant` | Name, personality, response style, language, custom instructions |
| `POST, DELETE /assistant/avatar` | Avatar: JPG, PNG or WebP, up to 2 MB, form field `avatar` |

`/chat/stream` sends server-sent events: `conversation`, `agent` (`started`, `success`, `error`), `token`, `reset` (discard the text so far), then `done` or `error`.

## Setup

1. Copy `backend/.env.example` to `backend/.env` and fill it in. `MCP_STUDENT_ID` is no longer used.
2. Run `npm install` and `npm start` in `backend`. It starts the MCP servers itself.
3. Run `npm install` and `npm run dev` in `frontend`.

`npm run mcp:check -- <email>` in `backend` calls the MCP tools as one user and prints what they return.

## Extending

- **Language, personality or style**: add it to `backend/config/assistantOptions.js` and `frontend/src/utils/assistantOptions.js`.
- **MCP tool**: register it in `backend/mcp/tools` with `registerTool`, then list it in the `tools` of an agent. Take the user from the handler's second argument, never from the input.
- **Agent**: create it with `createSpecialistAgent`, add it to `specialists` in `supervisorAgent.js`, and add its progress label to `AGENT_ACTIVITY` in the frontend options.
