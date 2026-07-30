import { useEffect, useMemo, useState } from "react";
import { Plus, Search, Users, Pencil, Trash2, Phone } from "lucide-react";
import client, { apiErrorMessage } from "../api/client";
import PageHeader from "../components/PageHeader";
import EmptyState from "../components/EmptyState";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";
import { Field, Input } from "../components/Field";

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: "", phone: "" });
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await client.get("/customers");
      setCustomers(res.data);
    } catch (err) {
      setError(apiErrorMessage(err, "Couldn't load customers."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) => c.name.toLowerCase().includes(q) || c.phone.includes(q)
    );
  }, [customers, search]);

  function openAdd() {
    setEditing(null);
    setForm({ name: "", phone: "" });
    setFormError("");
    setModalOpen(true);
  }

  function openEdit(customer) {
    setEditing(customer);
    setForm({ name: customer.name, phone: customer.phone });
    setFormError("");
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      if (editing) {
        await client.patch(`/customers/${editing.id}`, form);
      } else {
        await client.post("/customers", form);
      }
      setModalOpen(false);
      load();
    } catch (err) {
      setFormError(apiErrorMessage(err, "Couldn't save this customer."));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await client.delete(`/customers/${deleteTarget.id}`);
      setDeleteTarget(null);
      load();
    } catch (err) {
      setError(apiErrorMessage(err, "Couldn't delete this customer."));
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Customers"
        subtitle={customers.length ? `${customers.length} customers` : undefined}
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
        <div className="relative">
          <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-inkFaint" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or phone…"
            className="w-full pl-10 pr-3.5 py-3 rounded-xl border border-paperDim bg-white text-[15px] focus:border-teal focus:ring-1 focus:ring-teal outline-none"
          />
        </div>

        {error && (
          <div className="bg-rose-light text-rose text-sm rounded-xl px-4 py-3">{error}</div>
        )}

        {loading ? (
          <div className="space-y-2">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-16 rounded-2xl bg-paperDim animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Users}
            title={search ? "No matching customers" : "No customers yet"}
            hint={
              search
                ? "Try a different name or phone number."
                : "Add customers to track who you're billing, or just use walk-in sales."
            }
            action={
              !search && (
                <button
                  onClick={openAdd}
                  className="px-5 py-2.5 rounded-xl bg-teal text-white text-sm font-semibold"
                >
                  Add a customer
                </button>
              )
            }
          />
        ) : (
          <div className="space-y-2 pb-2">
            {filtered.map((c) => (
              <div
                key={c.id}
                className="bg-white rounded-2xl border border-paperDim px-4 py-3.5 flex items-center gap-3"
              >
                <div className="w-9 h-9 rounded-full bg-teal-light text-teal-dark flex items-center justify-center shrink-0 font-display font-600">
                  {c.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-ink truncate">{c.name}</div>
                  <div className="text-sm text-inkFaint flex items-center gap-1 mt-0.5 font-nums">
                    <Phone size={12} /> {c.phone}
                  </div>
                </div>
                <button
                  onClick={() => openEdit(c)}
                  aria-label={`Edit ${c.name}`}
                  className="p-2.5 rounded-xl text-teal hover:bg-teal-light shrink-0"
                >
                  <Pencil size={17} />
                </button>
                <button
                  onClick={() => setDeleteTarget(c)}
                  aria-label={`Delete ${c.name}`}
                  className="p-2.5 rounded-xl text-rose hover:bg-rose-light shrink-0"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        title={editing ? "Edit customer" : "Add customer"}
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
              autoFocus
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Customer's name"
            />
          </Field>
          <Field label="Phone">
            <Input
              required
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="10-digit mobile number"
            />
          </Field>
          <button
            type="submit"
            disabled={saving}
            className="w-full py-3.5 rounded-xl bg-teal text-white font-semibold disabled:opacity-60"
          >
            {saving ? "Saving…" : editing ? "Save changes" : "Add customer"}
          </button>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete this customer?"
        message={`"${deleteTarget?.name}" will be permanently removed from your customer list.`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
