/**
 * OpenTelemetry: tracing, metrics, logs (export to sidecar via OTLP)
 * Logs: domain events → OpenObserve. Metrics: HTTP + domain events → OpenObserve.
 */
import { NodeSDK } from "@opentelemetry/sdk-node";
import { getNodeAutoInstrumentations } from "@opentelemetry/auto-instrumentations-node";
import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-http";
import { OTLPLogExporter } from "@opentelemetry/exporter-logs-otlp-http";
import { OTLPMetricExporter } from "@opentelemetry/exporter-metrics-otlp-http";
import { BatchLogRecordProcessor } from "@opentelemetry/sdk-logs";
import { PeriodicExportingMetricReader } from "@opentelemetry/sdk-metrics";
import { Resource } from "@opentelemetry/resources";

const endpoint = process.env.OTEL_EXPORTER_OTLP_ENDPOINT ?? "http://localhost:4318";

const metricReader = new PeriodicExportingMetricReader({
  exporter: new OTLPMetricExporter({ url: `${endpoint}/v1/metrics` }),
  exportIntervalMillis: 30_000, // 30s thay vì 10s → giảm số lần gửi metrics
  exportTimeoutMillis: 5_000,
});

const sdk = new NodeSDK({
  resource: new Resource({
    "service.name": process.env.OTEL_SERVICE_NAME ?? "api",
  }),
  traceExporter: new OTLPTraceExporter({ url: `${endpoint}/v1/traces` }),
  logRecordProcessors: [
    new BatchLogRecordProcessor(
      new OTLPLogExporter({ url: `${endpoint}/v1/logs` }),
      { scheduledDelayMillis: 1000 }
    ),
  ],
  metricReader,
  instrumentations: [getNodeAutoInstrumentations()],
});

sdk.start();
console.log("OpenTelemetry SDK started (traces + metrics + logs), exporting to", endpoint);
