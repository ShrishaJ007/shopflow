import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Receipt } from "lucide-react";
import client, { apiErrorMessage } from "../api/client";
import { money, formatDateTime } from "../utils/format";

export default function BillDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [bill, setBill] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const res = await client.get(`/bills/${id}`);
        if (!cancelled) setBill(res.data);
      } catch (err) {
        if (!cancelled) setError(apiErrorMessage(err, "Couldn't load this bill."));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  return (
    <div className="px-4 md:px-8 pt-5">
      <button
        onClick={() => navigate("/sales")}
        className="flex items-center gap-1.5 text-sm font-medium text-teal-dark mb-4"
      >
        <ArrowLeft size={16} />
        Back to sales history
      </button>

      {loading && <div className="h-64 rounded-2xl bg-paperDim animate-pulse" />}

      {error && (
        <div className="bg-rose-light text-rose text-sm rounded-xl px-4 py-3">{error}</div>
      )}

      {bill && (
        <div className="max-w-md mx-auto md:mx-0 bg-white rounded-2xl border border-paperDim p-6">
          <div className="flex items-center gap-2 mb-1">
            <Receipt size={18} className="text-teal" />
            <h1 className="font-display font-700 text-xl text-ink">Invoice #{bill.id}</h1>
          </div>
          <div className="text-sm text-inkFaint">{formatDateTime(bill.created_at)}</div>
          <div className="text-sm text-inkFaint mt-0.5">
            {bill.customer_name ? `Customer: ${bill.customer_name}` : "Walk-in customer"}
          </div>

          <div className="mt-5 font-mono text-sm">
            {bill.items?.map((item) => (
              <div key={item.id ?? item.product_id} className="flex items-baseline gap-1 py-1.5">
                <span className="truncate">
                  {item.product_name ?? item.name} × {item.quantity}
                </span>
                <span className="flex-1 dotted-leader h-0 translate-y-[-3px]" />
                <span className="font-nums shrink-0">{money(item.price * item.quantity)}</span>
              </div>
            ))}

            <div className="border-t border-dashed border-inkFaint/30 mt-3 pt-3 space-y-1.5">
              <div className="flex justify-between text-inkFaint">
                <span>Subtotal</span>
                <span className="font-nums">{money(bill.subtotal)}</span>
              </div>
              <div className="flex justify-between text-inkFaint">
                <span>Discount</span>
                <span className="font-nums">-{money(bill.discount)}</span>
              </div>
              <div className="flex justify-between text-inkFaint">
                <span>GST (5%)</span>
                <span className="font-nums">{money(bill.tax)}</span>
              </div>
              <div className="flex justify-between font-700 text-ink text-base pt-1.5 border-t border-paperDim">
                <span>Total</span>
                <span className="font-nums">{money(bill.total)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
