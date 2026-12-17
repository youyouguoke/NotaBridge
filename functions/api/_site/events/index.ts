interface D1DatabaseLike {
  prepare(query: string): D1PreparedStatementLike;
}

interface D1PreparedStatementLike {
  bind(...values: (string | null)[]): {
    run(): Promise<{ success: boolean }>;
  };
}

interface Env {
  DB?: D1DatabaseLike;
}

interface RequestLike {
  json(): Promise<unknown>;
}

interface ContextLike {
  request: RequestLike;
  env: Env;
}

const ALLOWED_NAMES = /^[a-z][a-z0-9_]{1,39}$/;
const WORKER_ONLY_NAMES = new Set([
  "purchase",
  "refund",
  "checkout_started",
  "checkout_completed",
]);

function randomHex(n: number): string {
  const bytes = new Uint8Array(n / 2);
  crypto.getRandomValues(bytes);
  let out = "";
  for (const b of bytes) out += b.toString(16).padStart(2, "0");
  return out;
}

export const onRequestPost = async ({ request, env }: ContextLike): Promise<Response> => {
  const db = env?.DB;
  // Measurement must never surface an error to the page: when storage is not
  // configured, drop the event silently instead of answering 503 (the browser
  // would otherwise log a failed resource request on /convert).
  if (!db) return new Response(null, { status: 204 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return new Response("invalid JSON body", { status: 400 });
  }
  if (typeof body !== "object" || body === null) {
    return new Response("invalid body", { status: 400 });
  }
  const { name, path, props, sid } = body as Record<string, unknown>;

  if (typeof name !== "string" || !ALLOWED_NAMES.test(name)) {
    return new Response("invalid name", { status: 400 });
  }
  if (WORKER_ONLY_NAMES.has(name)) {
    return new Response("refused", { status: 400 });
  }
  if (typeof path !== "string" || path.length === 0 || path.length > 512 || !path.startsWith("/")) {
    return new Response("invalid path", { status: 400 });
  }
  if (props !== undefined && (typeof props !== "object" || props === null || Array.isArray(props))) {
    return new Response("invalid props", { status: 400 });
  }
  if (sid !== undefined && sid !== null && typeof sid !== "string") {
    return new Response("invalid sid", { status: 400 });
  }

  const id = "evt_" + randomHex(16);
  const occurred_at = new Date().toISOString();
  const propsJson = props === undefined ? null : JSON.stringify(props);

  try {
    await db
      .prepare(
        "INSERT INTO shipsite_events (id, name, path, props, occurred_at, sid) VALUES (?1, ?2, ?3, ?4, ?5, ?6)"
      )
      .bind(id, name, path, propsJson, occurred_at, sid === undefined || sid === null ? null : sid)
      .run();
  } catch {
    // A failed insert drops this one event; answering 500 here would put a
    // failed resource load in the visitor's console on every page.
    return new Response(null, { status: 204 });
  }

  return new Response(null, { status: 200 });
};
