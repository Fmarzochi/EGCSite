// The numbers a Hall of Fame card is ranked by. The GitHub stats API counts
// the commits an account still owns: a contributor who moved to a new account,
// deleted the old one or landed through a co-authored squash loses commits
// there while the work stays on main. The highlight recorded when each pull
// request merged is the floor, so a card never drops below the work it did.

export interface RankInput {
  apiCommits: number;
  apiAdditions: number;
  recordedCommits?: number;
  recordedAdditions?: number;
}

export interface RankMetrics {
  commits: number;
  additions: number;
}

function nonNegative(value: number | undefined): number {
  return Number.isFinite(value) && (value as number) > 0 ? (value as number) : 0;
}

export function rankMetrics(input: RankInput): RankMetrics {
  return {
    commits: Math.max(nonNegative(input.apiCommits), nonNegative(input.recordedCommits)),
    additions: Math.max(nonNegative(input.apiAdditions), nonNegative(input.recordedAdditions)),
  };
}

export function compareByRank(a: RankMetrics, b: RankMetrics): number {
  return b.commits - a.commits || b.additions - a.additions;
}

export interface WeeklyStat {
  w: number;
  a: number;
  d: number;
  c: number;
}

export interface AuthorStat {
  author: { login: string };
  total: number;
  weeks: WeeklyStat[];
}

// A commit whose e-mail belongs to a second account of a contributor shows up
// in the stats under that account, as a stray card with one commit while the
// card of the person loses it. The alias map folds those entries into the
// account the person contributes with; the weeks are kept, so the monthly
// champion sees the same commits.
export function foldAliases<T extends AuthorStat>(stats: T[], aliases: Record<string, string>): T[] {
  const byLogin = new Map<string, T>();
  const order: string[] = [];
  for (const entry of stats) {
    const login = aliases[entry.author.login] ?? entry.author.login;
    const existing = byLogin.get(login);
    if (!existing) {
      byLogin.set(login, { ...entry, author: { ...entry.author, login }, weeks: [...entry.weeks] });
      order.push(login);
      continue;
    }
    byLogin.set(login, {
      ...existing,
      total: existing.total + entry.total,
      weeks: [...existing.weeks, ...entry.weeks],
    });
  }
  return order.map(login => byLogin.get(login) as T);
}
