import { Bot } from "lucide-react";

const AssistantAvatar = ({ url, size = 28 }) => (
    <span
        className="assistant-avatar"
        style={{ width: size, height: size }}
        aria-hidden="true"
    >
        {url ? <img src={url} alt="" /> : <Bot size={Math.round(size * 0.55)} />}
    </span>
);

export default AssistantAvatar;
