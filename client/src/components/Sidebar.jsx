import { useState } from "react";
import {
    Activity,
    BriefcaseBusiness,
    ChevronLeft,
    ChevronRight,
    CircleDollarSign,
    FileText,
    FolderKanban,
    LayoutDashboard,
    LifeBuoy,
    Settings2,
    Sparkles,
    Users,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const navigationByRole = {
    freelancer: [
        { label: "Overview", to: "/dashboard", icon: LayoutDashboard },
        { label: "Browse projects", to: "/projects", icon: BriefcaseBusiness },
        { label: "My proposals", to: "/proposals", icon: FileText },
        { label: "My assignments", to: "/assignments", icon: FolderKanban },
        { label: "Services", to: "/services", icon: Sparkles },
        { label: "Payments", to: "/payments", icon: CircleDollarSign },
    ],
    client: [
        { label: "Overview", to: "/dashboard", icon: LayoutDashboard },
        { label: "Browse talent", to: "/talent", icon: Users },
        { label: "Post a project", to: "/projects/new", icon: BriefcaseBusiness },
        { label: "My projects", to: "/projects/mine", icon: FolderKanban },
        { label: "Assignments", to: "/assignments", icon: FileText },
        { label: "Payments", to: "/payments", icon: CircleDollarSign },
    ],
    admin: [
        { label: "Overview", to: "/dashboard", icon: LayoutDashboard },
        { label: "Users", to: "/admin/users", icon: Users },
        { label: "Projects", to: "/projects", icon: BriefcaseBusiness },
        { label: "Reports", to: "/reports", icon: Activity },
        { label: "Payments", to: "/payments", icon: CircleDollarSign },
    ],
};

export default function Sidebar() {
    const { user } = useAuth();
    const [collapsed, setCollapsed] = useState(false);
    const role = user?.role ?? "freelancer";
    const links = navigationByRole[role] ?? navigationByRole.freelancer;

    return (
        <aside
            className={`hidden shrink-0 border-r border-slate-200 bg-white transition-[width] duration-200 lg:block ${collapsed ? "w-[76px]" : "w-64"
                }`}
        >
            <div className={`flex h-full min-h-[calc(100vh-72px)] flex-col ${collapsed ? "px-3" : "px-4"}`}>
                <div className={`flex items-center pt-6 ${collapsed ? "justify-center" : "justify-between"}`}>
                    {!collapsed && (
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">Workspace</p>
                            <p className="mt-1 text-sm font-semibold capitalize text-slate-700">{role} workspace</p>
                        </div>
                    )}
                    <button
                        type="button"
                        onClick={() => setCollapsed((value) => !value)}
                        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                        className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                    >
                        {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
                    </button>
                </div>

                <nav aria-label="Main navigation" className="mt-6 flex-1 space-y-1">
                    {links.map(({ label, to, icon: Icon }) => (
                        <NavLink
                            key={to}
                            to={to}
                            title={collapsed ? label : undefined}
                            className={({ isActive }) =>
                                `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${isActive
                                    ? "bg-teal-50 text-teal-800"
                                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                                } ${collapsed ? "justify-center px-2" : ""}`
                            }
                        >
                            <Icon size={18} className="shrink-0" />
                            {!collapsed && <span>{label}</span>}
                        </NavLink>
                    ))}
                </nav>

                <div className="space-y-1 border-t border-slate-100 py-4">
                    <NavLink
                        to="/settings"
                        title={collapsed ? "Settings" : undefined}
                        className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 ${collapsed ? "justify-center px-2" : ""
                            }`}
                    >
                        <Settings2 size={18} />
                        {!collapsed && "Settings"}
                    </NavLink>
                    <div className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-500 ${collapsed ? "justify-center px-2" : ""}`}>
                        <LifeBuoy size={18} />
                        {!collapsed && <span>Help center</span>}
                    </div>
                </div>
            </div>
        </aside>
    );
}