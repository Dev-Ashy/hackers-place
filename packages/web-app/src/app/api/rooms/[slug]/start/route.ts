import { NextResponse } from "next/server";
import { startRoom } from "@/lib/engine";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  let envId: string | undefined;
  try {
    const body = await req.json();
    envId = body?.envId;
  } catch {
    /* no body — fine for rooms */
  }
  const result = startRoom(slug, "web-user", envId);
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }
  return NextResponse.json(result);
}
