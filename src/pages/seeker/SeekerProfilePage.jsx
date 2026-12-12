import React, { useState } from 'react';
import {
  Save,
  Plus,
  X,
  UploadCloud,
  FileText,
  GraduationCap,
  Briefcase,
  FolderGit2,
  Trash2,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { PortalShell } from '../../components/layout/PortalShell';
import { Badge } from '../../components/ui/Badge';

export function SeekerProfilePage() {
  const { currentUser, updateSeekerProfile, addToast } = usePortal();

  const [name, setName] = useState(currentUser?.name || '');
  const [headline, setHeadline] = useState(currentUser?.headline || '');
  const [location, setLocation] = useState(currentUser?.location || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [bio, setBio] = useState(currentUser?.bio || '');
  const [skillInput, setSkillInput] = useState('');

  const [eduDegree, setEduDegree] = useState('');
  const [eduInst, setEduInst] = useState('');
  const [eduPeriod, setEduPeriod] = useState('');

  const [expTitle, setExpTitle] = useState('');
  const [expComp, setExpComp] = useState('');
  const [expPeriod, setExpPeriod] = useState('');
  const [expDesc, setExpDesc] = useState('');

  const [projName, setProjName] = useState('');
  const [projTech, setProjTech] = useState('');
  const [projDesc, setProjDesc] = useState('');

  if (!currentUser) return null;

  const handleSaveBasic = (e) => {
    e.preventDefault();
    updateSeekerProfile({ name, headline, location, phone, bio });
  };

  const handleAddSkill = (e) => {
    e.preventDefault();
    const s = skillInput.trim();
    if (!s) return;
    const current = currentUser.skills || [];
    if (!current.some((x) => x.toLowerCase() === s.toLowerCase())) {
      updateSeekerProfile({ skills: [...current, s] });
    }
    setSkillInput('');
  };

  const handleCvUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const allowed = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    if (!allowed.includes(file.type) && !/\.(pdf|doc|docx)$/i.test(file.name)) {
      addToast('Please upload a PDF, DOC, or DOCX file.', 'warning');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      addToast('Maximum allowed CV size is 5 MB.', 'warning');
      return;
    }
    const kb = Math.max(1, Math.round(file.size / 1024));
    updateSeekerProfile({
      cvFile: {
        name: file.name,
        size: kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`,
        uploadedAt: new Date().toISOString().slice(0, 10),
      },
    });
  };

  const handleAddEdu = (e) => {
    e.preventDefault();
    if (!eduDegree.trim() || !eduInst.trim()) return;
    updateSeekerProfile({
      education: [
        ...(currentUser.education || []),
        {
          id: `edu-${Date.now()}`,
          degree: eduDegree.trim(),
          institution: eduInst.trim(),
          period: eduPeriod.trim() || '2023 – 2027',
        },
      ],
    });
    setEduDegree('');
    setEduInst('');
    setEduPeriod('');
  };

  const handleAddExp = (e) => {
    e.preventDefault();
    if (!expTitle.trim() || !expComp.trim()) return;
    updateSeekerProfile({
      experience: [
        ...(currentUser.experience || []),
        {
          id: `exp-${Date.now()}`,
          title: expTitle.trim(),
          company: expComp.trim(),
          period: expPeriod.trim() || '2026',
          description: expDesc.trim(),
        },
      ],
    });
    setExpTitle('');
    setExpComp('');
    setExpPeriod('');
    setExpDesc('');
  };

  const handleAddProj = (e) => {
    e.preventDefault();
    if (!projName.trim()) return;
    updateSeekerProfile({
      projects: [
        ...(currentUser.projects || []),
        {
          id: `proj-${Date.now()}`,
          name: projName.trim(),
          tech: projTech.trim(),
          description: projDesc.trim(),
        },
      ],
    });
    setProjName('');
    setProjTech('');
    setProjDesc('');
  };

  return (
    <PortalShell
      role="seeker"
      title="Profile & Resume"
      subtitle="Keep your details, skills, and CV up to date so employers can review your background."
    >
      <form onSubmit={handleSaveBasic} className="panel-card p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#C8D6E5] pb-5">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0284C7] font-display text-xl font-bold text-slate-50">
              {currentUser.avatarInitials}
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#0F1E36]">{currentUser.name}</h2>
              <p className="text-xs text-[#3B4F6B]">{currentUser.email}</p>
            </div>
          </div>
          <button type="submit" className="btn-primary text-xs">
            <Save className="h-4 w-4" /> Save Changes
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#3B4F6B]">Full Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className="input-field" />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#3B4F6B]">Headline</label>
            <input
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className="input-field"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#3B4F6B]">Location</label>
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="input-field"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#3B4F6B]">Phone</label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="input-field"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[#3B4F6B]">About / Summary</label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="input-field resize-none"
          />
        </div>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="panel-card p-6 space-y-4">
          <h3 className="font-display text-base font-bold text-[#0F1E36] flex items-center gap-2">
            <FileText className="h-4 w-4 text-[#1D4ED8]" /> Uploaded Resume
          </h3>

          {currentUser.cvFile && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 flex items-center justify-between">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#0F1E36] truncate">
                  {currentUser.cvFile.name}
                </p>
                <p className="text-[11px] text-[#3B4F6B]">
                  {currentUser.cvFile.size} · Uploaded {currentUser.cvFile.uploadedAt}
                </p>
              </div>
              <Badge variant="emerald">Active CV</Badge>
            </div>
          )}

          <label className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#C8D6E5] bg-[#E4ECF4] hover:bg-[#F6F9FC] hover:border-[#0D9488] p-6 cursor-pointer transition-colors text-center">
            <UploadCloud className="h-7 w-7 text-[#1D4ED8] mb-2" />
            <span className="text-xs font-semibold text-[#0F1E36]">Click to upload CV</span>
            <span className="text-[11px] text-[#3B4F6B] mt-1">PDF, DOC, or DOCX (Max 5 MB)</span>
            <input
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={handleCvUpload}
              className="hidden"
            />
          </label>
        </div>

        <div className="panel-card p-6 space-y-4">
          <h3 className="font-display text-base font-bold text-[#0F1E36]">Skills</h3>
          <form onSubmit={handleAddSkill} className="flex gap-2">
            <input
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              placeholder="Add skill (e.g. TypeScript, Node.js)"
              className="input-field text-xs"
            />
            <button type="submit" className="btn-primary px-3 text-xs shrink-0">
              <Plus className="h-4 w-4" /> Add
            </button>
          </form>

          <div className="flex flex-wrap gap-2">
            {(currentUser.skills || []).map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-medium text-[#1D4ED8]"
              >
                {skill}
                <button
                  type="button"
                  onClick={() =>
                    updateSeekerProfile({
                      skills: currentUser.skills.filter((s) => s !== skill),
                    })
                  }
                  className="hover:text-[#881B1B]"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="panel-card p-6 space-y-4">
          <h3 className="font-display text-base font-bold text-[#0F1E36] flex items-center gap-2">
            <GraduationCap className="h-4 w-4 text-[#1D4ED8]" /> Education
          </h3>
          <div className="space-y-2.5">
            {(currentUser.education || []).map((edu) => (
              <div
                key={edu.id}
                className="rounded-xl bg-[#E4ECF4] border border-[#C8D6E5] p-3 flex items-start justify-between gap-2"
              >
                <div>
                  <p className="text-xs font-bold text-[#0F1E36]">{edu.degree}</p>
                  <p className="text-xs text-[#3B4F6B]">{edu.institution}</p>
                  <p className="text-[11px] text-[#3B4F6B] font-mono mt-0.5">{edu.period}</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateSeekerProfile({
                      education: currentUser.education.filter((x) => x.id !== edu.id),
                    })
                  }
                  className="text-slate-400 hover:text-[#881B1B] p-1"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
          <form onSubmit={handleAddEdu} className="space-y-2 pt-2 border-t border-[#C8D6E5]">
            <input
              value={eduDegree}
              onChange={(e) => setEduDegree(e.target.value)}
              placeholder="Degree (e.g. BS Computer Science)"
              className="input-field text-xs py-2"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                value={eduInst}
                onChange={(e) => setEduInst(e.target.value)}
                placeholder="Institution"
                className="input-field text-xs py-2"
              />
              <input
                value={eduPeriod}
                onChange={(e) => setEduPeriod(e.target.value)}
                placeholder="2023 – 2027"
                className="input-field text-xs py-2"
              />
            </div>
            <button type="submit" className="btn-secondary w-full text-xs py-2">
              <Plus className="h-3.5 w-3.5" /> Add Education
            </button>
          </form>
        </div>

        <div className="panel-card p-6 space-y-4">
          <h3 className="font-display text-base font-bold text-[#0F1E36] flex items-center gap-2">
            <Briefcase className="h-4 w-4 text-[#0D9488]" /> Experience
          </h3>
          <div className="space-y-2.5">
            {(currentUser.experience || []).map((exp) => (
              <div
                key={exp.id}
                className="rounded-xl bg-[#E4ECF4] border border-[#C8D6E5] p-3 flex items-start justify-between gap-2"
              >
                <div>
                  <p className="text-xs font-bold text-[#0F1E36]">
                    {exp.title} · <span className="text-[#1D4ED8]">{exp.company}</span>
                  </p>
                  <p className="text-[11px] text-[#3B4F6B] font-mono">{exp.period}</p>
                  {exp.description && (
                    <p className="text-xs text-[#3B4F6B] mt-1">{exp.description}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateSeekerProfile({
                      experience: currentUser.experience.filter((x) => x.id !== exp.id),
                    })
                  }
                  className="text-slate-400 hover:text-[#881B1B] p-1"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
          <form onSubmit={handleAddExp} className="space-y-2 pt-2 border-t border-[#C8D6E5]">
            <div className="grid grid-cols-2 gap-2">
              <input
                value={expTitle}
                onChange={(e) => setExpTitle(e.target.value)}
                placeholder="Role Title"
                className="input-field text-xs py-2"
              />
              <input
                value={expComp}
                onChange={(e) => setExpComp(e.target.value)}
                placeholder="Company"
                className="input-field text-xs py-2"
              />
            </div>
            <input
              value={expPeriod}
              onChange={(e) => setExpPeriod(e.target.value)}
              placeholder="Period (e.g. Jun 2026 – Present)"
              className="input-field text-xs py-2"
            />
            <input
              value={expDesc}
              onChange={(e) => setExpDesc(e.target.value)}
              placeholder="Summary of responsibilities"
              className="input-field text-xs py-2"
            />
            <button type="submit" className="btn-secondary w-full text-xs py-2">
              <Plus className="h-3.5 w-3.5" /> Add Experience
            </button>
          </form>
        </div>
      </div>

      <div className="panel-card p-6 space-y-4">
        <h3 className="font-display text-base font-bold text-[#0F1E36] flex items-center gap-2">
          <FolderGit2 className="h-4 w-4 text-[#6B4205]" /> Projects
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {(currentUser.projects || []).map((p) => (
            <div
              key={p.id}
              className="rounded-xl bg-[#E4ECF4] border border-[#C8D6E5] p-3.5 flex items-start justify-between gap-2"
            >
              <div>
                <p className="text-xs font-bold text-[#0F1E36]">{p.name}</p>
                <p className="text-[11px] font-mono text-[#1D4ED8]">{p.tech}</p>
                <p className="text-xs text-[#3B4F6B] mt-1">{p.description}</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  updateSeekerProfile({
                    projects: currentUser.projects.filter((x) => x.id !== p.id),
                  })
                }
                className="text-slate-400 hover:text-[#881B1B] p-1"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
        <form onSubmit={handleAddProj} className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2">
          <input
            value={projName}
            onChange={(e) => setProjName(e.target.value)}
            placeholder="Project Name"
            className="input-field text-xs py-2"
          />
          <input
            value={projTech}
            onChange={(e) => setProjTech(e.target.value)}
            placeholder="Tools / Skills"
            className="input-field text-xs py-2"
          />
          <div className="flex gap-2">
            <input
              value={projDesc}
              onChange={(e) => setProjDesc(e.target.value)}
              placeholder="Short summary"
              className="input-field text-xs py-2"
            />
            <button type="submit" className="btn-secondary text-xs py-2 px-3 shrink-0">
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </form>
      </div>
    </PortalShell>
  );
}
