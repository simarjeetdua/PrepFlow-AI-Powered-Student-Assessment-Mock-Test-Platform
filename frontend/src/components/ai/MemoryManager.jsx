import { useEffect, useState } from "react";
import { LoaderCircle, Pencil, Trash2 } from "lucide-react";

import aiService, { getErrorMessage } from "../../services/aiService";
import { MEMORY_CATEGORIES } from "../../utils/assistantOptions";
import ConfirmDialog from "../ui/ConfirmDialog";

import InlineEditor from "./InlineEditor";

const MemoryManager = () => {
    const [memories, setMemories] = useState(null);
    const [editingId, setEditingId] = useState(null);
    const [confirmClear, setConfirmClear] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        aiService
            .getMemories()
            .then(setMemories)
            .catch((failure) => {
                setMemories([]);
                setError(getErrorMessage(failure, "Memories could not be loaded."));
            });
    }, []);

    // Runs a change and shows its error, if any.
    const attempt = async (change, fallback) => {
        try {
            await change();
            setError("");
        } catch (failure) {
            setError(getErrorMessage(failure, fallback));
        }
    };

    const handleEdit = (id, content) =>
        attempt(async () => {
            const updated = await aiService.updateMemory(id, content);
            setMemories((current) =>
                current.map((item) => (item.id === id ? updated : item))
            );
            setEditingId(null);
        }, "The memory was not saved.");

    const handleDelete = (id) =>
        attempt(async () => {
            await aiService.deleteMemory(id);
            setMemories((current) => current.filter((item) => item.id !== id));
        }, "The memory was not deleted.");

    const handleClear = () => {
        setConfirmClear(false);

        return attempt(async () => {
            await aiService.deleteAllMemories();
            setMemories([]);
        }, "The memories were not deleted.");
    };

    if (!memories) {
        return (
            <div className="ai-view-status">
                <LoaderCircle size={18} className="animate-spin" />
                Loading memories
            </div>
        );
    }

    return (
        <div className="ai-view">
            <p className="ai-view-intro">
                What your assistant remembers about you from your conversations. You
                can correct or delete anything here.
            </p>

            {error && (
                <div className="ai-view-error" role="alert">
                    {error}
                </div>
            )}

            {!error && memories.length === 0 && (
                <p className="ai-view-status">
                    Nothing yet. Tell your assistant about your goals or the subjects
                    you find hard.
                </p>
            )}

            <ul className="ai-list">
                {memories.map((memory) => (
                    <li key={memory.id}>
                        {editingId === memory.id ? (
                            <InlineEditor
                                value={memory.content}
                                label="Memory"
                                maxLength={300}
                                onSave={(content) => handleEdit(memory.id, content)}
                                onCancel={() => setEditingId(null)}
                            />
                        ) : (
                            <>
                                <div className="ai-list-main">
                                    <small>{MEMORY_CATEGORIES[memory.category]}</small>
                                    <span>{memory.content}</span>
                                </div>
                                <button
                                    type="button"
                                    className="ai-icon-button"
                                    aria-label={`Edit: ${memory.content}`}
                                    onClick={() => setEditingId(memory.id)}
                                >
                                    <Pencil size={14} />
                                </button>
                                <button
                                    type="button"
                                    className="ai-icon-button is-danger"
                                    aria-label={`Delete: ${memory.content}`}
                                    onClick={() => handleDelete(memory.id)}
                                >
                                    <Trash2 size={14} />
                                </button>
                            </>
                        )}
                    </li>
                ))}
            </ul>

            {memories.length > 1 && (
                <button
                    type="button"
                    className="ai-text-button is-danger"
                    onClick={() => setConfirmClear(true)}
                >
                    Delete all memories
                </button>
            )}

            {confirmClear && (
                <ConfirmDialog
                    title="Delete all memories?"
                    confirmLabel="Delete all"
                    onConfirm={handleClear}
                    onCancel={() => setConfirmClear(false)}
                >
                    <p>
                        Your assistant will forget everything it learned about you. Your
                        conversations stay.
                    </p>
                </ConfirmDialog>
            )}
        </div>
    );
};

export default MemoryManager;
