// Content for the ReviewLens and Cassandra stations. Everything here is copied from the
// projects' own test fixtures and recorded runs; English glosses are marked as translations.

// ---------- ReviewLens: starstarrr/ReviewLens-AI, AiTestFixtures.java + AiFindingValidatorTest.java ----------
export const review = {
  testUrl: 'https://github.com/starstarrr/ReviewLens-AI/blob/main/src/test/java/com/reviewlens/service/ai/AiFindingValidatorTest.java',
  ruleUrl: 'https://github.com/starstarrr/ReviewLens-AI/blob/main/src/main/java/com/reviewlens/service/ai/AiFindingValidator.java',
  chunk: { filePath: 'src/user.js', startLine: 1, endLine: 3, sourceCode: 'function load(user) {\n  return user.profile.name;\n}' },
  base: {
    source: 'AI', category: 'BUG', severity: 'HIGH', confidence: 0.95, filePath: 'src/user.js', startLine: 2, endLine: 2,
    title: 'Missing profile causes a crash',
    explanation: 'When profile is absent, the direct property access throws before returning a response.',
    evidence: 'return user.profile.name;',
    suggestion: 'Handle an absent profile explicitly before reading name.',
  },
  // One field changed per card, as in the parameterized test.
  variants: [
    { field: '', value: null },
    { field: 'evidence', value: 'function load(user) {' },
    { field: 'evidence', value: 'return account.name;' },
    { field: 'filePath', value: '../src/user.js' },
    { field: 'endLine', value: 99 },
    { field: 'confidence', value: 0.79 },
    { field: 'severity', value: 'INFO' },
    { field: 'evidence', value: '}' },
  ] as { field: string; value: string | number | null }[],
};

// ---------- Cassandra: starstarrr/cassandra-log-viewer, TROUBLESHOOTING.md §1–2 and runs/02–04 ----------
// The recorded run of 2026-11-10 (UTC). `t` is seconds after the step's command; lines are verbatim.
export type LogLine = { t: number; node?: 1 | 2 | 3; level: 'CMD' | 'OUT' | 'DEBUG' | 'INFO' | 'WARN' | 'ERROR'; text: string };
export type Step = {
  id: string; label: string; at: string; clock: number; // clock: seconds since 19:25:00
  lines: LogLine[]; effects: { t: number; do: string }[]; note: string; src: string;
};
const RUNS = 'https://github.com/starstarrr/cassandra-log-viewer/blob/main/runs/';
export const cassandra = {
  docUrl: 'https://github.com/starstarrr/cassandra-log-viewer/blob/main/TROUBLESHOOTING.md',
  nodes: [
    { n: 1, name: 'node1', ip: '172.20.0.3', role: 'coordinator' },
    { n: 2, name: 'node2', ip: '172.20.0.4' },
    { n: 3, name: 'node3', ip: '172.20.0.5' },
  ],
  steps: [
    {
      id: 'kill3', label: 'Knock node3 over', at: '19:25:19', clock: 19, src: `${RUNS}02-node-down.txt`,
      lines: [
        { t: 0, level: 'CMD', text: '[2026-11-10T19:25:19Z] docker kill cass3' },
        { t: 19.638, node: 2, level: 'DEBUG', text: 'DEBUG [GossipStage:1] 2026-11-10T19:25:38,638 Gossiper.java:616 - Convicting /172.20.0.5:7000 with status NORMAL - alive true' },
        { t: 19.639, node: 2, level: 'INFO', text: 'INFO  [GossipStage:1] 2026-11-10T19:25:38,639 Gossiper.java:1508 - InetAddress /172.20.0.5:7000 is now DOWN' },
        { t: 19.889, node: 1, level: 'DEBUG', text: 'DEBUG [GossipStage:1] 2026-11-10T19:25:38,889 Gossiper.java:616 - Convicting /172.20.0.5:7000 with status NORMAL - alive true' },
        { t: 19.89, node: 1, level: 'INFO', text: 'INFO  [GossipStage:1] 2026-11-10T19:25:38,890 Gossiper.java:1508 - InetAddress /172.20.0.5:7000 is now DOWN' },
      ],
      effects: [{ t: 0, do: 'down:3' }, { t: 19.639, do: 'sees:2:3' }, { t: 19.89, do: 'sees:1:3' }],
      note: 'SIGKILL, so no goodbye on gossip. node2 marked node3 DOWN after 19.6 s and node1 after 19.9 s: about 19.5 s for the failure detector to convict a node that died without warning.',
    },
    {
      id: 'quorum1', label: 'Read at QUORUM', at: '19:25:40', clock: 40, src: `${RUNS}02-node-down.txt`,
      lines: [
        { t: 0, level: 'CMD', text: '[2026-11-10T19:25:40Z] SELECT at CONSISTENCY QUORUM via cass1 (needs 2 of 3 replicas)' },
        { t: 0.112, level: 'OUT', text: 'Request complete | 2026-11-10 19:25:40.860252 | 172.20.0.3 | 112252' },
      ],
      effects: [{ t: 0, do: 'read:ok' }],
      note: 'Two of three replicas are enough. node1 read locally and from node2 only: 112 ms in total.',
    },
    {
      id: 'writes', label: 'Write 300 rows at ONE', at: '19:25:48', clock: 48, src: `${RUNS}03-quorum-fail.txt`,
      lines: [
        { t: 0, level: 'CMD', text: '[2026-11-10T19:25:48Z] 300 writes to lab.events at CONSISTENCY ONE via cass1' },
        { t: 1, level: 'CMD', text: '[2026-11-10T19:25:49Z] done' },
        { t: 1.2, level: 'OUT', text: '-rw-r--r-- 1 cassandra cassandra 22734 Nov 10 19:25 cc7efc43-fc43-4de2-8c83-76684585afc3-1794338754762-2.hints' },
        { t: 1.4, level: 'CMD', text: '$ nodetool listpendinghints (cass1)' },
        { t: 1.5, level: 'OUT', text: 'This node does not have any pending hints' },
      ],
      effects: [{ t: 1.2, do: 'hints:22734' }],
      note: 'node1 kept the writes node3 missed as hints: a 22,734-byte file named after node3’s host ID. nodetool said there were no pending hints at the same moment. I didn’t find out why; the file on disk is the evidence I trust.',
    },
    {
      id: 'kill2', label: 'Knock node2 over too', at: '19:26:02', clock: 62, src: `${RUNS}03-quorum-fail.txt`,
      lines: [
        { t: 0, level: 'CMD', text: '[2026-11-10T19:26:02Z] docker kill cass2' },
        { t: 19.011, node: 1, level: 'DEBUG', text: 'DEBUG [GossipStage:1] 2026-11-10T19:26:21,011 Gossiper.java:616 - Convicting /172.20.0.4:7000 with status NORMAL - alive true' },
        { t: 19.012, node: 1, level: 'INFO', text: 'INFO  [GossipStage:1] 2026-11-10T19:26:21,012 Gossiper.java:1508 - InetAddress /172.20.0.4:7000 is now DOWN' },
      ],
      effects: [{ t: 0, do: 'down:2' }, { t: 19.012, do: 'sees:1:2' }],
      note: 'The second kill took about 19 s to notice too. Only node1 is left to see it.',
    },
    {
      id: 'quorum2', label: 'Read at QUORUM again', at: '19:26:21', clock: 81, src: `${RUNS}03-quorum-fail.txt`,
      lines: [
        { t: 0, level: 'CMD', text: '[2026-11-10T19:26:21Z] SELECT at CONSISTENCY QUORUM via cass1 (needs 2 of 3 replicas)' },
        { t: 0.2, level: 'OUT', text: `<stdin>:1:NoHostAvailable: ('Unable to complete the operation against any hosts', {<Host: 127.0.0.1:9042 dc1>: Unavailable('Error from server: code=1000 [Unavailable exception] message="Cannot achieve consistency level QUORUM" info={\\'consistency\\': \\'QUORUM\\', \\'required_replicas\\': 2, \\'alive_replicas\\': 1}')})` },
        { t: 1.39, node: 1, level: 'INFO', text: 'INFO  [Native-Transport-Requests-1] 2026-11-10T19:26:22,390 NoSpamLogger.java:104 - UnavailableException "Cannot achieve consistency level QUORUM" while executing SELECT * FROM lab.events WHERE id = 1 LIMIT 100 ALLOW FILTERING' },
      ],
      effects: [{ t: 0.2, do: 'read:fail' }],
      note: 'The read fails, and the server logs it at INFO through a rate-limited logger, only on the coordinator. A “WARN and above” filter hides it: try the filter on the tape.',
    },
    {
      id: 'start', label: 'Start both again', at: '19:26:42', clock: 102, src: `${RUNS}04-recovery.txt`,
      lines: [
        { t: 0, level: 'CMD', text: '[2026-11-10T19:26:42Z] docker start cass2' },
        { t: 0, level: 'CMD', text: '[2026-11-10T19:26:42Z] docker start cass3' },
        { t: 9.177, node: 1, level: 'INFO', text: 'INFO  [GossipStage:1] 2026-11-10T19:26:51,177 Gossiper.java:1492 - InetAddress /172.20.0.5:7000 is now UP' },
        { t: 9.49, node: 1, level: 'INFO', text: 'INFO  [GossipStage:1] 2026-11-10T19:26:51,490 Gossiper.java:1492 - InetAddress /172.20.0.4:7000 is now UP' },
        { t: 23.456, node: 1, level: 'INFO', text: 'INFO  [HintsDispatcher:1] 2026-11-10T19:27:05,456 HintsStore.java:232 - Deleted hint file 2a470abc-3646-4a4c-95da-2dc1ee0b25a1-1794338784772-2.hints' },
        { t: 23.534, node: 1, level: 'INFO', text: 'INFO  [HintsDispatcher:2] 2026-11-10T19:27:05,534 HintsDispatchExecutor.java:300 - Finished hinted handoff of file cc7efc43-fc43-4de2-8c83-76684585afc3-1794338754762-2.hints to endpoint /172.20.0.5:7000: cc7efc43-fc43-4de2-8c83-76684585afc3' },
        { t: 51.78, level: 'OUT', text: 'Request complete | 2026-11-10 19:27:33.780286 | 172.20.0.5 | 104286' },
      ],
      effects: [{ t: 0, do: 'boot:2' }, { t: 0, do: 'boot:3' }, { t: 9.177, do: 'up:3' }, { t: 9.49, do: 'up:2' }, { t: 23.534, do: 'handoff' }, { t: 51.78, do: 'count:300' }],
      note: 'Both were UP 9 s after start and node1 handed the hints over 23 s after start. Then a traced count at ONE run on node3 returned 300, with every read step on node3 itself: it had the rows it missed.',
    },
  ] as Step[],
};
