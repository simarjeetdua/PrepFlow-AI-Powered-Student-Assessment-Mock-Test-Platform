import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import AssistantAvatar from "./AssistantAvatar";

// The assistant writes plain text, but models still add some Markdown.
// Only **bold**, [links](https://...) and plain URLs are turned into elements;
// React escapes everything else.
const URL = String.raw`https?:\/\/[^\s<>()[\]"'*]*[^\s<>()[\]"'*.,;:!?]`;
const PATTERN = new RegExp(
    String.raw`(\*\*[^*\n]+\*\*|\[[^\]\n]+\]\(${URL}\)|${URL})`,
    "g"
);
const LINK = /^\[(.+)\]\((.+)\)$/;

const formatText = (text) =>
    text
        .replace(/^#{1,6}\s+/gm, "")
        .split(PATTERN)
        .map((part, index) => {
            if (index % 2 === 0) return part;
            if (part.startsWith("**")) {
                return <strong key={index}>{part.slice(2, -2)}</strong>;
            }

            const [, label, href] = part.match(LINK) ?? [null, part, part];

            return (
                <a key={index} href={href} target="_blank" rel="noopener noreferrer">
                    {label}
                </a>
            );
        });

const ChatMessage = ({ message, avatarUrl }) => {
    const isUser = message.role === "user";

    return (
        <div
            className={`chat-message ${isUser ? "user-message" : "assistant-message"}`}
        >
            {!isUser && <AssistantAvatar url={avatarUrl} />}

            <div
                className={`message-content ${message.isError ? "is-error" : ""}`}
                role={message.isError ? "alert" : undefined}
            >
                {isUser ? message.content : formatText(message.content)}

                {message.practiceTest && (
                    <Link
                        className="practice-test-link"
                        to={`/mock-tests/${message.practiceTest.testId}`}
                    >
                        <span>{message.practiceTest.title}</span>
                        <ArrowRight size={15} />
                    </Link>
                )}
            </div>
        </div>
    );
};

export default ChatMessage;
