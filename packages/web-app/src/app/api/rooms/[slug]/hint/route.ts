import { NextResponse } from "next/server";
import { getHint } from "@/lib/engine";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const url = new URL(req.url);
  const { slug } = await params;
  const sessionId = url.searchParams.get("sessionId") || "";
  const taskId = url.searchParams.get("taskId") || "";
  const hintIndex = parseInt(url.searchParams.get("index") || "0");

  const hint = getHint(slug, sessionId, taskId, hintIndex);
  return NextResponse.json({ hint });
}
