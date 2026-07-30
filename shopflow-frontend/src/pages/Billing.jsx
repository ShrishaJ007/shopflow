import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Plus, Minus, X, Receipt, CheckCircle2 } from "lucide-react";
import client, { apiErrorMessage } from "../api/client";
import PageHeader from "../components/PageHeader";
import CustomerPicker from "../components/CustomerPicker";
import EmptyState from "../components/EmptyState";
import { money } from "../utils/format";

export default function Billing() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const searchBoxRef = useRef(null);

  const [cart, setCart] = useState([]); // { product, quantity }
  const [customer, setCustomer] = useState(null);
  const [discount, setDiscount] = useState("0");

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [successBill, setSuccessBill] = useState(null);

  useEffect(() => {
    function onClick(e) {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setShowResults(false);
      }
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    setSearching(true);
    const t = setTimeout(async () => {
      try {
        const res = await client.get("/products", {
          params: { search: query.trim(), limit: 8 },
        });
        setResults(res.data.items ?? res.data);
        setShowResults(true);
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 250);
    return () => clearTimeout(t);
  }, [query]);

  function addToCart(product) {
    setCart((prev) => {
      const existing = prev.find((line) => line.product.id === product.id);
      if (existing) {
        return prev.map((line) =>
          line.product.id === product.id
            ? { ...line, quantity: line.quantity + 1 }
            : line
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    setQuery("");
    setResults([]);
    setShowResults(false);
  }

  function updateQuantity(productId, delta) {
    setCart((prev) =>
      prev
        .map((line) =>
          line.product.id === productId
            ? { ...line, quantity: line.quantity + delta }
            : line
        )
        .filter((line) => line.quantity > 0)
    );
  }

  function removeLine(productId) {
    setCart((prev) => prev.filter((line) => line.product.id !== productId));
  }

  const subtotal = cart.reduce(
    (sum, line) => sum + Number(line.product.selling_price) * line.quantity,
    0
  );
  const discountValue = Math.min(Number(discount) || 0, subtotal);
  const taxable = Math.max(subtotal - discountValue, 0);
  const tax = taxable * 0.05;
  const total = taxable + tax;

  async function handleGenerateBill() {
    setError("");
    setSubmitting(true);
    try {
      const payload = {
        customer_id: customer ? customer.id : null,
        discount: discountValue,
        items: cart.map((line) => ({
          product_id: line.product.id,
          quantity: line.quantity,
        })),
      };
      const res = await client.post("/bills", payload);
      setSuccessBill(res.data);
      setCart([]);
      setCustomer(null);
      setDiscount("0");
    } catch (err) {
      setError(apiErrorMessage(err, "Couldn't generate this bill."));
    } finally {
      setSubmitting(false);
    }
  }

  function startNewBill() {
    setSuccessBill(null);
  }

  if (successBill) {
    return (
      <div className="px-4 md:px-8">
        <div className="max-w-md mx-auto mt-8 bg-white rounded-2xl border border-paperDim p-6 text-center">
          <CheckCircle2 size={40} className="text-cash mx-auto mb-3" />
          <h2 className="font-display font-700 text-xl text-ink">Bill generated</h2>
          <p className="text-sm text-inkFaint mt-1">Invoice #{successBill.id}</p>

          <div className="mt-5 bg-paper rounded-xl p-4 font-mono text-sm text-left">
            {successBill.items?.map((item) => (
              <div key={item.id ?? item.product_id} className="flex justify-between py-1">
                <span className="truncate pr-2">
                  {item.quantity} × {item.product_name ?? item.name}
                </span>
                <span className="font-nums shrink-0">{money(item.price * item.quantity)}</span>
              </div>
            ))}
            <div className="border-t border-dashed border-inkFaint/30 mt-2 pt-2 space-y-1">
              <div className="flex justify-between text-inkFaint">
                <span>Subtotal</span>
                <span className="font-nums">{money(successBill.subtotal)}</span>
              </div>
              <div className="flex justify-between text-inkFaint">
                <span>Discount</span>
                <span className="font-nums">-{money(successBill.discount)}</span>
              </div>
              <div className="flex justify-between text-inkFaint">
                <span>GST (5%)</span>
                <span className="font-nums">{money(successBill.tax)}</span>
              </div>
              <div className="flex justify-between font-700 text-ink text-base pt-1">
                <span>Total</span>
                <span className="font-nums">{money(successBill.total)}</span>
              </div>
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <button
              onClick={() => navigate("/sales")}
              className="flex-1 py-3 rounded-xl border border-paperDim text-sm font-semibold text-ink"
            >
              View sales history
            </button>
            <button
              onClick={startNewBill}
              className="flex-1 py-3 rounded-xl bg-teal text-white text-sm font-semibold"
            >
              New bill
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-40 md:pb-8">
      <PageHeader title="Bill a sale" subtitle="Search products to add them to the cart" />

      <div className="px-4 md:px-8 space-y-4">
        <div className="relative" ref={searchBoxRef}>
          <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-inkFaint" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => query && setShowResults(true)}
            placeholder="Search product name or scan barcode…"
            className="w-full pl-10 pr-3.5 py-3.5 rounded-xl border border-paperDim bg-white text-[15px] focus:border-teal focus:ring-1 focus:ring-teal outline-none"
          />
          {showResults && (query.trim() || searching) && (
            <div className="absolute z-20 mt-1.5 w-full bg-white rounded-xl border border-paperDim shadow-lg max-h-72 overflow-y-auto">
              {searching && <div className="px-4 py-3 text-sm text-inkFaint">Searching…</div>}
              {!searching && results.length === 0 && (
                <div className="px-4 py-3 text-sm text-inkFaint">No products found</div>
              )}
              {!searching &&
                results.map((p) => {
                  const low = p.stock <= p.low_stock_limit;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => addToCart(p)}
                      disabled={p.stock <= 0}
                      className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-paper disabled:opacity-40"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-ink truncate">{p.name}</div>
                        <div className="text-xs text-inkFaint mt-0.5 font-nums">
                          {money(p.selling_price)} ·{" "}
                          {p.stock <= 0 ? "out of stock" : `${p.stock} in stock`}
                          {low && p.stock > 0 && " · low stock"}
                        </div>
                      </div>
                      <Plus size={16} className="text-teal shrink-0 ml-2" />
                    </button>
                  );
                })}
            </div>
          )}
        </div>

        {error && (
          <div className="bg-rose-light text-rose text-sm rounded-xl px-4 py-3">{error}</div>
        )}

        {/* Cart, styled like a running receipt tape */}
        <div className="bg-white rounded-2xl border border-paperDim overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-3 border-b border-dashed border-paperDim">
            <Receipt size={16} className="text-teal" />
            <span className="text-sm font-semibold text-ink">Cart</span>
            <span className="text-xs text-inkFaint ml-auto font-nums">
              {cart.reduce((n, l) => n + l.quantity, 0)} item(s)
            </span>
          </div>

          {cart.length === 0 ? (
            <EmptyState
              icon={Receipt}
              title="Cart is empty"
              hint="Search for a product above to add it to this bill."
            />
          ) : (
            <div className="divide-y divide-paperDim">
              {cart.map((line) => (
                <div key={line.product.id} className="px-4 py-3 font-mono text-sm">
                  <div className="flex items-baseline gap-1">
                    <span className="truncate">{line.product.name}</span>
                    <span className="flex-1 dotted-leader h-0 translate-y-[-3px]" />
                    <span className="font-nums shrink-0">
                      {money(line.product.selling_price * line.quantity)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-xs text-inkFaint font-nums">
                      {money(line.product.selling_price)} each
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => updateQuantity(line.product.id, -1)}
                        className="w-8 h-8 rounded-lg bg-paper text-ink flex items-center justify-center active:bg-paperDim"
                        aria-label="Decrease quantity"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="w-8 text-center font-nums font-600">{line.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(line.product.id, 1)}
                        className="w-8 h-8 rounded-lg bg-paper text-ink flex items-center justify-center active:bg-paperDim"
                        aria-label="Increase quantity"
                      >
                        <Plus size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeLine(line.product.id)}
                        className="w-8 h-8 rounded-lg text-rose flex items-center justify-center active:bg-rose-light ml-1"
                        aria-label="Remove item"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-3">
          <Field label="Customer">
            <CustomerPicker value={customer} onChange={setCustomer} />
          </Field>
          <Field label="Discount (₹)">
            <input
              type="number"
              min="0"
              step="0.01"
              value={discount}
              onChange={(e) => setDiscount(e.target.value)}
              className="w-full px-3.5 py-3 rounded-xl border border-paperDim bg-white text-[15px] font-nums focus:border-teal focus:ring-1 focus:ring-teal outline-none"
            />
          </Field>
        </div>
      </div>

      {/* Receipt stub — fixed total + generate bill action */}
      <div className="fixed md:sticky bottom-16 md:bottom-0 inset-x-0 md:mt-4 z-20">
        <div className="mx-3 md:mx-8 mb-2 md:mb-0 bg-ink text-paper rounded-2xl px-5 py-4 shadow-xl relative overflow-hidden">
          <div className="flex justify-between text-xs text-white/60 font-nums mb-1">
            <span>Subtotal {money(subtotal)}</span>
            <span>GST {money(tax)}</span>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs text-white/60">Total to collect</div>
              <div className="font-display font-700 text-2xl font-nums">{money(total)}</div>
            </div>
            <button
              onClick={handleGenerateBill}
              disabled={cart.length === 0 || submitting}
              className="px-5 py-3 rounded-xl bg-cash text-white text-sm font-semibold disabled:opacity-40 active:bg-cash/90"
            >
              {submitting ? "Generating…" : "Generate bill"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="block text-sm font-medium text-ink mb-1.5">{label}</span>
      {children}
    </label>
  );
}
