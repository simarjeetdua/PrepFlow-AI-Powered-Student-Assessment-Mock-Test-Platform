import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";

import { useChat } from "../../context/ChatContext";
import { getErrorMessage } from "../../services/aiService";
import ConfirmDialog from "../ui/ConfirmDialog";

import InlineEditor from "./InlineEditor";

const formatDate = (value) =>
    new Date(value).toLocaleDateString(undefined, {
        day: "numeric",
        month: "short",
        hour: "numeric",
        minute: "2-digit",
    });

const ConversationHistory = ({ onOpen }) => {
    const {
        conversations,
        conversationsError,
        conversation: active,
        pending,
        openConversation,
        renameConversation,
        deleteConversation,
        refreshConversations,
    } = useChat();
    const [editingId, setEditingId] = useState(null);
    const [toDelete, setToDelete] = useState(null);
    const [error, setError] = useState("");

    const handleRename = async (id, title) => {
        try {
            await renameConversation(id, title);
            setEditingId(null);
            setError("");
        } catch (failure) {
            setError(getErrorMessage(failure, "The conversation was not renamed."));
        }
    };

    const handleDelete = async () => {
        const { id } = toDelete;
        setToDelete(null);

        try {
            await deleteConversation(id);
            setError("");
        } catch (failure) {
            setError(getErrorMessage(failure, "The conversation was not deleted."));
        }
    };

    return (
        <div className="ai-view">
            {(error || conversationsError) && (
                <div className="ai-view-error" role="alert">
                    {error || conversationsError}
                    {conversationsError && (
                        <button
                            type="button"
                            className="ai-text-button"
                            onClick={refreshConversations}
                        >
                            Try again
                        </button>
                    )}
                </div>
            )}

            {!conversationsError && conversations.length === 0 && (
                <p className="ai-view-status">No conversations yet.</p>
            )}

            <ul className="ai-list">
                {conversations.map((item) => (
                    <li
                        key={item.id}
                        className={item.id === active?.id ? "is-active" : ""}
                    >
                        {editingId === item.id ? (
                            <InlineEditor
                                value={item.title}
                                label="Conversation title"
                                maxLength={60}
                                onSave={(title) => handleRename(item.id, title)}
                                onCancel={() => setEditingId(null)}
                            />
                        ) : (
                            <>
                                <button
                                    type="button"
                                    className="ai-list-main"
                                    disabled={Boolean(pending)}
                                    onClick={() => {
                                        openConversation(item);
                                        onOpen();
                                    }}
                                >
                                    <span>{item.title}</span>
                                    <small>{formatDate(item.lastMessageAt)}</small>
                                </button>
                                <button
                                    type="button"
                                    className="ai-icon-button"
                                    aria-label={`Rename ${item.title}`}
                                    onClick={() => setEditingId(item.id)}
                                >
                                    <Pencil size={14} />
                                </button>
                                <button
                                    type="button"
                                    className="ai-icon-button is-danger"
                                    aria-label={`Delete ${item.title}`}
                                    disabled={Boolean(pending)}
                                    onClick={() => setToDelete(item)}
                                >
                                    <Trash2 size={14} />
                                </button>
                            </>
                        )}
                    </li>
                ))}
            </ul>

            {toDelete && (
                <ConfirmDialog
                    title="Delete this conversation?"
                    confirmLabel="Delete"
                    onConfirm={handleDelete}
                    onCancel={() => setToDelete(null)}
                >
                    <p>
                        "{toDelete.title}", its messages and anything the assistant
                        remembered from it will be permanently deleted.
                    </p>
                </ConfirmDialog>
            )}
        </div>
    );
};

export default ConversationHistory;
