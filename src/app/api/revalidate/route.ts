import { timingSafeEqual } from "node:crypto";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

/** Constant-time compare so the secret can't be guessed from response timing. */
function secretMatches(provided: string, expected: string): boolean {
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Secret from the x-revalidate-secret header, a JSON { secret } body, or ?secret=. */
async function providedSecret(request: Request): Promise<string> {
  const header = request.headers.get("x-revalidate-secret")?.trim();
  if (header) return header;
  try {
    const body = await request.json();
    if (typeof body?.secret === "string" && body.secret.trim()) return body.secret.trim();
  } catch {
    // No or non-JSON body: fall through to the query string.
  }
  return new URL(request.url).searchParams.get("secret")?.trim() ?? "";
}

// Called by Livolife-backend after an admin write (banners, products, categories).
// Paths are fixed, never taken from the request, so this endpoint can't be used
// to invalidate anything else. Pages regenerate on their next visit, so a burst
// of admin edits costs a single rebuild.
export async function POST(request: Request) {
  const expected = process.env.REVALIDATE_SECRET?.trim();
  const provided = await providedSecret(request);

  if (!expected || !provided || !secretMatches(provided, expected)) {
    return NextResponse.json({ revalidated: false }, { status: 401 });
  }

  revalidatePath("/", "page");
  revalidatePath("/shop", "page");
  revalidatePath("/shop/product/[...slug]", "page");
  // Everything under the root layout, as a catch-all.
  revalidatePath("/", "layout");
  return NextResponse.json({ revalidated: true });
}
