import { notFound } from "next/navigation";
import OsDesktop from "@/components/os/OsDesktop";

const VALID_ENV_IDS = ["windows", "ubuntu", "debian", "kali", "parrot", "arch"];

export default async function FreePlayMachinePage({
  params,
}: {
  params: Promise<{ envId: string }>;
}) {
  const { envId } = await params;
  if (!VALID_ENV_IDS.includes(envId)) notFound();
  return <OsDesktop slug="demo" envId={envId} />;
}
