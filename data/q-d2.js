/* Domain 2: Develop AI solutions by using Azure data management services (30 questions) */
(function () {
var L = AI200.L, q = AI200.q;
var CQS = ["Quickstart: Azure Cosmos DB for NoSQL with Python", L("azure/cosmos-db/quickstart-python")];
var CBP = ["Best practices for the Cosmos DB Python SDK", L("azure/cosmos-db/best-practice-python")];
var CRBAC = ["Connect to Cosmos DB with role-based access control", L("azure/cosmos-db/how-to-connect-role-based-access-control")];
var RU = ["Request Units in Azure Cosmos DB", L("azure/cosmos-db/request-units")];
var PART = ["Partitioning and horizontal scaling", L("azure/cosmos-db/partitioning")];
var COST = ["Optimize request cost in Azure Cosmos DB", L("azure/cosmos-db/optimize-cost-reads-writes")];
var IDX = ["Indexing policies in Azure Cosmos DB", L("azure/cosmos-db/index-policy")];
var CONS = ["Consistency levels in Azure Cosmos DB", L("azure/cosmos-db/consistency-levels")];
var VEC = ["Vector search in Azure Cosmos DB for NoSQL", L("azure/cosmos-db/vector-search")];
var VDIST = ["VectorDistance system function", L("cosmos-db/query/vectordistance")];
var CF = ["Change feed in Azure Cosmos DB", L("azure/cosmos-db/change-feed")];
var CFP = ["Change feed processor", L("azure/cosmos-db/change-feed-processor")];
var CFM = ["Change feed modes", L("azure/cosmos-db/change-feed-modes")];
var CFTRIG = ["Azure Cosmos DB trigger for Azure Functions", L("azure/azure-functions/functions-bindings-cosmosdb-v2-trigger")];
var PGPY = ["Quickstart: connect with Python to PostgreSQL flexible server", L("azure/postgresql/connectivity/connect-python")];
var PGENTRA = ["Microsoft Entra authentication for PostgreSQL flexible server", L("azure/postgresql/security/security-entra-concepts")];
var PGVEC = ["Use pgvector on Azure Database for PostgreSQL", L("azure/postgresql/extensions/how-to-use-pgvector")];
var PGOPT = ["Optimize performance when using pgvector", L("azure/postgresql/extensions/how-to-optimize-performance-pgvector")];
var PGDISK = ["Use DiskANN (pg_diskann) on PostgreSQL flexible server", L("azure/postgresql/extensions/how-to-use-pgdiskann")];
var PGEXT = ["Allow extensions on PostgreSQL flexible server", L("azure/postgresql/extensions/how-to-allow-extensions")];
var PGCOMP = ["Compute options for PostgreSQL flexible server", L("azure/postgresql/compute-storage/concepts-compute")];
var PGSTOR = ["Storage options for PostgreSQL flexible server", L("azure/postgresql/compute-storage/concepts-storage")];
var PGB = ["PgBouncer in PostgreSQL flexible server", L("azure/postgresql/connectivity/concepts-pgbouncer")];
var PGPOOL = ["Connection pooling strategy using PgBouncer", L("azure/postgresql/connectivity/concepts-connection-pooling-best-practices")];
var PGAI = ["Generate embeddings with the azure_ai extension", L("azure/postgresql/azure-ai/generative-ai-azure-openai")];
var RMEM = ["Memory management best practices for Azure Managed Redis", L("azure/redis/best-practices-memory-management")];
var RDEV = ["Development best practices for Azure Managed Redis", L("azure/redis/best-practices-development")];
var RPY = ["Quickstart: Python with Azure Managed Redis", L("azure/redis/python-get-started")];
var RMOD = ["Redis modules in Azure Managed Redis", L("azure/redis/redis-modules")];
var RARCH = ["Azure Managed Redis architecture (clustering policies)", L("azure/redis/architecture")];
var RVEC = ["Vector search in Azure Managed Redis", L("azure/redis/overview-vector-similarity")];
var RSEM = ["Tutorial: Azure Managed Redis as a semantic cache", L("azure/redis/tutorial-semantic-cache")];

/* ---------- 2.1a Cosmos DB SDK and queries ---------- */
q({ id: "q-cdb-01", sk: "2.1a", t: "single", cs: "fabrikam", c: "c-cosmos-point-read",
  s: "When a user reopens a chat, the API knows both the user's ID and the conversation's `id`. It must load that one conversation document from `conversations` with the lowest latency and RU cost.",
  ask: "Which Python SDK call should the API use?",
  o: [
    ["`container.read_item(item=conversation_id, partition_key=user_id)`",
     "This is a point read: Cosmos DB goes straight to one item by its `id` and partition key, without running the query engine. A 1 KB point read costs about 1 RU, the cheapest operation available."],
    ["`container.query_items(\"SELECT * FROM c WHERE c.id = @id\", parameters=[...], enable_cross_partition_query=True)`",
     "Without the partition key, the query fans out to every physical partition. It returns the same item at a much higher RU cost and latency.",
     "Use cross-partition queries only when you truly do not know the partition key value."],
    ["`container.query_items(\"SELECT * FROM c WHERE c.id = @id\", parameters=[...], partition_key=user_id)`",
     "Scoping the query to one partition helps, but it is still a query. Queries pay for query processing, so they cost more than a point read of the same item.",
     "Use a single-partition query when you need several items or a filter on fields other than `id`."],
    ["`container.read_all_items()` and filter the results in Python.",
     "This reads the whole container and then discards almost everything. It is the most expensive option by far.",
     "Only for small admin scripts that genuinely need every item."]
  ],
  a: [0], k: ["knows both the user's ID and the conversation's `id`", "lowest latency and RU cost"],
  clue: "Knowing both the `id` and the partition key value (`/userId`) is exactly what a point read needs. “Lowest RU cost” then rules out every query.",
  does: "`read_item` sends one request to the partition that owns the user's data and returns the item by `id`. Point reads cost fewer RUs than queries for the same item.",
  src: [CQS, RU] });

q({ id: "q-cdb-02", sk: "2.1a", t: "single", c: "c-cosmos-sdk-connect",
  s: "A FastAPI service creates a new `CosmosClient` inside every request handler and closes it at the end of the request. Under load, latency is high and the service opens thousands of short-lived connections. RU consumption is well below provisioned throughput.",
  ask: "What should you change first?",
  o: [
    ["Create one `CosmosClient` at startup and reuse it.",
     "A client holds connections, address caches, and account metadata. Creating one per request repeats that setup every time. A single long-lived client reuses connections and caches."],
    ["Increase the container's provisioned throughput.",
     "RU use is already well below the limit, so the database is not the bottleneck. More RUs cost more and change nothing.",
     "Raise throughput when you see 429 (request rate too large) responses."],
    ["Change the account's default consistency to Eventual.",
     "Consistency affects read cost and guarantees, not the cost of building a client per request.",
     "Relax consistency when reads are RU-bound and the app can tolerate stale data."],
    ["Switch every read to `query_items` so results stream back in pages instead of loading at once.",
     "Queries cost more than point reads and do not fix client creation overhead.",
     "Use queries when you need filters, not as a performance fix."]
  ],
  a: [0], k: ["new `CosmosClient` inside every request handler", "RU consumption is well below provisioned throughput"],
  clue: "The database has spare RUs, so the delay is on the client side. Thousands of short-lived connections point at client creation per request.",
  does: "Microsoft's Python SDK guidance is to reuse a client for the lifetime of the app (one per account per process; in async apps, use the `azure.cosmos.aio` client).",
  src: [CBP] });

q({ id: "q-cdb-03", sk: "2.1a", t: "single", c: "c-cosmos-sdk-connect",
  s: "A container app connects to Cosmos DB for NoSQL with `CosmosClient(url, credential=DefaultAzureCredential())`. Its managed identity has the Azure role Contributor on the Cosmos DB account. Every `read_item` call fails with HTTP 403 Forbidden.",
  ask: "What should you do?",
  o: [
    ["Assign a Cosmos DB data plane role (Built-in Data Contributor).",
     "Cosmos DB has its own native data plane role system. Azure roles such as Contributor manage the account (control plane) but do not grant permission to read or write items."],
    ["Assign the Azure Owner role to the identity on the Cosmos DB account.",
     "Owner is still a control plane role. It can manage the account and role assignments, but it does not by itself let the identity read items with Entra authentication.",
     "Owner is needed by the person who creates data plane role assignments, not by the app."],
    ["Switch the app to the account's primary key.",
     "Keys would work, but they give full access and must be stored and rotated. The app already has a secretless identity; it only lacks a data plane role.",
     "Use keys only where Entra authentication is impossible."],
    ["Add the container app's outbound IP addresses to the Cosmos DB account firewall.",
     "A firewall block returns a different error and fails before authorization. The 403 here comes from missing data permissions.",
     "Correct when the account restricts network access and the caller's IP is not allowed."]
  ],
  a: [0], k: ["Contributor on the Cosmos DB account", "HTTP 403 Forbidden", "`DefaultAzureCredential()`"],
  clue: "Authentication works (the identity gets a token), but authorization fails. Contributor is a control plane role; item access needs a Cosmos DB data plane role.",
  does: "Data plane roles are defined inside the Cosmos DB account (Built-in Data Reader or Data Contributor, or a custom role) and assigned at account, database, or container scope.",
  src: [CRBAC, CQS] });

/* ---------- 2.1b Indexing, consistency, RUs ---------- */
q({ id: "q-cdb-04", sk: "2.1b", t: "single", c: "c-cosmos-indexing",
  s: "Each document in a container stores a large `rawText` field (about 50 KB) and a few small fields. Queries filter only on `tenantId`, `status`, and `createdAt`. Writes are expensive because the default indexing policy indexes every property.",
  ask: "How should you change the indexing policy to lower write RUs without hurting these queries?",
  o: [
    ["Exclude `/rawText/?` from indexing.",
     "Every indexed path adds work to each write. Removing the large field nobody filters on cuts write RUs, while the queried fields stay indexed."],
    ["Set `indexingMode` to `none`.",
     "With indexing off, queries on `status` and `createdAt` either fail or must scan everything. Only point reads stay efficient.",
     "Use `none` for a pure key-value container, or during a one-time bulk load."],
    ["Add a composite index on `(status, createdAt)` to speed up writes.",
     "Composite indexes add index entries, so writes get slightly more expensive, not cheaper.",
     "Add one when a query uses ORDER BY on two properties or filters and sorts together."],
    ["Change consistency from Session to Eventual.",
     "Consistency changes read guarantees and read cost. Write RUs from indexing do not change.",
     "Relax consistency when read RUs, not write RUs, are the problem."]
  ],
  a: [0], k: ["Writes are expensive", "Queries filter only on", "large `rawText` field"],
  clue: "The cost is on writes and comes from indexing every property. Fields that are never filtered on do not need to be indexed.",
  does: "An indexing policy lists included and excluded paths. Excluding `/rawText/?` stops Cosmos DB from indexing that property, so each write does less index work. `id` and `_ts` remain indexed.",
  src: [IDX, RU] });

q({ id: "q-cdb-05", sk: "2.1b", t: "single", c: "c-cosmos-indexing",
  s: "This query fails with an error saying the order-by query does not have a corresponding composite index: `SELECT * FROM c WHERE c.tenantId = @t ORDER BY c.priority DESC, c.createdAt DESC`.",
  ask: "What should you add to the indexing policy?",
  o: [
    ["Composite index: `/priority` desc, `/createdAt` desc.",
     "A composite index stores two properties together in a defined order. Queries with ORDER BY on two or more properties need one whose paths and directions match the ORDER BY."],
    ["Separate range indexes on `/priority/?` and `/createdAt/?`.",
     "The default policy already indexes each property on its own. Single-property indexes cannot serve an ORDER BY on two properties.",
     "Enough for ORDER BY on a single property."],
    ["A spatial index on `/createdAt`.",
     "Spatial indexes serve geospatial queries (points, polygons), not sorting.",
     "Use spatial indexes for location data."],
    ["Exclude `/*` and include only `/tenantId/?`.",
     "That removes indexes the ORDER BY needs. The query would still fail.",
     "Useful for write-heavy containers that are queried only by tenant."]
  ],
  a: [0], k: ["ORDER BY c.priority DESC, c.createdAt DESC", "does not have a corresponding composite index"],
  clue: "Two properties in ORDER BY always mean a composite index, and the sort directions must match the query.",
  does: "You add `compositeIndexes: [[{path:'/priority', order:'descending'}, {path:'/createdAt', order:'descending'}]]`. A composite index can also serve the exact reverse order.",
  src: [IDX] });

q({ id: "q-cdb-06", sk: "2.1b", t: "single", c: "c-cosmos-consistency",
  s: "A single-region Cosmos DB account uses Strong consistency. The app is read-heavy and RU-bound. Each user must always see their own writes immediately; seeing other users' changes a moment late is acceptable.",
  ask: "Which consistency level should you use?",
  o: [
    ["Session",
     "Session guarantees read-your-own-writes inside a client session, which is the requirement. Relaxed levels such as Session use roughly half the read RUs of Strong or Bounded Staleness."],
    ["Bounded Staleness",
     "It still costs about twice as many RUs per read as the relaxed levels, so it does not relieve the RU pressure.",
     "Use it when readers must never lag by more than a set number of versions or time, across regions."],
    ["Eventual",
     "Cheapest reads, but a user might not see their own write right away, which breaks the requirement.",
     "Use it for data such as counts or likes where order and freshness do not matter."],
    ["Keep Strong and add throughput.",
     "That pays twice for every read to guarantee something the app does not need: the latest write of every user.",
     "Strong is needed when every reader must see every committed write immediately."]
  ],
  a: [0], k: ["see their own writes immediately", "a moment late is acceptable", "RU-bound"],
  clue: "“Own writes immediately” plus “others may be late” is the definition of Session consistency. “RU-bound” rules out Strong and Bounded Staleness.",
  does: "With Session, the SDK tracks a session token after each write and sends it with reads, so that client never reads an older version than it wrote.",
  src: [CONS, RU] });

/* ---------- 2.1c Vector search ---------- */
q({ id: "q-cdb-07", sk: "2.1c", t: "single", c: "c-cosmos-vector-policy",
  s: "You will store 1,536-dimension float32 embeddings in the property `/embedding` of a new container and run similarity queries with `VectorDistance`.",
  ask: "What must you define so Cosmos DB can index and search these vectors efficiently?",
  o: [
    ["A vector embedding policy for `/embedding` plus a vector index.",
     "The vector policy tells the engine where the vectors are, their type, size, and how to measure distance. The vector index then makes searches cheaper and faster."],
    ["A composite index on `/embedding`.",
     "Composite indexes sort scalar values for ORDER BY queries. They cannot index arrays of 1,536 numbers for similarity.",
     "Composite indexes are for multi-property ORDER BY."],
    ["A spatial index on `/embedding`.",
     "Spatial indexes are for geographic points and shapes, not high-dimensional embeddings.",
     "Use spatial indexes for location queries."],
    ["Nothing; the default indexing policy already indexes `/embedding` as an array, and `VectorDistance` uses it.",
     "The default range index stores individual array values; it is not a vector index. Searches without a vector policy and index are slow and expensive.",
     "Brute-force search without an index can be acceptable only for tiny test datasets."]
  ],
  a: [0], k: ["1,536-dimension float32 embeddings", "index and search these vectors efficiently"],
  clue: "Efficient vector search needs both pieces: a vector embedding policy on the container and a vector index in the indexing policy.",
  does: "The vector embedding policy (path, dataType, dimensions, distanceFunction) is set on the container. The indexing policy's `vectorIndexes` adds a flat, quantizedFlat, or diskANN index for that path.",
  src: [VEC] });

q({ id: "q-cdb-08", sk: "2.1c", t: "single", c: "c-cosmos-vector-index",
  s: "A container will hold about 20 million product chunks with 1,536-dimension embeddings. The search API needs the lowest latency and RU cost per query. Results may very rarely miss one of the true top matches.",
  ask: "Which vector index type should you choose?",
  o: [
    ["`diskANN`",
     "DiskANN is an approximate nearest neighbor (ANN) index: it searches a graph instead of comparing every vector. It gives the lowest latency and RU cost at large scale, with high but not guaranteed recall, which the scenario accepts."],
    ["`flat`",
     "A flat index supports at most 505 dimensions, so it cannot index 1,536-dimension vectors. It would also compare every vector.",
     "Use flat for small vectors (≤505 dimensions) when you need exact (100%) recall."],
    ["`quantizedFlat`",
     "quantizedFlat compresses vectors but still compares every vector in scope. At 20 million vectors, each query does far more work than DiskANN.",
     "Good for smaller sets, or when filters or the partition key narrow each search to a small number of vectors."],
    ["No vector index; rely on the vector embedding policy alone.",
     "Without an index every query is a full scan over all vectors, the highest RU cost possible.",
     "Only for experiments with a handful of vectors."]
  ],
  a: [0], k: ["about 20 million", "lowest latency and RU cost", "may very rarely miss"],
  clue: "Huge scale plus “may rarely miss” means approximate search is acceptable. That points to DiskANN. The 1,536 dimensions also rule out flat (505 max).",
  does: "A `diskANN` vector index builds a graph over the vectors. Queries walk the graph to find close vectors quickly. You can raise recall per query with the `searchListSizeMultiplier` option.",
  src: [VEC, VDIST] });

q({ id: "q-cdb-09", sk: "2.1c", t: "single", c: "c-cosmos-vector-index",
  s: "A RAG endpoint runs `SELECT c.id, c.text FROM c ORDER BY VectorDistance(c.embedding, @q)` against a container with a DiskANN index. RU charges and latency are much higher than expected.",
  ask: "What is the most likely fix?",
  o: [
    ["Add `TOP 5` (or another small N) to the SELECT.",
     "Without TOP N, the vector search tries to return many more results than you need, so it costs more RUs and takes longer. Microsoft's guidance is to always use TOP N with vector search."],
    ["Change the index to `flat`.",
     "Flat compares every vector and is limited to 505 dimensions. It would make costs higher, not lower.",
     "Flat fits small vectors when exact recall is required."],
    ["Pass `true` as the brute-force argument of `VectorDistance`.",
     "Brute force ignores the DiskANN index and compares every vector, which raises cost.",
     "Use brute force to measure exact recall in tests."],
    ["Switch the account to Strong consistency.",
     "Strong consistency roughly doubles read cost and does nothing for this query's shape.",
     "Unrelated to vector search performance."]
  ],
  a: [0], k: ["`SELECT c.id, c.text FROM c ORDER BY`", "much higher than expected"],
  clue: "The query has no TOP clause. A vector ORDER BY without TOP N asks for every result in similarity order.",
  does: "`SELECT TOP 5 c.id, c.text, VectorDistance(c.embedding, @q) AS score FROM c ORDER BY VectorDistance(c.embedding, @q)` returns just the five closest chunks.",
  src: [VEC, VDIST] });

/* ---------- 2.1d Change feed processor ---------- */
q({ id: "q-cfp-01", sk: "2.1d", t: "single", c: "c-cfp-basics",
  s: "A change feed processor re-embeds documents when they change. You run it in 6 container replicas. Each replica uses processor name `embedder` and the same lease container. Monitoring shows only one replica doing all the work while the others sit idle.",
  ask: "What is the most likely cause?",
  o: [
    ["All replicas use the same instance name.",
     "The processor splits leases among instances by instance name. If every replica reports the same name, they look like one instance, so the load is not distributed."],
    ["The replicas should each use a different processor name.",
     "Different processor names create separate deployment units. Each one would then process every change, so documents would be re-embedded six times.",
     "Use a different processor name when you want an independent consumer with a different job, such as auditing."],
    ["Each replica needs its own lease container.",
     "Separate lease containers also make each replica an independent consumer that processes every change.",
     "Use a separate lease container for an unrelated workflow."],
    ["The lease container must be in a different Cosmos DB account.",
     "The lease container can be in the same account or another account. Its location does not affect load balancing.",
     "A separate account can help isolate RU use, not distribution."]
  ],
  a: [0], k: ["same lease container", "processor name `embedder`", "only one replica doing all the work"],
  clue: "Same processor name and same lease container are correct for sharing the work. The remaining requirement for distribution is a unique instance name per replica.",
  does: "Instances with the same processor name and lease container but different instance names form one deployment unit. The processor distributes leases (ranges of the feed) evenly among them. A lease belongs to one instance at a time, so more instances than leases leaves some idle.",
  src: [CFP] });

q({ id: "q-cfp-02", sk: "2.1d", t: "single", c: "c-cfp-deletes",
  s: "A change feed processor in latest version mode keeps a search index in sync with a Cosmos DB container. Updated documents appear in the index, but documents deleted from the container stay searchable.",
  ask: "Which change makes deletes flow to the index?",
  o: [
    ["Soft-delete: set a `deleted` flag and TTL; the processor removes flagged items.",
     "Latest version mode records creates and updates only. A soft delete is an update, so it appears in the feed. A TTL then removes the item later."],
    ["Restart the processor with a start time of the container's creation so it re-reads every change.",
     "Reading from the beginning replays creates and updates. Deletes were never recorded in latest version mode, so they still will not appear.",
     "Read from the beginning to rebuild a target from scratch."],
    ["Lower the lease container's throughput.",
     "Lease throughput affects lease bookkeeping, not which operations the feed captures.",
     "Tune lease RUs only if lease operations are throttled."],
    ["Add more processor instances.",
     "More instances spread the same events. Delete events still are not produced.",
     "Add instances when processing lags behind."]
  ],
  a: [0], k: ["latest version mode", "deleted from the container stay searchable"],
  clue: "In latest version mode, deleted items simply vanish from the feed. The classic pattern is a soft-delete marker (an update) plus TTL.",
  does: "The app writes `deleted: true` and sets `ttl`. The processor sees the update and removes the document from the index; Cosmos DB deletes the item when TTL expires. All versions and deletes mode is the alternative that captures deletes directly.",
  src: [CFM, CF] });

q({ id: "q-cfp-03", sk: "2.1d", t: "single", c: "c-cfp-basics",
  s: "The handler of a change feed processor throws an exception for one malformed document in every batch that contains it. The processor keeps retrying the same batch, and processing of newer changes in that range has stopped.",
  ask: "How should you change the handler?",
  o: [
    ["Catch per document, write failures to an error store, finish the batch.",
     "The processor retries a batch whose handler throws, from the last saved checkpoint. Catching the error and recording the document lets the checkpoint move forward while nothing is lost."],
    ["Increase the processor's polling interval.",
     "Polling less often does not change the fact that the same batch fails each time.",
     "Increase polling to reduce cost when changes are infrequent."],
    ["Start a second processor with a different processor name.",
     "A second deployment unit reads the same changes and hits the same malformed document.",
     "Use another processor name for a separate business flow."],
    ["Restart the processor with its start time set to now so the failing batch is skipped.",
     "This would skip every unprocessed change in the backlog, not just the bad document, losing data.",
     "Only acceptable if older changes are disposable."]
  ],
  a: [0], k: ["keeps retrying the same batch", "processing of newer changes in that range has stopped"],
  clue: "An unhandled exception means the lease checkpoint never advances, so the batch is retried forever. You must handle per-item failures inside the delegate.",
  does: "Microsoft recommends adding logic so that, on exception, the item is written to an errored-message store. The delegate then returns normally, the lease saves progress, and later changes are processed.",
  src: [CFP] });

/* ---------- 2.2a PostgreSQL SDK connect and query ---------- */
q({ id: "q-pg-01", sk: "2.2a", t: "single", c: "c-pg-entra-token",
  s: "A Python container app connects to Azure Database for PostgreSQL flexible server with `psycopg`. Password authentication will be disabled. The app's managed identity has been added as a Microsoft Entra database user.",
  ask: "What should the app send as the password when it opens a connection?",
  o: [
    ["A token for `https://ossrdbms-aad.database.windows.net/.default`.",
     "With Entra authentication, the access token takes the place of the password. The scope `https://ossrdbms-aad.database.windows.net/.default` requests a token for Azure Database for PostgreSQL."],
    ["The managed identity's client ID.",
     "The client ID only identifies the identity; it proves nothing. The server would reject it.",
     "The identity's name is used as the database user name, not the password."],
    ["A token from `DefaultAzureCredential().get_token(\"https://management.azure.com/.default\")`.",
     "That token is for Azure Resource Manager. PostgreSQL rejects tokens issued for another audience.",
     "Use the management scope for control-plane calls, such as creating servers."],
    ["The server admin password stored in Key Vault.",
     "Password authentication is being disabled, and using the admin login for an app breaks least privilege.",
     "Only if the server still allowed password authentication and a dedicated app login existed."]
  ],
  a: [0], k: ["Password authentication will be disabled", "send as the password"],
  clue: "Entra authentication for PostgreSQL passes an access token in the password field. The token must be for the PostgreSQL audience.",
  does: "The app calls `get_token` with the PostgreSQL scope and passes the token as `password` in the connection string, with the Entra user name as `user` and `sslmode=require`. Tokens expire, so request a fresh one for new connections.",
  src: [PGPY, PGENTRA] });

q({ id: "q-pg-02", sk: "2.2a", t: "single", c: "c-pg-entra-token",
  s: "A RAG service builds SQL like `f\"SELECT body FROM chunks WHERE doc_type = '{doc_type}' ORDER BY embedding <=> '{vec}' LIMIT 5\"`, where `doc_type` comes from the user.",
  ask: "What is the best fix?",
  o: [
    ["Pass `doc_type` and the vector as `%s` query parameters.",
     "Parameters are sent separately from the SQL text, so user input can never change the statement. This closes the SQL injection hole."],
    ["Strip single quotes and semicolons from `doc_type` before formatting it into the SQL string.",
     "Hand-written filtering misses edge cases and still mixes data with code.",
     "Never a substitute for parameters."],
    ["Move the query into a view.",
     "A view still needs a WHERE value from the user, and the injection happens when that value is formatted into SQL text.",
     "Views help reuse logic, not prevent injection."],
    ["Use a read-only database user.",
     "Least privilege limits damage, but injected SQL can still read other tenants' data.",
     "Good defense in depth, in addition to parameters."]
  ],
  a: [0], k: ["comes from the user", "f\"SELECT"],
  clue: "User input formatted into SQL text is SQL injection. The fix is parameterized queries.",
  does: "psycopg sends the parameters separately and adapts Python values to PostgreSQL types. With the pgvector Python adapter registered, a Python list or NumPy array can be passed for the vector.",
  src: [PGPY] });

/* ---------- 2.2b Schema and data types ---------- */
q({ id: "q-pg-03", sk: "2.2b", t: "single", c: "c-pg-vector-types",
  s: "You create a table for 3,072-dimension embeddings from `text-embedding-3-large`. You want an approximate index for fast search. Creating an HNSW index on `embedding vector(3072)` fails with “column cannot have more than 2000 dimensions”.",
  ask: "Which approach lets you index these embeddings on Azure Database for PostgreSQL?",
  o: [
    ["Use a `pg_diskann` (DiskANN) index.",
     "pgvector's HNSW and IVFFlat indexes stop at 2,000 dimensions for the `vector` type. Recent `pg_diskann` versions support up to 16,000 dimensions, so the 3,072-dimension column can be indexed as is."],
    ["Declare the column as `vector` without dimensions.",
     "An index needs a column with fixed dimensions. Without them, index creation fails with “column does not have dimensions”.",
     "Untyped vector columns are only useful for storage, never for indexing."],
    ["Store the embedding as `jsonb` and add a GIN index on it.",
     "GIN indexes JSON keys and values for containment queries. They cannot compute vector distance.",
     "Use `jsonb` with GIN for metadata filters."],
    ["Create an IVFFlat index instead of HNSW.",
     "IVFFlat has the same 2,000-dimension limit for `vector`.",
     "IVFFlat fits ≤2,000 dimensions when you want faster builds and less memory than HNSW."]
  ],
  a: [0], k: ["3,072-dimension", "more than 2000 dimensions"],
  clue: "The error names the limit. Any pgvector index (HNSW, IVFFlat) on `vector` stops at 2,000 dimensions; you need an index type with a higher limit or fewer dimensions.",
  does: "After allowing `pg_diskann` in `azure.extensions`, run `CREATE EXTENSION pg_diskann CASCADE;` and `CREATE INDEX ... USING diskann (embedding vector_cosine_ops);`. Reducing dimensions (for example with the model's `dimensions` parameter) is the other option.",
  src: [PGOPT, PGDISK] });

q({ id: "q-pg-04", sk: "2.2b", t: "single", cs: "fabrikam", c: "c-pg-vector-types",
  s: "Fabrikam adds metadata that differs by document type: contracts have `renewal_date` and `counterparty`; policies have `owner` and `review_cycle`. Queries filter on `tenant_id` and `doc_type` every time, and sometimes on one of the type-specific fields.",
  ask: "How should you model the metadata?",
  o: [
    ["Typed, B-tree-indexed `tenant_id`/`doc_type`; other fields in `jsonb` with GIN.",
     "Fields used in every query belong in typed, indexed columns. Variable fields fit `jsonb`, and a GIN index supports containment filters like `meta @> '{\"counterparty\":\"Contoso\"}'`."],
    ["Store all metadata, including `tenant_id`, in a `jsonb` column.",
     "Every query would filter tenant through JSON. You lose column statistics and simple B-tree indexes on the most selective filters.",
     "Fine for rarely filtered, schemaless metadata only."],
    ["Store metadata as a `text` column containing JSON.",
     "`text` cannot be queried with JSON operators efficiently or indexed with GIN for containment.",
     "Use `text` only for content you never filter."],
    ["Create one table per document type, each with its own typed columns and its own vector index.",
     "Vector search across all types would need a UNION over several indexes, and each new type needs schema changes.",
     "Separate tables fit types with completely different query patterns."]
  ],
  a: [0], k: ["filter on `tenant_id` and `doc_type` every time", "differs by document type"],
  clue: "Split by usage: always-filtered fields become typed columns; varying fields go to `jsonb`.",
  does: "Typed columns give the planner good statistics and cheap B-tree lookups. `jsonb` with a GIN index handles variable attributes without schema changes per type.",
  src: [PGVEC, PGOPT] });

/* ---------- 2.2c Indexing and pgvector overhead ---------- */
q({ id: "q-pg-05", sk: "2.2c", t: "single", c: "c-pgvector-opclass",
  s: "You created `CREATE INDEX ON chunks USING hnsw (embedding vector_l2_ops);`. The application queries with `ORDER BY embedding <=> $1 LIMIT 5`. `EXPLAIN` shows a sequential scan.",
  ask: "Why is the index not used?",
  o: [
    ["The index uses L2 ops but the query uses `<=>`; rebuild with `vector_cosine_ops`.",
     "An HNSW index serves only the distance operator of its operator class. `vector_l2_ops` matches `<->`; `<=>` needs `vector_cosine_ops`."],
    ["HNSW indexes are used only after `SET hnsw.ef_search` is run in the same session as the query.",
     "`ef_search` tunes recall for an index that is being used. It has a default and does not decide whether the index is chosen.",
     "Raise `ef_search` when the index is used but recall is too low."],
    ["The table must be vacuumed before an HNSW index can be used.",
     "Vacuum maintains tables and indexes, but it does not change the operator mismatch.",
     "Vacuum after large deletes or updates."],
    ["`LIMIT 5` is too small for the planner to use an index.",
     "A small LIMIT is exactly the case where an ANN index helps.",
     "Not a cause."]
  ],
  a: [0], k: ["`vector_l2_ops`", "`ORDER BY embedding <=> $1`"],
  clue: "Compare the operator class with the query operator. `<=>` is cosine distance; the index is L2.",
  does: "Recreate the index with `vector_cosine_ops` (or change the query to `<->` if L2 is intended). For normalized embeddings, inner product (`<#>` with `vector_ip_ops`) gives the same ranking and can be faster.",
  src: [PGOPT, PGVEC] });

q({ id: "q-pg-06", sk: "2.2c", t: "single", c: "c-pgvector-indexes",
  s: "An empty `chunks` table will receive embeddings continuously from day one. You need an approximate index now, with the best speed-to-recall trade-off. Build time and memory are less important.",
  ask: "Which index type fits these requirements best?",
  o: [
    ["HNSW",
     "HNSW builds a graph incrementally and has no training step, so it can be created on an empty table and stays accurate as rows arrive. It has a better speed-to-recall trade-off than IVFFlat, at the cost of slower builds and more memory."],
    ["IVFFlat with `lists = 1000`",
     "IVFFlat clusters existing rows (k-means) when the index is created. On an empty table it has nothing to learn from, so recall suffers as data arrives.",
     "Use IVFFlat after loading data, when build speed and memory matter more than recall."],
    ["A B-tree index on `embedding`",
     "B-tree indexes sort scalar values. They cannot answer nearest-neighbor queries.",
     "Use B-tree for equality and range filters on metadata."],
    ["No index; rely on parallel sequential scans.",
     "Exact search gives perfect recall but scans every row, so it gets slower as the table grows.",
     "Fine for small tables or highly selective filters."]
  ],
  a: [0], k: ["An empty `chunks` table", "best speed-to-recall trade-off", "Build time and memory are less important"],
  clue: "“Empty table now” rules out IVFFlat, which needs data to train. “Best speed-recall, build cost not important” is HNSW's profile.",
  does: "`CREATE INDEX ON chunks USING hnsw (embedding vector_cosine_ops) WITH (m = 16, ef_construction = 64);` creates the graph; new rows are added as they are inserted.",
  src: [PGOPT] });

q({ id: "q-pg-07", sk: "2.2c", t: "single", c: "c-pgvector-indexes",
  s: "Recall from an IVFFlat index is too low: users often miss the best chunk. The index was created with `lists = 4000` on 4 million rows. Queries run with the default number of probes.",
  ask: "What should you change first to improve recall?",
  o: [
    ["Increase `ivfflat.probes`.",
     "Probes are how many clusters (lists) a query searches. The default is 1, so a query looks in just one of 4,000 clusters. Searching more clusters finds more true neighbors, at some cost in speed."],
    ["Increase `hnsw.ef_search`.",
     "`ef_search` applies to HNSW indexes. It has no effect on an IVFFlat index.",
     "Raise `ef_search` to improve recall on HNSW."],
    ["Rebuild the index with `lists = 40000` so each list holds fewer rows.",
     "More lists make each cluster smaller. With the same number of probes, a query sees even fewer rows, so recall drops further.",
     "More lists help speed when probes are raised to match."],
    ["Set `probes` equal to `lists`.",
     "Searching every list is an exact search. The planner stops using the index, and you lose the speed benefit.",
     "Only for measuring the exact answer in tests."]
  ],
  a: [0], k: ["default number of probes", "Recall", "IVFFlat"],
  clue: "IVFFlat recall is controlled at query time by probes. The default probes value is 1.",
  does: "`SET ivfflat.probes = 63;` (about √4000) makes each query search 63 clusters. Microsoft suggests starting at lists/10 for tables up to 1 million rows and √lists for larger ones, then measuring.",
  src: [PGOPT] });

/* ---------- 2.2d Compute, memory, storage ---------- */
q({ id: "q-pg-08", sk: "2.2d", t: "single", cs: "fabrikam", c: "c-pg-compute-memory",
  s: "Building an HNSW index on `chunks` takes many hours. The server log shows the graph no longer fits in `maintenance_work_mem` partway through the build. The server has plenty of free memory while the build runs.",
  ask: "What should you do before rebuilding?",
  o: [
    ["Raise `maintenance_work_mem` for the build session.",
     "Index builds use `maintenance_work_mem`. When the HNSW graph exceeds it, the build becomes much slower. The server has free memory, so give the build more."],
    ["Raise `work_mem` for the session that builds the index.",
     "`work_mem` is for sorts and hashes in queries, not for building indexes.",
     "Raise `work_mem` when query sorts spill to disk."],
    ["Move to the Burstable tier to accumulate CPU credits.",
     "Burstable gives less sustained CPU and memory. A long build would drain credits and slow down.",
     "Burstable fits dev/test or low, spiky load."],
    ["Increase storage size to raise IOPS.",
     "The log shows a memory limit, not an I/O limit.",
     "More IOPS helps when the build or queries are I/O-bound."]
  ],
  a: [0], k: ["no longer fits in `maintenance_work_mem`", "plenty of free memory"],
  clue: "The log names the parameter. Free server memory means you can safely raise it for the build session.",
  does: "Setting `maintenance_work_mem` in the index-building session lets the HNSW graph stay in memory during the build. Size it to fit within server memory alongside other work.",
  src: [PGOPT, PGCOMP] });

q({ id: "q-pg-09", sk: "2.2d", t: "single", c: "c-pg-compute-memory",
  s: "A production RAG database runs on the Burstable tier. Vector queries are fast for the first part of each business day, then latency rises sharply and connections start timing out under steady load until the evening.",
  ask: "What is the most likely cause and fix?",
  o: [
    ["CPU credits run out; move to General Purpose.",
     "Burstable servers earn credits when idle and spend them above a baseline. Under steady load the credits run out and CPU drops to baseline, causing the slowdown. General Purpose gives full CPU all the time."],
    ["Storage autogrow is resizing the disk each morning.",
     "Autogrow adds space when the disk is nearly full; it does not follow a daily CPU pattern.",
     "Check storage when the server is close to full."],
    ["The HNSW index is too large; switch to IVFFlat.",
     "Index type does not explain fast mornings and slow afternoons under the same queries.",
     "Consider IVFFlat when build memory, not query speed, is the issue."],
    ["Connections pile up during the day; enable built-in PgBouncer on the Burstable server.",
     "Built-in PgBouncer is supported on General Purpose and Memory Optimized, not Burstable, and pooling does not restore CPU.",
     "Use PgBouncer when connection count, not CPU, is the limit."]
  ],
  a: [0], k: ["Burstable tier", "fast for the first part of each business day", "under steady load"],
  clue: "Good performance that degrades after hours of steady load on Burstable is the signature of exhausted CPU credits.",
  does: "Scaling the compute tier to General Purpose (balanced CPU and memory) or Memory Optimized (more memory per vCore, useful for large vector indexes) removes the credit model.",
  src: [PGCOMP] });

/* ---------- 2.2e Vector search and RAG with metadata filters ---------- */
q({ id: "q-pg-10", sk: "2.2e", t: "single", cs: "fabrikam", c: "c-pg-filtered-ann",
  s: "Queries look like `SELECT body FROM chunks WHERE tenant_id = $1 ORDER BY embedding <=> $2 LIMIT 10`, with an HNSW index on `embedding`. For small tenants, the query often returns fewer than 10 rows, or none, even though the tenant has hundreds of relevant chunks.",
  ask: "What explains the missing rows?",
  o: [
    ["The index returns a limited candidate set, then the tenant filter removes most.",
     "The HNSW scan works from a limited candidate list (`hnsw.ef_search`, default 40) drawn from all tenants. For a tenant with 0.1% of the rows, few of those candidates belong to it, so the filter leaves fewer than 10."],
    ["`LIMIT 10` must be at least `ef_search`, or the planner falls back to fewer rows.",
     "The LIMIT is fine. The issue is what happens between the index scan and the filter.",
     "Raising `ef_search` above LIMIT is a recall tweak, not a fix for selective filters."],
    ["Cosine distance does not support filtering.",
     "Distance operators work with any WHERE clause. The problem is the order of filtering and the ANN candidate limit.",
     "Not a real limitation."],
    ["The tenant's chunks have NULL embeddings.",
     "Possible in theory, but the scenario says the tenant has hundreds of relevant chunks, and the issue appears for small tenants specifically.",
     "Check for NULLs if a tenant returns nothing even without the index."]
  ],
  a: [0], k: ["For small tenants", "fewer than 10 rows", "WHERE tenant_id = $1"],
  clue: "The problem grows as the filter gets more selective. That is the classic post-filtering effect of approximate indexes.",
  does: "Fixes include partial indexes or partitioning per large tenant, DiskANN's iterative search (`diskann.iterative_search`), which keeps searching until enough rows pass the filter, or an exact search for small tenants, which is cheap because their rows are few.",
  src: [PGOPT, PGDISK] });

q({ id: "q-pg-11", sk: "2.2e", t: "single", cs: "fabrikam", c: "c-pg-filtered-ann",
  s: "You want tenant-filtered vector queries to stay fast and accurate. The largest tenant owns about 30% of the rows. Most tenants are tiny.",
  ask: "Which design fits best?",
  o: [
    ["Partial HNSW index for the big tenant; exact search via a B-tree for small ones.",
     "The partial index contains only the big tenant's rows, so ANN results need no post-filtering. Small tenants have few rows, so an exact distance sort over just their rows is fast and gives perfect recall."],
    ["One HNSW index on the whole table with `hnsw.ef_search = 1000`.",
     "A larger search list returns more candidates, but tiny tenants are still a sliver of them, and every query pays for the bigger search.",
     "A larger `ef_search` helps moderately selective filters."],
    ["One IVFFlat index with `probes = lists`.",
     "Probing every list turns the search exact over the whole table, which is slow at 4 million rows.",
     "Only for measuring ground truth."],
    ["A separate partial HNSW index for each of the 400 tenants, created as tenants are added.",
     "Hundreds of partial indexes add write and maintenance overhead, and tiny tenants gain nothing over exact search.",
     "Per-tenant partial indexes make sense for a few large tenants."]
  ],
  a: [0], k: ["The largest tenant owns about 30% of the rows", "Most tenants are tiny"],
  clue: "The data is skewed. Treat the large tenant and the small tenants differently.",
  does: "A query whose WHERE clause matches the partial index definition uses that index. For small tenants, the planner uses the B-tree on `tenant_id` and sorts their few rows by exact distance.",
  src: [PGOPT] });

q({ id: "q-pg-12", sk: "2.2e", t: "single", c: "c-pg-filtered-ann",
  s: "You want PostgreSQL itself to create embeddings for new rows by calling an Azure OpenAI deployment, so that the ingestion code only inserts text.",
  ask: "What should you use?",
  o: [
    ["`azure_ai`'s `azure_openai.create_embeddings()` in the INSERT.",
     "The `azure_ai` extension lets SQL call Azure OpenAI. `create_embeddings` returns a vector for the given text, so the database can fill the `embedding` column itself."],
    ["The `vector` extension's `embed()` function, called in a trigger on insert.",
     "pgvector stores and compares vectors. It has no function to call an embedding model.",
     "pgvector is still needed to store and search the vectors."],
    ["The `pg_diskann` extension.",
     "pg_diskann adds the DiskANN index type. It does not generate embeddings.",
     "Use it to index embeddings once they exist."],
    ["The PgBouncer connection pooler.",
     "PgBouncer manages connections. It has nothing to do with embeddings.",
     "Use it for connection scaling."]
  ],
  a: [0], k: ["PostgreSQL itself to create embeddings", "only inserts text"],
  clue: "Generating embeddings inside the database means calling the model from SQL. The extension built for that is `azure_ai`.",
  does: "After allowing and creating `azure_ai` and setting the endpoint and authentication, `azure_openai.create_embeddings(deployment, text)` returns the embedding, which you can cast to `vector` and store.",
  src: [PGAI] });

/* ---------- 2.2f Connection optimization ---------- */
q({ id: "q-pg-13", sk: "2.2f", t: "single", cs: "fabrikam", c: "c-pg-pgbouncer",
  s: "At peak, the API's 40 replicas each hold 20 client-side connections. The server starts refusing connections, and most of those connections sit idle between queries.",
  ask: "What should you do to support the replicas with the least code change?",
  o: [
    ["Enable built-in PgBouncer; use port 6432.",
     "PgBouncer is a connection pooler that keeps many client connections but uses a real PostgreSQL connection only while a transaction runs. Idle client connections stop consuming server connections."],
    ["Raise `max_connections` as high as possible.",
     "Each PostgreSQL connection is a process that uses memory. 800 mostly idle connections waste memory and still hit limits as replicas grow.",
     "Raise it modestly when real concurrent work needs more connections."],
    ["Add a read replica and point half of the container replicas at it.",
     "A read replica adds a second server for read scaling. Writes still go to the primary, and the idle-connection problem moves rather than disappears.",
     "Use read replicas to offload read-heavy query load."],
    ["Scale up to more vCores.",
     "More vCores raise some limits, but the waste comes from idle connections, not CPU.",
     "Scale up when CPU is saturated."]
  ],
  a: [0], k: ["most of those connections sit idle", "least code change"],
  clue: "Many idle connections is the exact problem a transaction-level pooler solves. The built-in PgBouncer only needs a port change.",
  does: "Set `pgbouncer.enabled` to true (no restart needed) and connect to port 6432. PgBouncer's default transaction pool mode shares a smaller set of server connections across many clients. It is supported on General Purpose and Memory Optimized tiers.",
  src: [PGB, PGPOOL] });

q({ id: "q-pg-14", sk: "2.2f", t: "single", c: "c-pg-pgbouncer",
  s: "After switching the app to PgBouncer on port 6432 in transaction pool mode, some requests intermittently fail. The code runs `SET search_path TO tenant_42` once per connection and relies on it for later queries.",
  ask: "What should you change?",
  o: [
    ["Use `SET LOCAL` per transaction (or qualify names).",
     "In transaction mode, each transaction can run on a different server connection. A session-level `SET` stays on whichever server connection ran it, so later transactions may run without it. `SET LOCAL` applies only to the current transaction."],
    ["Increase `pgbouncer.default_pool_size` so each client keeps its own server connection.",
     "A bigger pool still hands transactions to any server connection, so session state is still lost.",
     "Increase pool size when clients wait for free server connections."],
    ["Connect to port 5432 for all queries.",
     "This works but drops pooling and brings back the connection problem.",
     "Use port 5432 for sessions that truly need session state, such as migrations."],
    ["Disable TLS between the app and PgBouncer.",
     "TLS does not affect session state.",
     "Never needed; keep TLS on."]
  ],
  a: [0], k: ["transaction pool mode", "once per connection"],
  clue: "Transaction pooling breaks assumptions that depend on session state. The fix is to make state transaction-scoped.",
  does: "Use `SET LOCAL` within each transaction, or include schema names, so every transaction carries its own settings regardless of which server connection runs it.",
  src: [PGB, PGPOOL] });

/* ---------- 2.3a Redis caching ---------- */
q({ id: "q-redis-01", sk: "2.3a", t: "single", c: "c-redis-ttl-eviction",
  s: "An app caches LLM answers in Azure Managed Redis with plain `SET` and no expiration. Memory reaches 100%, and new writes fail with out-of-memory errors. The eviction policy is the default.",
  ask: "Why are no keys being evicted, and what is the best fix?",
  o: [
    ["`volatile-lru` evicts only keys with a TTL; set a TTL on writes.",
     "With `volatile-lru`, only keys with a TTL can be evicted. Keys written without expiration are never candidates, so memory fills up. TTLs make cached answers expire on their own and become evictable under pressure."],
    ["The default policy is `noeviction`, which rejects writes when memory is full; change it to `allkeys-random`.",
     "The default for Azure Managed Redis is `volatile-lru`, not `noeviction`. Random eviction could also drop important data.",
     "An `allkeys-*` policy fits caches where every key is safe to lose."],
    ["Enable data persistence.",
     "Persistence writes data to disk for recovery. It does not free memory.",
     "Use persistence to survive restarts."],
    ["Switch to the OSS clustering policy.",
     "Clustering spreads data across shards but does not change what is evictable.",
     "Choose clustering for throughput and scale."]
  ],
  a: [0], k: ["no expiration", "The eviction policy is the default"],
  clue: "Default eviction plus keys without TTL is the combination that leaves nothing evictable.",
  does: "Setting a TTL on every cache entry lets Redis delete it on time and lets `volatile-lru` evict the least recently used cached entries under memory pressure.",
  src: [RMEM, RPY] });

q({ id: "q-redis-02", sk: "2.3a", t: "single", c: "c-redis-ttl-eviction",
  s: "Product details are cached in Redis using the cache-aside pattern with a 24-hour TTL. When a price changes in the database, customers see the old price for hours.",
  ask: "What should the update path do?",
  o: [
    ["After the database write, delete that product's key.",
     "Cache-aside means the app reads the cache first and loads from the database on a miss. Deleting the key on update forces the next read to load the new price, while unchanged products still benefit from the long TTL."],
    ["Lower the TTL to 60 seconds for all product keys so stale prices expire quickly.",
     "Stale time shrinks but never reaches zero, and the hit ratio falls for every product, including ones that never change.",
     "Short TTLs fit data that changes often and where no write event is available."],
    ["Call `FLUSHALL` after each price change.",
     "This empties the whole cache. Every product then misses at once and the database takes a sudden load spike.",
     "Only for emergencies or test environments."],
    ["Change the eviction policy to `allkeys-lru`.",
     "Eviction runs only under memory pressure. It does not remove stale keys on purpose.",
     "Adjust eviction when memory fills, not for freshness."]
  ],
  a: [0], k: ["When a price changes", "see the old price for hours", "24-hour TTL"],
  clue: "The stale period equals the TTL because nothing invalidates the entry on change. You know exactly when data changes, so invalidate then.",
  does: "Write to the database, then `DEL product:{id}`. The next read misses, reads the database, and caches the fresh value with a new TTL.",
  src: [RDEV, RMEM] });

/* ---------- 2.3b Redis vector indexing ---------- */
q({ id: "q-redis-03", sk: "2.3b", t: "single", c: "c-redis-vector-provision",
  s: "You are creating an Azure Managed Redis instance that will store prompt embeddings for a semantic cache and query them with vector similarity search.",
  ask: "Which settings must you choose when you create the instance?",
  o: [
    ["Enable the RediSearch module and use the Enterprise or Non-clustered clustering policy.",
     "Vector search comes from the RediSearch module, which must be enabled at creation (with Redis 7.4 you cannot add it later). RediSearch does not support the OSS clustering policy."],
    ["Enable the RediSearch module and use the OSS clustering policy.",
     "The OSS clustering policy cannot be used with RediSearch.",
     "OSS clustering fits high-throughput key-value workloads without RediSearch."],
    ["Create the instance with defaults and load RediSearch later with `MODULE LOAD`.",
     "Azure Managed Redis does not let you load modules manually, and with Redis 7.4 modules cannot be added after creation.",
     "Plan modules up front."],
    ["Enable data persistence; vector search is built into core Redis data types.",
     "Persistence protects data across restarts but does not add search. Vector indexing and KNN queries need RediSearch.",
     "Enable persistence if the cache must survive restarts."]
  ],
  a: [0], k: ["when you create the instance", "vector similarity search"],
  clue: "Vector search depends on RediSearch, and both the module and a compatible clustering policy are provisioning-time decisions.",
  does: "At creation you select RediSearch on the Advanced tab and choose Enterprise (single endpoint, proxy routing) or Non-clustered. After that, `FT.CREATE` can define a vector field (FLAT or HNSW) for KNN queries.",
  src: [RVEC, RMOD, RARCH] });

q({ id: "q-redis-04", sk: "2.3b", t: "single", c: "c-redis-vector-provision",
  s: "A semantic cache in Redis returns a cached answer when a new prompt's embedding is close to a stored prompt's embedding. Users of tenant A sometimes receive answers that were generated for tenant B.",
  ask: "What should you change?",
  o: [
    ["Store tenant ID as a filterable field and filter queries by it.",
     "Similarity alone does not know who asked. Adding the tenant as a filter (tag field) means a cache hit can only return an answer created for the same tenant."],
    ["Lower the distance threshold so only near-identical prompts from any tenant can match.",
     "Two tenants can still send nearly identical prompts, so cross-tenant hits continue, just less often.",
     "Tighten the threshold when answers are wrong because prompts differ in meaning."],
    ["Shorten the cache TTL.",
     "Shorter TTL reduces how long an answer lives but does not stop it being served to the wrong tenant.",
     "Shorten TTL when cached answers go stale."],
    ["Switch the vector index from HNSW to FLAT.",
     "FLAT finds exact neighbors, which are still other tenants' prompts.",
     "Use FLAT for small indexes where exact search is affordable."]
  ],
  a: [0], k: ["answers that were generated for tenant B", "close to a stored prompt's embedding"],
  clue: "The leak is about scope, not similarity. The cache key space must be partitioned by tenant.",
  does: "Microsoft's semantic cache guidance says not to share one unpartitioned cache across all callers: use separate indexes or filterable fields for tenants, users, model IDs, and prompt versions, and combine them with the vector query.",
  src: [RSEM, RVEC] });
})();
