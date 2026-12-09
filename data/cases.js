/* Short case studies. Each question that uses a case repeats the exhibit. */
AI200.cases = {
  tailspin: {
    title: "Tailspin Support Copilot",
    body: [
      "Tailspin builds a support assistant in Python. It has two containers: `answer-api` (a FastAPI web API that listens on port 8000) and `doc-ingest` (a background worker).",
      "Images are stored in one Azure Container Registry, `tailspinacr` (Standard tier, East US).",
      "Both containers run in one Azure Container Apps environment, `cae-prod`. `answer-api` uses external ingress. `doc-ingest` has no ingress and reads jobs from the Azure Service Bus queue `ingest-jobs`.",
      "Jobs arrive in bursts of thousands after a product release, then the queue stays empty for days.",
      "Requirements: **R1** No registry passwords or connection strings in any app configuration. **R2** Every production deployment must point to the exact image that passed testing. **R3** A new `answer-api` version must receive 10% of user traffic before full rollout. **R4** `doc-ingest` must not incur usage charges while the queue is empty."
    ]
  },
  fabrikam: {
    title: "Fabrikam Contract Q&A",
    body: [
      "Fabrikam answers questions about customer contracts by using retrieval-augmented generation (RAG).",
      "Chunks are stored in Azure Database for PostgreSQL flexible server (General Purpose, 4 vCores) in table `chunks(id bigint, tenant_id int, doc_type text, published date, body text, embedding vector(1536))`. The table holds about 4 million rows and grows by 50,000 rows a day.",
      "Every query filters on `tenant_id`. There are 400 tenants. The largest tenant owns about 30% of the rows; most tenants own fewer than 0.1%.",
      "The Python API runs in Azure Container Apps with up to 40 replicas. Each replica keeps its own client-side pool of 20 connections.",
      "Chat history is stored in Azure Cosmos DB for NoSQL, container `conversations`, partition key `/userId`. Azure Managed Redis caches recent answers."
    ]
  },
  contoso: {
    title: "Contoso Claims Intake",
    body: [
      "A mobile app uploads claim photos to the Blob Storage container `claims-raw`. Uploads use paths such as `claims-raw/blobs/{claimId}/{photo}.jpg`. The app also writes small `.json` manifests to the same folders.",
      "A Python function app on the Flex Consumption plan extracts damage details with an AI model and publishes one message per extracted item to the Service Bus topic `claims`.",
      "Subscriptions: `fraud` must receive only messages whose application property `amount` is greater than 10000. `payments` must receive only messages whose `status` property equals `approved`. `audit` receives everything.",
      "Messages for one claim must be processed in the order they were sent. Different claims can be processed in parallel.",
      "Security rule: no keys or connection strings may be stored in app settings."
    ]
  },
  northwind: {
    title: "Northwind Assist operations",
    body: [
      "Northwind Assist has three Python services: `web` (Azure App Service), `orchestrator` (Azure Container Apps), and `retriever` (Azure Functions).",
      "All three export telemetry to one workspace-based Application Insights resource by using the Microsoft OpenTelemetry Distro.",
      "Secrets live in the key vault `kv-nw`, which uses the Azure RBAC permission model. A storage account access key used by `retriever` must be rotated every 60 days without downtime.",
      "Settings live in the App Configuration store `appcs-nw`. Each setting exists twice: once with label `dev` and once with label `prod`.",
      "Operations wants to find slow requests by service and follow one user request across all three services."
    ]
  }
};
