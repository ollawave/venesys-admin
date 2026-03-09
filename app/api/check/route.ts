import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const auth = req.cookies.get("admin_auth")?.value;
  return NextResponse.json({ ok: auth === "true" });
}
