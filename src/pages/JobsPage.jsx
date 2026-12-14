import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  MapPin,
  SlidersHorizontal,
  RotateCcw,
  Briefcase,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { JobCard } from '../components/ui/JobCard';

export function JobsPage() {
  const { jobs, categories, searchPrefill, setSearchPrefill, getMatchForJob, currentUser } =
    usePortal();

  const [query, setQuery] = useState(searchPrefill?.query || '');
  const [location, setLocation] = useState(searchPrefill?.location || '');
  const [category, setCategory] = useState(searchPrefill?.category || 'All');
  const [workMode, setWorkMode] = useState('All');
  const [jobType, setJobType] = useState('All');
  const [experience, setExperience] = useState('All');
  const [minSalaryGbp, setMinSalaryGbp] = useState(0);
  const [sortBy, setSortBy] = useState(currentUser?.role === 'seeker' ? 'relevance' : 'latest');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    if (searchPrefill) {
      if (searchPrefill.query !== undefined) setQuery(searchPrefill.query);
      if (searchPrefill.location !== undefined) setLocation(searchPrefill.location);
      if (searchPrefill.category) setCategory(searchPrefill.category);
    }
  }, [searchPrefill]);

  const resetFilters = () => {
    setQuery('');
    setLocation('');
    setCategory('All');
    setWorkMode('All');
    setJobType('All');
    setExperience('All');
    setMinSalaryGbp(0);
    setSortBy('latest');
    setSearchPrefill({ query: '', location: '', category: '' });
  };

  const filteredJobs = useMemo(() => {
    const q = query.trim().toLowerCase();
    const loc = location.trim().toLowerCase();
    const toGbp = (j) => {
      const val = j.salaryMax || 0;
      if (j.currency === 'USD') return val * 0.79;
      if (j.currency === 'PKR') return val / 357.5;
      return val;
    };

    const list = jobs
      .filter((j) => j.status === 'Active')
      .filter((j) => {
        if (q) {
          const hay = `${j.title} ${j.description} ${j.category} ${j.requiredSkills.join(' ')}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        if (loc && !j.location.toLowerCase().includes(loc) && !j.workMode.toLowerCase().includes(loc)) {
          return false;
        }
        if (category !== 'All' && j.category !== category) return false;
        if (workMode !== 'All' && j.workMode !== workMode) return false;
        if (jobType !== 'All' && j.type !== jobType) return false;
        if (experience !== 'All' && j.experienceLevel !== experience) return false;
        if (minSalaryGbp > 0 && toGbp(j) < minSalaryGbp) {
          return false;
        }
        return true;
      })
      .map((j) => ({
        job: j,
        match: getMatchForJob(j),
      }));

    if (sortBy === 'relevance') {
      list.sort((a, b) => b.match.percentage - a.match.percentage);
    } else if (sortBy === 'latest') {
      list.sort((a, b) => new Date(b.job.postedAt) - new Date(a.job.postedAt));
    } else if (sortBy === 'salary') {
      const toGbpSort = (j) => {
        const val = j.salaryMax || 0;
        if (j.currency === 'USD') return val * 0.79;
        if (j.currency === 'PKR') return val / 357.5;
        return val;
      };
      list.sort((a, b) => toGbpSort(b.job) - toGbpSort(a.job));
    }

    return list;
  }, [jobs, query, location, category, workMode, jobType, experience, minSalaryGbp, sortBy, getMatchForJob]);

  const filterPanel = (
    <div className="panel-card p-5 space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-sm font-bold text-[#0F1E36] flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-[#1D4ED8]" />
          Filter Jobs
        </h3>
        <button
          type="button"
          onClick={resetFilters}
          className="inline-flex items-center gap-1 text-xs font-medium text-[#3B4F6B] hover:text-[#1D4ED8]"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset
        </button>
      </div>

      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-[#3B4F6B]">
          Category
        </label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="input-field text-xs"
        >
          <option value="All">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-[#3B4F6B]">
          Work Mode
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {['All', 'Remote', 'Hybrid', 'On-site'].map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setWorkMode(mode)}
              className={`rounded-xl px-3 py-2 text-xs font-medium border transition-colors ${
                workMode === mode
                  ? 'bg-[#0F1E36] border-[#0F1E36] text-[#F8FAFC]'
                  : 'bg-[#E4ECF4] border-[#C8D6E5] text-[#3B4F6B] hover:border-[#0D9488] hover:text-[#0F1E36]'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-[#3B4F6B]">
          Job Type
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {['All', 'Full-time', 'Part-time', 'Internship'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setJobType(t)}
              className={`rounded-xl px-3 py-2 text-xs font-medium border transition-colors ${
                jobType === t
                  ? 'bg-[#0D9488] border-[#0D9488] text-[#F8FAFC]'
                  : 'bg-[#E4ECF4] border-[#C8D6E5] text-[#3B4F6B] hover:border-[#0D9488] hover:text-[#0F1E36]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-[#3B4F6B]">
          Experience Level
        </label>
        <select
          value={experience}
          onChange={(e) => setExperience(e.target.value)}
          className="input-field text-xs"
        >
          {['All', 'Fresher', 'Junior', 'Mid-Level', 'Mid-Senior', 'Senior'].map((lvl) => (
            <option key={lvl} value={lvl}>
              {lvl === 'All' ? 'All Levels' : lvl}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold uppercase tracking-wider text-[#3B4F6B]">
            Min Salary
          </label>
          <span className="font-mono text-xs text-[#1D4ED8] font-semibold">
            {minSalaryGbp === 0 ? 'Any' : `£${minSalaryGbp.toLocaleString('en-GB')}+`}
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={1200}
          step={100}
          value={minSalaryGbp}
          onChange={(e) => setMinSalaryGbp(Number(e.target.value))}
          className="w-full accent-[#0D9488] cursor-pointer"
        />
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="space-y-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F1E36]">
            Find Open Jobs
          </h1>
          <p className="text-sm text-[#3B4F6B] mt-1">
            Explore verified positions and filter by skills, work mode, location, and salary.
          </p>
        </div>

        <div className="panel-card p-3 grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center">
          <div className="md:col-span-5 flex items-center gap-2.5 rounded-xl bg-[#E4ECF4] border border-[#C8D6E5] px-3.5 py-2.5">
            <Search className="h-4 w-4 text-[#1D4ED8] shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Title, skill, or keyword..."
              className="w-full bg-transparent text-sm text-[#0F1E36] placeholder-[#60748E] focus:outline-none"
            />
          </div>

          <div className="md:col-span-4 flex items-center gap-2.5 rounded-xl bg-[#E4ECF4] border border-[#C8D6E5] px-3.5 py-2.5">
            <MapPin className="h-4 w-4 text-[#0D9488] shrink-0" />
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="City or Remote..."
              className="w-full bg-transparent text-sm text-[#0F1E36] placeholder-[#60748E] focus:outline-none"
            />
          </div>

          <div className="md:col-span-3 flex items-center gap-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="input-field text-xs py-2.5"
              aria-label="Sort jobs"
            >
              <option value="latest">Sort: Latest Posted</option>
              <option value="relevance">Sort: Best Skill Match</option>
              <option value="salary">Sort: Highest Salary</option>
            </select>
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((v) => !v)}
              className="lg:hidden btn-secondary py-2.5 px-3 shrink-0"
              aria-label="Toggle filters"
            >
              <SlidersHorizontal className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {mobileFiltersOpen && <div className="lg:hidden animate-fade-in">{filterPanel}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="hidden lg:block lg:col-span-3 sticky top-24">{filterPanel}</aside>

        <div className="lg:col-span-9 space-y-4">
          <div className="text-xs text-[#3B4F6B]">
            Showing <strong className="text-[#0F1E36] font-mono">{filteredJobs.length}</strong>{' '}
            open positions
          </div>

          {filteredJobs.length === 0 ? (
            <div className="panel-card p-10 text-center space-y-3">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EBF1F7] text-[#1D4ED8]">
                <Briefcase className="h-6 w-6" />
              </div>
              <h3 className="font-display text-lg font-bold text-[#0F1E36]">
                No jobs match your filters
              </h3>
              <p className="text-sm text-[#3B4F6B] max-w-md mx-auto">
                Try clearing a filter or broadening your location search.
              </p>
              <button type="button" onClick={resetFilters} className="btn-primary mx-auto">
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredJobs.map(({ job }) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
