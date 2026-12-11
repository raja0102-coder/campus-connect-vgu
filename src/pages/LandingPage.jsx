import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Coins,
  MapPin,
  PackageCheck,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
  UserCheck,
  Wallet,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Footer } from '../components/layout/Footer';
import { Navbar } from '../components/layout/Navbar';
import { Button } from '../components/common/Button';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Verify Your Campus Identity',
    desc: 'Register with your college details, hostel block, and student email. Only verified campus members can trade, download, or deliver.',
    icon: UserCheck,
  },
  {
    step: '02',
    title: 'Buy, Share, or Request Delivery',
    desc: 'Browse affordable peer listings, access original student notes, or dispatch your main-gate Amazon/Flipkart parcel to your hostel room.',
    icon: ShoppingBag,
  },
  {
    step: '03',
    title: 'Earn & Save Inside Campus',
    desc: 'Deliver packages between classes as an approved student partner and earn verified payouts per completed hostel drop.',
    icon: Wallet,
  },
];

const SERVICES = [
  {
    title: 'Campus Marketplace',
    subtitle: 'Peer-to-peer student commerce',
    description:
      'Buy and sell textbooks, calculators, keyboards, cycles, mattresses, and hostel essentials directly with verified students in your hostel.',
    highlights: ['Academic, Electronics, Hostel & Lifestyle', 'Direct buyer-seller inquiries', 'Zero shipping or middleman hassle'],
    icon: ShoppingBag,
    color: 'from-[#0B1F3A] to-[#1D4ED8]',
    to: '/marketplace',
    cta: 'Explore Marketplace',
  },
  {
    title: 'Digital Study Resources',
    subtitle: 'Original student knowledge bank',
    description:
      'Discover and upload self-created lecture notes, revision sheets, project templates, and practice questions curated by seniors and peers.',
    highlights: ['Strictly original & authorized PDFs', 'Instant in-browser preview & download', 'Organized by subject & semester'],
    icon: BookOpen,
    color: 'from-[#1D4ED8] to-[#2563EB]',
    to: '/resources',
    cta: 'Browse Resources',
  },
  {
    title: 'Campus Delivery Network',
    subtitle: 'Main gate to hostel room',
    description:
      'Never walk a kilometer to the campus gate between lectures. Request a trusted student delivery partner to bring your parcels straight to your room.',
    highlights: ['Amazon, Flipkart, Myntra, Meesho & local', 'Live status tracking & confirmation', 'Starting at ₹20 per campus delivery'],
    icon: Truck,
    color: 'from-[#EA580C] to-[#FF6B4A]',
    to: '/delivery/request',
    cta: 'Deliver My Package',
  },
];

const DELIVERY_STEPS = [
  { title: 'Submit Gate Request', desc: 'Share platform, order reference, main gate pickup point & hostel room.' },
  { title: 'Partner Notified & Assigned', desc: 'Available approved student partners on your campus accept in real time.' },
  { title: 'Collected & On the Way', desc: 'Partner picks up at the gate and updates live status to Out for Delivery.' },
  { title: 'Verified Drop & Payout', desc: 'You confirm delivery in-app and the verified ₹20+ fee credits to the partner.' },
];

const BENEFITS = [
  {
    title: '100% Campus-Verified Trust',
    desc: 'Every member is verified with college, course, semester, and hostel details before accessing campus services.',
    icon: ShieldCheck,
  },
  {
    title: 'Save Money Every Semester',
    desc: 'Get lab coats, calculators, monitors, and study tables from graduating seniors at fair student prices.',
    icon: Coins,
  },
  {
    title: 'Copyright-Compliant Learning',
    desc: 'Strict policy allowing only self-created notes, study guides, and templates with admin copyright complaint review.',
    icon: CheckCircle2,
  },
  {
    title: 'Flexible Student Income',
    desc: 'Approved delivery partners toggle Available whenever free and earn verified payouts without leaving campus.',
    icon: Sparkles,
  },
];

export function LandingPage() {
  useDocumentTitle('By Students, For Students');

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />

      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-white border-b border-slate-200/80">
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_top_right,_rgba(37,99,235,0.09),_transparent_55%)]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="lg:col-span-7 space-y-6"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 text-[#1D4ED8] text-xs font-semibold">
                <ShieldCheck className="w-4 h-4" />
                Trusted Student Ecosystem &bull; By Students, For Students.
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold text-[#0B1F3A] tracking-tight leading-[1.08]">
                Everything your campus needs,{' '}
                <span className="text-[#2563EB]">powered by your peers.</span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
                Campus Connect brings together a verified student marketplace, original digital
                study resources, and an internal hostel package delivery network — built exclusively
                for college campuses and hostels.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link to="/register">
                  <Button variant="primary" size="lg">
                    Get Started
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link to="/marketplace">
                  <Button variant="secondary" size="lg">
                    <ShoppingBag className="w-4 h-4 text-[#2563EB]" />
                    Explore Marketplace
                  </Button>
                </Link>
              </div>

              <div className="pt-4 flex flex-wrap items-center gap-x-8 gap-y-3 text-xs font-medium text-slate-500">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Verified College Accounts
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Starting ₹20 Hostel Delivery
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Original Study Notes Only
                </span>
              </div>
            </motion.div>

            {/* Right visual preview card */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="lg:col-span-5"
            >
              <div className="bg-[#0B1F3A] rounded-3xl p-6 sm:p-7 text-white shadow-xl border border-slate-800 space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-blue-300">
                      Live Campus Ecosystem
                    </p>
                    <h3 className="text-lg font-bold mt-0.5">Hostel Delivery &amp; Exchange</h3>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#FF6B4A] text-white text-xs font-bold">
                    ₹20 Base Fee
                  </span>
                </div>

                <div className="space-y-3">
                  <div className="p-4 rounded-2xl bg-white/8 border border-white/10 flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#2563EB] flex items-center justify-center shrink-0">
                      <PackageCheck className="w-5 h-5 text-white" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold">Amazon Parcel &rarr; Main Gate</p>
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-medium">
                          Out for Delivery
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 mt-1 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#FF6B4A]" />
                        Drop at Hostel Block B, Room 314
                      </p>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-white/8 border border-white/10 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-[#FF6B4A] flex items-center justify-center shrink-0">
                        <ShoppingBag className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold">Casio fx-991EX + Study Lamp</p>
                        <p className="text-xs text-slate-300">Verified Seller &bull; Academic &amp; Hostel</p>
                      </div>
                    </div>
                    <span className="text-sm font-bold text-white">₹650</span>
                  </div>

                  <div className="p-4 rounded-2xl bg-white/8 border border-white/10 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center shrink-0">
                        <BookOpen className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold">DSA Revision Guide (PDF)</p>
                        <p className="text-xs text-slate-300">Self-created &bull; 4th Semester</p>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-blue-300">Free PDF</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB]">How It Works</p>
          <h2 className="text-3xl font-bold text-[#0B1F3A] mt-2">
            Built for real campus workflows
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-2">
            Three straightforward steps to join your verified college community and start using
            every service.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {HOW_IT_WORKS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs hover:border-slate-300 transition"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-11 h-11 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-slate-400 font-mono">STEP {item.step}</span>
                </div>
                <h3 className="text-lg font-bold text-[#0B1F3A]">{item.title}</h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* THREE MAIN SERVICE CARDS */}
      <section id="services" className="py-16 sm:py-20 bg-white border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-bold uppercase tracking-widest text-[#FF6B4A]">
              Core Platform Pillars
            </p>
            <h2 className="text-3xl font-bold text-[#0B1F3A] mt-2">
              Three focused services, one verified campus account
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
            {SERVICES.map((svc) => {
              const Icon = svc.icon;
              return (
                <div
                  key={svc.title}
                  className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 flex flex-col justify-between hover:border-blue-300 transition"
                >
                  <div>
                    <div
                      className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${svc.color} text-white flex items-center justify-center shadow-sm mb-5`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                      {svc.subtitle}
                    </p>
                    <h3 className="text-xl font-bold text-[#0B1F3A] mt-1">{svc.title}</h3>
                    <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">{svc.description}</p>

                    <ul className="mt-5 space-y-2">
                      {svc.highlights.map((h) => (
                        <li key={h} className="flex items-center gap-2 text-xs font-medium text-slate-700">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          {h}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-200/80">
                    <Link to={svc.to}>
                      <Button variant="secondary" className="w-full justify-between">
                        <span>{svc.cta}</span>
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* HOW CAMPUS DELIVERY WORKS */}
      <section id="campus-delivery" className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#0B1F3A] rounded-3xl p-8 sm:p-12 text-white overflow-hidden relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FF6B4A]/20 text-[#FF6B4A] text-xs font-semibold border border-[#FF6B4A]/30">
                <Truck className="w-3.5 h-3.5" />
                Signature Feature
              </span>
              <h2 className="text-3xl font-bold leading-tight">
                How Campus Delivery Works
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                External couriers stop at the college main gate. Campus Connect bridges the last
                mile from the gate directly to your hostel room using verified student partners.
              </p>
              <div className="p-4 rounded-2xl bg-white/8 border border-white/10 text-xs text-slate-200 space-y-1">
                <p className="font-semibold text-white">Illustrative Delivery Earnings</p>
                <p>1 verified delivery = ₹20 &bull; 5 deliveries = ₹100 &bull; 20 deliveries = ₹400</p>
                <p className="text-slate-400">
                  Admin-configurable fee per campus. Earnings are recorded only after student confirmation.
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {DELIVERY_STEPS.map((step, i) => (
                <div
                  key={step.title}
                  className="p-5 rounded-2xl bg-white/8 border border-white/10 space-y-2"
                >
                  <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#2563EB] text-white text-xs font-bold">
                    {i + 1}
                  </span>
                  <h4 className="font-semibold text-white text-base">{step.title}</h4>
                  <p className="text-xs text-slate-300 leading-relaxed">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* BENEFITS FOR STUDENTS */}
      <section id="benefits" className="py-12 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB]">Why Campus Connect</p>
          <h2 className="text-3xl font-bold text-[#0B1F3A] mt-2">
            Designed for safety, savings, and student independence
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {BENEFITS.map((b) => {
            const Icon = b.icon;
            return (
              <div
                key={b.title}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3"
              >
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-[#0B1F3A] text-base">{b.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{b.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* BECOME A DELIVERY PARTNER CTA */}
      <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] rounded-3xl p-8 sm:p-12 text-white flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 shadow-lg">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold">
              Earn pocket money between lectures — Become a Campus Delivery Partner
            </h2>
            <p className="text-sm sm:text-base text-blue-100">
              Set your availability to Available, Busy, or Offline anytime. Pick up verified gate
              parcels and track daily, weekly, and monthly earnings in real time.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link to="/partner/dashboard">
              <Button variant="coral" size="lg">
                Become a Delivery Partner
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
