/* AI-200 blueprint. Source: Microsoft Learn study guide for Exam AI-200
   (page "Last updated 2026-10-30", checked 2026-12-09). No scheduled
   skills-measured update was listed on that date. */
window.AI200 = window.AI200 || {};
AI200.meta = {
  exam: "AI-200",
  title: "Developing AI Cloud Solutions on Azure",
  credential: "Microsoft Certified: Azure AI Cloud Developer Associate",
  guideUrl: "https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-200",
  examUrl: "https://learn.microsoft.com/en-us/credentials/certifications/azure-ai-cloud-developer-associate/",
  guideUpdated: "2026-10-30",
  checked: "2026-12-09",
  facts: [
    "Passing score: 700 (scaled score, not a percentage).",
    "Exam time: 120 minutes, proctored.",
    "Audience profile lists Python programming, Azure SDKs, data services, messaging and eventing, vector databases, containers, and monitoring.",
    "Most questions cover generally available (GA) features; commonly used Preview features may appear."
  ]
};
AI200.domains = [
  { id: "D1", name: "Develop containerized solutions on Azure", short: "Containers", min: 20, max: 25,
    objectives: [
      { id: "1.1", name: "Implement container application hosting", skills: [
        { id: "1.1a", name: "Build, store, version, and manage container images by using Azure Container Registry" },
        { id: "1.1b", name: "Build and run images by using Azure Container Registry Tasks" },
        { id: "1.1c", name: "Deploy containers to Azure App Service, including environment variables and secrets" } ] },
      { id: "1.2", name: "Implement container-orchestrated solutions", skills: [
        { id: "1.2a", name: "Deploy applications to Azure Container Apps, including environment configuration and revision management" },
        { id: "1.2b", name: "Implement event-driven scaling by using KEDA in Container Apps" },
        { id: "1.2c", name: "Deploy and manage applications to AKS by using manifest files" },
        { id: "1.2d", name: "Monitor and troubleshoot AKS and Container Apps (logs, events, connectivity)" } ] } ] },
  { id: "D2", name: "Develop AI solutions by using Azure data management services", short: "Data for AI", min: 25, max: 30,
    objectives: [
      { id: "2.1", name: "Develop AI solutions by using Azure Cosmos DB for NoSQL", skills: [
        { id: "2.1a", name: "Connect by using the SDK and run queries" },
        { id: "2.1b", name: "Optimize query performance and RU consumption (indexing policies, consistency levels)" },
        { id: "2.1c", name: "Store embeddings and run vector similarity search" },
        { id: "2.1d", name: "Implement a change feed processor" } ] },
      { id: "2.2", name: "Develop AI solutions by using Azure Database for PostgreSQL", skills: [
        { id: "2.2a", name: "Connect and query by using SDKs" },
        { id: "2.2b", name: "Model schemas: tables and data types" },
        { id: "2.2c", name: "Indexing strategies: query latency and pgvector compute overhead" },
        { id: "2.2d", name: "Configure compute, memory, and storage for vector workloads" },
        { id: "2.2e", name: "Vector similarity search and RAG with metadata filters" },
        { id: "2.2f", name: "Connection optimization for throughput and latency" } ] },
      { id: "2.3", name: "Integrate Azure Managed Redis in AI solutions", skills: [
        { id: "2.3a", name: "Data operations: caching, expiration, invalidation" },
        { id: "2.3b", name: "Vector indexing for similarity search" } ] } ] },
  { id: "D3", name: "Connect to and consume Azure services", short: "Messaging & Functions", min: 20, max: 25,
    objectives: [
      { id: "3.1", name: "Develop event- and message-based AI solutions", skills: [
        { id: "3.1a", name: "Azure Service Bus: queues, topics, subscriptions, dead-letter handling" },
        { id: "3.1b", name: "Azure Event Grid: filters, custom events, retries" } ] },
      { id: "3.2", name: "Develop and implement Azure Functions", skills: [
        { id: "3.2a", name: "Build serverless APIs with triggers and bindings" },
        { id: "3.2b", name: "Configure and deploy function apps" } ] } ] },
  { id: "D4", name: "Secure, monitor, and troubleshoot Azure solutions", short: "Secure & Monitor", min: 20, max: 25,
    objectives: [
      { id: "4.1", name: "Implement secure Azure solutions", skills: [
        { id: "4.1a", name: "Secure secrets with Azure Key Vault, including rotation and retrieval" },
        { id: "4.1b", name: "Store and retrieve configuration with Azure App Configuration" } ] },
      { id: "4.2", name: "Monitor and troubleshoot Azure solutions", skills: [
        { id: "4.2a", name: "Trace distributed systems by using OpenTelemetry SDKs" },
        { id: "4.2b", name: "Write KQL queries to analyze logs and metrics" } ] } ] }
];
AI200.questions = [];
AI200.cards = [];
AI200.cases = {};
AI200.q = function (o) { AI200.questions.push(o); };
AI200.card = function (o) { AI200.cards.push(o); };
/* Doc link shorthand */
AI200.L = function (path) { return "https://learn.microsoft.com/en-us/" + path; };
