// Port of ReviewLens' AI finding check: starstarrr/ReviewLens-AI,
// src/main/java/com/reviewlens/service/ai/AiFindingValidator.java (validateFinding) and
// service/ai/context/SourceRedactor.java (redact, MASK).
// Ported: every per-finding check in the same order, including the exact key set, the redaction check
// on each string field and the grounding rule. The original returns null and counts `discarded`;
// this port also says which check failed. Not ported: parsing the whole model response (64,000-char
// limit, strict JSON, at most 20 findings) and the merge with static findings (FindingDeduplicator).

export const MIN_CONFIDENCE = 0.8;
export const MASK = '[REDACTED]';
const FIELDS = ['source', 'category', 'severity', 'confidence', 'filePath', 'startLine', 'endLine', 'title', 'explanation', 'evidence', 'suggestion'];
const CATEGORIES = ['BUG', 'SECURITY', 'PERFORMANCE', 'RELIABILITY', 'MAINTAINABILITY'];
const SEVERITIES = ['INFO', 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

export type Chunk = { filePath: string; startLine: number; endLine: number; sourceCode: string };
export type Rule = 'fields' | 'source' | 'category' | 'severity' | 'info' | 'confidence' | 'lines' | 'text' | 'evidence' | 'grounding';
export type Verdict = { ok: true } | { ok: false; rule: Rule; field?: string };

const ASSIGNMENT = /((?:[\w.-]*(?:password|passwd|secret|token|api[_-]?key|access[_-]?key|private[_-]?key)[\w.-]*)["']?\s*[:=]\s*)(["'])([^\r\n]*?)\2/gim;
const AWS_ID = /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/g;
const PRIVATE_KEY = /-----BEGIN [^-]*PRIVATE KEY-----[\s\S]*?-----END [^-]*PRIVATE KEY-----/g;
export function redact(text: string) {
  let masked = text.replace(PRIVATE_KEY, (m) => MASK + '\n'.repeat((m.match(/\n/g) || []).length));
  masked = masked.replace(ASSIGNMENT, `$1$2${MASK}$2`);
  return masked.replace(AWS_ID, MASK);
}

class Bad extends Error {
  rule: Rule;
  field?: string;
  constructor(rule: Rule, field?: string) { super(rule); this.rule = rule; this.field = field; }
}
function text(node: Record<string, unknown>, name: string, max: number) {
  const value = node[name];
  if (typeof value !== 'string') throw new Bad('text', name);
  if (!value.trim() || value.length > max || redact(value) !== value) throw new Bad('text', name);
  return value;
}
// Java: isIntegralNumber() && canConvertToInt(). JSON 2.0 parses as a double, so the page passes
// the raw JSON token; "2.0", "2" (a string) and 999999999999 all become -1.
function line(raw: unknown, token?: string) {
  if (typeof raw !== 'number' || !Number.isInteger(raw) || (token && /[.eE]/.test(token))) return -1;
  return raw >= -2147483648 && raw <= 2147483647 ? raw : -1;
}
const isLetterOrDigit = (ch: string) => /[\p{L}\p{Nd}]/u.test(ch);

/** validateFinding. `tokens` are the raw JSON text of startLine and endLine, when known. */
export function validateFinding(node: Record<string, unknown>, chunks: Chunk[], tokens: { startLine?: string; endLine?: string } = {}): Verdict {
  try {
    const keys = Object.keys(node);
    if (keys.length !== FIELDS.length || !FIELDS.every((f) => keys.includes(f))) return { ok: false, rule: 'fields' };
    if (text(node, 'source', 10) !== 'AI') return { ok: false, rule: 'source' };
    if (!CATEGORIES.includes(text(node, 'category', 30))) return { ok: false, rule: 'category' };
    const severity = text(node, 'severity', 20);
    if (!SEVERITIES.includes(severity)) return { ok: false, rule: 'severity' };
    if (severity === 'INFO') return { ok: false, rule: 'info' };
    const confidence = node.confidence;
    if (typeof confidence !== 'number' || !Number.isFinite(confidence) || confidence < MIN_CONFIDENCE || confidence > 1) return { ok: false, rule: 'confidence' };
    const start = line(node.startLine, tokens.startLine);
    const end = line(node.endLine, tokens.endLine);
    if (start < 1 || end < start) return { ok: false, rule: 'lines' };
    const file = text(node, 'filePath', 1000);
    text(node, 'title', 250);
    text(node, 'explanation', 1000);
    const evidence = text(node, 'evidence', 2000);
    text(node, 'suggestion', 2000);
    if (evidence.includes(MASK) || [...evidence].filter(isLetterOrDigit).length < 6) return { ok: false, rule: 'evidence' };
    const grounded = chunks.some((chunk) => {
      if (chunk.filePath !== file || start < chunk.startLine || end > chunk.endLine) return false;
      const lines = chunk.sourceCode.split(/\r\n|\r|\n/);
      return lines.slice(start - chunk.startLine, end - chunk.startLine + 1).join('\n').includes(evidence);
    });
    return grounded ? { ok: true } : { ok: false, rule: 'grounding' };
  } catch (e) {
    if (e instanceof Bad) return { ok: false, rule: e.rule, field: e.field };
    return { ok: false, rule: 'fields' };
  }
}
