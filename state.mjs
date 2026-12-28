import { getStore } from "@netlify/blobs";

export default async (req) => {
  const k = new URL(req.url).searchParams.get("k") || "";
  if (!/^mlrank[a-z0-9]{1,40}$/.test(k)) return new Response("bad key", { status: 400 });
  const store = getStore({ name: "mlrank", consistency: "strong" });
  if (req.method === "POST") {
    const body = await req.text();
    if (body.length > 2000) return new Response("too big", { status: 413 });
    try { JSON.parse(body); } catch { return new Response("bad data", { status: 400 }); }
    await store.set(k, body);
    return new Response("ok");
  }
  return new Response((await store.get(k)) || "{}", {
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
};

export const config = { path: "/api/state" };
