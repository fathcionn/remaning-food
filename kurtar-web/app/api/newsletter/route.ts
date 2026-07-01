import { NextResponse } from "next/server";

// Newsletter / waitlist endpoint.
//
// ▸ TODO (connect your backend): currently validates + logs only. Wire to your
//   email provider (Mailchimp / Resend audiences / Beehiiv / ConvertKit) here.
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body?.email ?? "").trim();
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!emailOk) {
      return NextResponse.json({ ok: false, error: "invalid_email" }, { status: 400 });
    }

    // eslint-disable-next-line no-console
    console.log("[newsletter] new subscriber:", email);

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "bad_request" }, { status: 400 });
  }
}
