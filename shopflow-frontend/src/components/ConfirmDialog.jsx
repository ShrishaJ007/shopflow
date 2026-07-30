import { AlertTriangle } from "lucide-react";

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Delete",
  loading,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-ink/40 p-0 md:p-4">
      <div className="bg-white w-full md:max-w-sm rounded-t-2xl md:rounded-2xl p-6 shadow-xl">
        <div className="w-11 h-11 rounded-full bg-rose-light text-rose flex items-center justify-center mb-3">
          <AlertTriangle size={22} strokeWidth={2} />
        </div>
        <h3 className="font-display font-600 text-lg text-ink">{title}</h3>
        <p className="text-sm text-inkFaint mt-1">{message}</p>
        <div className="flex gap-3 mt-6">
          <button
            onClick={onCancel}
            disabled={loading}
            className="flex-1 py-3 rounded-xl border border-paperDim text-sm font-semibold text-ink active:bg-paperDim"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="flex-1 py-3 rounded-xl bg-rose text-white text-sm font-semibold active:bg-rose/90 disabled:opacity-60"
          >
            {loading ? "Please wait…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
