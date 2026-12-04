// FILE: client/src/features/accounts/AdminUsersPage.jsx
import { useEffect, useState } from "react";
import { ShieldAlert, UserPlus, Users } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import {
  createManagedUser,
  listManagedUsers,
  updateManagedUserStatus,
} from "./accounts.api";

export default function AdminUsersPage({ onNotify }) {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const isAllowed = user?.role === "admin" || user?.role === "manager";

  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);

  const [newRole, setNewRole] = useState("manager");
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newName, setNewName] = useState("");
  const [newOrg, setNewOrg] = useState("");

  useEffect(() => {
    if (!isAllowed) return undefined;
    let active = true;
    listManagedUsers({ role: roleFilter, status: statusFilter })
      .then((list) => {
        if (active) {
          setUsers(list);
          setError("");
        }
      })
      .catch((err) => {
        if (active) setError(err.message || "Could not load users.");
      });
    return () => {
      active = false;
    };
  }, [isAllowed, roleFilter, statusFilter]);

  async function handleCreate(event) {
    event.preventDefault();
    setCreating(true);
    setError("");
    try {
      const created = await createManagedUser({
        role: newRole,
        email: newEmail,
        password: newPassword,
        displayName: newRole === "freelancer" ? newName : undefined,
        contactName: newRole === "client" ? newName : undefined,
        organizationName: newRole === "client" ? newOrg : undefined,
      });
      setUsers((current) => [...current, created]);
      setNewEmail("");
      setNewPassword("");
      setNewName("");
      setNewOrg("");
      onNotify?.(`Created ${created.role} account for ${created.email}.`, "success");
    } catch (err) {
      setError(err.message || "Could not create user.");
    } finally {
      setCreating(false);
    }
  }

  async function handleStatusChange(userId, nextStatus) {
    setError("");
    try {
      const updated = await updateManagedUserStatus(userId, nextStatus);
      setUsers((current) =>
        current.map((item) =>
          item.userId === userId ? { ...item, accountStatus: updated.accountStatus } : item
        )
      );
      onNotify?.(`Updated user #${userId} status to ${updated.accountStatus}.`, "success");
    } catch (err) {
      setError(err.message || "Could not update user status.");
    }
  }

  if (!isAllowed) {
    return (
      <section className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <ShieldAlert size={28} className="mx-auto text-amber-600" />
        <h1 className="mt-3 text-xl font-bold text-slate-900">Restricted area</h1>
        <p className="mt-2 text-sm text-slate-500">
          Sign in with an admin or manager account to view platform user management.
        </p>
      </section>
    );
  }

  return (
    <section className="animate-fadeInUp mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-slate-900">
            <Users size={22} className="text-teal-700" /> User & Role Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage account statuses and provision admin or manager accounts.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <select
            aria-label="Filter by role"
            value={roleFilter}
            onChange={(event) => setRoleFilter(event.target.value)}
            className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-teal-500"
          >
            <option value="">All roles</option>
            <option value="freelancer">Freelancer</option>
            <option value="client">Client</option>
            <option value="admin">Admin</option>
            <option value="manager">Manager</option>
          </select>
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-teal-500"
          >
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
            <option value="closed">Closed</option>
          </select>
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </p>
      )}

      {isAdmin && (
        <form onSubmit={handleCreate} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <UserPlus size={18} className="text-teal-700" /> Provision New Account
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <select
              value={newRole}
              onChange={(event) => setNewRole(event.target.value)}
              className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-teal-500"
            >
              <option value="manager">Manager</option>
              <option value="admin">Admin</option>
              <option value="client">Client</option>
              <option value="freelancer">Freelancer</option>
            </select>
            <input
              type="email"
              required
              placeholder="Email address"
              value={newEmail}
              onChange={(event) => setNewEmail(event.target.value)}
              className="h-11 rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-teal-500"
            />
            <input
              type="password"
              required
              minLength={12}
              placeholder="Password (12+ chars)"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              className="h-11 rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-teal-500"
            />
            {(newRole === "freelancer" || newRole === "client") && (
              <input
                required
                placeholder={newRole === "client" ? "Contact name" : "Display name"}
                value={newName}
                onChange={(event) => setNewName(event.target.value)}
                className="h-11 rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-teal-500"
              />
            )}
            {newRole === "client" && (
              <input
                placeholder="Organization name (optional)"
                value={newOrg}
                onChange={(event) => setNewOrg(event.target.value)}
                className="h-11 rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-teal-500"
              />
            )}
          </div>
          <button
            type="submit"
            disabled={creating}
            className="mt-4 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-60"
          >
            {creating ? "Creating..." : "Create account"}
          </button>
        </form>
      )}

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-5 py-3.5">ID</th>
              <th className="px-5 py-3.5">Name</th>
              <th className="px-5 py-3.5">Email</th>
              <th className="px-5 py-3.5">Role</th>
              <th className="px-5 py-3.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((account) => (
              <tr key={account.userId} className="hover:bg-slate-50/70">
                <td className="px-5 py-3.5 font-medium text-slate-600">#{account.userId}</td>
                <td className="px-5 py-3.5 font-semibold text-slate-900">{account.displayName}</td>
                <td className="px-5 py-3.5 text-slate-600">{account.email}</td>
                <td className="px-5 py-3.5 capitalize text-slate-700">{account.role}</td>
                <td className="px-5 py-3.5">
                  {isAdmin ? (
                    <select
                      aria-label={`Status for ${account.email}`}
                      value={account.accountStatus}
                      onChange={(event) => handleStatusChange(account.userId, event.target.value)}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold capitalize text-slate-800"
                    >
                      <option value="active">active</option>
                      <option value="suspended">suspended</option>
                      <option value="closed">closed</option>
                    </select>
                  ) : (
                    <span className="capitalize text-slate-700">{account.accountStatus}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}