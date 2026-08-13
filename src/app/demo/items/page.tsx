import { getItemsForCurrentUser } from "@/lib/dal/items";
import { buildMetadata } from "@/lib/metadata";
import { AddItemForm } from "./add-item-form";

export const metadata = buildMetadata({ title: "Items demo", path: "/demo/items" });

export default async function ItemsDemo() {
  const items = await getItemsForCurrentUser();

  return (
    <div style={{ padding: "3rem" }}>
      <h1>Items (DAL + Server Action demo)</h1>
      <ul>
        {items.map((item) => (
          <li key={item.id}>{item.title}</li>
        ))}
      </ul>
      <AddItemForm />
    </div>
  );
}
