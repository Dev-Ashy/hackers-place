"use client";

// ============================================================================
// F SOCIETY — /initialize
// ============================================================================
// Dedicated full-screen route for the member initialization flow. New members
// land here right after account creation (signup machine picker). The gate for
// the legacy cinematic is suppressed on this route, and the flow itself
// redirects to /dashboard once complete (or immediately if already complete).

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { isMemberOnboardingComplete } from "@/lib/onboarding/member";
import dynamic from "next/dynamic";

const FsocietyMemberOnboarding = dynamic(
  () => import("@/components/onboarding/member/FsocietyMemberOnboarding"),
  { ssr: false }
);

export default function InitializePage() {
  const router = useRouter();
  const { user, isSignedUp, hydrated } = useAuth();

  // Wait for auth hydration before making routing decisions, then:
  //  - not signed in → back to signup
  //  - already completed → straight to the network
  useEffect(() => {
    if (!hydrated) return;
    if (!isSignedUp) {
      router.replace("/signup");
    } else if (user && isMemberOnboardingComplete(user.email)) {
      router.replace("/dashboard");
    }
  }, [hydrated, isSignedUp, user, router]);

  if (!hydrated || !isSignedUp || !user || isMemberOnboardingComplete(user.email)) {
    return null;
  }

  return <FsocietyMemberOnboarding />;
}