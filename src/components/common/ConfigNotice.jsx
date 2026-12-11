import { Database, KeyRound } from 'lucide-react';

export function ConfigNotice({ compact = false }) {
  return (
    <div
      className={`rounded-2xl border border-amber-200 bg-amber-50/90 text-amber-950 ${
        compact ? 'p-4' : 'p-6 max-w-2xl mx-auto my-8'
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
          <KeyRound className="w-5 h-5" />
        </div>
        <div className="space-y-2 text-sm">
          <h3 className="font-semibold text-base text-amber-950">
            Supabase Environment Variables Required
          </h3>
          <p className="text-amber-900 leading-relaxed">
            Campus Connect uses real Supabase Authentication, PostgreSQL, Storage, and Realtime
            subscriptions. Add your project credentials in a <code className="px-1.5 py-0.5 rounded bg-amber-100 font-mono text-xs">.env</code> file
            at the project root and run <code className="px-1.5 py-0.5 rounded bg-amber-100 font-mono text-xs">supabase/schema.sql</code>.
          </p>
          <pre className="p-3 rounded-xl bg-[#0B1F3A] text-slate-100 text-xs font-mono overflow-x-auto">
{`VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key`}
          </pre>
          <p className="text-xs text-amber-800 flex items-center gap-1.5">
            <Database className="w-3.5 h-3.5" />
            See <span className="font-semibold">README.md</span> and <span className="font-semibold">.env.example</span> for complete setup instructions.
          </p>
        </div>
      </div>
    </div>
  );
}
