import { useState } from "react";
import { Send } from "lucide-react";

const MAX_LENGTH = 4000;

const ChatInput = ({ onSend, disabled, placeholder }) => {
    const [message, setMessage] = useState("");

    const handleSubmit = (event) => {
        event.preventDefault();
        if (!message.trim() || disabled) return;

        onSend(message);
        setMessage("");
    };

    const handleKeyDown = (event) => {
        // isComposing: Enter confirms a word when typing Hindi with an IME.
        if (
            event.key === "Enter" &&
            !event.shiftKey &&
            !event.nativeEvent.isComposing
        ) {
            handleSubmit(event);
        }
    };

    return (
        <form className="ai-input-container" onSubmit={handleSubmit}>
            <textarea
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={placeholder}
                aria-label="Message"
                maxLength={MAX_LENGTH}
                rows={1}
            />

            <button
                type="submit"
                disabled={!message.trim() || disabled}
                aria-label="Send message"
            >
                <Send size={17} />
            </button>
        </form>
    );
};

export default ChatInput;
