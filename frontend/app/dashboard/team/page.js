"use client";

import { useEffect, useState } from "react";
import PageHeader from "@/components/dashboard/PageHeader";
import { useAuth } from "@/components/auth/AuthProvider";
import {
  inviteMember,
  listMembers,
  updateMemberRole,
  removeMember,
  TEAM_ROLES,
} from "@/lib/userStore";

export default function Team() {
  const { user } = useAuth();
  const ownerName = user?.displayName || user?.email?.split("@")[0] || "You";
  const ownerInitial = ownerName.charAt(0).toUpperCase();

  const [members, setMembers] = useState([]);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("viewer");
  const [busy, setBusy] = useState(false);

  const refresh = async () => {
    if (user) setMembers(await listMembers(user.uid));
  };
  useEffect(() => {
    refresh();
  }, [user]);

  const invite = async () => {
    if (!user || !email) return;
    setBusy(true);
    try {
      await inviteMember(user.uid, email, role);
      setEmail("");
      await refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="px-8 py-10">
      <PageHeader
        title="Team"
        subtitle="Invite teammates and manage their roles (RBAC) across your workspace."
      />

      {/* Invite */}
      <div className="card mb-6">
        <p className="font-medium">Invite a teammate</p>
        <div className="mt-3 flex flex-wrap items-end gap-3">
          <div className="flex-1 min-w-[220px]">
            <label className="text-xs text-ink-muted">Email</label>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="teammate@company.com"
              className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
            />
          </div>
          <div>
            <label className="text-xs text-ink-muted">Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="mt-1 rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
            >
              {TEAM_ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <button onClick={invite} disabled={busy || !email} className="btn-brand disabled:opacity-60">
            {busy ? "Inviting…" : "+ Invite"}
          </button>
        </div>
      </div>

      {/* Members */}
      <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-neutral-200 text-left text-xs uppercase tracking-wide text-ink-muted">
              <th className="px-5 py-3 font-medium">Member</th>
              <th className="px-5 py-3 font-medium">Email</th>
              <th className="px-5 py-3 font-medium">Role</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {/* Owner (current user) */}
            <tr className="border-b border-neutral-100">
              <td className="px-5 py-4">
                <span className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-xs font-semibold text-white">
                    {ownerInitial}
                  </span>
                  <span className="font-medium">{ownerName}</span>
                </span>
              </td>
              <td className="px-5 py-4 text-ink-soft">{user?.email || "—"}</td>
              <td className="px-5 py-4">
                <span className="chip">Owner</span>
              </td>
              <td className="px-5 py-4">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-green-600">
                  <span className="h-2 w-2 rounded-full bg-green-500" /> Active
                </span>
              </td>
              <td></td>
            </tr>

            {members.map((m) => (
              <tr key={m.id} className="border-b border-neutral-100 last:border-0">
                <td className="px-5 py-4">
                  <span className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-neutral-300 text-xs font-semibold text-white">
                      {(m.email || "?").charAt(0).toUpperCase()}
                    </span>
                    <span className="font-medium">{m.email?.split("@")[0]}</span>
                  </span>
                </td>
                <td className="px-5 py-4 text-ink-soft">{m.email}</td>
                <td className="px-5 py-4">
                  <select
                    value={m.role}
                    onChange={(e) => updateMemberRole(user.uid, m.id, e.target.value).then(refresh)}
                    className="rounded-lg border border-neutral-200 px-2 py-1 text-xs focus:border-brand-500 focus:outline-none"
                  >
                    {TEAM_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-5 py-4">
                  <span className="text-xs font-medium text-amber-600">{m.status || "invited"}</span>
                </td>
                <td className="px-5 py-4 text-right">
                  <button
                    onClick={() => removeMember(user.uid, m.id).then(refresh)}
                    className="text-xs font-medium text-red-500"
                  >
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-4 text-xs text-ink-muted">
        Roles: <strong>admin</strong> (full access), <strong>editor</strong> (run
        workflows, manage keys), <strong>viewer</strong> (read-only). Enforced by
        the backend authorizer.
      </p>
    </div>
  );
}
