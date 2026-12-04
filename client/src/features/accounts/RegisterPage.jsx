// FILE: client/src/features/accounts/RegisterPage.jsx
import { useState } from "react";
import { Eye, EyeOff, Sparkles, UserRoundPlus } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { registerAccount } from "./accounts.api";

const roles = [
  { value: "client", title: "I'm a Client", description: "I want to hire great talent" },
  { value: "freelancer", title: "I'm a Freelancer", description: "I want to find great work" },
];

export default function RegisterPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [role, setRole] = useState("freelancer");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const form = new FormData(event.currentTarget);

    const displayName = String(form.get("displayName") || "").trim();
    const organizationName = String(form.get("organizationName") || "").trim();

    const account = {
      email: String(form.get("email") || "").trim(),
      password: String(form.get("password") || ""),
      role,
      profile:
        role === "client"
          ? {
              contactName: displayName,
              organizationName: organizationName || null,
            }
          : {
              displayName,
            },
    };

    try {
      const result = await registerAccount(account);
      const user = result.user ?? result.account ?? { ...account, displayName, userId: result.userId };
      login(user, result.token ?? result.accessToken ?? null);
      navigate("/dashboard");
    } catch (requestError) {
      setError(requestError.message || "Unable to create your account. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto grid min-h-[calc(100vh-160px)] max-w-6xl items-center gap-10 py-8 lg:grid-cols-2">
      <section className="hidden rounded-3xl bg-gradient-to-br from-indigo-800 via-indigo-700 to-teal-700 p-10 text-white shadow-xl lg:block">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-indigo-100">
          <Sparkles size={14} /> Make your next move
        </span>
        <h1 className="mt-8 text-4xl font-bold leading-tight">
          A community built around doing your best work.
        </h1>
        <p className="mt-4 max-w-md leading-7 text-indigo-50">
          Join independent AI talent and teams who believe great outcomes start with great collaboration.
        </p>
        <div className="mt-10 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-white/15 bg-white/10 p-4">
            <p className="text-2xl font-bold">10k+</p>
            <p className="mt-1 text-xs text-indigo-100">professionals</p>
          </div>
          <div className="rounded-2xl border border-white/15 bg-white/10 p-4">
            <p className="text-2xl font-bold">4.9/5</p>
            <p className="mt-1 text-xs text-indigo-100">community rating</p>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-indigo-50 text-indigo-700">
          <UserRoundPlus size={22} />
        </div>
        <div className="mt-4 text-center">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Create your account</h2>
          <p className="mt-2 text-sm text-slate-500">Choose how you want to use Workwise</p>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3">
          {roles.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setRole(item.value)}
              className={`rounded-xl border p-3 text-left transition ${
                role === item.value
                  ? "border-teal-500 bg-teal-50 ring-2 ring-teal-500/10"
                  : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <span className="block text-sm font-semibold text-slate-800">{item.title}</span>
              <span className="mt-1 block text-xs leading-5 text-slate-500">{item.description}</span>
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">
              {role === "client" ? "Contact name" : "Display name"}
            </span>
            <input
              name="displayName"
              autoComplete="name"
              required
              minLength={2}
              placeholder={role === "client" ? "Primary contact full name" : "Your public display name"}
              className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10"
            />
          </label>
          {role === "client" && (
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-slate-700">
                Organization name (optional)
              </span>
              <input
                name="organizationName"
                autoComplete="organization"
                placeholder="Company or team name"
                className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10"
              />
            </label>
          )}
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">Email address</span>
            <input
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="you@example.com"
              className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">Password</span>
            <span className="relative block">
              <input
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                required
                minLength={12}
                placeholder="At least 12 characters"
                className="h-11 w-full rounded-xl border border-slate-200 px-3.5 pr-11 text-sm outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10"
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((value) => !value)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </span>
          </label>
          {error && (
            <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:opacity-60"
          >
            {busy ? "Creating account..." : "Create account"}
          </button>
        </form>
        <p className="mt-5 text-center text-sm text-slate-500">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-teal-700 hover:text-teal-800">
            Sign in
          </Link>
        </p>
      </section>
    </main>
  );
}