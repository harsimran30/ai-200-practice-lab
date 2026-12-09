/* Domain 3: Connect to and consume Azure services (30 questions) */
(function () {
var L = AI200.L, q = AI200.q;
var SBQ = ["Service Bus queues, topics, and subscriptions", L("azure/service-bus-messaging/service-bus-queues-topics-subscriptions")];
var SBDLQ = ["Service Bus dead-letter queues", L("azure/service-bus-messaging/service-bus-dead-letter-queues")];
var SBSESS = ["Message sessions (FIFO)", L("azure/service-bus-messaging/message-sessions")];
var SBDUP = ["Duplicate detection", L("azure/service-bus-messaging/duplicate-detection")];
var SBFILT = ["Topic filters and actions", L("azure/service-bus-messaging/topic-filters")];
var SBLOCK = ["Message transfers, locks, and settlement", L("azure/service-bus-messaging/message-transfers-locks-settlement")];
var SBDEF = ["Message deferral", L("azure/service-bus-messaging/message-deferral")];
var SBSEQ = ["Message sequencing and scheduled messages", L("azure/service-bus-messaging/message-sequencing")];
var SBPY = ["Get started with Service Bus queues (Python)", L("azure/service-bus-messaging/service-bus-python-how-to-use-queues")];
var CMP = ["Compare Azure messaging services", L("azure/service-bus-messaging/compare-messaging-services")];
var EGF = ["Event filtering for Event Grid subscriptions", L("azure/event-grid/event-filtering")];
var EGBLOB = ["Blob Storage as an Event Grid source", L("azure/event-grid/event-schema-blob-storage")];
var EGRETRY = ["Event Grid delivery and retry", L("azure/event-grid/delivery-and-retry")];
var EGDL = ["Set dead-letter location and retry policy", L("azure/event-grid/manage-event-delivery")];
var EGRECV = ["Receive events at an HTTP endpoint (validation)", L("azure/event-grid/receive-events")];
var EGHOOK = ["Endpoint validation with the Event Grid event schema", L("azure/event-grid/end-point-validation-event-grid-events-schema")];
var EGAUTH = ["Authenticate publishing clients with Microsoft Entra ID", L("azure/event-grid/authenticate-with-microsoft-entra-id")];
var EGCT = ["Custom topics in Event Grid", L("azure/event-grid/custom-topics")];
var FHTTP = ["Azure Functions HTTP trigger", L("azure/azure-functions/functions-bindings-http-webhook-trigger")];
var FTB = ["Triggers and bindings in Azure Functions", L("azure/azure-functions/functions-triggers-bindings")];
var FPY = ["Python developer reference for Azure Functions", L("azure/azure-functions/functions-reference-python")];
var FQOUT = ["Queue storage output binding", L("azure/azure-functions/functions-bindings-storage-queue-output")];
var FCONN = ["Manage connections (identity-based connections)", L("azure/azure-functions/manage-connections")];
var FSBT = ["Service Bus trigger for Azure Functions", L("azure/azure-functions/functions-bindings-service-bus-trigger")];
var FSB = ["Service Bus bindings (host.json settings)", L("azure/azure-functions/functions-bindings-service-bus")];
var FCDB = ["Cosmos DB trigger for Azure Functions", L("azure/azure-functions/functions-bindings-cosmosdb-v2-trigger")];
var FTIMER = ["Timer trigger for Azure Functions", L("azure/azure-functions/functions-bindings-timer")];
var FERR = ["Azure Functions error handling and retries", L("azure/azure-functions/functions-bindings-error-pages")];
var FSCALE = ["Azure Functions hosting options", L("azure/azure-functions/functions-scale")];
var FFLEX = ["Flex Consumption plan", L("azure/azure-functions/flex-consumption-plan")];
var FDUR = ["Durable Functions HTTP features (async pattern)", L("azure/durable-task/durable-functions/durable-functions-http-features")];
var FHOST = ["host.json reference", L("azure/azure-functions/functions-host-json")];
var FPKG = ["Run functions from a package file", L("azure/azure-functions/deployment-zip-push") + "#run-functions-from-the-deployment-package"];
var FDEP = ["Deployment technologies in Azure Functions", L("azure/azure-functions/functions-deployment-technologies")];
var FSET = ["App settings reference for Azure Functions", L("azure/azure-functions/functions-app-settings")];
var FSLOT = ["Azure Functions deployment slots", L("azure/azure-functions/functions-deployment-slots")];

/* ---------- 3.1a Service Bus ---------- */
q({ id: "q-sb-01", sk: "3.1a", t: "single", cs: "contoso", c: "c-sb-sessions",
  s: "You are designing how the `payments` subscription is consumed. Several worker instances process messages in parallel.",
  ask: "How do you guarantee per-claim ordering while still processing different claims in parallel?",
  o: [
    ["Sessions on the subscription, `SessionId` = claim ID.",
     "A session groups all messages with the same `SessionId`. A worker that accepts a session holds an exclusive lock on it and receives that claim's messages in order. Other workers take other sessions at the same time."],
    ["Run a single worker instance that receives one message at a time.",
     "Order is preserved, but only one claim is processed at a time, so you lose parallelism.",
     "Acceptable only for very low volume."],
    ["Enable partitioning on the topic and set `PartitionKey` to the claim ID so each claim stays on one broker.",
     "Partitioning spreads storage across message brokers for throughput. Competing workers can still take a claim's messages at the same time, so processing order is not guaranteed.",
     "Use partitioning for throughput and availability, with sessions if order also matters."],
    ["Enable duplicate detection on the topic.",
     "Duplicate detection drops repeated sends of the same `MessageId`. It does nothing for order.",
     "Use it when senders may retry and create duplicates."]
  ],
  a: [0], k: ["must be processed in the order they were sent", "Different claims can be processed in parallel"],
  clue: "“In order per claim” plus “parallel across claims” is the textbook use of Service Bus sessions keyed by claim ID.",
  does: "Sessions give FIFO per session ID. Each session is locked to one receiver at a time, so a claim's messages are handled one after another, while many sessions run concurrently. Sessions require Standard or Premium tier.",
  src: [SBSESS] });

q({ id: "q-sb-02", sk: "3.1a", t: "multi", cs: "contoso", c: "c-sb-filters",
  s: "You are adding rules to the `fraud` and `payments` subscriptions. Messages carry `amount` (number) and `status` (string) as application properties. `status` values include `approved`, `unapproved`, and `pending`.",
  ask: "Which TWO rules should you configure? Each correct answer is part of the solution.",
  o: [
    ["`fraud`: a SQL filter `amount > 10000`.",
     "Correlation filters only test equality. A greater-than comparison needs a SQL filter."],
    ["`payments`: a correlation filter on the application property `status` = `approved`.",
     "This is an exact equality match, which correlation filters handle. They are more efficient than SQL filters and reduce the throughput impact on the topic."],
    ["`fraud`: a correlation filter on `amount` = `10000`.",
     "This matches only messages whose amount is exactly 10000, not greater.",
     "Correlation filters fit exact-value routing, such as a region code."],
    ["`payments`: a SQL filter `status LIKE '%approved%'`.",
     "LIKE with wildcards also matches `unapproved`, so wrong messages reach payments. SQL filters also cost more throughput than correlation filters.",
     "Use a SQL `LIKE` only when partial matches are truly wanted."],
    ["`audit`: replace the default rule with a FalseFilter.",
     "A FalseFilter selects nothing, so audit would receive no messages. The default TrueFilter already delivers everything.",
     "Use a FalseFilter to pause a subscription temporarily."]
  ],
  a: [0, 1], k: ["greater than 10000", "`status` property equals `approved`", "`unapproved`"],
  clue: "Greater-than needs SQL. Exact equality should use a correlation filter, which Microsoft recommends over SQL where possible. Note `unapproved` contains `approved`.",
  does: "Each subscription evaluates its rules against message properties. The SQL rule passes only amounts above 10000; the correlation rule passes only exact `approved`. `audit` keeps its default rule.",
  src: [SBFILT] });

q({ id: "q-sb-03", sk: "3.1a", t: "single", c: "c-sb-peeklock-dlq",
  s: "A worker receives messages in peek-lock mode. Each message takes about 90 seconds to process, after which the worker calls complete. The queue uses the default lock duration. Many messages end up in the dead-letter queue with reason `MaxDeliveryCountExceeded`, and some are processed more than once.",
  ask: "What should you change?",
  o: [
    ["Renew the lock during processing (or lengthen it past 90 seconds).",
     "The default lock is 1 minute. After it expires, the message becomes visible again, another receiver processes it, and the delivery count rises until the message is dead-lettered. A lock that outlasts processing stops this."],
    ["Raise `MaxDeliveryCount` to 50 so the message has more attempts before it is dead-lettered.",
     "Messages would stay out of the dead-letter queue longer, but locks still expire, so duplicates continue.",
     "Raise the count when transient failures legitimately need more attempts."],
    ["Switch to receive-and-delete mode.",
     "The service deletes the message when it is handed out. If the worker crashes mid-processing, the message is lost.",
     "Use receive-and-delete only when losing a message is acceptable."],
    ["Enable duplicate detection on the queue.",
     "Duplicate detection drops duplicate sends by `MessageId`. It does not stop redelivery after a lock expires.",
     "Use it for sender retries."]
  ],
  a: [0], k: ["about 90 seconds", "default lock duration", "processed more than once"],
  clue: "Processing (90 s) is longer than the default lock (1 min). Expired locks explain both symptoms: redelivery and rising delivery counts.",
  does: "Lock duration can be set up to 5 minutes per queue or subscription; beyond that, renew the lock. The Python SDK's `AutoLockRenewer` renews locks automatically while you process.",
  src: [SBLOCK, SBDLQ] });

q({ id: "q-sb-04", sk: "3.1a", t: "single", c: "c-sb-peeklock-dlq",
  s: "A bug caused 2,000 messages in the queue `orders` to be dead-lettered. The bug is fixed. You must reprocess those messages.",
  ask: "What should you do?",
  o: [
    ["Receive from the DLQ, resend each message to `orders`, complete the DLQ copy.",
     "Dead-lettered messages stay in the subqueue until you remove them. Reading them, resubmitting to the main queue, and completing them in the DLQ moves each message back exactly once."],
    ["Wait; dead-lettered messages return to the main queue after their time-to-live.",
     "There is no automatic cleanup or return. Messages remain in the DLQ until you receive and complete them.",
     "Expired messages are moved into the DLQ (if enabled), not out of it."],
    ["Increase `MaxDeliveryCount` on `orders`; Service Bus then moves the dead-lettered messages back to the queue automatically.",
     "The setting affects future deliveries only. It never moves messages out of the DLQ.",
     "Increase it before a known risky deployment, not after the fact."],
    ["Abandon the messages in the main queue.",
     "The messages are no longer in the main queue, so there is nothing to abandon there.",
     "Abandon is for releasing a lock on a message you received from the main queue."]
  ],
  a: [0], k: ["dead-lettered", "The bug is fixed. You must reprocess"],
  clue: "Dead-lettered messages are parked, not deleted, and nothing moves them back for you. Reprocessing is a receive-resubmit-complete loop on the DLQ.",
  does: "In Python, `get_queue_receiver(\"orders\", sub_queue=ServiceBusSubQueue.DEAD_LETTER)` reads the DLQ. For each message, send a new `ServiceBusMessage` with the same body and properties to `orders`, then complete the DLQ copy.",
  src: [SBDLQ, SBPY] });

q({ id: "q-sb-05", sk: "3.1a", t: "single", c: "c-sb-dupdetect",
  s: "An API sends a Service Bus message for each new order. When the send call times out, the API retries. Occasionally the first send had actually succeeded, and the order is fulfilled twice.",
  ask: "What should you do?",
  o: [
    ["Enable duplicate detection on the queue and set `MessageId` to the order ID on every send attempt.",
     "With duplicate detection, Service Bus remembers each `MessageId` for a time window (10 minutes by default). A retried send with the same ID is accepted but silently dropped."],
    ["Enable duplicate detection and let the SDK generate a new `MessageId` for each attempt.",
     "Each retry then has a new ID, so the service cannot tell it is a duplicate.",
     "Random IDs are fine only when no retries can repeat a business action."],
    ["Enable sessions and use the order ID as `SessionId`.",
     "Sessions order and group messages but do not remove duplicates.",
     "Use sessions for FIFO per key."],
    ["Switch the receiver to receive-and-delete mode.",
     "The duplicate already exists in the queue; the receive mode does not change that.",
     "Receive-and-delete trades reliability for speed."]
  ],
  a: [0], k: ["the API retries", "the first send had actually succeeded"],
  clue: "Duplicates are created on the send side by retries. Duplicate detection only works if the retry carries the same, business-derived `MessageId`.",
  does: "Duplicate detection is available in Standard and Premium. The window ranges from 20 seconds to 7 days. Tying `MessageId` to the order ID makes retries recognizable.",
  src: [SBDUP] });

q({ id: "q-sb-06", sk: "3.1a", t: "single", c: "c-sb-peeklock-dlq",
  s: "A worker receives a payment-confirmed message before the matching order-created message has been processed. It must set the payment message aside and process it later, after the order exists, without it being redelivered to other workers in the meantime.",
  ask: "What should the worker do with the payment message?",
  o: [
    ["Defer it and store its sequence number; later receive it by sequence number.",
     "A deferred message stays in the queue but is set aside: normal receives skip it. Only a receive by its sequence number returns it, so the worker controls when it is processed."],
    ["Abandon it.",
     "Abandon releases the lock and makes the message available again immediately. It comes straight back, raises the delivery count, and can end in the dead-letter queue.",
     "Abandon when a transient error means you want an immediate retry."],
    ["Dead-letter it and resubmit it later.",
     "Dead-lettering is for messages that cannot be processed. Using it for routine waiting mixes healthy messages with poison messages.",
     "Dead-letter messages that are malformed or failed permanently."],
    ["Send it again as a scheduled message for 5 minutes later and complete the original.",
     "This can work, but it guesses a delay and creates a new message. If the order is still not there, the cycle repeats.",
     "Scheduling fits work that should simply start at a known time."]
  ],
  a: [0], k: ["set the payment message aside", "without it being redelivered to other workers"],
  clue: "“Set aside, retrieve when I choose, not redelivered” describes message deferral.",
  does: "`receiver.defer_message(msg)` defers it; save `msg.sequence_number`. Later, `receiver.receive_deferred_messages([seq])` returns it for processing.",
  src: [SBDEF] });

q({ id: "q-sb-07", sk: "3.1a", t: "single", c: "c-sb-dupdetect",
  s: "When a user starts a free trial, the app must send a reminder message that becomes available to the reminder worker exactly 7 days later. If the user upgrades before then, the reminder must be cancelled.",
  ask: "How should you send the reminder?",
  o: [
    ["Schedule it for 7 days later; keep the sequence number to cancel.",
     "A scheduled message is stored by Service Bus but stays invisible until its enqueue time. Before then, you can cancel it with its sequence number, which deletes it."],
    ["Send it now with a time-to-live of 7 days.",
     "Time-to-live controls when a message expires. The worker would receive it immediately, and after 7 days it would expire.",
     "TTL fits messages that become useless after a while."],
    ["Send it now; the worker defers it and keeps the sequence number to process it in 7 days.",
     "Deferral has no timer; the worker would need to track and fetch it itself, and the message is received immediately first.",
     "Deferral fits ordering problems, not delayed delivery."],
    ["Publish an Event Grid event with a 7-day delivery delay.",
     "Event Grid delivers events as soon as possible and retries for at most 24 hours by default. It has no delayed delivery.",
     "Event Grid fits reacting to events now."]
  ],
  a: [0], k: ["becomes available", "exactly 7 days later", "must be cancelled"],
  clue: "Delayed visibility plus cancellation is exactly what scheduled messages offer.",
  does: "In Python, `sender.schedule_messages(msg, schedule_time)` returns sequence numbers; `sender.cancel_scheduled_messages(seq)` cancels. Setting `scheduled_enqueue_time_utc` on a normal send also schedules.",
  src: [SBSEQ] });

q({ id: "q-sb-08", sk: "3.1a", t: "single", c: "c-sb-filters",
  s: "A startup created a Service Bus namespace on the Basic tier. They now need one published message to reach three independent consumers, each with its own copy and its own backlog.",
  ask: "What should they do?",
  o: [
    ["Standard tier; one topic, three subscriptions.",
     "Publish/subscribe needs topics and subscriptions. Each subscription keeps its own copy of every matching message. The Basic tier does not support topics."],
    ["Stay on Basic, create three queues, and have the publisher send each message to all three.",
     "This works but makes the publisher responsible for fan-out, so adding a consumer means changing the publisher.",
     "Acceptable only as a temporary workaround."],
    ["Use one queue and three competing receivers.",
     "Competing receivers share one copy; each message goes to only one of them.",
     "Right for load balancing work, not for fan-out."],
    ["Enable auto-forwarding on the Basic queue.",
     "Auto-forwarding chains one entity to another; it does not create copies for several consumers.",
     "Use auto-forwarding to chain a subscription to a queue, for example."]
  ],
  a: [0], k: ["Basic tier", "each with its own copy"],
  clue: "“Each with its own copy” is publish/subscribe, which means topics. Basic has no topics, so the tier must change.",
  does: "On Standard (or Premium), the publisher sends once to the topic. Each of the three subscriptions receives a copy and can add filters. Basic also lacks sessions and duplicate detection.",
  src: [SBQ] });

/* ---------- 3.1b Event Grid ---------- */
q({ id: "q-eg-01", sk: "3.1b", t: "single", cs: "contoso", c: "c-eg-filters",
  s: "A function must run whenever a claim photo is uploaded. It must not run for the `.json` manifests or for deletions.",
  ask: "How should you configure the Event Grid subscription on the storage account?",
  o: [
    ["BlobCreated, `subjectBeginsWith` the `claims-raw` blobs path, `subjectEndsWith` `.jpg`.",
     "The event type excludes deletions. The subject of a blob event is its path, so the prefix limits events to the container and the suffix limits them to `.jpg` files."],
    ["`subjectEndsWith` `.jpg` only.",
     "Without an event type filter, deleting a `.jpg` also triggers the function.",
     "Enough if the subscription already limits event types."],
    ["Event type `Microsoft.Storage.BlobCreated` and `subjectBeginsWith` `/blobServices/default/containers/claims-raw/blobs/` only.",
     "The `.json` manifests are created in the same folders, so they also trigger the function.",
     "Fine if only photos were written to that container."],
    ["Event type `Microsoft.Storage.BlobCreated`, `subjectBeginsWith` `claims-raw/`, and `subjectEndsWith` `.jpg`.",
     "Blob event subjects start with `/blobServices/default/containers/`, so this prefix never matches.",
     "Prefix filters must use the full subject format."]
  ],
  a: [0], k: ["must not run for the `.json` manifests or for deletions", "claim photo is uploaded"],
  clue: "Two exclusions, two filters: event type removes deletions, subject suffix removes `.json`. The subject prefix must use the full blob subject format.",
  does: "Event Grid evaluates the event type and subject filters before delivery, so the function only receives `BlobCreated` events for `.jpg` blobs in `claims-raw`.",
  src: [EGF, EGBLOB] });

q({ id: "q-eg-02", sk: "3.1b", t: "single", c: "c-eg-filters",
  s: "An event subscription has two advanced filters: `StringIn` on `data.region` with values `[\"EU\", \"UK\"]`, and `NumberGreaterThan` on `data.amount` with value `1000`.",
  ask: "Which event is delivered?",
  o: [
    ["`region: \"UK\", amount: 1500`",
     "Values inside one filter are combined with OR (EU or UK), and separate filters are combined with AND. UK matches the first filter and 1500 > 1000 matches the second."],
    ["`region: \"EU\", amount: 900`",
     "The region matches, but 900 is not greater than 1000, so the AND fails.",
     "Delivered only if the amount filter were removed or lowered."],
    ["`region: \"US\", amount: 5000`",
     "The amount matches, but US is not in the list.",
     "Delivered if US were added to the StringIn values."],
    ["`region: \"EU\", amount: 1000`",
     "`NumberGreaterThan` is strict: 1000 is not greater than 1000.",
     "Use `NumberGreaterThanOrEquals` to include 1000."]
  ],
  a: [0], k: ["`StringIn`", "`NumberGreaterThan`", "two advanced filters"],
  clue: "Remember the combination rule: multiple values in one filter = OR; multiple filters = AND. Then check strict comparison.",
  does: "Event Grid checks every advanced filter against the event's `data` fields. An event is delivered only when all filters pass. A subscription can have up to 25 advanced filters and 25 filter values in total.",
  src: [EGF] });

q({ id: "q-eg-03", sk: "3.1b", t: "single", c: "c-eg-retry-dlq",
  s: "A webhook endpoint subscribed to a custom topic returns HTTP 503 for 45 minutes during a deployment. The subscription uses the default retry policy, and no dead-letter destination is configured.",
  ask: "What happens to events published during the outage?",
  o: [
    ["They are retried with backoff and delivered after recovery.",
     "503 is a retryable error. Event Grid retries on a schedule (10 s, 30 s, 1 min, 5 min, 10 min, 30 min, 1 h, …) until delivery succeeds, the event's 24-hour time-to-live passes, or 30 attempts are used."],
    ["They are dropped after the first failed attempt because no dead-letter destination is configured.",
     "Immediate dropping (without dead-lettering) happens for errors that retries cannot fix, such as 400 or 413. 503 is retried.",
     "Correct if the endpoint returned 400 Bad Request."],
    ["They are dead-lettered after the first failure.",
     "There is no dead-letter destination, and 503 is retried rather than dead-lettered.",
     "Never correct for a transient error."],
    ["Event Grid queues them until you manually resend them.",
     "Event Grid push delivery retries on its own; there is no manual resend.",
     "Pull delivery (namespace topics) lets consumers fetch events; push does not."]
  ],
  a: [0], k: ["HTTP 503", "45 minutes", "default retry policy"],
  clue: "Classify the error first: 5xx and timeouts are retried; configuration errors such as 400 or 413 are not. Then compare the outage with the retry window.",
  does: "Event Grid waits up to 30 seconds per attempt, then retries with exponential backoff, best effort. A 45-minute outage is well within the default 24-hour window.",
  src: [EGRETRY] });

q({ id: "q-eg-04", sk: "3.1b", t: "single", c: "c-eg-retry-dlq",
  s: "Operations requires that any event not delivered within 1 hour must be kept for later inspection instead of being retried longer or discarded.",
  ask: "How should you configure the event subscription?",
  o: [
    ["Event TTL 60 minutes plus a Blob Storage dead-letter destination.",
     "After the TTL (or max attempts, whichever comes first), Event Grid stops retrying. With a dead-letter destination set, it writes the undelivered event to the storage container for inspection."],
    ["Set maximum delivery attempts to 1.",
     "Delivery stops after one try regardless of time, and without a dead-letter destination the event is dropped.",
     "Combine low attempts with dead-lettering when retries are pointless."],
    ["Set event TTL to 60 minutes and configure a Service Bus queue as the dead-letter destination.",
     "Event Grid dead-letters to a Blob Storage container. A queue can be an event handler, not the dead-letter location.",
     "Use Service Bus as the delivery endpoint when you need a durable buffer."],
    ["Enable output batching.",
     "Batching groups events per HTTP request for throughput. It does not keep undelivered events.",
     "Turn on batching for high-volume subscribers."]
  ],
  a: [0], k: ["not delivered within 1 hour", "kept for later inspection"],
  clue: "“Within 1 hour” maps to event TTL; “kept for inspection” maps to dead-lettering, which in Event Grid means a storage blob container.",
  does: "In the subscription's retry policy set TTL to 60 minutes. In additional features, enable dead-lettering with a storage account and container. Event Grid stops at the first limit reached and writes the event there.",
  src: [EGDL, EGRETRY] });

q({ id: "q-eg-05", sk: "3.1b", t: "single", c: "c-eg-retry-dlq",
  s: "A subscriber's handler returns HTTP 400 Bad Request for events with a new field it cannot parse. No dead-letter destination is configured.",
  ask: "What does Event Grid do with those events?",
  o: [
    ["Drops them without retrying.",
     "400 is treated as an error that retries cannot fix. Without dead-lettering, Event Grid drops the event right away."],
    ["Retries them for 24 hours.",
     "Retries are for transient failures such as 5xx or timeouts. 400 means the request itself is unacceptable, so repeating it is pointless.",
     "Correct for a 503 or a timeout."],
    ["Retries them once after 10 seconds.",
     "There is no special single retry for 400.",
     "Not a real behavior."],
    ["Moves them into a built-in dead-letter queue.",
     "Event Grid has no built-in dead-letter store; you must configure a Blob Storage destination.",
     "With a configured destination, 400 events would be dead-lettered instead of dropped."]
  ],
  a: [0], k: ["HTTP 400 Bad Request", "No dead-letter destination"],
  clue: "Event Grid separates errors it will retry from errors it will not. 400 is in the second group, and no dead-letter destination means nowhere to keep it.",
  does: "Configure dead-lettering so these events land in storage, fix the handler, and replay them from there.",
  src: [EGRETRY] });

q({ id: "q-eg-06", sk: "3.1b", t: "single", c: "c-eg-choose",
  s: "An HTTP-triggered Azure Function (not an Event Grid trigger) is added as a webhook endpoint for a custom topic that uses the Event Grid schema. Creating the subscription fails endpoint validation.",
  ask: "What must the function do?",
  o: [
    ["On the validation event, return 200 with `validationResponse`.",
     "Before delivering events, Event Grid proves that the endpoint wants them by sending a validation event. The endpoint must echo the validation code back. A plain HTTP function must implement this handshake itself."],
    ["Return HTTP 202 for every request.",
     "Without the validation code in the response, Event Grid does not accept the endpoint.",
     "Returning success is how you acknowledge normal event deliveries."],
    ["Use the `aeg-sas-key` header to authenticate the subscription.",
     "`aeg-sas-key` is used by publishers sending events to a topic, not by subscribers validating endpoints.",
     "Use it when publishing with access keys."],
    ["Answer the HTTP OPTIONS request with a `WebHook-Allowed-Origin` header, then accept POSTs.",
     "That is the CloudEvents v1.0 validation handshake. With the Event Grid schema, Event Grid sends a validation event instead.",
     "Correct if the subscription delivered events in the CloudEvents schema."]
  ],
  a: [0], k: ["HTTP-triggered Azure Function (not an Event Grid trigger)", "Event Grid schema", "fails endpoint validation"],
  clue: "The endpoint type and schema decide the handshake: generic webhook + Event Grid schema = echo the `validationCode`. Event Grid triggers handle this automatically, but this function is a plain HTTP trigger.",
  does: "On a validation event, return `200` with `validationResponse` set to `data.validationCode`. After validation, normal events arrive as arrays of events.",
  src: [EGRECV, EGHOOK] });

q({ id: "q-eg-07", sk: "3.1b", t: "single", c: "c-eg-choose",
  s: "A Python service publishes custom `DocumentIndexed` events to an Event Grid custom topic with `EventGridPublisherClient` and `DefaultAzureCredential`. Publishing fails with 401/403. Access keys are disabled on the topic.",
  ask: "What should you do?",
  o: [
    ["EventGrid Data Sender on the topic.",
     "With Entra authentication, Event Grid checks that the caller has permission to send events. EventGrid Data Sender grants exactly that."],
    ["Assign the Contributor role on the topic.",
     "Contributor manages the topic resource (control plane). Publishing is a data operation, which needs the data role.",
     "Use Contributor for people who configure topics and subscriptions."],
    ["Read the topic access key from Key Vault and send it in the `aeg-sas-key` header.",
     "Keys are disabled, and the goal is identity-based publishing.",
     "Correct only where access keys are allowed."],
    ["Create an event subscription for the service.",
     "Subscriptions control who receives events, not who may publish.",
     "Create subscriptions for consumers."]
  ],
  a: [0], k: ["`DefaultAzureCredential`", "Access keys are disabled", "401/403"],
  clue: "The token is valid but lacks publish permission. Publishing needs a data plane role on the topic.",
  does: "Grant EventGrid Data Sender at topic (or broader) scope. The client then publishes with an Entra token instead of a key.",
  src: [EGAUTH, EGCT] });

/* ---------- 3.2a Functions: triggers and bindings ---------- */
q({ id: "q-fn-01", sk: "3.2a", t: "single", c: "c-func-http-auth",
  s: "A Python v2 function app is defined as `app = func.FunctionApp(http_auth_level=func.AuthLevel.ANONYMOUS)`. One new endpoint, `score`, must require a key. You want to give a partner a key that works only for `score`.",
  ask: "How should you declare the route?",
  o: [
    ["`auth_level=func.AuthLevel.FUNCTION`; share a function key.",
     "Function level requires a key. A function key is scoped to one function, so the partner cannot call other endpoints."],
    ["`@app.route(route=\"score\")` with no auth level.",
     "The route inherits the app's default, which here is ANONYMOUS, so no key is required.",
     "Leaving it unset is fine when the app default is FUNCTION."],
    ["`auth_level=func.AuthLevel.ADMIN`; share the master key.",
     "Admin level requires the master key, which grants admin access to every function and the runtime APIs.",
     "Never hand the master key to anyone outside the ops team."],
    ["Keep ANONYMOUS and compare an `x-api-key` header to an app setting in code.",
     "This reinvents key management, with no rotation or per-caller keys from the platform.",
     "Custom checks fit schemes the platform does not support, such as HMAC signatures."]
  ],
  a: [0], k: ["`http_auth_level=func.AuthLevel.ANONYMOUS`", "works only for `score`"],
  clue: "Two parts: the route must override the anonymous app default, and the key must be scoped to one function.",
  does: "Callers pass the key in the `x-functions-key` header or `code` query parameter. Keys are access codes, not identity; use Entra-based auth for stronger protection.",
  src: [FHTTP] });

q({ id: "q-fn-02", sk: "3.2a", t: "single", c: "c-func-bindings",
  s: "An HTTP-triggered Python function must drop a message on the Storage queue `jobs` for every request, with the least code and no SDK client in the function.",
  ask: "What should you add?",
  o: [
    ["`@app.queue_output(...)` with `msg: func.Out[str]`; call `msg.set(body)`.",
     "An output binding lets the runtime write to the queue for you. Your code only sets the value; the runtime handles connection and sending."],
    ["`@app.queue_trigger(arg_name=\"msg\", queue_name=\"jobs\", connection=\"AzureWebJobsStorage\")` on the same function.",
     "A trigger starts a function when a message arrives. It reads from the queue; it does not write to it.",
     "Use it on the worker function that processes `jobs`."],
    ["Create a `QueueClient` in the function and call `send_message`.",
     "This works but adds SDK code and connection handling that the binding provides.",
     "Use the SDK when you need features bindings lack, such as setting visibility timeouts per message."],
    ["Return the body from the function; the runtime puts return values on a queue automatically.",
     "Return values go to the output binding named `$return` only if one is declared. Without a queue binding, nothing is written.",
     "Valid if a queue output binding is declared as the return value."]
  ],
  a: [0], k: ["least code and no SDK client", "drop a message"],
  clue: "Writing to another service without SDK code is the job of an output binding.",
  does: "The decorator declares the binding; `func.Out[str]` gives you a handle. After the function returns, the runtime writes the value to the queue.",
  src: [FQOUT, FTB] });

q({ id: "q-fn-03", sk: "3.2a", t: "single", cs: "contoso", c: "c-func-identity-conn",
  s: "A function in the claims app is triggered by the `payments` subscription with `connection=\"ServiceBusConnection\"`. The function app has a system-assigned managed identity.",
  ask: "How do you configure the connection to meet the security rule?",
  o: [
    ["`ServiceBusConnection__fullyQualifiedNamespace`; grant Data Receiver.",
     "The double-underscore suffix tells the runtime to build an identity-based connection to that namespace. Data Receiver lets the identity receive and settle messages. No secret is stored."],
    ["`ServiceBusConnection__fullyQualifiedNamespace`; grant Data Sender.",
     "Sender allows sending only. A trigger must receive, so it fails with an authorization error.",
     "Data Sender fits a function with a Service Bus output binding."],
    ["Set `ServiceBusConnection` = `<namespace>.servicebus.windows.net`.",
     "A plain setting with that name is read as a connection string. A bare host name is not a valid connection string.",
     "The plain name is for connection strings, which the rule forbids."],
    ["Add `ServiceBusConnection__serviceUri` = `https://<namespace>.servicebus.windows.net`.",
     "`serviceUri` is the property used for Storage services. Service Bus expects `fullyQualifiedNamespace`.",
     "Use `__blobServiceUri` or `__queueServiceUri` for Storage connections."]
  ],
  a: [0], k: ["no keys or connection strings may be stored in app settings", "managed identity"],
  clue: "Identity-based connections use `<CONNECTION>__<property>` settings. For Service Bus the property is `fullyQualifiedNamespace`, and a trigger needs receive rights.",
  does: "The runtime sees `ServiceBusConnection__fullyQualifiedNamespace`, uses the managed identity (or a user-assigned one via `__credential` and `__clientId`), and connects without a secret.",
  src: [FCONN, FSBT] });

q({ id: "q-fn-04", sk: "3.2a", t: "single", c: "c-func-bindings",
  s: "A Service Bus–triggered Python function uses default settings. For one message, the function raises an exception every time it runs. The queue's `MaxDeliveryCount` is 10.",
  ask: "What happens to that message?",
  o: [
    ["Redelivered until max delivery count (10), then dead-lettered.",
     "By default the runtime completes a message when the function succeeds and abandons it when the function fails. Each abandon increases the delivery count; past the limit, the message is dead-lettered."],
    ["It is deleted after the first failure.",
     "Messages are received in peek-lock mode and abandoned on failure, not deleted.",
     "Only receive-and-delete mode removes messages on receipt."],
    ["It is retried forever.",
     "`MaxDeliveryCount` stops endless retries by dead-lettering the message.",
     "Never; poison messages end up in the DLQ."],
    ["The function's retry policy (`@app.retry`) retries it 10 times in memory before abandoning it.",
     "Runtime retry policies apply to triggers such as Timer, Cosmos DB, Event Hubs, and Kafka. Service Bus relies on its own delivery count and dead-lettering.",
     "Use `@app.retry` on a timer-triggered function."]
  ],
  a: [0], k: ["raises an exception every time", "`MaxDeliveryCount` is 10", "default settings"],
  clue: "Default `autoCompleteMessages` behavior: success → complete, failure → abandon. Abandon plus a delivery limit leads to the DLQ.",
  does: "Service Bus' own redelivery is the retry mechanism for this trigger. Inspect the DLQ for poison messages and reprocess them after fixing the cause.",
  src: [FSBT, FERR] });

q({ id: "q-fn-05", sk: "3.2a", t: "single", c: "c-func-bindings",
  s: "Two different functions in separate function apps, `reindex` and `audit`, both use the Cosmos DB trigger on the same container and the same lease container `leases`. Only one of them receives changes.",
  ask: "What should you change?",
  o: [
    ["A distinct lease prefix (or lease container) per function.",
     "The Cosmos DB trigger uses the change feed processor, which tracks progress in lease documents. If both functions share leases, they act as one consumer and split the changes. Separate leases make them independent consumers that each get every change."],
    ["Set `StartFromBeginning` to true on both.",
     "That only changes where a new set of leases starts reading. The functions would still share leases.",
     "Use it to process existing items when leases are first created."],
    ["Increase the RU/s of the monitored container.",
     "Throughput does not decide how changes are divided between consumers.",
     "Raise RUs if reads from the feed are throttled."],
    ["Move both functions into the same function app so they share one change feed processor.",
     "They would still share the same leases.",
     "Co-locating functions is a deployment choice, not a fix here."]
  ],
  a: [0], k: ["same lease container `leases`", "Only one of them receives changes"],
  clue: "Shared lease documents mean shared work. Each independent consumer needs its own leases.",
  does: "With a different prefix per function (or separate lease containers), each function becomes its own change feed processor deployment unit, and both see every change.",
  src: [FCDB, CFPLINK()] });

q({ id: "q-fn-06", sk: "3.2a", t: "single", c: "c-func-bindings",
  s: "A timer-triggered function must run every 15 minutes, on the quarter hour.",
  ask: "Which `schedule` value is correct?",
  o: [
    ["`0 */15 * * * *`",
     "Functions timers use six-field NCRONTAB: second, minute, hour, day, month, day of week. Second 0 of every 15th minute."],
    ["`*/15 * * * *`",
     "That is five-field cron, as used by ACR Tasks or Linux cron. Functions expects six fields.",
     "Correct for an ACR task timer."],
    ["`0 15 * * * *`",
     "This fires at minute 15 of every hour only: once an hour.",
     "Correct for a quarter past every hour."],
    ["`15 * * * * *`",
     "The first field is seconds: this fires at second 15 of every minute.",
     "Never what you want for a quarter-hour job."]
  ],
  a: [0], k: ["every 15 minutes", "`schedule`"],
  clue: "Count the fields: Functions NCRONTAB has six, starting with seconds.",
  does: "`@app.timer_trigger(schedule=\"0 */15 * * * *\", arg_name=\"timer\")` runs at :00, :15, :30, and :45.",
  src: [FTIMER] });

q({ id: "q-fn-07", sk: "3.2a", t: "single", c: "c-func-http-auth",
  s: "An HTTP-triggered function starts a 12-minute document-summarization job. Clients get HTTP 502 errors, although the function keeps running. Clients must be able to poll for completion, with minimal custom code.",
  ask: "What should you do?",
  o: [
    ["Durable Functions: start an orchestration, return 202 with a status URL.",
     "HTTP-triggered functions must respond within 230 seconds because of the load balancer idle timeout, whatever the function timeout. Durable Functions' async HTTP pattern returns immediately and provides built-in status endpoints."],
    ["Increase `functionTimeout` in host.json to 30 minutes and move to a plan that allows it.",
     "The function may run longer, but the HTTP response is still cut off after 230 seconds.",
     "Raise `functionTimeout` for long non-HTTP work, such as a queue-triggered job."],
    ["Move to the Premium plan.",
     "The 230-second HTTP limit applies regardless of plan.",
     "Premium helps with cold starts and VNet access."],
    ["Return the result as a streamed HTTP response.",
     "The job produces nothing for minutes, so the idle timeout still applies, and clients get no status to poll.",
     "Streaming helps when data is produced continuously, such as token streaming."]
  ],
  a: [0], k: ["12-minute", "HTTP 502", "poll for completion, with minimal custom code"],
  clue: "502 after a few minutes on an HTTP trigger is the 230-second limit. “Poll for completion with minimal code” is the Durable Functions async HTTP API pattern.",
  does: "The starter function calls `client.start_new(...)` and returns `client.create_check_status_response(...)`, which includes `statusQueryGetUri`. The orchestration runs the job in activities.",
  src: [FSCALE, FDUR] });

q({ id: "q-fn-08", sk: "3.2a", t: "single", c: "c-func-bindings",
  s: "A timer-triggered function calls an external API that fails intermittently. You want the Functions runtime to retry a failed run up to 5 times, waiting longer between attempts.",
  ask: "What should you add?",
  o: [
    ["`@app.retry(strategy=\"exponential_backoff\", max_retry_count=\"5\", ...)`",
     "Timer triggers support runtime retry policies. Exponential backoff increases the wait after each failure, between the minimum and maximum."],
    ["`@app.retry(strategy=\"fixed_delay\", max_retry_count=\"5\", delay_interval=\"00:00:05\")`",
     "This retries five times, but always after the same 5-second wait, not longer each time.",
     "Use fixed delay when the dependency recovers on a predictable schedule."],
    ["Set `maxDeliveryCount` to 5 in host.json.",
     "Delivery count is a Service Bus entity property, not a timer setting.",
     "Configure it on Service Bus queues or subscriptions."],
    ["Nothing; timer functions are retried automatically on failure.",
     "Without a retry policy, a failed timer run is not retried; the next run happens at the next schedule.",
     "Some triggers, such as Queue Storage, have built-in retries; Timer does not."]
  ],
  a: [0], k: ["retry a failed run up to 5 times", "waiting longer between attempts"],
  clue: "“Longer between attempts” means exponential backoff. Timer is one of the triggers that use function-level retry policies.",
  does: "The runtime re-executes the function on failure with growing delays. `context.retry_context.retry_count` tells the code which attempt it is on.",
  src: [FERR, FTIMER] });

/* ---------- 3.2b Configure and deploy function apps ---------- */
q({ id: "q-fnd-01", sk: "3.2b", t: "single", c: "c-func-hosting",
  s: "A new Python function app must reach a Cosmos DB account that has only a private endpoint. It should cost nothing for compute when idle, but the first request after idle should not suffer a long cold start.",
  ask: "Which hosting option fits best?",
  o: [
    ["Flex Consumption, VNet, one always-ready instance.",
     "Flex Consumption is serverless, supports virtual network integration, and lets you keep a small number of pre-provisioned (always-ready) instances to cut cold starts."],
    ["Consumption plan.",
     "The legacy Consumption plan does not offer virtual network integration, so it cannot reach the private endpoint. Microsoft recommends Flex Consumption for new serverless apps.",
     "Only for existing apps without private networking needs."],
    ["Premium plan with VNet integration and one prewarmed instance.",
     "Premium supports VNet and has prewarmed instances, but at least one instance is always billed.",
     "Premium fits when you also need deployment slots or longer guaranteed capacity."],
    ["Dedicated App Service plan.",
     "You pay for the plan's VMs all the time, and scaling is not event-driven.",
     "Right when you already have spare App Service capacity."]
  ],
  a: [0], k: ["only a private endpoint", "cost nothing for compute when idle", "should not suffer a long cold start"],
  clue: "Private network access plus serverless billing plus cold-start control points to Flex Consumption.",
  does: "Flex Consumption bills per execution and memory size, integrates with your VNet, and lets you configure always-ready instances. Note that always-ready instances themselves are billed while idle.",
  src: [FSCALE, FFLEX] });

q({ id: "q-fnd-02", sk: "3.2b", t: "single", c: "c-func-hosting",
  s: "A team requires deployment slots so they can warm up and swap releases with no downtime. The app also needs virtual network integration and event-driven scale-out.",
  ask: "Which hosting plan should they use?",
  o: [
    ["Premium plan.",
     "Premium supports deployment slots, virtual network integration, and event-driven scale with prewarmed instances."],
    ["Flex Consumption plan.",
     "Flex Consumption does not currently support deployment slots. It uses other strategies for safe updates.",
     "Choose Flex Consumption when slots are not required."],
    ["Consumption plan on Linux.",
     "Linux Consumption is retiring and gets no new features. It also lacks virtual network integration.",
     "Migrate such apps to Flex Consumption."],
    ["Container Apps with KEDA.",
     "Container Apps uses revisions rather than deployment slots. It could meet the goal differently, but the requirement explicitly asks for slots.",
     "Choose it for containerized functions with revision-based rollouts."]
  ],
  a: [0], k: ["requires deployment slots", "virtual network integration", "event-driven scale-out"],
  clue: "The hard constraint is deployment slots. Among serverless-style plans, Premium is the one that has them.",
  does: "On Premium, deploy to a staging slot, warm it up, and swap. Slot-specific settings stay with each slot.",
  src: [FFLEX, FSLOT] });

q({ id: "q-fnd-03", sk: "3.2b", t: "single", c: "c-func-deploy",
  s: "A Service Bus–triggered function calls a rate-limited AI endpoint. Each instance processes up to 16 messages at once, which triggers HTTP 429 errors. You want each instance to process at most 4 messages at a time.",
  ask: "Where should you configure this?",
  o: [
    ["In host.json: `extensions.serviceBus.maxConcurrentCalls` = 4.",
     "host.json holds settings for the runtime and binding extensions. `maxConcurrentCalls` limits how many messages the Service Bus trigger processes at once per instance; its default is 16."],
    ["In the app setting `FUNCTIONS_WORKER_PROCESS_COUNT` = 4.",
     "This sets how many language worker processes run per host. It does not cap the trigger's concurrency.",
     "Raise it for CPU-bound Python apps that need more processes."],
    ["In the queue's `MaxDeliveryCount`.",
     "That is how many times a message is attempted before dead-lettering, not concurrency.",
     "Adjust when poison handling needs more or fewer attempts."],
    ["In the plan's maximum instance count.",
     "That limits the number of instances, not messages per instance. Total concurrency also depends on per-instance concurrency.",
     "Combine with per-instance limits to cap total load."]
  ],
  a: [0], k: ["at most 4 messages at a time", "Each instance processes up to 16"],
  clue: "A per-instance concurrency limit for a trigger lives in the extension section of host.json.",
  does: "`{\"extensions\": {\"serviceBus\": {\"maxConcurrentCalls\": 4}}}` makes each instance hold at most four messages concurrently.",
  src: [FSB, FHOST] });

q({ id: "q-fnd-04", sk: "3.2b", t: "single", c: "c-func-deploy",
  s: "After a zip deployment with `WEBSITE_RUN_FROM_PACKAGE=1`, code that writes a temporary file under the function app's root folder fails with a read-only file system error. It worked before.",
  ask: "What should you do?",
  o: [
    ["Write scratch files to the temp directory.",
     "When running from a package, the runtime mounts the zip as a read-only `wwwroot`. The app's own folder cannot be written. Temp storage is writable."],
    ["Remove `WEBSITE_RUN_FROM_PACKAGE` so the deployment extracts files into a writable `wwwroot`.",
     "That makes `wwwroot` writable again but loses the benefits of package mounting, such as atomic deployments and faster cold starts.",
     "Only if you have a strong reason to modify deployed files at run time."],
    ["Grant the managed identity Storage Blob Data Contributor.",
     "The failure is on the local file system, not in Blob Storage.",
     "Needed when the app writes to Blob Storage with its identity."],
    ["Redeploy with a larger zip file.",
     "File size has nothing to do with the read-only mount.",
     "Not a fix."]
  ],
  a: [0], k: ["`WEBSITE_RUN_FROM_PACKAGE=1`", "read-only file system", "under the function app's root folder"],
  clue: "Running from a package makes `wwwroot` read-only by design. Code must not write into the deployment folder.",
  does: "Use a temp directory for scratch files, or Blob Storage for anything that must persist.",
  src: [FPKG] });

q({ id: "q-fnd-05", sk: "3.2b", t: "single", c: "c-func-deploy",
  s: "A function works locally. The setting `COSMOS_ENDPOINT` is in `local.settings.json`. After `func azure functionapp publish`, the function fails because `COSMOS_ENDPOINT` is missing.",
  ask: "What should you do?",
  o: [
    ["Add `COSMOS_ENDPOINT` as an app setting in Azure.",
     "`local.settings.json` holds local-only settings and is not published. Settings in Azure come from the function app's application settings, which the code reads as environment variables."],
    ["Move the value into host.json.",
     "host.json configures the runtime and extensions; it is not where custom app values belong.",
     "Use host.json for trigger and logging behavior."],
    ["Remove `local.settings.json` from `.funcignore` so the file is published with the code.",
     "Even if packaged, the runtime in Azure does not read `local.settings.json` as app settings.",
     "Keep it out of source control and packages."],
    ["Hard-code the endpoint in `function_app.py`.",
     "It works but mixes configuration with code and breaks per-environment settings.",
     "Avoid; use app settings or App Configuration."]
  ],
  a: [0], k: ["`local.settings.json`", "missing", "After `func azure functionapp publish`"],
  clue: "A setting that exists locally but not in Azure points at `local.settings.json`, which is not published.",
  does: "Add the setting with the portal, `az functionapp config appsettings set`, or your infrastructure template.",
  src: [FPY, FSET] });

q({ id: "q-fnd-06", sk: "3.2b", t: "single", c: "c-func-identity-conn",
  s: "Security asks you to remove the storage account key from the `AzureWebJobsStorage` setting of a function app. The app has a system-assigned managed identity with the needed storage data roles.",
  ask: "What should replace the connection string?",
  o: [
    ["`AzureWebJobsStorage__accountName`.",
     "This switches the host storage connection to identity-based. The runtime builds the service URIs from the account name and authenticates with the managed identity."],
    ["The setting `AzureWebJobsStorage` with the account name only.",
     "Without a `__` suffix the value is treated as a connection string, and an account name is not one.",
     "Plain `AzureWebJobsStorage` is for connection strings."],
    ["The setting `AzureWebJobsStorage__fullyQualifiedNamespace`.",
     "`fullyQualifiedNamespace` is the property for Service Bus and Event Hubs, not Storage.",
     "Use it for Service Bus or Event Hubs connections."],
    ["`AzureWebJobsStorage` as a Key Vault reference to the same connection string.",
     "The key would still exist and be used; it only moves to Key Vault. The request is to stop using the key.",
     "Use Key Vault references when a key-based connection is unavoidable."]
  ],
  a: [0], k: ["remove the storage account key", "managed identity"],
  clue: "Identity-based connections replace a connection string with properties named `<connection>__<property>`. For host storage, `__accountName` is the simplest form.",
  does: "The runtime connects to blob, queue, and table endpoints of that account with the identity. For a user-assigned identity, also set `__credential` = `managedidentity` and `__clientId`.",
  src: [FCONN, FSET] });

q({ id: "q-fnd-07", sk: "3.2b", t: "single", c: "c-func-deploy",
  s: "A Python v2 function app has grown to 30 functions in one `function_app.py`. The team wants to split them across modules by feature without creating separate function apps.",
  ask: "What should they use?",
  o: [
    ["`func.Blueprint` per module, registered in `function_app.py`.",
     "Blueprints let you declare triggers and bindings in separate files. Registering them on the app makes them part of the same function app."],
    ["A `function.json` file per function folder, alongside each module's code.",
     "`function.json` belongs to the older v1 Python programming model. The v2 model uses decorators.",
     "Only for apps still on the v1 model."],
    ["Durable Functions sub-orchestrations.",
     "Sub-orchestrations structure workflow logic at run time, not how code is organized into files.",
     "Use them to compose long-running workflows."],
    ["A separate function app per module.",
     "That adds deployments and hosting resources, which the team wants to avoid.",
     "Separate apps make sense when modules need different scaling, plans, or release cycles."]
  ],
  a: [0], k: ["without creating separate function apps", "Python v2", "split them across modules"],
  clue: "Code organization inside one v2 Python app is what blueprints are for.",
  does: "Each module creates a `Blueprint`, decorates functions on it, and `function_app.py` registers each blueprint on the `FunctionApp`.",
  src: [FPY] });

function CFPLINK() { return ["Change feed processor (lease container, processor name)", L("azure/cosmos-db/change-feed-processor")]; }
})();
