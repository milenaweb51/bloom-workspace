import { X } from 'lucide-react';
import { useId, useLayoutEffect, useRef, type ReactNode } from 'react';

interface DialogProps {
  title: ReactNode;
  children: ReactNode;
  onClose: () => void;
  className?: string;
}

export function Dialog({ title, children, onClose, className }: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const opener = document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      if (opener instanceof HTMLElement && opener.isConnected)
        opener.focus({ preventScroll: true });
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className={className ? `bloom-dialog ${className}` : 'bloom-dialog'}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <header className="bloom-dialog-header">
        <h2 id={titleId}>{title}</h2>
        <button
          type="button"
          className="bloom-dialog-close"
          aria-label="Закрыть диалог"
          onClick={onClose}
        >
          <X size={20} aria-hidden="true" />
        </button>
      </header>
      <div className="bloom-dialog-body">{children}</div>
    </dialog>
  );
}
