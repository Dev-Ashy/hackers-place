import { NextResponse } from "next/server";
import { execCommand } from "@/lib/engine";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const body = await req.json();
    const { command, sessionId } = body;
    const { slug } = await params;

    if (!command || !sessionId) {
      return NextResponse.json(
        { error: "Missing command or sessionId" },
        { status: 400 }
      );
    }

    const result = await execCommand(slug, sessionId, command);
    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
