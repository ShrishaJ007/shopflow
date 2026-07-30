import { X } from "lucide-react";

export default function Modal({ open, title, onClose, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-ink/40 p-0 md:p-4">
      <div className="bg-white w-full md:max-w-md max-h-[92vh] overflow-y-auto rounded-t-2xl md:rounded-2xl shadow-xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-paperDim sticky top-0 bg-white">
          <h3 className="font-display font-600 text-lg text-ink">{title}</h3>
          <button
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 -mr-1.5 text-inkFaint hover:text-ink"
          >
            <X size={20} />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}
