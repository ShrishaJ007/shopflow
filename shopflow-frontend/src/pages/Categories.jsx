import { useEffect, useState } from "react";
import { Plus, Tags, Pencil, Trash2 } from "lucide-react";
import client, { apiErrorMessage } from "../api/client";
import PageHeader from "../components/PageHeader";
import EmptyState from "../components/EmptyState";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";
import { Field, Input } from "../components/Field";

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState("");
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await client.get("/categories");
      setCategories(res.data);
    } catch (err) {
      setError(apiErrorMessage(err, "Couldn't load categories."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function openAdd() {
    setEditing(null);
    setName("");
    setFormError("");
    setModalOpen(true);
  }

  function openEdit(cat) {
    setEditing(cat);
    setName(cat.name);
    setFormError("");
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      if (editing) {
        await client.patch(`/categories/${editing.id}`, { name });
      } else {
        await client.post("/categories", { name });
      }
      setModalOpen(false);
      load();
    } catch (err) {
      setFormError(apiErrorMessage(err, "Couldn't save this category."));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await client.delete(`/categories/${deleteTarget.id}`);
      setDeleteTarget(null);
      load();
    } catch (err) {
      setError(apiErrorMessage(err, "Couldn't delete this category."));
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Categories"
        subtitle={categories.length ? `${categories.length} categories` : undefined}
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

      <div className="px-4 md:px-8">
        {error && (
          <div className="bg-rose-light text-rose text-sm rounded-xl px-4 py-3 mb-3">{error}</div>
        )}

        {loading ? (
          <div className="space-y-2">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-16 rounded-2xl bg-paperDim animate-pulse" />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <EmptyState
            icon={Tags}
            title="No categories yet"
            hint="Categories help organize products, like Snacks, Dairy, or Stationery."
            action={
              <button
                onClick={openAdd}
                className="px-5 py-2.5 rounded-xl bg-teal text-white text-sm font-semibold"
              >
                Add a category
              </button>
            }
          />
        ) : (
          <div className="space-y-2">
            {categories.map((c) => (
              <div
                key={c.id}
                className="bg-white rounded-2xl border border-paperDim px-4 py-3.5 flex items-center gap-3"
              >
                <div className="w-9 h-9 rounded-xl bg-teal-light text-teal-dark flex items-center justify-center shrink-0">
                  <Tags size={16} />
                </div>
                <span className="flex-1 font-medium text-ink truncate">{c.name}</span>
                <button
                  onClick={() => openEdit(c)}
                  aria-label={`Edit ${c.name}`}
                  className="p-2.5 rounded-xl text-teal hover:bg-teal-light"
                >
                  <Pencil size={17} />
                </button>
                <button
                  onClick={() => setDeleteTarget(c)}
                  aria-label={`Delete ${c.name}`}
                  className="p-2.5 rounded-xl text-rose hover:bg-rose-light"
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
        title={editing ? "Edit category" : "Add category"}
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
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Dairy"
            />
          </Field>
          <button
            type="submit"
            disabled={saving}
            className="w-full py-3.5 rounded-xl bg-teal text-white font-semibold disabled:opacity-60"
          >
            {saving ? "Saving…" : editing ? "Save changes" : "Add category"}
          </button>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete this category?"
        message={`"${deleteTarget?.name}" will be permanently removed. Products in it will need a new category.`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
