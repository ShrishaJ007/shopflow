import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Store, CheckCircle2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { apiErrorMessage } from "../api/client";
import { Field, Input } from "../components/Field";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      setDone(true);
      setTimeout(() => navigate("/login"), 1200);
    } catch (err) {
      setError(apiErrorMessage(err, "Couldn't create your account. Please try again."));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-teal-dark flex flex-col justify-center items-center px-6 py-10">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-paper flex items-center justify-center mb-4">
            <Store size={26} className="text-teal-dark" strokeWidth={2} />
          </div>
          <h1 className="font-display font-700 text-3xl text-paper">ShopFlow</h1>
          <p className="text-white/60 text-sm mt-1">Set up your shop's account</p>
        </div>

        {done ? (
          <div className="bg-paper rounded-2xl p-8 shadow-xl flex flex-col items-center text-center">
            <CheckCircle2 size={36} className="text-cash mb-3" />
            <div className="font-display font-600 text-lg text-ink">Account created</div>
            <p className="text-sm text-inkFaint mt-1">Taking you to sign in…</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-paper rounded-2xl p-6 space-y-4 shadow-xl">
            {error && (
              <div className="bg-rose-light text-rose text-sm rounded-xl px-3.5 py-2.5">
                {error}
              </div>
            )}
            <Field label="Shop owner name">
              <Input
                required
                autoComplete="name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Ramesh Kumar"
              />
            </Field>
            <Field label="Email">
              <Input
                type="email"
                required
                autoComplete="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@shop.com"
              />
            </Field>
            <Field label="Password">
              <Input
                type="password"
                required
                autoComplete="new-password"
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="At least 6 characters"
              />
            </Field>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-teal text-white font-semibold active:bg-teal-dark disabled:opacity-60 transition-colors"
            >
              {loading ? "Creating account…" : "Create account"}
            </button>
          </form>
        )}

        <p className="text-center text-white/70 text-sm mt-6">
          Already have an account?{" "}
          <Link to="/login" className="text-white font-semibold underline underline-offset-2">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
