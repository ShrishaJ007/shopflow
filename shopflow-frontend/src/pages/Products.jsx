import { useEffect, useState, useCallback } from "react";
import { Plus, Search, Package, Pencil, Trash2, ChevronLeft, ChevronRight } from "lucide-react";
import client, { apiErrorMessage } from "../api/client";
import PageHeader from "../components/PageHeader";
import EmptyState from "../components/EmptyState";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";
import { Field, Input, Select } from "../components/Field";
import { money } from "../utils/format";

const PAGE_SIZE = 20;

const emptyForm = {
  name: "",
  category_id: "",
  cost_price: "",
  selling_price: "",
  stock: "",
  low_stock_limit: "",
  barcode: "",
};

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [total, setTotal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [offset, setOffset] = useState(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    client.get("/categories").then((res) => setCategories(res.data)).catch(() => {});
  }, []);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = { limit: PAGE_SIZE, offset };
      if (search.trim()) params.search = search.trim();
      if (categoryFilter) params.category_id = categoryFilter;
      if (lowStockOnly) params.low_stock_only = true;
      const res = await client.get("/products", { params });
      setProducts(res.data.items ?? res.data);
      setTotal(res.data.total ?? null);
    } catch (err) {
      setError(apiErrorMessage(err, "Couldn't load products."));
    } finally {
      setLoading(false);
    }
  }, [search, categoryFilter, lowStockOnly, offset]);

  useEffect(() => {
    const t = setTimeout(loadProducts, 300);
    return () => clearTimeout(t);
  }, [loadProducts]);

  useEffect(() => {
    setOffset(0);
  }, [search, categoryFilter, lowStockOnly]);

  function openAdd() {
    setEditing(null);
    setForm(emptyForm);
    setFormError("");
    setModalOpen(true);
  }

  function openEdit(product) {
    setEditing(product);
    setForm({
      name: product.name,
      category_id: String(product.category_id ?? ""),
      cost_price: String(product.cost_price ?? ""),
      selling_price: String(product.selling_price ?? ""),
      stock: String(product.stock ?? ""),
      low_stock_limit: String(product.low_stock_limit ?? ""),
      barcode: product.barcode ?? "",
    });
    setFormError("");
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      const payload = {
        name: form.name,
        category_id: Number(form.category_id),
        cost_price: Number(form.cost_price),
        selling_price: Number(form.selling_price),
        stock: Number(form.stock),
        low_stock_limit: Number(form.low_stock_limit),
        barcode: form.barcode || undefined,
      };
      if (editing) {
        await client.patch(`/products/${editing.id}`, payload);
      } else {
        await client.post("/products", payload);
      }
      setModalOpen(false);
      loadProducts();
    } catch (err) {
      setFormError(apiErrorMessage(err, "Couldn't save this product."));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await client.delete(`/products/${deleteTarget.id}`);
      setDeleteTarget(null);
      loadProducts();
    } catch (err) {
      setError(apiErrorMessage(err, "Couldn't delete this product."));
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  const hasNext = total !== null ? offset + PAGE_SIZE < total : products.length === PAGE_SIZE;
  const hasPrev = offset > 0;

  return (
    <div>
      <PageHeader
        title="Products"
        subtitle={total !== null ? `${total} products` : undefined}
        action={
          <button
            onClick={openAdd}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-teal text-white text-sm font-semibold active:bg-teal-dark"
          >
            <Plus size={17} strokeWidth={2.5} />
            Add
          </button>
        }
      />

      <div className="px-4 md:px-8 space-y-3">
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search
              size={17}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-inkFaint"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products…"
              className="w-full pl-10 pr-3.5 py-3 rounded-xl border border-paperDim bg-white text-[15px] focus:border-teal focus:ring-1 focus:ring-teal outline-none"
            />
          </div>
          <Select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="sm:w-48"
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </div>

        <label className="flex items-center gap-2 text-sm font-medium text-ink">
          <input
            type="checkbox"
            checked={lowStockOnly}
            onChange={(e) => setLowStockOnly(e.target.checked)}
            className="w-4 h-4 rounded accent-amber"
          />
          Show low-stock only
        </label>

        {error && (
          <div className="bg-rose-light text-rose text-sm rounded-xl px-4 py-3">{error}</div>
        )}

        {loading ? (
          <div className="space-y-2">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-20 rounded-2xl bg-paperDim animate-pulse" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <EmptyState
            icon={Package}
            title={search || categoryFilter || lowStockOnly ? "No matching products" : "No products yet"}
            hint={
              search || categoryFilter || lowStockOnly
                ? "Try a different search or clear the filters."
                : "Add your first product to start selling."
            }
            action={
              !search && !categoryFilter && !lowStockOnly && (
                <button
                  onClick={openAdd}
                  className="px-5 py-2.5 rounded-xl bg-teal text-white text-sm font-semibold"
                >
                  Add a product
                </button>
              )
            }
          />
        ) : (
          <div className="space-y-2 pb-2">
            {products.map((p) => {
              const low = p.stock <= p.low_stock_limit;
              return (
                <div
                  key={p.id}
                  className="bg-white rounded-2xl border border-paperDim px-4 py-3.5 flex items-center gap-3"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-ink truncate">{p.name}</span>
                      {low && (
                        <span className="text-[11px] font-mono font-600 text-amber bg-amber-light px-2 py-0.5 rounded-full shrink-0">
                          {p.stock} left
                        </span>
                      )}
                    </div>
                    <div className="text-sm text-inkFaint mt-0.5 font-nums">
                      {money(p.selling_price)} · stock {p.stock}
                    </div>
                  </div>
                  <button
                    onClick={() => openEdit(p)}
                    aria-label={`Edit ${p.name}`}
                    className="p-2.5 rounded-xl text-teal hover:bg-teal-light shrink-0"
                  >
                    <Pencil size={17} />
                  </button>
                  <button
                    onClick={() => setDeleteTarget(p)}
                    aria-label={`Delete ${p.name}`}
                    className="p-2.5 rounded-xl text-rose hover:bg-rose-light shrink-0"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {!loading && products.length > 0 && (hasPrev || hasNext) && (
          <div className="flex items-center justify-between py-3">
            <button
              onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))}
              disabled={!hasPrev}
              className="flex items-center gap-1 px-3.5 py-2 rounded-xl border border-paperDim text-sm font-medium text-ink disabled:opacity-40"
            >
              <ChevronLeft size={16} /> Prev
            </button>
            <span className="text-xs text-inkFaint font-nums">
              Showing {offset + 1}–{offset + products.length}
            </span>
            <button
              onClick={() => setOffset(offset + PAGE_SIZE)}
              disabled={!hasNext}
              className="flex items-center gap-1 px-3.5 py-2 rounded-xl border border-paperDim text-sm font-medium text-ink disabled:opacity-40"
            >
              Next <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        title={editing ? "Edit product" : "Add product"}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          {formError && (
            <div className="bg-rose-light text-rose text-sm rounded-xl px-3.5 py-2.5">
              {formError}
            </div>
          )}
          <Field label="Name">
            <Input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Amul Gold Milk 500ml"
            />
          </Field>
          <Field label="Category">
            <Select
              required
              value={form.category_id}
              onChange={(e) => setForm({ ...form, category_id: e.target.value })}
            >
              <option value="" disabled>
                Select a category
              </option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Cost price">
              <Input
                type="number"
                step="0.01"
                min="0"
                required
                value={form.cost_price}
                onChange={(e) => setForm({ ...form, cost_price: e.target.value })}
              />
            </Field>
            <Field label="Selling price">
              <Input
                type="number"
                step="0.01"
                min="0"
                required
                value={form.selling_price}
                onChange={(e) => setForm({ ...form, selling_price: e.target.value })}
              />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Stock">
              <Input
                type="number"
                min="0"
                required
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
              />
            </Field>
            <Field label="Low-stock limit">
              <Input
                type="number"
                min="0"
                required
                value={form.low_stock_limit}
                onChange={(e) => setForm({ ...form, low_stock_limit: e.target.value })}
              />
            </Field>
          </div>
          <Field label="Barcode (optional)">
            <Input
              value={form.barcode}
              onChange={(e) => setForm({ ...form, barcode: e.target.value })}
              placeholder="Scan or type a barcode"
            />
          </Field>
          <button
            type="submit"
            disabled={saving}
            className="w-full py-3.5 rounded-xl bg-teal text-white font-semibold disabled:opacity-60"
          >
            {saving ? "Saving…" : editing ? "Save changes" : "Add product"}
          </button>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete this product?"
        message={`"${deleteTarget?.name}" will be permanently removed from your inventory.`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
