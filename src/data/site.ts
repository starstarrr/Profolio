// All visible content lives here. Every project claim cites a source: a real file and real lines in
// a public repository (copied verbatim, common indentation removed).
// Assumptions to confirm before launch:
//   - site.url: the Render static site is named "xingranma" in render.yaml, so https://xingranma.onrender.com is assumed.
//   - Line numbers match each repository's main branch as audited on 2026-11-29.

export type Source = {
  id: string;
  repo: string; // owner/name
  path: string;
  start: number; // first line number of the excerpt
  mark: [number, number]; // marked lines, inclusive, as real line numbers
  code: string[];
};

export type Claim = { id: string; text: string; source: string };

export type Project = {
  slug: string;
  n: number;
  title: string;
  line: string; // one-line summary for the index
  summary: string;
  role: string;
  year: string;
  stack: string[];
  links: { label: string; href: string }[];
  image?: 'beagledocs-today' | 'beagledocs-banner' | 'petalpal-web';
  imageCaption?: string;
  imageAlt?: string;
  problem: string[];
  flow: { label: string; detail: string; verifies?: boolean }[];
  flowCaption: string;
  decisionsLede: string;
  claims: Claim[];
  numbers?: { head: string[]; rows: string[][]; note: string };
  notDone: string[];
};

export const site = {
  name: 'Xingran Ma',
  role: 'Backend and AI engineering student',
  url: 'https://xingranma.onrender.com',
  description:
    'Xingran Ma, University of British Columbia, graduating December 2028. Backend and AI projects where every claim links to the code that proves it.',
  email: 'maxingran630@gmail.com',
  school: 'University of British Columbia',
  graduation: 'December 2028',
  socials: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/xingran-ma-24117a2b3/' },
    { label: 'GitHub', href: 'https://github.com/starstarrr' },
  ],
};

export const sources: Record<string, Source> = {
  'bd-extract': {
    id: 'bd-extract',
    repo: 'starstarrr/PaperTrail',
    path: 'services/api/papertrail/extraction/service.py',
    start: 178,
    mark: [179, 179],
    code: [
      'for i, item in enumerate(extraction.items):',
      '    span = ev.locate(item.quote)',
      '    if span is None:',
      '        stats.rejected_evidence += 1  # hallucination guard: unverifiable claims are dropped',
      '        continue',
      '    start, end = span',
    ],
  },
  'bd-locate': {
    id: 'bd-locate',
    repo: 'starstarrr/PaperTrail',
    path: 'services/api/papertrail/extraction/evidence.py',
    start: 44,
    mark: [48, 52],
    code: [
      'def locate(self, quote: str) -> tuple[int, int] | None:',
      '    q = normalize(quote).strip(" .;:,")',
      '    if len(q) < 12:  # too short to be meaningful evidence',
      '        return None',
      '    pos = self.norm.find(q)',
      '    if pos < 0:',
      '        return None',
      '    start = self.map[pos]',
      '    end = self.map[pos + len(q) - 1] + 1',
      '    return start, end',
    ],
  },
  'bd-critic': {
    id: 'bd-critic',
    repo: 'starstarrr/PaperTrail',
    path: 'services/api/papertrail/agent/critic.py',
    start: 53,
    mark: [56, 56],
    code: [
      'def check(answer: str, evidence_text: str, source_labels: set[str]) -> Verdict:',
      '    from datetime import date',
      '',
      '    unknown = sorted({c for c in _CITE.findall(answer) if c not in source_labels})',
      '    anchor = date(2000, 1, 1)  # only literal (absolute) dates are compared',
    ],
  },
  'bd-gateway': {
    id: 'bd-gateway',
    repo: 'starstarrr/PaperTrail',
    path: 'services/api/papertrail/llm/gateway.py',
    start: 254,
    mark: [254, 257],
    code: [
      'result = await self.offline.complete(',
      '    system=system, messages=messages, tools=tools, max_tokens=max_tokens, purpose=purpose',
      ')',
      'return result, not self.is_offline',
    ],
  },
  'bd-act': {
    id: 'bd-act',
    repo: 'starstarrr/PaperTrail',
    path: 'services/api/papertrail/agent/tools.py',
    start: 381,
    mark: [384, 385],
    code: [
      'Tool(',
      '    ToolSpec(',
      '        "propose_email",',
      '        "Prepare an email for the user to review and send themselves. Creates an "',
      '        "approval card; nothing is sent automatically.",',
      '        _obj({"to": {"type": "string"}, "subject": {"type": "string"}, "body": {"type": "string"}}),',
      '    ),',
      '    "act",',
      '    _propose_email,',
      '),',
    ],
  },
  'bd-rls': {
    id: 'bd-rls',
    repo: 'starstarrr/PaperTrail',
    path: 'services/api/papertrail/db/session.py',
    start: 61,
    mark: [64, 66],
    code: [
      'async def scoped_session(workspace_id: uuid.UUID) -> AsyncIterator[AsyncSession]:',
      '    """Session bound to one workspace: sets app.workspace_id for row-level security in this transaction."""',
      '    async with session_factory()() as session, session.begin():',
      '        await session.execute(',
      '            text("SELECT set_config(\'app.workspace_id\', :ws, true)"), {"ws": str(workspace_id)}',
      '        )',
      '        yield session',
    ],
  },
  'bd-mmr': {
    id: 'bd-mmr',
    repo: 'starstarrr/PaperTrail',
    path: 'engine/src/vector_index.cpp',
    start: 86,
    mark: [89, 90],
    code: [
      'for (const std::size_t i : pool) {',
      '  if (used[i]) continue;',
      '  const double penalty = selected.empty() ? 0.0 : max_sim[i];',
      '  const double score = lambda * relevance[i] - (1.0 - lambda) * penalty;',
      '  if (best == ids.size() || score > best_score || (score == best_score && ids[i] < ids[best])) {',
      '    best = i;',
      '    best_score = score;',
      '  }',
    ],
  },
  'pp-deadline': {
    id: 'pp-deadline',
    repo: 'Jastrevia/Petalpal',
    path: 'lib/ai-gateway.js',
    start: 131,
    mark: [134, 136],
    code: [
      '// Promise.race rejects the caller but does not stop its losing continuation.',
      '// Fence every async boundary, including when a timer has not yet had CPU time.',
      'const assertActive = () => {',
      '  if (controller.signal.aborted || signal?.aborted || performance.now() >= deadline) {',
      '    controller.abort();',
      '    throw gatewayError("AI_GATEWAY_TIMEOUT", "AMBIGUOUS");',
      '  }',
      '};',
    ],
  },
  'pp-gate': {
    id: 'pp-gate',
    repo: 'Jastrevia/Petalpal',
    path: 'lib/ai-gateway.js',
    start: 115,
    mark: [117, 118],
    code: [
      'await authorized(this.#authorize, "before");',
      'if (signal?.aborted) throw gatewayError("AI_GATEWAY_FORBIDDEN");',
      'const reservation = await this.#gate.reserve({ ...context, gateway: quote, retrieval: Boolean(prepareInput) });',
      'await this.#gate.checkGatewayConsent({ ...context, consentUpdatedAt: reservation.consentUpdatedAt });',
      'if (!prepareInput) await authorized(this.#authorize, "dispatch");',
    ],
  },
  'pp-jobs': {
    id: 'pp-jobs',
    repo: 'Jastrevia/Petalpal',
    path: 'lib/ai-jobs.js',
    start: 138,
    mark: [148, 149],
    code: [
      'WITH candidate AS (',
      '  SELECT "id"',
      '  FROM "AIJob"',
      '  WHERE "attemptCount" < "maxAttempts"',
      '    AND (',
      '      ("status" = \'PENDING\' AND "nextAttemptAt" <= $1)',
      '      OR',
      '      ("status" = \'RUNNING\' AND "leaseExpiresAt" <= $1)',
      '    )',
      '  ORDER BY "nextAttemptAt" ASC, "createdAt" ASC',
      '  FOR UPDATE SKIP LOCKED',
      '  LIMIT 1',
      ')',
    ],
  },
  'pp-consent': {
    id: 'pp-consent',
    repo: 'Jastrevia/Petalpal',
    path: 'lib/semantic-retrieval.js',
    start: 69,
    mark: [74, 75],
    code: [
      'AND EXISTS (',
      '  SELECT 1 FROM "EventMemory" AS memory',
      '  INNER JOIN "Event" AS event',
      '    ON event."id" = memory."sourceEventId" AND event."ownerId" = memory."ownerId"',
      '  WHERE memory."id" = $2 AND memory."ownerId" = $3',
      '    AND memory."embeddingInputRevision" = $8',
      '    AND event."memoryProcessingAllowed" = true',
      ')',
    ],
  },
  'pp-banned': {
    id: 'pp-banned',
    repo: 'Jastrevia/Petalpal',
    path: 'lib/insight-validate.js',
    start: 15,
    mark: [17, 17],
    code: [
      'export const BANNED = Object.freeze({',
      '  "zh-Hans": /因为|导致|所以|说明你|造成|引起|由于|因而|于是|使得|让你|使你|焦虑症|抑郁|创伤|依恋|讨好型|人格|障碍|症状|诊断|你是一个.{0,12}的人|你应该|预示|注定|将会|未来会|会变得|以后会|一定会/u,',
      '  en: /\\b(?:because|caus\\w*|led to|leads? to|due to|so you|made you|makes you|this (?:shows|means)|disorder\\w*|anxiety|depress\\w*|trauma\\w*|diagnos\\w*|symptom\\w*|attachment|you are an? .{0,20} person|you should|predict\\w*|destined|bound to|will (?:become|be|get|keep)|going to be|in the future)\\b/iu',
      '});',
    ],
  },
  'rl-grounded': {
    id: 'rl-grounded',
    repo: 'starstarrr/ReviewLens-AI',
    path: 'src/main/java/com/reviewlens/service/ai/AiFindingValidator.java',
    start: 67,
    mark: [71, 73],
    code: [
      'boolean grounded = chunks.stream().anyMatch(chunk -> {',
      '    if (!chunk.filePath().equals(file) || start < chunk.startLine() || end > chunk.endLine()) return false;',
      '    List<String> lines = chunk.sourceCode().lines().toList();',
      '    String range = String.join("\\n", lines.subList(start - chunk.startLine(), end - chunk.startLine() + 1));',
      '    return range.contains(evidence);',
      '});',
      'if (!grounded) return null;',
    ],
  },
  'rl-limits': {
    id: 'rl-limits',
    repo: 'starstarrr/ReviewLens-AI',
    path: 'src/main/java/com/reviewlens/service/ai/context/ReviewContextBuilder.java',
    start: 15,
    mark: [19, 20],
    code: [
      'public static final int MAX_CHUNKS = 8;',
      'public static final int MAX_CHUNK_CHARS = 6_000;',
      'public static final int MAX_REPOSITORY_CONTEXT_CHARS = 4_000;',
      'private static final int MAX_FILE_BYTES = 256_000;',
      'private static final int MAX_FILES = 12;',
      'private static final int MAX_LINES = 120;',
    ],
  },
  'cl-docid': {
    id: 'cl-docid',
    repo: 'starstarrr/cassandra-log-viewer',
    path: 'collector/tailer.py',
    start: 36,
    mark: [37, 38],
    code: [
      'def doc_id(ev: LogEvent, inode: int) -> str:',
      '    key = f"{ev.node}|{ev.log_file}|{inode}|{ev.offset}"',
      '    return hashlib.sha1(key.encode()).hexdigest()',
    ],
  },
  'cl-rotate': {
    id: 'cl-rotate',
    repo: 'starstarrr/cassandra-log-viewer',
    path: 'collector/tailer.py',
    start: 60,
    mark: [61, 63],
    code: [
      'start = self.state.offset',
      'if st.st_ino != self.state.inode or st.st_size < start:',
      '    # New file, log rotation (new inode) or truncation: start over.',
      '    start = 0',
    ],
  },
};

export const sourceUrl = (s: Source) =>
  `https://github.com/${s.repo}/blob/main/${s.path}#L${s.start}-L${s.start + s.code.length - 1}`;
export const fileName = (s: Source) => s.path.split('/').slice(-2).join('/');

export const projects: Project[] = [
  {
    slug: 'beagledocs',
    n: 1,
    title: 'BeagleDocs',
    line: 'Finds every deadline in your documents, with the sentence it came from',
    summary:
      'Reads the documents that run a student’s life, finds every deadline with the exact sentence it came from, and warns when a chain of deadlines can no longer be met.',
    role: 'Solo project, built for the Kiroween 2026 hackathon',
    year: '2026',
    stack: ['Python', 'FastAPI', 'PostgreSQL', 'pgvector', 'C++20', 'pybind11', 'React', 'TypeScript', 'Azure', 'Terraform'],
    links: [
      { label: 'Live demo', href: 'https://papertrail-api.salmonground-18bdcebb.canadacentral.azurecontainerapps.io' },
      { label: 'Source on GitHub', href: 'https://github.com/starstarrr/PaperTrail' },
    ],
    image: 'beagledocs-today',
    imageAlt:
      'BeagleDocs Today view on the demo workspace: 17 open obligations, 4 due in 14 days, 3 at risk, 2 conflicts, and a warning that the scholarship application chain is 10 days short.',
    imageCaption:
      'The Today view on the demo semester. The first conflict links a professor’s email to the scholarship guide; the second flags an overloaded week.',
    problem: [
      'A student’s deadlines are spread across a scholarship guide, an offer letter, a study permit notice and a dozen emails. Each one looks manageable alone. The trouble starts when they depend on each other.',
      'In the demo, a scholarship is due in 16 days. A separate email from the referee says she needs three weeks for the letter. Linked together, the chain is 10 days short, and BeagleDocs says so the day the second document arrives.',
      'That only works if every deadline can be trusted, so each one is stored with the sentence it came from and its character offsets in the original file.',
    ],
    flow: [
      { label: 'Upload or Gmail import', detail: 'type checked from magic bytes' },
      { label: 'Worker', detail: 'parse, chunk, embed' },
      { label: 'LLM gateway', detail: 'budget, breaker, timeout, offline rules' },
      { label: 'Evidence check', detail: 'quote must be found in the source', verifies: true },
      { label: 'PostgreSQL', detail: 'row-level security per workspace' },
      { label: 'Planner in C++', detail: 'critical path, conflicts' },
    ],
    flowCaption: 'One document on its way to the Today view. Jobs run from a PostgreSQL queue with SKIP LOCKED.',
    decisionsLede: 'Seven choices that keep a wrong deadline from reaching the user.',
    claims: [
      { id: 'bd-c1', source: 'bd-extract', text: 'A deadline the model extracts is saved only if its quote is found in the source document. Otherwise it is counted and dropped.' },
      { id: 'bd-c2', source: 'bd-locate', text: 'Matching ignores case, spacing and quote styles, then maps the match back to character offsets, so the app can highlight the exact sentence.' },
      { id: 'bd-c3', source: 'bd-critic', text: 'The agent’s answer is checked in code before it is shown: a citation that the tools never returned is reported, and the model rewrites the answer once.' },
      { id: 'bd-c4', source: 'bd-act', text: 'The agent can only prepare actions. Email drafts, calendar exports and status changes become approval cards, and nothing leaves until the user approves.' },
      { id: 'bd-c5', source: 'bd-gateway', text: 'When no model is available, the gateway answers with deterministic rules and marks the result as degraded, so the product keeps working through an outage.' },
      { id: 'bd-c6', source: 'bd-rls', text: 'Every tenant transaction sets the workspace id that PostgreSQL row-level security reads. Integration tests run as a non-superuser so the policies really apply.' },
      { id: 'bd-c7', source: 'bd-mmr', text: 'Search runs in a C++20 engine with a pure-Python twin. Ties break by id, so both return identical results, and property tests compare them bit for bit.' },
    ],
    numbers: {
      head: ['Measure', 'Offline rules (CI)', 'gpt-oss-120b'],
      rows: [
        ['Extraction F1, development documents', '1.00', '0.97'],
        ['Extraction F1, 3 held-out documents', '0.875', '0.78'],
        ['Stored quotes that match the source', '1.00', '1.00'],
        ['Hybrid retrieval recall@3, 15 queries', '0.93', '0.93'],
        ['Prompt injection in a document resisted', 'yes', 'yes'],
        ['Median agent answer', '11 ms', '11.5 s'],
      ],
      note: 'From evals/reports in the repo. The datasets are small, so these numbers catch regressions; they are not a benchmark.',
    },
    notDone: [
      'The hosted database only offers a superuser login, which bypasses row-level security. In production, isolation rests on the API’s membership checks alone.',
      'Rate limits live in each process, so several replicas would need a shared limiter.',
      'OCR for scanned files is wired to Azure Document Intelligence but untested against the live service.',
    ],
  },
  {
    slug: 'petalpal',
    n: 2,
    title: 'PetalPal',
    line: 'A mood journal and shared garden, with AI reflections checked in code',
    summary:
      'A mood journal for iOS and the web. Meaningful moments grow into flowers in a garden you can share with friends, and weekly reflections are written from your own words.',
    role: 'Co-founder and technical / AI lead in a two-person team (Jastrevia)',
    year: '2026',
    stack: ['Node.js', 'Express', 'Socket.IO', 'PostgreSQL', 'Prisma', 'pgvector', 'Firebase Auth', 'Expo', 'React Native', 'Claude', 'Cloudflare'],
    links: [
      { label: 'Website', href: 'https://petalpal-web.netlify.app/' },
      { label: 'Short film', href: 'https://www.youtube.com/watch?v=X4YzB332bxQ' },
      { label: 'Source on GitHub', href: 'https://github.com/Jastrevia/Petalpal' },
    ],
    image: 'petalpal-web',
    imageAlt: 'The PetalPal website: a painted night garden with waterfalls, a fairy and a sleeping puppy, under the line Reflect on today. Grow toward tomorrow.',
    problem: [
      'PetalPal handles the most private text people write. Its AI features have to be useful without reading everything, cheap enough for a free tier, and careful about what they say: a reflection that invents a feeling or a cause does real harm.',
      'Every AI feature answers three questions before it runs. Is this user allowed this call right now? Can we afford it? Can we check what comes back?',
    ],
    flow: [
      { label: 'iOS and web app', detail: 'Expo, React Native, Skia' },
      { label: 'Express API', detail: 'Firebase token checked server-side' },
      { label: 'AI job table', detail: 'idempotency keys, leases' },
      { label: 'AI gateway', detail: 'authorize, reserve cost, recheck consent' },
      { label: 'Reflection checks', detail: 'quotes, numbers, banned wording', verifies: true },
      { label: 'PostgreSQL', detail: 'Prisma, 60 migrations' },
    ],
    flowCaption: 'A weekly reflection from request to garden. The journal never enters this path.',
    decisionsLede: 'Five rules every AI call follows, from cost to consent to wording.',
    claims: [
      { id: 'pp-c1', source: 'pp-gate', text: 'Every model call is authorized, reserves its worst-case cost against per-user, global and provider limits, and rechecks the user’s AI consent before it is sent.' },
      { id: 'pp-c2', source: 'pp-deadline', text: 'A timeout in JavaScript does not stop the work that lost the race, so every async step checks the deadline itself. Retries are off, so a slow call is never sent twice.' },
      { id: 'pp-c3', source: 'pp-jobs', text: 'AI work runs as durable jobs in PostgreSQL. Workers claim them with SKIP LOCKED under a lease, and a job whose worker dies is picked up again.' },
      { id: 'pp-c4', source: 'pp-consent', text: 'An embedding is written only if the entry did not change while it was generated and the owner still allows memory processing, checked in the same SQL statement.' },
      { id: 'pp-c5', source: 'pp-banned', text: 'Reflection sentences that claim a cause, a diagnosis or a prediction are rejected in English and Chinese. If a check fails, a written template is used instead.' },
    ],
    notDone: [
      'Semantic retrieval exists, but full retrieval-augmented generation for reflections is still in progress.',
      'Billing and the garden wardrobe are tested in code but not yet against live providers.',
    ],
  },
  {
    slug: 'reviewlens',
    n: 3,
    title: 'ReviewLens AI',
    line: 'Code review that keeps only AI findings pointing at real lines',
    summary:
      'Reviews a GitHub repository with static rules and an LLM, keeps only AI findings whose evidence sits inside the lines they cite, and merges them with the rule findings.',
    role: 'Solo project',
    year: '2026',
    stack: ['Java 21', 'Spring Boot', 'PostgreSQL', 'Flyway', 'AWS Bedrock', 'S3', 'GitHub OAuth', 'React'],
    links: [{ label: 'Source on GitHub', href: 'https://github.com/starstarrr/ReviewLens-AI' }],
    problem: [
      'An LLM asked to review code will happily report a bug on a line that does not exist. A review tool is only useful if every finding can be traced to the source it describes.',
      'The context sent to the model also has to stay bounded, so one long file cannot use the whole budget.',
    ],
    flow: [
      { label: 'GitHub OAuth', detail: 'pick a repository' },
      { label: 'Static rules', detail: 'deterministic findings' },
      { label: 'Context builder', detail: '12 files, 8 chunks, 120 lines each' },
      { label: 'Bedrock Converse', detail: 'temperature 0, strict JSON' },
      { label: 'Finding validator', detail: 'evidence must be inside the cited lines', verifies: true },
      { label: 'Deduplicate', detail: 'merge AI and rule findings' },
    ],
    flowCaption: 'One review, from repository to report. Code is redacted before it reaches the model.',
    decisionsLede: 'Two limits that keep the model honest and the context small.',
    claims: [
      { id: 'rl-c1', source: 'rl-grounded', text: 'An AI finding is kept only if its quoted evidence appears inside the exact file and line range it cites. Anything else is discarded and counted.' },
      { id: 'rl-c2', source: 'rl-limits', text: 'Context has hard limits: at most 12 files and 8 chunks of 120 lines, chosen in rounds across files so one long file cannot take the whole budget.' },
    ],
    notDone: [
      'CSRF protection is off while the session cookie is SameSite=None; that needs fixing before real users.',
      'There is no public deployment yet.',
    ],
  },
  {
    slug: 'cassandra-log-lab',
    n: 4,
    title: 'Cassandra log lab',
    line: 'A three-node Cassandra cluster with a restartable log pipeline',
    summary:
      'A three-node Cassandra 5.0 cluster, a log collector that survives restarts and rotation, and a search API over OpenSearch, with the failures I debugged written down.',
    role: 'Solo project',
    year: '2026',
    stack: ['Python', 'FastAPI', 'Cassandra 5.0', 'OpenSearch', 'Docker Compose', 'pytest'],
    links: [{ label: 'Source on GitHub', href: 'https://github.com/starstarrr/cassandra-log-viewer' }],
    problem: [
      'Database logs are most useful exactly when things go wrong, which is also when collectors crash and log files rotate. The pipeline has to resume without losing or duplicating lines.',
      'The repo’s troubleshooting notes record five real failures, from container memory limits to rotation edge cases, and how each was found.',
    ],
    flow: [
      { label: '3 Cassandra nodes', detail: 'logback writes system.log' },
      { label: 'Tailer', detail: 'inode and byte offset per file' },
      { label: 'Idempotent ids', detail: 'sha1 of node, file, inode, offset', verifies: true },
      { label: 'OpenSearch _bulk', detail: 'one index per day' },
      { label: 'FastAPI', detail: 'search and filter' },
    ],
    flowCaption: 'At-least-once delivery: the offset is committed only after OpenSearch accepts the batch.',
    decisionsLede: 'Two details that let the collector crash without losing or doubling a line.',
    claims: [
      { id: 'cl-c1', source: 'cl-docid', text: 'Each document id is a hash of node, file, inode and offset, so a line sent twice after a crash overwrites itself instead of being stored twice.' },
      { id: 'cl-c2', source: 'cl-rotate', text: 'A new inode or a shorter file means rotation or truncation, so the tailer starts the file over instead of reading from a stale offset.' },
    ],
    notDone: [
      'Lines written just before a rotation between two polls can be lost; rotated files are zipped and not read.',
      'The lab runs without TLS or auth, with ports bound to localhost only.',
    ],
  },
];

// Home page: the strongest claim from each project, in reading order.
// bd-c1 is already the hero figure, so the reader starts with how the quote is located.
export const homeClaims = ['bd-c2', 'bd-c4', 'pp-c1', 'pp-c3', 'rl-c1', 'cl-c1'];

export const findClaim = (id: string) => {
  for (const p of projects) {
    const c = p.claims.find((x) => x.id === id);
    if (c) return { claim: c, project: p };
  }
  throw new Error(`unknown claim ${id}`);
};

// Skills matrix: each cell links to the claim that proves it.
export const skills: { area: string; detail: string; cells: Partial<Record<string, string>> }[] = [
  { area: 'Backend APIs', detail: 'FastAPI, Express, Spring Boot', cells: { beagledocs: 'bd-c4', petalpal: 'pp-c1', reviewlens: 'rl-c1', 'cassandra-log-lab': 'cl-c2' } },
  { area: 'PostgreSQL', detail: 'schemas, migrations, row-level security', cells: { beagledocs: 'bd-c6', petalpal: 'pp-c4' } },
  { area: 'Concurrency and jobs', detail: 'SKIP LOCKED queues, leases, idempotency', cells: { petalpal: 'pp-c3', 'cassandra-log-lab': 'cl-c1' } },
  { area: 'LLM integration', detail: 'structured output, budgets, fallbacks', cells: { beagledocs: 'bd-c5', petalpal: 'pp-c2', reviewlens: 'rl-c2' } },
  { area: 'Output validation', detail: 'grounding model output in sources', cells: { beagledocs: 'bd-c1', petalpal: 'pp-c5', reviewlens: 'rl-c1' } },
  { area: 'Retrieval and agents', detail: 'hybrid search, tool calling, approvals', cells: { beagledocs: 'bd-c3' } },
  { area: 'Systems and C++', detail: 'C++20 engine bound with pybind11', cells: { beagledocs: 'bd-c7' } },
  { area: 'Data pipelines', detail: 'restartable tailing, OpenSearch', cells: { 'cassandra-log-lab': 'cl-c2' } },
];
