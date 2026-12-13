# Reconciliation Engine

## Canonical Model

Both internal usage and Stripe usage are normalized into a canonical representation:

| Field | Description |
|-------|-------------|
| `organization_id` | Owning organization |
| `stripe_customer_id` | Stripe customer ID |
| `stripe_meter_id` | Stripe meter ID |
| `meter_event_name` | Meter event name |
| `bucket_start` | Bucket start (UTC) |
| `bucket_end` | Bucket end (UTC) |
| `internal_quantity` | Internal usage quantity |
| `stripe_quantity` | Stripe recorded quantity |
| `delta_quantity` | `stripe_quantity - internal_quantity` |
| `absolute_delta` | `abs(delta_quantity)` |
| `variance_percentage` | `absolute_delta / abs(internal_quantity) × 100` |
| `estimated_financial_impact` | Currency amount (where supported) |
| `reconciliation_status` | MATCHED, UNDER_RECORDED, OVER_RECORDED, etc. |
| `confidence` | Confidence score (0-100) |
| `stripe_retrieved_at` | When Stripe data was fetched |
| `reconciled_at` | When reconciliation completed |

## Aggregation Formulas

MeterGuard respects the Stripe meter's aggregation formula:

| Formula | Comparison Strategy |
|---------|---------------------|
| SUM | Add all usage quantities in the bucket |
| COUNT | Count the number of qualifying events |
| LAST | Use the final event value in the bucket |

Meters with unsupported formulas are flagged explicitly and excluded from financial impact calculations.

## Time-Window Normalization

- All timestamps normalized to UTC.
- Hourly and daily buckets supported.
- Configurable reconciliation grace period for eventually-consistent Stripe data.
- Buckets within the grace period are marked PROVISIONAL.

## Status Classification

| Status | Meaning |
|--------|---------|
| MATCHED | Internal and Stripe quantities match |
| UNDER_RECORDED | Stripe recorded less than internal |
| OVER_RECORDED | Stripe recorded more than internal |
| MISSING_INTERNAL_DATA | Stripe has usage, internal has none |
| MISSING_STRIPE_DATA | Internal has usage, Stripe has none |
| PROVISIONAL | Within grace period, data may change |
| PENDING | Reconciliation not yet run |
| UNSUPPORTED_CONFIGURATION | Meter formula not supported |
| API_ERROR | Stripe API call failed |
| INVESTIGATION_REQUIRED | Manual review needed |

## Financial Impact

Financial impact is calculated only for pricing models the engine can faithfully reproduce (simple unit pricing). For tiered, graduated, or volume pricing:

- Quantity variance is displayed
- Financial impact is shown as "not available"
- An explanation is provided

## Variance Calculation

```
delta_quantity = stripe_quantity - internal_quantity
absolute_delta = abs(delta_quantity)

If internal_quantity == 0 AND stripe_quantity == 0:
  variance_percentage = 100% (perfect parity)
If internal_quantity == 0 AND stripe_quantity > 0:
  variance_percentage = null (exceptional state)
Otherwise:
  variance_percentage = (absolute_delta / abs(internal_quantity)) * 100
```

Sign convention:
- Negative delta: Stripe recorded less than internal
- Positive delta: Stripe recorded more than internal