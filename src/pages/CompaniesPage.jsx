import React, { useState } from 'react';
import {
  Search,
  MapPin,
  Users,
  Globe,
  BadgeCheck,
  ArrowLeft,
  Calendar,
  Building2,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { CompanyAvatar, Badge } from '../components/ui/Badge';
import { JobCard } from '../components/ui/JobCard';

export function CompaniesPage() {
  const { companies, jobs, navigate } = usePortal();
  const [search, setSearch] = useState('');

  const filtered = companies.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.industry.toLowerCase().includes(q) ||
      c.location.toLowerCase().includes(q)
    );
  });

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F1E36]">
            Companies Hiring on Finder
          </h1>
          <p className="text-sm text-[#3B4F6B] mt-1">
            Learn about verified employers, locations, and active openings.
          </p>
        </div>

        <div className="w-full sm:w-80 flex items-center gap-2.5 rounded-xl bg-[#E4ECF4] border border-[#C8D6E5] px-3.5 py-2.5">
          <Search className="h-4 w-4 text-[#1D4ED8] shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search company or industry..."
            className="w-full bg-transparent text-sm text-[#0F1E36] placeholder-[#60748E] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((company) => {
          const openJobs = jobs.filter(
            (j) => j.companyId === company.id && j.status === 'Active'
          );
          return (
            <div
              key={company.id}
              onClick={() => navigate('company-detail', { companyId: company.id })}
              className="panel-card-interactive cursor-pointer p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <CompanyAvatar company={company} size="md" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h3 className="font-display text-base font-bold text-[#0F1E36] truncate">
                          {company.name}
                        </h3>
                        {company.verified && (
                          <BadgeCheck className="h-4 w-4 text-[#0D9488] shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-[#3B4F6B] truncate">{company.industry}</p>
                    </div>
                  </div>
                  <Badge variant="indigo" className="font-mono shrink-0">
                    {openJobs.length} open
                  </Badge>
                </div>

                <p className="text-sm text-[#3B4F6B] line-clamp-2 leading-relaxed">
                  {company.tagline}
                </p>
              </div>

              <div className="pt-3 border-t border-[#C8D6E5] flex flex-wrap items-center justify-between gap-2 text-xs text-[#3B4F6B]">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#1D4ED8]" />
                  {company.location}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-[#0D9488]" />
                  {company.size}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function CompanyDetailPage() {
  const { companies, jobs, selectedCompanyId, navigate } = usePortal();
  const company = companies.find((c) => c.id === selectedCompanyId) || companies[0];

  if (!company) return null;

  const openJobs = jobs.filter((j) => j.companyId === company.id && j.status === 'Active');

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-fade-in">
      <button
        type="button"
        onClick={() => navigate('companies')}
        className="btn-ghost text-xs sm:text-sm px-2"
      >
        <ArrowLeft className="h-4 w-4" /> All Companies
      </button>

      <div className="panel-card overflow-hidden">
        <div
          className="h-28 sm:h-36 w-full"
          style={{
            background: `linear-gradient(120deg, ${company.accent}44, #0F1E36 65%, rgba(6, 182, 212, 0.2))`,
          }}
        />
        <div className="px-6 sm:px-8 pt-4 pb-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="flex flex-col sm:flex-row sm:items-start gap-4">
              <div className="-mt-14 shrink-0 self-start rounded-2xl ring-4 ring-[#F6F9FC] shadow-md">
                <CompanyAvatar company={company} size="xl" />
              </div>
              <div className="pt-1 sm:pt-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F1E36]">
                    {company.name}
                  </h1>
                  {company.verified && (
                    <Badge variant="cyan" icon={BadgeCheck}>
                      Verified Employer
                    </Badge>
                  )}
                  {company.companyNumber && (
                    <Badge variant="slate">Company No. {company.companyNumber}</Badge>
                  )}
                </div>
                <p className="text-sm text-[#3B4F6B] mt-1">{company.tagline}</p>
              </div>
            </div>

            <a
              href={company.website}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary text-xs shrink-0"
            >
              <Globe className="h-4 w-4 text-[#0D9488]" /> Visit Website
            </a>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="rounded-xl bg-[#E4ECF4] border border-[#C8D6E5] p-3">
              <p className="text-[11px] text-[#3B4F6B]">Location</p>
              <p className="text-xs font-semibold text-[#0F1E36] mt-0.5 flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#1D4ED8]" /> {company.location}
              </p>
            </div>
            <div className="rounded-xl bg-[#E4ECF4] border border-[#C8D6E5] p-3">
              <p className="text-[11px] text-[#3B4F6B]">Industry</p>
              <p className="text-xs font-semibold text-[#0F1E36] mt-0.5 flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5 text-[#0D9488]" /> {company.industry}
              </p>
            </div>
            <div className="rounded-xl bg-[#E4ECF4] border border-[#C8D6E5] p-3">
              <p className="text-[11px] text-[#3B4F6B]">Team Size</p>
              <p className="text-xs font-semibold text-[#0F1E36] mt-0.5 flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 text-[#0D9488]" /> {company.size}
              </p>
            </div>
            <div className="rounded-xl bg-[#E4ECF4] border border-[#C8D6E5] p-3">
              <p className="text-[11px] text-[#3B4F6B]">Founded</p>
              <p className="text-xs font-semibold text-[#0F1E36] mt-0.5 flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-[#6B4205]" /> {company.founded}
              </p>
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <h2 className="font-display text-lg font-bold text-[#0F1E36]">
              About {company.name}
            </h2>
            <p className="text-sm text-[#3B4F6B] leading-relaxed">{company.about}</p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="font-display text-xl font-bold text-[#0F1E36]">
          Open Positions ({openJobs.length})
        </h2>
        {openJobs.length === 0 ? (
          <div className="panel-card p-8 text-center text-sm text-[#3B4F6B]">
            No active openings at {company.name} right now.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {openJobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
