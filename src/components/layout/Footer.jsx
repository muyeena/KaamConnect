import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';

export default function Footer() {
  return (
    <footer className="bg-navy-950 text-slate-300">
      <div className="kc-container py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div>
            <BrandLogo dark showTagline />
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              Connecting Local Skills with Local Opportunities. A community-driven marketplace built
              to empower daily wage workers and local employers with transparent skill matching.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-teal-500/30 bg-teal-500/10 px-3 py-1.5 text-xs font-medium text-teal-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Simple, Free for Workers & Safe
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Marketplace
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/jobs" className="transition hover:text-teal-300">
                  Find Local Jobs
                </Link>
              </li>
              <li>
                <Link to="/workers" className="transition hover:text-teal-300">
                  Find Skilled Workers
                </Link>
              </li>
              <li>
                <Link to="/register/worker" className="transition hover:text-teal-300">
                  Worker Registration
                </Link>
              </li>
              <li>
                <Link to="/register/employer" className="transition hover:text-teal-300">
                  Employer Registration
                </Link>
              </li>
              <li>
                <Link to="/login/admin" className="transition hover:text-teal-300">
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Community & Legal */}
          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Support & Legal
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/about" className="transition hover:text-teal-300">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="transition hover:text-teal-300">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/faq" className="transition hover:text-teal-300">
                  FAQ & Help Center
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="transition hover:text-teal-300">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="transition hover:text-teal-300">
                  Terms & Conditions
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Contact Us
            </h4>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
                <span>Community Support Desk, Mangalore, Karnataka, India</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-teal-400" />
                <span>+91 824 200 0000 (Demo Helpline)</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-teal-400" />
                <span>support@kaamconnect.example</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} KaamConnect. All rights reserved.</p>
          <p>Built for daily wage workers and local communities · English (ಕನ್ನಡ Ready)</p>
        </div>
      </div>
    </footer>
  );
}
