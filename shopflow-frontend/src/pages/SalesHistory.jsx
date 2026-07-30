import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Search, History, ChevronRight } from "lucide-react";
import client, { apiErrorMessage } from "../api/client";
import PageHeader from "../components/PageHeader";
import EmptyState from "../components/EmptyState";
import { money, formatDateTime } from "../utils/format";

const PERIODS = [
  { value: "", label: "All" },
  { value: "today", label: "Today" },
  { value: "yesterday", label: "Yesterday" },
  { value: "week", label: "This week" },
  { value: "month", label: "This month" },
];

export default function SalesHistory() {
  const navigate = useNavigate();
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [period, setPeriod] = useState("");
  const [customerName, setCustomerName] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = {};
      if (period) params.period = period;
      if (customerName.trim()) params.customer_name = customerName.trim();
      const res = await client.get("/bills", { params });
      setBills(res.data.items ?? res.data);
    } catch (err) {
      setError(apiErrorMessage(err, "Couldn't load sales history."));
    } finally {
      setLoading(false);
    }
  }, [period, customerName]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  return (
    <div>
      <PageHeader title="Sales history" subtitle={bills.length ? `${bills.length} bills` : undefined} />

      <div className="px-4 md:px-8 space-y-3">
        <div className="relative">
          <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-inkFaint" />
          <input
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Search by customer name…"
            className="w-full pl-10 pr-3.5 py-3 rounded-xl border border-paperDim bg-white text-[15px] focus:border-teal focus:ring-1 focus:ring-teal outline-none"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
          {PERIODS.map((p) => (
            <button
              key={p.value}
              onClick={() => setPeriod(p.value)}
              className={`px-3.5 py-2 rounded-full text-sm font-medium whitespace-nowrap shrink-0 ${
                period === p.value
                  ? "bg-teal text-white"
                  : "bg-white border border-paperDim text-ink"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {error && (
          <div className="bg-rose-light text-rose text-sm rounded-xl px-4 py-3">{error}</div>
        )}

        {loading ? (
          <div className="space-y-2">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-20 rounded-2xl bg-paperDim animate-pulse" />
            ))}
          </div>
        ) : bills.length === 0 ? (
          <EmptyState
            icon={History}
            title="No bills yet"
            hint="Sales you generate from the Bill screen will show up here."
          />
        ) : (
          <div className="space-y-2 pb-4">
            {bills.map((b) => (
              <button
                key={b.id}
                onClick={() => navigate(`/sales/${b.id}`)}
                className="w-full bg-white rounded-2xl border border-paperDim px-4 py-3.5 flex items-center gap-3 text-left"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-ink">Invoice #{b.id}</span>
                    <span className="text-xs text-inkFaint">
                      {b.customer_name || "Walk-in"}
                    </span>
                  </div>
                  <div className="text-xs text-inkFaint mt-0.5">{formatDateTime(b.created_at)}</div>
                </div>
                <div className="font-mono font-nums font-600 text-ink shrink-0">
                  {money(b.total)}
                </div>
                <ChevronRight size={16} className="text-inkFaint shrink-0" />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
