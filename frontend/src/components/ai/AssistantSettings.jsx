import { useEffect, useRef, useState } from "react";
import { LoaderCircle, Upload } from "lucide-react";

import { useChat } from "../../context/ChatContext";
import aiService, { getErrorMessage } from "../../services/aiService";
import {
    AVATAR_LIMIT_MB,
    AVATAR_TYPES,
    INSTRUCTIONS_LIMIT,
    LANGUAGES,
    NAME_LIMIT,
    PERSONALITIES,
    RESPONSE_STYLES,
} from "../../utils/assistantOptions";

import AssistantAvatar from "./AssistantAvatar";

const IDLE = { type: "idle", message: "" };

const Select = ({ label, options, ...props }) => (
    <label className="ai-field">
        <span>{label}</span>
        <select {...props}>
            {options.map(({ value, label: text }) => (
                <option key={value} value={value}>
                    {text}
                </option>
            ))}
        </select>
    </label>
);

const AssistantSettings = () => {
    const { config, setConfig } = useChat();
    const [form, setForm] = useState(config);
    const [status, setStatus] = useState(IDLE);
    const fileInputRef = useRef(null);

    // The avatar is only previewed here; it is uploaded on save.
    const [newAvatar, setNewAvatar] = useState(null);

    useEffect(() => {
        if (!newAvatar) return undefined;
        return () => URL.revokeObjectURL(newAvatar.previewUrl);
    }, [newAvatar]);

    const saving = status.type === "saving";
    const avatarUrl = newAvatar?.previewUrl ?? form.avatarUrl;
    const showError = (message) => setStatus({ type: "error", message });

    const handleChange = ({ target }) => {
        setForm((current) => ({ ...current, [target.name]: target.value }));
        setStatus(IDLE);
    };

    const handleFile = ({ target }) => {
        const file = target.files[0];
        // Allows choosing the same file again.
        target.value = "";
        if (!file) return;

        if (!AVATAR_TYPES.includes(file.type)) {
            showError("Please use a JPG, PNG or WebP image.");
        } else if (file.size > AVATAR_LIMIT_MB * 1024 * 1024) {
            showError(`The image must be ${AVATAR_LIMIT_MB} MB or smaller.`);
        } else {
            setNewAvatar({ file, previewUrl: URL.createObjectURL(file) });
            setStatus(IDLE);
        }
    };

    const handleRemoveAvatar = () => {
        setNewAvatar(null);
        setForm((current) => ({ ...current, avatarUrl: "" }));
        setStatus(IDLE);
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setStatus({ type: "saving", message: "" });

        try {
            let saved = await aiService.updateConfig(form);
            setConfig(saved);

            if (newAvatar) {
                saved = await aiService.uploadAvatar(newAvatar.file);
            } else if (saved.avatarUrl && !form.avatarUrl) {
                saved = await aiService.removeAvatar();
            }

            setConfig(saved);
            setForm(saved);
            setNewAvatar(null);
            setStatus({ type: "saved", message: "Settings saved." });
        } catch (error) {
            showError(getErrorMessage(error, "Your settings were not saved."));
        }
    };

    return (
        <form className="ai-view ai-settings" onSubmit={handleSubmit}>
            <div className="ai-avatar-field">
                <AssistantAvatar url={avatarUrl} size={60} />
                <div>
                    <button
                        type="button"
                        className="ghost-button"
                        onClick={() => fileInputRef.current.click()}
                    >
                        <Upload size={14} />
                        {avatarUrl ? "Change avatar" : "Upload avatar"}
                    </button>
                    {avatarUrl && (
                        <button
                            type="button"
                            className="ai-text-button"
                            onClick={handleRemoveAvatar}
                        >
                            Remove
                        </button>
                    )}
                    <small>JPG, PNG or WebP, up to {AVATAR_LIMIT_MB} MB</small>
                </div>
                <input
                    ref={fileInputRef}
                    type="file"
                    accept={AVATAR_TYPES.join(",")}
                    onChange={handleFile}
                    aria-label="Assistant avatar"
                    hidden
                />
            </div>

            <label className="ai-field">
                <span>Assistant name</span>
                <input
                    name="assistantName"
                    value={form.assistantName}
                    onChange={handleChange}
                    maxLength={NAME_LIMIT}
                    required
                />
            </label>

            <Select
                label="Personality"
                name="personality"
                value={form.personality}
                options={PERSONALITIES}
                onChange={handleChange}
            />
            <Select
                label="Response style"
                name="responseStyle"
                value={form.responseStyle}
                options={RESPONSE_STYLES}
                onChange={handleChange}
            />
            <Select
                label="Language"
                name="language"
                value={form.language}
                options={LANGUAGES}
                onChange={handleChange}
            />

            <label className="ai-field">
                <span>
                    Custom instructions
                    <small>
                        {form.customInstructions.length}/{INSTRUCTIONS_LIMIT}
                    </small>
                </span>
                <textarea
                    name="customInstructions"
                    value={form.customInstructions}
                    onChange={handleChange}
                    maxLength={INSTRUCTIONS_LIMIT}
                    rows={4}
                    placeholder="For example: always end with a quick question to test me."
                />
            </label>

            <div className="ai-settings-footer">
                <span
                    className={`ai-save-status is-${status.type}`}
                    role={status.type === "error" ? "alert" : "status"}
                >
                    {status.message}
                </span>
                <button type="submit" className="solid-button" disabled={saving}>
                    {saving && <LoaderCircle size={14} className="animate-spin" />}
                    {saving ? "Saving" : "Save"}
                </button>
            </div>
        </form>
    );
};

export default AssistantSettings;
