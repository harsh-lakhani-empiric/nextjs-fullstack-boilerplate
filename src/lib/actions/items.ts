"use server";

import { addItemForCurrentUser } from "@/lib/dal/items";
import { toErrorResponse } from "@/lib/errors";

export type AddItemResult =
  | { ok: true; item: { id: string; title: string } }
  | { ok: false; error: string };

export async function addItemAction(
  _prevState: AddItemResult | null,
  formData: FormData,
): Promise<AddItemResult> {
  const title = formData.get("title");
  if (typeof title !== "string" || title.trim().length === 0) {
    return { ok: false, error: "Title is required." };
  }

  try {
    const item = await addItemForCurrentUser(title.trim());
    return { ok: true, item: { id: item.id, title: item.title } };
  } catch (error) {
    const { body } = toErrorResponse(error);
    return { ok: false, error: body.error.message };
  }
}
