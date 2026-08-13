import { NextResponse } from "next/server";
import { getItemsForCurrentUser } from "@/lib/dal/items";

// Public-endpoint pattern: no auth check here (the DAL's own session check runs regardless).
// GET Route Handlers default to no-store/dynamic in Next.js 16 — caching is opt-in
// (export const dynamic = "force-static" + a revalidate value if you want it cached).
export async function GET() {
  const items = await getItemsForCurrentUser();
  return NextResponse.json({ items });
}
