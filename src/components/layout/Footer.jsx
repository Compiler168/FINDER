import React from 'react';
import { Compass, Mail, MapPin, Globe, Share2 } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';

export function Footer() {
  const { navigate } = usePortal();

  const scrollToSection = (id) => {
    navigate('home');
    setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }, 80);
  };

  return (
    <footer className="mt-16 border-t border-[#22395E] bg-[#0B1629] text-[#CBD5E1]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand Column */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#0D9488] to-[#0284C7] text-[#F8FAFC]">
                <Compass className="h-4 w-4" />
              </div>
              <span className="font-display text-base font-extrabold text-[#F8FAFC]">Finder</span>
            </div>
            <p className="text-sm text-[#CBD5E1] leading-relaxed">
              Connecting job seekers and employers through clear job discovery, skill matching,
              transparent application tracking, and an online PDF CV builder.
            </p>
            <div className="flex items-center gap-2 pt-1">
              {[
                { label: 'Website', icon: Globe },
                { label: 'Share', icon: Share2 },
                { label: 'Email', icon: Mail },
              ].map((s) => {
                const Icon = s.icon;
                return (
                  <a
                    key={s.label}
                    href="#top"
                    onClick={(e) => {
                      e.preventDefault();
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    aria-label={s.label}
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#152847] border border-[#27436E] text-[#EDE3D2] hover:text-[#99F6E4] hover:border-[#0D9488] transition-colors"
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* For Job Seekers */}
          <div className="space-y-3">
            <h4 className="font-display text-xs font-bold uppercase tracking-wider text-[#F8FAFC]">
              For Job Seekers
            </h4>
            <ul className="space-y-2 text-sm text-[#CBD5E1]">
              <li>
                <button onClick={() => navigate('jobs')} className="hover:text-[#5EEAD4] transition-colors">
                  Browse Open Jobs
                </button>
              </li>
              <li>
                <button onClick={() => navigate('companies')} className="hover:text-[#5EEAD4] transition-colors">
                  Explore Companies
                </button>
              </li>
              <li>
                <button onClick={() => navigate('seeker-cv')} className="hover:text-[#5EEAD4] transition-colors">
                  Online CV Builder
                </button>
              </li>
              <li>
                <button
                  onClick={() => scrollToSection('how-it-works')}
                  className="hover:text-[#5EEAD4] transition-colors"
                >
                  How It Works
                </button>
              </li>
            </ul>
          </div>

          {/* For Employers */}
          <div className="space-y-3">
            <h4 className="font-display text-xs font-bold uppercase tracking-wider text-[#F8FAFC]">
              For Employers
            </h4>
            <ul className="space-y-2 text-sm text-[#CBD5E1]">
              <li>
                <button
                  onClick={() => scrollToSection('employers-section')}
                  className="hover:text-[#7DD3FC] transition-colors"
                >
                  Why Hire with Finder
                </button>
              </li>
              <li>
                <button onClick={() => navigate('auth')} className="hover:text-[#7DD3FC] transition-colors">
                  Employer Sign In
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate('auth', { authMode: 'register' })}
                  className="hover:text-[#7DD3FC] transition-colors"
                >
                  Create Company Account
                </button>
              </li>
              <li>
                <button onClick={() => scrollToSection('faq-section')} className="hover:text-[#7DD3FC] transition-colors">
                  Frequently Asked Questions
                </button>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-3">
            <h4 className="font-display text-xs font-bold uppercase tracking-wider text-[#F8FAFC]">
              Contact &amp; Support
            </h4>
            <ul className="space-y-2.5 text-sm text-[#CBD5E1]">
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#FBBF24] shrink-0" />
                <span>muzamil.tech.uk@gmail.com</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-[#5EEAD4] shrink-0 mt-0.5" />
                <span>Office 2506, 85 Dunstall Hill, Wolverhampton, WV6 0SR, United Kingdom</span>
              </li>
            </ul>
            <p className="text-xs text-[#94A3B8] pt-1">
              Support hours: Mon–Fri, 9:00 AM – 6:00 PM GMT/BST
            </p>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#1E3356] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#94A3B8]">
          <p>
            © {new Date().getFullYear()} Muzamil Tech Ltd (Company No. 17617102). All rights
            reserved.
          </p>
          <div className="flex items-center gap-4">
            <button onClick={() => scrollToSection('about-section')} className="hover:text-[#F8FAFC]">
              About
            </button>
            <button onClick={() => scrollToSection('faq-section')} className="hover:text-[#F8FAFC]">
              Help &amp; FAQ
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
