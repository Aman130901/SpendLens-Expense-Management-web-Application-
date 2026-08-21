import React, { useState } from 'react';
import { 
  auth, 
  googleProvider, 
  signInWithPopup, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signInAnonymously
} from '../firebase';
import { PageType } from '../types';
import { Sparkles, AlertCircle, Copy, Check, UserCheck, ShieldAlert } from 'lucide-react';

interface LoginPageProps {
  onNavigate: (page: PageType) => void;
  showToast: (msg: string) => void;
  onDemoLogin?: (demoUser?: any) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onNavigate, showToast, onDemoLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [error, setError] = useState<{ code?: string; message: string; isUnauthorizedDomain?: boolean } | null>(null);
  const [copiedDomain, setCopiedDomain] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const currentHostname = typeof window !== 'undefined' ? window.location.hostname : '';

  const formatAuthError = (err: any): { code?: string; message: string; isUnauthorizedDomain?: boolean } => {
    const rawMsg = err?.message || String(err || '');
    const code = err?.code || '';

    if (code === 'auth/unauthorized-domain' || rawMsg.includes('unauthorized-domain') || rawMsg.includes('auth/unauthorized-domain')) {
      return {
        code: 'auth/unauthorized-domain',
        isUnauthorizedDomain: true,
        message: `The domain "${currentHostname}" is not yet added to your Firebase Authorized Domains.`
      };
    }

    if (code === 'auth/popup-closed-by-user' || rawMsg.includes('popup-closed-by-user')) {
      return {
        code,
        message: 'Google Sign-in window was closed before completing. Please try again or use Demo Mode.'
      };
    }

    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
      return {
        code,
        message: 'Invalid email or password. You can also click "Instant Demo Login" above.'
      };
    }

    if (code === 'auth/email-already-in-use') {
      return {
        code,
        message: 'An account with this email already exists. Try switching to Log in.'
      };
    }

    if (code === 'auth/weak-password') {
      return {
        code,
        message: 'Password is too weak. Please use at least 6 characters.'
      };
    }

    if (code === 'auth/network-request-failed') {
      return {
        code,
        message: 'Network issue detected. Please check your internet connection or use Demo Mode.'
      };
    }

    return {
      code,
      message: rawMsg.replace(/^Firebase:\s*/i, '').replace(/Error\s*\([a-z0-9-/]+\):\s*/i, '') || 'Authentication error'
    };
  };

  const handleDemoLogin = async () => {
    setIsLoading(true);
    setError(null);

    const demoProfile = {
      uid: 'demo_user_spendlens',
      email: 'riya.mehta@spendlens.demo',
      displayName: 'Riya Mehta',
      photoURL: null,
      isDemo: true
    };

    try {
      if (auth) {
        try {
          await signInAnonymously(auth);
        } catch {
          // Handled gracefully in demo fallback
        }
      }
    } catch {
      // Handled cleanly
    }

    if (onDemoLogin) {
      onDemoLogin(demoProfile);
    }
    showToast('Logged in as Demo User · Full access enabled');
    setIsLoading(false);
    onNavigate('dashboard');
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    if (!auth) {
      handleDemoLogin();
      return;
    }

    try {
      if (isSignUp) {
        await createUserWithEmailAndPassword(auth, email, password);
        showToast('Account created successfully!');
      } else {
        await signInWithEmailAndPassword(auth, email, password);
        showToast('Welcome back!');
      }
      onNavigate('dashboard');
    } catch (err: any) {
      setError(formatAuthError(err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    setIsLoading(true);

    if (!auth) {
      handleDemoLogin();
      return;
    }

    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Signed in with Google!');
      onNavigate('dashboard');
    } catch (err: any) {
      setError(formatAuthError(err));
    } finally {
      setIsLoading(false);
    }
  };

  const copyDomain = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(currentHostname);
      setCopiedDomain(true);
      showToast(`Copied domain: ${currentHostname}`);
      setTimeout(() => setCopiedDomain(false), 2000);
    }
  };

  const fillDemoCredentials = () => {
    setEmail('demo@spendlens.app');
    setPassword('demo1234');
    showToast('Demo credentials filled');
  };

  return (
    <div className="min-h-screen w-full flex flex-col md:flex-row bg-[#F4F1EA] overflow-x-hidden" id="page-login">
      {/* LEFT COLUMN: Vertically and Horizontally Centered Project Name, Description & Illustration */}
      <div className="w-full md:w-1/2 lg:w-[48%] xl:w-[46%] bg-white border-b md:border-b-0 md:border-r border-[#E5E0D5] px-5 sm:px-8 md:px-8 lg:px-12 xl:px-16 py-8 sm:py-10 md:py-12 flex items-center justify-center min-h-auto md:min-h-screen">
        <div className="w-full max-w-[440px] flex flex-col justify-center my-auto">
          {/* Brand Header */}
          <div className="flex items-center gap-2.5 sm:gap-3 mb-4 sm:mb-6 lg:mb-8">
            {/* Camera Aperture / Lens Brand Mark */}
            <div 
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shadow-sm relative overflow-hidden shrink-0"
              style={{
                background: 'linear-gradient(135deg, #E2AA45 0%, #B87B22 100%)',
                boxShadow: '0 2px 8px rgba(184, 123, 34, 0.25)'
              }}
            >
              {/* Outer aperture ring */}
              <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg border-2 border-[#54360B]/40 flex items-center justify-center">
                {/* Inner dark camera lens circle */}
                <div className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-[#3B2507] relative flex items-center justify-center">
                  <div className="w-1.5 h-1.5 rounded-full bg-white/70 absolute top-0.5 right-0.5"></div>
                </div>
              </div>
            </div>
            <span className="font-bold text-xl sm:text-2xl tracking-tight text-[#8B5E1E]">
              SpendLens
            </span>
          </div>

          {/* Project Name & Editorial Display Headline */}
          <h1 
            className="serif font-bold text-[#181B22] text-2xl sm:text-3xl md:text-3xl lg:text-[40px] xl:text-[46px] tracking-[-0.02em] leading-[1.12] mb-3 sm:mb-4 lg:mb-5"
            style={{ fontFamily: "'Newsreader', serif" }}
          >
            SpendLens –<br />
            Expense<br />
            Management<br />
            Web<br />
            Application
          </h1>

          {/* Project Description */}
          <p className="text-[#4A5060] text-sm sm:text-base lg:text-[16px] xl:text-[17px] leading-relaxed">
            Your comprehensive tool for personal expense tracking and financial intelligence. Take control of your budget with ease.
          </p>

          {/* Icon Artwork directly below the description */}
          <div className="mt-6 sm:mt-8 lg:mt-10 flex items-center justify-start w-full max-w-[280px] sm:max-w-[320px] md:max-w-[340px] lg:max-w-[360px]">
            <svg viewBox="0 0 380 230" className="w-full h-auto drop-shadow-sm select-none" fill="none" xmlns="http://www.w3.org/2000/svg">
              {/* Connector Lines */}
              <path 
                d="M 120 70 C 120 100, 160 100, 160 145" 
                stroke="#BFA98A" 
                strokeWidth="1.5" 
                strokeLinecap="round" 
                strokeDasharray="3 3"
              />
              <path 
                d="M 85 145 L 85 170" 
                stroke="#BFA98A" 
                strokeWidth="1.5" 
                strokeLinecap="round"
              />
              <path 
                d="M 230 90 C 270 90, 270 120, 270 135" 
                stroke="#BFA98A" 
                strokeWidth="1.5" 
                strokeLinecap="round"
              />
              <path 
                d="M 190 170 L 250 170" 
                stroke="#BFA98A" 
                strokeWidth="1.5" 
                strokeLinecap="round"
              />

              {/* NODE 1: Bar Chart Card (Left) */}
              <g transform="translate(60, 60)">
                <rect x="0" y="0" width="76" height="60" rx="8" fill="#FAF6EE" stroke="#8C6338" strokeWidth="1.5" />
                {/* 3 Rising vertical bars */}
                <rect x="14" y="32" width="10" height="18" rx="2" fill="#D4A24C" />
                <rect x="31" y="22" width="10" height="28" rx="2" fill="#B4822E" />
                <rect x="48" y="12" width="10" height="38" rx="2" fill="#8F5E1B" />
                {/* Baseline */}
                <line x1="10" y1="50" x2="66" y2="50" stroke="#8C6338" strokeWidth="1" />
              </g>

              {/* NODE 2: Receipt Card (Top Center) */}
              <g transform="translate(160, 40)">
                {/* Receipt Body with scalloped zig-zag bottom */}
                <path 
                  d="M 0 6 
                     Q 0 0 6 0 
                     L 64 0 
                     Q 70 0 70 6 
                     L 70 78 
                     L 64 74 L 58 78 L 52 74 L 46 78 L 40 74 L 34 78 L 28 74 L 22 78 L 16 74 L 10 78 L 4 74 L 0 78 
                     Z" 
                  fill="#FFFDF9" 
                  stroke="#8C6338" 
                  strokeWidth="1.5" 
                  strokeLinejoin="round" 
                />
                {/* Receipt Header Label */}
                <rect x="16" y="8" width="38" height="6" rx="2" fill="#D4A24C" />
                <text x="35" y="13" fill="#3B2507" fontSize="5" fontWeight="700" textAnchor="middle" fontFamily="monospace">RECEIPT</text>
                {/* Item Lines */}
                <line x1="12" y1="22" x2="58" y2="22" stroke="#B89B77" strokeWidth="1.2" strokeDasharray="3 2" />
                <line x1="12" y1="30" x2="58" y2="30" stroke="#B89B77" strokeWidth="1.2" strokeDasharray="3 2" />
                <line x1="12" y1="38" x2="58" y2="38" stroke="#B89B77" strokeWidth="1.2" strokeDasharray="3 2" />
                <line x1="12" y1="46" x2="40" y2="46" stroke="#B89B77" strokeWidth="1.2" />
                <rect x="44" y="44" width="14" height="4" rx="1" fill="#8F5E1B" />
                {/* Stamp dot */}
                <circle cx="35" cy="60" r="6" fill="#FAF2E0" stroke="#D4A24C" strokeWidth="1" />
                <circle cx="35" cy="60" r="3" fill="#D4A24C" />
              </g>

              {/* NODE 3: Credit Card (Bottom Left) */}
              <g transform="translate(108, 140)">
                <rect x="0" y="0" width="72" height="46" rx="6" fill="#DDB169" stroke="#8C6338" strokeWidth="1.5" />
                {/* Magnetic Strip */}
                <rect x="0" y="7" width="72" height="7" fill="#8C6338" />
                {/* Chip circle / emblem */}
                <circle cx="54" cy="29" r="6" fill="#FAF6EE" stroke="#8C6338" strokeWidth="1.2" />
                {/* Card numbers dots */}
                <circle cx="12" cy="30" r="1.5" fill="#8C6338" />
                <circle cx="18" cy="30" r="1.5" fill="#8C6338" />
                <circle cx="24" cy="30" r="1.5" fill="#8C6338" />
                <circle cx="30" cy="30" r="1.5" fill="#8C6338" />
              </g>

              {/* NODE 4: Smartphone (Right) */}
              <g transform="translate(230, 120)">
                <rect x="0" y="0" width="46" height="74" rx="8" fill="#FFFDF9" stroke="#8C6338" strokeWidth="1.5" />
                {/* Phone Screen */}
                <rect x="5" y="8" width="36" height="52" rx="4" fill="#FBF3E2" />
                {/* Mini App UI inside screen */}
                <rect x="9" y="13" width="18" height="3" rx="1" fill="#B4822E" />
                <rect x="9" y="20" width="28" height="14" rx="2" fill="#D4A24C" />
                <rect x="9" y="38" width="28" height="4" rx="1" fill="#C9AB85" />
                <rect x="9" y="46" width="20" height="4" rx="1" fill="#C9AB85" />
                {/* Speaker notch */}
                <line x1="18" y1="4" x2="28" y2="4" stroke="#8C6338" strokeWidth="1.2" strokeLinecap="round" />
                {/* Home button */}
                <circle cx="23" cy="66" r="3" fill="#D4A24C" stroke="#8C6338" strokeWidth="1" />
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: Centered Floating Auth Card */}
      <div className="w-full md:w-1/2 lg:w-[52%] xl:w-[54%] flex-1 flex items-center justify-center p-4 sm:p-6 md:p-6 lg:p-10 xl:p-12">
        <div 
          className="w-full max-w-[420px] bg-white rounded-2xl p-5 sm:p-7 md:p-8 shadow-lg border border-[#E5E0D5] my-auto"
          style={{
            boxShadow: '0 12px 36px -8px rgba(18, 21, 28, 0.08), 0 2px 6px rgba(18, 21, 28, 0.03)'
          }}
          id="login-card"
        >
          {/* Card Top Row: Logo & Version Badge */}
          <div className="flex items-center justify-between mb-4 sm:mb-5">
            <div className="flex items-center gap-2">
              <div 
                className="w-6 h-6 rounded-md flex items-center justify-center relative overflow-hidden"
                style={{
                  background: 'linear-gradient(135deg, #E2AA45 0%, #B87B22 100%)'
                }}
              >
                <div className="w-4 h-4 rounded border border-[#54360B]/40 flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-[#3B2507]"></div>
                </div>
              </div>
              <span className="font-bold text-base tracking-tight text-[#8B5E1E]">
                SpendLens
              </span>
            </div>

            <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#FBF6EC] text-[#B4822E] border border-[#EEDBBA]">
              v2.0
            </span>
          </div>

          {/* Card Heading */}
          <h2 
            className="serif text-xl sm:text-2xl font-bold text-[#181B22] mb-1"
            style={{ fontFamily: "'Newsreader', serif" }}
          >
            {isSignUp ? 'Create an account' : 'Welcome back'}
          </h2>
          <p className="text-xs text-[#6B7180] mb-5 sm:mb-6">
            Personal expense tracking & financial intelligence
          </p>

          {/* Prominent Instant Demo Login Button */}
          <div className="mb-4 sm:mb-5">
            <button
              type="button"
              id="btn-demo-login"
              className="w-full min-h-[44px] flex items-center justify-center gap-2 py-2.5 sm:py-3 px-4 rounded-lg font-semibold text-xs sm:text-sm transition-all text-[#181B22] cursor-pointer hover:opacity-95 active:scale-[0.99]"
              style={{
                background: 'linear-gradient(180deg, #DFB05B 0%, #CF993C 100%)',
                boxShadow: '0 2px 10px rgba(212, 162, 76, 0.35)',
                border: '1px solid #BF892C'
              }}
              onClick={handleDemoLogin}
              disabled={isLoading}
            >
              <Sparkles className="w-4 h-4 text-[#422907]" />
              <span>Instant Demo Login (1-Click Explore)</span>
            </button>
            <p className="text-center text-[10.5px] sm:text-[11px] text-[#787F8F] mt-1.5">
              Pre-loaded with sample expenses, budgets, accounts & reports
            </p>
          </div>

          {/* Auth Error Notification */}
          {error && (
            <div 
              id="auth-error-alert"
              className="mb-4 sm:mb-5 p-3 rounded-lg text-xs bg-red-50 border border-red-200 text-red-800"
            >
              <div className="flex items-start gap-2">
                {error.isUnauthorizedDomain ? (
                  <ShieldAlert className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                )}
                <div className="flex-1">
                  <div className="font-semibold text-red-900 mb-0.5">
                    {error.isUnauthorizedDomain ? 'Firebase Domain Not Authorized' : 'Authentication Notice'}
                  </div>
                  <div className="text-red-700 leading-relaxed mb-2">
                    {error.message}
                  </div>

                  {error.isUnauthorizedDomain && (
                    <div className="mt-2 pt-2 border-t border-red-200">
                      <div className="text-[11px] text-red-700 mb-1.5">
                        To enable Google popup, add this domain to <strong>Firebase Console → Auth → Authorized domains</strong>:
                      </div>
                      <div className="flex items-center gap-1.5 bg-white p-1.5 rounded border border-red-200 mb-2">
                        <code className="text-[10px] flex-1 overflow-hidden text-ellipsis text-gray-700">
                          {currentHostname}
                        </code>
                        <button 
                          type="button" 
                          onClick={copyDomain}
                          className="px-2 py-0.5 text-[10px] rounded border border-gray-300 hover:bg-gray-50 flex items-center gap-1 cursor-pointer min-h-[32px]"
                        >
                          {copiedDomain ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3 text-gray-600" />}
                          <span>{copiedDomain ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={handleDemoLogin}
                        className="w-full min-h-[38px] py-1.5 px-2 bg-[#D4A24C] hover:bg-[#C29038] text-[#181B22] font-semibold text-xs rounded transition flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        Explore in 1-Click Demo Mode
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Section Divider */}
          <div className="flex items-center my-3 sm:my-4 text-[#8B92A3] text-[10.5px]">
            <div className="flex-1 h-[1px] bg-[#E5E0D5]"></div>
            <span className="px-3 uppercase tracking-wider font-medium">or sign in with credentials</span>
            <div className="flex-1 h-[1px] bg-[#E5E0D5]"></div>
          </div>

          {/* Continue with Google */}
          <button 
            type="button" 
            id="btn-google-login"
            className="w-full min-h-[44px] h-11 sm:h-10 mb-3 sm:mb-4 bg-white hover:bg-[#FAF8F5] border border-[#D5CFBF] rounded-lg text-sm font-medium text-[#181B22] flex items-center justify-center gap-2 transition cursor-pointer active:scale-[0.99]"
            onClick={handleGoogleLogin}
            disabled={isLoading}
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
            </svg>
            <span>Continue with Google</span>
          </button>

          {/* Email / Password Form */}
          <form onSubmit={handleEmailAuth} id="email-auth-form" className="space-y-3 sm:space-y-3.5">
            <div>
              <label className="block text-[10.5px] font-semibold uppercase tracking-wider text-[#6B7180] mb-1">
                Email address
              </label>
              <input 
                type="email" 
                required 
                value={email} 
                onChange={e => setEmail(e.target.value)} 
                placeholder="you@example.com"
                className="w-full min-h-[44px] h-11 sm:h-10 px-3 rounded-lg border border-[#D5CFBF] bg-white text-base sm:text-sm text-[#181B22] placeholder-[#A0A6B5] focus:outline-none focus:border-[#B4822E] focus:ring-1 focus:ring-[#B4822E] transition"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-[10.5px] font-semibold uppercase tracking-wider text-[#6B7180]">
                  Password
                </label>
                <button 
                  type="button" 
                  onClick={fillDemoCredentials}
                  className="text-[11px] font-semibold text-[#B4822E] hover:underline cursor-pointer bg-transparent border-0 p-0"
                >
                  Auto-fill demo credentials
                </button>
              </div>
              <input 
                type="password" 
                required 
                value={password} 
                onChange={e => setPassword(e.target.value)} 
                placeholder="••••••••" 
                className="w-full min-h-[44px] h-11 sm:h-10 px-3 rounded-lg border border-[#D5CFBF] bg-white text-base sm:text-sm text-[#181B22] placeholder-[#A0A6B5] focus:outline-none focus:border-[#B4822E] focus:ring-1 focus:ring-[#B4822E] transition"
              />
            </div>

            <button 
              type="submit" 
              id="btn-submit-auth"
              className="w-full min-h-[44px] h-11 sm:h-10 mt-1 bg-white hover:bg-[#FAF8F5] border border-[#D5CFBF] rounded-lg text-sm font-semibold text-[#181B22] transition cursor-pointer active:scale-[0.99] disabled:opacity-60"
              disabled={isLoading}
            >
              {isLoading ? 'Processing...' : isSignUp ? 'Sign Up with Email' : 'Log in with Email'}
            </button>
          </form>

          {/* Toggle between Sign Up and Log In */}
          <div 
            className="text-center text-xs text-[#6B7180] mt-4 sm:mt-5 py-2 cursor-pointer select-none"
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError(null);
            }}
          >
            {isSignUp ? (
              <span>Already have an account? <span className="text-[#B4822E] font-semibold hover:underline">Log in</span></span>
            ) : (
              <span>New here? <span className="text-[#B4822E] font-semibold hover:underline">Create an account</span></span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
