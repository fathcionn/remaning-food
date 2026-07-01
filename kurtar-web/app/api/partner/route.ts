import { NextResponse } from "next/server";

// Partner sign-up endpoint.
//
// ▸ TODO (connect your backend): this currently just validates and logs.
//   Wire it to your CRM / database / email service here, e.g.:
//   - send an email via Resend / Postmark to site.partnerEmail
//   - insert a row in your database
//   - forward to a Google Sheet / Airtable / webhook
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = String(body?.name ?? "").trim();
    const contact = String(body?.contact ?? "").trim();
    const city = String(body?.city ?? "").trim();
    const email = String(body?.email ?? "").trim();
    const phone = String(body?.phone ?? "").trim();

    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!name || !contact || !city || !emailOk) {
      return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
    }

    // eslint-disable-next-line no-console
    console.log("[partner] new application:", { name, contact, city, email, phone });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "bad_request" }, { status: 400 });
  }
}
