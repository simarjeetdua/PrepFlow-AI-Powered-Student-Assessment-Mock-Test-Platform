import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
} from "react";

import aiService, { getErrorMessage } from "../services/aiService";
import { AGENT_ACTIVITY, DEFAULT_CONFIG } from "../utils/assistantOptions";

const ChatContext = createContext(null);

/**
 * Chat state of the signed-in user. It is mounted inside the dashboard
 * layout, so signing out removes it and the next user starts empty.
 */
export const ChatProvider = ({ children }) => {
    const [config, setConfig] = useState(DEFAULT_CONFIG);
    const [conversations, setConversations] = useState([]);
    const [conversationsError, setConversationsError] = useState("");

    const [conversation, setConversation] = useState(null);
    const [messages, setMessages] = useState([]);
    const [hasMore, setHasMore] = useState(false);
    const [loadingMessages, setLoadingMessages] = useState(false);

    // null while idle; otherwise { text, activity } of the answer in progress.
    const [pending, setPending] = useState(null);

    const refreshConversations = useCallback(async () => {
        try {
            setConversations(await aiService.getConversations());
            setConversationsError("");
        } catch (error) {
            setConversationsError(
                getErrorMessage(error, "Your conversations could not be loaded.")
            );
        }
    }, []);

    useEffect(() => {
        aiService
            .getConfig()
            .then(setConfig)
            .catch((error) =>
                console.error("Assistant settings failed to load:", error.message)
            );

        // eslint-disable-next-line react-hooks/set-state-in-effect -- state is set after the request
        refreshConversations();
    }, [refreshConversations]);

    const addError = (content) =>
        setMessages((current) => [
            ...current,
            { id: `error-${Date.now()}`, role: "assistant", content, isError: true },
        ]);

    const sendMessage = async (text) => {
        const content = text.trim();
        if (!content || pending || loadingMessages) return;

        setMessages((current) => [
            ...current,
            { id: `local-${Date.now()}`, role: "user", content },
        ]);
        setPending({ text: "", activity: "Thinking" });

        const handleEvent = (event) => {
            if (event.type === "conversation") {
                setConversation(event.conversation);
            } else if (event.type === "token") {
                setPending((current) => ({
                    ...current,
                    text: current.text + event.text,
                }));
            } else if (event.type === "reset") {
                setPending((current) => ({ ...current, text: "" }));
            } else if (event.type === "agent") {
                setPending((current) => ({
                    ...current,
                    activity:
                        event.state === "started"
                            ? AGENT_ACTIVITY[event.agent]
                            : "Putting it together",
                }));
            }
        };

        try {
            const answer = await aiService.streamMessage({
                message: content,
                conversationId: conversation?.id,
                onEvent: handleEvent,
            });
            setMessages((current) => [...current, answer]);
        } catch (error) {
            addError(
                error instanceof TypeError
                    ? "Could not reach the server. Check your connection and try again."
                    : error.message
            );
        } finally {
            setPending(null);
            refreshConversations();
        }
    };

    const startConversation = () => {
        if (pending) return;

        setConversation(null);
        setMessages([]);
        setHasMore(false);
    };

    const openConversation = async (target) => {
        if (pending) return;

        setConversation(target);
        setMessages([]);
        setHasMore(false);
        setLoadingMessages(true);

        try {
            const page = await aiService.getConversation(target.id);
            setMessages(page.messages);
            setHasMore(page.hasMore);
        } catch (error) {
            setConversation(null);
            addError(
                getErrorMessage(error, "This conversation could not be loaded.")
            );
            refreshConversations();
        } finally {
            setLoadingMessages(false);
        }
    };

    const loadEarlier = async () => {
        try {
            const page = await aiService.getConversation(
                conversation.id,
                messages[0].id
            );
            setMessages((current) => [...page.messages, ...current]);
            setHasMore(page.hasMore);
        } catch (error) {
            addError(
                getErrorMessage(error, "Earlier messages could not be loaded.")
            );
        }
    };

    const renameConversation = async (id, title) => {
        const renamed = await aiService.renameConversation(id, title);

        setConversations((current) =>
            current.map((item) => (item.id === id ? renamed : item))
        );
        if (conversation?.id === id) setConversation(renamed);
    };

    const deleteConversation = async (id) => {
        await aiService.deleteConversation(id);

        setConversations((current) => current.filter((item) => item.id !== id));
        if (conversation?.id === id) startConversation();
    };

    const value = {
        config,
        setConfig,
        conversations,
        conversationsError,
        conversation,
        messages,
        hasMore,
        loadingMessages,
        pending,
        sendMessage,
        startConversation,
        openConversation,
        loadEarlier,
        renameConversation,
        deleteConversation,
        refreshConversations,
    };

    return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};

export const useChat = () => {
    const context = useContext(ChatContext);

    if (!context) {
        throw new Error("useChat must be used inside ChatProvider");
    }

    return context;
};

export default ChatContext;
