import { useState } from "react";
import { Check, X } from "lucide-react";

// Edits one line of text in place. The parent closes it after a successful save.
const InlineEditor = ({ value, label, maxLength, onSave, onCancel }) => {
    const [text, setText] = useState(value);

    const handleSubmit = (event) => {
        event.preventDefault();
        if (text.trim()) onSave(text.trim());
    };

    return (
        <form className="ai-inline-editor" onSubmit={handleSubmit}>
            <input
                value={text}
                onChange={(event) => setText(event.target.value)}
                onKeyDown={(event) => event.key === "Escape" && onCancel()}
                maxLength={maxLength}
                aria-label={label}
                autoFocus
            />
            <button type="submit" disabled={!text.trim()} aria-label="Save">
                <Check size={15} />
            </button>
            <button type="button" onClick={onCancel} aria-label="Cancel">
                <X size={15} />
            </button>
        </form>
    );
};

export default InlineEditor;
