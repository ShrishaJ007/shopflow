import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Store } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { apiErrorMessage } from "../api/client";
import { Field, Input } from "../components/Field";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(form.email, form.password);
      const dest = location.state?.from || "/";
      navigate(dest, { replace: true });
    } catch (err) {
      setError(apiErrorMessage(err, "Couldn't log in. Check your email and password."));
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
          <p className="text-white/60 text-sm mt-1">Sign in to run your shop</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-paper rounded-2xl p-6 space-y-4 shadow-xl">
          {error && (
            <div className="bg-rose-light text-rose text-sm rounded-xl px-3.5 py-2.5">
              {error}
            </div>
          )}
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
              autoComplete="current-password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="••••••••"
            />
          </Field>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-teal text-white font-semibold active:bg-teal-dark disabled:opacity-60 transition-colors"
          >
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p className="text-center text-white/70 text-sm mt-6">
          New to ShopFlow?{" "}
          <Link to="/register" className="text-white font-semibold underline underline-offset-2">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
