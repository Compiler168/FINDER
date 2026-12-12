import React, { useState } from 'react';
import { Save, BadgeCheck } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { PortalShell } from '../../components/layout/PortalShell';
import { CompanyAvatar, Badge } from '../../components/ui/Badge';

export function EmployerCompanyPage() {
  const { currentUser, companies, updateCompanyProfile } = usePortal();
  const company = companies.find((c) => c.id === currentUser?.companyId) || companies[0];

  const [form, setForm] = useState({
    name: company?.name || '',
    tagline: company?.tagline || '',
    industry: company?.industry || '',
    location: company?.location || '',
    size: company?.size || '',
    website: company?.website || '',
    about: company?.about || '',
  });

  if (!company) return null;

  const handleSave = (e) => {
    e.preventDefault();
    updateCompanyProfile(company.id, form);
  };

  return (
    <PortalShell
      role="employer"
      title="Company Profile"
      subtitle="Keep your public company page accurate so candidates can learn about your team."
    >
      <form onSubmit={handleSave} className="panel-card p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#C8D6E5] pb-5">
          <div className="flex items-center gap-4">
            <CompanyAvatar company={company} size="lg" />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-lg font-bold text-[#0F1E36]">{form.name}</h2>
                {company.verified && (
                  <Badge variant="cyan" icon={BadgeCheck}>
                    Verified
                  </Badge>
                )}
              </div>
              <p className="text-xs text-[#3B4F6B] mt-0.5">{form.industry}</p>
            </div>
          </div>
          <button type="submit" className="btn-primary text-xs">
            <Save className="h-4 w-4" /> Save Profile
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#3B4F6B]">Company Name</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input-field"
              required
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#3B4F6B]">Industry</label>
            <input
              value={form.industry}
              onChange={(e) => setForm({ ...form, industry: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="sm:col-span-2 space-y-1.5">
            <label className="text-xs font-semibold text-[#3B4F6B]">Tagline</label>
            <input
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#3B4F6B]">Location</label>
            <input
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#3B4F6B]">Company Size</label>
            <input
              value={form.size}
              onChange={(e) => setForm({ ...form, size: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="sm:col-span-2 space-y-1.5">
            <label className="text-xs font-semibold text-[#3B4F6B]">Website URL</label>
            <input
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="sm:col-span-2 space-y-1.5">
            <label className="text-xs font-semibold text-[#3B4F6B]">About Company</label>
            <textarea
              rows={4}
              value={form.about}
              onChange={(e) => setForm({ ...form, about: e.target.value })}
              className="input-field resize-none"
            />
          </div>
        </div>
      </form>
    </PortalShell>
  );
}
