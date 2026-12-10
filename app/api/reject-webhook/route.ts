import { NextResponse } from 'next/server'

// Old Accept / Reject address from before 2026-12-10 (it called GoHighLevel,
// which is no longer used). Links in older notification emails land here.
// New notification emails use the secure /decide confirm page instead.
export async function GET() {
  return new NextResponse(
    `<!DOCTYPE html><html><head><meta name="robots" content="noindex,nofollow"></head><body style="font-family:sans-serif;max-width:480px;margin:80px auto;text-align:center;color:#1a1a1a">
      <h2 style="color:#C6A962">This link is no longer used</h2>
      <p>Nothing was sent. Please reply to the applicant directly, or use the buttons in a newer application email.</p>
    </body></html>`,
    { status: 410, headers: { 'Content-Type': 'text/html; charset=utf-8' } },
  )
}
