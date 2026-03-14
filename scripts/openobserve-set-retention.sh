#!/usr/bin/env bash
# Đặt retention theo stream: metrics 1 ngày, logs 30 ngày.
# Chạy sau khi docker compose up: ./scripts/openobserve-set-retention.sh
# Cần: curl, jq, base64. Auth: OPENOBSERVE_USER:OPENOBSERVE_PASSWORD hoặc mặc định root@example.com:Complexpass123

set -e
BASE_URL="${OPENOBSERVE_URL:-http://localhost:5080}"
ORG="${OPENOBSERVE_ORG:-default}"
USER="${OPENOBSERVE_USER:-root@example.com}"
PASS="${OPENOBSERVE_PASSWORD:-Complexpass123}"
METRICS_RETENTION_DAYS="${OPENOBSERVE_METRICS_RETENTION_DAYS:-1}"
LOGS_RETENTION_DAYS="${OPENOBSERVE_LOGS_RETENTION_DAYS:-30}"
TRACES_RETENTION_DAYS="${OPENOBSERVE_TRACES_RETENTION_DAYS:-7}"

# OpenObserve API minimum data_retention = 3 days; nếu đặt 1 sẽ bị lỗi, dùng 3
if [ "$METRICS_RETENTION_DAYS" -lt 3 ]; then
  METRICS_RETENTION_DAYS=3
fi

AUTH=$(echo -n "$USER:$PASS" | base64 | tr -d '\n')
API="$BASE_URL/api/$ORG"

echo "OpenObserve: $BASE_URL, org=$ORG"
echo "Retention: metrics=${METRICS_RETENTION_DAYS}d, logs=${LOGS_RETENTION_DAYS}d, traces=${TRACES_RETENTION_DAYS}d"
echo ""

for type in metrics logs traces; do
  # GET /api/{org}/streams?type=metrics|logs|traces
  resp=$(curl -s -H "Authorization: Basic $AUTH" "$API/streams?fetchSchema=false&type=$type")
  names=$(echo "$resp" | jq -r '.list[]?.name // empty')
  if [ -z "$names" ]; then
    echo "[$type] Không có stream nào."
    continue
  fi
  case "$type" in
    metrics) days=$METRICS_RETENTION_DAYS ;;
    logs)    days=$LOGS_RETENTION_DAYS ;;
    traces)  days=$TRACES_RETENTION_DAYS ;;
    *)       days=7 ;;
  esac
  for name in $names; do
    # PUT /api/{org}/streams/{stream_name}/settings
    code=$(curl -s -o /dev/null -w "%{http_code}" -X PUT -H "Authorization: Basic $AUTH" -H "Content-Type: application/json" \
      -d "{\"data_retention\": $days}" "$API/streams/$name/settings")
    if [ "$code" = "200" ]; then
      echo "[$type] $name -> ${days} ngày (OK)"
    else
      echo "[$type] $name -> ${days} ngày (HTTP $code)"
    fi
  done
done
echo "Xong."
