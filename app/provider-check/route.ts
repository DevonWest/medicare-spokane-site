import { createHash, timingSafeEqual } from "node:crypto";

export const runtime = "nodejs";

// The worker and the two websites are released separately. Only serve the reviewed,
// self-contained page. Never run a carrier page or third-party script on this origin.
const uiHash = "0ca680d3244e13d918df60530cea96829728897d7c6b775cd3bc864ef4d71c5e";
const headers = {
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff",
  "Content-Security-Policy": "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; form-action 'none'; frame-ancestors 'none'; base-uri 'none'",
};
const fail = (status: number) => new Response(status === 404 ? "Not found" : "Directory unavailable", {status, headers});
const hash = (s: string) => createHash("sha256").update(s).digest();

async function token(origin: string, signal: AbortSignal) {
  const target = new URL("http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/identity");
  target.searchParams.set("audience", origin);
  const response = await fetch(target, {
    headers: { "Metadata-Flavor": "Google" }, redirect: "error", cache: "no-store", signal,
  });
  if (!response.ok) throw new Error("Identity unavailable");
  return (await response.text()).trim();
}

async function handle(req: Request) {
  const origin = process.env.PROVIDER_WORKER_ORIGIN ?? "";
  const key = process.env.PROVIDER_PILOT_KEY ?? "";
  if (process.env.NEXT_PUBLIC_PROVIDER_PILOT !== "true" ||
      !/^https:\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)?\.run\.app$/.test(origin) ||
      !/^[!-~]{32,128}$/.test(key) || new URL(req.url).search) return fail(404);
  const post = req.method === "POST";
  let body: string | undefined;
  if (post) {
    if (req.headers.get("content-type") !== "application/json" ||
        req.headers.get("sec-fetch-site") === "cross-site" ||
        !timingSafeEqual(hash(req.headers.get("x-pilot-key") ?? ""),hash(key))) return fail(403);
    const size = Number(req.headers.get("content-length"));
    if (!Number.isInteger(size) || size < 2 || size > 512) return fail(413);
    try {
      const raw = await req.text();
      if (Buffer.byteLength(raw) > 512) return fail(413);
      const data = JSON.parse(raw);
      // Reject unrelated payloads before making any authenticated request.
      if (!data || typeof data !== "object" || Array.isArray(data) ||
          Object.keys(data).some(k => !["family","given","npi","zip","network"].includes(k) ||
            typeof data[k] !== "string")) return fail(422);
      body = JSON.stringify(data);
    } catch { return fail(400); }
  }
  try {
    const signal = AbortSignal.any([req.signal, AbortSignal.timeout(post ? 84000 : 15000)]);
    const jwt = await token(origin, AbortSignal.any([signal, AbortSignal.timeout(3500)]));
    const upstream = await fetch(origin + "/provider-check", {
      method: req.method, body, redirect:"error", cache:"no-store", signal,
      headers: {Authorization: "Bearer " + jwt, "Content-Type":"application/json"},
    });
    if (!upstream.ok) return fail([422,429].includes(upstream.status) ? upstream.status : 503);
    if (post) return Response.json(await upstream.json(), {headers});
    const page = await upstream.text();
    if (hash(page).toString("hex") !== uiHash) return fail(503);
    return new Response(page,{headers:{...headers,"Content-Type":"text/html; charset=utf-8"}});
  } catch { return fail(503); }
}

export function GET(req: Request) { return handle(req); }
export function POST(req: Request) { return handle(req); }
