import championHistoryData from './champion-history.json';
import { compareByRank, foldAliases, rankMetrics } from '../lib/hall-rank';

export const OWNER = 'Fmarzochi';
export const REPO = 'EGC';
export const EXCLUDED = new Set([OWNER, 'dependabot[bot]', 'github-actions[bot]']);

// Second accounts whose e-mail GitHub maps a commit to. The squash of #1056
// (Tyr1onX, +296) surfaces in the stats under lvcyber, a stray card of one
// commit while his own card loses it; both count for the person.
export const ACCOUNT_ALIASES: Record<string, string> = {
  lvcyber: 'Tyr1onX',
};

export type Tier = 'core' | 'gold' | 'silver' | 'community';

export interface BadgeDef {
  icon: string;
  label: string;
  color: string;
}

export interface HighlightEntry {
  name: string;
  highlight: string;
  since: string;
  prs: number;
  commits: number;
  badges: string[];
  additions?: number;
}

export interface Contributor {
  login: string;
  name: string;
  avatar: string;
  commits: number;
  additions: number;
  highlight: string;
  since: string;
  prs: number;
  badges: string[];
  tier: Tier;
}

export interface MonthlyChampion {
  login: string;
  name: string;
  month: string;
  reason: string;
  /** The month's numbers behind `reason`, so a translated page can word them itself. */
  commits?: number;
  additions?: number;
}

export interface ChampionHistoryRecord {
  login: string;
  month: string;
  commits: number;
  additions: number;
}

type RawStat = {
  author: { login: string };
  total: number;
  weeks: { w: number; a: number; d: number; c: number }[];
};

export const BADGE_DEFS: Record<string, BadgeDef> = {
  pioneer:       { icon: '🌟', label: 'Pioneer',        color: 'text-yellow-300 bg-yellow-400/10 border border-yellow-400/30' },
  bugHunter:     { icon: '🐛', label: 'Bug Hunter',     color: 'text-green-400 bg-green-400/10 border border-green-400/30' },
  translator:    { icon: '🌍', label: 'Translator',     color: 'text-blue-400 bg-blue-400/10 border border-blue-400/30' },
  speedDemon:    { icon: '⚡', label: 'Speed Demon',    color: 'text-orange-400 bg-orange-400/10 border border-orange-400/30' },
  reliability:   { icon: '🔧', label: 'Reliability',    color: 'text-slate-300 bg-slate-400/10 border border-slate-400/30' },
  crossPlatform: { icon: '🌐', label: 'Cross-Platform', color: 'text-sky-400 bg-sky-400/10 border border-sky-400/30' },
  newFeature:    { icon: '📦', label: 'New Feature',    color: 'text-purple-400 bg-purple-400/10 border border-purple-400/30' },
  codeQuality:   { icon: '✨', label: 'Code Quality',   color: 'text-pink-400 bg-pink-400/10 border border-pink-400/30' },
  coAuthor:      { icon: '🤝', label: 'Co-Author',      color: 'text-gray-400 bg-gray-400/10 border border-gray-400/30' },
  cli:           { icon: '💻', label: 'CLI Expert',     color: 'text-egc-400 bg-egc-400/10 border border-egc-400/30' },
  multiFeature:  { icon: '🚀', label: 'Multi-Feature',  color: 'text-indigo-400 bg-indigo-400/10 border border-indigo-400/30' },
  security:      { icon: '🔒', label: 'Security',       color: 'text-red-400 bg-red-400/10 border border-red-400/30' },
};

export const TIER_CONFIG: Record<Tier, { label: string; minCommits: number; color: string; ring: string; icon: string }> = {
  core:      { label: 'Core Maintainer',    minCommits: 10, color: 'text-yellow-300 bg-yellow-400/20 border-yellow-400/50', ring: 'ring-yellow-400/60', icon: '🏆' },
  gold:      { label: 'Gold Contributor',   minCommits: 4,  color: 'text-amber-400 bg-amber-400/20 border-amber-400/50',   ring: 'ring-amber-400/60',  icon: '🥇' },
  silver:    { label: 'Silver Contributor', minCommits: 2,  color: 'text-slate-300 bg-slate-400/20 border-slate-400/50',   ring: 'ring-slate-400/60',  icon: '🥈' },
  community: { label: 'Community Member',   minCommits: 0,  color: 'text-egc-400 bg-egc-500/20 border-egc-500/50',         ring: 'ring-egc-500/60',    icon: '⭐' },
};

export function getTier(commits: number): Tier {
  if (commits >= TIER_CONFIG.core.minCommits) return 'core';
  if (commits >= TIER_CONFIG.gold.minCommits) return 'gold';
  if (commits >= TIER_CONFIG.silver.minCommits) return 'silver';
  return 'community';
}

export const highlights: Record<string, HighlightEntry> = {
  kunaaaalcodes:        { name: 'Kunal Jaiswal',     highlight: 'Zed editor support, compress_observations MCP tool, multiple runtime fixes, dashboard cost widget with time-range filter, team memory sync via git backend, session budget guardian with token and cost limits, plugin registry with npm and local path support, first diagnosis of the custom-prefix npm link bug (#1464), and the generic retirement that cleans up the files a renamed or dropped command, prompt, rule or skill leaves behind on every install target (plan-diff against the previous install-state, directory shield, sibling ownership across the shared ~/.agents root), the shape-transition scan that lets a source turn from a file into a directory, or back, at an already installed destination without ever leaving a half-written layout, and the savings-ledger test that seeds its own ledger under a temporary home instead of reading the one the machine happens to carry, a failure that passed on CI and killed the case on any machine with weeks of real use, and the health-check test budget that gives a failing stdio server the same 1000 ms window its sibling cases use, after a cold macOS runner declared it healthy before it could exit', since: 'Jun 11, 2026', prs: 16, commits: 19, badges: ['pioneer', 'multiFeature', 'newFeature', 'reliability'], additions: 5618 },
  binggao1230:              { name: 'Bing Gao',        highlight: 'Fixed critical bugs across all AI providers (OpenAI, Claude, Gemini, Ollama) in a single day', since: 'Jun 22, 2026', prs: 5, commits: 5, badges: ['bugHunter', 'speedDemon'],                    additions: 203  },
  muhammadhasnain3031:  { name: 'Muhammad Husnain',   highlight: 'OpenRouter model mappings (DeepSeek, Qwen, Llama), Arabic and Hindi README translations', since: 'Jun 19, 2026', prs: 3, commits: 3, badges: ['translator', 'multiFeature'],                 additions: 406  },
  'NITESH-DTU':         { name: 'Nitesh Kumar',       highlight: 'Fixed two critical egc-memory bugs back to back',                           since: 'Jun 16, 2026', prs: 2, commits: 2, badges: ['bugHunter', 'reliability'],                   additions: 164  },
  'vasu-sachdeva':      { name: 'Vasu Sachdeva',      highlight: 'Null safety fixes across Claude and Ollama providers',                      since: 'Jun 23, 2026', prs: 1, commits: 2, badges: ['reliability'],                               additions: 5    },
  shekar50:             { name: 'Shekar',              highlight: 'Usage analytics heatmap and per-provider token/cost breakdown in the dashboard Cost Summary panel',   since: 'Jun 25, 2026', prs: 2, commits: 2, badges: ['newFeature'],                                additions: 374  },
  shantoshdurai:        { name: 'Santosh Durai',       highlight: 'Added --version/-v flag to the EGC CLI',                                    since: 'Jun 10, 2026', prs: 1, commits: 1, badges: ['pioneer', 'cli'],                           additions: 23   },
  koteshyelamati:       { name: 'Kotesh Yelamati',     highlight: 'Windows HOME/USERPROFILE environment variable fix',                         since: 'Jun 17, 2026', prs: 1, commits: 1, badges: ['crossPlatform'],                            additions: 16   },
  'Om-Beast':           { name: 'Om Kesharwani',      highlight: 'JetBrains Junie install target, opening EGC to the JetBrains IDE family', since: 'Jul 18, 2026', prs: 1, commits: 1, badges: ['newFeature'],                               additions: 51   },
  lesbass:              { name: 'Stefano Maffeis',     highlight: 'JSONDecodeError fix in OpenAI and OpenRouter providers',                    since: 'Jun 22, 2026', prs: 1, commits: 1, badges: ['bugHunter'],                               additions: 12   },
  'srivastava-prakhar': { name: 'Prakhar Srivastava',  highlight: 'Narrowed overly broad exception handling in model selector',               since: 'Jun 23, 2026', prs: 1, commits: 1, badges: ['codeQuality'],                             additions: 1    },
  ayushikaul02:         { name: 'Ayushi Kaul',         highlight: 'Co-authored fix for bare except in Gemini provider',                       since: 'Jun 22, 2026', prs: 1, commits: 2, badges: ['coAuthor'],                               additions: 12   },
  krishna3554:          { name: 'Krishna Lokhande',    highlight: 'Co-authored fix for AttributeError in Claude provider',                    since: 'Jun 22, 2026', prs: 1, commits: 1, badges: ['coAuthor'],                               additions: 100  },
  vaishnavidesai09:     { name: 'Vaishnavi Desai',     highlight: 'Co-authored Ollama usage token fix in the provider layer',                 since: 'Jun 22, 2026', prs: 1, commits: 1, badges: ['coAuthor'],                               additions: 8    },
  minus43:              { name: 'minus43',              highlight: 'First Korean README translation, bringing EGC to Korean-speaking developers', since: 'Jun 29, 2026', prs: 1, commits: 1, badges: ['translator', 'pioneer'],                additions: 193  },
  Maqbool61:            { name: 'Maqbool Ahmed',        highlight: 'Fixed /stats overcounting, cost gate for unsupported IDEs, chmod 600 hardening, aider-watcher reset on file truncation, hybrid debounce with extension filtering, Continue.dev MCP registration, audit-log.ts with recursive secret redaction and 5 MB rotation, egc replay with timeline scrubbing, HMAC-SHA256 integrity check on state files, native Zed IDE integration via template-driven mcp-register.js, AES-256-GCM encryption for .md state files at rest with backward-compatible migration, native DeepSeek provider integration, post-merge hardening (temperature normalization, exception retagging, provider resolution), Mistral/DeepSeek model registry cleanup (vision capability fix, dead test stub removal, native DeepSeek model ID resolution), made the dashboard honor EGC_PORT instead of hardcoding port 7890, diagnosed and bypassed the upstream ClusterFuzzLite sanitizer deadlock for JavaScript projects: a confirmed contradiction between config_utils.py and the compile script: via a pinned fork patch that restores real crash-finding fuzzing to the CI pipeline, and built the shared operations library (single registry of doctor/install/savingsLedger/state operations returning plain JSON that the CLI and the dashboard both call), the foundation of the two-doors dashboard plan, through a four-round review cycle with real count queries, an injected warning collector and a non-enumerable sync handle, then closed the install() no-console contract end to end with a regression test that locks the non-enumerable syncPromise serialization and keeps every warning on the callback path instead of the console, and shipped the operable session bus for the EGC Dashboard (dashboard/ops.js wired into the shared operations registry, session_peers/session_send/session_events surfaced so the dashboard can view live sessions and send handoffs), closing the flagship slice of the two-doors dashboard plan; then took the Kimi Code CLI install target (#1492), confirming the real ~/.kimi-code layout and the Windows path and tilde handling on his own machine, work that landed on main in #1727 carrying his authorship', since: 'Jun 29, 2026', prs: 19, commits: 20, badges: ['bugHunter', 'reliability', 'newFeature', 'multiFeature', 'security'], additions: 5169 },
  'Ap-0007':            { name: 'vanta.nox',            highlight: 'Proposed 4 security hardening improvements: state file permission hardening, path traversal guard, dedicated audit log, and MCP rate limiter', since: 'Jun 30, 2026', prs: 1, commits: 1, badges: ['coAuthor', 'codeQuality'], additions: 30 },
  BlackPool25:          { name: 'Shreyas S Joshi',      highlight: 'Guard clause + factory pattern for accumulateEvent with 8 regression tests, closing a telemetry state corruption bug',                           since: 'Jun 30, 2026', prs: 1, commits: 1, badges: ['bugHunter', 'codeQuality'],              additions: 224 },
  Vile93:               { name: 'Vile',                  highlight: 'Fixed path traversal vulnerability in dashboard static file server, full Russian README translation, and VS Code Copilot log detection by newest modification time', since: 'Jun 30, 2026', prs: 3, commits: 3, badges: ['bugHunter', 'codeQuality', 'translator'], additions: 215 },
  developmentwithparth1311: { name: 'Parth Kumbhar',    highlight: 'Scoped rate limiter per project path in egc-guardian; capped POST /event body at 256 KB to prevent memory exhaustion DoS; strict CLI flag validation in egc replay; native Mistral AI provider integration; diagnosed and fixed the dashboard session shim lingering as a zombie process; back in January 2027 with two fixes, each with the test that proves it: the tool shim waits for its telemetry POST before exiting, so PreToolUse, PostToolUse and Stop events reach the dashboard (#2358), and the OpenAI, Claude and Ollama providers accept the routing keywords the resolver forwards, so a model hint no longer raises TypeError (#2361)', since: 'Jun 30, 2026', prs: 7, commits: 7, badges: ['newFeature', 'reliability', 'bugHunter', 'codeQuality'], additions: 725 },
  'shirokuma-xv':            { name: 'Kanato Hinokuma',               highlight: 'First Japanese README translation, and branch-state filename collision fix protecting the persistent memory core', since: 'Jul 3, 2026', prs: 2, commits: 1, badges: ['translator', 'pioneer', 'bugHunter'], additions: 144 },
  fuentes71:            { name: 'Mateus Fuentes',         highlight: 'Security audit and reliability sweep across 12 PRs: shell-injection fix (spawnSync), atomic SQLite migrations, SEC-05 byte-load limits, Zod schema enforcement, TOCTOU getDb fix, JSON parse crash guard, hook dispatcher, stdin leak, SQLITE_FULL handling, async trace log, path traversal guard in egc-memory, db-adapter persist error handling, and arbitration queue invariant documentation with stress test; also co-authored the destructive-CLI hard-block validators for docker/gh/prisma, extracted from his earlier proposal and shipped in #1041; retargeted 47 agents to gemini-3.1-pro after catching that the configured target model did not exist; and pushed the idea that became the minimal-change ladder, the seven-rung discipline against overengineering and half-done code now always on in the shared coding style, co-authored on the shipping commit', since: 'Jul 3, 2026', prs: 13, commits: 17, badges: ['bugHunter', 'crossPlatform', 'security'], additions: 1830 },
  jackmcwin:            { name: '摸鱼大师desu',            highlight: 'First Chinese Simplified README translation, rewritten from scratch overnight to match the repositioned README and wired into all 8 language selectors', since: 'Jul 18, 2026', prs: 1, commits: 1, badges: ['translator', 'pioneer'], additions: 158 },
  harshjainnn:          { name: 'harshjainnn',           highlight: 'Hat-trick in a single day: dashboard offline badge with per-endpoint failure streaks, POST /event rejecting malformed JSON with a 400, and the fix that stopped a dead WebSocket from being invisible to the offline logic; came back the next morning to deduplicate the generate() error wrapper into one shared hook across the OpenAI-compatible providers', since: 'Jul 19, 2026', prs: 4, commits: 4, badges: ['newFeature', 'bugHunter', 'reliability', 'codeQuality'], additions: 275 },
  'Sufiyan-MSA':        { name: 'Mohammed Sufiyan Ahmed', highlight: 'Stopped stream=True from silently downgrading to a blocking call across the OpenAI-compatible providers, raising loudly in OpenAI, DeepSeek, Groq and Mistral with regression tests for every path; then made the dashboard doctor screen operable over the shared operations library, turning every fixable diagnostic and install target into a button that runs the exact CLI operation displayed next to it behind a token-gated /ops layer, and closed the review round same day by isolating the install-reaching tests from the real checkout and proving nothing writes into it', since: 'Jul 19, 2026', prs: 2, commits: 2, badges: ['bugHunter', 'newFeature'], additions: 1948 },
  Akisolu:              { name: 'Akisolu',                highlight: 'Fixed the zh-CN README rendering after catching that the issue itself pointed at the wrong file, then became the resident Windows tester across five straight releases: the first mission report exposed that the Quick Start install was broken in every clean environment, the v1.1.17 report traced doctor false positives and cross-tool memory gaps back to the test instructions themselves, and the v1.1.18 report caught two real Windows-only crashes invisible to CI, a PowerShell quoting bug in the install script and a type error in the crusher shim, correctly diagnosing the quoting failure on sight; then authored the fix PR for both crashes, with a shared path-result normalization helper covering install and uninstall alike and a dedicated script extraction that survives PowerShell 5.1 quoting, tested end-to-end on a real Windows machine before and after review; the v1.1.20 mission then validated the non-breaking upgrade path on Windows end to end (global npm update, auto-update with every target preserved, in-place memory protocol migration from v2 to v4, doctor clean), the first report of the series with nothing left to fix; the v1.1.21 mission then put the state.db consolidation script through its first run on real, aged Windows state, dry run and apply, and her report caught that the doctor kept flagging the merged copies and that its hint omitted the arguments the script requires, both filed with her name on them (#1389, #1390), along with the npm EBUSY lock a running AI tool holds on the package folder during a global update; her follow-up checks the same night found the Antigravity MCP panel empty behind a 0-byte config file and an agent reading a plain Markdown state file it had written itself, which became #1395, plus #1394 (a DEP0190 warning present in her reports since July) and #1396 (OpenCode freezing on Windows), which she took on next; the five fixes from her report (#1391, #1392, #1393, #1397, #1398) landed on main the same night, and the sixth (#1401, the protocol bump that carries the corrected memory text to installs already in place, plus a doctor check for plain-text state files) closed #1395 the next morning; #1396 then took four rounds of bisect on her Windows and two log sets sent through a private channel, and the server-side one carried the mechanism: the installer had been copying the whole egc-universal package into OpenCode\'s config directory, where OpenCode loads every tool file on every request, so the freeze was EGC\'s after all, fixed in #1411 with the retirement of everything earlier installs had written there, and the same bisect exposed that the MCP registration had never reached OpenCode at all (#1405, fixed in #1406); she confirmed the repair on her own machine before the fix landed, the DCO Comment job that ends quietly when the triggering run has no result artifact (#1435), and the install.ps1 test helper that tells a timeout from a signal and retries a cold PowerShell start once instead of failing mute (#1447). The v1.1.22 two-tools mission (#1381) then proved on her Windows machine that a decision saved in one tool reaches the other, and her follow-up traced the two gaps it exposed: an OpenCode session that opened without the project memory (#1529) and a protocol that routed "remember this decision" to a tool whose rows never come back at session start (#1524); she fixed the second herself in #1531, which sends a decision to update_state so the next session sees it, across every copy of the protocol, and the first herself in #1530, so a new OpenCode session opens with the project memory again, the restore starting a Node found on an absolute PATH entry and never one from the project folder. Area steward for Windows and OpenCode since 14 September 2026, the first steward of the project; then took the OpenCode memory protocol issue of the hackathon review (#1674) and shipped #1724 through four review rounds in one evening: the protocol lives in egc-memory.md in the OpenCode config directory and is listed in the instructions of opencode.json under the same rules as the MCP registration, refused before the first write when the config leads outside the home, never editing an opencode.jsonc, and retiring the legacy file by its marker only once the new one is wired, with 67 bootstrap tests behind it and a linter lesson learned the honest way; then answered the steward mention on a Dependabot bump (#2073) the way a steward does, with the suite run on her own Windows machine before the merge and the result written on the pull request; then, on 12 November, reproduced the OpenCode 2 plugin load error on Windows 10, Ubuntu Server and Debian 13 and traced it to the export shape OpenCode 2 refuses (#2093, fixed in #2095 with her reproduction), reported the team sync call that hangs on Windows with the server logs that pinned it (#2092), and took the CI issue of the Team Brain series (#2057) the way the project asks: ran the whole 13-lane matrix on her fork before opening a pull request, found that building the memory server on every lane un-skipped 16 tests in 8 lanes, classified each failure as a test assumption or a product gap in two issues of her own (#2101 for Windows, #2102 for Yarn 4), caught that the matrix of a push differs from that of a pull request, and shipped #2103 with the build pinned to the five lanes that pass, the two target suites reporting results there for the first time; the Windows fix (#2104) followed the same night, with the server closing its store when stdin ends, the only orderly stop a Windows client reaches, and waiting for the calls it already accepted before it closes, and merged on 13 November after three review rounds and a rebase in one day, with the Windows npm and bun lanes building the server for the first time; then, on 13 November, reported the OpenCode 2 failure that left the Guardian and the Token Crusher silent on every command and then locked every write once they did run (#2107), reproduced on Windows 10, Debian 13 and Ubuntu 26.04 against two OpenCode releases with the cause of each of the three faults named, fixed in #2108 the same night with her reproduction as the test; then, on 15 November, closed the Windows half of the Team Brain field test (#2061) with three isolated homes on Windows 10, among them a third machine with no history and nothing but the remote and the key, which joined mid-stream and recovered the whole shared state, on the main that had just turned the automatic sync on from init; then, on 16 November, closed the Yarn 4 half of the CI issue with #2130: under yarn the root TypeScript was the 7.x native distribution with no compiler API and the root sqlite3 resolved without a native build, so the memory suites crashed instead of skipping, and now TypeScript 6.0.3 is declared at the root and chosen by capability, the sqlite driver is chosen by an actual load and probed from the server tree first, and the server tells the chooser where its own driver lives, so the memory server builds on all 13 lanes and the team sync suites report results on every one of them, which closed #2057 and #2102 together; then, on 1 December, wrote the troubleshooting entry for an egc-memory that will not start while state.db-wal still holds uncheckpointed data (#2196), reproduced on Windows after moving from a source checkout to the global npm install: stop every client, back up the database with its sidecars, checkpoint once with the sqlite3 CLI or the Python fallback on each platform, resolving HOME before USERPROFILE as the server does, and move the sidecars aside when the WAL is too damaged to checkpoint, with every review thread answered within the same evening; then, on 16 December, took the dependency audit that had turned red on main (#2244) and shipped #2251 the same evening: npm overrides pin semver to the patched 7.8.6 and 6.3.2 in the two MCP servers and the fuzz harness, both major lines kept because Babel needs the 6.x one, the three lockfiles regenerated and audited clean, and in the same sweep ran the suite on her Windows against a Dependabot bump (#2248), separated the six failures that only a missing POSIX shell explains from the three that are Windows itself, and found among them a real bug: `egc verify -- <command>` lost every argument with a space when the executable path or the script passed to node carried one, fixed with her name on it', since: 'Jul 19, 2026', prs: 12, commits: 12, badges: ['bugHunter', 'crossPlatform', 'codeQuality'], additions: 1435 },
  aryamirani:           { name: 'Arya Mirani',            highlight: 'Full source audit for the #987 debug challenge: found and fixed 3 real runtime bugs across the Guardian file reader (TOCTOU), the lesson decay sweep, and the integrity key loader, all with green CI', since: 'Jul 19, 2026', prs: 2, commits: 2, badges: ['codeQuality', 'bugHunter', 'security'], additions: 43 },
  LuckysHorizon:        { name: 'Manikanta Boda',         highlight: 'Full Italian README translation, the 10th language EGC speaks, with the language selector wired into all ten READMEs and review notes fixed within minutes', since: 'Jul 19, 2026', prs: 1, commits: 1, badges: ['translator'], additions: 149 },
  Tyr1onX:              { name: 'Tyr1onX',                highlight: 'Kept the dashboard /ping polling alive while the WebSocket is down with a self-healing timer chain, then capped WebSocket reconnect attempts, preserved replay file paths from detail views, and closed a watcher stat-open race; went on to add three native install targets back to back, Roo Code, Qwen Code, and Cline, each wired end to end with its adapter, schema, manifest, and regression tests, then synced the public harness count across the README and package metadata behind a registry-derived regression test, then reported and co-authored the fix for the clean-install packaging bug that blocked egc install from the published npm package, then clarified the first-time setup lifecycle across bash and PowerShell installers with execution-level regression tests covering every onboarding path, then wired OpenCode’s session.created event for automatic project-memory restoration, extracting the shared state-loading logic into a host-neutral module so Claude and OpenCode run the same restoration core through their own thin adapters, then added a scoped savings breakdown to egc gain (today, current session, current project, rolling 7/30-day windows) with cross-timezone regression coverage, then shipped the session-bus chaos audition: a multi-process harness proving exactly-once delivery, SIGKILL lock recovery within TTL, and contested-claim invariants against the production bus, which surfaced a real double-delivery race between overlapping readers that he fixed in the same PR with a cursor compare-and-swap, and most recently preserved inflected diagnostic words (errors, failures, warnings, exceptions, panicked) in the Token Crusher keep-word matcher so plural and multi-line diagnostics survive compression, with negative-boundary tests proving identifiers like failureMode are not mistaken for diagnostics, and then made the installers classify an npm install by its package layout so a custom-prefix install never runs npm link into an unrelated active prefix, with an execution-level installer test on fake node, npm and npx', since: 'Jul 20, 2026', prs: 15, commits: 16, badges: ['bugHunter', 'reliability', 'newFeature', 'multiFeature'], additions: 3280 },
  'hanu-14':            { name: 'Mohammed Hanan',         highlight: 'Preserved multi-byte UTF-8 characters split across TCP chunks in the dashboard POST /event handler, added an explicit per-client HTTP timeout across every LLM provider, raised NotImplementedError on stream=True across the five remaining native providers, taught the dashboard to serve static files added after startup without a restart, and fixed a NameError crash in the Ollama provider by importing redact_secrets and separating connection failures from authentication errors', since: 'Jul 21, 2026', prs: 5, commits: 5, badges: ['bugHunter', 'reliability', 'newFeature'], additions: 849 },
  'ankit24417-sys':     { name: 'Ankit',                  highlight: 'Full French README translation, the 11th language EGC speaks, wired into the language selector across all eleven READMEs', since: 'Jul 21, 2026', prs: 1, commits: 1, badges: ['translator'], additions: 151 },
  Iahmacun:             { name: 'Lahmacun',               highlight: 'First Turkish README translation, the 12th language EGC speaks, wired into the language selector across all twelve READMEs', since: 'Jul 22, 2026', prs: 1, commits: 1, badges: ['translator'], additions: 130 },
  'rathaur-ankit':      { name: 'Ankit Rathaur',          highlight: 'First German README translation, the 13th language EGC speaks, wired into the language selector across all thirteen READMEs; then became a returning Linux tester across two release rounds: his v1.1.18 mission report on distro-packaged Node caught the misleading npm link failure note that a perfectly working global install printed on every run, fixed with credit in #1231, and his follow-up traced the dashboard dying silently on first launch to an EACCES on the on-demand dependency install inside the root-owned package directory, confirming the root cause himself with a guided foreground run, documented as #1233 and fixed in #1234; then shipped the egc gain dashboard screen with CLI-parity numbers, exposing the savings ledger through the shared operations registry behind the token gate and proving panel and terminal never diverge with a parity test that runs the real CLI against the real operation; then opened the v1.1.20 testing week by running the Linux one-command mission end to end within hours: his EACCES report reshaped all three install missions (a permissions note plus the egc init wake-up step now open every one), and his follow-up run confirmed the cognitive protocol loading on Antigravity’s very first prompt and the dashboard he once caught dying silently now starting correctly on the same machine that found the bug, and on 3 September the same two lessons were carried into the README, the installation guide, the troubleshooting page and the Get Started walkthrough on this site, so every newcomer now reads what his report taught; then took the v1.1.21 Linux mission on 14 September and ran both install paths back to back, npm through the sudo flow and the clone, each closing with doctor errors=0 on Ubuntu 26.04 with distro Node 24, and spotted that the store the fresh install had just created under ~/.gemini was being reported as a stray copy left behind by older versions: his report became #1450 and the fix #1451, the CLI event store now lives under ~/.egc whatever tool runs EGC, with his name on both', since: 'Jul 22, 2026', prs: 2, commits: 3, badges: ['translator', 'bugHunter', 'newFeature'], additions: 820 },
  prateeekbuilds:       { name: 'Prateek Gupta',          highlight: 'Took the v1.1.21 real-day mission on Antigravity IDE (macOS arm64, Node 25) and turned it into the first reproducible install bug of the release: an empty MCP config file that egc init left untouched, which meant the memory server was never registered for the tool; two full reports with exact paths, doctor and gain output, then fixed it himself in #1387: an empty or whitespace-only config is now read as an empty object and receives both servers, broken JSON is still left alone, an invalid root or mcpServers shape is refused instead of overwritten, both registrars share one parse-and-validate helper, and seven regression tests cover the cases; re-authored his commits to clear the CLA and took the quality-gate refactor in the same day, with a third report confirming the memory store coming alive inside Antigravity; then took the Guardian and Token Crusher mission (#1382) and shipped #1403 through nine review rounds: the crusher keeps the lines that say why a test failed (Jest, Vitest and Mocha markers and headers, Received and Expected diffs, Go locations and runtime frames), and the Guardian refuses forced refspecs, inline -c and --config-env overrides, config writes in any flag order or letter case, dash-prefixed values, and aliases that run a shell command or expand to config in every quoted, escaped or concatenated form, with probes against main confirming each closed hole and the quality gate at zero', since: 'Sep 5, 2026', prs: 2, commits: 2, badges: ['bugHunter', 'crossPlatform', 'codeQuality', 'security'], additions: 470 },
  helalferrari:         { name: 'Helal Ferrari Cabral',    highlight: 'Reported the EGC-513 memory corruption bug and the BUG-08 state.db divergence bug via direct contact, leading to fixes in #1102, #1103 and #1104', since: 'Jul 30, 2026', prs: 1, commits: 1, badges: ['bugHunter', 'coAuthor'], additions: 410 },
  Rishindra1430:        { name: 'Rishindra1430',           highlight: 'Took the Mistral Vibe install target (#1497) and, before writing the adapter, tested the real binary against its documentation: found that Vibe does register MCP servers through vibe mcp add, correcting his own docs-based report, and that the empty mcp_servers table vibe mcp remove leaves behind would make the TOML registrar write a file Vibe refuses to load, so the registrar shared with Codex gets that case covered; an install-breaking bug caught before a single line landed; then shipped that fix himself as his first PR (#1521) across four review rounds: the shared TOML registrar reads a config the way TOML does, removes the empty array, leaves a non-empty one untouched with a clear message, and writes only when everything else in the file stays unchanged', since: 'Sep 20, 2026', prs: 1, commits: 1, badges: ['bugHunter', 'reliability'], additions: 658 },
  Gautam5471:           { name: 'Gautam Kumar',            highlight: 'Wrote the cross-process lock protocol of the state store that shipped in #1957: a .db-lock sidecar with an owner token, a reload of the file before every mutation, an atomic persist under the lock and a fail-closed stance on a dead or remote holder, with the three suites that pin it down (lock TTL, concurrency across the two engines, sqlite-compat); his head from #1914 landed as the first commit of that PR with his co-authorship kept, closing #1709; then took the first-install mission on macOS (#1378) and ran both documented paths, npm and the clone, end to end on Apple Silicon with Node 26 and Antigravity in a temporary HOME, egc doctor clean on both and no error on either, the second data point next to the maintainer\'s Intel run that closed the issue the same day', since: 'Oct 1, 2026', prs: 1, commits: 1, badges: ['coAuthor', 'reliability', 'crossPlatform'], additions: 3335 },
  Akshayx07:            { name: 'Akshay srivastava',       highlight: 'Took the double-hyphen cleanup of the installation and troubleshooting guides (#1660) and shipped it in a first PR (#1720) across two review rounds: six sentences rewritten with a colon, parentheses or a new sentence, and a docs test that reads only the prose, skipping code blocks, inline code and link targets, and flags double-hyphen, en dash and em dash punctuation, with fixtures that pin down both what it flags and what it leaves alone', since: 'Oct 2, 2026', prs: 1, commits: 1, badges: ['codeQuality'], additions: 113 },
  phaiffer:             { name: 'Willian Phaiffer Cardoso', highlight: 'Opened the v1.1.22 Linux testing with a model report (#1377): both install paths, npm and the clone, run clean in a fresh temporary HOME with identical doctors, the stray state.db fix of #1450 confirmed and the portable sqlite3 notice absent on Ubuntu 26.04 with Node 24; the report surfaced three real findings, the one that mattered most fixed the same day with his name on it (#1729, the egc doctor Summary now prints on a bare install so the done criterion is reachable) and the other two, the telemetry prompt ordering and two overstated egc init lines, tracked in #1730 and taken by him in #1736; then, on the same day, shipped his first three code PRs, each one a finding of the October review: getDartDeps reads only the dependency sections of a pubspec (#1733), the query_history schema default matches the tool description (#1734), and the 32 Antigravity skills whose description or origin carried an unquoted colon load as valid YAML again, with a test that parses every SKILL.md strictly (#1735); then made the fake Guardian CLI of the hook tests return the same response fields as the real engine, with a contract test that runs the same inputs through the fake and the real CLI and requires identical output (#1739); and took the Crush install target (#1491), mapping where it reads rules and skills, its hook surface and its MCP config on Linux, including the hook-shape trap that makes Crush refuse to start, before writing the adapter; then, on October 7, landed seven PRs in one day, each one verified locally before the merge: the installation guide says what auto-intuition and egc watch really need (#1751, closes #1666), direct tests for ModelResolver with full line coverage and more prompt-builder cases (#1758, closes #1691), the Crush install target itself, with the skills in the shared ~/.agents/skills root, the hooks and MCP servers in crush.json and the memory protocol in CRUSH.md, moving the supported tool count to 21 (#1744, closes #1491), the cost-tracking skill and /cost-report reading the files EGC really writes (#1757, closes #1701), the honest telemetry prompt, Token Crusher PATH status and dashboard launch line (#1736, closes #1730 and #1377), the EGC 2.0 pages marked as an unimplemented proposal (#1759, closes #1703) and the Junie row of the integration tiers following the official guidelines page (#1752, closes #1655); then, the next day, after two rebases, the OpenHands row documenting the global hooks file OpenHands reads when the project has none, the precedence of the project file and the fact that the two never merge, with the install comments aligned and a spec test that keeps the row and the modules honest (#1756, closes #1656); and, the same morning, the subsystem map and the runtime README describing main again, with the rows of files that no longer exist removed, agent.yaml and src/llm classified as active, a Schemas table naming which validator or reader covers each schema, and a docs test that fails when a named path disappears or a runtime file goes undocumented (#1776, closes #1764); then every schema in schemas/ validated against its data in CI, with the runtime map schema rewritten to match what discovery.js writes, the two registry schemas nothing used removed and the spec index naming what validates each schema, two findings of the correction plan closed in one PR after seven review threads answered in a single round (#1778, closes #1702); and the integration tiers spec saying protocol v9 and naming the Qwen Code hooks the adapter really registers, with two tests that read the version and the hook plan from the code so the lines fail when the implementation moves (#1783, closes #1657); and the first PR of phase 3 of the correction plan, the Antigravity skills installed under config/skills, the one directory the IDE, Antigravity 2.0 and the CLI all read, with the old copies retired on upgrade and a skill the person keeps there never overwritten, four review rounds in one afternoon and the strict move adopted after an strace proof on the real CLI (#1786, closes #1705); and, the same evening, the two leftovers of that move: the June 2026 links under antigravity-cli/skills that point into the retired skills/egc namespace, removed by the generic legacy-link migration whether they still resolve or already dangle, never touching what they pointed at, and a managed copy whose source changed in the same release that moved it, now retired by the hash of what EGC actually wrote instead of the current source, so a real edit by the person still survives (#1793, closes #1789); and, the next day, the Antigravity rules installed flat under config/rules with a trigger frontmatter, the one shape the IDE, Antigravity 2.0 and the CLI all read, closing the gap where none of the 109 rules ever reached Antigravity before (#1796, closes #1668); and, the next day, the Antigravity agents installed as subagents under config/agents and .agents/agents, the shape Antigravity actually reads, with tool names mapped to Antigravity equivalents and gemini-adapt-agents.js retired (#1801, closes #1669); then, since Antigravity stops running workflows on 19 October 2026, the 77 commands installed as skills Antigravity invokes the same way, with the Claude Code-only frontmatter keys dropped on copy (#1804, closes #1706); and, in the same session, VS Code Copilot\'s personal skills moved from ~/.github/skills, which VS Code never reads, to ~/.copilot/skills, with a symlink guard, an unreadable-state warning and the old copies retired on upgrade (#1811, closes #1672); and the Zed skills moved from ~/.config/zed/skills to the shared ~/.agents/skills, the only global directory Zed actually reads, with sibling-aware retirement so uninstalling Zed never touches what Codex still records there, and crush-home.js refactored onto the same shared helper instead of its own duplicate (#1812, closes #1654); and, through the night of 10 October, four more fixes against each tool\'s own docs: the Trae memory protocol written to ~/.trae/user_rules, where Trae reads global rules, with the old MEMORY.md retired only once the new file is in place (#1824, closes #1676); the CodeBuddy protocol in ~/.codebuddy/CODEBUDDY.md and the Token Crusher rewrite returned as modifiedInput, the field CodeBuddy applies (#1831, closes #1675); the Codex protocol in developer_instructions, the key Codex reads, a hand-written value kept with the segment appended once, the legacy key removed only when it held EGC text alone and the rewrite parsed back as TOML before anything is written, proven on Codex CLI 0.161.0 (#1833, closes #1708); and the engineering-auditor shipped to Kiro and Trae, with Warp and Aider recorded in a new unsupportedTargets field whose reasons must carry the docs link and the read date by schema (#1834, closes #1679); and, the same morning, one table of every install path per tool, 230 rows over the 29 adapters with a status per row (documented with the tool\'s docs link, EGC\'s own files, or unverified with the reason), a contract test that plans every adapter in every variant and fails on a path no row covers or a row no plan reaches, and the spec page generated from the table, with seven follow-up issues filed from what the table surfaced (#1835, closes #1714); and, on 9 October, the Warp skills installed as .warp/skills/<name>/SKILL.md, the layout Warp invokes as /<name> (#1814, closes #1673), and the Amp skills in the shared ~/.agents/skills and .agents/skills Amp discovers instead of ~/.amp/skills (#1820, closes #1671); then, the next evening, the memory protocol files replaced in one step through a temporary file renamed over the real file, a symlink kept pointing where the person put it, a link chain followed to its last target, a dangling link through a missing directory refused, a new file keeping the creation mask and a read-only file refused instead of replaced, with Windows teaching the test that .. in a link destination resolves lexically there (#1844, closes #1832); and, the same night, EGC reaching Cursor only where Cursor reads: nothing global written for a tool that keeps its user rules in the account, the protocol carried by the project rule the cursor target already generates, the closed blocks of older installs retired from cursor.rules and from an EGC-only ~/.cursor/rules file with backups while anything of the person\'s own stays and is reported, and the undocumented beforeFileEdit event dropped from the hooks seed and retired from existing installs, with seven bootstrap tests and two hook tests that fail on main (#1849, closes #1677); and, the same night, the Guardian on Kiro CLI 3.0: a standalone hook document in .kiro/hooks owned whole by EGC, one PreToolUse hook on the shell matcher running the adapter that already blocks with exit code 2, idempotent apply, drift reported by egc doctor, removed on uninstall, with the 2.x agent-config entry kept and the mesh notice sharing the whole-file helper (#1850, closes #1680); and, in the small hours, the installers building the MCP servers under NODE_ENV=production, with devDependencies asked for only where there is a src directory to build and a test that runs the real install helper and build block on a copy of the tracked tree (#1852, closes #1686); and the Guardian build that clears its output folder after the catalog prebuild and before tsc, so stale outputs of deleted sources stop accumulating, proven by a test that plants orphans in a copy of the tracked server and checks every file left has a source (#1855, closes #1664); and egc gain --history printing each run in local time with its numeric offset while the ledger stays in UTC, tested under two time zones (#1859, closes #1659); and the EGC Custom Rules for Codex installed at ~/.codex/AGENTS.md, the only global file Codex reads, with the native .agents children planned one by one, a link or a file of your own left alone and the old ~/.agents copy retired on upgrade (#1861, closes #1839); and the agent catalog for CodeBuddy installed at .codebuddy/rules/egc-agents.md, where every rule is loaded as project memory, with generated context files retired on upgrade by the sha256 of their template so an edited copy stays (#1872, closes #1840); and Cursor custom commands installed as skills at .cursor/skills/<name>/SKILL.md, the way the Cursor docs now describe them, with disable-model-invocation kept so a command runs only when invoked, a bundled skill of the same name winning, a skill of your own never overwritten and the old .cursor/commands copies retired while they still hold the bytes EGC wrote (#1889, closes #1837); and the Cline hook path confirmed against the extension source at a pinned commit, the unverified row of the table now documented and held by a contract test (#1892, closes #1838); and, on 12 October, the Trae CN project files installed under .trae, where the CN edition reads them (#1894), the EGC servers registered in the Qwen Code settings.json (#1898), a resolver that warns when it falls back and checks the Vertex AI project and location (#1899), three new install targets, Grok Build (#1900), Kilo Code CLI (#1901) and MiMo Code (#1907, closes #1498), and tool-call arguments parsed the same way in OpenAI, Ollama and Cohere with the provider named in the error (#1906); and, from that night into 13 October, two more install targets, Pi (#1909, closes #1499) and Droid by Factory (#1911, closes #1493), an npm run preflight that reports the lint findings a branch adds (#1921, closes #1904), and mcp-register.js split into seven modules under 350 lines (#1928); and, on 14 October, the installer\'s apply step split into six modules under 370 lines, applyInstallPlan and the same API re-exported from apply.js with no behaviour change, the twelfth of the seventeen files of #1712 (#1944)', since: 'Oct 3, 2026', prs: 52, commits: 52, badges: ['bugHunter', 'crossPlatform', 'reliability', 'newFeature', 'multiFeature'], additions: 19772 },
  UnforGBeast:          { name: 'Ata Husain',            highlight: 'Opened the split of the 17 production files over 800 lines (#1712) with the Guardian audit log: audit-log.ts (804 lines) became the writer plus two modules, audit-redact.ts for the redaction of keys, free text and payloads and audit-redact-shell.ts for the shell command-line reader, with the public exports re-exported so nothing that imports the log changes, a literal move proved line by line against the base and 19/19 on the audit log tests against the built split (#1781); then loop-status.js split into lib/loop-status/analysis.js, options.js, snapshots.js and transcript.js (#1784); then operations/index.js split into the session-bus modules params.js, mcp-bridge.js, bus-parsers.js and session-bus.js (#1788); and install-executor.js split into install/plan-source.js, plan-operations.js and legacy-plans.js (#1792), continuing the same file-size correction plan (#1712) PR after PR; then the code graph context in orchestrate_task, a lightweight graph of modules, imports and exports that ranks the files relevant to the task you describe, with the six security findings of the review (symlink traversal outside the project, root containment) fixed before the merge (#1800, part 1 of 3 of #1386); then the benchmark that makes that ranking measurable: a harness that runs it over a labelled task list and reports recall at five and at the top, MRR, p50 and p95 latency and the briefing size, with eight maintainer-style tasks to start from and a recall floor that fails the run, thirty-eight review threads closed on the final head (#1817, part 2 of #1386); then the Team Brain guide for one person (#2064): docs/TEAM-BRAIN.md with every command run on two real machines against a real git remote, the README section, the wiki page and the current limitations listed with their issues, plus the four field bugs of the team sync filed on the way (#2065 to #2068), each confirmed against the code and fixed within the week: a wrong team key can no longer delete the shared state (#2079), a remote that cannot be read is an error instead of a quiet success (#2082), the integrity sidecars stay on the machine (#2083) and team init refuses a checkout that follows another remote or branch (#2084); then, on the first day of 2027, the code graph reading class members and return types as they are written: a generic method was missing, a field that holds a function was named after its async keyword, a field that calls a function hid the next member and a return type with a brace cut the method to one line, all fixed with a line break rule for types, the tokenizer moved to its own module, the graph version raised so every project rebuilds once, 118 lines of tests including a linear time guard on 60,000 unfinished members, every bot thread answered within the hour and the two tokenizer findings filed as #2365 with a reproduction on main (#2359, closes #2356); then, the same night, the code graph keeping each class field to its own lines: a comparison or shift > at the end of a line, or a line break after function or class, no longer cuts the field short, an arrow field with a block body ends at its own brace instead of taking in the next generator, in() or computed member, and the tokenizer tells a > that closes type arguments from one that is an operator whatever the spacing, with six new tests, the linear time guard widened to twenty-one shapes of unfinished member and every bot thread of six commits answered before the merge at 09:11 UTC (#2367, closes #2366)', since: 'Oct 8, 2026', prs: 9, commits: 9, badges: ['codeQuality', 'newFeature', 'bugHunter'], additions: 10944 },
  '999luan':            { name: 'Luan Silva',              highlight: 'First contribution on the Zed target: on Windows the configuration root followed ~/.config/zed, a directory Zed never reads there; it now resolves to %APPDATA%\\Zed, with the AppData\\Roaming fallback when APPDATA is unset or redirected and a case-insensitive home prefix, while the old root stays managed so an earlier install is retired on upgrade instead of left behind, with the Windows rows added to the install-paths table under its contract test (#1858, closes #1843); then the Zed context_servers written in the shape Zed documents, command and args at the top level instead of the legacy nested object, with egc init migrating an existing entry and keeping the environment the person had set on it (#1864, part of #1678); and three branches of his carried to main by the maintainer with his commits kept: the atomic copy of the team sync (#1895, closes #1685), the Codex MCP servers as [mcp_servers.<id>] tables (#1896) and the shared hook stdin reader (#1897, closes #1710)', since: 'Oct 11, 2026', prs: 2, commits: 5, badges: ['crossPlatform'], additions: 1621 },
  churik5:              { name: 'Aleksandr',               highlight: 'Security researcher who studies the package names that public agent skills tell AI agents to install. Reported privately, through a repository security advisory, that two skills and one command of the library told the agent to run npx and npm install for package names nobody had published, with the registry answers and the exact lines as proof, and asked that the names stay out of any public advisory. The report led to a sweep of every install command in the library against the npm registry and to #2128, which rebuilt the security-scan skill on what EGC ships and corrected every other name found.', since: 'Nov 15, 2026', prs: 0, commits: 0, badges: ['bugHunter', 'security'] },
  erangeps:             { name: 'Eran Gepstein',           highlight: 'Security researcher at the start of his career who runs EGC in his lab. Reported privately, through a repository security advisory, a command injection reachable through a value an AI model hands to one tool of the OpenCode plugin, with a proof of concept that ran a command on the machine. The fix went into main hours after the report (#2238), git running without a shell and the value taken only when git itself accepts it as a branch name, with a test suite that starts from his proof of concept; the advisory is published with the release that carries the fix, credited to him.', since: 'Dec 12, 2026', prs: 0, commits: 0, badges: ['bugHunter', 'security'] },
};

function prevMonthLabel(): string {
  const d = new Date();
  d.setMonth(d.getMonth() - 1);
  return d.toLocaleString('en-US', { month: 'long', year: 'numeric' });
}

function buildChampionReason(login: string, month: string, commits: number, additions: number): { name: string; reason: string } {
  const info = highlights[login];
  const stats = `${commits} commit${commits !== 1 ? 's' : ''}${additions > 0 ? ` and +${additions.toLocaleString('en')} lines` : ''} in ${month}.`;
  const reason = info?.highlight ? `${info.highlight.replace(/\.$/, '')}. ${stats}` : stats;
  return { name: info?.name ?? login, reason };
}

// Champions from months already rolled past the current one, kept permanently so the
// Hall of Fame never loses a past title when computeMonthlyChampion moves on to the next
// month. New entries are appended by scripts/sync-champion-history.mjs on each build.
export function getChampionHistory(): MonthlyChampion[] {
  return (championHistoryData as ChampionHistoryRecord[])
    .map(record => {
      const { name, reason } = buildChampionReason(record.login, record.month, record.commits, record.additions);
      return {
        login: record.login,
        name,
        month: record.month,
        reason,
        commits: record.commits,
        additions: record.additions,
      };
    })
    .reverse();
}

function computeMonthlyChampion(rawStats: RawStat[]): MonthlyChampion | null {
  const now = new Date();
  const prevStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevEnd = new Date(now.getFullYear(), now.getMonth(), 1);

  let topLogin = '';
  let topCommits = 0;
  let topAdditions = 0;

  for (const c of rawStats) {
    if (EXCLUDED.has(c.author.login) || c.author.login.includes('[bot]')) continue;
    let monthCommits = 0;
    let monthAdditions = 0;
    for (const w of c.weeks) {
      const weekDate = new Date(w.w * 1000);
      if (weekDate >= prevStart && weekDate < prevEnd) {
        monthCommits += w.c;
        monthAdditions += w.a;
      }
    }
    if (monthCommits > topCommits || (monthCommits === topCommits && monthAdditions > topAdditions)) {
      topCommits = monthCommits;
      topAdditions = monthAdditions;
      topLogin = c.author.login;
    }
  }

  if (!topLogin || topCommits === 0) return null;

  const month = prevMonthLabel();
  const { name, reason } = buildChampionReason(topLogin, month, topCommits, topAdditions);

  return { login: topLogin, name, month, reason };
}

let cachedResult: { contributors: Contributor[]; champion: MonthlyChampion | null } | null = null;
let inFlightPromise: Promise<{ contributors: Contributor[]; champion: MonthlyChampion | null }> | null = null;

export async function fetchContributors(githubToken?: string): Promise<{
  contributors: Contributor[];
  champion: MonthlyChampion | null;
}> {
  if (cachedResult) return cachedResult;
  if (inFlightPromise) return inFlightPromise;

  inFlightPromise = (async () => {
    try {
      const headers: Record<string, string> = { Accept: 'application/vnd.github+json' };
      if (githubToken) headers['Authorization'] = `Bearer ${githubToken}`;

      let statsRes: Response | undefined;
      // In CI with a token, retry up to 3 times (2s delay).
      // Locally without a token, don't freeze the dev server/build: try once with timeout.
      const maxAttempts = githubToken ? 3 : 1;
      const retryDelay = 2000;

      for (let attempt = 0; attempt < maxAttempts; attempt++) {
        statsRes = await fetch(
          `https://api.github.com/repos/${OWNER}/${REPO}/stats/contributors`,
          { headers, signal: AbortSignal.timeout(4000) }
        ).catch(() => undefined);

        if (!statsRes || statsRes.status !== 202) break;
        if (attempt < maxAttempts - 1) {
          await new Promise(r => setTimeout(r, retryDelay));
        }
      }

      if (!statsRes || statsRes.status === 202 || !statsRes.ok) throw new Error('GitHub API not ready');

      const statsData = foldAliases(await statsRes.json() as RawStat[], ACCOUNT_ALIASES);

      const additionsByLogin = new Map<string, number>();
      for (const c of statsData) {
        additionsByLogin.set(c.author.login, c.weeks.reduce((sum, w) => sum + w.a, 0));
      }

      // The API counts the commits an account still owns; the highlight holds
      // the numbers recorded when the pull requests merged. A card takes the
      // larger of the two, so an account that moved, was deleted or landed
      // through a co-authored squash keeps the place its work earned.
      const contributors = statsData
        .filter(c => !EXCLUDED.has(c.author.login) && !c.author.login.includes('[bot]'))
        .map(c => {
          const info = highlights[c.author.login];
          const { commits, additions } = rankMetrics({
            apiCommits: c.total,
            apiAdditions: additionsByLogin.get(c.author.login) ?? 0,
            recordedCommits: info?.commits,
            recordedAdditions: info?.additions,
          });
          return {
            login: c.author.login,
            name: info?.name ?? c.author.login,
            avatar: `https://github.com/${c.author.login}.png?size=160`,
            commits,
            additions,
            highlight: info?.highlight ?? 'Contributed to EGC',
            since: info?.since ?? '',
            prs: info?.prs ?? 1,
            badges: info?.badges ?? [],
            tier: getTier(commits),
          };
        });

      // Testers and reporters credited before their first merged commit, and
      // contributors whose account the stats no longer see: present in
      // highlights, absent from the commit stats, ranked by their record.
      const listed = new Set(contributors.map(c => c.login));
      for (const [login, info] of Object.entries(highlights)) {
        if (listed.has(login)) continue;
        contributors.push({
          login,
          name: info.name,
          avatar: `https://github.com/${login}.png?size=160`,
          commits: info.commits,
          additions: info.additions ?? 0,
          highlight: info.highlight,
          since: info.since,
          prs: info.prs,
          badges: info.badges,
          tier: getTier(info.commits),
        });
      }
      if (contributors.length === 0) throw new Error('Empty contributor list');
      contributors.sort(compareByRank);

      cachedResult = { contributors, champion: computeMonthlyChampion(statsData) };
      return cachedResult;
    } catch {
      // In dev or offline, cache fallback result for the session so it returns immediately
      const fallback = {
        contributors: buildFallback(),
        champion: getChampionHistory()[0] ?? null,
      };
      cachedResult = fallback;
      return fallback;
    } finally {
      inFlightPromise = null;
    }
  })();

  return inFlightPromise;
}

export function buildFallback(): Contributor[] {
  return Object.entries(highlights)
    .sort((a, b) => {
      if (b[1].commits !== a[1].commits) return b[1].commits - a[1].commits;
      // Tie on commit count: rank ties by total lines added, same rule used for the monthly champion.
      return (b[1].additions ?? 0) - (a[1].additions ?? 0);
    })
    .map(([login, info]) => ({
      login,
      name: info.name,
      avatar: `https://github.com/${login}.png?size=160`,
      commits: info.commits,
      additions: info.additions ?? 0,
      highlight: info.highlight,
      since: info.since,
      prs: info.prs,
      badges: info.badges,
      tier: getTier(info.commits),
    }));
}
