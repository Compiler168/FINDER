import React, { useState } from 'react';
import {
  Search,
  MapPin,
  ArrowRight,
  CheckCircle2,
  FileText,
  Sparkles,
  ClipboardCheck,
  Briefcase,
  ChevronDown,
  BadgeCheck,
  Building2,
  Bookmark,
  Clock,
  ArrowUpRight,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { Badge, CompanyAvatar } from '../components/ui/Badge';
import { formatSalary, formatDateShort } from '../utils/aiMatcher';

const JOB_CATEGORY_MEDIA = {
  'Software Engineering': { src: '/images/feature-search.jpg', fallback: '/images/hero-career.jpg' },
  'Data Science & AI': { src: '/images/feature-skills.jpg', fallback: '/images/about-team.jpg' },
  'Product & UI/UX Design': { src: '/images/about-team.jpg', fallback: '/images/hero-banner.jpg' },
  'Cloud & DevOps': { src: '/images/hero-career.jpg', fallback: '/images/feature-search.jpg' },
  Cybersecurity: { src: '/images/feature-tracking.jpg', fallback: '/images/hero-banner.jpg' },
  'Digital Marketing': { src: '/images/employer-hiring.jpg', fallback: '/images/about-team.jpg' },
  'Finance & FinTech': { src: '/images/feature-cv.jpg', fallback: '/images/employer-hiring.jpg' },
  'Internships & Freshers': { src: '/images/hero-banner.jpg', fallback: '/images/about-team.jpg' },
};

const FAQS = [
  {
    q: 'Is Finder free for job seekers?',
    a: 'Yes. Searching for jobs, tracking your applications, checking skill compatibility, and exporting your CV as a PDF are completely free for job seekers.',
  },
  {
    q: 'How do I track my job application status?',
    a: 'Every application appears in your workspace with a clear 4-step tracker: Pending, Shortlisted, Interview, and Final Decision. You also receive instant notifications whenever an employer updates your stage.',
  },
  {
    q: 'Can I create and download a resume if I do not have one yet?',
    a: 'Yes. Our built-in Online CV Builder lets you choose from three clean templates, fill in your education, skills, and projects, preview your resume live, and download it as a PDF.',
  },
  {
    q: 'How do employers verify their companies and review applicants?',
    a: 'Employers create a company profile, publish job openings with clear salary ranges and deadlines, and manage applicants cleanly from one organized workspace.',
  },
  {
    q: 'What does Skill Compatibility show?',
    a: 'When you sign in as a job seeker, Finder compares your profile skills against each job’s requirements so you immediately see matched skills and any skills worth adding.',
  },
];

export function HomePage() {
  const {
    jobs,
    companies,
    categories,
    navigate,
    currentUser,
    savedJobIds,
    toggleSaveJob,
    getMatchForJob,
    applications,
  } = usePortal();

  const [query, setQuery] = useState('');
  const [location, setLocation] = useState('');
  const [openFaq, setOpenFaq] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState('All');

  const activeJobs = jobs.filter((j) => j.status === 'Active');
  const featuredJobs =
    selectedCategory === 'All'
      ? activeJobs.slice(0, 6)
      : activeJobs.filter((j) => j.category === selectedCategory);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    navigate('jobs', {
      searchPrefill: { query, location, category: '' },
    });
  };

  const featureThemes = [
    { bg: 'bg-[#E6EFF9]/95', text: 'text-[#0F1E36]', border: 'border-[#93C5FD]' },
    { bg: 'bg-[#DCEFEA]/95', text: 'text-[#0F534C]', border: 'border-[#5EEAD4]' },
    { bg: 'bg-[#F5EFE6]/95', text: 'text-[#7C4A15]', border: 'border-[#E5C396]' },
    { bg: 'bg-[#E0F2FE]/95', text: 'text-[#0C4A6E]', border: 'border-[#7DD3FC]' },
  ];

  const stepAccents = [
    { text: 'text-[#FCD34D]', badge: 'bg-[#FCD34D]/15 border-[#FCD34D]/40' },
    { text: 'text-[#5EEAD4]', badge: 'bg-[#5EEAD4]/15 border-[#5EEAD4]/40' },
    { text: 'text-[#7DD3FC]', badge: 'bg-[#7DD3FC]/15 border-[#7DD3FC]/40' },
  ];

  return (
    <div>
      {/* 1. HERO SECTION — Full-Width Background Photography & Editorial Overlay */}
      <section className="relative overflow-hidden border-b border-[#1E3A5F] bg-[#0F1E36]">
        {/* Full-bleed workplace background image */}
        <img
          src="/images/hero-banner.jpg"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = '/images/hero-career.jpg';
          }}
          alt="Modern international workplace atrium with professionals collaborating"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        {/* Sophisticated multi-stop contrast overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B172B]/95 via-[#0F213E]/82 to-[#0E4A5A]/45" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B172B]/80 via-transparent to-[#0B172B]/35" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-24">
          <div className="max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#152B4D]/85 backdrop-blur-md border border-[#38BDF8]/40 px-3.5 py-1.5 text-xs font-semibold text-[#E2E8F0] shadow-sm">
              <BadgeCheck className="h-4 w-4 text-[#99F6E4]" />
              <span>Trusted recruitment platform for candidates &amp; hiring teams</span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl lg:text-[52px] font-extrabold text-[#F8FAFC] leading-[1.12] drop-shadow-sm">
              Find work you&apos;re proud of, and teams that fit your skills.
            </h1>

            <p className="text-base sm:text-lg text-[#CBD5E1] leading-relaxed max-w-2xl">
              Discover verified job openings, build a polished PDF resume in minutes, and track
              every application stage clearly from submission to offer.
            </p>

            {/* Elevated Search Form over Hero Photography */}
            <form
              onSubmit={handleHeroSearch}
              className="rounded-2xl bg-[#F6F9FC]/95 backdrop-blur-md border border-[#C6D5E6] p-2 shadow-[0_20px_50px_-12px_rgba(20,0,36,0.65)] flex flex-col sm:flex-row items-stretch sm:items-center gap-2 max-w-2xl"
            >
              <div className="flex flex-1 items-center gap-2.5 px-3 py-2">
                <Search className="h-4 w-4 text-[#0D9488] shrink-0" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Job title or skill (e.g. React, Designer)"
                  className="w-full bg-transparent text-sm text-[#0F1E36] placeholder-[#64748B] focus:outline-none"
                />
              </div>
              <div className="hidden sm:block h-7 w-px bg-[#C6D5E6]" />
              <div className="flex sm:w-44 items-center gap-2.5 px-3 py-2">
                <MapPin className="h-4 w-4 text-[#0D9488] shrink-0" />
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="City or Remote"
                  className="w-full bg-transparent text-sm text-[#0F1E36] placeholder-[#64748B] focus:outline-none"
                />
              </div>
              <button type="submit" className="btn-cta py-3 px-6 shrink-0">
                Search Jobs
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="button"
                onClick={() => navigate('seeker-cv')}
                className="btn-secondary text-sm py-2.5"
              >
                <FileText className="h-4 w-4 text-[#0D9488]" />
                Build Your CV Free
              </button>
              <button
                type="button"
                onClick={() => navigate('companies')}
                className="text-sm font-semibold text-[#99F6E4] hover:text-[#F8FAFC] inline-flex items-center gap-1 transition-colors"
              >
                Explore Verified Companies <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 pt-3 text-xs text-[#E2E8F0]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#5EEAD4]" /> {activeJobs.length}+ active roles
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#99F6E4]" /> Transparent status updates
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#FFA97B]" /> Instant PDF resume export
              </span>
              <span className="font-mono font-semibold text-[#5EEAD4] bg-[#5EEAD4]/15 px-2.5 py-0.5 rounded-full border border-[#5EEAD4]/35">
                100% Free for Seekers
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ABOUT / INTRODUCTION SECTION — Cool Aqua-Mint Mist Band */}
      <section
        id="about-section"
        className="bg-gradient-to-r from-[#DCEFEA] via-[#E6F4F1] to-[#99F6E4]/80 border-y border-[#BDD9D4] py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5">
              <div className="rounded-3xl overflow-hidden border border-[#BDD9D4] bg-[#F6F9FC] p-2 shadow-sm">
                <img
                  src="/images/about-team.jpg"
                  alt="Product and engineering team collaborating around a table"
                  className="w-full aspect-[4/3] object-cover rounded-2xl"
                />
              </div>
            </div>

            <div className="lg:col-span-7 space-y-5">
              <span className="text-xs font-bold uppercase tracking-wider text-[#0F534C]">
                Why Finder Exists
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F1E36]">
                Replacing scattered job posts and silent applications with one clear ecosystem.
              </h2>
              <p className="text-base text-[#2C3E57] leading-relaxed">
                Traditional job searching across social feeds and unorganized listings leaves
                candidates guessing whether their resume was even opened, while employers spend
                hours sorting unstructured applications.
              </p>
              <p className="text-base text-[#2C3E57] leading-relaxed">
                Finder brings structured job search, guided CV creation, skill compatibility
                insights, and real-time hiring status updates into one calm, straightforward place.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="rounded-2xl bg-[#F5EFE6] border border-[#D8CBB8] p-4 shadow-sm">
                  <p className="font-display text-xl font-bold text-[#152B4D]">
                    {companies.length}+
                  </p>
                  <p className="text-xs text-[#4A5D75] mt-0.5">Verified partner employers</p>
                </div>
                <div className="rounded-2xl bg-[#EDE3D2] border border-[#D97706]/60 p-4 shadow-sm">
                  <p className="font-display text-xl font-bold text-[#0D9488]">4 Stages</p>
                  <p className="text-xs text-[#4A5D75] mt-0.5">Clear application visibility</p>
                </div>
                <div className="rounded-2xl bg-[#DCEFEA] border border-[#8FD3C7] p-4 shadow-sm">
                  <p className="font-display text-xl font-bold text-[#1D4ED8]">3 Templates</p>
                  <p className="text-xs text-[#4A5D75] mt-0.5">Instant PDF CV generator</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. CORE FEATURES / SERVICES — Image-Based Cards on Warm Cream, Lavender & Mint Band */}
      <section className="bg-gradient-to-br from-[#DCE9F5] via-[#E8EFF6] to-[#DCEFEA] animate-section-in border-b border-[#C6D5E6] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0F1E36] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#E2E8F0]">
                <Sparkles className="h-3.5 w-3.5 text-[#5EEAD4]" /> Platform Features
              </span>
              <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-[#0F1E36]">
                Everything you need to land the right role
              </h2>
              <p className="text-sm sm:text-base text-[#4A5D75] leading-relaxed">
                Thoughtfully built tools for every step of your job search—from discovering verified
                openings to exporting an ATS-ready resume.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('jobs')}
              className="btn-primary text-xs sm:text-sm py-2.5 shrink-0 self-start md:self-auto"
            >
              Explore Open Roles <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Search,
                image: '/images/feature-search.jpg',
                fallback: '/images/hero-career.jpg',
                alt: 'Candidate browsing filtered job openings on a laptop',
                tag: 'Discovery',
                title: 'Advanced Job Search',
                desc: 'Filter openings by skill, city, remote or hybrid mode, experience level, and salary range.',
                ctaLabel: 'Search jobs',
                target: 'jobs',
              },
              {
                icon: ClipboardCheck,
                image: '/images/feature-tracking.jpg',
                fallback: '/images/about-team.jpg',
                alt: 'Job applicant checking real-time application updates on smartphone',
                tag: 'Transparency',
                title: 'Real-Time Status Tracking',
                desc: 'Never wonder where you stand. Track every step from Pending to Shortlisted, Interview, and Offer.',
                ctaLabel: 'Track status',
                target: currentUser?.role === 'seeker' ? 'seeker-applications' : 'auth',
              },
              {
                icon: Sparkles,
                image: '/images/feature-skills.jpg',
                fallback: '/images/about-team.jpg',
                alt: 'Professionals reviewing skill fit and career growth notes together',
                tag: 'Skill Insights',
                title: 'Skill Match Guidance',
                desc: 'See how well your skills fit each role and spot missing skills before you submit.',
                ctaLabel: 'Check skill fit',
                target: currentUser?.role === 'seeker' ? 'seeker-ai' : 'jobs',
              },
              {
                icon: FileText,
                image: '/images/feature-cv.jpg',
                fallback: '/images/employer-hiring.jpg',
                alt: 'Professional refining a printed resume and digital portfolio at a desk',
                tag: 'PDF Export',
                title: 'Online CV Builder',
                desc: 'Build a clean, recruiter-ready CV online and export it as a formatted PDF anytime.',
                ctaLabel: 'Build CV free',
                target: 'seeker-cv',
              },
            ].map((feat, idx) => {
              const Icon = feat.icon;
              const theme = featureThemes[idx % featureThemes.length];
              return (
                <div
                  key={feat.title}
                  onClick={() => navigate(feat.target)}
                  style={{ animationDelay: `${idx * 80}ms` }}
                  className="group cursor-pointer rounded-2xl bg-[#F6F9FC] border border-[#C6D5E6] overflow-hidden shadow-[0_8px_24px_-10px_rgba(15,30,54,0.12)] transition-all duration-300 hover:-translate-y-1 hover:border-[#0D9488]/65 hover:shadow-[0_18px_36px_-12px_rgba(15,30,54,0.2)] animate-card-stagger flex flex-col"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0F1E36]">
                    <img
                      src={feat.image}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = feat.fallback;
                      }}
                      alt={feat.alt}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0F1E36]/75 via-[#0F1E36]/15 to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold backdrop-blur-md shadow-sm ${theme.bg} ${theme.text} ${theme.border}`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {feat.tag}
                      </span>
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <h3 className="font-display text-base sm:text-lg font-bold text-[#0F1E36] group-hover:text-[#0D9488] transition-colors">
                        {feat.title}
                      </h3>
                      <p className="text-sm text-[#4A5D75] leading-relaxed">{feat.desc}</p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0D9488] group-hover:text-[#152B4D]">
                      {feat.ctaLabel} <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. HOW IT WORKS — Midnight Navy & Deep Ocean Contrast Band */}
      <section
        id="how-it-works"
        className="bg-gradient-to-br from-[#0F1E36] via-[#152B4D] to-[#0E3A47] border-y border-[#1E3A5F] py-16 text-[#F8FAFC] animate-section-in"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#5EEAD4]">
              How It Works
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F8FAFC]">
              Three straightforward steps to your next opportunity
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: '01',
                title: 'Create your profile or CV',
                desc: 'Add your skills, education, and projects—or generate a clean PDF resume directly in our CV Builder.',
              },
              {
                step: '02',
                title: 'Discover & apply with clarity',
                desc: 'Browse verified roles, check your skill compatibility, save favorites, and apply in a few clicks.',
              },
              {
                step: '03',
                title: 'Follow every hiring update',
                desc: 'Receive instant updates as employers shortlist your profile, schedule interviews, and send offers.',
              },
            ].map((item, idx) => (
              <div
                key={item.step}
                style={{ animationDelay: `${idx * 90}ms` }}
                className="animate-card-stagger rounded-2xl bg-[#162C4E]/80 border border-[#284775] p-6 space-y-3 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:border-[#0D9488]/70"
              >
                <span
                  className={`inline-block rounded-lg border px-2.5 py-1 font-mono text-xs font-bold ${stepAccents[idx].badge} ${stepAccents[idx].text}`}
                >
                  Step {item.step}
                </span>
                <h3 className="font-display text-lg font-bold text-[#F8FAFC]">{item.title}</h3>
                <p className="text-sm text-[#CBD5E1] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. FEATURED OPEN POSITIONS — Image-Based Cards & Seafoam-Mist Band */}
      <section className="bg-gradient-to-b from-[#DCEFEA] via-[#EBF3F7] to-[#E3ECF5] py-16 animate-section-in">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-9">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5EFE6] border border-[#E0CEB5] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#0F534C]">
                Latest Opportunities
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F1E36]">
                Featured Open Positions
              </h2>
              <p className="text-sm text-[#4A5D75] leading-relaxed">
                Explore verified roles from fast-growing teams—filter by discipline, compare salary
                ranges, and apply directly in seconds.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('jobs')}
              className="btn-primary text-sm py-2.5 shrink-0 transition-transform duration-200 hover:-translate-y-0.5"
            >
              View All {activeJobs.length} Jobs <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* Interactive Category Filter Strip */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-all duration-200 shadow-sm ${
                selectedCategory === 'All'
                  ? 'bg-[#0F1E36] text-[#F8FAFC] border-[#0F1E36]'
                  : 'bg-[#F6F9FC] hover:bg-[#152B4D] hover:text-[#F8FAFC] hover:border-[#152B4D] border-[#C6D5E6] text-[#152B4D]'
              }`}
            >
              <span>All Featured</span>
              <span className="opacity-80 font-mono">({activeJobs.length})</span>
            </button>

            {categories.map((cat) => {
              const count = activeJobs.filter((j) => j.category === cat.name).length;
              if (count === 0) return null;
              const isSelected = selectedCategory === cat.name;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(isSelected ? 'All' : cat.name)}
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-all duration-200 shadow-sm ${
                    isSelected
                      ? 'bg-[#0D9488] text-[#F8FAFC] border-[#0D9488]'
                      : 'bg-[#F5EFE6] hover:bg-[#0D9488] hover:text-[#F8FAFC] hover:border-[#0D9488] border-[#DFCFAF] text-[#0F1E36]'
                  }`}
                >
                  <span>{cat.name}</span>
                  <span className="opacity-75 font-mono">({count})</span>
                </button>
              );
            })}
          </div>

          {/* Image-Based Featured Job Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredJobs.map((job, idx) => {
              const company = companies.find((c) => c.id === job.companyId);
              const isSaved = savedJobIds.includes(job.id);
              const match = currentUser?.role === 'seeker' ? getMatchForJob(job) : null;
              const hasApplied =
                currentUser?.role === 'seeker' &&
                applications.some((a) => a.jobId === job.id && a.applicantId === currentUser.id);
              const media = JOB_CATEGORY_MEDIA[job.category] || {
                src: '/images/hero-career.jpg',
                fallback: '/images/about-team.jpg',
              };

              return (
                <article
                  key={`${selectedCategory}-${job.id}`}
                  onClick={() => navigate('job-detail', { jobId: job.id })}
                  style={{ animationDelay: `${idx * 75}ms` }}
                  className="animate-card-stagger group cursor-pointer rounded-2xl bg-[#F6F9FC] border border-[#C6D5E6] overflow-hidden shadow-[0_10px_28px_-12px_rgba(15,30,54,0.14)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#0D9488]/70 hover:shadow-[0_22px_42px_-14px_rgba(15,30,54,0.22)] flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0F1E36]">
                      <img
                        src={media.src}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = media.fallback;
                        }}
                        alt={`${job.title} — ${job.category}`}
                        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0B172B]/85 via-[#0F1E36]/25 to-[#0B172B]/20" />

                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0F1E36]/80 backdrop-blur-md border border-white/15 px-2.5 py-1 text-[11px] font-semibold text-[#F8FAFC]">
                          {job.category}
                        </span>

                        <div className="flex items-center gap-1.5">
                          {match && (
                            <Badge variant={match.tierColor} icon={Sparkles} className="font-semibold backdrop-blur-md">
                              {match.percentage}% Match
                            </Badge>
                          )}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleSaveJob(job.id);
                            }}
                            className={`rounded-xl p-2 border backdrop-blur-md transition-all duration-200 ${
                              isSaved
                                ? 'bg-[#0D9488] border-[#5EEAD4] text-[#F8FAFC] shadow-sm'
                                : 'bg-[#0F1E36]/75 border-white/20 text-[#E2E8F0] hover:bg-[#0D9488] hover:border-[#5EEAD4] hover:text-white'
                            }`}
                            title={isSaved ? 'Remove from saved jobs' : 'Save job'}
                            aria-label={isSaved ? 'Remove from saved jobs' : 'Save job'}
                          >
                            <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
                          </button>
                        </div>
                      </div>

                      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5EFE6]/95 border border-[#E5D3B8] px-2.5 py-0.5 text-[11px] font-semibold text-[#0F1E36]">
                          <Briefcase className="h-3 w-3 text-[#0D9488]" />
                          {job.type} · {job.workMode}
                        </span>
                        {job.featured && (
                          <span className="rounded-full bg-[#D97706] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm">
                            Featured
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="p-5 space-y-3.5">
                      <div className="flex items-start gap-3">
                        <CompanyAvatar company={company} size="sm" />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 text-xs text-[#4A5D75]">
                            <span className="font-semibold text-[#152B4D] truncate">
                              {company?.name}
                            </span>
                            {company?.verified && (
                              <BadgeCheck
                                className="h-3.5 w-3.5 text-[#0D9488] shrink-0"
                                title="Verified Employer"
                              />
                            )}
                          </div>
                          <h3 className="font-display text-base font-bold text-[#0F1E36] group-hover:text-[#0D9488] transition-colors line-clamp-2 leading-snug mt-0.5">
                            {job.title}
                          </h3>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-xs text-[#4A5D75]">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-[#1D4ED8]" />
                          {job.location}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-[#D97706]" />
                          Apply by {formatDateShort(job.deadline)}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {job.requiredSkills.slice(0, 3).map((skill) => (
                          <span
                            key={skill}
                            className="rounded-md bg-[#EBF1F7] border border-[#C6D5E6] px-2 py-0.5 text-[11px] font-medium text-[#152B4D]"
                          >
                            {skill}
                          </span>
                        ))}
                        {job.requiredSkills.length > 3 && (
                          <span className="rounded-md bg-[#F5EFE6] border border-[#E5D7C3] px-2 py-0.5 text-[11px] font-medium text-[#6B4205]">
                            +{job.requiredSkills.length - 3}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="px-5 py-3.5 border-t border-[#D6E1EE] bg-[#EDF3F9]/75 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider font-semibold text-[#64748B]">
                        Compensation
                      </p>
                      <p className="font-mono text-xs font-bold text-[#0F1E36]">
                        {formatSalary(job.salaryMin, job.salaryMax, job.currency)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate('job-detail', { jobId: job.id });
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-all duration-200 ${
                        hasApplied
                          ? 'bg-[#DCEFEA] border border-[#8FD3C7] text-[#0F534C]'
                          : 'bg-[#0D9488] hover:bg-[#0F766E] text-white shadow-sm group-hover:shadow-md'
                      }`}
                    >
                      {hasApplied ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" /> Applied
                        </>
                      ) : (
                        <>
                          Apply Now <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {selectedCategory !== 'All' && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() =>
                  navigate('jobs', {
                    searchPrefill: { query: '', location: '', category: selectedCategory },
                  })
                }
                className="btn-secondary text-xs py-2"
              >
                Explore all {selectedCategory} openings <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* Trusted Companies Strip */}
          <div className="pt-4 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#0F1E36]">
                Verified Companies Hiring Now
              </h3>
              <button
                type="button"
                onClick={() => navigate('companies')}
                className="text-xs font-semibold text-[#0D9488] hover:text-[#0F1E36] inline-flex items-center gap-1 transition-colors"
              >
                View all companies <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {companies.slice(0, 3).map((company) => (
                <button
                  key={company.id}
                  type="button"
                  onClick={() => navigate('company-detail', { companyId: company.id })}
                  className="panel-card-interactive p-4 text-left flex items-center gap-3.5"
                >
                  <CompanyAvatar company={company} size="md" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="font-display text-sm font-bold text-[#0F1E36] truncate">
                        {company.name}
                      </p>
                      {company.verified && <BadgeCheck className="h-4 w-4 text-[#0D9488] shrink-0" />}
                    </div>
                    <p className="text-xs text-[#4A5D75] truncate inline-flex items-center gap-1">
                      <Building2 className="h-3 w-3 text-[#1D4ED8]" /> {company.location}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. FOR EMPLOYERS / KEY BENEFITS — Warm Champagne Outer Band framing Midnight Navy Card */}
      <section
        id="employers-section"
        className="bg-gradient-to-r from-[#EDE3D2] via-[#F5EFE6] to-[#EFE8DA] border-y border-[#D8CBB8] py-16 animate-section-in"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-gradient-to-br from-[#0F1E36] via-[#152B4D] to-[#0E3A47] border border-[#264673] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-[0_20px_50px_-15px_rgba(15,30,54,0.38)]">
            <div className="lg:col-span-6 space-y-5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0D9488]/20 border border-[#5EEAD4]/40 px-3 py-1 text-xs font-semibold text-[#99F6E4]">
                <Briefcase className="h-3.5 w-3.5" /> For Employers &amp; Recruiters
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F8FAFC]">
                Hire qualified candidates without sifting through messy spreadsheets.
              </h2>
              <p className="text-sm sm:text-base text-[#CBD5E1] leading-relaxed">
                Publish roles with clear requirements, review structured candidate profiles and
                resumes, and move applicants seamlessly through Shortlisted, Interview, and Hired
                stages.
              </p>

              <ul className="space-y-2.5 text-sm text-[#E2E8F0]">
                {[
                  'Dedicated public company profile page to showcase your team',
                  'Organized applicant list with skill compatibility and resume preview',
                  'Automatic candidate notifications whenever you update application status',
                ].map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-[#5EEAD4] mt-0.5 shrink-0" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-2 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() =>
                    currentUser?.role === 'employer'
                      ? navigate('employer-post')
                      : navigate('auth')
                  }
                  className="btn-cta"
                >
                  {currentUser?.role === 'employer' ? 'Post a Job Now' : 'Create Employer Account'}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('companies')}
                  className="btn-secondary"
                >
                  See Company Profiles
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <img
                src="/images/employer-hiring.jpg"
                alt="Hiring manager interviewing a candidate in a warm modern lounge"
                className="w-full aspect-[4/3] object-cover rounded-2xl border border-[#2A4A7A] shadow-lg"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 7. TESTIMONIALS — Coastal Sky-Slate Band */}
      <section className="bg-gradient-to-b from-[#E5EEF6] via-[#ECF2F8] to-[#DCE8F3] py-16 animate-section-in">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0D9488]">
              Stories from Our Community
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F1E36]">
              Trusted by candidates and hiring leads
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                quote:
                  'Having my application status clearly shown at every step—and seeing which skills I needed to polish—made my internship search stress-free.',
                name: 'Ayesha Siddiqui',
                role: 'Data Science Graduate',
                accent: 'border-t-[#1D4ED8]',
              },
              {
                quote:
                  'The built-in CV Builder helped me create a clean, structured PDF resume in ten minutes before applying to frontend engineering roles.',
                name: 'Muhammad Waqar',
                role: 'Frontend Developer',
                accent: 'border-t-[#0D9488]',
              },
              {
                quote:
                  'We moved our entire hiring pipeline onto Finder. Candidates arrive with complete profiles and we can shortlist top fits in half the time.',
                name: 'Adnan Arif',
                role: 'Engineering Talent Lead, Muzamil Tech Ltd',
                accent: 'border-t-[#D97706]',
              },
            ].map((t, idx) => (
              <div
                key={t.name}
                style={{ animationDelay: `${idx * 80}ms` }}
                className={`animate-card-stagger panel-card border-t-4 ${t.accent} p-6 flex flex-col justify-between gap-5 transition-all duration-300 hover:-translate-y-1`}
              >
                <p className="text-sm text-[#2C3E57] leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
                <div className="pt-3 border-t border-[#C6D5E6]">
                  <p className="font-display text-sm font-bold text-[#0F1E36]">{t.name}</p>
                  <p className="text-xs text-[#64748B]">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. FAQ SECTION — Seafoam Sage Mist Band */}
      <section
        id="faq-section"
        className="bg-gradient-to-r from-[#DCEFEA] via-[#E6F4F1] to-[#DCE8F2] border-y border-[#BDD9D4] py-16 animate-section-in"
      >
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0F534C]">
              Frequently Asked Questions
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F1E36]">
              Helpful answers before you get started
            </h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="panel-card overflow-hidden transition-all duration-200">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left"
                  >
                    <span className="font-display text-sm sm:text-base font-semibold text-[#0F1E36]">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 text-[#0D9488] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-[#4A5D75] leading-relaxed border-t border-[#C6D5E6] pt-3 bg-[#F5EFE6]/65 animate-fade-in">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. FINAL CALL TO ACTION — Midnight Navy to Ocean-Teal Gradient Banner */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-14 pb-4 animate-section-in">
        <div className="rounded-3xl bg-gradient-to-r from-[#0F1E36] via-[#153E5C] to-[#0D7A72] border border-[#2A557D] text-[#F8FAFC] px-6 py-12 sm:px-12 text-center space-y-5 shadow-[0_20px_50px_-15px_rgba(15,30,54,0.38)]">
          <h2 className="font-display text-2xl sm:text-3xl font-bold">
            Ready to take your next career step?
          </h2>
          <p className="text-sm sm:text-base text-[#E2E8F0] max-w-xl mx-auto">
            Create a free Finder account to save jobs, track applications, and download a polished
            PDF resume—or post a role for your growing team.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('auth', { authMode: 'register' })}
              className="rounded-xl bg-[#F5EFE6] text-[#0F1E36] hover:bg-[#EDE3D2] px-6 py-3 text-sm font-bold transition-all duration-200 hover:-translate-y-0.5 shadow-sm"
            >
              Get Started Free
            </button>
            <button
              type="button"
              onClick={() => navigate('jobs')}
              className="rounded-xl border border-[#F8FAFC]/40 text-[#F8FAFC] hover:bg-white/10 px-6 py-3 text-sm font-semibold transition-all duration-200"
            >
              Browse Open Jobs
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
