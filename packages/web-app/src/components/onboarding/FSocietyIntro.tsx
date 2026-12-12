"use client";

// ============================================================================
// CYBER ARENA — F SOCIETY INTRO (optional atmosphere layer)
// ============================================================================
// A short, skippable "collective signal" intro that runs BEFORE the existing
// CYBER ARENA initialization. It is purely presentation: it never replaces the
// Cyber Arena cinematic, never modifies the simulation engine, and never
// touches the OS desktop. It works with zero assets (static visual → short
// transition → Cyber Arena init) and never blocks entry.

import { useCallback, useEffect, useRef, useState } from "react";
import {
  assetExists,
  planIntro,
  resolveFSocietyConfig,
  type IntroPlan,
} from "@/lib/onboarding/fsociety";

const cfg = resolveFSocietyConfig();

const STILL_MS = 3000;
const MAX_VIDEO_MS = 12000;
const BLACK_MS = 650;
const OUT_MS = 480;

type Phase = "black" | "reveal" | "out";

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

interface FSocietyIntroProps {
  onComplete: () => void;
}

export default function FSocietyIntro({ onComplete }: FSocietyIntroProps) {
  const [plan, setPlan] = useState<IntroPlan>("off");
  const [phase, setPhase] = useState<Phase>("black");
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const finishRef = useRef<() => void>(() => {});
  const doneRef = useRef(false);

  // --- resolve plan once (probe assets; reduced motion → still) -----------
  useEffect(() => {
    let cancelled = false;
    if (prefersReducedMotion()) {
      setPlan(
        planIntro({
          enabled: cfg.enabled,
          videoConfigured: !!cfg.videoPath,
          videoPresent: false,
          reducedMotion: true,
        })
      );
      return;
    }
    (async () => {
      const present = cfg.videoPath ? await assetExists(cfg.videoPath) : false;
      if (cancelled) return;
      setPlan(
        planIntro({
          enabled: cfg.enabled,
          videoConfigured: !!cfg.videoPath,
          videoPresent: present,
          reducedMotion: false,
        })
      );
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // --- complete (idempotent, always reachable) ----------------------------
  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    setPhase("out");
    setTimeout(onComplete, OUT_MS);
  }, [onComplete]);
  finishRef.current = finish;

  const skip = useCallback(() => {
    finishRef.current();
  }, []);

  // --- ESC skips -----------------------------------------------------------
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") skip();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [skip]);

  // --- stage sequencing once plan is known --------------------------------
  useEffect(() => {
    if (plan === "off") {
      onComplete();
      return;
    }
    const blackTimer = setTimeout(() => setPhase("reveal"), BLACK_MS);
    const guard =
      plan === "still" ? setTimeout(finish, BLACK_MS + STILL_MS) : setTimeout(finish, BLACK_MS + MAX_VIDEO_MS);
    return () => {
      clearTimeout(blackTimer);
      clearTimeout(guard);
    };
  }, [plan, finish, onComplete]);

  // --- video ended → finish early ------------------------------------------
  const onVideoEnded = useCallback(() => {
    finishRef.current();
  }, []);

  const replay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = 0;
    setPaused(false);
    void v.play().catch(() => {});
  }, []);

  const toggleMute = useCallback(() => {
    const v = videoRef.current;
    setMuted((m) => {
      if (v) v.muted = !m;
      return !m;
    });
  }, []);

  const togglePause = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (paused) {
      void v.play().catch(() => {});
      setPaused(false);
    } else {
      v.pause();
      setPaused(true);
    }
  }, [paused]);

  if (plan === "off") return null;

  const hasVideo = plan === "video";

  return (
    <div
      tabIndex={-1}
      data-fsociety-cinematic
      aria-label="F Society introduction"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1900,
        overflow: "hidden",
        background: "#000",
        color: "#e6e6e6",
        fontFamily: "var(--font-mono)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
        transition: `opacity ${OUT_MS}ms ease`,
        opacity: phase === "out" ? 0 : 1,
        outline: "none",
      }}
    >
      {/* Static/cinematic backdrop (video or still or gradient) */}
      <div aria-hidden style={{ position: "absolute", inset: 0 }}>
        {hasVideo ? (
          <video
            ref={videoRef}
            src={cfg.videoPath ?? undefined}
            poster={cfg.posterPath ?? undefined}
            autoPlay
            muted={muted}
            loop={false}
            playsInline
            preload="metadata"
            onEnded={onVideoEnded}
            onError={finish}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : (
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: cfg.stillPath
                ? `url(${cfg.stillPath}) center/cover no-repeat`
                : "radial-gradient(1000px 600px at 50% 40%, rgba(178,34,52,0.14) 0%, transparent 60%), #000",
            }}
          />
        )}
        {/* Noise + scanline texture (suppressed under reduced motion) */}
        <div className="fs-noise" style={{ position: "absolute", inset: 0, opacity: 0.5 }} />
        <div className="fs-scanlines" style={{ position: "absolute", inset: 0, opacity: 0.4 }} />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(to bottom, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.15) 35%, rgba(0,0,0,0.55) 100%)",
          }}
        />
      </div>

      {/* Controls (always reachable) */}
      <div
        style={{
          position: "absolute",
          top: "14px",
          right: "16px",
          zIndex: 3,
          display: "flex",
          gap: 8,
          alignItems: "center",
        }}
      >
        {hasVideo && (
          <>
            <button
              onClick={toggleMute}
              aria-label={muted ? "Unmute" : "Mute"}
              title={muted ? "Unmute" : "Mute"}
              style={controlBtn}
            >
              {muted ? "MUTE_OFF" : "MUTE_ON"}
            </button>
            <button
              onClick={togglePause}
              aria-label={paused ? "Play" : "Pause"}
              title={paused ? "Play" : "Pause"}
              style={controlBtn}
            >
              {paused ? "PLAY" : "PAUSE"}
            </button>
            <button onClick={replay} aria-label="Replay" title="Replay" style={controlBtn}>
              REPLAY
            </button>
          </>
        )}
        <button
          onClick={skip}
          aria-label="Skip intro"
          style={skipBtn}
        >
          SKIP INTRO_
        </button>
      </div>

      {/* F SOCIETY wordmark (hierarchy: an atmosphere, not the brand) */}
      {phase !== "black" && (
        <div
          className={phase === "out" ? "fs-out" : "fs-in"}
          style={{ position: "relative", zIndex: 2, textAlign: "center", width: "min(720px, 92vw)" }}
        >
          <p
            className="mono-caps"
            style={{
              color: "#8b1a2b",
              fontSize: "clamp(10px, 2.2vw, 13px)",
              letterSpacing: "0.5em",
              marginBottom: 10,
              textShadow: "0 0 14px rgba(178,34,52,0.5)",
            }}
          >
            // COLLECTIVE SIGNAL DETECTED
          </p>
          <h1
            className="fs-wordmark"
            style={{
              fontSize: "clamp(34px, 9vw, 72px)",
              fontWeight: 800,
              letterSpacing: "0.28em",
              color: "#f2f2f2",
              textShadow: "0 0 30px rgba(255,255,255,0.25), 2px 2px 0 rgba(178,34,52,0.45)",
              marginBottom: 8,
            }}
          >
            F SOCIETY
          </h1>
          <p
            style={{
              color: "rgba(230,230,230,0.55)",
              fontSize: "clamp(10px, 2.4vw, 13px)",
              letterSpacing: "0.32em",
            }}
          >
            WE ARE F SOCIETY. WE ARE A LEGAL COLLECTIVE.
          </p>
        </div>
      )}

      <style>{`
        @keyframes fsFade {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        @keyframes fsWordIn {
          0%   { opacity: 0; transform: translateY(6px); letter-spacing: 0.5em; }
          100% { opacity: 1; transform: none; letter-spacing: 0.28em; }
        }
        @keyframes fsNoise {
          0%, 100% { background-position: 0 0; }
          20%      { background-position: -2% 1%; }
          40%      { background-position: 2% -1%; }
          60%      { background-position: -1% -2%; }
          80%      { background-position: 1% 2%; }
        }
        @keyframes fsGlitchOut {
          0%   { opacity: 1; transform: none; }
          20%  { opacity: 0.6; transform: translateX(-2px); }
          60%  { opacity: 0.2; transform: translateX(2px); }
          100% { opacity: 0; transform: none; }
        }
        .fs-in  { animation: fsFade .7s ease both; }
        .fs-wordmark { animation: fsWordIn 1.1s cubic-bezier(.2,.7,.2,1) both; }
        .fs-out { animation: fsGlitchOut ${OUT_MS}ms steps(3) both; }
        .fs-noise {
          background-image:
            repeating-radial-gradient(circle at 20% 30%, rgba(255,255,255,0.05) 0 1px, transparent 1px 3px);
          animation: fsNoise .6s steps(5) infinite;
          mix-blend-mode: overlay;
        }
        .fs-scanlines {
          background: repeating-linear-gradient(to bottom, transparent 0 2px, rgba(0,0,0,0.35) 2px 3px);
        }
        @media (prefers-reduced-motion: reduce) {
          .fs-in, .fs-wordmark, .fs-out, .fs-noise { animation: none !important; }
        }
      `}</style>
    </div>
  );
}

const controlBtn: React.CSSProperties = {
  background: "rgba(0,0,0,0.5)",
  color: "rgba(230,230,230,0.85)",
  border: "1px solid rgba(255,255,255,0.18)",
  borderRadius: "var(--radius-sm)",
  padding: "6px 12px",
  fontSize: 10.5,
  fontFamily: "var(--font-mono)",
  letterSpacing: "0.12em",
  cursor: "pointer",
};

const skipBtn: React.CSSProperties = {
  background: "rgba(178,34,52,0.12)",
  color: "#e6e6e6",
  border: "1px solid rgba(178,34,52,0.45)",
  borderRadius: "var(--radius-sm)",
  padding: "6px 14px",
  fontSize: 11,
  fontFamily: "var(--font-mono)",
  letterSpacing: "0.2em",
  cursor: "pointer",
};
