// Port of the scheduling rule in BeagleDocs' planner: starstarrr/PaperTrail,
// services/api/papertrail/engine_py/graph.py (analyze: earliest start, latest start, slack) and the
// "This chain can't make its deadline" message in services/api/papertrail/planner/service.py.
// Ported: the forward and backward pass over a DAG and the infeasible-chain shortfall.
// Not ported: cycle detection, overload windows, critical-path tie-breaks, ordering conflicts.

export type Task = { id: string; title: string; duration: number; due: number | null };
export type Planned = Task & { es: number; ls: number | null; slack: number | null };

export function analyze(tasks: Task[], edges: [string, string][], today: number) {
  const ins = new Map(tasks.map((t) => [t.id, [] as string[]]));
  const outs = new Map(tasks.map((t) => [t.id, [] as string[]]));
  for (const [p, d] of edges) {
    outs.get(p)!.push(d);
    ins.get(d)!.push(p);
  }
  // Topological order (Kahn). Inputs here are small and acyclic.
  const indeg = new Map(tasks.map((t) => [t.id, ins.get(t.id)!.length]));
  const ready = tasks.filter((t) => indeg.get(t.id) === 0).map((t) => t.id);
  const order: string[] = [];
  while (ready.length) {
    const v = ready.shift()!;
    order.push(v);
    for (const w of outs.get(v)!) {
      indeg.set(w, indeg.get(w)! - 1);
      if (indeg.get(w) === 0) ready.push(w);
    }
  }
  const byId = new Map(tasks.map((t) => [t.id, t]));
  const es = new Map(tasks.map((t) => [t.id, today]));
  for (const v of order) for (const p of ins.get(v)!) es.set(v, Math.max(es.get(v)!, es.get(p)! + byId.get(p)!.duration));
  const ls = new Map<string, number | null>();
  for (const v of [...order].reverse()) {
    let lf = byId.get(v)!.due;
    for (const d of outs.get(v)!) {
      const ld = ls.get(d);
      if (ld != null) lf = lf == null ? ld : Math.min(lf, ld);
    }
    ls.set(v, lf == null ? null : lf - byId.get(v)!.duration);
  }
  const planned: Planned[] = order.map((id) => {
    const t = byId.get(id)!;
    const l = ls.get(id) ?? null;
    return { ...t, es: es.get(id)!, ls: l, slack: l == null ? null : l - es.get(id)! };
  });
  const infeasible = planned.filter((p) => p.slack != null && p.slack < 0);
  const short = infeasible.length ? -Math.min(...infeasible.map((p) => p.slack!)) : 0;
  const message =
    infeasible.length > 1
      ? `This chain can’t make its deadline: ${infeasible.map((p) => `“${p.title}”`).join(' → ')}. It is ${short} day(s) short.`
      : null;
  return { planned, short, message };
}
