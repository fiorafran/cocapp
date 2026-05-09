import { NextResponse } from "next/server";

export async function GET() {
  const key = process.env.COC_API_KEY;
  const tag = encodeURIComponent("#88C9VPRU");
  const url = `https://api.clashofclans.com/v1/clans/${tag}`;

  try {
    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });
    const body = await res.text();
    return NextResponse.json({
      status: res.status,
      keyStart: key?.substring(0, 20) + "...",
      url,
      body: body.substring(0, 300),
    });
  } catch (e) {
    return NextResponse.json({ error: String(e) });
  }
}
