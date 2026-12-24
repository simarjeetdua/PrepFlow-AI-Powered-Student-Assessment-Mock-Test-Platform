import { useState, useRef } from "react";
import { Sparkles } from "lucide-react";

import { useChat } from "../../context/ChatContext";

import AssistantAvatar from "./AssistantAvatar";

const AIButton = ({ onClick, position, onPositionChange }) => {
    const { config } = useChat();
    const [isDragging, setIsDragging] = useState(false);
    const dragDataRef = useRef({
        isPointerDown: false,
        startX: 0,
        startY: 0,
        initialPosX: 0,
        initialPosY: 0,
        hasMoved: false,
    });

    const buttonRef = useRef(null);

    const handlePointerDown = (e) => {
        // Only react to primary pointer (left mouse click or touch)
        if (e.button !== 0 && e.pointerType === "mouse") return;

        const currentX = position?.x ?? Math.max(16, window.innerWidth - 160);
        const currentY = position?.y ?? Math.max(16, window.innerHeight - 76);

        dragDataRef.current = {
            isPointerDown: true,
            startX: e.clientX,
            startY: e.clientY,
            initialPosX: currentX,
            initialPosY: currentY,
            hasMoved: false,
        };

        try {
            e.currentTarget.setPointerCapture(e.pointerId);
        } catch (err) {}
    };

    const handlePointerMove = (e) => {
        if (!dragDataRef.current.isPointerDown) return;

        const deltaX = e.clientX - dragDataRef.current.startX;
        const deltaY = e.clientY - dragDataRef.current.startY;
        const dist = Math.hypot(deltaX, deltaY);

        // Distinguish intentional drag from accidental minor jitter (> 5px)
        if (dist > 5) {
            if (!dragDataRef.current.hasMoved) {
                dragDataRef.current.hasMoved = true;
                setIsDragging(true);
            }

            const btnWidth = buttonRef.current?.offsetWidth || 132;
            const btnHeight = buttonRef.current?.offsetHeight || 46;

            const padding = 16;
            const rawX = dragDataRef.current.initialPosX + deltaX;
            const rawY = dragDataRef.current.initialPosY + deltaY;

            // Keep strictly clamped within visible viewport boundaries
            const clampedX = Math.max(padding, Math.min(rawX, window.innerWidth - btnWidth - padding));
            const clampedY = Math.max(padding, Math.min(rawY, window.innerHeight - btnHeight - padding));

            if (onPositionChange) {
                onPositionChange({ x: clampedX, y: clampedY });
            }
        }
    };

    const handlePointerUp = (e) => {
        if (!dragDataRef.current.isPointerDown) return;

        const hasMoved = dragDataRef.current.hasMoved;
        dragDataRef.current.isPointerDown = false;
        setIsDragging(false);

        try {
            e.currentTarget.releasePointerCapture(e.pointerId);
        } catch (err) {}

        // If the user tapped/clicked without dragging, open the AI Tutor
        if (!hasMoved) {
            onClick?.();
        }
    };

    const handlePointerCancel = (e) => {
        dragDataRef.current.isPointerDown = false;
        setIsDragging(false);
        try {
            e.currentTarget.releasePointerCapture(e.pointerId);
        } catch (err) {}
    };

    const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
    const vpWidth = typeof window !== "undefined" ? window.innerWidth : 375;
    const vpHeight = typeof window !== "undefined" ? window.innerHeight : 667;

    const safeX = position ? Math.max(12, Math.min(position.x, vpWidth - 130)) : null;
    const safeY = position ? Math.max(12, Math.min(position.y, vpHeight - 60)) : null;

    const launcherStyle = {
        position: "fixed",
        left: safeX !== null ? `${safeX}px` : "auto",
        top: safeY !== null ? `${safeY}px` : "auto",
        right: safeX !== null ? "auto" : isMobile ? "16px" : "28px",
        bottom: safeY !== null ? "auto" : isMobile ? "calc(16px + env(safe-area-inset-bottom, 0px))" : "28px",
        touchAction: "none",
        zIndex: 1100,
    };

    return (
        <button
            ref={buttonRef}
            type="button"
            className={`ai-draggable-launcher ${isDragging ? "is-dragging" : ""}`}
            style={launcherStyle}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerCancel}
            aria-label={`Open ${config.assistantName}`}
            title={`${config.assistantName}: click to open, drag to move`}
        >
            <div className="ai-launcher-icon-wrap" aria-hidden="true">
                {config.avatarUrl ? (
                    <AssistantAvatar url={config.avatarUrl} />
                ) : (
                    <Sparkles size={17} strokeWidth={2.2} />
                )}
            </div>
            <span className="ai-launcher-title">{config.assistantName}</span>
            <span className="ai-launcher-drag-grip" aria-hidden="true">
                <span className="grip-dot" />
                <span className="grip-dot" />
            </span>
        </button>
    );
};

export default AIButton;
