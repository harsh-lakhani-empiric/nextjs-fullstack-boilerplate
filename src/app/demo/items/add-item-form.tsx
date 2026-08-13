"use client";

import { useActionState } from "react";
import { addItemAction } from "@/lib/actions/items";

export function AddItemForm() {
  const [state, formAction, isPending] = useActionState(addItemAction, null);

  return (
    <form action={formAction} style={{ display: "flex", gap: "0.5rem" }}>
      <input name="title" placeholder="New item title" disabled={isPending} />
      <button type="submit" disabled={isPending}>
        {isPending ? "Adding…" : "Add"}
      </button>
      {state?.ok === true && <p>Added: {state.item.title}</p>}
      {state?.ok === false && <p role="alert">{state.error}</p>}
    </form>
  );
}
