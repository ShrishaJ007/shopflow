export default function EmptyState({ icon: Icon, title, hint, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6">
      {Icon && (
        <div className="w-14 h-14 rounded-2xl bg-teal-light text-teal flex items-center justify-center mb-4">
          <Icon size={26} strokeWidth={1.75} />
        </div>
      )}
      <div className="font-display font-600 text-lg text-ink">{title}</div>
      {hint && <p className="text-sm text-inkFaint mt-1 max-w-xs">{hint}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
