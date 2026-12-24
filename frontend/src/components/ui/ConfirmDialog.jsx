import { useEffect, useRef } from "react";

const ConfirmDialog = ({
    title,
    children,
    confirmLabel,
    cancelLabel = "Cancel",
    onConfirm,
    onCancel,
}) => {
    const dialogRef = useRef(null);

    // The native dialog provides focus trapping and Escape handling.
    useEffect(() => {
        const dialog = dialogRef.current;

        dialog.showModal();
        return () => dialog.close();
    }, []);

    return (
        <dialog
            ref={dialogRef}
            className="confirm-dialog"
            aria-labelledby="confirm-dialog-title"
            onCancel={(event) => {
                event.preventDefault();
                onCancel();
            }}
        >
            <h2 id="confirm-dialog-title">{title}</h2>
            <div className="confirm-dialog-body">{children}</div>
            <div className="confirm-dialog-actions">
                <button type="button" className="ghost-button" onClick={onCancel}>
                    {cancelLabel}
                </button>
                <button type="button" className="solid-button" onClick={onConfirm}>
                    {confirmLabel}
                </button>
            </div>
        </dialog>
    );
};

export default ConfirmDialog;
