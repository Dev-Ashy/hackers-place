"use client";

import { usePathname } from "next/navigation";
import { useTheme } from "@/lib/theme";
import { useAuth } from "@/lib/auth";
import { Icon } from "./icons";
import FSocietyLogo from "./FSocietyLogo";

export default function Nav() {
  const { theme, toggleTheme } = useTheme();
  const { user, level, signOut } = useAuth();
  const pathname = usePathname();

  // The simulated OS desktop is a fullscreen layer — hide the web chrome there.
  const isOsWorkspace = /^(\/rooms\/[^/]+|\/workspace\/[^/]+)$/.test(pathname ?? "");
  if (isOsWorkspace) return null;

  const initials = user
    ? user.displayName
        .split(" ")
        .map((p) => p[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "";

  const links = [
    { href: "/rooms", label: "Operations" },
    { href: "/dashboard", label: "Intel Feed" },
    { href: "/profile", label: "Member" },
  ];

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <nav
      style={{
        position: "sticky",
        top: 0,
        zIndex: 100,
        height: 64,
        display: "flex",
        alignItems: "center",
        gap: "var(--gutter)",
        padding: "0 var(--gutter)",
        background: "rgba(6,6,6,0.78)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        borderBottom: "1px solid rgba(196,30,58,0.18)",
      }}
    >
      {/* Brand */}
      <a href="/" style={{ textDecoration: "none" }}>
        <FSocietyLogo maskSize={28} size={17} />
      </a>

      {/* Nav links */}
      <div style={{ display: "flex", gap: 4 }}>
        {links.map((l) => {
          const active = isActive(l.href);
          return (
            <a
              key={l.href}
              href={l.href}
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: 12,
                fontWeight: 600,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: active ? "var(--primary)" : "var(--text-muted)",
                padding: "8px 14px",
                borderRadius: 8,
                background: active ? "rgba(196,30,58,0.1)" : "transparent",
                border: active ? "1px solid rgba(255,0,60,0.3)" : "1px solid transparent",
              }}
            >
              {l.label}
            </a>
          );
        })}
      </div>

      <div style={{ flex: 1 }} />

      {/* Encrypted status pill */}
      <div className="fs-status-pill">
        <span className="dot" />
        Encrypted
      </div>

      <button
        onClick={toggleTheme}
        aria-label="Toggle theme"
        title={theme === "dark" ? "Switch theme" : "Switch theme"}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: 34,
          height: 34,
          borderRadius: 9,
          border: "1px solid var(--border)",
          background: "var(--glass-bg)",
          color: "var(--text-muted)",
          cursor: "pointer",
        }}
      >
        <Icon name={theme === "dark" ? "moon" : "sun"} size={16} />
      </button>

      {user ? (
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span className="mono" style={{ color: "var(--primary)", fontSize: 13, fontWeight: 600 }}>
            {user.xp} XP
          </span>
          <span
            className="mono-caps"
            style={{
              fontSize: "10.5px",
              color: "var(--text-secondary)",
              background: "var(--glass-bg)",
              border: "1px solid var(--border)",
              borderRadius: 999,
              padding: "3px 10px",
            }}
          >
            Lv {level}
          </span>
          <div
            title={user.email}
            style={{
              width: 30,
              height: 30,
              borderRadius: "50%",
              background: "linear-gradient(135deg, var(--primary), var(--secondary))",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#ffffff",
              fontWeight: 800,
              fontSize: 12,
              cursor: "default",
              boxShadow: "0 0 12px rgba(255,0,60,0.4)",
            }}
          >
            {initials}
          </div>
          <button
            onClick={signOut}
            title="Sign out"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 30,
              height: 30,
              background: "transparent",
              border: "1px solid var(--border)",
              color: "var(--text-muted)",
              borderRadius: 8,
              cursor: "pointer",
            }}
          >
            <Icon name="logout" size={14} />
          </button>
        </div>
      ) : (
        <a
          href="/signup"
          style={{
            padding: "9px 20px",
            background: "var(--primary)",
            color: "#ffffff",
            borderRadius: 8,
            fontWeight: 700,
            fontSize: 13,
            fontFamily: "var(--font-mono)",
            letterSpacing: "0.04em",
            boxShadow: "0 0 18px rgba(255,0,60,0.4)",
          }}
        >
          JOIN F SOCIETY
        </a>
      )}
    </nav>
  );
}
