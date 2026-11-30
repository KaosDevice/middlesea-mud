// Token report for this project's Claude Code chats (transcripts, .jsonl).
// Usage: node scripts/token-report.js            the newest chat
//        node scripts/token-report.js --recent 3 the newest three chats
//        node scripts/token-report.js <file.jsonl> [more...] [--json out.json] [--turns]
// A resumed chat copies its history into a new file; a file whose calls are
// nearly all inside another one given is skipped, so nothing counts twice.
// Prices (Opus 5.5, $ per million): input 4, cache read 0.20, 1h cache write 8,
// 5m cache write 5, output 20. Costs are API-price equivalents, used here as a
// common yardstick; plan usage limits track the same token mix.
'use strict';
const fs = require('fs');
const path = require('path');

const PRICE = { input: 4, read: 0.2, write1h: 8, write5m: 5, output: 20 }; // $/M
const M = 1e6;

function est(s) { return Math.max(1, Math.round((s || '').length / 4)); }
function pngTokens(b64) {
  try {
    const buf = Buffer.from(b64.slice(0, 64), 'base64');
    if (buf.slice(1, 4).toString() === 'PNG') {
      const w = buf.readUInt32BE(16), h = buf.readUInt32BE(20);
      return Math.min(Math.round(w * h / 750), 6000);
    }
  } catch (e) {}
  return 1500;
}

function kindOfTool(name, input) {
  input = input || {};
  if (/Claude_Browser|claude-in-chrome/.test(name)) {
    const acts = name.endsWith('browser_batch') ? (input.actions || []) : [{ name, input }];
    const shot = acts.some(a => /screenshot|zoom/.test((a.input && a.input.action) || ''));
    return shot ? 'browser screenshots' : 'browser (text, clicks, preview)';
  }
  if (name === 'Read') return 'file reads';
  if (name === 'Grep' || name === 'Glob') return 'searches';
  if (name === 'Edit' || name === 'Write') return 'edits and writes';
  if (name === 'AskUserQuestion') return 'question boxes';
  if (/c47cb96f/.test(name)) return 'Drive backups';
  if (name === 'Bash' || name === 'PowerShell') {
    const c = input.command || '';
    if (/backup-(prep|verify)|iron-torvah-(files|history)/.test(c)) return 'Drive backups';
    if (/check-all|npm(\.cmd)? (run )?test|node --test|check-areas|sim[\\/]/.test(c)) return 'tests and checks';
    if (/git (commit|add|status|diff|log|show)/.test(c)) return 'git and commits';
    return 'other shell commands';
  }
  if (/update_plan|mark_chapter|ToolSearch|^Skill$/.test(name)) return 'bookkeeping (plan, tools)';
  if (name === 'Agent') return 'subagents';
  return 'other: ' + name.replace(/^mcp__[^_]+__/, '');
}

function analyse(file) {
  const lines = fs.readFileSync(file, 'utf8').split('\n').filter(Boolean);
  const calls = [];            // API calls in order
  const byId = new Map();
  const toolUses = new Map();  // tool_use id -> {kind, name, input, callIdx}
  let turn = 0, segment = 0;
  const turns = [{ idx: 0, text: '(start)', calls: [] }];
  const hasOrigin = lines.some(l => l.includes('"origin":{"kind":"human"'));
  let pending = [];            // pieces added since last call: {kind, est, file}

  for (const line of lines) {
    let r; try { r = JSON.parse(line); } catch (e) { continue; }
    if (r.isSidechain) continue;
    if (r.type === 'system' && r.subtype === 'compact_boundary') { segment++; continue; }
    if (r.type === 'assistant' && r.message && r.message.usage) {
      const id = r.message.id;
      let c = byId.get(id);
      if (!c) {
        const last = calls[calls.length - 1];
        if (last) pending.push({ kind: 'Claude\'s thinking', est: Math.max(1, last.output - last.visEst) });
        const u = r.message.usage;
        const cw = u.cache_creation || {};
        c = { id, turn, segment, model: r.message.model,
          input: u.input_tokens || 0, read: u.cache_read_input_tokens || 0,
          write: u.cache_creation_input_tokens || 0,
          write1h: cw.ephemeral_1h_input_tokens, write5m: cw.ephemeral_5m_input_tokens,
          output: u.output_tokens || 0, tools: [], visEst: 0, before: pending, ts: r.timestamp };
        if (c.write1h === undefined) { c.write1h = c.write; c.write5m = 0; }
        pending = [];
        byId.set(id, c); calls.push(c); turns[turns.length - 1].calls.push(c);
      }
      for (const b of r.message.content || []) {
        if (b.type === 'tool_use') {
          const k = kindOfTool(b.name, b.input);
          c.tools.push(k);
          toolUses.set(b.id, { kind: k, name: b.name, input: b.input });
          const e = est(JSON.stringify(b.input)); c.visEst += e;
          pending.push({ kind: k, est: e });
        } else if (b.type === 'text') {
          const e = est(b.text); c.visEst += e;
          pending.push({ kind: 'Claude\'s visible text (replies, notes)', est: e });
        }
      }
      continue;
    }
    if (r.type === 'user' && r.message) {
      const content = r.message.content;
      if (r.isCompactSummary) {
        pending.push({ kind: 'compaction summary', est: est(typeof content === 'string' ? content : JSON.stringify(content)) });
        continue;
      }
      if (typeof content === 'string' || (Array.isArray(content) && !content.some(b => b.type === 'tool_result'))) {
        const text = typeof content === 'string' ? content : content.filter(b => b.type === 'text').map(b => b.text).join('\n');
        const human = hasOrigin ? (r.origin && r.origin.kind === 'human') : (!r.isMeta && !/^<(command|local-command|system)/.test(text));
        pending.push({ kind: human ? 'your messages' : 'system reminders and attachments', est: est(text) });
        if (human) { turn++; turns.push({ idx: turn, text: text.slice(0, 70).replace(/\s+/g, ' '), calls: [] }); }
        continue;
      }
      for (const b of content) {
        if (b.type === 'tool_result') {
          const tu = toolUses.get(b.tool_use_id) || { kind: 'other tools', input: {} };
          let e = 0, img = false;
          const parts = Array.isArray(b.content) ? b.content : [{ type: 'text', text: String(b.content || '') }];
          for (const p of parts) {
            if (p.type === 'image') { img = true; e += pngTokens((p.source && p.source.data) || ''); }
            else e += est(p.text || JSON.stringify(p));
          }
          let kind = tu.kind;
          if (img && /browser/.test(kind)) kind = 'browser screenshots';
          pending.push({ kind, est: e, file: tu.name === 'Read' ? tu.input.file_path : null, result: true });
        } else if (b.type === 'text') {
          pending.push({ kind: 'system reminders and attachments', est: est(b.text) });
        }
      }
      continue;
    }
    if (r.type === 'attachment') {
      pending.push({ kind: 'system reminders and attachments', est: est(JSON.stringify(r.attachment || '')) });
    }
  }

  // Measure what each call added, and how many later calls re-read it.
  const kinds = {};      // kind -> {added, writeCost, rereadTok, rereadCost, outTok, outCost, items}
  const files = {};      // path -> {reads, tokens, rereadTok}
  const K = k => (kinds[k] = kinds[k] || { added: 0, addCost: 0, rereadTok: 0, outTok: 0, items: 0 });
  // later-calls count per segment
  const segCount = {};
  calls.forEach(c => { segCount[c.segment] = (segCount[c.segment] || 0) + 1; });
  const seenInSeg = {};
  let prevCtx = null, prevSeg = -1, rebuildTok = 0, rebuildCost = 0, rebuilds = 0;
  for (const c of calls) {
    c.ctx = c.input + c.read + c.write;
    seenInSeg[c.segment] = (seenInSeg[c.segment] || 0) + 1;
    const later = segCount[c.segment] - seenInSeg[c.segment]; // calls after this one in segment
    let delta;
    if (c.segment !== prevSeg || prevCtx === null) {
      delta = c.ctx;
      const label = c.segment === 0 ? 'setup (system prompt, tools, instructions)' : 'compaction summary + setup';
      // Price the setup at what this call actually paid for its input: much of
      // it is usually read from a cache left by earlier sessions, not written.
      const k = K(label); k.added += delta; k.rereadTok += delta * later; k.items++;
      k.addCost += (c.input * PRICE.input + c.read * PRICE.read + c.write1h * PRICE.write1h + c.write5m * PRICE.write5m) / M;
      c.before = [];
    } else {
      delta = Math.max(0, c.ctx - prevCtx);
      const tot = c.before.reduce((s, p) => s + p.est, 0) || 1;
      for (const p of c.before) {
        const share = delta * p.est / tot;
        const k = K(p.kind);
        k.added += share; k.addCost += share * PRICE.write1h / M; k.rereadTok += share * later; if (p.result) k.items++;
        if (p.file) {
          const f = files[p.file] = files[p.file] || { reads: 0, tokens: 0, rereadTok: 0 };
          f.reads++; f.tokens += share; f.rereadTok += share * later;
        }
      }
      // Cache written beyond what was new = a rebuild after the cache expired.
      const extra = c.write - delta;
      if (extra > 5000) { rebuilds++; rebuildTok += extra; }
    }
    c.delta = delta;
    // Output: split over the kinds of tools this call asked for.
    const outKinds = c.tools.length ? c.tools : ['replies to you (plain chat)'];
    for (const k of outKinds) { const o = K(k); o.outTok += c.output / outKinds.length; }
    prevCtx = c.ctx; prevSeg = c.segment;
  }

  const cost = c => (c.input * PRICE.input + c.read * PRICE.read + c.write1h * PRICE.write1h + c.write5m * PRICE.write5m + c.output * PRICE.output) / M;
  const tot = { calls: calls.length, input: 0, read: 0, write: 0, output: 0, cost: 0 };
  for (const c of calls) { tot.input += c.input; tot.read += c.read; tot.write += c.write; tot.output += c.output; c.cost = cost(c); tot.cost += c.cost; }
  const peak = Math.max(0, ...calls.map(c => c.ctx));
  for (const k of Object.values(kinds)) {
    k.writeCost = k.addCost;
    k.rereadCost = k.rereadTok * PRICE.read / M;
    k.outCost = k.outTok * PRICE.output / M;
    k.total = k.writeCost + k.rereadCost + k.outCost;
  }
  rebuildCost = rebuildTok * PRICE.write1h / M;
  const turnRows = turns.filter(t => t.calls.length).map(t => {
    const s = { idx: t.idx, text: t.text, calls: t.calls.length, read: 0, write: 0, output: 0, input: 0, cost: 0, resendCost: 0 };
    for (const c of t.calls) { s.read += c.read; s.write += c.write; s.output += c.output; s.input += c.input; s.cost += c.cost; s.resendCost += c.read * PRICE.read / M; }
    s.newCost = s.cost - s.resendCost;
    s.startCtx = t.calls[0].ctx;
    return s;
  });
  // What if a fresh session were started at the next message of yours once
  // the conversation passed `cap` tokens? Replays the measured growth of each
  // call; each restart re-pays the setup and the first turn's reading.
  const t1 = turnRows.find(x => x.idx === 1);
  const setup = calls.length ? calls[0].ctx : 0;
  const t2 = turns.find(x => x.idx === 2 && x.calls.length);
  const restartCtx = t2 ? t2.calls[0].ctx : setup;
  const restartCost = (t1 ? t1.cost : 0);
  function simulate(cap) {
    let ctx = setup, total = 0, restarts = 0, prevSeg = 0, lastTurn = -1;
    for (const c of calls) {
      if (c.turn !== lastTurn && c.turn > 1 && ctx > cap) { ctx = restartCtx; total += restartCost; restarts++; }
      lastTurn = c.turn;
      const d = (c.segment !== prevSeg) ? 0 : (c === calls[0] ? 0 : c.delta);
      prevSeg = c.segment;
      ctx += d;
      total += (ctx - d) * PRICE.read / M + d * PRICE.write1h / M + c.output * PRICE.output / M;
    }
    return { cap, total, restarts };
  }
  const sims = [100e3, 150e3, 200e3, 300e3, 400e3].map(simulate);
  const simBase = simulate(Infinity);
  return { file: path.basename(file), tot, peak, setup, restartCtx, restartCost, sims, simBase, compactions: Math.max(...calls.map(c => c.segment), 0),
    turns: turnRows, kinds, files, rebuilds, rebuildTok, rebuildCost,
    start: calls[0] && calls[0].ts, end: calls.length && calls[calls.length - 1].ts };
}

// ---------- printing ----------
const fmt = n => n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? Math.round(n / 1e3) + 'k' : String(Math.round(n));
const usd = n => '$' + n.toFixed(2);
const pad = (s, n) => String(s).padEnd(n);
const lpad = (s, n) => String(s).padStart(n);

function print(a, showTurns) {
  const t = a.tot;
  console.log(`\n=== ${a.file}  (${(a.start || '').slice(0, 16)} to ${(a.end || '').slice(0, 16)})`);
  console.log(`API calls ${t.calls}, your turns ${a.turns.filter(x => x.idx > 0).length}, compactions ${a.compactions}, peak context ${fmt(a.peak)}`);
  console.log(`Tokens: re-read from cache ${fmt(t.read)}, written to cache ${fmt(t.write)}, uncached input ${fmt(t.input)}, output ${fmt(t.output)}`);
  const resend = t.read * PRICE.read / M;
  console.log(`Cost (API-price equivalent) ${usd(t.cost)}: re-sending the conversation ${usd(resend)} (${Math.round(100 * resend / t.cost)}%), new work ${usd(t.cost - resend)}`);
  console.log(`Cache rebuilds after pauses: ${a.rebuilds}, ${fmt(a.rebuildTok)} tokens, ${usd(a.rebuildCost)}`);
  console.log('\nBy kind of work (added = tokens put into the conversation; carried = re-read on later calls):');
  console.log(pad('kind', 44) + lpad('items', 6) + lpad('added', 8) + lpad('carried', 9) + lpad('output', 8) + lpad('cost', 9) + lpad('share', 7));
  const rows = Object.entries(a.kinds).sort((x, y) => y[1].total - x[1].total);
  const sum = rows.reduce((s, [, k]) => s + k.total, 0) + a.rebuildCost;
  for (const [name, k] of rows) {
    console.log(pad(name.slice(0, 43), 44) + lpad(k.items || '', 6) + lpad(fmt(k.added), 8) + lpad(fmt(k.rereadTok), 9) + lpad(fmt(k.outTok), 8) + lpad(usd(k.total), 9) + lpad(Math.round(100 * k.total / sum) + '%', 7));
  }
  console.log(pad('cache rebuilds after pauses', 44) + lpad(a.rebuilds, 6) + lpad(fmt(a.rebuildTok), 8) + lpad('', 9) + lpad('', 8) + lpad(usd(a.rebuildCost), 9) + lpad(Math.round(100 * a.rebuildCost / sum) + '%', 7));
  console.log(`(attributed total ${usd(sum)} vs measured ${usd(t.cost)})`);
  console.log('\nFiles read (top 12 by carried cost):');
  const fr = Object.entries(a.files).sort((x, y) => y[1].rereadTok - x[1].rereadTok).slice(0, 12);
  for (const [f, v] of fr) console.log(lpad(v.reads + 'x', 4) + lpad(fmt(v.tokens), 7) + ' tok ' + lpad(usd(v.tokens * PRICE.write1h / M + v.rereadTok * PRICE.read / M), 7) + '  ' + f.replace(/.*MiddleSea MUD[\\/]/, ''));
  console.log(`\nSetup at first call ${fmt(a.setup)}; context after first turn ${fmt(a.restartCtx)}; first turn cost ${usd(a.restartCost)}`);
  console.log(`Restart simulation (no compaction, replayed growth ${usd(a.simBase.total)}):`);
  for (const s of a.sims) {
    const pct = Math.round(100 * (1 - s.total / a.simBase.total));
    const change = pct > 0 ? `${pct}% less` : pct < 0 ? `${-pct}% more` : 'no change';
    console.log(`  new session past ${fmt(s.cap)}: ${s.restarts} restarts, ${usd(s.total)} (${change})`);
  }
  console.log('\nMost expensive turns:');
  for (const r of [...a.turns].sort((x, y) => y.cost - x.cost).slice(0, showTurns ? 999 : 8))
    console.log(lpad('#' + r.idx, 4) + lpad(r.calls, 4) + ' calls' + lpad(usd(r.cost), 8) + '  re-send ' + lpad(Math.round(100 * r.resendCost / r.cost) + '%', 4) + '  starts at ' + lpad(fmt(r.startCtx), 5) + '  ' + r.text);
}

const args = process.argv.slice(2);
const jsonOut = args.includes('--json') ? args[args.indexOf('--json') + 1] : null;
const showTurns = args.includes('--turns');
const recent = args.includes('--recent') ? Number(args[args.indexOf('--recent') + 1]) || 1 : 0;
let files = args.filter((x, i) => !x.startsWith('--') && !['--json', '--recent'].includes(args[i - 1]));

function callIds(f) {
  const ids = new Set();
  for (const line of fs.readFileSync(f, 'utf8').split('\n')) {
    const m = line.includes('"type":"assistant"') && line.match(/"id":"(msg_[^"]+)"/);
    if (m) ids.add(m[1]);
  }
  return ids;
}

if (!files.length) {
  // This project's transcripts live under ~/.claude/projects/<folder name with - for : \ / and spaces>.
  const dir = path.join(require('os').homedir(), '.claude', 'projects', process.cwd().replace(/[:\\/ ._]/g, '-'));
  if (!fs.existsSync(dir)) { console.error('No transcripts folder found: ' + dir); process.exit(1); }
  const byTime = fs.readdirSync(dir).filter(f => f.endsWith('.jsonl'))
    .map(f => path.join(dir, f)).sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs);
  files = byTime.slice(0, Math.max(recent, 1) * 4); // extra, as copies are dropped below
}
// Drop copies: a file whose calls are 90% or more inside a bigger given file.
{
  const ids = files.map(callIds);
  const keep = files.filter((f, i) => ids[i].size > 0 && !ids.some((other, j) => {
    if (j === i || other.size < ids[i].size) return false;
    if (other.size === ids[i].size && j > i) return false;
    let n = 0; for (const id of ids[i]) if (other.has(id)) n++;
    if (n >= 0.9 * ids[i].size) { console.log(`(skipping ${path.basename(f)}: a copy of ${path.basename(files[j])})`); return true; }
    return false;
  }));
  files = recent || !args.some(a => a.endsWith('.jsonl')) ? keep.slice(0, Math.max(recent, 1)) : keep;
}
const all = files.map(analyse);
all.forEach(a => print(a, showTurns));
if (all.length > 1) {
  console.log('\n=== Sessions summary');
  for (const a of all) console.log(pad(a.file.slice(0, 8), 10) + lpad(a.turns.length, 4) + ' turns' + lpad(a.tot.calls, 6) + ' calls' + lpad(usd(a.tot.cost), 9) + '  per turn ' + usd(a.tot.cost / Math.max(1, a.turns.length)) + '  peak ' + fmt(a.peak) + '  compactions ' + a.compactions);
}
if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify(all, null, 1));
