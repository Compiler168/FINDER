import React, { useState } from 'react';
import { Plus, X, Send } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { PortalShell } from '../../components/layout/PortalShell';

export function EmployerPostJobPage() {
  const { categories, createJob, navigate } = usePortal();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(categories[0]?.name || 'Software Engineering');
  const [type, setType] = useState('Full-time');
  const [workMode, setWorkMode] = useState('Hybrid');
  const [location, setLocation] = useState('Wolverhampton, United Kingdom');
  const [currency, setCurrency] = useState('GBP');
  const [salaryMin, setSalaryMin] = useState(420);
  const [salaryMax, setSalaryMax] = useState(700);
  const [experienceLevel, setExperienceLevel] = useState('Mid-Level');
  const [deadline, setDeadline] = useState('2027-02-15');
  const [description, setDescription] = useState('');
  const [reqText, setReqText] = useState('');
  const [skillInput, setSkillInput] = useState('');
  const [skills, setSkills] = useState(['React.js', 'Tailwind CSS']);

  const addSkill = (e) => {
    e.preventDefault();
    if (!skillInput.trim()) return;
    if (!skills.includes(skillInput.trim())) {
      setSkills([...skills, skillInput.trim()]);
    }
    setSkillInput('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    const created = await createJob({
      title: title.trim(),
      category,
      type,
      workMode,
      location: location.trim(),
      currency,
      salaryMin: Number(salaryMin),
      salaryMax: Number(salaryMax),
      experienceLevel,
      deadline,
      requiredSkills: skills,
      description: description.trim(),
      requirements: reqText
        .split('\n')
        .map((r) => r.trim())
        .filter(Boolean),
    });
    if (created) navigate('employer-jobs');
  };

  return (
    <PortalShell
      role="employer"
      title="Post a New Job"
      subtitle="Specify role requirements, salary range, and application deadline."
    >
      <form onSubmit={handleSubmit} className="panel-card p-6 sm:p-8 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2 space-y-1.5">
            <label className="text-xs font-semibold text-[#3B4F6B]">Job Title *</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Senior React & Next.js Engineer"
              className="input-field"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#3B4F6B]">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="input-field"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#3B4F6B]">Location</label>
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="input-field"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#3B4F6B]">Job Type</label>
            <select value={type} onChange={(e) => setType(e.target.value)} className="input-field">
              <option>Full-time</option>
              <option>Part-time</option>
              <option>Internship</option>
              <option>Contract</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#3B4F6B]">Work Mode</label>
            <select
              value={workMode}
              onChange={(e) => setWorkMode(e.target.value)}
              className="input-field"
            >
              <option>Remote</option>
              <option>Hybrid</option>
              <option>On-site</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#3B4F6B]">Experience Level</label>
            <select
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value)}
              className="input-field"
            >
              <option>Fresher</option>
              <option>Junior</option>
              <option>Mid-Level</option>
              <option>Mid-Senior</option>
              <option>Senior</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#3B4F6B]">Application Deadline</label>
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="input-field"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#3B4F6B]">Min Salary</label>
            <div className="flex gap-2">
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="input-field w-24"
              >
                <option value="GBP">GBP (£)</option>
                <option value="USD">USD ($)</option>
              </select>
              <input
                type="number"
                value={salaryMin}
                onChange={(e) => setSalaryMin(e.target.value)}
                className="input-field"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#3B4F6B]">Max Salary</label>
            <input
              type="number"
              value={salaryMax}
              onChange={(e) => setSalaryMax(e.target.value)}
              className="input-field"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold text-[#3B4F6B]">Required Skills</label>
          <div className="flex gap-2">
            <input
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              placeholder="Add required skill..."
              className="input-field text-xs"
              onKeyDown={(e) => {
                if (e.key === 'Enter') addSkill(e);
              }}
            />
            <button type="button" onClick={addSkill} className="btn-secondary px-3 text-xs shrink-0">
              <Plus className="h-4 w-4" /> Add Skill
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {skills.map((s) => (
              <span
                key={s}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50 border border-blue-200 px-3 py-1 text-xs text-[#1D4ED8]"
              >
                {s}
                <button
                  type="button"
                  onClick={() => setSkills(skills.filter((x) => x !== s))}
                  className="hover:text-[#881B1B]"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[#3B4F6B]">Role Description *</label>
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe team mission, core responsibilities, and growth opportunities..."
            className="input-field resize-none"
            required
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[#3B4F6B]">
            Requirements (One bullet per line)
          </label>
          <textarea
            rows={3}
            value={reqText}
            onChange={(e) => setReqText(e.target.value)}
            placeholder={'2+ years React.js experience\nStrong proficiency in Tailwind CSS'}
            className="input-field resize-none"
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate('employer-jobs')}
            className="btn-secondary"
          >
            Cancel
          </button>
          <button type="submit" className="btn-primary">
            <Send className="h-4 w-4" /> Publish Job Posting
          </button>
        </div>
      </form>
    </PortalShell>
  );
}
