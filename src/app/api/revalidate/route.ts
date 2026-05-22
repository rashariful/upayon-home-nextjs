import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

// ✅ Backend webhook এ এই route call করলে specific cache clear হবে
// Example: POST /api/revalidate?tag=homepage&secret=YOUR_SECRET
// আপনার backend-এ product update হলে এই endpoint hit করুন

export async function POST(request: NextRequest) {
  const secret = request.nextUrl.searchParams.get("secret");
  const tag = request.nextUrl.searchParams.get("tag");

  // Verify secret
  if (secret !== process.env.REVALIDATION_SECRET) {
    return NextResponse.json({ error: "Invalid secret" }, { status: 401 });
  }

  if (!tag) {
    return NextResponse.json({ error: "Tag required" }, { status: 400 });
  }

  try {
    revalidateTag(tag);
    return NextResponse.json({
      revalidated: true,
      tag,
      now: Date.now(),
    });
  } catch (error) {
    return NextResponse.json({ error: "Revalidation failed" }, { status: 500 });
  }
}

// ── Available tags ──
// homepage    → Home page data
// campaigns   → Flash sale / campaign data
// categories  → Category list
// product-[slug] → Specific product
//
// Usage from your backend (Node.js):
// await fetch(`https://upayon.com/api/revalidate?tag=homepage&secret=${secret}`, { method: 'POST' })
