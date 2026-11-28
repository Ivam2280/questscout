import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery } from "@apollo/client";
import {
  ArrowLeft,
  Check,
  Eye,
  EyeOff,
  KeyRound,
  LockKeyhole,
  Pencil,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";
import ScrollToTop from "../../components/ScrollToTopWrapper/ScrollToTopWrapper";
import SnackBar from "../../components/SnackBarComponent/SnackBar";
import {
  ADD_PASSWORD,
  CONFIRM_EMAIL_UPDATE,
  FORGOT_PASSWORD,
  REQUEST_EMAIL_UPDATE,
  RESET_PASSWORD,
  UPDATE_NAME,
  UPDATE_PASSWORD,
  VERIFY_RESET_CODE,
} from "../../utils/mutations";
import { ME_QUERY } from "../../utils/queries";
import "./MyAccountPage.css";

const LIMITS = {
  firstName: 50,
  lastName: 50,
  email: 254,
  code: 6,
  password: 128,
};

const EMPTY_PASSWORD_FORM = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
  code: "",
};

function initials(firstName, lastName) {
  const value = `${firstName?.[0] || ""}${lastName?.[0] || ""}`.trim();
  return value.toUpperCase() || "QS";
}

function AccountInput({ id, label, ...props }) {
  return (
    <label className="account-form-field" htmlFor={id}>
      <span>{label}</span>
      <input id={id} {...props} />
    </label>
  );
}

function PasswordInput({ id, label, visible, onToggle, ...props }) {
  return (
    <label className="account-form-field" htmlFor={id}>
      <span>{label}</span>
      <span className="account-password-input">
        <input id={id} type={visible ? "text" : "password"} {...props} />
        <button
          type="button"
          onClick={onToggle}
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
        >
          {visible ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
        </button>
      </span>
    </label>
  );
}

function AccountPageState({ title, message, loading, onRetry }) {
  return (
    <main className="account-page">
      <div className="account-shell account-state" role={loading ? "status" : undefined}>
        {loading ? <span className="account-spinner" aria-hidden="true" /> : <ShieldCheck aria-hidden="true" />}
        <h1>{title}</h1>
        <p>{message}</p>
        {onRetry ? <button type="button" onClick={onRetry}>Try again</button> : null}
      </div>
    </main>
  );
}

function SectionHeading({ icon: Icon, title, description }) {
  return (
    <header className="account-section-heading">
      <span className="account-section-icon" aria-hidden="true"><Icon /></span>
      <div>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
    </header>
  );
}

function DetailRow({ label, value, onEdit, editLabel }) {
  return (
    <div className="account-detail-row">
      <div>
        <span>{label}</span>
        <strong title={value}>{value || "Not provided"}</strong>
      </div>
      <button type="button" className="account-text-button" onClick={onEdit}>
        <Pencil aria-hidden="true" /> {editLabel}
      </button>
    </div>
  );
}

function FormActions({ primaryLabel, busy, disabled, onCancel }) {
  return (
    <div className="account-form-actions">
      <button type="submit" className="account-primary-button" disabled={disabled || busy}>
        <Check aria-hidden="true" /> {busy ? "Saving…" : primaryLabel}
      </button>
      <button type="button" className="account-secondary-button" onClick={onCancel} disabled={busy}>
        <X aria-hidden="true" /> Cancel
      </button>
    </div>
  );
}

function MyAccountPage() {
  const { data, loading, error, refetch } = useQuery(ME_QUERY, { fetchPolicy: "network-only" });
  const [requestEmailUpdate] = useMutation(REQUEST_EMAIL_UPDATE);
  const [confirmEmailUpdate] = useMutation(CONFIRM_EMAIL_UPDATE);
  const [updateName] = useMutation(UPDATE_NAME);
  const [updatePassword] = useMutation(UPDATE_PASSWORD);
  const [addPassword] = useMutation(ADD_PASSWORD);
  const [forgotPassword] = useMutation(FORGOT_PASSWORD);
  const [verifyResetCode] = useMutation(VERIFY_RESET_CODE);
  const [resetPassword] = useMutation(RESET_PASSWORD);

  const [user, setUser] = useState(null);
  const [profileForm, setProfileForm] = useState({ firstName: "", lastName: "", email: "" });
  const [editing, setEditing] = useState(null);
  const [emailStep, setEmailStep] = useState("email");
  const [emailCode, setEmailCode] = useState("");
  const [passwordMode, setPasswordMode] = useState("idle");
  const [passwordForm, setPasswordForm] = useState(EMPTY_PASSWORD_FORM);
  const [passwordVisibility, setPasswordVisibility] = useState({ current: false, next: false, confirm: false });
  const [busy, setBusy] = useState("");
  const [snackbar, setSnackbar] = useState("");
  const snackbarTimerRef = useRef(null);

  useEffect(() => {
    if (!data?.me) return;
    setUser(data.me);
    setProfileForm({
      firstName: data.me.firstName || "",
      lastName: data.me.lastName || "",
      email: data.me.email || "",
    });
  }, [data]);

  useEffect(() => () => {
    if (snackbarTimerRef.current) window.clearTimeout(snackbarTimerRef.current);
  }, []);

  const notify = (message) => {
    setSnackbar(message);
    if (snackbarTimerRef.current) window.clearTimeout(snackbarTimerRef.current);
    snackbarTimerRef.current = window.setTimeout(() => setSnackbar(""), 3200);
  };

  const changeProfileField = (event) => {
    const { name, value } = event.target;
    setProfileForm((current) => ({
      ...current,
      [name]: name === "email" ? value.toLowerCase() : value,
    }));
  };

  const openEditor = (type) => {
    setEditing(type);
    setEmailStep("email");
    setEmailCode("");
    setProfileForm({
      firstName: user.firstName || "",
      lastName: user.lastName || "",
      email: user.email || "",
    });
  };

  const closeEditor = () => {
    setEditing(null);
    setEmailStep("email");
    setEmailCode("");
  };

  const submitName = async (event) => {
    event.preventDefault();
    setBusy("name");
    try {
      const response = await updateName({
        variables: { input: { firstName: profileForm.firstName, lastName: profileForm.lastName } },
      });
      if (response.data?.updateName) {
        setUser((current) => ({ ...current, ...response.data.updateName }));
        closeEditor();
        notify("Your name has been updated.");
      }
    } catch (updateError) {
      notify(updateError.message || "Your name could not be updated.");
    } finally {
      setBusy("");
    }
  };

  const submitEmail = async (event) => {
    event.preventDefault();
    setBusy("email");
    try {
      if (emailStep === "email") {
        await requestEmailUpdate({ variables: { newEmail: profileForm.email } });
        setEmailStep("code");
        notify("A verification code was sent to your new email.");
      } else {
        const response = await confirmEmailUpdate({ variables: { token: emailCode } });
        if (response.data?.confirmEmailUpdate) {
          setUser((current) => ({ ...current, ...response.data.confirmEmailUpdate }));
          closeEditor();
          notify("Your email address has been updated.");
        }
      }
    } catch (updateError) {
      notify(updateError.message || "Your email address could not be updated.");
    } finally {
      setBusy("");
    }
  };

  const changePasswordField = (event) => {
    const { name, value } = event.target;
    setPasswordForm((current) => ({ ...current, [name]: value }));
  };

  const togglePasswordVisibility = (field) => {
    setPasswordVisibility((current) => ({ ...current, [field]: !current[field] }));
  };

  const closePasswordForm = () => {
    setPasswordMode("idle");
    setPasswordForm(EMPTY_PASSWORD_FORM);
    setPasswordVisibility({ current: false, next: false, confirm: false });
  };

  const validatePasswords = () => {
    if (passwordForm.newPassword.length < 8) {
      notify("Password must contain at least 8 characters.");
      return false;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      notify("The passwords do not match.");
      return false;
    }
    return true;
  };

  const submitPassword = async (event) => {
    event.preventDefault();
    if (!validatePasswords()) return;
    setBusy("password");
    try {
      if (passwordMode === "change") {
        await updatePassword({
          variables: {
            currentPassword: passwordForm.currentPassword,
            newPassword: passwordForm.newPassword,
          },
        });
        notify("Your password has been updated.");
      } else if (passwordMode === "add") {
        await addPassword({ variables: { newPassword: passwordForm.newPassword } });
        setUser((current) => ({ ...current, hasPassword: true }));
        notify("A password has been added to your account.");
      } else {
        await resetPassword({
          variables: {
            email: user.email,
            code: passwordForm.code,
            newPassword: passwordForm.newPassword,
          },
        });
        setUser((current) => ({ ...current, hasPassword: true }));
        notify("Your password has been reset.");
      }
      closePasswordForm();
    } catch (passwordError) {
      notify(passwordError.message || "Your password could not be updated.");
    } finally {
      setBusy("");
    }
  };

  const requestPasswordReset = async () => {
    setBusy("password");
    try {
      await forgotPassword({ variables: { email: user.email } });
      setPasswordForm(EMPTY_PASSWORD_FORM);
      setPasswordMode("reset-code");
      notify("A password reset code was sent to your email.");
    } catch (resetError) {
      notify(resetError.message || "The reset code could not be sent.");
    } finally {
      setBusy("");
    }
  };

  const verifyPasswordCode = async (event) => {
    event.preventDefault();
    setBusy("password");
    try {
      await verifyResetCode({ variables: { email: user.email, code: passwordForm.code } });
      setPasswordMode("reset-password");
      notify("Code confirmed. Create your new password.");
    } catch (verificationError) {
      notify(verificationError.message || "The code is invalid or has expired.");
    } finally {
      setBusy("");
    }
  };

  if (loading || (!user && !error)) {
    return <AccountPageState loading title="Loading account" message="Your account details are being prepared." />;
  }

  if (error || !user) {
    return (
      <AccountPageState
        title="Account unavailable"
        message={error?.message || "Your account details could not be loaded."}
        onRetry={refetch}
      />
    );
  }

  const nameChanged = profileForm.firstName !== user.firstName || profileForm.lastName !== user.lastName;
  const emailChanged = profileForm.email !== user.email;
  const fullName = `${user.firstName || ""} ${user.lastName || ""}`.trim() || "QuestScout member";
  const passwordFormTitle = {
    change: "Change password",
    add: "Create a password",
    "reset-code": "Verify your identity",
    "reset-password": "Create a new password",
  }[passwordMode];

  return (
    <main className="account-page">
      <div className="account-shell">
        <header className="account-page-header">
          <div>
            <h1>Account settings</h1>
            <p>Manage your personal information and sign-in security.</p>
          </div>
        </header>

        <div className="account-layout">
          <aside className="account-summary">
            <div className="account-avatar" aria-hidden="true">{initials(user.firstName, user.lastName)}</div>
            <h2>
              {user.firstName ? <span>{user.firstName}</span> : null}{user.firstName && user.lastName ? " " : ""}{user.lastName || (!user.firstName ? "QuestScout member" : "")}
            </h2>
            <p>{user.email}</p>
            <div className="account-security-state">
              <ShieldCheck aria-hidden="true" />
              <div>
                <strong>{user.hasPassword ? "Password enabled" : "Google sign-in"}</strong>
                <span>{user.hasPassword ? "Direct sign-in is available" : "You can add a password anytime"}</span>
              </div>
            </div>
          </aside>

          <div className="account-content">
            <section className="account-card">
              <SectionHeading
                icon={UserRound}
                title="Personal information"
                description="Update the details associated with your account."
              />

              <div className="account-card-body">
                {editing === "name" ? (
                  <form className="account-inline-form" onSubmit={submitName}>
                    <div className="account-form-grid">
                      <AccountInput
                        id="account-first-name"
                        label="First name"
                        name="firstName"
                        value={profileForm.firstName}
                        onChange={changeProfileField}
                        maxLength={LIMITS.firstName}
                        autoComplete="given-name"
                        autoFocus
                        required
                      />
                      <AccountInput
                        id="account-last-name"
                        label="Last name"
                        name="lastName"
                        value={profileForm.lastName}
                        onChange={changeProfileField}
                        maxLength={LIMITS.lastName}
                        autoComplete="family-name"
                        required
                      />
                    </div>
                    <FormActions
                      primaryLabel="Save name"
                      busy={busy === "name"}
                      disabled={!nameChanged}
                      onCancel={closeEditor}
                    />
                  </form>
                ) : (
                  <DetailRow label="Name" value={fullName} onEdit={() => openEditor("name")} editLabel="Edit name" />
                )}

                {editing === "email" ? (
                  <form className="account-inline-form" onSubmit={submitEmail}>
                    {emailStep === "email" ? (
                      <>
                        <AccountInput
                          id="account-email"
                          label="New email address"
                          name="email"
                          type="email"
                          value={profileForm.email}
                          onChange={changeProfileField}
                          maxLength={LIMITS.email}
                          autoComplete="email"
                          autoFocus
                          required
                        />
                        <p className="account-form-note">We will send a verification code to the new address.</p>
                      </>
                    ) : (
                      <>
                        <AccountInput
                          id="account-email-code"
                          label="Verification code"
                          name="emailCode"
                          inputMode="numeric"
                          value={emailCode}
                          onChange={(event) => setEmailCode(event.target.value.replace(/\D/g, "").slice(0, LIMITS.code))}
                          maxLength={LIMITS.code}
                          autoComplete="one-time-code"
                          autoFocus
                          required
                        />
                        <p className="account-form-note">Enter the six-digit code sent to {profileForm.email}.</p>
                      </>
                    )}
                    <FormActions
                      primaryLabel={emailStep === "email" ? "Send code" : "Verify email"}
                      busy={busy === "email"}
                      disabled={emailStep === "email" ? !emailChanged : emailCode.length !== LIMITS.code}
                      onCancel={closeEditor}
                    />
                  </form>
                ) : (
                  <DetailRow label="Email address" value={user.email} onEdit={() => openEditor("email")} editLabel="Change email" />
                )}
              </div>
            </section>

            <section className="account-card">
              <SectionHeading
                icon={LockKeyhole}
                title="Security"
                description="Manage the password used to access your account."
              />

              <div className="account-card-body">
                {passwordMode === "idle" ? (
                  <div className="account-password-summary">
                    <div>
                      <span>Password</span>
                      <strong>{user.hasPassword ? "Password is set" : "No password added"}</strong>
                      <p>
                        {user.hasPassword
                          ? "Use a unique password and update it if you suspect someone else knows it."
                          : "Add a password to sign in without using your Google account."}
                      </p>
                    </div>
                    <button
                      type="button"
                      className="account-outline-button"
                      onClick={() => setPasswordMode(user.hasPassword ? "change" : "add")}
                    >
                      <KeyRound aria-hidden="true" /> {user.hasPassword ? "Change password" : "Add password"}
                    </button>
                  </div>
                ) : (
                  <div className="account-password-form-wrap">
                    <header>
                      <button type="button" onClick={closePasswordForm} aria-label="Back to security settings">
                        <ArrowLeft aria-hidden="true" />
                      </button>
                      <div>
                        <h3>{passwordFormTitle}</h3>
                        <p>
                          {passwordMode === "reset-code"
                            ? `Enter the code sent to ${user.email}.`
                            : "Passwords must contain at least 8 characters."}
                        </p>
                      </div>
                    </header>

                    {passwordMode === "reset-code" ? (
                      <form className="account-password-form" onSubmit={verifyPasswordCode}>
                        <AccountInput
                          id="account-password-code"
                          label="Verification code"
                          name="code"
                          inputMode="numeric"
                          value={passwordForm.code}
                          onChange={(event) => setPasswordForm((current) => ({
                            ...current,
                            code: event.target.value.replace(/\D/g, "").slice(0, LIMITS.code),
                          }))}
                          maxLength={LIMITS.code}
                          autoComplete="one-time-code"
                          autoFocus
                          required
                        />
                        <button
                          type="submit"
                          className="account-primary-button"
                          disabled={busy === "password" || passwordForm.code.length !== LIMITS.code}
                        >
                          <Check aria-hidden="true" /> {busy === "password" ? "Checking…" : "Verify code"}
                        </button>
                      </form>
                    ) : (
                      <form className="account-password-form" onSubmit={submitPassword}>
                        {passwordMode === "change" ? (
                          <PasswordInput
                            id="account-current-password"
                            label="Current password"
                            name="currentPassword"
                            value={passwordForm.currentPassword}
                            onChange={changePasswordField}
                            maxLength={LIMITS.password}
                            autoComplete="current-password"
                            visible={passwordVisibility.current}
                            onToggle={() => togglePasswordVisibility("current")}
                            autoFocus
                            required
                          />
                        ) : null}
                        <PasswordInput
                          id="account-new-password"
                          label="New password"
                          name="newPassword"
                          value={passwordForm.newPassword}
                          onChange={changePasswordField}
                          maxLength={LIMITS.password}
                          autoComplete="new-password"
                          visible={passwordVisibility.next}
                          onToggle={() => togglePasswordVisibility("next")}
                          autoFocus={passwordMode !== "change"}
                          required
                        />
                        <PasswordInput
                          id="account-confirm-password"
                          label="Confirm new password"
                          name="confirmPassword"
                          value={passwordForm.confirmPassword}
                          onChange={changePasswordField}
                          maxLength={LIMITS.password}
                          autoComplete="new-password"
                          visible={passwordVisibility.confirm}
                          onToggle={() => togglePasswordVisibility("confirm")}
                          required
                        />
                        <div className="account-password-actions">
                          <button type="submit" className="account-primary-button" disabled={busy === "password"}>
                            <Check aria-hidden="true" /> {busy === "password" ? "Saving…" : "Save password"}
                          </button>
                          {passwordMode === "change" ? (
                            <button
                              type="button"
                              className="account-link-button"
                              onClick={requestPasswordReset}
                              disabled={busy === "password"}
                            >
                              Forgot your password?
                            </button>
                          ) : null}
                        </div>
                      </form>
                    )}
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      </div>

      {snackbar ? (
        <div className="account-toast">
          <SnackBar message={snackbar} />
        </div>
      ) : null}
    </main>
  );
}

export default ScrollToTop(MyAccountPage);
