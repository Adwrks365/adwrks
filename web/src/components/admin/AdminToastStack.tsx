"use client";

export type AdminToastItem = {
  id: string;
  message: string;
  tone?: "info" | "success" | "error";
};

export function AdminToastStack({
  items,
  onDismiss,
}: {
  items: AdminToastItem[];
  onDismiss: (id: string) => void;
}) {
  if (items.length === 0) return null;
  return (
    <div className="admin-toast-stack" aria-live="polite" aria-relevant="additions">
      {items.map((item) => (
        <div
          key={item.id}
          className={`admin-toast-panel admin-toast-panel--${item.tone ?? "info"}`}
          role="status"
        >
          <span>{item.message}</span>
          <button type="button" className="admin-toast-panel__close" onClick={() => onDismiss(item.id)} aria-label="סגור">
            ×
          </button>
        </div>
      ))}
    </div>
  );
}