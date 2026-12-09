/* Domain 4: Secure, configure, and monitor (30 questions) */
(function () {
var L = AI200.L, q = AI200.q;
var K = function (page) { return "https://learn.microsoft.com/en-us/kusto/query/" + page + "?view=azure-monitor"; };
var KVRBAC = ["Provide access to Key Vault with Azure RBAC", L("azure/key-vault/general/rbac-guide")];
var KVEG = ["Monitoring Key Vault with Azure Event Grid", L("azure/key-vault/general/event-grid-overview")];
var KVDUAL = ["Rotation tutorial: resources with two sets of credentials", L("azure/key-vault/secrets/tutorial-rotation-dual")];
var KVTHR = ["Key Vault throttling guidance", L("azure/key-vault/general/overview-throttling")];
var KVSD = ["Key Vault soft-delete overview", L("azure/key-vault/general/soft-delete-overview")];
var KVSEC = ["About Key Vault secrets (attributes)", L("azure/key-vault/secrets/about-secrets")];
var KVKROT = ["Configure cryptographic key autorotation", L("azure/key-vault/keys/how-to-configure-key-rotation")];
var KVPY = ["Quickstart: Key Vault secret client library for Python", L("azure/key-vault/secrets/quick-create-python")];
var ACPY = ["Python configuration provider reference", L("azure/azure-app-configuration/reference-python-provider")];
var ACDYN = ["Use dynamic configuration in Python", L("azure/azure-app-configuration/enable-dynamic-configuration-python")];
var ACKV = ["Keys and values in App Configuration", L("azure/azure-app-configuration/concept-key-value")];
var ACSNAP = ["App Configuration snapshots", L("azure/azure-app-configuration/concept-snapshots")];
var ACFM = ["Feature management overview", L("azure/azure-app-configuration/concept-feature-management")];
var ACRBAC = ["Authorize access to App Configuration with Microsoft Entra ID", L("azure/azure-app-configuration/concept-enable-rbac")];
var ACKEY = ["Disable access key authentication", L("azure/azure-app-configuration/howto-disable-access-key-authentication")];
var OTENA = ["Enable OpenTelemetry in Application Insights", L("azure/azure-monitor/app/opentelemetry-enable")];
var OTADD = ["Add and modify OpenTelemetry telemetry", L("azure/azure-monitor/app/opentelemetry-add-modify")];
var OTCFG = ["Configure OpenTelemetry (cloud role name, connection string)", L("azure/azure-monitor/app/opentelemetry-configuration")];
var OTSAMP = ["Sampling in Application Insights with OpenTelemetry", L("azure/azure-monitor/app/opentelemetry-sampling")];
var OTDM = ["Application Insights telemetry data model", L("azure/azure-monitor/app/data-model-complete")];
var CONV = ["AppRequests table reference (workspace columns)", L("azure/azure-monitor/reference/tables/apprequests")];
var CONVOLD = ["Classic-to-workspace table and column names (archived page)", L("previous-versions/azure/azure-monitor/app/convert-classic-resource")];
var LAQ = ["Get started with log queries in Azure Monitor", L("azure/azure-monitor/logs/get-started-queries")];
var KSUM = ["summarize operator", K("summarize-operator")];
var KBIN = ["bin() function", K("bin-function")];
var KPCT = ["percentile(), percentiles()", K("percentiles-aggregation-function")];
var KARG = ["arg_max() aggregation function", K("arg-max-aggregation-function")];
var KJOIN = ["join operator (join flavors)", K("join-operator")];
var KSTR = ["String operators and term indexing", K("datatypes-string-operators")];
var KHAS = ["has operator", K("has-operator")];
var KCONT = ["contains operator", K("contains-operator")];
var KMS = ["make-series operator", K("make-series-operator")];
var KRENDER = ["render operator", K("render-operator")];
var KCIF = ["countif() aggregation function", K("countif-aggregation-function")];
var KTOP = ["top operator", K("top-operator")];

/* ---------- 4.1a Key Vault ---------- */
q({ id: "q-kv-01", sk: "4.1a", t: "single", cs: "northwind", c: "c-kv-rbac",
  s: "The `retriever` function app's managed identity must read the value of the storage key secret at run time. It must not create, delete, or change secrets.",
  ask: "Which role assignment follows least privilege?",
  o: [
    ["**Key Vault Secrets User** on the `kv-nw` vault.",
     "Secrets User is a data-plane role that reads secret contents. It cannot create, update, or delete secrets. Assigning it at vault scope matches the guidance of one vault per app per environment."],
    ["**Key Vault Reader** on the `kv-nw` vault.",
     "Reader sees vault and object metadata but cannot read secret values. The function fails when it calls get secret.",
     "Right only for an auditor who lists secrets without reading them."],
    ["**Key Vault Secrets Officer** on the `kv-nw` vault.",
     "It works, but Secrets Officer can also create, update, and delete secrets. That breaks “must not change secrets”.",
     "Right for a pipeline or rotation function that writes new secret versions."],
    ["**Contributor** on the resource group that contains `kv-nw`.",
     "Contributor is a control-plane role. With the Azure RBAC permission model it grants no data-plane access to secret values, and it is far too broad.",
     "Never the answer for reading secret values."]
  ],
  a: [0], k: ["read the value", "must not create, delete, or change secrets", "Azure RBAC permission model"],
  clue: "“Read the value” plus “must not change” points to the read-only data-plane role for secrets.",
  does: "Key Vault Secrets User grants data-plane read of secret contents. With the Azure RBAC model, only data-plane roles (…User, …Officer, Administrator) reach secret values.",
  src: [KVRBAC] });

q({ id: "q-kv-02", sk: "4.1a", t: "single", cs: "northwind", c: "c-kv-rotation",
  s: "Design the rotation for the storage account access key that `retriever` uses. The key is stored as a secret in `kv-nw`.",
  ask: "Which design rotates the key every 60 days without downtime?",
  o: [
    ["On **SecretNearExpiry**, a function regenerates the key not in use and stores it as a new version (key1/key2 alternate).",
     "While the app still uses the current key, the function regenerates the other one. Apps that read the latest version move to the new key, and the old key remains valid until the next rotation. No request ever holds a revoked key."],
    ["A timer function runs every 60 days, regenerates `key1`, and writes the new value to the secret as a new version.",
     "Regenerating the key that is currently in use invalidates it at once. Callers holding the old value fail until they re-read the secret.",
     "Acceptable only if a short outage is tolerated."],
    ["Configure a Key Vault **key rotation policy** with a 60-day rotation time.",
     "Rotation policies apply to Key Vault **keys** (cryptographic keys). They don't regenerate a storage account access key stored as a secret.",
     "Right for a customer-managed encryption key."],
    ["Subscribe a function to the **SecretExpired** event; it regenerates both keys and stores the new `key1` as a new version.",
     "SecretExpired fires after expiry, so rotation is late. Regenerating both keys also invalidates the one in use.",
     "Use SecretExpired for alerting, not for planned rotation."]
  ],
  a: [0], k: ["rotated every 60 days without downtime", "storage account access key"],
  clue: "Two valid credentials (key1/key2) plus “without downtime” means the dual-credential pattern: always regenerate the key that isn't in use.",
  does: "Key Vault raises SecretNearExpiry 30 days before expiry. The rotation function regenerates the alternate key and stores it as a new secret version, so one valid key is always available.",
  src: [KVDUAL, KVEG] });

q({ id: "q-kv-03", sk: "4.1a", t: "single", cs: "northwind", c: "c-kv-rotation",
  s: "`orchestrator` caches the storage key secret in memory for 24 hours. After a rotation, it keeps using a stale value for up to a day. You want it to refresh its cache soon after a new value is stored, without reading Key Vault on every request.",
  ask: "What should trigger the cache refresh?",
  o: [
    ["Event Grid: **SecretNewVersionCreated**.",
     "The event fires when a new version is stored. The app then re-reads the secret once, so it stays fresh with no polling."],
    ["Event Grid: **SecretNearExpiry**.",
     "That event fires 30 days before expiry, before the new value exists. Refreshing then just re-reads the old value.",
     "Right as the trigger for the rotation function itself."],
    ["Read the secret from Key Vault on every request.",
     "Always fresh, but it multiplies Key Vault transactions and invites 429 throttling. The guidance is to cache in memory.",
     "Only for very low request volume."],
    ["Shorten the cache to 1 minute.",
     "That shrinks the stale window but adds constant polling across every replica. It reacts to time, not to change.",
     "A reasonable fallback if you can't subscribe to events."]
  ],
  a: [0], k: ["soon after a new value is stored", "without reading Key Vault on every request"],
  clue: "“After a new value is stored” names the event: SecretNewVersionCreated.",
  does: "Key Vault publishes SecretNewVersionCreated, SecretNearExpiry, and SecretExpired to Event Grid. Subscribing to the new-version event lets consumers invalidate caches only when a change happens.",
  src: [KVEG, KVTHR] });

q({ id: "q-kv-04", sk: "4.1a", t: "single", c: "c-kv-caching",
  s: "An API reads three secrets from Key Vault at the start of every HTTP request. After it scales out to 40 replicas during a sale, Key Vault starts returning **HTTP 429**.",
  ask: "What is the best fix?",
  o: [
    ["Cache in memory; back off exponentially on 429.",
     "This removes the per-request reads that cause throttling. Backoff handles any remaining bursts. Both are the documented throttling guidance."],
    ["Add more replicas so each one handles fewer requests and reads secrets less often.",
     "Total requests to Key Vault stay the same or rise, because every replica still reads on every request.",
     "Never a fix for service-side throttling."],
    ["Switch the vault from the Azure RBAC model to access policies.",
     "The permission model controls authorization, not request limits.",
     "Not related to 429."],
    ["Retry immediately in a tight loop until the read succeeds.",
     "Immediate retries add load and prolong throttling. The guidance is exponential backoff.",
     "Retries are fine only with increasing delays."]
  ],
  a: [0], k: ["at the start of every HTTP request", "HTTP 429"],
  clue: "429 is throttling. The cause is “read on every request”, so the fix is caching.",
  does: "Key Vault limits transactions per vault. Caching in memory and backing off exponentially on 429 are the first steps in the throttling guidance. A fan-out pattern or several vaults come next if needed.",
  src: [KVTHR] });

q({ id: "q-kv-05", sk: "4.1a", t: "single", c: "c-kv-softdelete",
  s: "An existing key vault uses the default soft-delete retention. Compliance now requires that deleted secrets stay recoverable for **exactly 30 days**.",
  ask: "What must you do?",
  o: [
    ["Create a new vault with 30-day retention.",
     "The retention interval (7–90 days) can only be set when the vault is created. A new vault is the only way to get 30 days."],
    ["Update the existing vault's soft-delete retention to 30 days.",
     "Retention can't be changed after creation. The update fails or isn't offered.",
     "Right only during vault creation."],
    ["Enable purge protection on the existing vault with a 30-day purge window.",
     "Purge protection blocks permanent deletion during the retention period. It doesn't change the 90-day period.",
     "Right when the need is “nobody can purge before retention ends”."],
    ["Disable soft delete, then re-enable it with 30 days.",
     "Once soft delete is enabled on a vault it can't be disabled.",
     "Not possible."]
  ],
  a: [0], k: ["existing key vault", "exactly 30 days"],
  clue: "“Existing vault” plus “change retention” is the trap: retention is fixed at creation.",
  does: "Soft-delete retention is 7–90 days (default 90). It is set at vault creation and applies to both soft delete and purge protection.",
  src: [KVSD] });

q({ id: "q-kv-06", sk: "4.1a", t: "single", c: "c-kv-secret-attrs",
  s: "A developer sets the `exp` (expiration) attribute on a secret to last Friday. They expect Key Vault to refuse reads of an expired secret. Today the app still reads it successfully.",
  ask: "How do you make reads of that secret fail?",
  o: [
    ["Set `enabled` to false.",
     "`exp` and `nbf` are informational, and get still works outside that window. A disabled secret can't be retrieved."],
    ["Shorten `exp` further into the past.",
     "Any past `exp` behaves the same way. Get still returns the value.",
     "Use `exp` to drive SecretNearExpiry and SecretExpired events, not to block access."],
    ["Set `nbf` (not before) to a future date.",
     "`nbf` is also informational. Get works for not-yet-valid secrets.",
     "Use it to document when a value becomes valid."],
    ["Remove the app's Key Vault Secrets User role assignment on the vault.",
     "That blocks this app from every secret in the vault, not just this one.",
     "Right if the app should lose all access."]
  ],
  a: [0], k: ["expect Key Vault to refuse reads of an expired secret", "still reads it successfully"],
  clue: "The surprise is that expiry doesn't block get. Only `enabled` controls retrieval.",
  does: "Key Vault documents that a secret's get operation works for expired and not-yet-valid secrets. The `enabled` attribute decides whether the secret can be retrieved.",
  src: [KVSEC] });

q({ id: "q-kv-07", sk: "4.1a", t: "single", c: "c-kv-rotation",
  s: "A storage account encrypts data with a customer-managed **key** stored in Key Vault. Security wants a new key version every 12 months with no custom code. The pipeline identity that sets this up needs least privilege.",
  ask: "What do you configure?",
  o: [
    ["Rotation policy; pipeline gets **Crypto Officer**.",
     "Key Vault creates new key versions on schedule with no code. Managing the rotation policy needs key management permissions, which Crypto Officer provides."],
    ["An Event Grid subscription to SecretNearExpiry and a function that creates the new key version.",
     "This is the pattern for secrets such as storage keys or passwords. It needs custom code, and the object here is a key.",
     "Right for credentials stored as secrets."],
    ["Rotation policy; pipeline gets **Crypto User**.",
     "Crypto User performs cryptographic operations (wrap, unwrap, sign). It can't manage rotation policies.",
     "Right for the storage account's identity, which uses the key."],
    ["Rotation policy; pipeline gets **Secrets Officer**.",
     "Secrets roles don't cover keys.",
     "Right for managing secrets."]
  ],
  a: [0], k: ["customer-managed **key**", "no custom code", "least privilege"],
  clue: "A Key Vault key with no custom code means a rotation policy. Setting it up needs Crypto Officer.",
  does: "A key rotation policy makes Key Vault generate new key versions at a set frequency, and can send near-expiry notifications. Services that use the key detect the new version over time (an hour to 24 hours or more).",
  src: [KVKROT, KVRBAC] });

q({ id: "q-kv-08", sk: "4.1a", t: "single", c: "c-kv-rbac",
  s: "A Python service reads secrets with `SecretClient`. Developers run it locally after `az login`. In production it runs on Container Apps with a managed identity. You want one code path and no stored credentials.",
  ask: "How should the code authenticate?",
  o: [
    ["`SecretClient(vault_url=..., credential=DefaultAzureCredential())`.",
     "DefaultAzureCredential tries a chain of credentials. Locally it picks up the Azure CLI login. In Azure it uses the managed identity. The code is the same in both places."],
    ["Store a service principal's client secret in an environment variable and use `ClientSecretCredential`.",
     "It works everywhere but stores a credential you must rotate and protect, which the requirement rules out.",
     "Only where managed identity isn't available."],
    ["Use `AzureCliCredential()` everywhere.",
     "No Azure CLI login exists inside the container in production, so authentication fails.",
     "Fine for local-only scripts."],
    ["Use the Key Vault connection string from the portal.",
     "Key Vault has no connection string or access key. It accepts only Microsoft Entra tokens.",
     "Not available."]
  ],
  a: [0], k: ["one code path and no stored credentials", "`az login`", "managed identity"],
  clue: "Local CLI login plus a cloud managed identity, with one code path, is exactly what DefaultAzureCredential is for.",
  does: "DefaultAzureCredential chains environment, managed identity, and developer tool credentials. The identity it resolves still needs a data-plane role such as Key Vault Secrets User.",
  src: [KVPY, KVRBAC] });

/* ---------- 4.1b App Configuration ---------- */
q({ id: "q-ac-01", sk: "4.1b", t: "single", cs: "northwind", c: "c-appcfg-labels",
  s: "Some keys in `appcs-nw` also exist with **no label** as shared defaults. The production `web` app must use the `prod` value when one exists, and otherwise the unlabeled default.",
  ask: "Which `selects` list for `load()` does this?",
  o: [
    ["`[SettingSelector(key_filter=\"*\", label_filter=\"\\0\"), SettingSelector(key_filter=\"*\", label_filter=\"prod\")]`",
     "Selectors load in order, and a later selector overrides keys from an earlier one. Defaults load first, then `prod` values replace them where they exist."],
    ["`[SettingSelector(key_filter=\"*\", label_filter=\"prod\"), SettingSelector(key_filter=\"*\", label_filter=\"\\0\")]`",
     "The order is reversed, so unlabeled defaults override the `prod` values.",
     "Swap the two selectors."],
    ["`[SettingSelector(key_filter=\"*\", label_filter=\"prod\")]`",
     "Keys that exist only without a label are never loaded, so the defaults are missing.",
     "Right if every key had a `prod` value."],
    ["`[SettingSelector(key_filter=\"prod/*\")]`",
     "That filters on a key prefix, not a label, and by default loads only unlabeled keys.",
     "Right if environments were encoded in key names instead of labels."]
  ],
  a: [0], k: ["**no label**", "otherwise the unlabeled default"],
  clue: "“Use prod, otherwise the default” is layering, and in the Python provider the later selector wins.",
  does: "`\\0` selects the empty (null) label. The provider loads selectors in order, and the last value for a key wins, so unlabeled defaults go first and `prod` goes last.",
  src: [ACPY, ACKV] });

q({ id: "q-ac-02", sk: "4.1b", t: "single", c: "c-appcfg-refresh",
  s: "Operations changes several related settings at once (endpoint, deployment name, API version). The running app must pick them up **without a restart**, and must never run with a mix of old and new values from that change.",
  ask: "Which approach fits best?",
  o: [
    ["Watch a sentinel updated last; call `config.refresh()` per request.",
     "The provider reloads all settings only when the sentinel changes. Because the sentinel is changed last, every related update is already in place when the reload happens."],
    ["Load without `refresh_on` so every key is monitored, and call `config.refresh()` per request.",
     "By default the provider monitors all loaded key-values. A refresh can fire between two of your edits and load a half-finished change.",
     "Fine when settings change independently."],
    ["Set `refresh_interval=5` and never call `refresh()`.",
     "The interval only limits how often a refresh can run. Nothing happens until the app calls `refresh()`.",
     "Must be combined with calls to `refresh()`."],
    ["Restart the app after each change.",
     "Values are consistent, but the requirement says no restart.",
     "Only if dynamic configuration isn't needed."]
  ],
  a: [0], k: ["without a restart", "never run with a mix of old and new values"],
  clue: "“No restart” means dynamic refresh. “Never a mix” means a sentinel watched key, updated last.",
  does: "With `refresh_on`, the provider checks only the watch keys. When one changes, it reloads every selected setting together. `refresh()` respects `refresh_interval` (default 30 seconds).",
  src: [ACPY, ACDYN] });

q({ id: "q-ac-03", sk: "4.1b", t: "single", c: "c-appcfg-refresh",
  s: "A Flask app loads App Configuration with `refresh_on=[WatchKey(\"Sentinel\")]` and `refresh_interval=10`. After you update a setting and then the sentinel, the app still shows the old value 10 minutes later. Nothing is logged.",
  ask: "What is the most likely cause?",
  o: [
    ["The app never calls `config.refresh()`.",
     "The provider has no background timer. A refresh happens only when the app calls `refresh()` and the interval has elapsed. With no call, nothing ever reloads, and nothing is logged."],
    ["The refresh interval must be at least 30 seconds.",
     "30 seconds is the default, not a minimum. `refresh_interval=10` is allowed.",
     "Not the cause."],
    ["Sentinel keys work only with feature flags.",
     "Watch keys work for any key-value.",
     "Not the cause."],
    ["The identity lacks App Configuration Data Owner.",
     "Reading and refreshing need only Data Reader. A permission failure would also raise an error or call `on_refresh_error`, not stay silent.",
     "Data Owner is for writes."]
  ],
  a: [0], k: ["still shows the old value 10 minutes later", "Nothing is logged"],
  clue: "Configured correctly but silently stale: refresh is never triggered.",
  does: "In the Python provider, refresh is pull-based. Call `config.refresh()` during normal activity (for example per request). `on_refresh_success` and `on_refresh_error` callbacks show what happened.",
  src: [ACPY, ACDYN] });

q({ id: "q-ac-04", sk: "4.1b", t: "single", cs: "northwind", c: "c-appcfg-kvref",
  s: "`appcs-nw` holds a Key Vault reference that points to a secret in `kv-nw`. `orchestrator` loads it with `load(endpoint=..., credential=DefaultAzureCredential())`, and loading fails when it reaches the reference.",
  ask: "What two things fix this?",
  o: [
    ["Pass `keyvault_credential`; grant the app identity Secrets User.",
     "The provider resolves references on the client, by calling Key Vault with the credential you supply. The identity also needs data-plane read on the vault."],
    ["Enable a managed identity on `appcs-nw` and grant it Key Vault Secrets User on `kv-nw`.",
     "App Configuration doesn't fetch the secret for you. Only the reference (a URI) is stored there, and the client application resolves it.",
     "Not how Key Vault references work."],
    ["Give the identity App Configuration Data Owner.",
     "Reading the reference already works with Data Reader. The failure is on the Key Vault side.",
     "Data Owner is for writing settings."],
    ["Copy the secret value into App Configuration.",
     "It removes the error but stores the secret in plain configuration, which defeats the reference.",
     "Never for secrets."]
  ],
  a: [0], k: ["Key Vault reference", "loading fails when it reaches the reference"],
  clue: "A Key Vault reference is resolved by the client, so the client needs a Key Vault credential and a Key Vault role.",
  does: "With `keyvault_credential`, the provider connects to every referenced vault with that credential. Use `secret_refresh_interval` if rotated secret values must be re-read.",
  src: [ACPY, KVRBAC] });

q({ id: "q-ac-05", sk: "4.1b", t: "single", c: "c-appcfg-labels",
  s: "A feature flag `Beta` is created in App Configuration with label `prod`. The app calls `load(..., feature_flag_enabled=True)`. The flag never appears in the app.",
  ask: "What should you change?",
  o: [
    ["Add `feature_flag_selectors=[SettingSelector(key_filter=\"*\", label_filter=\"prod\")]`.",
     "With `feature_flag_enabled=True`, the provider loads only feature flags with no label. Flags with a label need a matching feature flag selector."],
    ["Add `SettingSelector(key_filter=\"Beta\", label_filter=\"prod\")` to `selects`.",
     "`selects` loads regular key-values. Feature flags are loaded through feature flag selectors.",
     "Use `selects` for normal settings."],
    ["Set `feature_flag_enabled=True` (it is already set) and wait 30 seconds for refresh.",
     "Refresh doesn't change which labels are loaded. The flag would never match.",
     "Waiting helps only after a flag that is already loaded changes."],
    ["Remove the label from the flag; labels aren't supported on feature flags.",
     "Labels are supported on feature flags. Removing it would work, but it isn't required and loses the per-environment split.",
     "An option only if you don't need per-environment flags."]
  ],
  a: [0], k: ["label `prod`", "feature_flag_enabled=True"],
  clue: "Feature flags are opt-in, and then only unlabeled flags load unless you add feature flag selectors.",
  does: "Feature flags aren't loaded by default. `feature_flag_enabled=True` loads unlabeled flags. `feature_flag_selectors` chooses other keys or labels.",
  src: [ACPY, ACFM] });

q({ id: "q-ac-06", sk: "4.1b", t: "single", c: "c-appcfg-snapshots",
  s: "Each release must run with exactly the configuration it was tested with. Nobody may change that set afterward, even by mistake, and rollback must point back to a known set.",
  ask: "What should each release load?",
  o: [
    ["A **snapshot** per release.",
     "A snapshot is a named, immutable set of key-values chosen by key and label filters at creation. It can't be edited or deleted, only archived, so a release stays reproducible and rollback is a name change."],
    ["Settings with a release label such as `v1.4`, loaded with a label filter.",
     "Labels are a convention. Anyone with write access can still edit a labeled value later.",
     "Fine for grouping, not for guaranteeing immutability."],
    ["A read-only lock on the App Configuration resource.",
     "A lock blocks changes to the whole store, including the next release's settings.",
     "Use locks to protect the resource from deletion."],
    ["Exported JSON files committed with the release.",
     "Immutable in Git, but the app no longer reads App Configuration, so you lose central management and Key Vault references.",
     "A workable fallback without App Configuration."]
  ],
  a: [0], k: ["exactly the configuration it was tested with", "Nobody may change that set afterward"],
  clue: "“Nobody can change it afterward” means immutability, which is the defining feature of snapshots.",
  does: "Snapshots are created from filters, can't be edited, deleted, or purged, and can only be archived and recovered. A `snapshot_name` selector can't be combined with key or label filters.",
  src: [ACSNAP, ACPY] });

q({ id: "q-ac-07", sk: "4.1b", t: "single", c: "c-appcfg-access",
  s: "Security wants every app to reach App Configuration with Microsoft Entra ID only. Apps only read settings. Today they use connection strings.",
  ask: "Which combination meets this?",
  o: [
    ["**Data Reader** for each app, Entra auth in code, then disable access keys.",
     "Data Reader grants read on the data plane. Switching clients before turning off access keys avoids an outage, and turning them off enforces Entra-only access."],
    ["**Reader** for each app, Entra auth in code, then disable access keys.",
     "Reader is a control-plane role on the resource. It doesn't grant access to key-values.",
     "Right for viewing the resource in the portal."],
    ["**Data Owner** for each app, Entra auth in code, then disable access keys.",
     "It works, but it also allows writes and deletes. Apps only read.",
     "Right for a pipeline that writes settings."],
    ["Keep connection strings but rotate them weekly.",
     "Rotation doesn't meet “Microsoft Entra ID only”.",
     "Not compliant."]
  ],
  a: [0], k: ["Microsoft Entra ID only", "Apps only read settings"],
  clue: "Entra-only plus read-only means Data Reader and disabling access keys.",
  does: "App Configuration accepts Entra tokens or access keys by default. Data-plane roles (Data Reader, Data Owner) control access to key-values. Disabling access key authentication removes the key path.",
  src: [ACRBAC, ACKEY] });

/* ---------- 4.2a OpenTelemetry ---------- */
q({ id: "q-ot-01", sk: "4.2a", t: "single", cs: "northwind", c: "c-otel-role-propagation",
  s: "In Application Map, `web`, `orchestrator`, and `retriever` don't appear as three clearly named nodes, so slow requests can't be attributed to a service.",
  ask: "What should you configure in each service?",
  o: [
    ["A distinct `service.name` per service (e.g. `OTEL_SERVICE_NAME`).",
     "The cloud role name comes from `service.namespace` and `service.name` (or just `service.name`). Application Map and the `AppRoleName` column then identify each service."],
    ["Give each service its own Application Insights resource.",
     "Names separate, but operations wants one place to query slow requests and follow traces across services.",
     "Use separate resources for isolation needs such as different teams or environments."],
    ["Add a span attribute `service` with the service's name to every custom span.",
     "Span attributes go to `customDimensions`. They don't set the cloud role name, and automatic spans wouldn't have them.",
     "Useful for extra filtering dimensions."],
    ["Set a different `APPLICATIONINSIGHTS_CONNECTION_STRING` value per service.",
     "The connection string chooses the destination resource, not the role name.",
     "Right only to send to different resources."]
  ],
  a: [0], k: ["three clearly named nodes", "attributed to a service"],
  clue: "Naming a service in Application Insights = cloud role name = `service.name` resource attribute.",
  does: "The distro maps `service.namespace` + `service.name` to Cloud Role Name. It can be set in code with a Resource or through `OTEL_SERVICE_NAME` and `OTEL_RESOURCE_ATTRIBUTES`.",
  src: [OTCFG] });

q({ id: "q-ot-02", sk: "4.2a", t: "single", c: "c-otel-spans",
  s: "`retriever` runs a background re-indexing job that no incoming request starts. You wrap it in `tracer.start_as_current_span(\"reindex\")`. The job shows up in the **dependencies** table as type InProc, but the team wants it counted as an operation in the **requests** table.",
  ask: "What should you change?",
  o: [
    ["Start the span with `kind=SpanKind.SERVER`.",
     "SERVER and CONSUMER spans map to requests. A span with no kind is INTERNAL, which maps to dependencies with type InProc. The docs recommend SERVER for background jobs."],
    ["Start the span with `kind=SpanKind.CLIENT`.",
     "CLIENT spans are outgoing calls and map to dependencies.",
     "Right for wrapping a call to an external service with no automatic instrumentation."],
    ["Set the span attribute `type=\"Request\"`.",
     "Attributes become `customDimensions`. They don't change the table.",
     "Use attributes for extra dimensions."],
    ["Log a message at the start and end of the job.",
     "Logs go to the traces table with no duration as a request.",
     "Useful in addition, not instead."]
  ],
  a: [0], k: ["no incoming request starts", "dependencies", "requests"],
  clue: "Which table a span lands in depends on its kind. Requests means SERVER or CONSUMER.",
  does: "Mapping: SERVER and CONSUMER → requests; CLIENT, PRODUCER, INTERNAL → dependencies. The default kind INTERNAL shows as dependency type InProc.",
  src: [OTADD] });

q({ id: "q-ot-03", sk: "4.2a", t: "single", c: "c-otel-spans",
  s: "A new FastAPI service must send traces, metrics, and logs to Application Insights. The connection string must not be hard-coded.",
  ask: "Which setup is correct?",
  o: [
    ["Call `use_microsoft_opentelemetry()` once at startup; set `APPLICATIONINSIGHTS_CONNECTION_STRING`.",
     "This is the documented Python setup for the Microsoft OpenTelemetry Distro. It reads the connection string from that environment variable."],
    ["Call `use_microsoft_opentelemetry()` inside each request handler; set `APPLICATIONINSIGHTS_CONNECTION_STRING`.",
     "It configures global providers. Calling it per request is wrong and misses work that runs before the first call.",
     "Call it once at startup."],
    ["Install only `opentelemetry-sdk` and configure a console exporter.",
     "Telemetry prints locally and never reaches Application Insights.",
     "Fine for local debugging."],
    ["Put the connection string in a span attribute named `connectionString`.",
     "Attributes are telemetry data, not exporter configuration.",
     "Never."]
  ],
  a: [0], k: ["must not be hard-coded", "traces, metrics, and logs"],
  clue: "Distro + one call at startup + connection string from the environment.",
  does: "The Microsoft OpenTelemetry Distro sets up tracing, metrics, logging, and common instrumentations with Azure Monitor export. It replaces the older `azure-monitor-opentelemetry` package's `configure_azure_monitor` entry point.",
  src: [OTENA] });

q({ id: "q-ot-04", sk: "4.2a", t: "single", c: "c-otel-sampling",
  s: "During a load test at about 200 requests per second, a developer searches for a specific failing request by its operation ID and can't find it. At low traffic, every request appears. The service uses the Python distro with default settings.",
  ask: "What explains this?",
  o: [
    ["The default sampler keeps about five traces per second.",
     "The Python distro defaults to rate-limited sampling at five traces per second. At low traffic everything fits under the limit. Under load most traces are dropped."],
    ["Failed requests are stored only in the exceptions table, so a search of requests misses them.",
     "Failed requests are still request rows (with `Success` false). Exceptions are recorded in addition, not instead.",
     "Not the cause."],
    ["The exporter batches telemetry for 24 hours.",
     "Exporters send within seconds to minutes, not a day.",
     "Not the cause."],
    ["Operation IDs are only assigned to sampled-in requests during peak hours.",
     "Every request has a trace (operation) ID. The trace was simply not exported.",
     "Not the cause."]
  ],
  a: [0], k: ["about 200 requests per second", "default settings", "At low traffic, every request appears"],
  clue: "Complete at low traffic, missing at high traffic, default settings: the default rate-limited sampler.",
  does: "The distro's sampler keeps whole traces (no broken traces) up to the configured rate. Raise the rate, or use a fixed-percentage ratio, if you need more data.",
  src: [OTSAMP, OTENA] });

q({ id: "q-ot-05", sk: "4.2a", t: "single", c: "c-otel-spans",
  s: "The team wants to filter slow requests by tenant in Log Analytics. The tenant ID is known inside the request handler.",
  ask: "What should the handler do?",
  o: [
    ["`span.set_attribute(\"tenant.id\", tenant)`.",
     "Span attributes are exported as custom properties in `customDimensions` (the `Properties` column in workspace tables), where you can filter on them."],
    ["Write the tenant ID to a log message with `logger.info`.",
     "The log lands in traces, not on the request row. Filtering requests then needs a join.",
     "Workable, but more complex."],
    ["Set `service.name` to the tenant ID.",
     "That changes the cloud role name, so every tenant would look like a separate service.",
     "`service.name` identifies the service, not the caller."],
    ["Create a separate Application Insights resource per tenant.",
     "This adds heavy operations overhead for a simple dimension.",
     "Only for strict data isolation."]
  ],
  a: [0], k: ["filter slow requests by tenant", "known inside the request handler"],
  clue: "Per-request dimension = span attribute = customDimensions.",
  does: "Attributes on a span become custom properties on its requests, dependencies, traces, or exceptions row.",
  src: [OTADD, CONV] });

q({ id: "q-ot-06", sk: "4.2a", t: "single", cs: "northwind", c: "c-otel-role-propagation",
  s: "Requests from `web` to `orchestrator` correlate correctly. But calls from `orchestrator` to `retriever` start a new operation ID in `retriever`, so the end-to-end view is split in two. `orchestrator` calls `retriever` with an HTTP client library that the distro doesn't instrument automatically.",
  ask: "What is the best fix?",
  o: [
    ["Instrument that HTTP client so it propagates trace context.",
     "Correlation works because the caller's client span injects W3C trace context into the outgoing request. Without client instrumentation nothing is injected, so `retriever` starts a new trace."],
    ["Set the same `service.name` on `orchestrator` and `retriever` so they share one role.",
     "That merges their identities in the map. It doesn't link the trace.",
     "Never; role names must differ."],
    ["Send all three services to separate Application Insights resources.",
     "The trace stays broken, and querying becomes harder.",
     "Not related to propagation."],
    ["Raise the sampling rate.",
     "Sampling can drop traces, but it can't create links that were never propagated.",
     "Right when traces are missing under load."]
  ],
  a: [0], k: ["start a new operation ID", "doesn't instrument automatically"],
  clue: "Correlation breaks at exactly the hop with an uninstrumented client: context isn't propagated.",
  does: "Operation ID = trace ID. Every span in a trace shares it, as long as each hop propagates the context (client span injects, server span extracts).",
  src: [OTDM, OTADD] });

q({ id: "q-ot-07", sk: "4.2a", t: "single", c: "c-otel-sampling",
  s: "A chat API's traffic ranges from 2 to 2,000 requests per second. Finance wants telemetry cost to stay roughly flat whatever the traffic. Engineers accept that only a subset of traces is kept at peak.",
  ask: "Which sampling setting matches?",
  o: [
    ["Rate-limited (traces per second).",
     "A cap on traces per second keeps ingestion, and so cost, roughly constant as traffic grows."],
    ["Fixed-percentage sampling at 10%.",
     "Volume, and cost, still grow 1,000-fold with traffic.",
     "Right when you want proportional representation of all traffic."],
    ["Turn sampling off.",
     "Cost tracks traffic directly.",
     "Only for low-volume services or short investigations."],
    ["Keep traces and turn off log export only.",
     "Traces remain the dominant volume.",
     "Not targeted."]
  ],
  a: [0], k: ["roughly flat whatever the traffic", "only a subset of traces is kept at peak"],
  clue: "“Flat cost” = cap in traces per second, not a percentage.",
  does: "The distro supports fixed-rate (a ratio from 0 to 1) and rate-limited (traces per second) sampling. Rate-limited is the default for .NET, Node.js, and Python.",
  src: [OTSAMP] });

/* ---------- 4.2b KQL ---------- */
q({ id: "q-kql-01", sk: "4.2b", t: "single", cs: "northwind", c: "c-kql-aggregate",
  s: "Operations wants a chart of 95th-percentile request duration for each service in 5-minute buckets over the last hour. You query the Log Analytics workspace.",
  ask: "Which query is correct?",
  o: [
    ["`AppRequests | where TimeGenerated > ago(1h) | summarize percentiles(DurationMs, 95) by AppRoleName, bin(TimeGenerated, 5m) | render timechart`",
     "Workspace table and column names, a percentile per service and per 5-minute bin, then a time chart."],
    ["`requests | where timestamp > ago(1h) | summarize percentiles(duration, 95) by cloud_RoleName, bin(timestamp, 5m)`",
     "These are classic Application Insights names. In the Log Analytics workspace the table is `AppRequests` with `TimeGenerated`, `DurationMs`, and `AppRoleName`.",
     "Correct when run from the Application Insights resource's Logs view."],
    ["`AppRequests | where TimeGenerated > ago(1h) | summarize avg(DurationMs) by AppRoleName, bin(TimeGenerated, 5m) | render timechart`",
     "Averages hide the slow tail that p95 exposes.",
     "Right if the requirement were mean latency."],
    ["`AppRequests | where TimeGenerated > ago(1h) | summarize percentiles(DurationMs, 95) by AppRoleName | render timechart`",
     "No time bin, so you get one number per service, not a chart over time.",
     "Right for a single summary table."]
  ],
  a: [0], k: ["95th-percentile", "for each service in 5-minute buckets", "Log Analytics workspace"],
  clue: "Workspace query → `AppRequests` names. “Per service per 5 minutes” → `by AppRoleName, bin(TimeGenerated, 5m)`.",
  does: "`summarize ... by bin()` groups rows into time buckets (bin rounds down to a multiple of the size). `percentiles()` returns the requested percentile.",
  src: [CONV, CONVOLD, KPCT, KBIN, KRENDER] });

q({ id: "q-kql-02", sk: "4.2b", t: "single", c: "c-kql-aggregate",
  s: "A query copied from an old wiki is `requests | where success == false | summarize count() by name`. It fails with a “table not found” error when you run it in the **Log Analytics workspace** behind a workspace-based Application Insights resource.",
  ask: "What is the equivalent query?",
  o: [
    ["`AppRequests | where Success == false | summarize count() by Name`",
     "In the workspace, requests live in `AppRequests`, and columns use PascalCase names such as `Success` and `Name`."],
    ["`union requests | where success == false | summarize count() by name`",
     "`union` doesn't create a table that doesn't exist in the workspace.",
     "Not a fix."],
    ["`AppRequests | where success == false | summarize count() by name`",
     "The table name is right, but the column names are still classic. KQL column names are case-sensitive.",
     "Change the columns too."],
    ["`AppTraces | where SeverityLevel >= 3 | summarize count() by Message`",
     "That counts error log lines, not failed requests.",
     "Right for log analysis."]
  ],
  a: [0], k: ["Log Analytics workspace", "table not found"],
  clue: "Classic `requests` → workspace `AppRequests`; `success`/`name` → `Success`/`Name`.",
  does: "Workspace-based Application Insights stores data in `App*` tables. The Application Insights Logs view still accepts the classic names, but the workspace itself uses the new schema.",
  src: [CONVOLD, CONV, LAQ] });

q({ id: "q-kql-03", sk: "4.2b", t: "single", c: "c-kql-aggregate",
  s: "A heartbeat table records one row per container replica every minute, with columns `Replica`, `TimeGenerated`, `Version`, and `Status`. You need the most recent row (all columns) for **each** replica.",
  ask: "Which query?",
  o: [
    ["`Heartbeats | summarize arg_max(TimeGenerated, *) by Replica`",
     "`arg_max` returns, per group, the row with the maximum of the first expression, and `*` keeps all its columns."],
    ["`Heartbeats | summarize max(TimeGenerated) by Replica`",
     "This returns only the latest time, not that row's `Version` and `Status`.",
     "Right if you only need the time."],
    ["`Heartbeats | top 1 by TimeGenerated desc`",
     "One row for the whole table, not per replica.",
     "Right for “the latest event overall”."],
    ["`Heartbeats | distinct Replica, Version, Status`",
     "This lists unique combinations without choosing the latest.",
     "Right for an inventory of values."]
  ],
  a: [0], k: ["most recent row (all columns)", "**each** replica"],
  clue: "“Latest row per group, all columns” is the arg_max pattern.",
  does: "`summarize arg_max(ExprToMaximize, *) by Group` keeps the full row where the expression is maximal in each group.",
  src: [KARG, KTOP] });

q({ id: "q-kql-04", sk: "4.2b", t: "single", c: "c-kql-join",
  s: "You join failed requests to dependency calls: `AppRequests | where Success == false | join (AppDependencies) on OperationId`. In one operation, `web`, `orchestrator`, and `retriever` each log a failed request, but the result shows **only one failed request per operation ID**. You need every request–dependency pair.",
  ask: "What should you change?",
  o: [
    ["Use `join kind=inner`.",
     "The default join kind is `innerunique`, which keeps only one left row per join key before matching. Three failed requests share one OperationId, so two are dropped. `inner` keeps every matching combination."],
    ["Use `join kind=leftouter`.",
     "This adds left rows with no match, which you don't need. It still matches all pairs, but returns extra unmatched requests.",
     "Right if you also need failed requests with no dependencies."],
    ["Swap the sides of the join.",
     "That changes which side is de-duplicated, but it still uses `innerunique`.",
     "Not a dependable fix."],
    ["Use `join kind=leftanti`.",
     "This returns left rows with **no** match, the opposite of what you need.",
     "Right for “failed requests that called nothing”."]
  ],
  a: [0], k: ["every request–dependency pair", "only one failed request per operation ID"],
  clue: "Unexpectedly few rows from a default join = innerunique de-duplication.",
  does: "Join flavors include innerunique (default), inner, leftouter, rightouter, fullouter, leftanti, rightanti, leftsemi, and rightsemi. Specify `kind=` when duplicates on the left key matter.",
  src: [KJOIN] });

q({ id: "q-kql-05", sk: "4.2b", t: "single", c: "c-kql-strings",
  s: "`AppExceptions` contains values in `ExceptionType` such as `SqlTimeoutException` and `HttpTimeoutError`. The filter `where ExceptionType has \"Timeout\"` returns **zero rows**.",
  ask: "Why, and what should you use?",
  o: [
    ["`has` matches whole terms only; use `contains \"Timeout\"`.",
     "Kusto indexes maximal runs of alphanumeric characters as terms. `has` looks for a whole term, and `contains` matches any substring."],
    ["`has` is case-sensitive, and the values use a capital T; use `has \"timeout\"`.",
     "`has` is case-insensitive. Case isn't the issue; term boundaries are.",
     "`has_cs` is the case-sensitive variant."],
    ["`has` only works on terms shorter than three characters.",
     "The opposite: the term index covers terms of three characters or more.",
     "Not the cause."],
    ["Use `==\"Timeout\"`.",
     "Equality needs the whole value to match exactly.",
     "Right for exact values."]
  ],
  a: [0], k: ["`SqlTimeoutException`", "**zero rows**"],
  clue: "The search word sits inside a longer alphanumeric run, so it isn't a term.",
  does: "`has` uses the term index and is faster, but matches whole terms only. `contains` scans for substrings. Prefer `has` when you are searching for whole words.",
  src: [KSTR, KHAS, KCONT] });

q({ id: "q-kql-06", sk: "4.2b", t: "single", c: "c-kql-aggregate",
  s: "A time chart of failed requests per 5 minutes uses `summarize count() by bin(TimeGenerated, 5m)`. In quiet periods there are no failures, and the line jumps straight between non-zero points, hiding the quiet periods. You want those buckets shown as **0**.",
  ask: "Which change does this?",
  o: [
    ["Use `make-series ... default=0 ... step 5m`.",
     "make-series builds a full time axis and fills absent buckets with the default value (0 by default)."],
    ["Add `| where count_ > 0`.",
     "That removes rows. It doesn't add the missing buckets.",
     "Never helps here."],
    ["Use `bin(TimeGenerated, 1m)` so every minute gets a row.",
     "Smaller bins don't create rows where there is no data.",
     "Right for higher time resolution."],
    ["Use `render columnchart`.",
     "Changes the visual only. Empty buckets are still absent.",
     "A style choice."]
  ],
  a: [0], k: ["no failures", "shown as **0**"],
  clue: "Absent rows can't be charted. make-series fills them in.",
  does: "`summarize by bin()` only emits buckets that have rows. `make-series` emits a value for every step on the axis and uses DefaultValue (0 unless set) where there are no rows.",
  src: [KMS, KSUM, KRENDER] });

q({ id: "q-kql-07", sk: "4.2b", t: "single", cs: "northwind", c: "c-kql-aggregate",
  s: "You need the failure **rate in percent** per service for the last 24 hours, in a single query on the workspace.",
  ask: "Which query?",
  o: [
    ["`AppRequests | where TimeGenerated > ago(24h) | summarize failed = countif(Success == false), total = count() by AppRoleName | extend rate = 100.0 * failed / total`",
     "`countif` and `count` in one summarize give both numbers per service. `100.0` forces real-number division."],
    ["`AppRequests | where TimeGenerated > ago(24h) | where Success == false | summarize count() by AppRoleName`",
     "This gives failure counts, not a rate. Busier services look worse.",
     "Right for absolute failure volume."],
    ["`AppRequests | where TimeGenerated > ago(24h) | summarize dcount(Success) by AppRoleName`",
     "`dcount` counts distinct values (at most 2 here).",
     "Not meaningful here."],
    ["`AppRequests | where TimeGenerated > ago(24h) | summarize failed = countif(Success == false), total = count() by AppRoleName | extend rate = failed / total * 100`",
     "Both counts are integers (long), so `failed / total` is integer division and usually returns 0.",
     "Multiply by `100.0` first, or convert with `todouble()`."]
  ],
  a: [0], k: ["rate in percent", "single query"],
  clue: "A rate needs both counts in one summarize, plus real-number division.",
  does: "`countif(predicate)` counts the rows where the predicate is true, inside the same summarize as `count()`.",
  src: [KCIF, KSUM] });

q({ id: "q-kql-08", sk: "4.2b", t: "single", cs: "northwind", c: "c-kql-join",
  s: "A user reports a slow answer. You have the operation ID from the response header and want every request, dependency call, and log line across `web`, `orchestrator`, and `retriever` for that one user request, in time order.",
  ask: "Which query?",
  o: [
    ["`union AppRequests, AppDependencies, AppTraces | where OperationId == \"<id>\" | order by TimeGenerated asc`",
     "All telemetry in one trace shares the operation ID, so filtering a union on it collects every service's rows in one timeline."],
    ["`AppRequests | where OperationId == \"<id>\"`",
     "This returns only the incoming requests, not the dependency calls or log lines.",
     "Right for “which services received this request”."],
    ["`AppRequests | where AppRoleName == \"web\" | join kind=inner (AppDependencies) on OperationId | order by TimeGenerated asc`",
     "No filter on this operation ID, and no logs. It also returns every operation for `web`.",
     "Not targeted."],
    ["`AppTraces | where Message has \"<id>\"`",
     "This works only if the ID was logged in the message text, and it misses requests and dependencies.",
     "Fragile."]
  ],
  a: [0], k: ["operation ID", "for that one user request, in time order"],
  clue: "One user request = one operation ID across every table and every service.",
  does: "Telemetry from a request or page view sets the operation ID, and all related telemetry carries the same value. That is how end-to-end transaction views are built.",
  src: [OTDM, CONV] });
})();
