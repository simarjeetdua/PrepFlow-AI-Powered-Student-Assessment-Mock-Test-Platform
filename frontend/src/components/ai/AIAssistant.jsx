import { useEffect, useState } from "react";
import { Brain, History, MessageSquare, Plus, Settings, X } from "lucide-react";

import { useChat } from "../../context/ChatContext";

import AssistantAvatar from "./AssistantAvatar";
import AssistantSettings from "./AssistantSettings";
import ChatView from "./ChatView";
import ConversationHistory from "./ConversationHistory";
import MemoryManager from "./MemoryManager";

const PANEL_WIDTH = 400;
const PANEL_HEIGHT = 620;
const MARGIN = 16;

const VIEWS = [
    { id: "chat", label: "Chat", Icon: MessageSquare },
    { id: "history", label: "History", Icon: History },
    { id: "memory", label: "Memory", Icon: Brain },
    { id: "settings", label: "Settings", Icon: Settings },
];

// Opens next to the launcher and always stays inside the window.
const getPanelStyle = (launcher) => {
    if (!launcher || window.innerWidth < 768) {
        return {}; // the mobile styles place the panel
    }

    const height = Math.min(PANEL_HEIGHT, window.innerHeight - MARGIN * 2);
    const left = Math.min(launcher.x, window.innerWidth - PANEL_WIDTH - MARGIN);
    const above = launcher.y - height - 12;
    const top =
        above >= MARGIN
            ? above
            : Math.min(launcher.y + 54, window.innerHeight - height - MARGIN);

    return {
        width: PANEL_WIDTH,
        height,
        left: Math.max(MARGIN, left),
        top: Math.max(MARGIN, top),
        right: "auto",
        bottom: "auto",
    };
};

const AIAssistant = ({ onClose, launcherPosition }) => {
    const { config, conversation, pending, startConversation } = useChat();
    const [view, setView] = useState("chat");

    const handleNewConversation = () => {
        startConversation();
        setView("chat");
    };

    useEffect(() => {
        const handleKeyDown = (event) => {
            // An open dialog or editor handles Escape itself.
            if (
                event.key === "Escape" &&
                !event.target.closest?.("dialog, .ai-inline-editor")
            ) {
                onClose();
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [onClose]);

    return (
        <section
            className="ai-assistant"
            style={getPanelStyle(launcherPosition)}
            aria-label={config.assistantName}
        >
            <header className="ai-header">
                <div className="ai-header-info">
                    <AssistantAvatar url={config.avatarUrl} size={36} />
                    <div>
                        <h3>{config.assistantName}</h3>
                        <span className="ai-subtitle">
                            {conversation?.title ?? "New conversation"}
                        </span>
                    </div>
                </div>

                <div className="ai-header-actions">
                    <button
                        type="button"
                        onClick={handleNewConversation}
                        disabled={Boolean(pending)}
                        aria-label="New conversation"
                        title="New conversation"
                    >
                        <Plus size={18} />
                    </button>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close assistant"
                        title="Close"
                    >
                        <X size={18} />
                    </button>
                </div>
            </header>

            <nav className="ai-tabs" aria-label="Assistant">
                {VIEWS.map(({ id, label, Icon }) => (
                    <button
                        key={id}
                        type="button"
                        aria-current={view === id ? "page" : undefined}
                        onClick={() => setView(id)}
                    >
                        <Icon size={14} />
                        {label}
                    </button>
                ))}
            </nav>

            {view === "chat" && <ChatView />}
            {view === "history" && (
                <ConversationHistory onOpen={() => setView("chat")} />
            )}
            {view === "memory" && <MemoryManager />}
            {view === "settings" && <AssistantSettings />}
        </section>
    );
};

export default AIAssistant;
