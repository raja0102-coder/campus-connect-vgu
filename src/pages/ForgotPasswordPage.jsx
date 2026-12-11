import { CheckCircle2, Mail } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BrandLogo } from '../components/common/BrandLogo';
import { Button } from '../components/common/Button';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { sendPasswordRecoveryEmail } from '../services/authService';
import { validateEmail } from '../utils/validators';

export function ForgotPasswordPage() {
  useDocumentTitle('Password Recovery');
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const err = validateEmail(email);
    if (err) {
      setError(err);
      return;
    }

    try {
      setLoading(true);
      await sendPasswordRecoveryEmail(email);
      setSent(true);
    } catch (e2) {
      setError(e2.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center py-12 px-4">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <BrandLogo to="/" showTagline size="lg" />
        <h1 className="mt-6 text-2xl font-bold text-[#0B1F3A]">Recover your password</h1>
        <p className="mt-1.5 text-sm text-slate-600">
          We&apos;ll send a secure reset link to your student email.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md bg-white py-8 px-6 sm:px-8 rounded-2xl shadow-sm border border-slate-200/80">
        {sent ? (
          <div className="text-center space-y-4">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
            <h2 className="text-lg font-bold text-[#0B1F3A]">Recovery Email Dispatched</h2>
            <p className="text-sm text-slate-600">
              If an account exists for <span className="font-semibold">{email}</span>, a password
              reset link is on its way.
            </p>
            <Link to="/login">
              <Button variant="secondary" className="w-full">
                Back to Sign In
              </Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <ErrorBanner message={error} />
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Student Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@college.edu"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  required
                />
              </div>
            </div>
            <Button type="submit" loading={loading} className="w-full" size="lg">
              Send Reset Link
            </Button>
            <div className="text-center">
              <Link to="/login" className="text-xs font-medium text-[#2563EB] hover:underline">
                Return to Sign In
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
