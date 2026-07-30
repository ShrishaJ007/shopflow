import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Tags, Users, CheckCircle2 } from "lucide-react";
import client, { apiErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import PageHeader from "../components/PageHeader";
import { Field, Input } from "../components/Field";

export default function Settings() {
  const { user, refreshUser } = useAuth();
  const [profileForm, setProfileForm] = useState({ name: "", email: "" });
  const [profileError, setProfileError] = useState("");
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  const [pwForm, setPwForm] = useState({ current_password: "", new_password: "" });
  const [pwError, setPwError] = useState("");
  const [pwSuccess, setPwSuccess] = useState(false);
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    if (user) setProfileForm({ name: user.name, email: user.email });
  }, [user]);

  async function handleProfileSave(e) {
    e.preventDefault();
    setSavingProfile(true);
    setProfileError("");
    setProfileSuccess(false);
    try {
      await client.patch("/auth/me", profileForm);
      await refreshUser();
      setProfileSuccess(true);
      setTimeout(() => setProfileSuccess(false), 2500);
    } catch (err) {
      setProfileError(apiErrorMessage(err, "Couldn't update your profile."));
    } finally {
      setSavingProfile(false);
    }
  }

  async function handlePasswordSave(e) {
    e.preventDefault();
    setSavingPw(true);
    setPwError("");
    setPwSuccess(false);
    try {
      await client.post("/auth/change-password", pwForm);
      setPwForm({ current_password: "", new_password: "" });
      setPwSuccess(true);
      setTimeout(() => setPwSuccess(false), 2500);
    } catch (err) {
      setPwError(apiErrorMessage(err, "Couldn't change your password."));
    } finally {
      setSavingPw(false);
    }
  }

  return (
    <div>
      <PageHeader title="Settings" subtitle="Your profile and shop preferences" />

      <div className="px-4 md:px-8 space-y-6 max-w-md">
        {/* Mobile-only quick links to screens not in the bottom tab bar */}
        <div className="md:hidden grid grid-cols-2 gap-3">
          <Link
            to="/categories"
            className="bg-white rounded-2xl border border-paperDim p-4 flex flex-col gap-2"
          >
            <div className="w-9 h-9 rounded-xl bg-teal-light text-teal-dark flex items-center justify-center">
              <Tags size={17} />
            </div>
            <span className="text-sm font-semibold text-ink">Categories</span>
          </Link>
          <Link
            to="/customers"
            className="bg-white rounded-2xl border border-paperDim p-4 flex flex-col gap-2"
          >
            <div className="w-9 h-9 rounded-xl bg-teal-light text-teal-dark flex items-center justify-center">
              <Users size={17} />
            </div>
            <span className="text-sm font-semibold text-ink">Customers</span>
          </Link>
        </div>

        <section className="bg-white rounded-2xl border border-paperDim p-5">
          <h2 className="font-display font-600 text-base text-ink mb-4">Profile</h2>
          <form onSubmit={handleProfileSave} className="space-y-4">
            {profileError && (
              <div className="bg-rose-light text-rose text-sm rounded-xl px-3.5 py-2.5">
                {profileError}
              </div>
            )}
            {profileSuccess && (
              <div className="flex items-center gap-2 bg-cash-light text-cash text-sm rounded-xl px-3.5 py-2.5">
                <CheckCircle2 size={16} /> Profile updated
              </div>
            )}
            <Field label="Name">
              <Input
                required
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
              />
            </Field>
            <Field label="Email">
              <Input
                type="email"
                required
                value={profileForm.email}
                onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
              />
            </Field>
            <button
              type="submit"
              disabled={savingProfile}
              className="w-full py-3 rounded-xl bg-teal text-white font-semibold disabled:opacity-60"
            >
              {savingProfile ? "Saving…" : "Save profile"}
            </button>
          </form>
        </section>

        <section className="bg-white rounded-2xl border border-paperDim p-5">
          <h2 className="font-display font-600 text-base text-ink mb-4">Change password</h2>
          <form onSubmit={handlePasswordSave} className="space-y-4">
            {pwError && (
              <div className="bg-rose-light text-rose text-sm rounded-xl px-3.5 py-2.5">
                {pwError}
              </div>
            )}
            {pwSuccess && (
              <div className="flex items-center gap-2 bg-cash-light text-cash text-sm rounded-xl px-3.5 py-2.5">
                <CheckCircle2 size={16} /> Password changed
              </div>
            )}
            <Field label="Current password">
              <Input
                type="password"
                required
                autoComplete="current-password"
                value={pwForm.current_password}
                onChange={(e) => setPwForm({ ...pwForm, current_password: e.target.value })}
              />
            </Field>
            <Field label="New password">
              <Input
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={pwForm.new_password}
                onChange={(e) => setPwForm({ ...pwForm, new_password: e.target.value })}
              />
            </Field>
            <button
              type="submit"
              disabled={savingPw}
              className="w-full py-3 rounded-xl bg-ink text-white font-semibold disabled:opacity-60"
            >
              {savingPw ? "Updating…" : "Change password"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
