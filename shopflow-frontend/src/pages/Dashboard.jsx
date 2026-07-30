import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { IndianRupee, Receipt, Package, Users, TrendingUp, AlertTriangle } from "lucide-react";
import client, { apiErrorMessage } from "../api/client";
import PageHeader from "../components/PageHeader";
import EmptyState from "../components/EmptyState";
import { money } from "../utils/format";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const res = await client.get("/dashboard");
        if (!cancelled) setData(res.data);
      } catch (err) {
        if (!cancelled) setError(apiErrorMessage(err, "Couldn't load the dashboard."));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div>
      <PageHeader title="Dashboard" subtitle="Today at a glance" />
      <div className="px-4 md:px-8 space-y-6">
        {loading && (
          <div className="grid grid-cols-2 gap-3">
            {[0, 1].map((i) => (
              <div key={i} className="h-28 rounded-2xl bg-paperDim animate-pulse" />
            ))}
          </div>
        )}

        {error && (
          <div className="bg-rose-light text-rose text-sm rounded-xl px-4 py-3">{error}</div>
        )}

        {data && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <StatCard
                icon={IndianRupee}
                label="Today's revenue"
                value={money(data.today_revenue)}
                tone="cash"
              />
              <StatCard
                icon={Receipt}
                label="Bills today"
                value={data.today_bills_count}
                tone="teal"
              />
              <StatCard
                icon={Package}
                label="Products"
                value={data.total_products}
                tone="amber"
              />
              <StatCard
                icon={Users}
                label="Customers"
                value={data.total_customers}
                tone="teal"
              />
            </div>

            <section>
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp size={17} className="text-teal" strokeWidth={2.25} />
                <h2 className="font-display font-600 text-base text-ink">Best sellers</h2>
              </div>
              <div className="bg-white rounded-2xl border border-paperDim overflow-hidden">
                {data.best_selling_products?.length ? (
                  data.best_selling_products.map((p, i) => (
                    <div
                      key={p.product_id}
                      className={`flex items-center justify-between px-4 py-3.5 ${
                        i !== data.best_selling_products.length - 1 ? "border-b border-paperDim" : ""
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-7 h-7 rounded-full bg-teal-light text-teal-dark text-xs font-mono font-600 flex items-center justify-center shrink-0">
                          {i + 1}
                        </span>
                        <span className="text-sm font-medium text-ink truncate">{p.name}</span>
                      </div>
                      <span className="text-sm font-mono font-nums text-inkFaint shrink-0">
                        {p.total_quantity_sold} sold
                      </span>
                    </div>
                  ))
                ) : (
                  <EmptyState
                    icon={TrendingUp}
                    title="No sales yet"
                    hint="Best-selling products will show up here once you start billing."
                  />
                )}
              </div>
            </section>

            <section>
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle size={17} className="text-amber" strokeWidth={2.25} />
                <h2 className="font-display font-600 text-base text-ink">Low stock</h2>
              </div>
              <div className="bg-white rounded-2xl border border-paperDim overflow-hidden">
                {data.low_stock_products?.length ? (
                  data.low_stock_products.map((p, i) => (
                    <div
                      key={p.id}
                      className={`flex items-center justify-between px-4 py-3.5 ${
                        i !== data.low_stock_products.length - 1 ? "border-b border-paperDim" : ""
                      }`}
                    >
                      <span className="text-sm font-medium text-ink truncate">{p.name}</span>
                      <span className="text-xs font-mono font-600 text-amber bg-amber-light px-2.5 py-1 rounded-full shrink-0">
                        {p.stock} left · limit {p.low_stock_limit}
                      </span>
                    </div>
                  ))
                ) : (
                  <EmptyState
                    icon={Package}
                    title="Stock levels look healthy"
                    hint="Products running low will be flagged here automatically."
                  />
                )}
              </div>
            </section>

            {data.total_products === 0 && (
              <div className="bg-teal-light rounded-2xl p-5 text-center">
                <p className="font-display font-600 text-ink">Let's get your shop set up</p>
                <p className="text-sm text-inkFaint mt-1">
                  Add your first category and product to start billing customers.
                </p>
                <Link
                  to="/products"
                  className="inline-block mt-4 px-5 py-2.5 rounded-xl bg-teal text-white text-sm font-semibold"
                >
                  Add a product
                </Link>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

const TONE_CLASSES = {
  cash: "bg-cash-light text-cash",
  teal: "bg-teal-light text-teal-dark",
  amber: "bg-amber-light text-amber",
};

function StatCard({ icon: Icon, label, value, tone }) {
  return (
    <div className="bg-white rounded-2xl border border-paperDim p-4">
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${TONE_CLASSES[tone]}`}>
        <Icon size={18} strokeWidth={2.25} />
      </div>
      <div className="font-display font-700 text-2xl text-ink font-nums">{value}</div>
      <div className="text-xs text-inkFaint mt-0.5">{label}</div>
    </div>
  );
}
