/**
 * OpenTelemetry metrics: HTTP requests, domain events, process RAM/CPU.
 * Export qua OTLP → sidecar → OpenObserve.
 * Lazy init meter để đảm bảo MeterProvider đã được SDK set trước khi tạo instruments.
 */
import { metrics } from "@opentelemetry/api";

function getMeter() {
  const m = metrics.getMeter("todoapp", "1.0");
  registerSystemMetrics();
  return m;
}

// --- Process RAM & CPU monitor (observable gauges) ---
let _systemMetricsRegistered = false;

function registerSystemMetrics() {
  if (_systemMetricsRegistered) return;
  _systemMetricsRegistered = true;
  const meter = metrics.getMeter("todoapp", "1.0");

  // RAM: heap used, heap total, RSS (resident set size)
  const memHeapUsed = meter.createObservableGauge(
    "todoapp_process_memory_heap_used_bytes",
    { description: "Process heap used (bytes)", unit: "bytes" }
  );
  memHeapUsed.addCallback((result) => {
    try {
      result.observe(process.memoryUsage().heapUsed);
    } catch (e) {
      console.error("[metrics] todoapp_process_memory_heap_used_bytes callback:", e);
    }
  });
  const memHeapTotal = meter.createObservableGauge(
    "todoapp_process_memory_heap_total_bytes",
    { description: "Process heap total (bytes)", unit: "bytes" }
  );
  memHeapTotal.addCallback((result) => {
    try {
      result.observe(process.memoryUsage().heapTotal);
    } catch (e) {
      console.error("[metrics] todoapp_process_memory_heap_total_bytes callback:", e);
    }
  });
  const memRss = meter.createObservableGauge(
    "todoapp_process_memory_rss_bytes",
    { description: "Process RSS - resident set size (bytes)", unit: "bytes" }
  );
  memRss.addCallback((result) => {
    try {
      result.observe(process.memoryUsage().rss);
    } catch (e) {
      console.error("[metrics] todoapp_process_memory_rss_bytes callback:", e);
    }
  });

  // CPU: thời gian dùng CPU tích lũy (user + system, microsecond)
  const cpuUser = meter.createObservableGauge(
    "todoapp_process_cpu_user_microseconds",
    { description: "Process CPU user time (cumulative, microseconds)", unit: "us" }
  );
  cpuUser.addCallback((result) => {
    try {
      result.observe(process.cpuUsage().user);
    } catch (e) {
      console.error("[metrics] todoapp_process_cpu_user_microseconds callback:", e);
    }
  });
  const cpuSystem = meter.createObservableGauge(
    "todoapp_process_cpu_system_microseconds",
    { description: "Process CPU system time (cumulative, microseconds)", unit: "us" }
  );
  cpuSystem.addCallback((result) => {
    try {
      result.observe(process.cpuUsage().system);
    } catch (e) {
      console.error("[metrics] todoapp_process_cpu_system_microseconds callback:", e);
    }
  });

  // CPU usage % (xấp xỉ): đo delta mỗi ~1s, lưu vào biến cho gauge đọc
  let lastCpuPercent = 0;
  let lastCpu = process.cpuUsage();
  const cpuIntervalMs = 1000;
  setInterval(() => {
    try {
      const delta = process.cpuUsage(lastCpu);
      lastCpu = process.cpuUsage();
      const totalMicros = delta.user + delta.system;
      lastCpuPercent = (totalMicros / (cpuIntervalMs * 1000)) * 100; // % của 1 core
    } catch (_) {
      lastCpuPercent = 0;
    }
  }, cpuIntervalMs);
  const cpuUsagePercent = meter.createObservableGauge(
    "todoapp_process_cpu_usage_percent",
    { description: "Process CPU usage (approx % of one core)", unit: "%" }
  );
  cpuUsagePercent.addCallback((result) => {
    try {
      result.observe(lastCpuPercent);
    } catch (e) {
      console.error("[metrics] todoapp_process_cpu_usage_percent callback:", e);
    }
  });
}

/** Gọi khi khởi động app để đăng ký RAM/CPU gauges ngay, không chờ request đầu tiên. */
export function initSystemMetrics(): void {
  registerSystemMetrics();
}

let _httpRequestsCounter: ReturnType<ReturnType<typeof getMeter>["createCounter"]> | null = null;
let _httpRequestDurationHistogram: ReturnType<ReturnType<typeof getMeter>["createHistogram"]> | null = null;
let _domainEventsCounter: ReturnType<ReturnType<typeof getMeter>["createCounter"]> | null = null;

function httpRequestsCounter() {
  if (!_httpRequestsCounter) {
    _httpRequestsCounter = getMeter().createCounter("todoapp_http_requests_total", {
      description: "Total HTTP requests",
    });
  }
  return _httpRequestsCounter;
}

function httpRequestDurationHistogram() {
  if (!_httpRequestDurationHistogram) {
    _httpRequestDurationHistogram = getMeter().createHistogram(
      "todoapp_http_request_duration_ms",
      { description: "HTTP request duration in milliseconds", unit: "ms" }
    );
  }
  return _httpRequestDurationHistogram;
}

function domainEventsCounter() {
  if (!_domainEventsCounter) {
    _domainEventsCounter = getMeter().createCounter("todoapp_domain_events_total", {
      description: "Total domain events",
    });
  }
  return _domainEventsCounter;
}

export function recordHttpRequest(opts: {
  method: string;
  route: string;
  statusCode: number;
  durationMs: number;
}): void {
  try {
    httpRequestsCounter().add(1, {
      "http.method": opts.method,
      "http.route": opts.route,
      "http.status_code": opts.statusCode,
    });
    httpRequestDurationHistogram().record(opts.durationMs, {
      "http.method": opts.method,
      "http.route": opts.route,
    });
  } catch (e) {
    console.error("[metrics] recordHttpRequest failed:", e);
  }
}

export function recordDomainEvent(eventType: string): void {
  try {
    domainEventsCounter().add(1, { "event.type": eventType });
  } catch (e) {
    console.error("[metrics] recordDomainEvent failed:", e);
  }
}
