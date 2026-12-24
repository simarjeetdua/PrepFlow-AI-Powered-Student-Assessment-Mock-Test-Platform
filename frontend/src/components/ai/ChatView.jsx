import { useEffect, useRef } from "react";
import { LoaderCircle, MessageSquare } from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { useChat } from "../../context/ChatContext";

import AssistantAvatar from "./AssistantAvatar";
import ChatInput from "./ChatInput";
import ChatMessage from "./ChatMessage";

const SUGGESTIONS = [
    "What should I study today?",
    "Analyze my mock tests and create a 7-day study plan",
    "Generate a practice test from my weak topics",
];

const Welcome = () => {
    const { student } = useAuth();
    const { config, conversations, openConversation, sendMessage } = useChat();
    const firstName = student?.name?.split(" ")[0];

    return (
        <div className="ai-welcome">
            <AssistantAvatar url={config.avatarUrl} size={52} />
            <h4>
                Hi{firstName ? ` ${firstName}` : ""}, I'm {config.assistantName}
            </h4>
            <p>Ask about your progress, a concept, or what to do next.</p>

            <div className="ai-suggestions">
                {SUGGESTIONS.map((text) => (
                    <button key={text} type="button" onClick={() => sendMessage(text)}>
                        {text}
                    </button>
                ))}
            </div>

            {conversations.length > 0 && (
                <div className="ai-recent">
                    <h5>Continue a conversation</h5>
                    {conversations.slice(0, 3).map((item) => (
                        <button
                            key={item.id}
                            type="button"
                            onClick={() => openConversation(item)}
                        >
                            <MessageSquare size={14} />
                            <span>{item.title}</span>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

const ChatView = () => {
    const {
        config,
        messages,
        hasMore,
        loadingMessages,
        pending,
        sendMessage,
        loadEarlier,
    } = useChat();
    const endRef = useRef(null);
    const lastMessageId = messages.at(-1)?.id;

    // Follow new messages, but stay in place when earlier ones are added.
    useEffect(() => {
        if (lastMessageId || pending) {
            endRef.current?.scrollIntoView({ block: "end" });
        }
    }, [lastMessageId, pending]);

    return (
        <>
            <div
                className="ai-messages"
                aria-live="polite"
                aria-busy={Boolean(pending)}
            >
                {loadingMessages && (
                    <div className="ai-view-status">
                        <LoaderCircle size={18} className="animate-spin" />
                        Loading conversation
                    </div>
                )}

                {!loadingMessages && messages.length === 0 && !pending && <Welcome />}

                {hasMore && (
                    <button
                        type="button"
                        className="ai-text-button"
                        onClick={loadEarlier}
                    >
                        Load earlier messages
                    </button>
                )}

                {messages.map((message) => (
                    <ChatMessage
                        key={message.id}
                        message={message}
                        avatarUrl={config.avatarUrl}
                    />
                ))}

                {pending?.text && (
                    <ChatMessage
                        message={{ role: "assistant", content: pending.text }}
                        avatarUrl={config.avatarUrl}
                    />
                )}

                {pending && !pending.text && (
                    <div className="chat-message assistant-message">
                        <AssistantAvatar url={config.avatarUrl} />
                        <div className="message-content typing">
                            <LoaderCircle size={15} className="animate-spin" />
                            <span>{pending.activity}…</span>
                        </div>
                    </div>
                )}

                <div ref={endRef} />
            </div>

            <ChatInput
                onSend={sendMessage}
                disabled={Boolean(pending) || loadingMessages}
                placeholder={`Message ${config.assistantName}`}
            />
        </>
    );
};

export default ChatView;
