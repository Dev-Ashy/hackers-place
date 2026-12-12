import OsDesktop from "@/components/os/OsDesktop";

export default async function RoomPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <OsDesktop slug={slug} />;
}
