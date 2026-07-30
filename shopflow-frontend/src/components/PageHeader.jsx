export default function PageHeader({ title, subtitle, action }) {
  return (
    <div className="px-4 md:px-8 pt-5 pb-4 flex items-start justify-between gap-3">
      <div>
        <h1 className="font-display font-700 text-2xl text-ink">{title}</h1>
        {subtitle && <p className="text-sm text-inkFaint mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
