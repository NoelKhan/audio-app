'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/** A modal form. The browser keeps focus inside it and closes it on Escape. Mount it only while it is open. */
export default function Dialog({
  label,
  onClose,
  children,
}: {
  label: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    dialog.querySelector('input')?.focus();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="fixed inset-0 z-50 m-0 flex h-full max-h-none w-full max-w-none bg-black/70 text-white backdrop-blur-sm"
    >
      {/* Centred by its margins, so a form taller than the window can still be scrolled to its top. */}
      <div className="m-auto w-full max-w-md">{children}</div>
    </dialog>
  );
}
