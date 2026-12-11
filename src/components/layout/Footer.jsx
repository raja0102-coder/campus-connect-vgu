import { Mail, MapPin, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BrandLogo } from '../common/BrandLogo';

export function Footer() {
  return (
    <footer className="bg-[#0B1F3A] text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="md:col-span-2 space-y-4">
            <BrandLogo dark showTagline size="lg" />
            <p className="text-sm text-slate-300 max-w-md leading-relaxed">
              A verified student-powered campus ecosystem connecting hostel residents for
              peer-to-peer marketplace exchange, original study resources, and trusted last-mile
              hostel package delivery.
            </p>
            <div className="inline-flex items-center gap-2 text-xs text-emerald-300 bg-emerald-950/60 border border-emerald-800/70 px-3 py-1.5 rounded-full">
              <ShieldCheck className="w-4 h-4" />
              Verified Campus Members Only &bull; Copyright-Safe Resources
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Platform
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/marketplace" className="hover:text-white transition-colors">
                  Campus Marketplace
                </Link>
              </li>
              <li>
                <Link to="/resources" className="hover:text-white transition-colors">
                  Digital Study Resources
                </Link>
              </li>
              <li>
                <Link to="/delivery/request" className="hover:text-white transition-colors">
                  Deliver My Package
                </Link>
              </li>
              <li>
                <Link to="/partner/dashboard" className="hover:text-white transition-colors">
                  Become a Delivery Partner
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Contact &amp; Trust
            </h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2 text-slate-300">
                <Mail className="w-4 h-4 text-[#FF6B4A] shrink-0" />
                <span>support@campusconnect.edu</span>
              </li>
              <li className="flex items-start gap-2 text-slate-300">
                <MapPin className="w-4 h-4 text-[#FF6B4A] shrink-0 mt-0.5" />
                <span>Student Innovation Hub, Campus Main Block</span>
              </li>
              <li>
                <Link to="/register" className="text-[#FF6B4A] hover:underline font-medium">
                  Verify Your Campus Account &rarr;
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>&copy; {new Date().getFullYear()} Campus Connect. By Students, For Students.</p>
          <p>Built exclusively for verified college &amp; hostel communities.</p>
        </div>
      </div>
    </footer>
  );
}
