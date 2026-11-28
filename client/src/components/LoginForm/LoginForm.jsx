import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useApolloClient, useMutation } from "@apollo/client";
import {
  Check,
  Eye,
  EyeOff,
  KeyRound,
  LogIn,
  LockKeyhole,
  Mail,
  UserRound,
} from "lucide-react";
import GoogleSignInButton from "../GoogleSignInButton/GoogleSignInButton";
import {
  CREATE_USER,
  FORGOT_PASSWORD,
  LOGIN_USER,
  LOGIN_WITH_CODE,
  RESET_PASSWORD,
  SEND_AUTH_CODE,
  VERIFY_AUTH_CODE,
  VERIFY_RESET_CODE,
} from "../../utils/mutations";
import { CHECK_EMAIL_EXISTS } from "../../utils/queries";
import Auth from "../../utils/auth";
import "./LoginForm.css";

const CODE_LENGTH = 6;
const MIN_PASSWORD = 8;

const INITIAL_FORM = {
  email: "",
  password: "",
  firstName: "",
  lastName: "",
  code: "",
  newPassword: "",
  confirmPassword: "",
};

/** Copy and progress position (step / total) for every screen of the flow. */
const MODES = {
  EMAIL: {
    step: 1,
    total: 2,
    title: "Sign in or sign up",
    description: "Enter your email. We’ll find your account or create a new one.",
  },
  PASSWORD: {
    step: 2,
    total: 2,
    title: "Welcome back",
    description: "Enter your password to continue.",
  },
  LOGIN_CODE: {
    step: 2,
    total: 2,
    title: "Check your inbox",
    description: "We sent a 6-digit code to your email.",
  },
  SIGNUP_PASSWORD: {
    step: 2,
    total: 4,
    title: "Create your password",
    description: "You’ll use it to sign in next time.",
  },
  SIGNUP_CODE: {
    step: 3,
    total: 4,
    title: "Confirm your email",
    description: "We sent a 6-digit code to your email.",
  },
  SIGNUP_NAME: {
    step: 4,
    total: 4,
    title: "Almost there",
    description: "Tell us what to call you.",
  },
  FORGOT_CODE: {
    step: 3,
    total: 4,
    title: "Check your inbox",
    description: "We sent a 6-digit reset code to your email.",
  },
  FORGOT_RESET: {
    step: 4,
    total: 4,
    title: "Set a new password",
    description: `Use at least ${MIN_PASSWORD} characters.`,
  },
};

const CODE_MODES = ["LOGIN_CODE", "SIGNUP_CODE", "FORGOT_CODE"];

function PasswordField({
  label,
  name,
  value,
  onChange,
  visible,
  onToggle,
  autoFocus = false,
  autoComplete = "current-password",
  action = null,
}) {
  return (
    <div className="auth-field">
      <div className="auth-label-row">
        <label htmlFor={`auth-${name}`}>{label}</label>
        {action}
      </div>
      <div className="auth-input">
        <LockKeyhole size={18} aria-hidden="true" />
        <input
          id={`auth-${name}`}
          type={visible ? "text" : "password"}
          name={name}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          autoFocus={autoFocus}
          minLength={MIN_PASSWORD}
          required
        />
        <button
          type="button"
          className="auth-icon-button"
          onClick={onToggle}
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          aria-pressed={visible}
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );
}

/**
 * One real input (so autofill, paste and one-time-code SMS/email suggestions
 * keep working) rendered as six individual cells.
 */
function CodeField({ value, onChange }) {
  const [focused, setFocused] = useState(false);
  const activeIndex = Math.min(value.length, CODE_LENGTH - 1);

  return (
    <div className="auth-field">
      <label htmlFor="auth-code">Verification code</label>
      <div className="auth-code" data-focused={focused}>
        <input
          id="auth-code"
          className="auth-code-input"
          type="text"
          name="code"
          value={value}
          onChange={onChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          inputMode="numeric"
          pattern="\d{6}"
          autoComplete="one-time-code"
          maxLength={CODE_LENGTH}
          autoFocus
          required
        />
        {Array.from({ length: CODE_LENGTH }, (_, i) => (
          <span
            key={i}
            className="auth-code-cell"
            data-filled={Boolean(value[i])}
            data-active={focused && i === activeIndex}
            aria-hidden="true"
          >
            {value[i] || ""}
          </span>
        ))}
      </div>
    </div>
  );
}

function PrimaryButton({ children, busy, icon = LogIn }) {
  const Icon = icon;
  return (
    <button type="submit" className="auth-button auth-button-primary" disabled={busy}>
      <span>{busy ? "Please wait…" : children}</span>
      {!busy ? <Icon size={18} aria-hidden="true" /> : null}
    </button>
  );
}

export default function LoginForm() {
  const client = useApolloClient();
  const toastTimer = useRef(null);
  const [mode, setMode] = useState("EMAIL");
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [authJwt, setAuthJwt] = useState("");
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [login] = useMutation(LOGIN_USER);
  const [createUser] = useMutation(CREATE_USER);
  const [forgotPassword] = useMutation(FORGOT_PASSWORD);
  const [verifyResetCode] = useMutation(VERIFY_RESET_CODE);
  const [resetPassword] = useMutation(RESET_PASSWORD);
  const [sendAuthCode] = useMutation(SEND_AUTH_CODE);
  const [verifyAuthCode] = useMutation(VERIFY_AUTH_CODE);
  const [loginWithCode] = useMutation(LOGIN_WITH_CODE);

  const { step, total, title, description } = MODES[mode];

  useEffect(() => {
    setShowPassword(false);
    setShowConfirmPassword(false);
  }, [mode]);

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  const openToast = (message) => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    setToast(message);
    toastTimer.current = window.setTimeout(() => setToast(""), 3500);
  };

  const updateField = (event) => {
    const { name } = event.target;
    const value = name === "code"
      ? event.target.value.replace(/\D/g, "").slice(0, CODE_LENGTH)
      : event.target.value;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const run = async (action) => {
    if (busy) return;
    setBusy(true);
    try {
      await action();
    } finally {
      setBusy(false);
    }
  };

  const normalizedEmail = () => formData.email.toLowerCase();

  /* ───────── Handlers ───────── */

  const handleGoogleResponse = async ({ idToken }) => {
    try {
      const response = await fetch("/auth/google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken, action: "login" }),
      });
      const data = await response.json();
      if (data.token) Auth.login(data.token);
      else openToast(data.error || "Google sign-in failed. Please try again.");
    } catch {
      openToast("Google sign-in is temporarily unavailable.");
    }
  };

  const handleEmailSubmit = (event) => {
    event.preventDefault();
    run(async () => {
      try {
        const email = formData.email.trim().toLowerCase();
        const { data } = await client.query({
          query: CHECK_EMAIL_EXISTS,
          variables: { email },
          fetchPolicy: "network-only",
        });
        setFormData((current) => ({ ...current, email }));
        setMode(data.checkEmailExists ? "PASSWORD" : "SIGNUP_PASSWORD");
      } catch {
        openToast("Connection problem. Check your network and try again.");
      }
    });
  };

  const handleLoginSubmit = (event) => {
    event.preventDefault();
    run(async () => {
      try {
        const { data } = await login({
          variables: { email: normalizedEmail(), password: formData.password },
        });
        if (data?.login?.token) Auth.login(data.login.token);
      } catch (error) {
        openToast(
          error.message.includes("blocked")
            ? error.message
            : "Wrong email or password. Please try again.",
        );
      }
    });
  };

  const sendCodeAndGo = (nextMode) => {
    run(async () => {
      try {
        const { data } = await sendAuthCode({
          variables: { email: normalizedEmail() },
        });
        setAuthJwt(data.sendAuthCode);
        setFormData((current) => ({ ...current, code: "" }));
        setMode(nextMode);
        openToast("Verification code sent to your email.");
      } catch (error) {
        openToast(error.message || "We couldn’t send the code. Please try again.");
      }
    });
  };

  const handleSendLoginCode = () => sendCodeAndGo("LOGIN_CODE");

  const handleLoginCodeSubmit = (event) => {
    event.preventDefault();
    run(async () => {
      try {
        const { data } = await loginWithCode({
          variables: { email: normalizedEmail(), code: formData.code, authJwt },
        });
        if (data?.loginWithCode?.token) Auth.login(data.loginWithCode.token);
      } catch (error) {
        openToast(
          error.message.includes("blocked")
            ? error.message
            : "That code is invalid or has expired.",
        );
      }
    });
  };

  const handleSignupPasswordSubmit = (event) => {
    event.preventDefault();
    if (formData.password.length < MIN_PASSWORD) {
      openToast(`Password must be at least ${MIN_PASSWORD} characters long.`);
      return;
    }
    sendCodeAndGo("SIGNUP_CODE");
  };

  const handleSignupCodeSubmit = (event) => {
    event.preventDefault();
    run(async () => {
      try {
        const { data } = await verifyAuthCode({
          variables: { email: normalizedEmail(), code: formData.code, authJwt },
        });
        if (data?.verifyAuthCode) setMode("SIGNUP_NAME");
      } catch {
        openToast("That code is invalid or has expired.");
      }
    });
  };

  const handleSignupNameSubmit = (event) => {
    event.preventDefault();
    run(async () => {
      try {
        const { data } = await createUser({
          variables: {
            firstName: formData.firstName.trim(),
            lastName: formData.lastName.trim(),
            email: normalizedEmail(),
            password: formData.password,
          },
        });
        if (data?.createUser?.token) Auth.login(data.createUser.token);
      } catch (error) {
        openToast(error.message || "We couldn’t create your account. Please try again.");
      }
    });
  };

  const handleForgotClick = () => {
    run(async () => {
      try {
        await forgotPassword({ variables: { email: normalizedEmail() } });
        setFormData((current) => ({ ...current, code: "" }));
        setMode("FORGOT_CODE");
        openToast("Reset code sent to your email.");
      } catch (error) {
        openToast(error.message || "We couldn’t send the reset code.");
      }
    });
  };

  const handleForgotCodeSubmit = (event) => {
    event.preventDefault();
    run(async () => {
      try {
        await verifyResetCode({
          variables: { email: normalizedEmail(), code: formData.code },
        });
        setMode("FORGOT_RESET");
      } catch {
        openToast("That code is invalid or has expired.");
      }
    });
  };

  const handleForgotResetSubmit = (event) => {
    event.preventDefault();
    if (formData.newPassword !== formData.confirmPassword) {
      openToast("Passwords don’t match.");
      return;
    }
    if (formData.newPassword.length < MIN_PASSWORD) {
      openToast(`Password must be at least ${MIN_PASSWORD} characters long.`);
      return;
    }
    run(async () => {
      try {
        await resetPassword({
          variables: {
            email: normalizedEmail(),
            code: formData.code,
            newPassword: formData.newPassword,
          },
        });
        setFormData((current) => ({
          ...current,
          password: "",
          code: "",
          newPassword: "",
          confirmPassword: "",
        }));
        setMode("PASSWORD");
        openToast("Password updated. You can sign in now.");
      } catch (error) {
        openToast(error.message || "We couldn’t update your password.");
      }
    });
  };

  /* ───────── Screens ───────── */

  const renderCodeForm = () => {
    const submit = {
      SIGNUP_CODE: handleSignupCodeSubmit,
      LOGIN_CODE: handleLoginCodeSubmit,
      FORGOT_CODE: handleForgotCodeSubmit,
    }[mode];

    return (
      <form className="auth-form" onSubmit={submit}>
        <CodeField value={formData.code} onChange={updateField} />
        <PrimaryButton busy={busy} icon={Check}>Verify code</PrimaryButton>
      </form>
    );
  };

  const renderForm = () => {
    if (mode === "EMAIL") {
      return (
        <>
          <form className="auth-form" onSubmit={handleEmailSubmit}>
            <div className="auth-field">
              <label htmlFor="auth-email">Email address</label>
              <div className="auth-input">
                <Mail size={18} aria-hidden="true" />
                <input
                  id="auth-email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={updateField}
                  autoComplete="email"
                  placeholder="you@example.com"
                  autoFocus
                  required
                />
              </div>
            </div>
            <PrimaryButton busy={busy}>Continue</PrimaryButton>
          </form>

          <div className="auth-divider" role="separator"><span>or</span></div>
          <div className="auth-google">
            <GoogleSignInButton
              onCredential={handleGoogleResponse}
              onError={openToast}
            />
          </div>
        </>
      );
    }

    if (mode === "PASSWORD") {
      return (
        <form className="auth-form" onSubmit={handleLoginSubmit}>
          <PasswordField
            label="Password"
            name="password"
            value={formData.password}
            onChange={updateField}
            visible={showPassword}
            onToggle={() => setShowPassword((value) => !value)}
            autoFocus
            action={
              <button
                type="button"
                className="auth-link"
                onClick={handleForgotClick}
                disabled={busy}
              >
                Forgot password?
              </button>
            }
          />
          <PrimaryButton busy={busy}>Sign in</PrimaryButton>
          <button
            type="button"
            className="auth-button auth-button-secondary"
            onClick={handleSendLoginCode}
            disabled={busy}
          >
            <KeyRound size={17} aria-hidden="true" />
            <span>Email me a code instead</span>
          </button>
        </form>
      );
    }

    if (mode === "SIGNUP_PASSWORD") {
      const longEnough = formData.password.length >= MIN_PASSWORD;
      return (
        <form className="auth-form" onSubmit={handleSignupPasswordSubmit}>
          <PasswordField
            label="Password"
            name="password"
            value={formData.password}
            onChange={updateField}
            visible={showPassword}
            onToggle={() => setShowPassword((value) => !value)}
            autoFocus
            autoComplete="new-password"
          />
          <p className="auth-hint" data-met={longEnough}>
            <Check size={14} aria-hidden="true" />
            At least {MIN_PASSWORD} characters
          </p>
          <PrimaryButton busy={busy}>Send me a code</PrimaryButton>
        </form>
      );
    }

    if (CODE_MODES.includes(mode)) return renderCodeForm();

    if (mode === "SIGNUP_NAME") {
      return (
        <form className="auth-form" onSubmit={handleSignupNameSubmit}>
          <div className="auth-name-grid">
            <div className="auth-field">
              <label htmlFor="auth-firstName">First name</label>
              <div className="auth-input">
                <UserRound size={18} aria-hidden="true" />
                <input
                  id="auth-firstName"
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={updateField}
                  autoComplete="given-name"
                  autoFocus
                  required
                />
              </div>
            </div>
            <div className="auth-field">
              <label htmlFor="auth-lastName">Last name</label>
              <div className="auth-input">
                <UserRound size={18} aria-hidden="true" />
                <input
                  id="auth-lastName"
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={updateField}
                  autoComplete="family-name"
                  required
                />
              </div>
            </div>
          </div>
          <PrimaryButton busy={busy} icon={Check}>Create account</PrimaryButton>
        </form>
      );
    }

    return (
      <form className="auth-form" onSubmit={handleForgotResetSubmit}>
        <PasswordField
          label="New password"
          name="newPassword"
          value={formData.newPassword}
          onChange={updateField}
          visible={showPassword}
          onToggle={() => setShowPassword((value) => !value)}
          autoFocus
          autoComplete="new-password"
        />
        <PasswordField
          label="Confirm password"
          name="confirmPassword"
          value={formData.confirmPassword}
          onChange={updateField}
          visible={showConfirmPassword}
          onToggle={() => setShowConfirmPassword((value) => !value)}
          autoComplete="new-password"
        />
        <PrimaryButton busy={busy} icon={Check}>Save password</PrimaryButton>
      </form>
    );
  };

  return (
    <section className="auth-panel" aria-labelledby="auth-title">
      <div className="auth-panel-inner">
        <header className="auth-header">
          <div
            className="auth-progress"
            role="progressbar"
            aria-valuemin={1}
            aria-valuemax={total}
            aria-valuenow={step}
            aria-label={`Step ${step} of ${total}`}
          >
            {Array.from({ length: total }, (_, i) => (
              <span key={i} data-done={i < step} />
            ))}
          </div>

          <h2 id="auth-title">{title}</h2>
          <p>{description}</p>

          {mode !== "EMAIL" ? (
            <button
              type="button"
              className="auth-email"
              onClick={() => setMode("EMAIL")}
              aria-label={`Change email address, currently ${formData.email}`}
            >
              <Mail size={15} aria-hidden="true" />
              <span>{formData.email}</span>
              <small>Change</small>
            </button>
          ) : null}
        </header>

        <div className="auth-body" key={mode}>
          {renderForm()}
        </div>
      </div>

      {toast && typeof document !== "undefined"
        ? createPortal(
            <div className="auth-toast" role="status" aria-live="polite">
              {toast}
            </div>,
            document.body,
          )
        : null}
    </section>
  );
}
