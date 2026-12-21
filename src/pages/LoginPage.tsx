import React, { useEffect, useState } from 'react';
import { Check, Eye, EyeOff, Loader2, Sparkles, User, X } from 'lucide-react';
import { useCrestly } from '../context/CrestlyContext';
import { isSupabaseConfigured } from '../lib/supabase';
import '../styles/verso-login.css';

type AuthMode = 'signin' | 'signup';
type SocialProvider = 'Google' | 'GitHub' | 'LinkedIn';

const PROVIDER_DEFAULTS: Record<SocialProvider, { name: string; email: string; hint: string }> = {
  Google: { name: 'Vaibhav Tevatia', email: 'vaibhav@gmail.com', hint: 'Google Account' },
  GitHub: { name: 'Vaibhav Tevatia', email: 'vaibhavtevatia7946@github.com', hint: '@vaibhavtevatia7946' },
  LinkedIn: { name: 'Vaibhav Tevatia', email: 'vaibhav.tevatia@linkedin.com', hint: 'LinkedIn Profile' },
};

const GoogleIcon: React.FC = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#EA4335"
      d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.6-2.5C16.8 3.4 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12s4.3 9.5 9.5 9.5c5.5 0 9.1-3.8 9.1-9.2 0-.6-.1-1.1-.2-1.6H12z"
    />
    <path
      fill="#34A853"
      d="M3.6 7.4l3.2 2.4C7.7 7.6 9.7 6 12 6c1.9 0 3.1.8 3.9 1.5l2.6-2.5C16.8 3.4 14.6 2.5 12 2.5 8.3 2.5 5.1 4.6 3.6 7.4z"
    />
    <path
      fill="#4A90E2"
      d="M12 21.5c2.5 0 4.7-.8 6.3-2.3l-2.9-2.4c-.8.6-1.9 1-3.4 1-2.8 0-5.1-1.9-5.9-4.4l-3.2 2.5c1.5 3.3 4.9 5.6 9.1 5.6z"
    />
    <path
      fill="#FBBC05"
      d="M6.1 13.4c-.2-.4-.3-.9-.3-1.4s.1-1 .3-1.4L2.9 8.1C2.3 9.3 2 10.6 2 12s.3 2.7.9 3.9l3.2-2.5z"
    />
  </svg>
);

const GitHubIcon: React.FC = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
  </svg>
);

const LinkedInIcon: React.FC = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="#0A66C2" aria-hidden="true">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
  </svg>
);

function passwordStrength(pw: string): number {
  let score = 0;
  if (pw.length >= 6) score += 1;
  if (pw.length >= 10) score += 1;
  if (/[A-Z]/.test(pw) && /[0-9]/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;
  return score;
}

export const LoginPage: React.FC = () => {
  const {
    loginWithDemo,
    loginWithCredentials,
    loginWithProvider,
    startOAuthLogin,
    requestPasswordReset,
  } = useCrestly();

  const [mode, setMode] = useState<AuthMode>('signin');
  const [signinEmail, setSigninEmail] = useState('');
  const [signinPassword, setSigninPassword] = useState('');
  const [keepSignedIn, setKeepSignedIn] = useState(true);
  const [showSigninPw, setShowSigninPw] = useState(false);

  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [showSignupPw, setShowSignupPw] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [nudge, setNudge] = useState(false);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [oauthProvider, setOauthProvider] = useState<SocialProvider | null>(null);
  const [oauthCustomName, setOauthCustomName] = useState('');
  const [oauthCustomEmail, setOauthCustomEmail] = useState('');

  const triggerNudge = (msg: string) => {
    setErrorMsg(msg);
    setNudge(false);
    requestAnimationFrame(() => setNudge(true));
  };

  useEffect(() => {
    if (!oauthProvider) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOauthProvider(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [oauthProvider]);

  const switchMode = (next: AuthMode) => {
    setErrorMsg(null);
    setNudge(false);
    setMode(next);
  };

  const handleSigninSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signinEmail.trim() || signinPassword.trim().length < 4) {
      triggerNudge('Enter your email/username and password (at least 4 characters).');
      return;
    }
    setErrorMsg(null);
    setBusyAction('signin');
    const res = await loginWithCredentials({
      mode: 'signin',
      email: signinEmail,
      password: signinPassword,
    });
    setBusyAction(null);
    if (!res.ok && res.error) {
      triggerNudge(res.error);
    }
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signupName.trim() || !signupEmail.includes('@') || signupPassword.length < 6) {
      triggerNudge('Enter your full name, a valid email, and a 6+ character password.');
      return;
    }
    setErrorMsg(null);
    setBusyAction('signup');
    const res = await loginWithCredentials({
      mode: 'signup',
      name: signupName,
      email: signupEmail,
      password: signupPassword,
    });
    setBusyAction(null);
    if (!res.ok && res.error) {
      triggerNudge(res.error);
    }
  };

  const handleProvider = async (provider: SocialProvider) => {
    setErrorMsg(null);
    if (isSupabaseConfigured) {
      setBusyAction(provider);
      const res = await startOAuthLogin(provider);
      if (!res.ok && res.error) {
        setBusyAction(null);
        triggerNudge(res.error);
      }
      return;
    }
    setOauthCustomName('');
    setOauthCustomEmail('');
    setOauthProvider(provider);
  };

  const handleForgotPassword = async () => {
    const res = await requestPasswordReset(signinEmail);
    if (!res.ok && res.error) {
      triggerNudge(res.error);
    }
  };

  const confirmProviderLogin = (name: string, email: string) => {
    if (!oauthProvider) return;
    const provider = oauthProvider;
    setBusyAction(provider);
    window.setTimeout(() => {
      setBusyAction(null);
      setOauthProvider(null);
      loginWithProvider({ provider, name, email });
    }, 260);
  };

  const handleDemoLogin = () => {
    setErrorMsg(null);
    setBusyAction('demo');
    window.setTimeout(() => {
      setBusyAction(null);
      loginWithDemo();
    }, 240);
  };

  const pwScore = passwordStrength(signupPassword);
  const pwTierClass = pwScore <= 1 ? 'is-weak' : pwScore <= 2 ? 'is-mid' : 'is-strong';

  const SocialButtons = (
    <>
      <div className="verso-divider">or continue with</div>
      <div className="verso-socials">
        <button
          type="button"
          className="verso-social-btn"
          disabled={Boolean(busyAction)}
          onClick={() => handleProvider('Google')}
        >
          {busyAction === 'Google' ? <Loader2 size={15} className="spin" /> : <GoogleIcon />}
          <span>Google</span>
        </button>
        <button
          type="button"
          className="verso-social-btn"
          disabled={Boolean(busyAction)}
          onClick={() => handleProvider('GitHub')}
        >
          {busyAction === 'GitHub' ? <Loader2 size={15} className="spin" /> : <GitHubIcon />}
          <span>GitHub</span>
        </button>
        <button
          type="button"
          className="verso-social-btn"
          disabled={Boolean(busyAction)}
          onClick={() => handleProvider('LinkedIn')}
        >
          {busyAction === 'LinkedIn' ? <Loader2 size={15} className="spin" /> : <LinkedInIcon />}
          <span>LinkedIn</span>
        </button>
      </div>
    </>
  );

  return (
    <div className="verso-room">
      <div className="verso-stage">
        <header className="verso-head">
          <div className="verso-eyebrow">STUDYRA · DAILY PLANNER</div>
          <h1 className="verso-title">
            Focus &amp; Flow <span>Workspace</span>
          </h1>
        </header>

        <section
          className={`verso-auth ${nudge ? 'verso-nudge' : ''}`}
          data-mode={mode}
          aria-label="Studyra authentication"
        >
          <div className="verso-auth__face">
            {/* Sign In Pane */}
            <form
              className={`verso-pane ${mode === 'signin' ? 'is-on' : ''}`}
              aria-hidden={mode !== 'signin'}
              onSubmit={handleSigninSubmit}
              noValidate
            >
              <div className="verso-pane__head verso-pane__anim" style={{ '--stagger': '0ms' } as React.CSSProperties}>
                <h2 className="verso-pane__title">Sign in</h2>
                <div className="verso-pane__bar" />
              </div>

              <div className="verso-field verso-pane__anim" style={{ '--stagger': '52ms' } as React.CSSProperties}>
                <input
                  id="studyra-signin-email"
                  type="text"
                  className="verso-field__input"
                  placeholder=" "
                  value={signinEmail}
                  onChange={(e) => setSigninEmail(e.target.value)}
                  autoComplete="username"
                />
                <label htmlFor="studyra-signin-email" className="verso-field__label">
                  Username or email
                </label>
                <span className="verso-field__line" />
                <span className="verso-field__icon" style={{ pointerEvents: 'none' }}>
                  <User size={16} />
                </span>
              </div>

              <div className="verso-field verso-pane__anim" style={{ '--stagger': '104ms' } as React.CSSProperties}>
                <input
                  id="studyra-signin-pw"
                  type={showSigninPw ? 'text' : 'password'}
                  className="verso-field__input"
                  placeholder=" "
                  value={signinPassword}
                  onChange={(e) => setSigninPassword(e.target.value)}
                  autoComplete="current-password"
                />
                <label htmlFor="studyra-signin-pw" className="verso-field__label">
                  Password
                </label>
                <span className="verso-field__line" />
                <button
                  type="button"
                  className="verso-field__icon"
                  aria-label={showSigninPw ? 'Hide password' : 'Show password'}
                  onClick={() => setShowSigninPw((v) => !v)}
                >
                  {showSigninPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              <div className="verso-row verso-pane__anim" style={{ '--stagger': '156ms' } as React.CSSProperties}>
                <label className="verso-check">
                  <input
                    type="checkbox"
                    checked={keepSignedIn}
                    onChange={(e) => setKeepSignedIn(e.target.checked)}
                  />
                  <span className="verso-check__box">{keepSignedIn && <Check size={12} strokeWidth={3} />}</span>
                  <span>Keep me signed in</span>
                </label>
                <button
                  type="button"
                  className="verso-linkbtn"
                  onClick={handleForgotPassword}
                >
                  Forgot password?
                </button>
              </div>

              {mode === 'signin' && errorMsg && (
                <div className="verso-error" role="alert" aria-live="polite">
                  {errorMsg}
                </div>
              )}

              <div className="verso-pane__anim" style={{ '--stagger': '208ms' } as React.CSSProperties}>
                <button type="submit" className="verso-submit" disabled={Boolean(busyAction)}>
                  {busyAction === 'signin' ? <Loader2 size={16} className="spin" /> : null}
                  <span>Sign in</span>
                </button>

                <button
                  type="button"
                  className="verso-demo-btn"
                  disabled={Boolean(busyAction)}
                  onClick={handleDemoLogin}
                >
                  {busyAction === 'demo' ? <Loader2 size={15} className="spin" /> : <Sparkles size={15} />}
                  <span>Demo login as Vaibhav</span>
                  <span className="verso-demo-badge">Instant</span>
                </button>

                {SocialButtons}
              </div>

              <div className="verso-switch verso-pane__anim" style={{ '--stagger': '260ms' } as React.CSSProperties}>
                New to Studyra?
                <button type="button" className="verso-switchbtn" onClick={() => switchMode('signup')}>
                  Create an account
                </button>
              </div>
            </form>

            {/* Create Account Pane */}
            <form
              className={`verso-pane ${mode === 'signup' ? 'is-on' : ''}`}
              aria-hidden={mode !== 'signup'}
              onSubmit={handleSignupSubmit}
              noValidate
            >
              <div className="verso-pane__head verso-pane__anim" style={{ '--stagger': '0ms' } as React.CSSProperties}>
                <h2 className="verso-pane__title">Create account</h2>
                <div className="verso-pane__bar" />
              </div>

              <div className="verso-field verso-pane__anim" style={{ '--stagger': '52ms' } as React.CSSProperties}>
                <input
                  id="studyra-signup-name"
                  type="text"
                  className="verso-field__input"
                  placeholder=" "
                  value={signupName}
                  onChange={(e) => setSignupName(e.target.value)}
                  autoComplete="name"
                />
                <label htmlFor="studyra-signup-name" className="verso-field__label">
                  Full name
                </label>
                <span className="verso-field__line" />
              </div>

              <div className="verso-field verso-pane__anim" style={{ '--stagger': '104ms' } as React.CSSProperties}>
                <input
                  id="studyra-signup-email"
                  type="email"
                  className="verso-field__input"
                  placeholder=" "
                  value={signupEmail}
                  onChange={(e) => setSignupEmail(e.target.value)}
                  autoComplete="email"
                />
                <label htmlFor="studyra-signup-email" className="verso-field__label">
                  Email address
                </label>
                <span className="verso-field__line" />
              </div>

              <div className="verso-field verso-pane__anim" style={{ '--stagger': '156ms' } as React.CSSProperties}>
                <input
                  id="studyra-signup-pw"
                  type={showSignupPw ? 'text' : 'password'}
                  className="verso-field__input"
                  placeholder=" "
                  value={signupPassword}
                  onChange={(e) => setSignupPassword(e.target.value)}
                  autoComplete="new-password"
                />
                <label htmlFor="studyra-signup-pw" className="verso-field__label">
                  Password
                </label>
                <span className="verso-field__line" />
                <button
                  type="button"
                  className="verso-field__icon"
                  aria-label={showSignupPw ? 'Hide password' : 'Show password'}
                  onClick={() => setShowSignupPw((v) => !v)}
                >
                  {showSignupPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              <div className="verso-meter verso-pane__anim" style={{ '--stagger': '180ms' } as React.CSSProperties}>
                {[1, 2, 3, 4].map((seg) => (
                  <span
                    key={seg}
                    className={`verso-meter__seg ${signupPassword && pwScore >= seg ? pwTierClass : ''}`}
                  />
                ))}
              </div>

              {mode === 'signup' && errorMsg && (
                <div className="verso-error" role="alert" aria-live="polite">
                  {errorMsg}
                </div>
              )}

              <div className="verso-pane__anim" style={{ '--stagger': '208ms' } as React.CSSProperties}>
                <button type="submit" className="verso-submit" disabled={Boolean(busyAction)}>
                  {busyAction === 'signup' ? <Loader2 size={16} className="spin" /> : null}
                  <span>Create account</span>
                </button>

                {SocialButtons}
              </div>

              <div className="verso-switch verso-pane__anim" style={{ '--stagger': '260ms' } as React.CSSProperties}>
                Already have an account?
                <button type="button" className="verso-switchbtn" onClick={() => switchMode('signin')}>
                  Sign in
                </button>
              </div>
            </form>
          </div>

          {/* Diagonal Blade of Night */}
          <div className="verso-band" aria-hidden="true">
            <div className="verso-band__inner">
              <div className="verso-band__frame">
                <div className={`verso-welcome verso-welcome--signin ${mode === 'signin' ? 'is-on' : ''}`}>
                <div className="verso-welcome__eyebrow verso-welcome__anim" style={{ '--stagger': '0ms' } as React.CSSProperties}>
                  STUDYRA
                </div>
                <h2 className="verso-welcome__title verso-welcome__anim" style={{ '--stagger': '60ms' } as React.CSSProperties}>
                  Welcome
                  <br />
                  <em>back.</em>
                </h2>
                <p className="verso-welcome__copy verso-welcome__anim" style={{ '--stagger': '120ms' } as React.CSSProperties}>
                  Your daily goals, focus sessions, habits, and planner blocks are right where you left them.
                </p>
              </div>

              <div className={`verso-welcome verso-welcome--signup ${mode === 'signup' ? 'is-on' : ''}`}>
                <div className="verso-welcome__eyebrow verso-welcome__anim" style={{ '--stagger': '0ms' } as React.CSSProperties}>
                  STUDYRA
                </div>
                <h2 className="verso-welcome__title verso-welcome__anim" style={{ '--stagger': '60ms' } as React.CSSProperties}>
                  Start the
                  <br />
                  <em>first page.</em>
                </h2>
                <p className="verso-welcome__copy verso-welcome__anim" style={{ '--stagger': '120ms' } as React.CSSProperties}>
                  Build calm daily momentum with Pomodoro focus, habit streaks, and reflective journaling.
                </p>
              </div>
              </div>
            </div>
          </div>
        </section>

        <div className="verso-foot">
          Local-first study workspace · Your data stays in this browser
        </div>
      </div>

      {oauthProvider && (
        <div
          className="verso-oauth-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`Continue with ${oauthProvider}`}
          onClick={() => setOauthProvider(null)}
        >
          <div className="verso-oauth-modal" onClick={(e) => e.stopPropagation()}>
            <div className="verso-oauth-head">
              <div className="verso-oauth-brand">
                {oauthProvider === 'Google' && <GoogleIcon />}
                {oauthProvider === 'GitHub' && <GitHubIcon />}
                {oauthProvider === 'LinkedIn' && <LinkedInIcon />}
                <span>Continue with {oauthProvider}</span>
              </div>
              <button
                type="button"
                className="verso-oauth-close"
                aria-label="Close"
                onClick={() => setOauthProvider(null)}
              >
                <X size={15} />
              </button>
            </div>
            <p className="verso-oauth-sub">
              Choose an account to sign in to <strong>Studyra</strong>
            </p>

            <button
              type="button"
              className="verso-oauth-account"
              disabled={Boolean(busyAction)}
              onClick={() =>
                confirmProviderLogin(
                  PROVIDER_DEFAULTS[oauthProvider].name,
                  PROVIDER_DEFAULTS[oauthProvider].email
                )
              }
            >
              <span className="verso-oauth-avatar">VT</span>
              <div className="verso-oauth-meta">
                <div className="verso-oauth-name">{PROVIDER_DEFAULTS[oauthProvider].name}</div>
                <div className="verso-oauth-email">
                  {PROVIDER_DEFAULTS[oauthProvider].email} · {PROVIDER_DEFAULTS[oauthProvider].hint}
                </div>
              </div>
            </button>

            <form
              className="verso-oauth-form"
              onSubmit={(e) => {
                e.preventDefault();
                if (!oauthCustomEmail.trim()) return;
                confirmProviderLogin(
                  oauthCustomName.trim() || oauthCustomEmail.split('@')[0],
                  oauthCustomEmail.trim()
                );
              }}
            >
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--verso-ink-soft)' }}>
                Or use another {oauthProvider} account
              </div>
              <input
                type="text"
                className="verso-oauth-input"
                placeholder="Full name (e.g. Aarav Sharma)"
                value={oauthCustomName}
                onChange={(e) => setOauthCustomName(e.target.value)}
              />
              <input
                type="text"
                className="verso-oauth-input"
                placeholder={`${oauthProvider} email or handle`}
                value={oauthCustomEmail}
                onChange={(e) => setOauthCustomEmail(e.target.value)}
                required
              />
              <button type="submit" className="verso-submit" disabled={Boolean(busyAction)}>
                {busyAction === oauthProvider ? <Loader2 size={15} className="spin" /> : null}
                <span>Continue with {oauthProvider}</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
