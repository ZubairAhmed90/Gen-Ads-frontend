import { FormEvent, ReactNode, useMemo, useState } from "react";
import { ArrowRight, Eye, EyeOff, Lock, Mail, Sparkles, User } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

type AuthMode = "login" | "register";

const MOCK_LOGIN = { email: "demo@luxe.app", password: "Luxe@2025" };
const MOCK_SIGNUP = {
  name: "Alex Morgan",
  businessName: "Luxe App",
  email: "alex.morgan@luxe.app",
  password: "Premium#123",
  confirm: "Premium#123"
};

function passwordScore(password: string): { label: string; width: number; color: string } {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  const pct = Math.min(100, (score / 5) * 100);
  if (score <= 1) return { label: "Weak", width: pct, color: "bg-red-500" };
  if (score <= 3) return { label: "Fair", width: pct, color: "bg-amber-500" };
  return { label: "Strong", width: pct, color: "bg-emerald-500" };
}

function GoogleIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.7-6.1 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.3-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 16 19 13 24 13c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2c-2 1.5-4.5 2.4-7.2 2.4-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.2-4.1 5.6l6.2 5.2c-.4.4 6.6-4.8 6.6-14.8 0-1.3-.1-2.3-.4-3.5z" />
    </svg>
  );
}

function InputField({
  icon,
  name,
  placeholder,
  value,
  onChange,
  type = "text",
  showToggle = false
}: {
  icon: ReactNode;
  name: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  showToggle?: boolean;
}) {
  const [show, setShow] = useState(false);
  const inputType = showToggle ? (show ? "text" : "password") : type;

  return (
    <div className="auth-input-wrap">
      <span className="auth-input-icon">{icon}</span>
      <input
        name={name}
        type={inputType}
        required
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="auth-input"
        placeholder={placeholder}
      />
      {showToggle ? (
        <button
          type="button"
          className="auth-input-toggle"
          onClick={() => setShow((prev) => !prev)}
          aria-label={show ? "Hide password" : "Show password"}
        >
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      ) : null}
    </div>
  );
}

export function Login({ initialMode = "login" }: { initialMode?: AuthMode }) {
  const { login, register, error, clearError } = useAuth();
  const [mode, setMode] = useState<AuthMode>(initialMode);

  const [loginEmail, setLoginEmail] = useState(MOCK_LOGIN.email);
  const [loginPassword, setLoginPassword] = useState(MOCK_LOGIN.password);

  const [name, setName] = useState(MOCK_SIGNUP.name);
  const [businessName, setBusinessName] = useState(MOCK_SIGNUP.businessName);
  const [registerEmail, setRegisterEmail] = useState(MOCK_SIGNUP.email);
  const [registerPassword, setRegisterPassword] = useState(MOCK_SIGNUP.password);
  const [confirm, setConfirm] = useState(MOCK_SIGNUP.confirm);

  const [submitting, setSubmitting] = useState(false);
  const mismatch = confirm.length > 0 && registerPassword !== confirm;
  const strength = useMemo(() => passwordScore(registerPassword), [registerPassword]);

  const isRegister = mode === "register";

  const handleSwitch = (nextMode: AuthMode) => {
    clearError();
    setMode(nextMode);
  };

  const onSubmitLogin = async (event: FormEvent) => {
    event.preventDefault();
    clearError();
    setSubmitting(true);
    try {
      await login(loginEmail, loginPassword);
    } finally {
      setSubmitting(false);
    }
  };

  const onSubmitRegister = async (event: FormEvent) => {
    event.preventDefault();
    clearError();
    if (mismatch || registerPassword.length < 8) return;
    setSubmitting(true);
    try {
      await register({ name, businessName, email: registerEmail, password: registerPassword });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-orb auth-orb-left" />
      <div className="auth-orb auth-orb-right" />

      <div className="auth-shell">
        <div className="auth-mobile">
          {isRegister ? (
            <AuthRegisterForm
              name={name}
              businessName={businessName}
              email={registerEmail}
              password={registerPassword}
              confirm={confirm}
              mismatch={mismatch}
              strength={strength}
              submitting={submitting}
              error={error}
              onSubmit={onSubmitRegister}
              onSetName={setName}
              onSetBusinessName={setBusinessName}
              onSetEmail={setRegisterEmail}
              onSetPassword={setRegisterPassword}
              onSetConfirm={setConfirm}
              onSwitch={() => handleSwitch("login")}
            />
          ) : (
            <AuthLoginForm
              email={loginEmail}
              password={loginPassword}
              submitting={submitting}
              error={error}
              onSubmit={onSubmitLogin}
              onSetEmail={setLoginEmail}
              onSetPassword={setLoginPassword}
              onSwitch={() => handleSwitch("register")}
            />
          )}
        </div>

        <div className="auth-desktop">
          <div className={`auth-panel auth-panel-form auth-panel-left ${isRegister ? "is-active" : "is-hidden"}`}>
            <AuthRegisterForm
              name={name}
              businessName={businessName}
              email={registerEmail}
              password={registerPassword}
              confirm={confirm}
              mismatch={mismatch}
              strength={strength}
              submitting={submitting}
              error={error}
              onSubmit={onSubmitRegister}
              onSetName={setName}
              onSetBusinessName={setBusinessName}
              onSetEmail={setRegisterEmail}
              onSetPassword={setRegisterPassword}
              onSetConfirm={setConfirm}
              onSwitch={() => handleSwitch("login")}
            />
          </div>

          <div className={`auth-panel auth-panel-form auth-panel-right ${isRegister ? "is-hidden" : "is-active"}`}>
            <AuthLoginForm
              email={loginEmail}
              password={loginPassword}
              submitting={submitting}
              error={error}
              onSubmit={onSubmitLogin}
              onSetEmail={setLoginEmail}
              onSetPassword={setLoginPassword}
              onSwitch={() => handleSwitch("register")}
            />
          </div>

          <div className={`auth-overlay ${isRegister ? "overlay-right" : "overlay-left"}`}>
            <div className="auth-overlay-glow auth-overlay-glow-a" />
            <div className="auth-overlay-glow auth-overlay-glow-b" />
            <div className="auth-overlay-content">
              {isRegister ? (
                <OverlayCard
                  title="Welcome Back!"
                  subtitle="To keep connected with us, please login with your personal info."
                  buttonText="Sign In"
                  onClick={() => handleSwitch("login")}
                />
              ) : (
                <OverlayCard
                  title="Hello, Friend!"
                  subtitle="Enter your personal details and start your journey with us today."
                  buttonText="Create Account"
                  onClick={() => handleSwitch("register")}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AuthLoginForm({
  email,
  password,
  submitting,
  error,
  onSubmit,
  onSetEmail,
  onSetPassword,
  onSwitch
}: {
  email: string;
  password: string;
  submitting: boolean;
  error?: string | null;
  onSubmit: (event: FormEvent) => void;
  onSetEmail: (value: string) => void;
  onSetPassword: (value: string) => void;
  onSwitch: () => void;
}) {
  return (
    <form onSubmit={onSubmit} className="auth-form">
      <div className="auth-heading">
        <h2>Welcome back</h2>
        <p>Sign in to continue your journey</p>
      </div>

      <button type="button" className="auth-google-btn">
        <GoogleIcon />
        <span>Continue with Google</span>
      </button>
      <Divider />

      <InputField icon={<Mail size={18} />} name="email" type="email" placeholder="Email address" value={email} onChange={onSetEmail} />
      <InputField icon={<Lock size={18} />} name="password" type="password" placeholder="Password" value={password} onChange={onSetPassword} showToggle />

      {error ? <p className="auth-error">{error}</p> : null}

      <div className="auth-form-row">
        <Link to="/forgot-password" className="auth-link">
          Forgot password?
        </Link>
      </div>

      <button type="submit" className="auth-submit-btn" disabled={submitting}>
        {submitting ? "Signing in..." : "Sign In"}
        <ArrowRight size={18} />
      </button>

      <p className="auth-mobile-switch">
        New here?{" "}
        <button type="button" onClick={onSwitch}>
          Create an account
        </button>
      </p>
    </form>
  );
}

function AuthRegisterForm({
  name,
  businessName,
  email,
  password,
  confirm,
  mismatch,
  strength,
  submitting,
  error,
  onSubmit,
  onSetName,
  onSetBusinessName,
  onSetEmail,
  onSetPassword,
  onSetConfirm,
  onSwitch
}: {
  name: string;
  businessName: string;
  email: string;
  password: string;
  confirm: string;
  mismatch: boolean;
  strength: { label: string; width: number; color: string };
  submitting: boolean;
  error?: string | null;
  onSubmit: (event: FormEvent) => void;
  onSetName: (value: string) => void;
  onSetBusinessName: (value: string) => void;
  onSetEmail: (value: string) => void;
  onSetPassword: (value: string) => void;
  onSetConfirm: (value: string) => void;
  onSwitch: () => void;
}) {
  return (
    <form onSubmit={onSubmit} className="auth-form">
      <div className="auth-heading">
        <h2>Create account</h2>
        <p>Begin your premium experience</p>
      </div>

      <button type="button" className="auth-google-btn">
        <GoogleIcon />
        <span>Sign up with Google</span>
      </button>
      <Divider />

      <InputField icon={<User size={18} />} name="name" placeholder="Full name" value={name} onChange={onSetName} />
      <InputField icon={<User size={18} />} name="businessName" placeholder="Business name" value={businessName} onChange={onSetBusinessName} />
      <InputField icon={<Mail size={18} />} name="email" type="email" placeholder="Email address" value={email} onChange={onSetEmail} />
      <InputField icon={<Lock size={18} />} name="password" type="password" placeholder="Password" value={password} onChange={onSetPassword} showToggle />
      <InputField icon={<Lock size={18} />} name="confirm" type="password" placeholder="Confirm password" value={confirm} onChange={onSetConfirm} showToggle />

      {password.length > 0 ? (
        <div>
          <div className="mb-1 flex justify-between text-xs text-slate-500">
            <span>Strength</span>
            <span>{strength.label}</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-slate-200">
            <div className={`h-full transition-all ${strength.color}`} style={{ width: `${strength.width}%` }} />
          </div>
        </div>
      ) : null}
      {mismatch ? <p className="auth-error">Passwords do not match</p> : null}
      {error ? <p className="auth-error">{error}</p> : null}

      <button type="submit" className="auth-submit-btn" disabled={submitting || mismatch || password.length < 8}>
        {submitting ? "Creating account..." : "Create Account"}
        <ArrowRight size={18} />
      </button>

      <p className="auth-mobile-switch">
        Already have an account?{" "}
        <button type="button" onClick={onSwitch}>
          Sign in
        </button>
      </p>
    </form>
  );
}

function OverlayCard({
  title,
  subtitle,
  buttonText,
  onClick
}: {
  title: string;
  subtitle: string;
  buttonText: string;
  onClick: () => void;
}) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center px-10 text-center text-white">
      <Sparkles className="mb-5 opacity-95" size={34} />
      <h3 className="mb-2 text-5xl font-extrabold tracking-tight">{title}</h3>
      <p className="mb-8 max-w-xs text-sm text-white/90">{subtitle}</p>
      <button type="button" onClick={onClick} className="auth-overlay-btn">
        {buttonText}
      </button>
    </div>
  );
}

function Divider() {
  return (
    <div className="flex items-center gap-3">
      <div className="h-px flex-1 bg-slate-200" />
      <span className="text-xs uppercase tracking-wider text-slate-400">or</span>
      <div className="h-px flex-1 bg-slate-200" />
    </div>
  );
}
