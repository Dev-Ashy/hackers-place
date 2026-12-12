"use client";

// ============================================================================
// CYBER ARENA OS — Users app
// ============================================================================

import { useMemo } from "react";
import { useEffectiveEnvironment } from "@/lib/os/store";
import { useSession } from "@/lib/os/session";
import { PanelBox, AppHeader, StatusDot, SectionTitle } from "./parts";
import { OSIcon } from "@/lib/os/icons";
import type { AppProps } from "@/lib/os/apps";

export default function UsersApp(_props: AppProps) {
  const { env, accent } = useEffectiveEnvironment();
  const snapshot = useSession((s) => s.snapshot);

  const users = useMemo(
    () =>
      (snapshot?.users ?? []).map((u: any) => ({
        username: u.username,
        uid: u.uid,
        gid: u.gid,
        home: u.homeDirectory,
        shell: u.shell,
        isSudo: u.isSudo,
        groups: u.groups ?? [],
      })),
    [snapshot]
  );

  return (
    <PanelBox accent={accent}>
      <AppHeader
        title={env.terminology.users ?? "Users"}
        subtitle={`${users.length} accounts on ${snapshot?.hostname ?? "target"}`}
        accent={accent}
        icon="users"
      />
      {users.map((u) => (
        <div key={u.username} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 12px", borderRadius: 10, background: "#11151c", border: "1px solid rgba(255,255,255,0.07)", marginBottom: 8 }}>
          <div style={{ width: 34, height: 34, borderRadius: "50%", background: `${accent}22`, color: accent, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <OSIcon name="user" size={18} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, color: "#e6edf3", display: "flex", alignItems: "center", gap: 8 }}>
              {u.username}
              {u.isSudo && (
                <span style={{ fontSize: 10, fontWeight: 800, color: "#f5c518", border: "1px solid rgba(245,197,24,0.4)", padding: "1px 6px", borderRadius: 5 }}>sudo</span>
              )}
            </div>
            <div style={{ fontSize: 11.5, color: "#8b98a8", fontFamily: "'JetBrains Mono', monospace" }}>
              uid={u.uid} gid={u.gid} · home {u.home} · {u.shell}
            </div>
          </div>
          <StatusDot on color="#30d158" />
        </div>
      ))}
      {users.length > 0 && (
        <SectionTitle accent={accent}>Groups</SectionTitle>
      )}
      {users.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {Array.from(new Set(users.flatMap((u: any) => u.groups))).map((g) => (
            <span key={String(g)} style={{ padding: "4px 10px", borderRadius: 999, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", color: "#c9d2dc", fontSize: 11.5 }}>
              {String(g)}
            </span>
          ))}
        </div>
      )}
    </PanelBox>
  );
}
