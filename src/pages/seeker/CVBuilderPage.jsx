import React, { useState } from 'react';
import {
  Download,
  RefreshCw,
  Plus,
  Trash2,
  Eye,
  Edit3,
  LayoutTemplate,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { PortalShell } from '../../components/layout/PortalShell';

const TEMPLATES = [
  { id: 'executive', name: 'Executive Slate', accent: '#1E293B', badge: '#0EA5E9' },
  { id: 'modern', name: 'Modern Navy', accent: '#1D4ED8', badge: '#2563EB' },
  { id: 'editorial', name: 'Minimal Editorial', accent: '#0F172A', badge: '#0D9488' },
];

export function CVBuilderPage() {
  const { currentUser, users, addToast } = usePortal();
  const seed = currentUser?.role === 'seeker' ? currentUser : users.find((u) => u.role === 'seeker');

  const [template, setTemplate] = useState('modern');
  const [mobilePane, setMobilePane] = useState('edit');
  const [cv, setCv] = useState({
    fullName: seed?.name || 'Muhammad Waqar Akram',
    headline: seed?.headline || 'Frontend Engineer & React.js Developer',
    email: seed?.email || 'waqar@finder.dev',
    phone: seed?.phone || '+44 7700 900123',
    location: seed?.location || 'Wolverhampton, United Kingdom',
    summary:
      seed?.bio ||
      'Computer Science student & Frontend Engineer focused on building clean, accessible, responsive web applications.',
    skills: seed?.skills || ['React.js', 'Tailwind CSS', 'JavaScript', 'HTML5', 'CSS3', 'Git'],
    experience: seed?.experience || [],
    education: seed?.education || [],
    projects: seed?.projects || [],
  });

  const [skillDraft, setSkillDraft] = useState('');

  const syncFromProfile = () => {
    if (!seed) return;
    setCv({
      fullName: seed.name || '',
      headline: seed.headline || '',
      email: seed.email || '',
      phone: seed.phone || '',
      location: seed.location || '',
      summary: seed.bio || '',
      skills: seed.skills || [],
      experience: seed.experience || [],
      education: seed.education || [],
      projects: seed.projects || [],
    });
    addToast('CV synced with profile!', 'info');
  };

  const addSkill = (e) => {
    e.preventDefault();
    if (!skillDraft.trim()) return;
    setCv((prev) => ({
      ...prev,
      skills: [...prev.skills, skillDraft.trim()],
    }));
    setSkillDraft('');
  };

  const addExperience = () => {
    setCv((prev) => ({
      ...prev,
      experience: [
        ...prev.experience,
        {
          id: `exp-${Date.now()}`,
          title: 'Role Title',
          company: 'Company Name',
          period: '2026 – Present',
          description: 'Describe your key contributions and achievements.',
        },
      ],
    }));
  };

  const addEducation = () => {
    setCv((prev) => ({
      ...prev,
      education: [
        ...prev.education,
        {
          id: `edu-${Date.now()}`,
          degree: 'Degree / Program',
          institution: 'University Name',
          period: '2023 – 2027',
          grade: '',
        },
      ],
    }));
  };

  const addProject = () => {
    setCv((prev) => ({
      ...prev,
      projects: [
        ...prev.projects,
        {
          id: `proj-${Date.now()}`,
          name: 'Project Name',
          tech: 'Tools & Technologies',
          description: 'Short summary of what you built.',
        },
      ],
    }));
  };

  const exportPDF = async () => {
    const { jsPDF } = await import('jspdf');
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 44;
    const maxW = pageWidth - margin * 2;
    let y = 48;

    const ensureSpace = (needed = 40) => {
      if (y + needed > pageHeight - 44) {
        doc.addPage();
        y = 48;
      }
    };

    const hexToRgb = (hex) => {
      const clean = hex.replace('#', '');
      const num = parseInt(clean, 16);
      return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
    };

    const activeTpl = TEMPLATES.find((t) => t.id === template) || TEMPLATES[1];
    const [r, g, b] = hexToRgb(activeTpl.accent);

    if (template === 'executive') {
      doc.setFillColor(r, g, b);
      doc.rect(0, 0, pageWidth, 108, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.text(cv.fullName || 'Your Name', margin, 46);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      doc.text(cv.headline || '', margin, 66);
      doc.setFontSize(9.5);
      doc.text(`${cv.email}  |  ${cv.phone}  |  ${cv.location}`, margin, 86);
      y = 132;
    } else if (template === 'modern') {
      doc.setFillColor(r, g, b);
      doc.rect(0, 0, 10, pageHeight, 'F');
      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.text(cv.fullName || 'Your Name', margin, y);
      y += 20;
      doc.setTextColor(r, g, b);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11.5);
      doc.text(cv.headline || '', margin, y);
      y += 16;
      doc.setTextColor(71, 85, 105);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.text(`${cv.email}  •  ${cv.phone}  •  ${cv.location}`, margin, y);
      y += 18;
      doc.setDrawColor(203, 213, 225);
      doc.line(margin, y, pageWidth - margin, y);
      y += 20;
    } else {
      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(21);
      doc.text(cv.fullName || 'Your Name', pageWidth / 2, y, { align: 'center' });
      y += 18;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      doc.setTextColor(71, 85, 105);
      doc.text(cv.headline || '', pageWidth / 2, y, { align: 'center' });
      y += 15;
      doc.setFontSize(9);
      doc.text(`${cv.email}  |  ${cv.phone}  |  ${cv.location}`, pageWidth / 2, y, {
        align: 'center',
      });
      y += 14;
      doc.setDrawColor(15, 23, 42);
      doc.line(margin, y, pageWidth - margin, y);
      y += 22;
    }

    const drawSectionHeading = (title) => {
      ensureSpace(34);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(r, g, b);
      doc.text(title.toUpperCase(), margin, y);
      y += 6;
      doc.setDrawColor(226, 232, 240);
      doc.line(margin, y, pageWidth - margin, y);
      y += 15;
    };

    if (cv.summary) {
      drawSectionHeading('Professional Summary');
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(30, 41, 59);
      const lines = doc.splitTextToSize(cv.summary, maxW);
      doc.text(lines, margin, y);
      y += lines.length * 14 + 12;
    }

    if (cv.skills.length) {
      drawSectionHeading('Core Skills');
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(30, 41, 59);
      const skillLines = doc.splitTextToSize(cv.skills.join('  •  '), maxW);
      doc.text(skillLines, margin, y);
      y += skillLines.length * 14 + 12;
    }

    if (cv.experience.length) {
      drawSectionHeading('Experience');
      cv.experience.forEach((exp) => {
        ensureSpace(55);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10.5);
        doc.setTextColor(15, 23, 42);
        doc.text(`${exp.title} — ${exp.company}`, margin, y);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.5);
        doc.setTextColor(100, 116, 139);
        doc.text(exp.period || '', pageWidth - margin, y, { align: 'right' });
        y += 14;
        if (exp.description) {
          doc.setFontSize(9.5);
          doc.setTextColor(51, 65, 85);
          const descLines = doc.splitTextToSize(exp.description, maxW);
          doc.text(descLines, margin, y);
          y += descLines.length * 13 + 8;
        } else {
          y += 6;
        }
      });
    }

    if (cv.projects.length) {
      drawSectionHeading('Projects');
      cv.projects.forEach((p) => {
        ensureSpace(50);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10.5);
        doc.setTextColor(15, 23, 42);
        doc.text(p.name, margin, y);
        if (p.tech) {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(9);
          doc.setTextColor(r, g, b);
          doc.text(p.tech, pageWidth - margin, y, { align: 'right' });
        }
        y += 14;
        if (p.description) {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(9.5);
          doc.setTextColor(51, 65, 85);
          const dLines = doc.splitTextToSize(p.description, maxW);
          doc.text(dLines, margin, y);
          y += dLines.length * 13 + 8;
        }
      });
    }

    if (cv.education.length) {
      drawSectionHeading('Education');
      cv.education.forEach((edu) => {
        ensureSpace(40);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10.5);
        doc.setTextColor(15, 23, 42);
        doc.text(edu.degree, margin, y);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.5);
        doc.setTextColor(100, 116, 139);
        doc.text(edu.period || '', pageWidth - margin, y, { align: 'right' });
        y += 14;
        doc.setTextColor(51, 65, 85);
        doc.text(`${edu.institution}${edu.grade ? ` — ${edu.grade}` : ''}`, margin, y);
        y += 18;
      });
    }

    const safeName = (cv.fullName || 'Finder_Resume').replace(/\s+/g, '_');
    doc.save(`${safeName}_CV.pdf`);
    addToast(`Downloaded ${safeName}_CV.pdf`, 'success');
  };

  const activeTemplateObj = TEMPLATES.find((t) => t.id === template) || TEMPLATES[1];

  const content = (
    <div className="space-y-6">
      <div className="panel-card p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3B4F6B] mr-1">
            <LayoutTemplate className="h-4 w-4 text-[#1D4ED8]" /> Template:
          </span>
          {TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => setTemplate(tpl.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-semibold border transition-all ${
                template === tpl.id
                  ? 'bg-[#0F1E36] border-[#0F1E36] text-[#F8FAFC]'
                  : 'bg-[#E4ECF4] border-[#C8D6E5] text-[#3B4F6B] hover:border-[#0D9488]'
              }`}
            >
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: tpl.badge }} />
              {tpl.name}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="xl:hidden flex rounded-xl bg-[#EBF1F7] border border-[#C8D6E5] p-0.5">
            <button
              type="button"
              onClick={() => setMobilePane('edit')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                mobilePane === 'edit' ? 'bg-[#F6F9FC] text-[#0F1E36] shadow-sm' : 'text-[#3B4F6B]'
              }`}
            >
              <Edit3 className="h-3.5 w-3.5" /> Edit
            </button>
            <button
              type="button"
              onClick={() => setMobilePane('preview')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                mobilePane === 'preview' ? 'bg-[#F6F9FC] text-[#0F1E36] shadow-sm' : 'text-[#3B4F6B]'
              }`}
            >
              <Eye className="h-3.5 w-3.5" /> Preview
            </button>
          </div>

          {currentUser?.role === 'seeker' && (
            <button type="button" onClick={syncFromProfile} className="btn-secondary py-2 text-xs">
              <RefreshCw className="h-3.5 w-3.5" /> Sync Profile
            </button>
          )}
          <button type="button" onClick={exportPDF} className="btn-primary py-2 text-xs">
            <Download className="h-4 w-4" /> Download PDF
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Form Column */}
        <div
          className={`xl:col-span-5 space-y-4 ${
            mobilePane === 'preview' ? 'hidden xl:block' : 'block'
          }`}
        >
          <div className="panel-card p-5 space-y-3">
            <h3 className="font-display text-sm font-bold text-[#0F1E36]">Personal Details</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                value={cv.fullName}
                onChange={(e) => setCv({ ...cv, fullName: e.target.value })}
                placeholder="Full Name"
                className="input-field text-xs py-2"
              />
              <input
                value={cv.headline}
                onChange={(e) => setCv({ ...cv, headline: e.target.value })}
                placeholder="Title / Headline"
                className="input-field text-xs py-2"
              />
              <input
                value={cv.email}
                onChange={(e) => setCv({ ...cv, email: e.target.value })}
                placeholder="Email"
                className="input-field text-xs py-2"
              />
              <input
                value={cv.phone}
                onChange={(e) => setCv({ ...cv, phone: e.target.value })}
                placeholder="Phone"
                className="input-field text-xs py-2"
              />
            </div>
            <input
              value={cv.location}
              onChange={(e) => setCv({ ...cv, location: e.target.value })}
              placeholder="Location"
              className="input-field text-xs py-2"
            />
            <textarea
              rows={3}
              value={cv.summary}
              onChange={(e) => setCv({ ...cv, summary: e.target.value })}
              placeholder="Professional summary..."
              className="input-field text-xs resize-none"
            />
          </div>

          <div className="panel-card p-5 space-y-3">
            <h3 className="font-display text-sm font-bold text-[#0F1E36]">Skills</h3>
            <form onSubmit={addSkill} className="flex gap-2">
              <input
                value={skillDraft}
                onChange={(e) => setSkillDraft(e.target.value)}
                placeholder="Add skill..."
                className="input-field text-xs py-2"
              />
              <button type="submit" className="btn-secondary py-2 px-3 text-xs shrink-0">
                <Plus className="h-3.5 w-3.5" />
              </button>
            </form>
            <div className="flex flex-wrap gap-1.5">
              {cv.skills.map((s, idx) => (
                <span
                  key={`${s}-${idx}`}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#E4ECF4] border border-[#C8D6E5] px-2.5 py-1 text-xs text-[#283B54]"
                >
                  {s}
                  <button
                    type="button"
                    onClick={() =>
                      setCv((p) => ({ ...p, skills: p.skills.filter((_, i) => i !== idx) }))
                    }
                    className="text-slate-400 hover:text-[#881B1B]"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="panel-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-[#0F1E36]">Experience</h3>
              <button type="button" onClick={addExperience} className="btn-ghost text-xs py-1 px-2">
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </div>
            {cv.experience.map((exp, idx) => (
              <div
                key={exp.id}
                className="rounded-xl bg-[#E4ECF4] border border-[#C8D6E5] p-3 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <input
                    value={exp.title}
                    onChange={(e) => {
                      const next = [...cv.experience];
                      next[idx] = { ...exp, title: e.target.value };
                      setCv({ ...cv, experience: next });
                    }}
                    className="bg-transparent text-xs font-bold text-[#0F1E36] focus:outline-none w-full"
                    placeholder="Role Title"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setCv({ ...cv, experience: cv.experience.filter((x) => x.id !== exp.id) })
                    }
                    className="text-slate-400 hover:text-[#881B1B]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    value={exp.company}
                    onChange={(e) => {
                      const next = [...cv.experience];
                      next[idx] = { ...exp, company: e.target.value };
                      setCv({ ...cv, experience: next });
                    }}
                    className="input-field text-xs py-1.5"
                    placeholder="Company"
                  />
                  <input
                    value={exp.period}
                    onChange={(e) => {
                      const next = [...cv.experience];
                      next[idx] = { ...exp, period: e.target.value };
                      setCv({ ...cv, experience: next });
                    }}
                    className="input-field text-xs py-1.5"
                    placeholder="Period"
                  />
                </div>
                <textarea
                  rows={2}
                  value={exp.description}
                  onChange={(e) => {
                    const next = [...cv.experience];
                    next[idx] = { ...exp, description: e.target.value };
                    setCv({ ...cv, experience: next });
                  }}
                  className="input-field text-xs py-1.5 resize-none"
                  placeholder="Highlights..."
                />
              </div>
            ))}
          </div>

          <div className="panel-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-[#0F1E36]">Projects</h3>
              <button type="button" onClick={addProject} className="btn-ghost text-xs py-1 px-2">
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </div>
            {cv.projects.map((proj, idx) => (
              <div
                key={proj.id}
                className="rounded-xl bg-[#E4ECF4] border border-[#C8D6E5] p-3 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <input
                    value={proj.name}
                    onChange={(e) => {
                      const next = [...cv.projects];
                      next[idx] = { ...proj, name: e.target.value };
                      setCv({ ...cv, projects: next });
                    }}
                    className="bg-transparent text-xs font-bold text-[#0F1E36] focus:outline-none w-full"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setCv({ ...cv, projects: cv.projects.filter((x) => x.id !== proj.id) })
                    }
                    className="text-slate-400 hover:text-[#881B1B]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <input
                  value={proj.tech}
                  onChange={(e) => {
                    const next = [...cv.projects];
                    next[idx] = { ...proj, tech: e.target.value };
                    setCv({ ...cv, projects: next });
                  }}
                  className="input-field text-xs py-1.5"
                  placeholder="Technologies"
                />
                <input
                  value={proj.description}
                  onChange={(e) => {
                    const next = [...cv.projects];
                    next[idx] = { ...proj, description: e.target.value };
                    setCv({ ...cv, projects: next });
                  }}
                  className="input-field text-xs py-1.5"
                  placeholder="Summary"
                />
              </div>
            ))}

            <div className="pt-2 border-t border-[#C8D6E5] flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-[#0F1E36]">Education</h3>
              <button type="button" onClick={addEducation} className="btn-ghost text-xs py-1 px-2">
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </div>
            {cv.education.map((edu, idx) => (
              <div
                key={edu.id}
                className="rounded-xl bg-[#E4ECF4] border border-[#C8D6E5] p-3 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <input
                    value={edu.degree}
                    onChange={(e) => {
                      const next = [...cv.education];
                      next[idx] = { ...edu, degree: e.target.value };
                      setCv({ ...cv, education: next });
                    }}
                    className="bg-transparent text-xs font-bold text-[#0F1E36] focus:outline-none w-full"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setCv({ ...cv, education: cv.education.filter((x) => x.id !== edu.id) })
                    }
                    className="text-slate-400 hover:text-[#881B1B]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    value={edu.institution}
                    onChange={(e) => {
                      const next = [...cv.education];
                      next[idx] = { ...edu, institution: e.target.value };
                      setCv({ ...cv, education: next });
                    }}
                    className="input-field text-xs py-1.5"
                  />
                  <input
                    value={edu.period}
                    onChange={(e) => {
                      const next = [...cv.education];
                      next[idx] = { ...edu, period: e.target.value };
                      setCv({ ...cv, education: next });
                    }}
                    className="input-field text-xs py-1.5"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Live Preview Column */}
        <div
          className={`xl:col-span-7 ${
            mobilePane === 'edit' ? 'hidden xl:block' : 'block'
          }`}
        >
          <div className="rounded-2xl bg-[#E4ECF4] border border-[#C8D6E5] p-3 sm:p-5">
            <div
              className="mx-auto bg-[#FBFBF9] text-slate-900 rounded-lg shadow-2xl overflow-hidden min-h-[760px]"
              style={{
                borderLeft:
                  template === 'modern' ? `8px solid ${activeTemplateObj.accent}` : undefined,
              }}
            >
              {template === 'executive' ? (
                <div className="bg-[#1E2942] text-slate-50 px-7 py-6">
                  <h2 className="font-display text-2xl font-bold">{cv.fullName || 'Your Name'}</h2>
                  <p className="text-sm text-[#0D9488] font-medium mt-0.5">{cv.headline}</p>
                  <p className="text-xs text-[#283B54] mt-2">
                    {cv.email} · {cv.phone} · {cv.location}
                  </p>
                </div>
              ) : template === 'editorial' ? (
                <div className="px-7 pt-7 pb-4 text-center border-b-2 border-slate-900 mx-7">
                  <h2 className="font-display text-2xl font-bold text-slate-900">
                    {cv.fullName || 'Your Name'}
                  </h2>
                  <p className="text-sm text-slate-600 font-medium mt-0.5">{cv.headline}</p>
                  <p className="text-xs text-slate-500 mt-1.5">
                    {cv.email} | {cv.phone} | {cv.location}
                  </p>
                </div>
              ) : (
                <div className="px-7 pt-7 pb-4 border-b border-slate-200">
                  <h2 className="font-display text-2xl font-bold text-slate-900">
                    {cv.fullName || 'Your Name'}
                  </h2>
                  <p className="text-sm font-semibold text-[#0D9488] mt-0.5">{cv.headline}</p>
                  <p className="text-xs text-slate-500 mt-2">
                    {cv.email} • {cv.phone} • {cv.location}
                  </p>
                </div>
              )}

              <div className="p-7 space-y-5 text-slate-800">
                {cv.summary && (
                  <section className="space-y-1.5">
                    <h4
                      className="text-xs font-bold uppercase tracking-wider border-b border-slate-200 pb-1"
                      style={{ color: activeTemplateObj.accent }}
                    >
                      Professional Summary
                    </h4>
                    <p className="text-xs leading-relaxed text-slate-700">{cv.summary}</p>
                  </section>
                )}

                {cv.skills.length > 0 && (
                  <section className="space-y-2">
                    <h4
                      className="text-xs font-bold uppercase tracking-wider border-b border-slate-200 pb-1"
                      style={{ color: activeTemplateObj.accent }}
                    >
                      Core Skills
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {cv.skills.map((s, idx) => (
                        <span
                          key={idx}
                          className="rounded bg-slate-100 border border-slate-200 px-2 py-0.5 text-[11px] font-medium text-slate-800"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </section>
                )}

                {cv.experience.length > 0 && (
                  <section className="space-y-2.5">
                    <h4
                      className="text-xs font-bold uppercase tracking-wider border-b border-slate-200 pb-1"
                      style={{ color: activeTemplateObj.accent }}
                    >
                      Work Experience
                    </h4>
                    {cv.experience.map((exp) => (
                      <div key={exp.id} className="space-y-0.5">
                        <div className="flex items-baseline justify-between gap-2">
                          <p className="text-xs font-bold text-slate-900">
                            {exp.title} — <span className="font-semibold">{exp.company}</span>
                          </p>
                          <span className="text-[11px] text-slate-500 shrink-0">{exp.period}</span>
                        </div>
                        {exp.description && (
                          <p className="text-[11.5px] text-slate-700 leading-relaxed">
                            {exp.description}
                          </p>
                        )}
                      </div>
                    ))}
                  </section>
                )}

                {cv.projects.length > 0 && (
                  <section className="space-y-2">
                    <h4
                      className="text-xs font-bold uppercase tracking-wider border-b border-slate-200 pb-1"
                      style={{ color: activeTemplateObj.accent }}
                    >
                      Projects
                    </h4>
                    {cv.projects.map((p) => (
                      <div key={p.id}>
                        <div className="flex items-baseline justify-between gap-2">
                          <p className="text-xs font-bold text-slate-900">{p.name}</p>
                          <span className="text-[11px] font-medium text-[#0D9488]">{p.tech}</span>
                        </div>
                        <p className="text-[11.5px] text-slate-700">{p.description}</p>
                      </div>
                    ))}
                  </section>
                )}

                {cv.education.length > 0 && (
                  <section className="space-y-2">
                    <h4
                      className="text-xs font-bold uppercase tracking-wider border-b border-slate-200 pb-1"
                      style={{ color: activeTemplateObj.accent }}
                    >
                      Education
                    </h4>
                    {cv.education.map((edu) => (
                      <div key={edu.id} className="flex items-baseline justify-between gap-2">
                        <div>
                          <p className="text-xs font-bold text-slate-900">{edu.degree}</p>
                          <p className="text-[11.5px] text-slate-600">
                            {edu.institution} {edu.grade ? `· ${edu.grade}` : ''}
                          </p>
                        </div>
                        <span className="text-[11px] text-slate-500 shrink-0">{edu.period}</span>
                      </div>
                    ))}
                  </section>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (currentUser?.role === 'seeker') {
    return (
      <PortalShell
        role="seeker"
        title="Online CV Builder"
        subtitle="Select a clean template, edit your details, and download your resume as a PDF."
      >
        {content}
      </PortalShell>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F1E36]">
          Free Online CV Builder
        </h1>
        <p className="text-sm text-[#3B4F6B] mt-1">
          Build a clean, recruiter-ready resume with live preview and instant PDF download.
        </p>
      </div>
      {content}
    </div>
  );
}
