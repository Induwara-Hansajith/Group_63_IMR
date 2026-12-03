import { Bell, BriefcaseBusiness, ChevronDown, Search, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const roleLabels = {
    freelancer: "Freelancer",
    client: "Client",
    admin: "Admin",
};

export default function Navbar({ onSearch }) {
    const { user, switchDemoRole } = useAuth();

    function handleSearch(event) {
        event.preventDefault();
        const query = new FormData(event.currentTarget).get("q")?.toString().trim();
        if (query) onSearch?.(query);
    }

    return (
        <header className="glass sticky top-0 z-40 border-b border-slate-200/80">
            <div className="mx-auto flex h-[72px] max-w-[1600px] items-center gap-4 px-4 sm:px-6 lg:px-8">
                <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label="Go to home">
                    <span className="grid h-9 w-9 place-items-center rounded-xl bg-teal-600 text-white shadow-sm">
                        <BriefcaseBusiness size={19} />
                    </span>
                    <span className="text-lg font-bold tracking-tight text-slate-900">
                        work<span className="text-teal-600">wise</span>
                    </span>
                </Link>

                <form onSubmit={handleSearch} className="relative mx-auto hidden w-full max-w-xl md:block">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                        aria-label="Search marketplace"
                        name="q"
                        placeholder="Search projects, skills, or talent"
                        className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/80 pl-10 pr-4 text-sm outline-none transition focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-500/10"
                    />
                </form>

                <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
                    <div className="hidden items-center gap-1 rounded-full border border-indigo-100 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 lg:flex">
                        <Sparkles size={14} />
                        AI-powered
                    </div>

                    <label className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 sm:flex">
                        <span className="text-slate-400">Demo:</span>
                        <select
                            aria-label="Switch demo role"
                            value={user?.role ?? ""}
                            onChange={(event) => switchDemoRole(event.target.value)}
                            className="max-w-[105px] bg-transparent font-semibold text-slate-800 outline-none"
                        >
                            <option value="" disabled>
                                Choose role
                            </option>
                            <option value="freelancer">Freelancer</option>
                            <option value="client">Client</option>
                            <option value="admin">Admin</option>
                        </select>
                    </label>

                    <button
                        type="button"
                        aria-label="Notifications"
                        className="relative grid h-10 w-10 place-items-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
                    >
                        <Bell size={19} />
                        <span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-white bg-rose-500" />
                    </button>

                    {user ? (
                        <div className="hidden items-center gap-2.5 border-l border-slate-200 pl-3 sm:flex">
                            <div className="grid h-9 w-9 place-items-center rounded-full bg-teal-100 text-sm font-bold text-teal-800">
                                {user.displayName?.slice(0, 1)?.toUpperCase() ?? "U"}
                            </div>
                            <div className="hidden leading-tight lg:block">
                                <p className="max-w-28 truncate text-sm font-semibold text-slate-800">{user.displayName}</p>
                                <p className="text-xs text-slate-500">{roleLabels[user.role] ?? "Member"}</p>
                            </div>
                            <ChevronDown size={15} className="text-slate-400" />
                        </div>
                    ) : (
                        <Link
                            to="/login"
                            className="rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700"
                        >
                            Sign in
                        </Link>
                    )}
                </div>
            </div>
        </header>
    );
}