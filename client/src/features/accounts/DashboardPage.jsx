// FILE: client/src/features/accounts/DashboardPage.jsx
import { ArrowRight, BriefcaseBusiness, ShieldCheck, Sparkles, UserCheck, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const actionsByRole = {
  freelancer: [
    { label: "Edit my profile", description: "Update hourly rate, bio, portfolio, and availability.", to: "/settings" },
    { label: "Browse open AI projects", description: "Find open client projects and submit proposals.", to: "/projects" },
    { label: "My proposals & assignments", description: "Track submitted bids and active deliverables.", to: "/assignments" },
  ],
  client: [
    { label: "Edit organization profile", description: "Manage contact details, website, and billing info.", to: "/settings" },
    { label: "Browse AI freelancers", description: "Discover verified AI talent and view ratings.", to: "/talent" },
    { label: "Manage my projects", description: "Post projects, review proposals, and approve milestones.", to: "/projects/mine" },
  ],
  admin: [
    { label: "User & role management", description: "Create admin/manager accounts and manage account status.", to: "/admin/users" },
    { label: "View platform reports", description: "Inspect project activity and revenue summaries.", to: "/reports" },
    { label: "Monitor payments", description: "Review payment records across assignments.", to: "/payments" },
  ],
  manager: [
    { label: "Analytics & reports", description: "Analyze project trends, skills demand, and revenue.", to: "/reports" },
    { label: "User overview", description: "Review active platform users and roles.", to: "/admin/users" },
    { label: "Browse projects", description: "Monitor ongoing AI marketplace projects.", to: "/projects" },
  ],
};

export default function DashboardPage() {
  const { user } = useAuth();
  const role = user?.role || "freelancer";
  const actions = actionsByRole[role] || actionsByRole.freelancer;

  return (
    <section className="animate-fadeInUp mx-auto max-w-5xl space-y-6">
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="bg-gradient-to-br from-teal-700 via-teal-600 to-indigo-700 px-7 py-9 text-white sm:px-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold">
            <Sparkles size={14} /> <span className="capitalize">{role}</span> workspace
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight">
            {user ? `Welcome back, ${user.displayName}` : "Welcome to Workwise"}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-teal-50">
            {user
              ? `Signed in as ${user.email || "active member"} (${role}).`
              : "Sign in or switch a demo role in the header to explore your workspace."}
          </p>
        </div>

        <div className="grid gap-4 p-6 sm:grid-cols-3 sm:p-8">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <UserCheck size={18} className="text-teal-700" />
            <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Account status</p>
            <p className="mt-1 text-base font-bold text-slate-900">{user ? "Active session" : "Guest"}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <ShieldCheck size={18} className="text-indigo-700" />
            <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Role</p>
            <p className="mt-1 text-base font-bold capitalize text-slate-900">{role}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <BriefcaseBusiness size={18} className="text-teal-700" />
            <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Quick access</p>
            <Link to="/settings" className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-teal-700 hover:text-teal-800">
              Account settings <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {actions.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-teal-200 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <Users size={18} className="text-teal-700" />
              <ArrowRight size={16} className="text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-teal-700" />
            </div>
            <h2 className="mt-3 font-semibold text-slate-900 group-hover:text-teal-700">{item.label}</h2>
            <p className="mt-1.5 text-sm leading-6 text-slate-500">{item.description}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}