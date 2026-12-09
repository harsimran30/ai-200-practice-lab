/* Domain 1: Develop containerized solutions on Azure (30 questions) */
(function () {
var L = AI200.L, q = AI200.q;
var TAGS = ["Image tag best practices", L("azure/container-registry/container-registry-image-tag-version")];
var LOCK = ["Lock images in Azure Container Registry", L("azure/container-registry/container-registry-image-lock")];
var SKUS = ["Azure Container Registry SKU features and limits", L("azure/container-registry/container-registry-skus")];
var GEO = ["Geo-replication in Azure Container Registry", L("azure/container-registry/container-registry-geo-replication")];
var PURGE = ["Purge tags and manifests (acr purge)", L("azure/container-registry/container-registry-auto-purge")];
var ROLES = ["Azure Container Registry roles and permissions", L("azure/container-registry/container-registry-rbac-built-in-roles-overview")];
var ACAPULL = ["Container Apps image pull with managed identity", L("azure/container-apps/managed-identity-image-pull")];
var TOKENS = ["ACR repository-scoped tokens", L("azure/container-registry/container-registry-token-based-repository-permissions")];
var QTASK = ["Quickstart: build an image with ACR Tasks (az acr build)", L("azure/container-registry/container-registry-quickstart-task-cli")];
var TASKS = ["ACR Tasks overview", L("azure/container-registry/container-registry-tasks-overview")];
var BASE = ["ACR Tasks base image updates", L("azure/container-registry/container-registry-tasks-base-images")];
var MULTI = ["Multi-step ACR tasks", L("azure/container-registry/container-registry-tasks-multi-step")];
var SCHED = ["Run an ACR task on a schedule", L("azure/container-registry/container-registry-tasks-scheduled")];
var CUSTOM = ["Configure a custom container in App Service", L("azure/app-service/configure-custom-container")];
var KVREF = ["Use Key Vault references as app settings", L("azure/app-service/app-service-key-vault-references")];
var KVRBAC = ["Key Vault RBAC guide", L("azure/key-vault/general/rbac-guide")];
var SLOTS = ["Set up staging environments (deployment slots)", L("azure/app-service/deploy-staging-slots")];
var REV = ["Revisions in Azure Container Apps", L("azure/container-apps/revisions")];
var REVM = ["Manage revisions in Azure Container Apps", L("azure/container-apps/revisions-manage")];
var TRAFFIC = ["Traffic splitting in Azure Container Apps", L("azure/container-apps/traffic-splitting")];
var SECRETS = ["Manage secrets in Azure Container Apps", L("azure/container-apps/manage-secrets")];
var INGRESS = ["Ingress in Azure Container Apps", L("azure/container-apps/ingress-overview")];
var CONNECT = ["Communicate between container apps", L("azure/container-apps/connect-apps")];
var WP = ["Workload profiles in Azure Container Apps", L("azure/container-apps/workload-profiles-overview")];
var SCALE = ["Scaling in Azure Container Apps", L("azure/container-apps/scale-app")];
var JOBS = ["Jobs in Azure Container Apps", L("azure/container-apps/jobs")];
var AKSQS = ["Quickstart: deploy an AKS cluster and app with a manifest", L("azure/aks/learn/quick-kubernetes-deploy-cli")];
var SVC = ["Services in AKS (ClusterIP, LoadBalancer)", L("azure/aks/concepts-network-services")];
var ATTACH = ["Integrate ACR with AKS (--attach-acr)", L("azure/aks/cluster-container-registry-integration")];
var PULLTS = ["Troubleshoot image pulls from ACR to AKS", L("troubleshoot/azure/azure-kubernetes/connectivity/cannot-pull-image-from-acr-to-aks-cluster")];
var WI = ["Microsoft Entra Workload ID on AKS", L("azure/aks/workload-identity-overview")];
var CONNTS = ["Troubleshoot connections to apps in AKS", L("troubleshoot/azure/azure-kubernetes/connectivity/connection-issues-application-hosted-aks-cluster")];
var CRASH = ["Pod stuck in CrashLoopBackOff", L("troubleshoot/azure/azure-kubernetes/create-upgrade-delete/pod-stuck-crashloopbackoff-mode")];
var OOM = ["Identify memory saturation and OOMKilled in AKS", L("troubleshoot/azure/azure-kubernetes/availability-performance/identify-memory-saturation-aks")];
var ACALOG = ["Monitor logs in Container Apps with Log Analytics", L("azure/container-apps/log-monitoring")];
var ACALOGGING = ["Application logging in Azure Container Apps", L("azure/container-apps/logging")];
var CONSOLE = ["Connect to a container console in Container Apps", L("azure/container-apps/container-console")];
var ACATS = ["Troubleshooting in Azure Container Apps", L("azure/container-apps/troubleshooting")];

/* ---------- 1.1a Azure Container Registry ---------- */
q({ id: "q-acr-01", sk: "1.1a", t: "single", cs: "tailspin", c: "c-acr-tags",
  s: "Tailspin's release pipeline builds `answer-api`, runs integration tests against the image, and then deploys it to production. Last month a replica restarted and pulled an image that had never been tested.",
  ask: "How should the pipeline tag and deploy images to meet requirement R2?",
  o: [
    ["Push every build as `answer-api:latest` and redeploy the container app after each push.",
     "`latest` is a stable tag. A stable tag is a name the team reuses, so it moves to each new push. A replica that restarts pulls whatever `latest` points to at that moment, which may be a newer, untested build.",
     "This would fit a dev environment whose goal is “always run the newest build”, not “run the tested build”."],
    ["Push builds as `answer-api:2.4`, re-pushing that tag for every 2.4.x patch, and deploy `answer-api:2.4`.",
     "`2.4` is also a stable tag. Re-pushing it for each patch changes the image behind the name. Production could silently move to a patch nobody tested.",
     "Stable tags are the right choice for base images that should keep receiving patches, such as a shared Python base image."],
    ["Tag each build with its build ID (`answer-api:20261204.3`), deploy that tag, and lock it.",
     "A unique tag names one build only. Production now references the image that passed testing, and the build ID traces back to the pipeline run. Locking the deployed tag stops anyone from pushing a different image under that tag or deleting it."],
    ["Keep `answer-api:latest`, but enable geo-replication on `tailspinacr` so every region and replica pulls an identical copy of the image.",
     "Geo-replication copies registry content to other regions for faster, more resilient pulls. It does not change which image a tag points to. It also needs the Premium tier, and `tailspinacr` is Standard.",
     "Choose geo-replication when the requirement is low-latency or resilient pulls in several regions."]
  ],
  a: [2], k: ["exact image that passed testing", "pulled an image that had never been tested"],
  clue: "“The exact image that passed testing” rules out any tag that can move. Stable tags (`latest`, `2.4`) are designed to move. Only a unique tag (or digest) pins one build.",
  does: "Unique tagging gives every build its own name. Deploying by that name means a restart pulls the same bytes that were tested. Microsoft also recommends locking deployed tags (`az acr repository update ... --write-enabled false`) so the tag cannot be overwritten or deleted.",
  src: [TAGS, LOCK] });

q({ id: "q-acr-02", sk: "1.1a", t: "single", c: "c-acr-premium",
  s: "A Standard-tier registry in East US serves container apps that now also run in West Europe and Australia East. Image pulls in those regions are slow. Security also requires that the registry be reachable only through private endpoints in each region's virtual network.",
  ask: "What is the simplest way to meet both requirements?",
  o: [
    ["Upgrade to Premium, add geo-replicas in both regions, and add private endpoints.",
     "Premium adds both missing features. Geo-replicas place a copy of every image near each region, so pulls stay local. Private endpoints (Azure Private Link) give the registry a private IP address inside each virtual network. One registry name still serves all regions."],
    ["Create a Standard registry in each region and push every image to all three registries.",
     "Local registries do fix pull latency, but Standard does not support private endpoints, so the security requirement fails. You also have to manage three names and three pushes per build.",
     "This becomes reasonable only if the regions must stay isolated from each other on purpose, for example for data residency, and the registries are Premium."],
    ["Keep the Standard tier and add artifact cache rules for the application repositories.",
     "Artifact cache rules cache images pulled from an upstream registry, such as Docker Hub, inside your registry. They do not create copies in other regions, and they do not add private endpoints.",
     "Use cache rules when the problem is depending on, or being throttled by, a public upstream registry."],
    ["Keep the Standard tier, enable dedicated data endpoints in each region, and restrict the registry firewall to the VNets.",
     "Dedicated data endpoints are a Premium feature. They give image layer downloads registry-specific URLs instead of wildcard storage URLs, which makes firewall rules tighter. They do not replicate images.",
     "Dedicated data endpoints help when a firewall must allow precise registry hostnames, on a Premium registry."]
  ],
  a: [0], k: ["only through private endpoints", "Image pulls in those regions are slow", "Standard-tier"],
  clue: "Two needs: local pulls in several regions and private endpoints. Both are Premium-only in Azure Container Registry, so any answer that stays on Standard fails.",
  does: "Premium geo-replication turns one registry into a multi-region registry. Clients use one login server name; Azure routes each pull to the nearest replica. Private endpoints then restrict network access to your virtual networks.",
  src: [SKUS, GEO] });

q({ id: "q-acr-03", sk: "1.1a", t: "single", c: "c-acr-purge-lock",
  s: "Every pull request pushes an image tagged `ci-<number>` to the `answer-api` repository. Storage keeps growing. Production uses build-ID tags that are locked. You want a scheduled ACR task that removes `ci-` tags older than seven days and also frees the layers those images leave behind.",
  ask: "Which command should the task run?",
  o: [
    ["`acr purge --filter 'answer-api:^ci-.*' --ago 7d --untagged`",
     "The filter matches only tags that start with `ci-`. `--ago 7d` limits deletion to images older than seven days. `--untagged` then deletes manifests left with no tag, which is what actually frees storage."],
    ["`acr purge --filter 'answer-api:.*' --ago 7d`",
     "The regular expression `.*` matches every tag, so any unlocked tag older than seven days is deleted, not just CI images. Without `--untagged`, manifests left behind also keep using storage.",
     "This works only if the whole repository is disposable after seven days."],
    ["`az acr repository delete --name tailspinacr --repository answer-api`",
     "This deletes the entire repository, including production images. It ignores age entirely.",
     "Use it only to retire an application whose images are no longer needed at all."],
    ["Enable the retention policy for untagged manifests with a seven-day window.",
     "The retention policy deletes only manifests that already have no tags. The `ci-` tags still exist, so nothing is removed. The policy is also Premium-only.",
     "This fits a Premium registry where stable tags are re-pushed and orphaned manifests pile up."]
  ],
  a: [0], k: ["older than seven days", "also frees the layers", "`ci-<number>`"],
  clue: "Three constraints: only `ci-` tags, only older than seven days, and actually free storage. Each one maps to one part of the command: the regex filter, `--ago`, and `--untagged`.",
  does: "`acr purge` runs inside an ACR task (on demand or on a timer). It deletes tags that match a repository:regex filter and are older than the `--ago` duration. Deleting a tag alone leaves the image manifest; `--untagged` removes those tag-less manifests so storage is released. Locked images are skipped.",
  src: [PURGE, LOCK] });

q({ id: "q-acr-04", sk: "1.1a", t: "single", cs: "tailspin", c: "c-acr-pull-identity",
  s: "You are configuring how `answer-api` and `doc-ingest` pull their images from `tailspinacr`.",
  ask: "Which configuration meets requirement R1 while granting the least privilege?",
  o: [
    ["Enable the registry admin user and store its password as a Container Apps secret.",
     "The admin user is a shared username and password with full push and pull rights. Storing it as a secret still puts a registry password in app configuration, which R1 forbids.",
     "The admin user is acceptable only for quick tests, never for production apps."],
    ["Managed identity per app with AcrPull on `tailspinacr`, set as the app's registry identity.",
     "A managed identity is an Entra identity that Azure creates and rotates for the app, so no password exists in configuration. AcrPull allows pulling images and nothing else, which is least privilege."],
    ["Give each container app a managed identity and assign it the AcrPush role on `tailspinacr`.",
     "This avoids passwords, but AcrPush also allows pushing images. A running app never needs to push, so this grants more than required.",
     "AcrPush fits a build agent or pipeline identity that publishes images."],
    ["Create a repository-scoped token with a scope map that allows pull, and reference the token's generated password from a Key Vault secret.",
     "A token limits access to specific repositories, but it is still a password-based credential configured on the app. R1 rules out registry passwords.",
     "Tokens fit clients that cannot use Microsoft Entra, such as an external partner's build system."]
  ],
  a: [1], k: ["least privilege", "No registry passwords or connection strings in any app configuration"],
  clue: "R1 removes every password-based option (admin user, tokens). “Least privilege” then picks AcrPull over AcrPush.",
  does: "Container Apps can pull from ACR with a system- or user-assigned managed identity. The identity gets the AcrPull role on the registry; the app's registry setting names the identity instead of a username and password.",
  src: [ACAPULL, ROLES] });

q({ id: "q-acr-05", sk: "1.1a", t: "single", c: "c-acr-pull-identity",
  s: "A partner company must pull only the `models/scorer` repository from your registry. Their build system is outside your Microsoft Entra tenant and supports only `docker login` with a username and password. The registry contains other private repositories.",
  ask: "What should you give the partner?",
  o: [
    ["A token with a scope map: `content/read` on `models/scorer`.",
     "A token is a non-Entra username and password that you create in the registry. Its scope map lists which repositories and actions it can use, so the partner can pull one repository and nothing else. You can disable or regenerate it at any time."],
    ["The registry admin user credentials.",
     "The admin user has push and pull rights on every repository in the registry. That exposes all your other private images.",
     "Never for third parties; at most for a short personal test."],
    ["Enable anonymous pull access on the registry.",
     "Anonymous pull lets anyone on the internet pull any repository without credentials. That exposes all repositories, not just one.",
     "Use it only for a registry whose entire content is public by design."],
    ["Invite the partner as a guest and assign AcrPull to their service principal on the registry.",
     "Role assignments need an identity in your Entra tenant (or a guest identity), and the partner's system cannot use Entra sign-in. AcrPull on the registry would also cover every repository.",
     "This works for an Entra-capable client; limit it with repository permissions if the registry supports them."]
  ],
  a: [0], k: ["only the `models/scorer` repository", "supports only `docker login` with a username and password", "outside your Microsoft Entra tenant"],
  clue: "Two facts decide it: the client cannot use Entra, and access must be limited to one repository. Repository-scoped tokens exist for exactly that combination.",
  does: "You create a scope map (for example `repositories/models/scorer/content/read`) and a token linked to it. ACR generates passwords for the token. The partner runs `docker login` with the token name and password and can pull only that repository.",
  src: [TOKENS, SKUS] });

/* ---------- 1.1b ACR Tasks ---------- */
q({ id: "q-acrt-01", sk: "1.1b", t: "single", c: "c-acr-task-types",
  s: "A developer's locked-down laptop cannot run Docker. They want to build an image from a Dockerfile in a local folder that has not been committed to Git yet, and store the result in `tailspinacr`.",
  ask: "Which command should they run?",
  o: [
    ["`az acr build --registry tailspinacr --image answer-api:dev-1 .`",
     "This is an ACR quick task. The CLI uploads the local folder (the build context) to Azure, the registry builds the Dockerfile on Azure compute, and it pushes the image. No local Docker engine is needed."],
    ["`az acr import --name tailspinacr --source answer-api:dev-1`",
     "`az acr import` copies an image that already exists in another registry. It cannot build from a Dockerfile.",
     "Use import to bring a public or partner image into your registry."],
    ["`az acr task create` with a Git context and a commit trigger.",
     "A triggered task builds from a Git repository when someone commits. The code here is not committed yet, so the task has nothing to build.",
     "Correct once the code is in Git and you want automatic builds on every commit."],
    ["`docker build` followed by `az acr login` and `docker push`.",
     "These commands need a local Docker engine, which the laptop does not have.",
     "This is the usual inner loop when Docker is available locally."]
  ],
  a: [0], k: ["cannot run Docker", "has not been committed to Git yet"],
  clue: "“Cannot run Docker” removes local builds. “Not committed to Git” removes Git-triggered tasks. A quick task builds from a local context in Azure.",
  does: "`az acr build` sends the current directory as the build context to the registry, runs the Docker build in Azure, streams the log back, and pushes the image to the registry on success.",
  src: [QTASK, TASKS] });

q({ id: "q-acrt-02", sk: "1.1b", t: "single", c: "c-acr-task-triggers",
  s: "All Python services build `FROM tailspinacr.azurecr.io/base/python:3.12` as their final (runtime) stage. When the platform team pushes a patched base image, every service image must be rebuilt right away. Images must not be rebuilt when nothing changed.",
  ask: "What should you configure?",
  o: [
    ["An ACR task per service with its base image update trigger enabled.",
     "Tasks track the runtime base image of the Dockerfile. When the base image in an Azure container registry is updated, ACR triggers the dependent task immediately. The base-image trigger is on by default."],
    ["An ACR task per service with a timer trigger of `0 * * * *`.",
     "A timer rebuilds every hour whether or not the base image changed, and it can lag up to an hour behind the patch.",
     "Timers fit work that must run on a calendar, such as nightly test runs."],
    ["Move the base image reference into the first (build) stage of a multi-stage Dockerfile.",
     "ACR tasks track base image updates only for the runtime stage. A base image used only in a build stage does not trigger rebuilds, so this would break automatic patching.",
     "Keep build tools in an early stage for smaller images, but keep the patched runtime base in the final stage."],
    ["Enable a registry webhook on the base image repository that restarts and redeploys every App Service app when the base image is pushed.",
     "A webhook can restart or redeploy apps, but the service images themselves are not rebuilt. They still contain the old base layers.",
     "Use webhooks for continuous deployment of an already-rebuilt image."]
  ],
  a: [0], k: ["right away", "must not be rebuilt when nothing changed", "final (runtime) stage"],
  clue: "“Right away” and “not when nothing changed” describe an event trigger, not a schedule. “Runtime stage” matters because ACR tracks only runtime base images.",
  does: "When you create a task from a Dockerfile, ACR records its base image dependency. A push of a new base image digest to an Azure registry triggers the task immediately (public registries are polled every 10–60 minutes).",
  src: [BASE, TASKS] });

q({ id: "q-acrt-03", sk: "1.1b", t: "single", c: "c-acr-task-types",
  s: "Before publishing `answer-api`, you must start the new API container, run a separate test image that sends HTTP requests to it, and push the API image only if the tests pass. Everything must run in Azure without a build agent.",
  ask: "Which ACR Tasks feature should you use?",
  o: [
    ["A multi-step task defined in YAML with `build`, `cmd`, and `push` steps.",
     "Multi-step tasks run several containers in one sandbox. One `cmd` step starts the API container, another runs the test container against it, and the `push` step runs only after the earlier steps succeed."],
    ["A quick task (`az acr build`) with a `RUN pytest` line in the Dockerfile.",
     "A `RUN` line executes during the image build, before the API is running as a container. It cannot send HTTP requests to a running instance of the API.",
     "Enough when tests are plain unit tests that need no running service."],
    ["`az acr run --cmd` with the test image.",
     "`az acr run --cmd` runs a single container. It does not build the API, start it alongside the tests, or push conditionally.",
     "Use it for one-off commands such as `acr purge`."],
    ["A task with a timer trigger that runs the tests every night.",
     "A timer decides when a task runs, not what it runs. The problem is the sequence of build, test, and conditional push.",
     "Add a timer if the multi-step task should also run on a schedule."]
  ],
  a: [0], k: ["start the new API container", "push the API image only if the tests pass", "sends HTTP requests to it"],
  clue: "Several containers must run together, and the push depends on the test result. That is a multi-step workflow.",
  does: "A multi-step task (`acr-task.yaml`) lists steps. `build` creates images, `cmd` runs containers (they share a network in the task sandbox), and `push` publishes images. Steps run in order, and a failed step stops the run.",
  src: [MULTI, TASKS] });

q({ id: "q-acrt-04", sk: "1.1b", t: "single", c: "c-acr-task-triggers",
  s: "A nightly ACR task must rebuild an image every day at 02:00 UTC to pick up OS package updates.",
  ask: "Which value should you pass to `--schedule` when you create the task?",
  o: [
    ["`\"0 2 * * *\"`",
     "ACR timer triggers use five-field cron: minute, hour, day of month, month, day of week, in UTC. Minute 0 of hour 2, every day."],
    ["`\"2 0 * * *\"`",
     "The first field is the minute. This runs at 00:02 UTC.",
     "Correct if the requirement were two minutes past midnight."],
    ["`\"0 0 2 * * *\"`",
     "Six fields is the NCRONTAB format that Azure Functions timer triggers use (seconds first). ACR expects five fields.",
     "Use this six-field form in an Azure Functions timer trigger for 02:00 daily."],
    ["`\"0 2 1 * *\"`",
     "The third field is the day of the month. This runs at 02:00 UTC on the first day of each month only.",
     "Correct for a monthly rebuild."]
  ],
  a: [0], k: ["every day at 02:00 UTC", "`--schedule`"],
  clue: "ACR timers take a five-field cron expression evaluated in UTC. Read the fields left to right: minute, hour, day, month, weekday.",
  does: "`az acr task create ... --schedule \"0 2 * * *\"` adds a timer trigger. The task then runs daily at 02:00 UTC, in addition to any other triggers it has.",
  src: [SCHED] });

/* ---------- 1.1c App Service containers ---------- */
q({ id: "q-app-01", sk: "1.1c", t: "single", c: "c-appsvc-port-env",
  s: "You deploy a custom Linux container to Azure App Service. The container runs `uvicorn` on port 8000. The site never starts, and the log says the container did not respond to HTTP pings on port 80.",
  ask: "What should you change?",
  o: [
    ["Add the app setting `WEBSITES_PORT=8000`.",
     "App Service assumes a custom container listens on port 80. `WEBSITES_PORT` tells the platform which port to forward requests (and its startup pings) to."],
    ["Set the Health check path to `/health`.",
     "Health check removes unhealthy instances from the load balancer after the app is running. It does not change which port the platform probes at startup.",
     "Add it after the port is fixed, to detect broken instances."],
    ["Set the ingress target port to 8000.",
     "Target port is an Azure Container Apps ingress setting. App Service has no ingress target port.",
     "This is the fix for the same symptom in Container Apps."],
    ["Add the app setting `WEBSITES_ENABLE_APP_SERVICE_STORAGE=true`.",
     "This setting controls whether the `/home` directory is shared persistent storage. It has nothing to do with ports.",
     "Use it when the container must keep files across restarts."]
  ],
  a: [0], k: ["port 8000", "did not respond to HTTP pings on port 80"],
  clue: "The log says the platform probed port 80, but the app listens on 8000. The fix is to tell App Service the container's port.",
  does: "App settings are passed to the container as environment variables, and a few, like `WEBSITES_PORT`, also configure the platform. With `WEBSITES_PORT=8000`, the front end sends traffic to port 8000.",
  src: [CUSTOM] });

q({ id: "q-app-02", sk: "1.1c", t: "single", c: "c-appsvc-kvref",
  s: "A containerized Python app on App Service reads its Azure OpenAI key from the environment variable `OPENAI_API_KEY`. The key must live only in Key Vault (RBAC permission model). You must not change application code.",
  ask: "What should you configure?",
  o: [
    ["Managed identity with Key Vault Secrets User; set `OPENAI_API_KEY` to a `@Microsoft.KeyVault(SecretUri=...)` reference.",
     "A Key Vault reference is an app setting whose value points at a secret. App Service resolves it with the app's identity and passes the secret value to the container as an ordinary environment variable, so the code is unchanged. Secrets User is the role that can read secret values."],
    ["Managed identity with Key Vault Reader on `kv-app`; set `OPENAI_API_KEY` to the same `@Microsoft.KeyVault(SecretUri=...)` reference.",
     "Key Vault Reader can read vault and secret metadata but not secret values. The reference fails to resolve.",
     "Reader fits an auditor who must list secrets without reading them."],
    ["Paste the key into the `OPENAI_API_KEY` app setting and mark it as a deployment slot setting.",
     "This copies the key into App Service configuration, so Key Vault is no longer the only place it lives. Slot settings only control swap behavior.",
     "Acceptable only where no vault requirement exists."],
    ["Mount the secret with the Secrets Store CSI driver.",
     "The Secrets Store CSI driver is a Kubernetes (AKS) add-on. App Service does not use it.",
     "Correct on AKS when pods need secrets mounted as files."]
  ],
  a: [0], k: ["must not change application code", "only in Key Vault", "RBAC permission model"],
  clue: "“No code change” means the value must still arrive as `OPENAI_API_KEY`. “Only in Key Vault” plus RBAC means a Key Vault reference resolved by an identity with a role that can read secret values.",
  does: "App Service sees the `@Microsoft.KeyVault(...)` syntax, authenticates as the app's managed identity, fetches the secret, and injects its value as the environment variable. The vault remains the single source.",
  src: [KVREF, KVRBAC] });

q({ id: "q-app-03", sk: "1.1c", t: "single", c: "c-appsvc-kvref",
  s: "An App Service app uses a versionless Key Vault reference (`SecretUri=https://kv-app.vault.azure.net/secrets/db-password`). You rotate the secret by adding a new version. Two hours later the app still connects with the old password.",
  ask: "What explains this, and how do you make the app use the new value now?",
  o: [
    ["Values are cached and refetched every 24 hours; a configuration change refetches now.",
     "Versionless references follow the latest version, but App Service caches resolved values for up to 24 hours. Any configuration change restarts the app and forces a fresh fetch of every reference."],
    ["Versionless references resolve once at creation and never update; edit the reference to include the new version ID and save.",
     "Versionless references do update to the latest version, within 24 hours. Pinning a version would actually stop future rotations from flowing through.",
     "Pin a version only when you must control exactly when a new secret is used."],
    ["The managed identity needs Key Vault Secrets Officer to read new versions.",
     "Reading any version of a secret needs only Secrets User. The app already reads the old version, so permissions are fine.",
     "Secrets Officer fits an identity that creates or rotates secrets."],
    ["Soft delete is keeping the old version active; purge the old version.",
     "Soft delete applies to deleted objects. Adding a version does not delete the old one, and the app's problem is caching, not deletion.",
     "Purge matters when you must reuse a deleted secret's name immediately."]
  ],
  a: [0], k: ["versionless", "Two hours later", "still connects with the old password"],
  clue: "The reference is versionless, so the app should eventually move. “Two hours later” fits a cache with a longer refresh interval: 24 hours.",
  does: "Restarting via any configuration change (or waiting for the 24-hour refresh) makes App Service resolve the reference again and pick up the newest secret version.",
  src: [KVREF] });

q({ id: "q-app-04", sk: "1.1c", t: "single", c: "c-appsvc-slot-settings",
  s: "An App Service app has a `staging` slot. Both slots read the setting `COSMOS_ENDPOINT`; staging points to a test account. After you swap staging into production, production starts writing to the test account.",
  ask: "What should you do before the next swap?",
  o: [
    ["Mark `COSMOS_ENDPOINT` as a deployment slot setting in both slots.",
     "A deployment slot setting stays with its slot during a swap. Production keeps its production endpoint and staging keeps its test endpoint, while the code moves."],
    ["Use different setting names, such as `COSMOS_ENDPOINT_PROD` and `COSMOS_ENDPOINT_STAGING`.",
     "The same code runs in both slots and reads one name. Different names would need code that knows which slot it is in.",
     "Only workable if the app chooses the name by environment, which this app does not do."],
    ["Use swap with preview.",
     "Swap with preview lets you validate staging with production's settings before completing the swap, but settings that are not slot settings still move with the content when the swap completes.",
     "Use it to warm up and verify before a risky swap, after slot settings are correct."],
    ["Enable auto swap on the staging slot.",
     "Auto swap only automates when the swap happens. Settings would still move.",
     "Use it for continuous deployment once slot settings are right."]
  ],
  a: [0], k: ["production starts writing to the test account", "Both slots read the setting"],
  clue: "A setting moved with the swap that should have stayed put. The feature that pins a setting to a slot is the deployment slot setting.",
  does: "When you check “Deployment slot setting”, App Service treats the value as sticky. During a swap, code and non-sticky settings move; sticky settings remain with the slot.",
  src: [SLOTS] });

/* ---------- 1.2a Container Apps revisions and environment ---------- */
q({ id: "q-aca-01", sk: "1.2a", t: "single", cs: "tailspin", c: "c-aca-revision-modes",
  s: "`answer-api` currently runs in single revision mode. You are releasing version 2.5.",
  ask: "Which approach meets requirement R3 with the least extra infrastructure?",
  o: [
    ["Multiple revision mode; deploy 2.5; weights 90/10 (current/new).",
     "Multiple revision mode keeps several revisions active at once. Ingress traffic splitting then sends a set percentage of real user traffic to each revision."],
    ["Stay in single revision mode and deploy 2.5.",
     "In single revision mode the new revision replaces the old one: once it is ready it receives 100% of traffic.",
     "Fine for routine releases without a canary phase."],
    ["Deploy 2.5 as a new revision and add the label `canary` to it.",
     "A label gives that revision its own URL. Users on the main URL never reach it, so it gets 0% of user traffic unless someone shares the label URL.",
     "Labels fit testing by a known group, such as QA, before any traffic split."],
    ["Deploy 2.5 as a second container app in the same environment and split traffic with weighted DNS records.",
     "This works but adds a second app, DNS management, and duplicated configuration. Container Apps splits traffic between revisions natively.",
     "A second app makes sense when the versions need different environments or regions."]
  ],
  a: [0], k: ["10% of user traffic", "single revision mode", "least extra infrastructure"],
  clue: "A percentage of user traffic means traffic splitting. Traffic splitting needs more than one active revision, so the app must be in multiple revision mode.",
  does: "After `az containerapp revision set-mode --mode multiple`, deploy the new revision, then run `az containerapp ingress traffic set --revision-weight <old>=90 <new>=10`. Move the weights to 100% when you are satisfied.",
  src: [REV, TRAFFIC] });

q({ id: "q-aca-02", sk: "1.2a", t: "single", c: "c-aca-revision-scope",
  s: "A container app reads `DB_PASSWORD` through an environment variable that references the Container Apps secret `db-pass` (`secretRef`). You update the secret's value. An hour later, running replicas still use the old password.",
  ask: "What must you do so the app uses the new value?",
  o: [
    ["Restart the active revision, or deploy a new revision.",
     "Secrets are application-scope settings. Changing them does not create a revision, and running containers keep the environment they started with. A restart or a new revision starts containers that read the new value."],
    ["Nothing; secret changes create a new revision automatically within a few minutes.",
     "Secret changes are application-scope and explicitly do not create new revisions.",
     "Image, environment variable, and scale rule changes (revision-scope) do create a new revision."],
    ["Change the revision mode to multiple.",
     "Revision mode controls how many revisions can be active. It does not reload secrets into running containers.",
     "Change mode only when you need traffic splitting or blue-green releases."],
    ["Delete the secret and create it again with the same name.",
     "Deleting a secret that a revision still references causes problems, and recreating it still does not restart running containers.",
     "Delete a secret only after no active revision references it."]
  ],
  a: [0], k: ["running replicas still use the old password", "update the secret's value"],
  clue: "The value changed but running containers did not. That points to a setting that does not create a new revision: secrets are application-scope.",
  does: "Container Apps passes secret values into containers when they start. `az containerapp revision restart` (or a new revision) starts new containers, which receive the updated secret.",
  src: [REV, SECRETS] });

q({ id: "q-aca-03", sk: "1.2a", t: "multi", c: "c-aca-revision-scope",
  s: "A container app runs in multiple revision mode. You plan several changes and want to know which ones produce a new revision.",
  ask: "Which TWO changes create a new revision?",
  o: [
    ["Changing the container image tag.",
     "The image is part of `properties.template`. Any template change is revision-scope and creates a new, immutable revision."],
    ["Changing the maximum replica count in the scale settings.",
     "Scale settings live in `properties.template` too, so the change creates a new revision. In multiple revision mode the old revision keeps its old scale rules."],
    ["Changing the value of a secret.",
     "Secrets live in `properties.configuration`. Configuration changes apply to all revisions and create no new revision.",
     "It would create one only if you also changed something in the template."],
    ["Changing traffic weights between revisions.",
     "Traffic rules are part of ingress configuration, an application-scope setting.",
     "Traffic changes never create revisions; they route between existing ones."],
    ["Enabling ingress.",
     "Ingress configuration is application-scope.",
     "Same as traffic: configuration, not template."]
  ],
  a: [0, 1], k: ["Which TWO changes create a new revision"],
  clue: "Ask where the setting lives. `properties.template` (containers, images, environment variables, scale rules, revision suffix) is revision-scope. `properties.configuration` (secrets, ingress, traffic, registries, revision mode) is application-scope.",
  does: "A revision is an immutable snapshot of the template. Template changes create a new snapshot; configuration changes update the app globally.",
  src: [REV, SCALE] });

q({ id: "q-aca-04", sk: "1.2a", t: "single", c: "c-aca-ingress",
  s: "In the Container Apps environment `cae-prod`, the app `answer-api` must stay internet-facing. A new app, `vector-svc`, serves HTTP and must be callable only by other apps in the same environment.",
  ask: "How should you configure `vector-svc`?",
  o: [
    ["Enable ingress limited to the environment (internal).",
     "Internal ingress gives `vector-svc` an endpoint that only apps in the same environment can reach. Callers can use `http://vector-svc`. Other apps in the environment are unaffected."],
    ["Disable ingress.",
     "With ingress disabled the app has no HTTP endpoint at all, so other apps cannot call it.",
     "Right for background workers that only pull work from a queue."],
    ["Enable external ingress and require client certificates.",
     "The endpoint is still exposed to the internet; certificates only add a check at the door.",
     "Use client certificates when external partners must call the app with mutual TLS."],
    ["Recreate `cae-prod` as an internal (VNet-only) environment and redeploy all apps.",
     "An internal environment makes every app's external endpoint private to the virtual network, which would break `answer-api`.",
     "Choose an internal environment when no app in it should face the internet."]
  ],
  a: [0], k: ["must stay internet-facing", "callable only by other apps in the same environment"],
  clue: "The restriction applies to one app, not the whole environment. Ingress visibility is set per app.",
  does: "Internal ingress publishes the app at an `.internal.` FQDN and the short name `http://<app-name>` inside the environment. Traffic between the apps never leaves the environment.",
  src: [INGRESS, CONNECT] });

q({ id: "q-aca-05", sk: "1.2a", t: "single", c: "c-aca-ingress",
  s: "A Container Apps environment hosts several small APIs that scale to zero. You are adding a re-ranking model server that needs more memory per replica than the Consumption profile allows and should run on reserved compute. The small APIs must keep serverless billing.",
  ask: "What should you do?",
  o: [
    ["Add a Dedicated memory-optimized workload profile; assign only the model server.",
     "A workload profile is a compute type inside an environment. Dedicated profiles run on reserved VMs of the size you choose. Each app selects a profile, so the APIs stay on Consumption."],
    ["Raise the model server's memory setting on the Consumption profile.",
     "Consumption has a per-replica ceiling. The scenario says the model needs more than that.",
     "Enough when the requirement fits within Consumption limits."],
    ["Move every app to the Dedicated profile.",
     "That meets the memory need but removes serverless billing from the small APIs, against the requirement.",
     "Reasonable if all apps had steady load and the team preferred predictable cost."],
    ["Create a second Container Apps environment on a larger Consumption plan for the model server only.",
     "This works but separates the apps' networking, logging, and internal service discovery for no benefit. Profiles solve it inside one environment.",
     "Use separate environments for isolation boundaries, such as different teams or networks."]
  ],
  a: [0], k: ["more memory per replica than the Consumption profile allows", "must keep serverless billing", "reserved compute"],
  clue: "Different compute needs inside one environment is the job of workload profiles. “Keep serverless billing” for the others rules out moving everything.",
  does: "In a workload profiles environment, the default Consumption profile stays available. You add a Dedicated profile (for example memory-optimized), then set the model server's `workloadProfileName` to it.",
  src: [WP] });

/* ---------- 1.2b KEDA scaling ---------- */
q({ id: "q-keda-01", sk: "1.2b", t: "single", cs: "tailspin", c: "c-keda-rules",
  s: "You are configuring scaling for `doc-ingest`.",
  ask: "Which configuration meets requirements R1 and R4?",
  o: [
    ["`minReplicas: 0`; `azure-servicebus` rule, `messageCount: 50`, managed identity.",
     "The Service Bus scaler checks queue length, so the app scales out with the backlog and back to zero when it is empty (R4). Managed identity authentication keeps connection strings out of configuration (R1)."],
    ["`minReplicas: 0` and an HTTP scale rule with `concurrentRequests: 50`.",
     "`doc-ingest` has no ingress and receives no HTTP requests. The HTTP rule never fires, so the app stays at zero and jobs pile up.",
     "HTTP rules fit apps with ingress, such as `answer-api`."],
    ["`minReplicas: 1` and a custom `azure-servicebus` rule authenticated with the app's managed identity.",
     "Scaling works, but one replica runs at all times, so the app incurs charges while the queue is empty. That breaks R4.",
     "Use `minReplicas: 1` when cold-start delay on the first message is unacceptable."],
    ["`minReplicas: 0` and a custom `azure-servicebus` rule that uses a secret holding the namespace connection string.",
     "Scaling works, but a connection string stored as a secret breaks R1.",
     "Secret-based scaler auth fits sources that do not support managed identity."]
  ],
  a: [0], k: ["no ingress", "must not incur usage charges while the queue is empty", "No registry passwords or connection strings"],
  clue: "R4 needs scale-to-zero driven by the queue itself. R1 removes the connection-string option. The HTTP rule cannot see queue messages.",
  does: "Container Apps runs KEDA for you. A custom rule of type `azure-servicebus` polls the queue every 30 seconds and sets replicas to `ceil(queue length / messageCount)`, within min and max limits. Service Bus scale rules support managed identity.",
  src: [SCALE] });

q({ id: "q-keda-02", sk: "1.2b", t: "single", c: "c-keda-rules",
  s: "A container app has `minReplicas: 0`, `maxReplicas: 15`, and an `azure-servicebus` rule with `messageCount: 10`. It is running 1 replica when the queue suddenly grows to 400 messages.",
  ask: "How many replicas does Container Apps target at the next scaling step?",
  o: [
    ["4",
     "Desired replicas are `ceil(400 / 10) = 40`, but each step is capped at `max(4, 2 × current)` = `max(4, 2)` = 4, and at `maxReplicas` = 15. The smallest of 15, 40, and 4 is 4."],
    ["15",
     "15 is the maximum. The app reaches it over later steps (4, then 8, then 15), not in one jump.",
     "Correct only after a few polling cycles."],
    ["40",
     "40 is the raw desired count, but it exceeds `maxReplicas` and the per-step limit.",
     "Would be the answer only with maxReplicas ≥ 40 and no step limit."],
    ["2",
     "Doubling applies, but the step is never smaller than 4.",
     "Doubling governs larger counts: from 8 replicas the next step could reach 16."]
  ],
  a: [0], k: ["`messageCount: 10`", "running 1 replica", "`maxReplicas: 15`"],
  clue: "Apply the documented formula: target = min(maxReplicas, ceil(metric / target), max(4, 2 × current)).",
  does: "KEDA computes the desired count from the queue length and the per-replica target, then Container Apps scales up in steps (1, 4, 8, 16 …) capped by maxReplicas, so bursts do not create every replica at once.",
  src: [SCALE] });

q({ id: "q-keda-03", sk: "1.2b", t: "single", c: "c-aca-jobs",
  s: "Each Service Bus message describes one 20-minute video transcription. A worker should take one message, process it, and exit. When no messages are waiting, nothing should run. Use the fewest components.",
  ask: "What should you deploy?",
  o: [
    ["An event-driven Container Apps job with an `azure-servicebus` scale rule.",
     "A job execution runs a container to completion and stops. Event jobs start executions when the scale rule sees messages, so each message can get its own run and nothing runs when the queue is empty."],
    ["A container app with an `azure-servicebus` scale rule and `minReplicas: 0`.",
     "Container app replicas are long-running processes meant to loop over messages. When the queue empties, scale-in can stop a replica while it is mid-way through a long transcription.",
     "Right for short, continuous message handling where replicas loop and finish work quickly."],
    ["A scheduled Container Apps job that runs every five minutes.",
     "A schedule starts executions even when the queue is empty and can delay work by up to five minutes.",
     "Right for calendar work, such as a nightly re-index."],
    ["A manual Container Apps job started by an Azure Function that listens to the queue.",
     "It works, but it adds a function app whose only job is to start the job. Event jobs do that natively.",
     "Use manual jobs when a person or an external system decides when work starts."]
  ],
  a: [0], k: ["take one message, process it, and exit", "nothing should run", "fewest components"],
  clue: "“Process and exit” describes a job, not an app. “When messages are waiting” describes the Event trigger type.",
  does: "An event-driven job uses a KEDA scaler (here Service Bus) to decide how many executions to start. Each execution handles its unit of work and stops, so long tasks are not cut off by scale-in.",
  src: [JOBS, SCALE] });

q({ id: "q-keda-04", sk: "1.2b", t: "single", c: "c-keda-scale-zero",
  s: "You deploy a background worker that consumes an Apache Kafka topic. Ingress is disabled, `minReplicas` is left at its default, and no scale rules are defined. The worker never processes any messages.",
  ask: "Which change makes it process messages while still allowing it to scale to zero?",
  o: [
    ["Add a custom `kafka` scale rule.",
     "With no ingress and no rule, nothing ever wakes the app from zero replicas. A Kafka rule lets KEDA watch consumer lag and start replicas when messages arrive."],
    ["Set `minReplicas` to 1 so one consumer is always running.",
     "The worker would run, but it would never scale to zero, which the requirement wants to keep.",
     "Choose this when the worker must always be warm."],
    ["Enable external ingress.",
     "Ingress only helps HTTP or TCP rules respond to incoming requests. Kafka messages are not HTTP requests to the app.",
     "Enable ingress for apps that serve requests."],
    ["Increase `maxReplicas` to 10.",
     "The maximum only matters once something triggers scaling. Nothing does.",
     "Raise the maximum after a rule exists and you need more throughput."]
  ],
  a: [0], k: ["Ingress is disabled", "no scale rules are defined", "still allowing it to scale to zero"],
  clue: "The default minimum is 0. Without ingress or an event rule, the app has no way to start back up. Keeping scale-to-zero means adding an event source rule, not a minimum.",
  does: "Container Apps supports any ScaledObject-based KEDA scaler as a custom rule. The Kafka scaler polls the topic every 30 seconds and scales from zero when there is lag.",
  src: [SCALE] });

/* ---------- 1.2c AKS manifests ---------- */
q({ id: "q-aks-01", sk: "1.2c", t: "multi", c: "c-aks-manifests",
  s: "On AKS you must run three copies of an API container that listens on port 8000. Kubernetes must replace failed pods and support rolling updates. Other pods in the cluster must reach the API at port 80. It must not get a public IP address.",
  ask: "Which TWO objects should your manifest define?",
  o: [
    ["A `Deployment` with `replicas: 3`.",
     "A Deployment manages a ReplicaSet that keeps three pods running, replaces failed ones, and rolls out new versions gradually."],
    ["A `Service` of type `ClusterIP` with `port: 80` and `targetPort: 8000`.",
     "A ClusterIP Service gives the pods one stable, internal-only address. It accepts traffic on port 80 and forwards it to container port 8000."],
    ["Three separate `Pod` objects.",
     "Bare pods are not recreated when they fail and have no rolling update strategy.",
     "Bare pods are only for one-off debugging."],
    ["A `Service` of type `LoadBalancer`.",
     "LoadBalancer creates an Azure load balancer with an external IP address, which the requirement forbids.",
     "Use it, or an ingress controller, when clients outside the cluster must connect."],
    ["An `Ingress` resource.",
     "An Ingress routes external HTTP traffic through an ingress controller to a Service. It does not replace the Service and is meant for outside access.",
     "Add an Ingress when you need host or path routing from outside the cluster."]
  ],
  a: [0, 1], k: ["replace failed pods and support rolling updates", "must not get a public IP address", "port 80"],
  clue: "Self-healing plus rolling updates is a Deployment. Internal-only access with a port mapping is a ClusterIP Service.",
  does: "`kubectl apply -f api.yaml` creates both. The Deployment's pod template labels match the Service selector, so the Service routes port 80 traffic to the pods' port 8000.",
  src: [AKSQS, SVC] });

q({ id: "q-aks-02", sk: "1.2c", t: "single", c: "c-aks-acr-attach",
  s: "After `kubectl apply`, pods stay in `ImagePullBackOff`. `kubectl describe pod` shows `401 Unauthorized` from `tailspinacr.azurecr.io`. The team policy forbids stored registry credentials in the cluster.",
  ask: "What should you do?",
  o: [
    ["Run `az aks update --attach-acr tailspinacr` for the cluster.",
     "This assigns the AcrPull role on the registry to the cluster's kubelet identity, the managed identity that nodes use to pull images. No secret is stored."],
    ["Create an `imagePullSecret` from the registry admin credentials and reference it in the pod spec.",
     "This would authenticate, but it stores a registry password in the cluster, which policy forbids.",
     "An image pull secret is the fallback for registries that are not integrated with AKS identity."],
    ["Assign AcrPull to the cluster's control-plane identity.",
     "Nodes pull images with the kubelet identity, not the control-plane identity. The 401 would remain.",
     "The control-plane identity manages Azure resources such as load balancers."],
    ["Delete the pods so the Deployment recreates them.",
     "New pods hit the same 401 because the authorization problem is unchanged.",
     "Recreating pods helps after the permission is fixed, if they are stuck in long back-off."]
  ],
  a: [0], k: ["401 Unauthorized", "forbids stored registry credentials"],
  clue: "401 means the puller is not authorized. Without stored credentials, the puller must be an identity: the kubelet identity with AcrPull.",
  does: "`--attach-acr` creates an AcrPull role assignment for the kubelet managed identity on the registry. Nodes then get tokens from Entra ID to pull images.",
  src: [ATTACH, PULLTS] });

q({ id: "q-aks-03", sk: "1.2c", t: "single", c: "c-aks-workload-identity",
  s: "A pod on AKS must read secrets from Key Vault by using `DefaultAzureCredential`. Other pods on the same nodes must not gain that access. No client secret may be stored.",
  ask: "What should you configure?",
  o: [
    ["Workload ID: user-assigned identity with a federated credential for the pod's service account.",
     "Workload ID maps one Kubernetes service account to one Entra identity through OIDC federation. Only pods that use that service account get tokens, and no secret exists. `DefaultAzureCredential` reads the projected token automatically."],
    ["Grant Key Vault Secrets User to the cluster's kubelet managed identity and call Key Vault from the pod.",
     "Every pod on those nodes could use the kubelet identity, so other pods gain access too.",
     "The kubelet identity is for node-level tasks such as image pulls."],
    ["Create a service principal, store its client secret in a Kubernetes Secret, and mount it into the pod.",
     "This stores a client secret, which is forbidden, and the secret must be rotated manually.",
     "Only a last resort for clients that cannot use federation."],
    ["Use the cluster's control-plane managed identity.",
     "The control-plane identity is not available to pods and is not scoped to one workload.",
     "It exists for AKS to manage Azure resources on your behalf."]
  ],
  a: [0], k: ["Other pods on the same nodes must not gain that access", "No client secret may be stored", "`DefaultAzureCredential`"],
  clue: "Access must be per workload (not per node) and secretless. That is workload identity federation tied to a service account.",
  does: "AKS projects a signed service account token into the pod. Entra ID trusts the cluster's OIDC issuer through the federated credential and exchanges that token for an access token for the managed identity.",
  src: [WI] });

q({ id: "q-aks-04", sk: "1.2c", t: "single", c: "c-aks-manifests",
  s: "You applied a manifest. The pods are `Running` and pass readiness checks, but calls to the Service time out. `kubectl describe service answer-api` shows `Endpoints: <none>`. The Deployment's pod template has the label `app: answer-api-v2`; the Service selector is `app: answer-api`.",
  ask: "What should you change?",
  o: [
    ["Make the selector and pod labels match.",
     "A Service finds its pods by label selector. No pod carries `app: answer-api`, so the Service has no endpoints to send traffic to."],
    ["Change the Service type to LoadBalancer so it gets its own endpoint.",
     "The type controls how the Service is exposed, not which pods it selects. It would still have no endpoints.",
     "Change the type only when external clients must connect."],
    ["Increase the Deployment's replicas.",
     "More pods with the same wrong label still do not match the selector.",
     "Scale out when endpoints exist but are overloaded."],
    ["Add a liveness probe to the container.",
     "Pods are healthy already. Probes control restarts and readiness, not Service matching.",
     "Add probes so Kubernetes can restart hung containers."]
  ],
  a: [0], k: ["`Endpoints: <none>`", "`app: answer-api-v2`", "selector is `app: answer-api`"],
  clue: "Healthy pods plus a Service with no endpoints almost always means the selector and labels do not match.",
  does: "Once labels and selector agree, the endpoints controller lists the pod IPs under the Service, and traffic flows.",
  src: [CONNTS, SVC] });

/* ---------- 1.2d Monitor and troubleshoot ---------- */
q({ id: "q-trb-01", sk: "1.2d", t: "single", c: "c-k8s-troubleshoot",
  s: "A pod on AKS restarts every few minutes. `kubectl describe pod` shows `Last State: Terminated, Reason: OOMKilled, Exit Code: 137`. The container has a memory limit of 512Mi and loads a 700 MB embedding model at startup. Node memory usage is at 40%.",
  ask: "What is the most direct fix?",
  o: [
    ["Raise the memory limit and request.",
     "OOMKilled means the container exceeded its own memory limit and the kernel killed it. That can happen even when the node has free memory. A limit above the real need stops the kills."],
    ["Add more nodes to the node pool.",
     "The node is at 40%: the cap that is hit is the container limit, not node capacity.",
     "Scale nodes when pods are `Pending` for lack of resources or nodes are under memory pressure."],
    ["Increase `initialDelaySeconds` on the liveness probe so loading can finish.",
     "The reason is OOMKilled, not a probe failure. Probe-related kills show liveness failures in events.",
     "Right when a slow-starting app is killed by an early liveness probe."],
    ["Increase the Deployment's replica count.",
     "Each replica loads the same model under the same 512Mi limit, so every replica is killed.",
     "Scale out for throughput once pods are stable."]
  ],
  a: [0], k: ["OOMKilled", "memory limit of 512Mi", "700 MB embedding model", "Node memory usage is at 40%"],
  clue: "`OOMKilled` with spare node memory points at the container's own limit. A 700 MB model cannot fit in 512Mi.",
  does: "Updating `resources.limits.memory` (and a matching request so the scheduler places the pod correctly) gives the container enough memory to load the model.",
  src: [OOM, CRASH] });

q({ id: "q-trb-02", sk: "1.2d", t: "single", c: "c-k8s-troubleshoot",
  s: "A pod is in `CrashLoopBackOff`. Each container instance crashes about two seconds after it starts. `kubectl logs <pod>` shows only the first startup line, because a new container instance has just started.",
  ask: "Which command shows the error output of the instance that crashed?",
  o: [
    ["`kubectl logs <pod> --previous`",
     "`--previous` returns the logs of the prior, terminated container instance, which includes the stack trace written before the crash."],
    ["`kubectl describe node <node>`",
     "Node details show capacity, conditions, and allocated resources. They do not include application output.",
     "Use it to check node pressure or pod resource requests."],
    ["`kubectl exec -it <pod> -- sh`",
     "The container lives only two seconds, so there is no stable process to attach to. Even if you connect, you are inside the new instance, not the crashed one.",
     "Use exec on running containers to inspect files or test connectivity."],
    ["`kubectl get pods -o wide`",
     "This shows status, restarts, and node placement, but no logs.",
     "Use it to see where pods run and how often they restart."]
  ],
  a: [0], k: ["shows only the first startup line", "the instance that crashed"],
  clue: "You need the output of a container that no longer exists. Kubernetes keeps the last terminated instance's logs, reachable with `--previous`.",
  does: "kubelet keeps the log of the previous container instance after a restart. `kubectl logs --previous` (also `-p`) reads it.",
  src: [CRASH] });

q({ id: "q-trb-03", sk: "1.2d", t: "single", c: "c-aca-log-tables",
  s: "A new Container Apps revision never becomes ready. Queries on `ContainerAppConsoleLogs_CL` return no rows for that revision.",
  ask: "Where should you look next to find out why?",
  o: [
    ["`ContainerAppSystemLogs_CL`, filtered to the revision.",
     "System logs are written by the Container Apps platform, not your code: image pull errors, failed probes, scaling, and container start failures. They exist even if your app never wrote a line."],
    ["`AppRequests` in Application Insights.",
     "Requests appear only if the app runs and handles traffic with instrumentation. A revision that never started records none.",
     "Use it to analyze requests to a running, instrumented app."],
    ["`az containerapp exec` into the new revision.",
     "Exec needs a running replica. The revision never became ready.",
     "Use exec to test from inside a running replica."],
    ["`ContainerAppConsoleLogs_CL` with a longer time range.",
     "Console logs only contain what the container writes to stdout and stderr. If the container never started, a longer range will still be empty.",
     "Extend the range when the app ran but you looked at the wrong window."]
  ],
  a: [0], k: ["never becomes ready", "return no rows"],
  clue: "No console output means the problem happened before or outside your code. That is what system logs record.",
  does: "Container Apps sends platform events to `ContainerAppSystemLogs_CL` and container output to `ContainerAppConsoleLogs_CL`. Filter on `RevisionName_s` and read `Log_s` for messages such as image pull or probe failures. `az containerapp logs show --type system` streams the same events.",
  src: [ACALOG, ACALOGGING, ACATS] });

q({ id: "q-trb-04", sk: "1.2d", t: "single", c: "c-aca-log-tables",
  s: "In Container Apps, `orchestrator` calls `http://vector-svc` and gets timeouts. Both apps are running. You want to check name resolution and send a test HTTP request from the same network location as `orchestrator`.",
  ask: "What should you do?",
  o: [
    ["`az containerapp exec` into `orchestrator`; call it from there.",
     "Exec opens a console inside a running replica. Requests sent from there use the same environment network, DNS, and identity as the app, so you test the real path."],
    ["Run the request from your laptop against `vector-svc`'s internal FQDN.",
     "Internal ingress is not reachable from outside the environment, so this fails no matter what is wrong.",
     "Test from a laptop only for external ingress."],
    ["Query `ContainerAppConsoleLogs_CL` for `vector-svc` request lines during the failures.",
     "Console logs show what `vector-svc` printed. If requests never reach it, there may be nothing to see, and it cannot test DNS.",
     "Useful after you confirm requests arrive but fail inside the app."],
    ["Increase `vector-svc` maximum replicas.",
     "Scaling does not help if calls never reach the app.",
     "Scale out when logs show the app is overloaded."]
  ],
  a: [0], k: ["from the same network location as `orchestrator`", "check name resolution"],
  clue: "“From the same network location” means testing from inside the calling app's replica.",
  does: "`az containerapp exec` connects to a console in a running replica (pass `--command` to choose the shell). From there you can resolve names and call internal endpoints, such as `curl http://vector-svc/health`.",
  src: [CONSOLE, CONNECT] });
})();
