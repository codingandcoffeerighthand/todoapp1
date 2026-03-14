# OpenObserve dashboards

## Import

1. Mở OpenObserve UI: http://localhost:5080 (sau khi `docker compose up`).
2. Vào **Dashboards** → **Import** (hoặc **Import Layout**).
3. Chọn file `todoapp-dashboard.json` để upload.

Nếu Import chỉ chấp nhận file export từ OpenObserve, tạo dashboard mới thủ công rồi thêm các panel với PromQL bên dưới.

## Metrics từ TodoApp (OTLP)

App gửi các metrics sau (qua sidecar → OpenObserve):

| Metric | Type | Mô tả |
|--------|------|--------|
| `todoapp_http_requests_total` | Counter | Số request theo method, route, status |
| `todoapp_http_request_duration_ms` | Histogram | Thời gian xử lý request (ms) |
| `todoapp_domain_events_total` | Counter | Số domain events theo type |

Tên metric trong OpenObserve có thể có prefix/namespace tùy stream (ví dụ `default`). Kiểm tra **Metrics** trong OpenObserve để xem tên chính xác.

## PromQL gợi ý cho panels

- **Request rate (req/s):**  
  `sum(rate(todoapp_http_requests_total[5m])) by (http_route)`

- **Request duration p99 (ms):**  
  `histogram_quantile(0.99, sum(rate(todoapp_http_request_duration_ms_bucket[5m])) by (le, http_route))`

- **Domain events by type:**  
  `sum(increase(todoapp_domain_events_total[1h])) by (event_type)`

- **HTTP status:**  
  `sum(increase(todoapp_http_requests_total[5m])) by (http_status_code)`

Sau khi có data, tạo panel **Metrics** (stream: default), chọn **PromQL** và nhập query trên.

---

## Traces – Span errors (panel chỉ hiện khi error > 100)

Query traces lỗi (stream `default`, span_status = ERROR):

```sql
SELECT histogram(_timestamp) AS "x_axis_1", count(_timestamp) AS "y_axis_1"
FROM "default"
WHERE span_status IN ('ERROR')
GROUP BY x_axis_1
ORDER BY x_axis_1
```

**Chỉ có kết quả khi error > 100:** Thường do cài đặt panel (threshold/min) hoặc bucket histogram quá lớn.

- **Cách 1:** Vào **Edit panel** → **Config** / **Options** → tìm **Minimum value**, **Threshold** hoặc **Show when empty** → đặt minimum = **0** và bật kiểu “show line/bar even when 0”.
- **Cách 2:** Giảm kích thước bucket histogram (trong query hoặc trong panel: giảm interval, ví dụ 1m thay vì 1h) để các khoảng có ít lỗi vẫn có cột/điểm.
- **Cách 3:** Thử query đơn giản hơn (count theo phút, không dùng histogram) để luôn thấy số lỗi:
  ```sql
  SELECT date_trunc('minute', _timestamp) AS "minute", count(*) AS "errors"
  FROM "default"
  WHERE span_status IN ('ERROR')
  GROUP BY minute
  ORDER BY minute
  ```
  (Tên hàm date trunc có thể khác tùy OpenObserve, xem doc Query.)
