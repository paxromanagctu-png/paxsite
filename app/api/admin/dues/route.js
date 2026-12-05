import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/records";
import { duesOverview } from "@/lib/dues";

// Monthly dues overview: the rates, and every member's balance.
export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;
  return NextResponse.json(await duesOverview());
}
