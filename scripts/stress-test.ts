/**
 * Stress test: 10 users gọi API ngẫu nhiên cùng lúc, liên tục trong 30 phút.
 * Chạy: npm run stress-test (10 phút) hoặc npm run stress-test:30m (30 phút).
 * Cần API đang chạy tại BASE_URL.
 */
const BASE_URL = process.env.BASE_URL ?? "http://localhost:3000";
const NUM_USERS = 10;
const DURATION_MINUTES = Math.max(
  1,
  parseInt(process.env.STRESS_DURATION_MINUTES ?? "10", 10)
);
const DURATION_MS = DURATION_MINUTES * 60 * 1000;

type ActionResult = {
  endpoint: string;
  method: string;
  status: number;
  latencyMs: number;
  ok: boolean;
};

const results: ActionResult[] = [];
const todoIds: string[] = [];
let stopped = false;

function record(r: ActionResult) {
  results.push(r);
}

async function randomAction(): Promise<void> {
  const id =
    todoIds.length > 0
      ? todoIds[Math.floor(Math.random() * todoIds.length)]
      : "00000000-0000-0000-0000-000000000000";

  const actions: (() => Promise<void>)[] = [
    async () => {
      const start = performance.now();
      const res = await fetch(`${BASE_URL}/health`);
      record({
        endpoint: "/health",
        method: "GET",
        status: res.status,
        latencyMs: Math.round(performance.now() - start),
        ok: res.status === 200,
      });
    },
    async () => {
      const start = performance.now();
      const res = await fetch(`${BASE_URL}/todos`);
      const latencyMs = Math.round(performance.now() - start);
      record({
        endpoint: "/todos",
        method: "GET",
        status: res.status,
        latencyMs,
        ok: res.status === 200,
      });
      if (res.ok) {
        try {
          const body = (await res.json()) as { id: string }[];
          for (const t of body)
            if (t?.id && !todoIds.includes(t.id)) todoIds.push(t.id);
        } catch {}
      }
    },
    async () => {
      const start = performance.now();
      const res = await fetch(`${BASE_URL}/todos/${id}`);
      record({
        endpoint: `/todos/${id}`,
        method: "GET",
        status: res.status,
        latencyMs: Math.round(performance.now() - start),
        ok: res.status === 200,
      });
    },
    async () => {
      const start = performance.now();
      const res = await fetch(`${BASE_URL}/todos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: `Stress ${Date.now()}`,
          description: null,
        }),
      });
      const latencyMs = Math.round(performance.now() - start);
      record({
        endpoint: "/todos",
        method: "POST",
        status: res.status,
        latencyMs,
        ok: res.status === 201,
      });
      if (res.ok) {
        try {
          const body = (await res.json()) as { id?: string };
          if (body?.id && !todoIds.includes(body.id)) todoIds.push(body.id);
        } catch {}
      }
    },
    async () => {
      const start = performance.now();
      const res = await fetch(`${BASE_URL}/todos/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "in_progress" }),
      });
      record({
        endpoint: `/todos/${id}`,
        method: "PATCH",
        status: res.status,
        latencyMs: Math.round(performance.now() - start),
        ok: res.status === 200,
      });
    },
    async () => {
      const start = performance.now();
      const res = await fetch(`${BASE_URL}/todos/${id}`, { method: "DELETE" });
      record({
        endpoint: `/todos/${id}`,
        method: "DELETE",
        status: res.status,
        latencyMs: Math.round(performance.now() - start),
        ok: res.status === 200,
      });
      if (res.ok) {
        const idx = todoIds.indexOf(id);
        if (idx >= 0) todoIds.splice(idx, 1);
      }
    },
  ];

  const fn = actions[Math.floor(Math.random() * actions.length)];
  await fn();
}

async function runUser(userId: number): Promise<void> {
  const endAt = Date.now() + DURATION_MS;
  while (!stopped && Date.now() < endAt) {
    try {
      await randomAction();
    } catch (e) {
      record({
        endpoint: "(error)",
        method: "-",
        status: 0,
        latencyMs: 0,
        ok: false,
      });
    }
  }
}

function printSummary() {
  const total = results.length;
  const ok = results.filter((r) => r.ok).length;
  const latencies = results.map((r) => r.latencyMs).filter((n) => n > 0);
  const avg =
    latencies.length > 0
      ? Math.round(
          latencies.reduce((a, b) => a + b, 0) / latencies.length
        )
  : 0;
  const sorted = [...latencies].sort((a, b) => a - b);
  const p99 =
    sorted.length > 0
      ? sorted[Math.min(sorted.length - 1, Math.ceil(sorted.length * 0.99) - 1)]
      : 0;

  console.log("\n--- Stress test kết thúc ---");
  console.log(`Thời gian: ${DURATION_MINUTES} phút | Users: ${NUM_USERS}`);
  console.log(`Tổng request: ${total} | OK: ${ok} | Fail: ${total - ok}`);
  console.log(`Latency avg: ${avg} ms | p99: ${p99} ms`);
}

async function main() {
  console.log(
    `Stress test: ${NUM_USERS} users, API ngẫu nhiên cùng lúc, ${DURATION_MINUTES} phút.`
  );
  console.log(`BASE_URL=${BASE_URL}`);
  console.log("Bắt đầu...\n");

  const endAt = Date.now() + DURATION_MS;
  const runners = Array.from({ length: NUM_USERS }, (_, i) => runUser(i));
  await Promise.all(runners);
  stopped = true;

  printSummary();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
