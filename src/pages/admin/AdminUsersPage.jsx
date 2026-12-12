import React, { useState } from 'react';
import { Search, ShieldBan, ShieldCheck, BadgeCheck } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { AdminShell } from '../../components/layout/AdminShell';
import { StatusBadge, Badge, CompanyAvatar } from '../../components/ui/Badge';

export function AdminUsersPage() {
  const { users, companies, adminToggleUserStatus, adminToggleVerifyCompany } = usePortal();
  const [tab, setTab] = useState('users');
  const [search, setSearch] = useState('');

  const filteredUsers = users.filter((u) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.role.toLowerCase().includes(q)
    );
  });

  const filteredCompanies = companies.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return c.name.toLowerCase().includes(q) || c.industry.toLowerCase().includes(q);
  });

  return (
    <AdminShell
      title="Users & Companies"
      subtitle="Manage accounts, suspend policy-violating users, and verify hiring organizations."
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex rounded-xl bg-[#F6F9FC] border border-[#C8D6E5] p-1 w-fit">
          <button
            type="button"
            onClick={() => setTab('users')}
            className={`rounded-lg px-4 py-2 text-xs font-semibold ${
              tab === 'users' ? 'bg-[#0F1E36] text-[#F8FAFC]' : 'text-[#3B4F6B]'
            }`}
          >
            Users ({users.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('companies')}
            className={`rounded-lg px-4 py-2 text-xs font-semibold ${
              tab === 'companies' ? 'bg-[#0F1E36] text-[#F8FAFC]' : 'text-[#3B4F6B]'
            }`}
          >
            Companies ({companies.length})
          </button>
        </div>

        <div className="w-full sm:w-72 flex items-center gap-2 rounded-xl bg-[#F6F9FC] border border-[#C8D6E5] px-3 py-2">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by name, email, or role..."
            className="w-full bg-transparent text-xs text-[#0F1E36] placeholder-slate-400 focus:outline-none"
          />
        </div>
      </div>

      {tab === 'users' ? (
        <div className="admin-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#C8D6E5] text-[11px] uppercase tracking-wider text-[#3B4F6B] bg-[#EBF1F7]">
                  <th className="px-5 py-3.5">User</th>
                  <th className="px-5 py-3.5">Role</th>
                  <th className="px-5 py-3.5">Joined</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D6E1ED] text-xs">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-[#EBF1F7]">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-[#0F1E36]">{u.name}</p>
                      <p className="text-[#3B4F6B] font-mono text-[11px]">{u.email}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge
                        variant={
                          u.role === 'admin' ? 'amber' : u.role === 'employer' ? 'cyan' : 'indigo'
                        }
                      >
                        {u.role}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-[#3B4F6B] font-mono">{u.joinedAt}</td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={u.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {u.role !== 'admin' && (
                        <button
                          type="button"
                          onClick={() => adminToggleUserStatus(u.id)}
                          className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold border ${
                            u.status === 'Active'
                              ? 'bg-[#FADDDD] border-[#E89D9D] text-[#881B1B] hover:bg-[#FECACA]'
                              : 'bg-[#D6EFEA] border-[#82CCC4] text-[#125236] hover:bg-[#DCEFEA]'
                          }`}
                        >
                          {u.status === 'Active' ? (
                            <>
                              <ShieldBan className="h-3.5 w-3.5" /> Suspend
                            </>
                          ) : (
                            <>
                              <ShieldCheck className="h-3.5 w-3.5" /> Reactivate
                            </>
                          )}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredCompanies.map((c) => (
            <div key={c.id} className="admin-card p-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <CompanyAvatar company={c} size="md" />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-display text-sm font-bold text-[#0F1E36] truncate">
                      {c.name}
                    </h3>
                    {c.verified && <BadgeCheck className="h-4 w-4 text-[#0D9488] shrink-0" />}
                  </div>
                  <p className="text-xs text-[#3B4F6B] truncate">
                    {c.industry} · {c.location}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => adminToggleVerifyCompany(c.id)}
                className="btn-secondary py-2 px-3 text-xs shrink-0"
              >
                {c.verified ? 'Unverify' : 'Verify Employer'}
              </button>
            </div>
          ))}
        </div>
      )}
    </AdminShell>
  );
}
