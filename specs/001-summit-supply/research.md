# Summit Supply | Architecture decisions and research

December 12, 2026 · Feature 001-summit-supply · Planning evidence only

## Local design

```mermaid
flowchart TD
    UI[React storefront] -->|Product lookups| I[Inventory FastAPI]
    UI -->|Preview and submit| O[Order FastAPI]
    I -->|Read| D[(SQLite)]
    O -->|Read and commit checkout| D
```

Independent processes share one schema so stock deductions and orders can commit together. A separate inventory write over HTTP would require recovery if the order write failed. SQLite suits the local demonstration but limits simultaneous writers. Conditional updates protect stock, while unique submission keys prevent a lost response from creating a second order. Test those cases separately. See decisions 1–9 in [the plan](plan.md) for implementation constraints.

## Proposed AWS mapping

```mermaid
flowchart TD
    B[Browser] --> C[CloudFront with AWS WAF]
    C -->|Static assets and photos| S[Private S3 origin]
    C -->|Uncached API requests| G[API Gateway]
    G -->|Products| I[Inventory Lambda]
    G -->|Orders and previews| O[Order Lambda]
    I --> P[RDS Proxy]
    O --> P
    P --> D[(RDS PostgreSQL)]
```

Use separate CloudFront behaviors for static content and /api/*, forwarding query parameters and the Idempotency-Key header. Only storefront routes should fall back to index.html. Keep API errors intact. Separate Lambda integrations let the two workloads scale independently. Adapt FastAPI to the API Gateway event and response format and verify the existing REST contract before switching traffic.

Place database connections in a VPC with security groups limiting access to the proxy and database. Use distinct IAM roles, read-only inventory database privileges and narrowly scoped order writes. Protect proxy credentials with Secrets Manager. Monitor errors, latency, throttling and database connections in CloudWatch. Exclude customer data, keys and payment details from logs.

Migrate the schema and seeds to PostgreSQL and recheck constraints, transaction rollback, lock behavior, duplicate retries and the final-unit race. Pooling limits connection pressure but does not remove contention on popular variants. Bound concurrency to database capacity. Budget for database and proxy capacity, storage, requests, logs and data transfer. Local grading needs no AWS account. No cloud deployment or performance measurements were performed.

## AWS documentation reviewed

- [CloudFront origins](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/DownloadDistS3AndCustomOrigins.html) covers S3 and API Gateway origins.
- [API Gateway Lambda integrations](https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-develop-integrations-lambda.html) describes route integration and event formats.
- [Lambda and RDS](https://docs.aws.amazon.com/lambda/latest/dg/services-rds.html) explains connection pooling and database connectivity.
