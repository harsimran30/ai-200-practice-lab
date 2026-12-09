/* Concept cards. Each card: rule, example, contrast, one official source, and a fresh transfer scenario (tr). */
(function () {
var L = AI200.L, card = AI200.card;
var K = function (page) { return "https://learn.microsoft.com/en-us/kusto/query/" + page + "?view=azure-monitor"; };

/* ===== Domain 1 ===== */
card({ id: "c-acr-tags", sk: "1.1a", title: "Unique tags for deployments",
  rule: "Deploy by a unique tag (build ID or digest), never by a stable tag like `latest`. Stable tags move; unique tags always mean the same image. Lock a deployed tag so nobody can overwrite it.",
  ex: "Pipeline pushes `api:20261209.4`; the Container App references exactly that tag. A restart pulls the tested bytes.",
  vs: "Stable tags (`api:1.4`, `latest`) are fine for base images you *want* to float, not for what production runs.",
  src: ["Image tag best practices", L("azure/container-registry/container-registry-image-tag-version")],
  tr: { s: "Two AKS nodes run the same Deployment, but one serves old behaviour after a node replacement. The manifest uses `image: myacr.azurecr.io/api:prod`.", ask: "What prevents this?",
    o: ["Reference a unique tag or digest per build and lock it", "Set `imagePullPolicy: Always` and keep `:prod`", "Push `:prod` twice to make sure it propagates", "Enable geo-replication"], a: 0,
    why: "`:prod` was re-pointed between pulls, so nodes ran different images. `Always` still pulls whatever `:prod` means *now*. A unique tag or digest pins the bytes." } });

card({ id: "c-acr-premium", sk: "1.1a", title: "ACR Premium features",
  rule: "Geo-replication, private endpoints, and the highest throughput need the **Premium** tier. Geo-replication keeps one login server name and routes pulls to the nearest replica.",
  ex: "Clusters in West Europe and East US pull from `contoso.azurecr.io`; each gets the local replica.",
  vs: "Basic/Standard: same features for push/pull and tasks, but no geo-replication or private link. Separate registries per region mean separate names and syncing.",
  src: ["Azure Container Registry service tiers", L("azure/container-registry/container-registry-skus")],
  tr: { s: "Security requires that the registry be reachable only from your virtual networks. The registry is Standard tier.", ask: "What must change first?",
    o: ["Upgrade the registry to Premium, then add a private endpoint", "Add a firewall rule on Standard", "Enable admin user and rotate its password", "Create a token with a scope map"], a: 0,
    why: "Private endpoints (Private Link) are a Premium feature. Tokens and admin user control *who*, not *from where*." } });

card({ id: "c-acr-purge-lock", sk: "1.1a", title: "Purge old images, lock the ones you need",
  rule: "`acr purge` (run as an ACR task, on demand or scheduled) deletes tags older than `--ago` that match a filter; `--untagged` also removes orphaned manifests so storage is freed. Locked images are skipped.",
  ex: "`acr purge --filter 'api:.*' --ago 30d --untagged` on a daily timer task.",
  vs: "Deleting only tags leaves manifests and their layers in storage.",
  src: ["Automatically purge images", L("azure/container-registry/container-registry-auto-purge")],
  tr: { s: "A nightly purge removes old tags, but registry storage keeps growing.", ask: "What is the most likely fix?",
    o: ["Add `--untagged` so orphaned manifests are deleted too", "Increase `--ago` to 90 days", "Lock all images", "Switch to Basic tier"], a: 0,
    why: "Untagging leaves manifests (and their layers) behind. `--untagged` deletes them." } });

card({ id: "c-acr-pull-identity", sk: "1.1a", title: "Pulling from ACR without passwords",
  rule: "Give the puller's managed identity **AcrPull** on the registry. For an outside party that needs one repository only, use a **token with a scope map**.",
  ex: "Container App with a user-assigned identity that has AcrPull; registry config names the identity, not a password.",
  vs: "Admin user = one shared full-access credential; avoid it. AcrPush/Contributor grant more than pull.",
  src: ["Pull images with a managed identity (Container Apps)", L("azure/container-apps/managed-identity-image-pull")],
  tr: { s: "A vendor must pull only `models/scorer` from your registry. They have no identity in your tenant.", ask: "What do you give them?",
    o: ["A token linked to a scope map with read on `models/scorer`", "The admin user credentials", "AcrPull on the registry for a guest user", "A SAS URL"], a: 0,
    why: "Tokens with scope maps give repository-level permissions without tenant identities. AcrPull on the registry covers every repository." } });

card({ id: "c-acr-task-types", sk: "1.1b", title: "Quick tasks vs multi-step tasks",
  rule: "`az acr build` is a quick task: build in Azure, push on success, no local Docker. A multi-step task (`acr-task.yaml`) runs `build`, `cmd`, and `push` steps in order and stops at the first failure.",
  ex: "Steps: build image → `cmd` run tests in it → push only if tests pass.",
  vs: "A quick task can't run a test container before pushing; a pipeline agent with Docker can, but needs Docker installed.",
  src: ["Multi-step tasks", L("azure/container-registry/container-registry-tasks-multi-step")],
  tr: { s: "You must build an image, run its unit tests inside it, and push only if tests pass, all in ACR without a build agent.", ask: "Which do you use?",
    o: ["A multi-step task with build, cmd, and push steps", "`az acr build` with `--no-push`", "`az acr import`", "A timer-triggered quick task"], a: 0,
    why: "Only multi-step tasks sequence build → test (cmd) → push with failure stopping the run." } });

card({ id: "c-acr-task-triggers", sk: "1.1b", title: "ACR task triggers",
  rule: "Tasks can trigger on source commits, on **base image updates**, and on a **schedule** (cron, UTC). Base-image tracking is automatic for images built from a Dockerfile.",
  ex: "Base image `python:3.12-slim` in your registry is updated → the app image rebuilds immediately.",
  vs: "Base images in public registries are polled (every 10–60 minutes), not pushed instantly.",
  src: ["Automate builds on base image update", L("azure/container-registry/container-registry-tasks-base-images")],
  tr: { s: "Security patches land in your internal base image several times a month. Every dependent app image must rebuild soon after.", ask: "What do you configure?",
    o: ["ACR tasks for each app image with base image update triggers", "A daily timer on each task", "A webhook to the CI system on every push", "Manual `az acr build` runs"], a: 0,
    why: "Base image triggers rebuild dependents when the base changes; a timer is either late or wasteful." } });

card({ id: "c-appsvc-port-env", sk: "1.1c", title: "App Service custom containers: port and settings",
  rule: "App settings become environment variables in the container. App Service assumes port 80; if the container listens on another port, set `WEBSITES_PORT`.",
  ex: "Gunicorn listens on 8000 → `WEBSITES_PORT=8000`.",
  vs: "EXPOSE in the Dockerfile doesn't tell App Service which port to route to; `WEBSITES_PORT` does.",
  src: ["Configure a custom container", L("azure/app-service/configure-custom-container")],
  tr: { s: "A container starts fine locally on port 5000 but App Service logs show the site timing out on warm-up.", ask: "What do you set?",
    o: ["`WEBSITES_PORT=5000`", "`PORT=80` in the Dockerfile", "Always On", "A health check path"], a: 0,
    why: "The front end probes the wrong port until `WEBSITES_PORT` names the listening port." } });

card({ id: "c-appsvc-kvref", sk: "1.1c", title: "App Service Key Vault references",
  rule: "Set an app setting to `@Microsoft.KeyVault(SecretUri=...)` (or VaultName/SecretName). App Service fetches it with the app's managed identity and injects the value. Without a version, it re-resolves on restart/config change or within 24 hours.",
  ex: "`DB_PASSWORD=@Microsoft.KeyVault(VaultName=kv1;SecretName=db)`; identity has Key Vault Secrets User.",
  vs: "A versioned reference never moves to new versions; a copied value never updates at all.",
  src: ["Use Key Vault references", L("azure/app-service/app-service-key-vault-references")],
  tr: { s: "A secret is rotated in Key Vault. The app setting references it without a version. The app must use the new value within minutes.", ask: "What do you do?",
    o: ["Trigger a restart or configuration change", "Wait — it updates instantly", "Redeploy the container image", "Add the version to the reference"], a: 0,
    why: "Unversioned references refresh on restart/config change or within 24 hours; a restart forces it now." } });

card({ id: "c-appsvc-slot-settings", sk: "1.1c", title: "Sticky (slot) settings",
  rule: "Mark a setting as **Deployment slot setting** to keep it with the slot during swaps. Everything else moves with the code.",
  ex: "Staging uses a test database connection that must never swap into production.",
  vs: "Non-sticky settings swap along with the app.",
  src: ["Set up staging environments", L("azure/app-service/deploy-staging-slots")],
  tr: { s: "After a swap, production starts writing to the staging queue.", ask: "What was missing?",
    o: ["The queue setting wasn't marked as a deployment slot setting", "Auto swap wasn't enabled", "The staging slot wasn't warmed up", "The swap needed preview mode"], a: 0,
    why: "Only sticky settings stay with their slot; the queue name travelled with the swap." } });

card({ id: "c-aca-revision-modes", sk: "1.2a", title: "Revision modes and traffic splitting",
  rule: "Single mode: the newest revision gets all traffic. **Multiple** mode: several revisions stay active and you set traffic weights (canary, blue-green).",
  ex: "`az containerapp ingress traffic set --revision-weight v1=90 v2=10`.",
  vs: "In single mode you can't split traffic; you'd need two apps.",
  src: ["Revisions in Azure Container Apps", L("azure/container-apps/revisions")],
  tr: { s: "You want to test a new revision with internal users only, using a stable URL, before it gets any public traffic.", ask: "What do you use?",
    o: ["Multiple revision mode, 0% weight on the new revision, and a revision label URL", "Single revision mode with a new image", "A second container app", "Scale the old revision to zero"], a: 0,
    why: "In multiple mode a revision can receive 0% weight while a label gives it its own URL." } });

card({ id: "c-aca-revision-scope", sk: "1.2a", title: "Revision-scope vs application-scope changes",
  rule: "Changes to `properties.template` (image, env vars, scale rules, containers) create a new revision. Changes to `properties.configuration` (ingress, secrets, registries, revision mode) apply to the app and don't create one.",
  ex: "Changing an env var → new revision. Changing a secret value → no new revision; restart to pick it up.",
  vs: "Secrets are read at container start, so a secret change needs a restart or new revision before code sees it.",
  src: ["Revisions in Azure Container Apps", L("azure/container-apps/revisions")],
  tr: { s: "You update the ingress target port only.", ask: "What happens?",
    o: ["The app's configuration updates; no new revision is created", "A new revision is created", "All revisions are deactivated", "The app is redeployed from source"], a: 0,
    why: "Ingress is application-scope configuration, not part of the revision template." } });

card({ id: "c-aca-ingress", sk: "1.2a", title: "Ingress and workload profiles",
  rule: "Internal ingress makes an app reachable only inside its environment (`http://<app-name>`). External ingress exposes it publicly. Workload profiles add Dedicated hardware (e.g. memory-optimized) alongside Consumption.",
  ex: "`api` external; `vector-svc` internal; the model server runs on a memory-optimized Dedicated profile.",
  vs: "Disabling ingress removes the HTTP endpoint entirely (fine for queue workers).",
  src: ["Ingress in Azure Container Apps", L("azure/container-apps/ingress-overview")],
  tr: { s: "A retrieval service must be callable by other apps in the environment but never from the internet.", ask: "How do you configure ingress?",
    o: ["Enable ingress with internal visibility", "Enable external ingress with IP restrictions", "Disable ingress", "Use a public load balancer"], a: 0,
    why: "Internal ingress gives an environment-only endpoint. Disabled ingress means no HTTP endpoint at all." } });

card({ id: "c-keda-rules", sk: "1.2b", title: "KEDA scale rules in Container Apps",
  rule: "A custom scale rule names a KEDA scaler type (e.g. `azure-servicebus`) and metadata such as `messageCount`. Desired replicas ≈ ceil(metric / target), bounded by min/max. Auth via secret or managed identity.",
  ex: "Queue length 230, `messageCount=50` → 5 replicas (if max ≥ 5).",
  vs: "HTTP scaling uses concurrent requests, not queue length.",
  src: ["Set scaling rules in Container Apps", L("azure/container-apps/scale-app")],
  tr: { s: "A worker processes a Service Bus queue. Each replica can handle 20 messages in flight. 300 messages are waiting; maxReplicas is 10.", ask: "How many replicas does the rule target?",
    o: ["10 (15 needed, capped at max)", "15", "20", "300"], a: 0,
    why: "300/20 = 15, but maxReplicas bounds it at 10." } });

card({ id: "c-aca-jobs", sk: "1.2b", title: "Container Apps jobs",
  rule: "Jobs run to completion: manual, scheduled (cron), or **event-driven** (KEDA scaler starts executions). Use them for finite work that must not be cut off by scale-in.",
  ex: "Each Service Bus message starts an execution that processes one long document then exits.",
  vs: "A container app (service) runs continuously and can be scaled in mid-task.",
  src: ["Jobs in Azure Container Apps", L("azure/container-apps/jobs")],
  tr: { s: "A nightly batch re-embeds documents and then stops.", ask: "Which resource fits?",
    o: ["A scheduled Container Apps job", "A container app with min replicas 1", "An event-driven job on HTTP", "A container app with a timer loop"], a: 0,
    why: "Finite, time-based work = scheduled job; no idle replica between runs." } });

card({ id: "c-keda-scale-zero", sk: "1.2b", title: "Scale to zero with event scalers",
  rule: "Event-driven scalers (queues, Kafka, etc.) can scale an app from 0 when work appears. Set `minReplicas: 0` and a custom rule for the event source.",
  ex: "Kafka scaler on topic `events`: lag appears → first replica starts.",
  vs: "With no rule that can see the event source, an app at 0 never wakes for that work.",
  src: ["Set scaling rules in Container Apps", L("azure/container-apps/scale-app")],
  tr: { s: "A queue worker should cost nothing when idle.", ask: "Which configuration?",
    o: ["minReplicas 0 with a queue-based scale rule", "minReplicas 1 with HTTP scaling", "minReplicas 0 with no rules", "A Dedicated workload profile"], a: 0,
    why: "Scale to zero requires a rule that can wake the app from the queue." } });

card({ id: "c-aks-manifests", sk: "1.2c", title: "Deployment + Service wiring",
  rule: "A Service routes to pods whose labels match its `selector`. `targetPort` must match the container port. `kubectl apply -f` creates or updates both.",
  ex: "Pods labelled `app: api` listen on 8000; Service selector `app: api`, port 80 → targetPort 8000.",
  vs: "A selector mismatch leaves the Service with no endpoints: it exists but sends traffic nowhere.",
  src: ["Deploy an application to AKS", L("azure/aks/learn/quick-kubernetes-deploy-cli")],
  tr: { s: "`kubectl get endpoints api` shows `<none>` although pods are Running.", ask: "What is most likely wrong?",
    o: ["Service selector doesn't match the pod labels", "The image tag is wrong", "The node pool is full", "The pod lacks a memory limit"], a: 0,
    why: "Empty endpoints with healthy pods = selector/label mismatch." } });

card({ id: "c-aks-acr-attach", sk: "1.2c", title: "AKS pulling from ACR",
  rule: "`az aks update --attach-acr <acr>` grants AcrPull to the cluster's **kubelet** identity on the registry. No image pull secrets needed.",
  ex: "Pods using `myacr.azurecr.io/api:...` pull after attach.",
  vs: "Workload identity is for pods calling Azure APIs, not for the node pulling images.",
  src: ["Authenticate with ACR from AKS", L("azure/aks/cluster-container-registry-integration")],
  tr: { s: "Pods show `ErrImagePull: unauthorized` for an ACR image.", ask: "What fixes it most simply?",
    o: ["Attach the registry to the cluster (AcrPull for the kubelet identity)", "Configure workload identity for the pod", "Enable the ACR admin user", "Make the registry public"], a: 0,
    why: "Image pulls use the kubelet identity, which needs AcrPull." } });

card({ id: "c-aks-workload-identity", sk: "1.2c", title: "AKS workload identity",
  rule: "Pod → Kubernetes service account (annotated with a client ID) → federated credential on a managed identity trusting the cluster OIDC issuer → Entra token. No secrets in the pod.",
  ex: "A pod reads Key Vault with `DefaultAzureCredential`; the identity has Key Vault Secrets User.",
  vs: "Kubelet identity is shared by the node; workload identity is per workload.",
  src: ["Workload identity overview", L("azure/aks/workload-identity-overview")],
  tr: { s: "Two pods on the same node need different Azure permissions.", ask: "What do you use?",
    o: ["Workload identity with a separate service account and managed identity per pod", "The kubelet identity with both roles", "A shared client secret in a Kubernetes secret", "Node-level managed identity"], a: 0,
    why: "Workload identity scopes permissions to a service account, so pods on one node can differ." } });

card({ id: "c-k8s-troubleshoot", sk: "1.2d", title: "Reading pod failures",
  rule: "`OOMKilled` → raise memory limit (and request). `CrashLoopBackOff` → read `kubectl logs --previous`. `Pending` → check `kubectl describe pod` events (resources, taints). No endpoints → selector mismatch.",
  ex: "Model load exceeds the 512Mi limit → OOMKilled → set limit 2Gi.",
  vs: "`kubectl logs` without `--previous` shows the new, still-starting container.",
  src: ["CrashLoopBackOff troubleshooting", L("troubleshoot/azure/azure-kubernetes/create-upgrade-delete/pod-stuck-crashloopbackoff-mode")],
  tr: { s: "A pod stays `Pending` for 10 minutes after a deployment.", ask: "What do you check first?",
    o: ["`kubectl describe pod` events (e.g. insufficient CPU, taints)", "`kubectl logs --previous`", "The Service selector", "The ACR purge task"], a: 0,
    why: "Pending means not scheduled; the scheduler's reason is in the pod events. There are no logs yet." } });

card({ id: "c-aca-log-tables", sk: "1.2d", title: "Container Apps diagnostics",
  rule: "Platform events (image pull, probes, scaling) → `ContainerAppSystemLogs_CL`; app stdout/stderr → `ContainerAppConsoleLogs_CL`. `az containerapp logs show` streams them; `az containerapp exec` opens a shell in a replica.",
  ex: "Revision fails to provision → query system logs by `RevisionName_s`.",
  vs: "Console logs only show what your code printed; a pull failure never reaches them.",
  src: ["Monitor logs in Container Apps", L("azure/container-apps/log-monitoring")],
  tr: { s: "A new revision never becomes healthy and the console log table has no rows for it.", ask: "Where do you look?",
    o: ["`ContainerAppSystemLogs_CL` for that revision", "`ContainerAppConsoleLogs_CL` again later", "AppRequests", "ACR task logs"], a: 0,
    why: "If the container never started, only system logs (pull/probe events) have the reason." } });

/* ===== Domain 2 ===== */
card({ id: "c-cosmos-point-read", sk: "2.1a", title: "Point reads",
  rule: "If you know `id` **and** partition key, use `read_item`. It's the cheapest, fastest read; no query engine.",
  ex: "`container.read_item(item=chat_id, partition_key=user_id)`.",
  vs: "`SELECT * FROM c WHERE c.id=@id` costs more RUs, and without the partition key fans out across partitions.",
  src: ["Quickstart: Azure Cosmos DB for NoSQL (Python)", L("azure/cosmos-db/quickstart-python")],
  tr: { s: "An API loads a profile by `userId`, which is both the `id` and the partition key, on every request.", ask: "Which call?",
    o: ["`read_item(item=userId, partition_key=userId)`", "`query_items('SELECT * FROM c WHERE c.id=@id')` with cross-partition enabled", "`read_all_items()` and filter in code", "A change feed lookup"], a: 0,
    why: "Known id + partition key = point read: one partition, lowest RU." } });

card({ id: "c-cosmos-sdk-connect", sk: "2.1a", title: "Cosmos DB client and data-plane RBAC",
  rule: "Create one `CosmosClient` per account per process and reuse it. For Entra auth, assign a Cosmos DB **data plane** role (Built-in Data Reader/Contributor) — Azure control-plane roles don't grant data access.",
  ex: "Module-level client with `DefaultAzureCredential`; identity has Built-in Data Contributor at account scope.",
  vs: "Creating a client per request wastes connections and metadata calls. `Contributor` manages the account but can't read items.",
  src: ["Cosmos DB data plane RBAC", L("azure/cosmos-db/how-to-connect-role-based-access-control")],
  tr: { s: "An app with Azure `Contributor` on the account gets 403 when reading items with Entra auth.", ask: "Why?",
    o: ["Data access needs a Cosmos DB data plane role assignment", "Contributor is read-only", "Entra auth isn't supported for NoSQL", "The client must be recreated per request"], a: 0,
    why: "Control-plane roles manage the resource; data plane roles are assigned inside Cosmos DB." } });

card({ id: "c-cosmos-indexing", sk: "2.1b", title: "Indexing policy",
  rule: "Default policy indexes every path. Exclude large unqueried properties to cut write RUs. Add **composite indexes** for `ORDER BY` on several properties.",
  ex: "Exclude `/rawText/?`; composite `[priority desc, createdAt desc]`.",
  vs: "A query that orders by two properties without a matching composite index fails.",
  src: ["Indexing policies", L("azure/cosmos-db/index-policy")],
  tr: { s: "Writes are expensive. Items include a 50-KB `transcript` field that is never filtered or sorted.", ask: "What reduces write cost?",
    o: ["Exclude `/transcript/?` from indexing", "Add a composite index on `transcript`", "Switch to Strong consistency", "Increase RU/s"], a: 0,
    why: "Every indexed path costs write RUs; excluding unused large paths reduces them." } });

card({ id: "c-cosmos-consistency", sk: "2.1b", title: "Consistency levels",
  rule: "**Session** (the most widely used level) guarantees read-your-own-writes for a client session at low cost. Stronger (Bounded Staleness, Strong) costs latency/RUs; weaker (Consistent Prefix, Eventual) allows stale reads.",
  ex: "A chat app shows a user their own message immediately → Session.",
  vs: "Strong is only needed when *all* readers must see the latest write globally.",
  src: ["Consistency levels", L("azure/cosmos-db/consistency-levels")],
  tr: { s: "Users must always see their own updates; other users may see them a moment later. Cost matters.", ask: "Which level?",
    o: ["Session", "Strong", "Eventual", "Bounded staleness"], a: 0,
    why: "Read-your-own-writes per client = Session; stronger levels add cost with no benefit here." } });

card({ id: "c-cosmos-vector-policy", sk: "2.1c", title: "Vector embedding policy",
  rule: "Define the vector path, `dataType`, `dimensions`, and `distanceFunction` in the container's **vector embedding policy**, then add a vector index for that path in the indexing policy.",
  ex: "`/embedding`, float32, 1536, cosine; `vectorIndexes: [{path:'/embedding', type:'diskANN'}]`.",
  vs: "Without the embedding policy, `VectorDistance` can't use a vector index.",
  src: ["Vector search in Cosmos DB for NoSQL", L("azure/cosmos-db/vector-search")],
  tr: { s: "Embeddings from a 3072-dimension model must be searchable with cosine similarity.", ask: "Where are dimensions and distance function declared?",
    o: ["The container's vector embedding policy", "Each query's SELECT clause", "The account's consistency settings", "A composite index"], a: 0,
    why: "The embedding policy declares type, dimensions and distance; the index policy adds the vector index." } });

card({ id: "c-cosmos-vector-index", sk: "2.1c", title: "Vector index types and queries",
  rule: "`flat` = exact, small vector counts. `quantizedFlat` = compressed brute force. `diskANN` = graph ANN for large scale. Query with `ORDER BY VectorDistance(...)` and `TOP k`.",
  ex: "`SELECT TOP 5 c.text, VectorDistance(c.embedding, @q) AS score FROM c ORDER BY VectorDistance(c.embedding, @q)`.",
  vs: "Without `TOP`, the query returns and ranks every item.",
  src: ["Vector search in Cosmos DB for NoSQL", L("azure/cosmos-db/vector-search")],
  tr: { s: "A container holds millions of chunk embeddings and queries need low latency.", ask: "Which vector index type?",
    o: ["diskANN", "flat", "A range index on /embedding", "No index; use TOP"], a: 0,
    why: "diskANN is built for large-scale approximate search." } });

card({ id: "c-cfp-basics", sk: "2.1d", title: "Change feed processor basics",
  rule: "Same **processor name** + same **lease container** = one deployment unit sharing leases. Leases are distributed across instances. On a handler exception, the batch retries; write poison items aside and return to keep progressing.",
  ex: "Three instances of `indexer` split the feed's leases.",
  vs: "Different processor names on the same feed = independent consumers that each see every change.",
  src: ["Change feed processor", L("azure/cosmos-db/change-feed-processor")],
  tr: { s: "A second, unrelated service must also react to every change in the same container.", ask: "How should it be configured?",
    o: ["Use a different processor name (or lease container)", "Use the same processor name and lease container", "Read the same leases manually", "Enable all-versions mode"], a: 0,
    why: "Sharing name + leases makes them split work; a different name gets its own copy of the feed." } });

card({ id: "c-cfp-deletes", sk: "2.1d", title: "Deletes and the change feed",
  rule: "Latest-version mode doesn't emit deletes. Use a **soft-delete** flag plus TTL, or **all versions and deletes** mode, to react to deletions.",
  ex: "Set `deleted:true` and `ttl:60`; the processor removes the doc from the search index; Cosmos expires it.",
  vs: "A hard delete in latest-version mode is invisible to the processor.",
  src: ["Change feed modes", L("azure/cosmos-db/change-feed-modes")],
  tr: { s: "A sync service must remove items from a cache when they are deleted in Cosmos DB, using latest-version mode.", ask: "What do you change?",
    o: ["Soft-delete with a flag and TTL instead of hard deletes", "Increase the lease renewal interval", "Add a composite index", "Use Strong consistency"], a: 0,
    why: "Latest-version mode doesn't carry deletes; a flagged update does." } });

card({ id: "c-pg-entra-token", sk: "2.2a", title: "PostgreSQL with Entra tokens and parameters",
  rule: "Get a token for the PostgreSQL scope and pass it as the **password** with the Entra principal as user and SSL on. Always use parameterized queries (`%s`), never string formatting.",
  ex: "`psycopg.connect(host=..., user='app-mi', password=token, sslmode='require')`.",
  vs: "Tokens expire; long-lived pools must refresh them for new connections.",
  src: ["Connect with Python (Entra auth)", L("azure/postgresql/connectivity/connect-python")],
  tr: { s: "A service connects with an Entra token; after about an hour, new connections fail authentication while old ones keep working.", ask: "Why?",
    o: ["The cached token expired; get a fresh token for new connections", "The firewall rule expired", "SSL must be disabled", "The server restarted"], a: 0,
    why: "Tokens are checked at connect time and expire; reuse of a stale token fails new connections." } });

card({ id: "c-pg-vector-types", sk: "2.2b", title: "Schema: vector, typed columns, jsonb",
  rule: "Store embeddings in `vector(n)`. Keep filterable attributes as typed columns with B-tree indexes; put variable attributes in `jsonb` with a GIN index. Very high dimensions may need DiskANN or reduced dimensions.",
  ex: "`chunks(id, tenant_id uuid, doc_id, embedding vector(1536), meta jsonb)`.",
  vs: "Embeddings as `float[]` or text lose vector operators and indexes.",
  src: ["Use pgvector on Azure Database for PostgreSQL", L("azure/postgresql/extensions/how-to-use-pgvector")],
  tr: { s: "Product attributes vary by category and change often, but `tenant_id` is in every query filter.", ask: "Which schema?",
    o: ["`tenant_id` typed column with B-tree; attributes in `jsonb` with GIN", "Everything in `jsonb`", "A column per possible attribute", "Attributes inside the vector"], a: 0,
    why: "Hot filters get typed columns; variable data goes in jsonb." } });

card({ id: "c-pgvector-opclass", sk: "2.2c", title: "Operator class must match the query operator",
  rule: "`<=>` cosine ↔ `vector_cosine_ops`; `<->` L2 ↔ `vector_l2_ops`; `<#>` inner product ↔ `vector_ip_ops`. A mismatched index is ignored.",
  ex: "Index `USING hnsw (embedding vector_cosine_ops)`; query `ORDER BY embedding <=> $1`.",
  vs: "Index with `vector_l2_ops` + query with `<=>` → sequential scan.",
  src: ["Optimize pgvector performance", L("azure/postgresql/extensions/how-to-optimize-performance-pgvector")],
  tr: { s: "EXPLAIN shows a sequential scan although an HNSW index exists with `vector_ip_ops`. The query uses `<->`.", ask: "Fix?",
    o: ["Align operator and opclass (e.g. use `<#>` or rebuild with `vector_l2_ops`)", "Increase `ef_search`", "VACUUM the table", "Add a B-tree on embedding"], a: 0,
    why: "Index operator class and query operator must be the same distance." } });

card({ id: "c-pgvector-indexes", sk: "2.2c", title: "HNSW vs IVFFlat tuning",
  rule: "HNSW: better recall/speed trade-off, can be built on empty tables; tune `m`, `ef_construction`, query `hnsw.ef_search` (default 40). IVFFlat: build after data exists; `lists` at build, `ivfflat.probes` at query.",
  ex: "Recall too low with IVFFlat lists=4000 → raise `probes` (√lists ≈ 63).",
  vs: "IVFFlat built on an empty table gives poor clusters.",
  src: ["Optimize pgvector performance", L("azure/postgresql/extensions/how-to-optimize-performance-pgvector")],
  tr: { s: "HNSW search misses relevant results; latency has headroom.", ask: "What do you raise first?",
    o: ["`hnsw.ef_search`", "`ivfflat.probes`", "`m` without rebuilding", "`work_mem`"], a: 0,
    why: "ef_search is the query-time recall knob for HNSW; m requires a rebuild." } });

card({ id: "c-pg-compute-memory", sk: "2.2d", title: "Compute and memory for vector workloads",
  rule: "Index builds want `maintenance_work_mem` large enough to hold the graph. Burstable tiers run on CPU credits; sustained vector work belongs on General Purpose or Memory Optimized.",
  ex: "`SET maintenance_work_mem='4GB'` before `CREATE INDEX ... USING hnsw`.",
  vs: "Raising `work_mem` affects queries/sorts, not index builds.",
  src: ["Compute options", L("azure/postgresql/compute-storage/concepts-compute")],
  tr: { s: "A Burstable server is fast in the morning and slow every afternoon under steady load.", ask: "Most likely cause and fix?",
    o: ["CPU credits run out; move to General Purpose", "Autovacuum; disable it", "Too many indexes; drop them", "Connection limit; add PgBouncer"], a: 0,
    why: "Burstable performance drops when credits are exhausted under sustained load." } });

card({ id: "c-pg-filtered-ann", sk: "2.2e", title: "Filtered vector search and azure_ai",
  rule: "ANN indexes return top candidates *before* the WHERE filter, so selective filters lose results. Use partial indexes/partitioning per big tenant, DiskANN iterative search, or exact search for small subsets. `azure_ai` can create embeddings in SQL.",
  ex: "`CREATE INDEX ... WHERE tenant_id = 'big'`; small tenants use B-tree + exact distance.",
  vs: "Raising LIMIT alone doesn't guarantee enough rows pass the filter.",
  src: ["Optimize pgvector performance", L("azure/postgresql/extensions/how-to-optimize-performance-pgvector")],
  tr: { s: "A tenant with 0.1% of rows gets fewer than 10 results for `LIMIT 10` through the HNSW index.", ask: "Why?",
    o: ["The index returns ef_search candidates, and most are filtered out by tenant", "pgvector ignores WHERE clauses", "The tenant has fewer than 10 rows", "Cosine requires normalization"], a: 0,
    why: "Post-filtering the candidate list leaves few rows for a rare tenant." } });

card({ id: "c-pg-pgbouncer", sk: "2.2f", title: "Built-in PgBouncer",
  rule: "Enable `pgbouncer.enabled` and connect on port **6432**. Transaction pooling shares server connections, so session state (`SET`, temp tables, advisory locks) doesn't persist between transactions — use `SET LOCAL`.",
  ex: "Hundreds of function instances connect via 6432; the server sees a few dozen connections.",
  vs: "Port 5432 bypasses PgBouncer.",
  src: ["PgBouncer in Azure Database for PostgreSQL", L("azure/postgresql/connectivity/concepts-pgbouncer")],
  tr: { s: "After enabling PgBouncer, a `SET search_path` at connection start is sometimes ignored.", ask: "Why?",
    o: ["Transaction pooling: later transactions may run on other server connections", "PgBouncer blocks SET", "search_path needs a restart", "Port 6432 is read-only"], a: 0,
    why: "Session-level settings don't follow you across pooled transactions; use SET LOCAL or qualify names." } });

card({ id: "c-redis-ttl-eviction", sk: "2.3a", title: "Cache-aside, TTL, eviction",
  rule: "Cache-aside: read cache → miss → read DB → set with TTL. On write, update DB then delete the key. `volatile-*` eviction only removes keys with a TTL.",
  ex: "`SET product:42 ... EX 600`; on update, `DEL product:42`.",
  vs: "Keys without TTL plus `volatile-lru` → nothing evictable → writes fail at maxmemory.",
  src: ["Redis memory management best practices", L("azure/redis/best-practices-memory-management")],
  tr: { s: "A cache uses `volatile-lru`. At max memory, writes start failing although many old keys exist.", ask: "Likely cause?",
    o: ["Those keys have no TTL, so they aren't eviction candidates", "LRU is disabled on Azure", "The cache needs clustering", "Keys are too long"], a: 0,
    why: "volatile policies evict only keys with an expiry." } });

card({ id: "c-redis-vector-provision", sk: "2.3b", title: "Redis vector search",
  rule: "Vector search needs the **RediSearch** module, chosen at creation (Enterprise or non-clustered policies). Then `FT.CREATE` defines a VECTOR field (FLAT or HNSW). Partition semantic caches by tenant/model/prompt version.",
  ex: "`FT.CREATE idx ... SCHEMA tenant TAG vec VECTOR HNSW 6 TYPE FLOAT32 DIM 1536 DISTANCE_METRIC COSINE`.",
  vs: "A cache without RediSearch can store vectors as bytes but can't search them.",
  src: ["Vector similarity with Azure Redis", L("azure/redis/overview-vector-similarity")],
  tr: { s: "A semantic cache returns another tenant's answer for a similar prompt.", ask: "Fix?",
    o: ["Add a tenant TAG field and filter on it in the KNN query", "Lower the similarity threshold", "Use FLAT instead of HNSW", "Increase TTL"], a: 0,
    why: "Similarity alone ignores tenancy; filter by tenant (and model/prompt version)." } });
/* ===== Domain 3 ===== */
card({ id: "c-sb-sessions", sk: "3.1a", title: "Service Bus sessions = ordered per key",
  rule: "Set `SessionId` per entity (claim, order, user) on a session-enabled queue or subscription. One receiver holds a session at a time, so messages for that key are processed in order while different keys run in parallel. Standard or Premium.",
  ex: "`SessionId = orderId`; ten workers process ten orders at once, each in sequence.",
  vs: "Partitioning is for throughput, not ordering. A single consumer preserves order but kills parallelism.",
  src: ["Message sessions", L("azure/service-bus-messaging/message-sessions")],
  tr: { s: "Status updates for each device must apply in order; thousands of devices report at once.", ask: "What do you use?",
    o: ["Sessions with `SessionId` = device ID", "Duplicate detection", "One consumer for the whole queue", "Scheduled messages"], a: 0,
    why: "Order per device + parallelism across devices = sessions keyed by device." } });

card({ id: "c-sb-filters", sk: "3.1a", title: "Topics, subscriptions, and filters",
  rule: "Send once to a **topic**; each **subscription** gets its own copy filtered by its rules: SQL filters (expressions on properties), correlation filters (exact matches, cheaper), or the default true filter. Topics need Standard or Premium.",
  ex: "`fraud` subscription: SQL `amount > 10000`; `approved` subscription: correlation `status = 'approved'`.",
  vs: "Basic tier has queues only. A queue delivers each message to one competing consumer.",
  src: ["Topic filters and actions", L("azure/service-bus-messaging/topic-filters")],
  tr: { s: "Three teams each need every order event; one of them only wants orders from region `EU`.", ask: "Which design?",
    o: ["A topic with three subscriptions; add a filter `region = 'EU'` on that team's subscription", "One queue read by all three teams", "Three queues the publisher sends to separately", "Event Grid custom topic with a webhook"], a: 0,
    why: "Pub/sub fan-out with per-subscriber filtering is the topic/subscription model." } });

card({ id: "c-sb-peeklock-dlq", sk: "3.1a", title: "Peek-lock, settlement, dead-letter, deferral",
  rule: "Peek-lock holds a message while you work; complete, abandon, dead-letter, or defer it. Lock duration is at most 5 minutes — renew for longer work. After **max delivery count** (default 10) the message moves to the DLQ. Deferred messages are fetched later by sequence number.",
  ex: "`AutoLockRenewer` for a 12-minute job; read the DLQ with `sub_queue=DEAD_LETTER` and resubmit.",
  vs: "Receive-and-delete loses the message if processing fails.",
  src: ["Message transfers, locks, and settlement", L("azure/service-bus-messaging/message-transfers-locks-settlement")],
  tr: { s: "A message keeps reappearing and is processed several times before landing in the DLQ. Processing takes 8 minutes.", ask: "Most likely cause?",
    o: ["The lock expires before completion; renew the lock", "Duplicate detection is off", "The queue isn't partitioned", "Sessions are disabled"], a: 0,
    why: "Lock lapses → message is redelivered → delivery count climbs → DLQ." } });

card({ id: "c-sb-dupdetect", sk: "3.1a", title: "Duplicate detection and scheduling",
  rule: "Duplicate detection drops resent messages with the same `MessageId` inside a window (20 seconds to 7 days). Scheduled messages (`schedule_messages`) appear at a set time and can be cancelled by sequence number.",
  ex: "`MessageId = orderId` so a sender retry after a timeout doesn't create a second order.",
  vs: "Duplicate detection doesn't stop a *consumer* from processing a message twice after a lock loss; make handlers idempotent too.",
  src: ["Duplicate detection", L("azure/service-bus-messaging/duplicate-detection")],
  tr: { s: "A sender times out and resends; sometimes the first send had succeeded.", ask: "What prevents the duplicate in the queue?",
    o: ["Duplicate detection with a deterministic `MessageId`", "Sessions", "A larger lock duration", "Max delivery count 1"], a: 0,
    why: "Same MessageId within the window is discarded by the broker." } });

card({ id: "c-eg-filters", sk: "3.1b", title: "Event Grid subscription filters",
  rule: "Filter by **event type**, **subject** begins/ends with, and **advanced filters** on `data` fields (all must match). Filtering happens before delivery, so the handler never sees excluded events.",
  ex: "BlobCreated only, subject begins with `/blobServices/default/containers/raw/`, ends with `.pdf`.",
  vs: "Filtering in the handler still pays for every invocation.",
  src: ["Event filtering", L("azure/event-grid/event-filtering")],
  tr: { s: "A function should run only for new `.csv` files in container `imports`.", ask: "How?",
    o: ["Subscription with BlobCreated type and subject begins-with the container path and ends-with `.csv`", "Accept all events and check the extension in code", "Use a Service Bus queue", "Advanced filter on `data.api` only"], a: 0,
    why: "Type + subject filters drop other events before delivery." } });

card({ id: "c-eg-retry-dlq", sk: "3.1b", title: "Event Grid retry and dead-lettering",
  rule: "Default: exponential backoff retries for up to **24 hours or 30 attempts**. Set event TTL / max attempts to stop sooner. Configure **dead-lettering** to a storage container, or undelivered events are dropped.",
  ex: "Max 10 attempts, TTL 60 minutes, dead-letter to `deadletters` container.",
  vs: "Without a dead-letter destination, an event that exhausts retries is lost.",
  src: ["Delivery and retry", L("azure/event-grid/delivery-and-retry")],
  tr: { s: "An endpoint was down for 30 hours. Events from the first 6 hours are missing.", ask: "Why, and how to avoid it?",
    o: ["Retries stop after 24 hours; enable dead-lettering to keep them", "Event Grid only retries for 1 hour", "Events are kept 7 days by default", "Webhooks never retry"], a: 0,
    why: "Default retry window is 24 hours; dead-lettering preserves what retries can't deliver." } });

card({ id: "c-eg-choose", sk: "3.1b", title: "Event Grid endpoints and publishers",
  rule: "Event Grid pushes **discrete events** (something happened). A webhook must answer the **validation handshake** (`validationResponse` = `data.validationCode`). Publishers can authenticate with Entra ID using **EventGrid Data Sender**.",
  ex: "Custom topic; publisher's managed identity has EventGrid Data Sender.",
  vs: "Service Bus suits commands/high-value messages that a consumer pulls and settles.",
  src: ["Compare messaging services", L("azure/service-bus-messaging/compare-messaging-services")],
  tr: { s: "An order must be processed exactly by one worker, with retries the worker controls and a dead-letter queue.", ask: "Which service?",
    o: ["Service Bus queue", "Event Grid custom topic", "Event Grid system topic", "A webhook"], a: 0,
    why: "That's a command/message with consumer-controlled settlement, not a notification." } });

card({ id: "c-func-http-auth", sk: "3.2a", title: "HTTP functions: keys, timeouts, long work",
  rule: "Auth level `function` requires a function key (`x-functions-key` or `code`). An HTTP-triggered call must respond within **230 seconds**; long work should start a Durable orchestration and return 202 with a status URL.",
  ex: "`client.start_new(...)` then `create_check_status_response`.",
  vs: "Keys aren't user identity; use Entra auth for that.",
  src: ["HTTP trigger", L("azure/azure-functions/functions-bindings-http-webhook-trigger")],
  tr: { s: "An HTTP function runs a 10-minute report and callers get a timeout error.", ask: "Fix?",
    o: ["Use the Durable Functions async HTTP pattern (202 + status endpoint)", "Raise functionTimeout to 30 minutes", "Switch to auth level anonymous", "Increase instance memory"], a: 0,
    why: "The 230-second HTTP limit applies regardless of functionTimeout." } });

card({ id: "c-func-bindings", sk: "3.2a", title: "Triggers, bindings, and retries",
  rule: "Bindings declare inputs/outputs; the runtime does the I/O. Timer uses 6-field NCRONTAB. Each Cosmos DB trigger needs its own lease prefix/container. Service Bus triggers retry via the broker's delivery count; `@app.retry` covers Timer, Cosmos DB, Event Hubs, Kafka.",
  ex: "`@app.queue_output(...)` + `func.Out[str]`; `schedule=\"0 */15 * * * *\"`.",
  vs: "Two Cosmos DB triggers sharing a lease prefix split the changes between them.",
  src: ["Triggers and bindings", L("azure/azure-functions/functions-triggers-bindings")],
  tr: { s: "A timer function should run at 07:30 every day.", ask: "Which schedule?",
    o: ["`0 30 7 * * *`", "`30 7 * * *`", "`0 7 30 * * *`", "`*/30 7 * * *`"], a: 0,
    why: "Functions uses six fields: second minute hour day month weekday." } });

card({ id: "c-func-identity-conn", sk: "3.2a", title: "Identity-based connections",
  rule: "Replace connection strings with `<Prefix>__fullyQualifiedNamespace` (Service Bus), `<Prefix>__serviceUri`/`__accountName` (Storage), etc. Add `__credential=managedidentity` + `__clientId` for user-assigned. Grant data roles.",
  ex: "`ServiceBusConnection__fullyQualifiedNamespace=sb-nw.servicebus.windows.net`; role Service Bus Data Receiver.",
  vs: "An identity with no data role connects and then gets 401/403.",
  src: ["Identity-based connections", L("azure/azure-functions/manage-connections")],
  tr: { s: "You switch `AzureWebJobsStorage` to identity-based and the host fails to start.", ask: "What's most likely missing?",
    o: ["Storage data role assignments for the function app's identity", "The storage account key", "A Premium plan", "`FUNCTIONS_WORKER_RUNTIME`"], a: 0,
    why: "Identity-based host storage needs data-plane roles (blob/queue/table) on the account." } });

card({ id: "c-func-hosting", sk: "3.2b", title: "Choosing a Functions plan",
  rule: "Flex Consumption: per-execution billing, VNet integration, always-ready instances, no slots. Premium: prewarmed instances, VNet, **deployment slots**. Consumption: no VNet integration.",
  ex: "Private endpoints + pay-per-use → Flex Consumption.",
  vs: "Need slots for swap-based releases → Premium (or Dedicated).",
  src: ["Hosting options", L("azure/azure-functions/functions-scale")],
  tr: { s: "A function must reach a database through a VNet, scale to zero, and bill per execution.", ask: "Which plan?",
    o: ["Flex Consumption", "Consumption", "Premium with min 1 instance", "Dedicated"], a: 0,
    why: "Consumption lacks VNet integration; Premium doesn't scale to zero." } });

card({ id: "c-func-deploy", sk: "3.2b", title: "Configure and deploy functions",
  rule: "Concurrency and extension settings live in `host.json`. App settings are environment variables. Run-from-package makes `wwwroot` read-only — write scratch files to temp. Python v2 apps can split code with `Blueprint`.",
  ex: "`extensions.serviceBus.maxConcurrentCalls: 4`.",
  vs: "Settings in `local.settings.json` aren't deployed.",
  src: ["host.json reference", L("azure/azure-functions/functions-host-json")],
  tr: { s: "A setting works locally but is missing after deployment.", ask: "Why?",
    o: ["`local.settings.json` isn't published; add it as an app setting", "host.json overrides it", "Python reads settings only at build", "Run-from-package removed it"], a: 0,
    why: "Local settings stay local; production needs app settings." } });

/* ===== Domain 4 ===== */
card({ id: "c-kv-rbac", sk: "4.1a", title: "Key Vault RBAC roles",
  rule: "Read secret values → **Key Vault Secrets User**. Manage secrets → **Secrets Officer**. Keys → **Crypto User / Crypto Officer**. **Key Vault Reader** sees metadata only. Assign at vault scope (one vault per app per environment). Authenticate with `DefaultAzureCredential`.",
  ex: "Function identity: Secrets User on `kv-nw`.",
  vs: "Control-plane roles (Contributor) don't read secret values under the RBAC model.",
  src: ["Key Vault RBAC guide", L("azure/key-vault/general/rbac-guide")],
  tr: { s: "An auditor must list which secrets exist and their expiry dates but must never see values.", ask: "Which role?",
    o: ["Key Vault Reader", "Key Vault Secrets User", "Key Vault Secrets Officer", "Key Vault Administrator"], a: 0,
    why: "Reader exposes metadata (names, attributes) but not secret contents." } });

card({ id: "c-kv-rotation", sk: "4.1a", title: "Rotation: secrets vs keys",
  rule: "Secrets (passwords, storage keys): Event Grid **SecretNearExpiry** (30 days before) → function regenerates the *other* credential (dual-credential) → new version. Keys: a **key rotation policy** (Crypto Officer), no code. **SecretNewVersionCreated** tells consumers to refresh.",
  ex: "Storage key1/key2 alternate as versions of one secret every 60 days.",
  vs: "Regenerating the key in use causes an outage; SecretExpired is too late to rotate.",
  src: ["Dual-credential rotation tutorial", L("azure/key-vault/secrets/tutorial-rotation-dual")],
  tr: { s: "A SQL login password stored as a secret must rotate automatically. The database supports two logins.", ask: "Which pattern?",
    o: ["Event Grid SecretNearExpiry → function rotates the inactive login and stores it as a new version", "Key rotation policy on the secret", "SecretExpired → reset the active login", "Manual rotation each quarter"], a: 0,
    why: "Rotation policies are for keys; secrets rotate via events + a function, alternating credentials." } });

card({ id: "c-kv-caching", sk: "4.1a", title: "Avoid Key Vault throttling",
  rule: "Cache secrets in memory, re-read only on failure or change, and use **exponential backoff on 429**. Spread very high load across vaults.",
  ex: "Read at startup, store in memory; refresh on SecretNewVersionCreated.",
  vs: "Reading per request scales Key Vault calls with traffic and triggers 429s.",
  src: ["Key Vault throttling guidance", L("azure/key-vault/general/overview-throttling")],
  tr: { s: "Batch jobs fail with 429 from Key Vault when 500 start at once, each reading the same secret.", ask: "Best fix?",
    o: ["Read once and fan out the value (or cache), plus backoff on 429", "Retry immediately", "Use access policies instead of RBAC", "Give each job Secrets Officer"], a: 0,
    why: "Fewer reads and backoff address throttling; permissions don't." } });

card({ id: "c-kv-softdelete", sk: "4.1a", title: "Soft delete and purge protection",
  rule: "Soft delete is on by default and can't be disabled. Retention is **7–90 days (default 90)**, set only at vault creation. **Purge protection** (optional) blocks purging until retention ends.",
  ex: "Accidentally deleted secret → recover within retention.",
  vs: "Without purge protection, an admin can purge a soft-deleted secret immediately.",
  src: ["Soft-delete overview", L("azure/key-vault/general/soft-delete-overview")],
  tr: { s: "Security requires that nobody, including admins, can permanently destroy a deleted key before 90 days.", ask: "What do you enable?",
    o: ["Purge protection", "Soft delete", "A resource lock", "Key Vault Reader for admins"], a: 0,
    why: "Soft delete allows recovery; purge protection prevents early permanent deletion." } });

card({ id: "c-kv-secret-attrs", sk: "4.1a", title: "Secret attributes: exp, nbf, enabled",
  rule: "`exp` and `nbf` are informational — get still works outside the window. Only `enabled=false` blocks retrieval. `exp` drives near-expiry/expired events.",
  ex: "Set exp 60 days out so SecretNearExpiry fires at day 30.",
  vs: "Expecting exp to cut access off is a common mistake.",
  src: ["About Key Vault secrets", L("azure/key-vault/secrets/about-secrets")],
  tr: { s: "A leaked secret must be unusable immediately, but kept for investigation.", ask: "What do you do?",
    o: ["Disable the secret (`enabled=false`) and rotate the credential", "Set exp to now", "Set nbf to next year", "Delete and purge it"], a: 0,
    why: "Disabled secrets can't be retrieved but remain; exp/nbf don't block get." } });

card({ id: "c-appcfg-labels", sk: "4.1b", title: "Labels, selectors, and feature flags",
  rule: "`selects` load in order; **later selectors override earlier ones**. `\\0` = no label. Feature flags load only with `feature_flag_enabled=True`, and only unlabeled ones unless you add `feature_flag_selectors`.",
  ex: "`[SettingSelector('*', '\\0'), SettingSelector('*', 'prod')]` → prod overrides defaults.",
  vs: "Putting `prod` first lets defaults overwrite it.",
  src: ["Python provider reference", L("azure/azure-app-configuration/reference-python-provider")],
  tr: { s: "An app loads `[SettingSelector('*','prod'), SettingSelector('*','\\0')]`. The unlabeled `Timeout=30` exists, and `Timeout=60` has label `prod`.", ask: "What does the app see?",
    o: ["30", "60", "Both, as a list", "An error for duplicate keys"], a: 0,
    why: "The last selector wins, so the unlabeled value overrides prod." } });

card({ id: "c-appcfg-refresh", sk: "4.1b", title: "Dynamic refresh with a sentinel",
  rule: "`refresh_on=[WatchKey('Sentinel')]` + call `config.refresh()` during activity. Refresh runs only when called and the interval (default 30 s) has passed. Update the sentinel last so related changes load together.",
  ex: "Per-request `config.refresh()` in middleware.",
  vs: "Without `refresh_on`, all loaded keys are monitored; a mid-edit refresh can load a partial change.",
  src: ["Dynamic configuration in Python", L("azure/azure-app-configuration/enable-dynamic-configuration-python")],
  tr: { s: "A worker has no requests; it loops over queue messages. Config never updates.", ask: "Where do you call `refresh()`?",
    o: ["Inside the message loop", "Only at startup", "Nowhere — set refresh_interval lower", "In a separate process"], a: 0,
    why: "Refresh is pull-based; call it from whatever activity the app has." } });

card({ id: "c-appcfg-kvref", sk: "4.1b", title: "Key Vault references in App Configuration",
  rule: "App Configuration stores a **reference** (URI). The client resolves it: pass `keyvault_credential` (or a resolver) and give that identity Key Vault Secrets User. Use `secret_refresh_interval` to pick up rotated values.",
  ex: "`load(endpoint, cred, keyvault_credential=cred)`.",
  vs: "App Service Key Vault references are resolved by the platform; App Configuration references are resolved by your app.",
  src: ["Python provider reference", L("azure/azure-app-configuration/reference-python-provider")],
  tr: { s: "Settings load, but a Key Vault reference fails with 403 from Key Vault.", ask: "What's missing?",
    o: ["Key Vault Secrets User for the app's identity on that vault", "App Configuration Data Owner", "A connection string for Key Vault", "A sentinel key"], a: 0,
    why: "The app reads the secret itself, so its identity needs data-plane read on the vault." } });

card({ id: "c-appcfg-snapshots", sk: "4.1b", title: "Snapshots",
  rule: "A snapshot is a **named, immutable** set of key-values chosen by key/label filters at creation. It can be archived and recovered but not edited or deleted. Load with `SettingSelector(snapshot_name=...)` (no other filters).",
  ex: "Release 1.4 loads snapshot `rel-1.4`; rollback loads `rel-1.3`.",
  vs: "Labels group values but stay editable.",
  src: ["Snapshots", L("azure/azure-app-configuration/concept-snapshots")],
  tr: { s: "Auditors need proof that a release ran with configuration nobody altered after approval.", ask: "What provides that?",
    o: ["Load an App Configuration snapshot", "Use a release label", "Restrict write access for a week", "Export settings to a wiki"], a: 0,
    why: "Only snapshots are immutable by design." } });

card({ id: "c-appcfg-access", sk: "4.1b", title: "App Configuration access control",
  rule: "Data access: **App Configuration Data Reader** (read) or **Data Owner** (read/write). Control-plane roles like Reader don't grant data access. Disable access key authentication to enforce Entra-only.",
  ex: "App identity: Data Reader; pipeline: Data Owner; access keys disabled.",
  vs: "Connection strings embed access keys — they stop working when keys are disabled.",
  src: ["Authorize access with Microsoft Entra ID", L("azure/azure-app-configuration/concept-enable-rbac")],
  tr: { s: "A deployment pipeline must create and update key-values.", ask: "Which role?",
    o: ["App Configuration Data Owner", "App Configuration Data Reader", "Reader", "Key Vault Secrets Officer"], a: 0,
    why: "Writing key-values needs a data-plane write role." } });

card({ id: "c-otel-role-propagation", sk: "4.2a", title: "Cloud role name and trace propagation",
  rule: "`service.name` (+ `service.namespace`) → Cloud Role Name / `AppRoleName`. A trace spans services only if each outgoing call is instrumented and propagates context; all spans then share one **operation ID**.",
  ex: "`OTEL_SERVICE_NAME=retriever`; instrumented HTTP client injects trace context.",
  vs: "Span attributes don't rename services; separate resources don't fix broken propagation.",
  src: ["Configure OpenTelemetry", L("azure/azure-monitor/app/opentelemetry-configuration")],
  tr: { s: "Two services show one combined node in Application Map.", ask: "Why?",
    o: ["Both export the same `service.name`", "They use one connection string", "Sampling is on", "They run in one region"], a: 0,
    why: "Role name comes from service.name; same value → same node." } });

card({ id: "c-otel-spans", sk: "4.2a", title: "Distro setup, span kinds, attributes",
  rule: "`pip install microsoft-opentelemetry`; call `use_microsoft_opentelemetry()` once at startup; connection string from `APPLICATIONINSIGHTS_CONNECTION_STRING`. SERVER/CONSUMER spans → requests; CLIENT/PRODUCER/INTERNAL → dependencies (custom default INTERNAL = InProc). Attributes → `customDimensions`.",
  ex: "`with tracer.start_as_current_span('job', kind=SpanKind.SERVER)`.",
  vs: "A plain custom span lands in dependencies, not requests.",
  src: ["Add and modify OpenTelemetry", L("azure/azure-monitor/app/opentelemetry-add-modify")],
  tr: { s: "You wrap a call to a partner's REST API (not auto-instrumented) in a custom span.", ask: "Which kind, and where does it appear?",
    o: ["CLIENT → dependencies", "SERVER → requests", "INTERNAL → requests", "PRODUCER → requests"], a: 0,
    why: "An outgoing call is a CLIENT span, recorded as a dependency." } });

card({ id: "c-otel-sampling", sk: "4.2a", title: "Sampling",
  rule: "Python/.NET/Node distro default: **rate-limited, 5 traces per second**. Options: rate-limited (traces/s, flat cost) or fixed ratio (0–1, proportional). Sampling keeps whole traces.",
  ex: "Missing traces at high load with defaults → raise the limit.",
  vs: "A ratio grows with traffic; a rate limit doesn't.",
  src: ["Sampling with OpenTelemetry", L("azure/azure-monitor/app/opentelemetry-sampling")],
  tr: { s: "A team needs a statistically even 25% of all traffic for analysis, whatever the volume.", ask: "Which sampler setting?",
    o: ["Fixed ratio 0.25", "Rate limit 25 traces/s", "Default settings", "Turn sampling off"], a: 0,
    why: "Proportional share = fixed ratio; a rate limit gives a varying share." } });

card({ id: "c-kql-aggregate", sk: "4.2b", title: "Summarize patterns in KQL",
  rule: "Workspace tables: `AppRequests` (`TimeGenerated`, `DurationMs`, `Success`, `AppRoleName`). `summarize ... by bin(TimeGenerated, 5m)`; `percentiles()`; `arg_max(TimeGenerated, *)` for latest row per group; `countif` for rates (use `100.0`); `make-series` fills empty bins (default 0).",
  ex: "`AppRequests | summarize percentiles(DurationMs, 95) by AppRoleName, bin(TimeGenerated, 5m)`.",
  vs: "Classic names (`requests`, `duration`, `timestamp`) work in the Application Insights view, not the workspace schema.",
  src: ["summarize operator", K("summarize-operator")],
  tr: { s: "You need the latest `Version` reported by each `AppRoleName` in AppRequests.", ask: "Which query?",
    o: ["`summarize arg_max(TimeGenerated, AppVersion) by AppRoleName`", "`summarize max(AppVersion) by AppRoleName`", "`top 1 by TimeGenerated`", "`distinct AppRoleName, AppVersion`"], a: 0,
    why: "arg_max returns the value from the row with the latest time, per group." } });

card({ id: "c-kql-join", sk: "4.2b", title: "Joins and correlation by operation",
  rule: "Default join is **innerunique** (one left row per key). Use `kind=inner` for every pair, `leftouter` to keep unmatched left rows, `leftanti` for left rows with no match. To follow one request, filter a `union` of tables by `OperationId`.",
  ex: "`union AppRequests, AppDependencies, AppTraces | where OperationId == id`.",
  vs: "Forgetting `kind=` silently drops duplicate left keys.",
  src: ["join operator", K("join-operator")],
  tr: { s: "You need failed requests that made **no** dependency calls.", ask: "Which join?",
    o: ["`join kind=leftanti (AppDependencies) on OperationId`", "`join kind=inner`", "`join kind=leftouter`", "Default join"], a: 0,
    why: "leftanti returns left rows with no match on the right." } });

card({ id: "c-kql-strings", sk: "4.2b", title: "has vs contains",
  rule: "`has` matches whole **terms** (alphanumeric runs, indexed at 3+ characters) and is faster. `contains` matches any substring. Both are case-insensitive; `_cs` variants are case-sensitive.",
  ex: "`Url has \"checkout\"` matches `/api/checkout/v2`; `has \"Timeout\"` doesn't match `SqlTimeoutException`.",
  vs: "Use `contains` only when the text is inside a longer term.",
  src: ["String operators", K("datatypes-string-operators")],
  tr: { s: "Find log messages mentioning the word `retry` as a whole word, over billions of rows, fast.", ask: "Which operator?",
    o: ["`has \"retry\"`", "`contains \"retry\"`", "`== \"retry\"`", "`matches regex \".*retry.*\"`"], a: 0,
    why: "Whole-term search uses the term index; contains and regex scan." } });
})();
