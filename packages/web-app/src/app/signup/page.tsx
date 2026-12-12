"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { ATTACK_TEMPLATES, LAB_TEMPLATES, type TemplateId } from "@/lib/templates";
import { Icon } from "@/components/icons";
import Badge from "@/components/ui/Badge";
import FSMask from "@/components/FSMask";

const GOOGLE_G = (
  <svg width="22" height="22" viewBox="0 0 24 24">
    <path
      fill="#4285F4"
      d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.1h6.5c-.1 1.1-.8 2.7-2.4 3.8l3.7 2.9c2.3-2.1 3.7-5.2 3.7-8.6z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.7-2.9c-1 .7-2.4 1.2-4.2 1.2-3.2 0-6-2.1-6.9-5.1l-3.8 2.9C4.1 21.1 7.7 24 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.1 14.3c-.2-.7-.4-1.5-.4-2.3s.1-1.6.4-2.3L1.2 6.8C.4 8.4 0 10.2 0 12s.4 3.6 1.2 5.2l3.9-2.9z"
    />
    <path
      fill="#EA4335"
      d="M12 4.7c2.3 0 3.8 1 4.7 1.8l3.4-3.3C17.9 1.2 15.2 0 12 0 7.7 0 4.1 2.9 1.2 6.8l3.9 2.9c.9-3 3.7-5 6.9-5z"
    />
  </svg>
);

const EMAIL_RE = /^[^\s@]+@gmail\.com$/i;

export default function SignupPage() {
  const router = useRouter();
  const { signUp, selectMachine } = useAuth();

  const [step, setStep] = useState<"welcome" | "email" | "password" | "machine">("welcome");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const confirmEmail = () => {
    if (!EMAIL_RE.test(email)) {
      setError("Enter a valid Gmail address, e.g. you@gmail.com");
      return;
    }
    setError("");
    setStep("password");
  };

  const confirmPassword = () => {
    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    setError("");
    signUp(email, password);
    setStep("machine");
  };

  const pickMachine = (id: TemplateId) => {
    selectMachine(id);
    router.push("/initialize");
  };

  const back = () => {
    setError("");
    setStep((s) => (s === "password" ? "email" : "welcome"));
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "14px 16px",
    borderRadius: "var(--radius-md)",
    border: "1px solid var(--border)",
    background: "rgba(0,0,0,0.25)",
    color: "var(--text-primary)",
    fontSize: 14,
    fontFamily: "var(--font-mono)",
    outline: "none",
    transition: "border-color .2s",
  };

  const primaryBtn: React.CSSProperties = {
    width: "100%",
    marginTop: 20,
    padding: "13px",
    background: "var(--primary)",
    color: "#ffffff",
    border: "none",
    borderRadius: "var(--radius-md)",
    fontWeight: 700,
    fontSize: 14,
    fontFamily: "var(--font-mono)",
    letterSpacing: "0.06em",
    cursor: "pointer",
    boxShadow: "0 0 18px rgba(255,0,60,0.4)",
  };

  return (
    <div
      style={{
        minHeight: "calc(100vh - 64px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px 24px",
      }}
    >
      <div className="glass-panel corner-accent" style={{ width: "100%", maxWidth: 460, padding: 40 }}>
        {step !== "machine" && (
          <>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
              {step === "email" || step === "password" ? (
                <button
                  onClick={back}
                  aria-label="Back"
                  style={{
                    background: "transparent",
                    border: "none",
                    color: "var(--text-muted)",
                    cursor: "pointer",
                    padding: 4,
                  }}
                >
                  <Icon name="arrow" size={16} />
                </button>
              ) : null}
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  background: "rgba(196,30,58,0.12)",
                  border: "1px solid rgba(255,0,60,0.35)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "var(--primary)",
                }}
              >
                <Icon name="shield" size={22} />
              </div>
              <div>
                <p className="mono-caps" style={{ color: "var(--secondary)", fontSize: 10, marginBottom: 2 }}>
                  MEMBER AUTHENTICATION
                </p>
                <h1 style={{ fontSize: 20, fontWeight: 800 }}>F Society</h1>
              </div>
            </div>

            <div style={{ height: 1, background: "var(--border)", margin: "18px 0" }} />

            {step === "welcome" && (
              <>
                <p style={{ fontSize: 13.5, color: "var(--text-secondary)", marginBottom: 24 }}>
                  Use your Gmail account to join the collective, pick your
                  attack machine, and track your progress.
                </p>
                <button
                  onClick={() => setStep("email")}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 12,
                    padding: 13,
                    background: "var(--bg-elevated)",
                    color: "var(--text-primary)",
                    border: "1px solid var(--border)",
                    borderRadius: "var(--radius-md)",
                    fontWeight: 600,
                    fontSize: 14,
                    cursor: "pointer",
                  }}
                >
                  {GOOGLE_G}
                  Sign up with Google
                </button>
                <p className="mono" style={{ fontSize: 11, color: "var(--text-muted)", textAlign: "center", marginTop: 16 }}>
                  ~ AUTH VIA GOOGLE OAUTH —
                </p>
              </>
            )}

            {step === "email" && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  confirmEmail();
                }}
              >
                <label htmlFor="gmail" className="mono-caps" style={{ color: "var(--text-secondary)", fontSize: 10.5, display: "block", marginBottom: 8 }}>
                  Enter your Gmail address
                </label>
                <input
                  id="gmail"
                  type="email"
                  autoFocus
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@gmail.com"
                  style={inputStyle}
                />
                {error && (
                  <p style={{ color: "var(--error)", fontSize: 13, marginTop: 8, fontFamily: "var(--font-mono)" }}>
                    ! {error}
                  </p>
                )}
                <button type="submit" style={primaryBtn}>
                  CONTINUE &rarr;
                </button>
              </form>
            )}

            {step === "password" && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  confirmPassword();
                }}
              >
                <p className="mono" style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 8 }}>
                  agent: {email}
                </p>
                <label htmlFor="pwd" className="mono-caps" style={{ color: "var(--text-secondary)", fontSize: 10.5, display: "block", marginBottom: 8 }}>
                  Create a password
                </label>
                <input
                  id="pwd"
                  type="password"
                  autoFocus
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  style={inputStyle}
                />
                {error && (
                  <p style={{ color: "var(--error)", fontSize: 13, marginTop: 8, fontFamily: "var(--font-mono)" }}>
                    ! {error}
                  </p>
                )}
                <button type="submit" style={primaryBtn}>
                  REGISTER MEMBER &rarr;
                </button>
              </form>
            )}
          </>
        )}

        {step === "machine" && (
          <div>
            <div style={{ textAlign: "center", marginBottom: 20 }}>
              <div style={{ display: "flex", justifyContent: "center", marginBottom: 12 }}>
                <FSMask size={56} glow />
              </div>
              <p className="mono-caps" style={{ color: "var(--secondary)", fontSize: 10, marginBottom: 6 }}>
                MACHINE CLONE
              </p>
              <h1 style={{ fontSize: 20, fontWeight: 800 }}>Clone a template</h1>
              <p style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 4 }}>
                No installs — pick a machine snapshot to clone as your attack box.
                The whole desktop is simulated in your browser.
              </p>
            </div>

            {[
              { label: "Attack machines", list: ATTACK_TEMPLATES },
              { label: "Vulnerable lab machines", list: LAB_TEMPLATES },
            ].map(({ label, list }) => (
              <div key={label} style={{ marginBottom: 18 }}>
                <div className="mono-caps" style={{ fontSize: 10.5, color: "var(--text-muted)", marginBottom: 8 }}>
                  {label}
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {list.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => pickMachine(m.id)}
                      title={`Clone ${m.name}`}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 12,
                        padding: "12px 14px",
                        borderRadius: "var(--radius-md)",
                        border: "1px solid var(--border)",
                        background: "var(--glass-bg)",
                        color: "var(--text-primary)",
                        cursor: "pointer",
                        textAlign: "left",
                        transition: "border-color .2s, transform .1s",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = m.color;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = "var(--border)";
                      }}
                    >
                      <div
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: 10,
                          background: `color-mix(in srgb, ${m.color} 16%, transparent)`,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        <Icon name="cpu" size={20} color={m.color} />
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 14, fontWeight: 700 }}>{m.name}</div>
                        <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{m.flavor}</div>
                        <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
                          {m.apps.slice(0, 5).map((app) => (
                            <span key={app.id} title={app.label} style={{ display: "inline-flex" }}>
                              <Icon name={app.icon} size={12} color={m.color} />
                            </span>
                          ))}
                          {m.apps.length > 5 && (
                            <span style={{ fontSize: 10, color: "var(--text-muted)" }}>
                              +{m.apps.length - 5}
                            </span>
                          )}
                        </div>
                      </div>
                      <Icon name="chevronRight" size={16} color="var(--text-muted)" />
                    </button>
                  ))}
                </div>
              </div>
            ))}

            <p className="mono" style={{ fontSize: 11, color: "var(--text-muted)", textAlign: "center", marginTop: 20 }}>
              You can clone a different template later in your profile.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
