import React from 'react';

const VARIANT_STYLES = {
  indigo: 'bg-[#DCE8FA] text-[#152B4D] border-[#9BB9EC]',
  cyan: 'bg-[#D6EFEA] text-[#0E4D47] border-[#82CCC4]',
  violet: 'bg-[#E3EEF7] text-[#1E3A5F] border-[#A7C2DC]',
  emerald: 'bg-[#D7F0E3] text-[#125236] border-[#80CCA5]',
  amber: 'bg-[#F6E8CC] text-[#6B4205] border-[#DFB974]',
  rose: 'bg-[#FADDDD] text-[#881B1B] border-[#E89D9D]',
  slate: 'bg-[#E4ECF4] text-[#283B54] border-[#C2D1E0]',
};

export function Badge({ children, variant = 'slate', className = '', icon: Icon }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
        VARIANT_STYLES[variant] || VARIANT_STYLES.slate
      } ${className}`}
    >
      {Icon && <Icon className="h-3.5 w-3.5 shrink-0" />}
      {children}
    </span>
  );
}

export function StatusBadge({ status }) {
  const map = {
    Active: { variant: 'emerald', label: 'Active' },
    Approved: { variant: 'emerald', label: 'Approved' },
    Pending: { variant: 'amber', label: 'Pending' },
    'Pending Approval': { variant: 'amber', label: 'Pending Approval' },
    Shortlisted: { variant: 'cyan', label: 'Shortlisted' },
    Interview: { variant: 'indigo', label: 'Interview' },
    Hired: { variant: 'emerald', label: 'Hired' },
    Rejected: { variant: 'rose', label: 'Rejected' },
    Closed: { variant: 'slate', label: 'Closed' },
    Suspended: { variant: 'rose', label: 'Suspended' },
    Open: { variant: 'amber', label: 'Open' },
    Resolved: { variant: 'emerald', label: 'Resolved' },
    Dismissed: { variant: 'slate', label: 'Dismissed' },
  };
  const cfg = map[status] || { variant: 'slate', label: status };
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>;
}

export function CompanyAvatar({ company, size = 'md' }) {
  const sizes = {
    sm: 'h-9 w-9 text-xs rounded-xl',
    md: 'h-12 w-12 text-sm rounded-xl',
    lg: 'h-16 w-16 text-lg rounded-2xl',
    xl: 'h-20 w-20 text-xl rounded-2xl',
  };
  const accent = company?.accent || '#0284C7';
  return (
    <div
      className={`flex shrink-0 items-center justify-center font-display font-bold text-[#F8FAFC] shadow-sm border border-white/25 ${sizes[size]}`}
      style={{
        background: `linear-gradient(135deg, ${accent}, #0F1E36)`,
      }}
    >
      {company?.initials || 'CO'}
    </div>
  );
}
