import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/records";
import { logActivity } from "@/lib/activity";
import { INCOME_CATEGORIES, EXPENSE_CATEGORIES, categoryLabel } from "@/lib/financeCategories";

// POST { kind: INCOME|EXPENSE, category, amount, date: YYYY-MM-DD, description }
export async function POST(request) {
  const { session, error } = await requireAdmin();
  if (error) return error;

  const body = await request.json().catch(() => ({}));
  const errors = {};
  const kind = body.kind === "EXPENSE" ? "EXPENSE" : body.kind === "INCOME" ? "INCOME" : null;
  if (!kind) errors.kind = "Choose money in or money out.";
  const categories = kind === "EXPENSE" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
  if (!categories[body.category]) errors.category = "Choose a category.";

  const raw = String(body.amount ?? "").trim().replace(/,/g, "");
  const amount = Number(raw);
  if (!/^\d+(\.\d{1,2})?$/.test(raw) || amount <= 0 || amount > 1_000_000)
    errors.amount = "Enter an amount in GHS, e.g. 250 or 250.50.";

  const date = /^\d{4}-\d{2}-\d{2}$/.test(body.date || "") ? new Date(`${body.date}T00:00:00Z`) : null;
  if (!date || isNaN(date)) errors.date = "Choose the date.";
  else if (date > new Date()) errors.date = "The date can't be in the future.";
  else if (date.getUTCFullYear() < 2000) errors.date = "Please check the date.";

  const description = String(body.description || "").trim().replace(/\s+/g, " ");
  if (description.length < 2 || description.length > 200) errors.description = "Add a short description (up to 200 characters).";

  if (Object.keys(errors).length) return NextResponse.json({ errors }, { status: 400 });

  const entry = await prisma.financeEntry.create({
    data: { kind, category: body.category, amount, date, description, recordedById: session.user.id },
  });
  await logActivity(
    "FINANCE_RECORDED",
    `${kind === "INCOME" ? "Money in" : "Money out"}: GHS ${amount.toFixed(2)} · ${categoryLabel(kind, body.category)} · ${description} (${body.date})`,
    session.user.id
  );
  return NextResponse.json({ id: entry.id }, { status: 201 });
}
