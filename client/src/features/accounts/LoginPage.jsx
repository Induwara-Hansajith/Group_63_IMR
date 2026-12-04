// FILE: client/src/features/accounts/LoginPage.jsx
import { useState } from "react";
import { Eye, EyeOff, LockKeyhole, Sparkles } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { loginAccount } from "./accounts.api";

const roles = [
  { value: "client", title: "I'm a Client", description: "Hiring for a project" },
  { value: "freelancer", title: "I'm a Freelancer", description: "Looking for work" },
];

export default function LoginPage() {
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

    try {
      const result = await loginAccount({
        email: form.get("email"),
        password: form.get("password"),
        role,
      });
      const user = result.user ?? result.account ?? result;
      login(user, result.token ?? result.accessToken ?? null);
      navigate("/dashboard");
    } catch (requestError) {
      setError(requestError.message || "Unable to sign in. Please check your details.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto grid min-h-[calc(100vh-160px)] max-w-6xl items-center gap-10 py-8 lg:grid-cols-2">
      <section className="hidden rounded-3xl bg-gradient-to-br from-teal-800 via-teal-700 to-indigo-800 p-10 text-white shadow-xl lg:block">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-teal-100">
          <Sparkles size={14} /> Welcome to workwise
        </span>
        <h1 className="mt-8 text-4xl font-bold leading-tight">
          Good work starts with a great connection.
        </h1>
        <p className="mt-4 max-w-md leading-7 text-teal-50">
          Sign in to pick up where you left off and make progress on work that matters.
        </p>
        <div className="mt-10 rounded-2xl border border-white/15 bg-white/10 p-5">
          <p className="text-sm leading-6 text-teal-50">
            "The right people, clear expectations, and a thoughtful process made all the difference."
          </p>
          <p className="mt-4 text-sm font-semibold">Workwise community member</p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-teal-50 text-teal-700">
          <LockKeyhole size={22} />
        </div>
        <div className="mt-4 text-center">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Welcome back</h2>
          <p className="mt-2 text-sm text-slate-500">Sign in to your Workwise account</p>
        </div>

        <div className="mt-7 grid grid-cols-2 gap-3">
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
              <span className="mt-1 block text-xs text-slate-500">{item.description}</span>
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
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
                autoComplete="current-password"
                required
                minLength={6}
                placeholder="Enter your password"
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
            {busy ? "Signing in..." : "Sign in"}
          </button>
        </form>
        <p className="mt-5 text-center text-sm text-slate-500">
          New to Workwise?{" "}
          <Link to="/register" className="font-semibold text-teal-700 hover:text-teal-800">
            Create an account
          </Link>
        </p>
      </section>
    </main>
  );
}