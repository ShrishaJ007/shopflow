import { useEffect, useRef, useState } from "react";
import { User, ChevronDown, Check } from "lucide-react";
import client from "../api/client";

export default function CustomerPicker({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const [customers, setCustomers] = useState([]);
  const [query, setQuery] = useState("");
  const ref = useRef(null);

  useEffect(() => {
    client.get("/customers").then((res) => setCustomers(res.data)).catch(() => {});
  }, []);

  useEffect(() => {
    function onClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const filtered = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(query.toLowerCase()) || c.phone.includes(query)
  );

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center gap-2.5 px-3.5 py-3 rounded-xl border border-paperDim bg-white text-left"
      >
        <User size={17} className="text-teal shrink-0" />
        <span className="flex-1 text-[15px] text-ink truncate">
          {value ? value.name : "Walk-in customer"}
        </span>
        <ChevronDown size={16} className="text-inkFaint shrink-0" />
      </button>

      {open && (
        <div className="absolute z-20 mt-1.5 w-full bg-white rounded-xl border border-paperDim shadow-lg max-h-72 overflow-y-auto">
          <div className="p-2 sticky top-0 bg-white border-b border-paperDim">
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search customer…"
              className="w-full px-3 py-2 rounded-lg border border-paperDim text-sm outline-none focus:border-teal"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              onChange(null);
              setOpen(false);
            }}
            className="w-full flex items-center justify-between px-3.5 py-2.5 text-sm hover:bg-paper text-left"
          >
            Walk-in customer
            {!value && <Check size={15} className="text-teal" />}
          </button>
          {filtered.map((c) => (
            <button
              type="button"
              key={c.id}
              onClick={() => {
                onChange(c);
                setOpen(false);
              }}
              className="w-full flex items-center justify-between px-3.5 py-2.5 text-sm hover:bg-paper text-left"
            >
              <span className="truncate">
                {c.name} <span className="text-inkFaint">· {c.phone}</span>
              </span>
              {value?.id === c.id && <Check size={15} className="text-teal shrink-0" />}
            </button>
          ))}
          {filtered.length === 0 && (
            <div className="px-3.5 py-3 text-sm text-inkFaint">No customers found</div>
          )}
        </div>
      )}
    </div>
  );
}
