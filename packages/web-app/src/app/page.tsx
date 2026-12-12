"use client";

import { useAuth } from "@/lib/auth";
import { usePathname } from "next/navigation";

export default function HomePage() {
  const { user } = useAuth();
  const pathname = usePathname();

  const isOsContext = /^(\/rooms\/[^/]+|\/workspace\/[^/]+)$/.test(pathname ?? "");

  return (
    <div style={{ minHeight: "100vh", background: "#05070a", color: "#c9d2e0" }}>
      {/* F SOCIETY NETWORK HERO SECTION */}
      <section
        style={{
          position: "relative",
          padding: "120px 24px 80px",
          overflow: "hidden",
          textAlign: "center",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(900px 460px at 50% 0%, rgba(233,30,110,0.12) 0%, transparent 70%)",
        }}
        />
        <div style={{ position: "relative", zIndex: 1, marginBottom: 50 }}>
          <h1
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: "clamp(32px, 8vw, 56px)",
              fontWeight: 800,
              letterSpacing: "-1px",
              lineHeight: 1.0,
              color: "#c9d2e0",
              marginBottom: 12,
              textShadow: "0 0 20px rgba(233,30,110,0.2)",
            }}
          >
            F SOCIETY
          </h1>

          <p
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: "clamp(16px, 4vw, 20px)",
              color: "#8b9aaf",
              letterSpacing: "0.3em",
              marginBottom: 40,
            }}
          >
            A technical training network for people who want to understand how systems break —
            and how to secure them.
          </p>

          <div
            style={{
              display: "flex",
              gap: 24,
              justifyContent: "center",
              flexWrap: "wrap",
              marginTop: 40,
            }}
          >
            {user ? (
              <a
                href="/rooms"
                style={{
                  padding: "16px 40px",
                  background: "transparent",
                  color: "#e91e6a",
                  border: "2px solid #e91e6a",
                  borderRadius: 0,
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 14,
                  fontWeight: 700,
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  textDecoration: "none",
                  transition: "all 0.2s",
                }}
                onMouseOver={({ currentTarget }) => {
                  currentTarget.style.background = "rgba(233,30,110,0.1)";
                  currentTarget.style.transform = "translateY(-2px)";
                }}
                onMouseOut={({ currentTarget }) => {
                  currentTarget.style.background = "transparent";
                  currentTarget.style.transform = "translateY(0)";
                }}
              >
                ENTER OPERATIONS
              </a>
            ) : (
              <a
                href="/signup"
                style={{
                  padding: "16px 40px",
                  background: "#e91e6a",
                  color: "#05070a",
                  borderRadius: 0,
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 14,
                  fontWeight: 700,
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  textDecoration: "none",
                  transition: "all 0.2s",
                }}
                onMouseOver={({ currentTarget }) => {
                  currentTarget.style.boxShadow = "0 0 30px rgba(233,30,110,0.4)";
                }}
                onMouseOut={({ currentTarget }) => {
                  currentTarget.style.boxShadow = "none";
                }}
              >
                JOIN F SOCIETY
              </a>
            )}
          </div>
        </div>
      </section>

      {/* OPERATIONS SECTION */}
      <section
        style={{
          maxWidth: 1080,
          margin: "0 auto 0",
          padding: "40px 24px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            marginBottom: 48,
            padding: "0 24px",
          }}
        >
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 0,
              background: "rgba(233,30,110,0.1)",
              border: "1px solid rgba(233,30,110,0.3)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {"F"}
          </div>
          <h2
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: "clamp(20px, 4vw, 28px)",
              fontWeight: 700,
              letterSpacing: "-0.5px",
              color: "#c9d2e0",
              margin: 0,
            }}
          >
            OPERATIONS
          </h2>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: 24,
            padding: "0 24px",
          }}
        >
          {/* Featured Rooms */}
          <article
            style={{
              background: "rgba(17,20,27,0.8)",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: 0,
              padding: 24,
              transition: "background 0.2s",
            }}
            onMouseOver={({ currentTarget }) => {
              currentTarget.style.background = "rgba(17,20,27,1)";
            }}
            onMouseOut={({ currentTarget }) => {
              currentTarget.style.background = "rgba(17,20,27,0.8)";
            }}
          >
            <div
              style={{
                display: "block",
                width: "12px",
                height: "12px",
                borderRadius: "50%",
                background: "#e91e6a",
                marginBottom: 12,
              }}
            />

            <h3
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: "clamp(16px, 3vw, 20px)",
                fontWeight: 600,
                color: "#e91e6a",
                marginBottom: 12,
              }}
            >
              5 Active Operations
            </h3>

            <p
              style={{
                fontSize: 14,
                color: "#6b7c8e",
                lineHeight: 1.6,
              }}
            >
              In-progress missions across Linux, Web, and Windows environments.
            </p>
          </article>

          {/* Training Paths */}
          <article
            style={{
              background: "rgba(17,20,27,0.8)",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: 0,
              padding: 24,
              transition: "background 0.2s",
            }}
            onMouseOver={({ currentTarget }) => {
              currentTarget.style.background = "rgba(17,20,27,1)";
            }}
            onMouseOut={({ currentTarget }) => {
              currentTarget.style.background = "rgba(17,20,27,0.8)";
            }}
          >
            <span
              style={{
                display: "block",
                width: "12px",
                height: "12px",
                borderRadius: "50%",
                background: "#ff9800",
                marginBottom: 12,
              }}
            />

            <h3
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: "clamp(16px, 3vw, 20px)",
                fontWeight: 600,
                color: "#ff9800",
                marginBottom: 12,
              }}
            >
              Training Paths
            </h3>

            <p
              style={{
                fontSize: 14,
                color: "#6b7c8e",
                lineHeight: 1.6,
              }}
            >
              Linux | Networking | Web Security | Reconnaissance | Windows | Active Directory
            </p>
          </article>

          {/* Free Play */}
          <article
            style={{
              background: "rgba(17,20,27,0.8)",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: 0,
              padding: 24,
              transition: "background 0.2s",
            }}
            onMouseOver={({ currentTarget }) => {
              currentTarget.style.background = "rgba(17,20,27,1)";
            }}
            onMouseOut={({ currentTarget }) => {
              currentTarget.style.background = "rgba(17,20,27,0.8)";
            }}
          >
            <span
              style={{
                display: "block",
                width: "12px",
                height: "12px",
                borderRadius: "50%",
                background: "#ffc107",
                marginBottom: 12,
              }}
            />

            <h3
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: "clamp(16px, 3vw, 20px)",
                fontWeight: 600,
                color: "#ffc107",
                marginBottom: 12,
              }}
            >
              Enter a machine. Explore.
            </h3>

            <p
              style={{
                fontSize: 14,
                color: "#6b7c8e",
                lineHeight: 1.6,
              }}
            >
              No objectives. No scoring. Explore the OS, open applications, use the terminal,
              inspect files, and experiment with available tools.
            </p>
          </article>

          {/* Members */}
          <article
            style={{
              background: "rgba(17,20,27,0.8)",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: 0,
              padding: 24,
              transition: "background 0.2s",
            }}
            onMouseOver={({ currentTarget }) => {
              currentTarget.style.background = "rgba(17,20,27,1)";
            }}
            onMouseOut={({ currentTarget }) => {
              currentTarget.style.background = "rgba(17,20,27,0.8)";
            }}
          >
            <span
              style={{
                display: "block",
                width: "12px",
                height: "12px",
                borderRadius: "50%",
                background: "#9c27b0",
                marginBottom: 12,
              }}
            />

            <h3
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: "clamp(16px, 3vw, 20px)",
                fontWeight: 600,
                color: "#9c27b0",
                marginBottom: 12,
              }}
            >
              Member Progress
            </h3>

            <p
              style={{
                fontSize: 14,
                color: "#6b7c8e",
                lineHeight: 1.6,
              }}
            >
              Track your progression through learning paths and room completions.
            </p>
          </article>
        </div>
      </section>

      {/* Footer credits section */}
      <section
        style={{
          margin: "40px auto 0",
          maxWidth: 1080,
          padding: "0 24px",
          borderTop: "1px solid rgba(255,255,255,0.05)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "20px",
            flexWrap: "wrap",
            gap: 20,
          }}
        >
          <div style={{ textAlign: "center" }}>
            <span
              style={{
                width: "12px",
                height: "12px",
                borderRadius: "50%",
                background: "#e91e6a",
                margin: "0 auto 8px",
              }}
            />
            <p
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 11,
                fontWeight: 600,
                letterSpacing: "0.15em",
                textTransform: "uppercase",
                color: "#6b7c8e",
                margin: "0 0 3px",
              }}
            >
              F SOCIETY
            </p>
            <p
              style={{
                fontSize: 10,
                color: "#5a6070",
              }}
            >
              Ethical Hacking Training · Network Security · Penetration Testing
            </p>
          </div>

          <div>
            <p
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 10,
                color: "#5a6070",
              }}
            >
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}