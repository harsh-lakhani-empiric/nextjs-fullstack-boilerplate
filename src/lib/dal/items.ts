import "server-only";

export type Session = { userId: string };

// TODO: replace with a real session lookup once the auth module (registry step 12) is pulled in.
async function getSession(): Promise<Session> {
  return { userId: "demo-user" };
}

export type Item = { id: string; ownerId: string; title: string };

// TODO: replace with a real query once the db module (registry step 13, Drizzle) is pulled in.
const MOCK_ITEMS: Item[] = [
  { id: "1", ownerId: "demo-user", title: "First item" },
  { id: "2", ownerId: "someone-else", title: "Not yours" },
];

/**
 * Example DAL function: auth check -> ownership check -> data fetch. Reused by both Server
 * Components and Server Actions — neither should touch the "database" directly, always go
 * through a DAL function like this one.
 */
export async function getItemsForCurrentUser(): Promise<Item[]> {
  const session = await getSession();
  return MOCK_ITEMS.filter((item) => item.ownerId === session.userId);
}

export async function addItemForCurrentUser(title: string): Promise<Item> {
  const session = await getSession();
  const item: Item = { id: crypto.randomUUID(), ownerId: session.userId, title };
  MOCK_ITEMS.push(item);
  return item;
}
