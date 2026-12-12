"use client";

// ============================================================================
// LAUNCHER DISPATCHER
// ============================================================================
// Picks the right application launcher for the active desktop:
// win11 → Windows Start menu; gnome (ubuntu/debian/kali/parrot/arch) →
// Activities overview; hypr → rofi-style app launcher.
// ============================================================================

import { useEffectiveEnvironment } from "@/lib/os/store";
import WindowsStartMenu from "./WindowsStartMenu";
import GnomeOverview from "./GnomeOverview";
import HyprlandAppLauncher from "./HyprlandAppLauncher";

interface LauncherProps {
  onClose: () => void;
  onLock: () => void;
  onExit: () => void;
}

export default function Launcher({ onClose, onLock, onExit }: LauncherProps) {
  const { env } = useEffectiveEnvironment();
  switch (env.launcher) {
    case "overview":
      return <GnomeOverview onClose={onClose} onLock={onLock} onExit={onExit} />;
    case "tiling":
      return <HyprlandAppLauncher onClose={onClose} onLock={onLock} onExit={onExit} />;
    default:
      return <WindowsStartMenu onClose={onClose} onLock={onLock} onExit={onExit} />;
  }
}