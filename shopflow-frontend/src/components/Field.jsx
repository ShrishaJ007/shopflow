export function Field({ label, error, children }) {
  return (
    <label className="block">
      <span className="block text-sm font-medium text-ink mb-1.5">{label}</span>
      {children}
      {error && <span className="block text-xs text-rose mt-1">{error}</span>}
    </label>
  );
}

export function Input(props) {
  return (
    <input
      {...props}
      className={`w-full px-3.5 py-3 rounded-xl border border-paperDim bg-white text-ink placeholder:text-inkFaint/60 text-[15px] focus:border-teal focus:ring-1 focus:ring-teal outline-none transition-colors ${
        props.className || ""
      }`}
    />
  );
}

export function Select(props) {
  return (
    <select
      {...props}
      className={`w-full px-3.5 py-3 rounded-xl border border-paperDim bg-white text-ink text-[15px] focus:border-teal focus:ring-1 focus:ring-teal outline-none transition-colors ${
        props.className || ""
      }`}
    />
  );
}
