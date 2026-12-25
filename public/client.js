// The browser side: log in, set up and pick a character, then show game
// text and send commands. All game text is shown as plain text, never HTML.
(() => {
  const $ = (id) => document.getElementById(id);
  const make = (tag, text, cls) => {
    const el = document.createElement(tag);
    if (text !== undefined) el.textContent = text;
    if (cls) el.className = cls;
    return el;
  };
  let token = null;
  let stream = null;
  let accountName = '';
  let options = null; // set-up rules from the server

  const show = (screen) => {
    for (const id of ['auth-screen', 'character-screen', 'setup-screen', 'game-screen']) $(id).hidden = id !== screen;
  };

  async function post(url, body) {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Something went wrong.');
    return data;
  }

  // ---------- Character list ----------
  function showCharacters(data) {
    $('account-name').textContent = accountName;
    const list = $('character-list');
    list.textContent = '';
    const setup = new Set(data.needSetup || []);
    if (!data.characters.length) list.appendChild(make('li', 'No characters yet. Make one below.'));
    for (const name of data.characters) {
      const li = make('li');
      const needs = setup.has(name);
      const button = make('button', needs ? `Set up ${name}` : `Play ${name}`);
      button.type = 'button';
      button.addEventListener('click', () => (needs ? startSetup(name) : play(name)));
      li.appendChild(button);
      list.appendChild(li);
    }
    show('character-screen');
  }

  // ---------- Character set-up ----------
  const setup = { name: '', ancestry: null, spend: {}, plus: [], minus: [] };

  async function startSetup(name) {
    if (!options) options = await (await fetch('/api/setup-options')).json();
    setup.name = name;
    setup.ancestry = null;
    setup.spend = Object.fromEntries(options.stats.map((s) => [s.id, 0]));
    $('setup-name').textContent = name;
    $('setup-error').textContent = '';
    $('stat-base').textContent = options.base;
    $('stat-max').textContent = options.max;
    $('stat-min').textContent = options.min;
    renderAncestries();
    $('setup-rest').hidden = true;
    show('setup-screen');
    window.scrollTo(0, 0);
  }

  const statName = (id) => options.stats.find((s) => s.id === id).name;
  const listNames = (ids) => ids.map(statName).join(', ');

  function renderAncestries() {
    const box = $('ancestry-list');
    box.textContent = '';
    for (const a of options.ancestries) {
      const label = make('label', undefined, 'ancestry');
      const radio = make('input');
      radio.type = 'radio';
      radio.name = 'ancestry';
      radio.value = a.id;
      radio.addEventListener('change', () => chooseAncestry(a.id));
      label.appendChild(radio);
      const text = make('div');
      text.appendChild(make('strong', a.name));
      text.appendChild(make('div', a.blurb));
      let adj;
      if (a.choice === 'human') adj = 'Stats: +1 to any two, -1 to two others (your choice).';
      else if (a.choice === 'half-orc') adj = 'Stats: +1 Strength, -1 Will, then +1 and -1 on two other stats (your choice).';
      else adj = `Stats: +1 ${listNames(a.plus)}; -1 ${listNames(a.minus)}.`;
      text.appendChild(make('div', adj, 'small'));
      text.appendChild(make('div', `Traits: ${a.traits.map((t) => `${t.name}: ${t.text}`).join(' ')}`, 'small'));
      text.appendChild(make('div', `Languages: Common, ${a.language || 'plus one of your choice'}.`, 'small'));
      label.appendChild(text);
      box.appendChild(label);
    }
  }

  function chooseAncestry(id) {
    setup.ancestry = options.ancestries.find((a) => a.id === id);
    const c = setup.ancestry.choice;
    setup.plus = c === 'human' ? ['', ''] : c === 'half-orc' ? [''] : [];
    setup.minus = c === 'human' ? ['', ''] : c === 'half-orc' ? [''] : [];
    renderChoices();
    $('language-box').hidden = id !== 'human';
    if (id === 'human') {
      const sel = $('extra-language');
      sel.textContent = '';
      sel.appendChild(make('option', 'Choose...')).value = '';
      for (const l of options.extraLanguages) sel.appendChild(make('option', l.name)).value = l.id;
    }
    $('setup-rest').hidden = false;
    update();
  }

  function renderChoices() {
    const c = setup.ancestry.choice;
    $('choice-box').hidden = !c;
    const box = $('choice-selects');
    box.textContent = '';
    if (!c) return;
    $('choice-hint').textContent = c === 'human'
      ? 'Pick two stats for +1 and two other stats for -1. No stat can get both.'
      : 'Pick one stat for +1 and a different one for -1. Not Strength or Will.';
    const allowed = options.stats.filter((s) => c === 'human' || (s.id !== 'str' && s.id !== 'wil'));
    const addSelect = (list, i, sign) => {
      const label = make('label', `${sign} `);
      const sel = make('select');
      sel.appendChild(make('option', 'Choose...')).value = '';
      for (const s of allowed) sel.appendChild(make('option', s.name)).value = s.id;
      sel.addEventListener('change', () => { list[i] = sel.value; update(); });
      label.appendChild(sel);
      box.appendChild(label);
    };
    setup.plus.forEach((_, i) => addSelect(setup.plus, i, '+1 to'));
    setup.minus.forEach((_, i) => addSelect(setup.minus, i, '-1 to'));
  }

  // Ancestry adjustments shown on screen; the server checks everything again.
  function adjustmentsShown() {
    const adj = Object.fromEntries(options.stats.map((s) => [s.id, 0]));
    for (const s of setup.ancestry.plus) adj[s] += 1;
    for (const s of setup.ancestry.minus) adj[s] -= 1;
    for (const s of setup.plus) if (s) adj[s] += 1;
    for (const s of setup.minus) if (s) adj[s] -= 1;
    return adj;
  }

  function update() {
    const spent = Object.values(setup.spend).reduce((a, b) => a + b, 0);
    const left = options.points - spent;
    $('points-left').textContent = left;
    const adj = adjustmentsShown();
    const body = $('stat-table').querySelector('tbody');
    body.textContent = '';
    const finals = {};
    for (const s of options.stats) {
      const final = options.base + setup.spend[s.id] + adj[s.id];
      finals[s.id] = final;
      const tr = make('tr');
      tr.appendChild(make('td', s.name));
      const pts = make('td', undefined, 'points');
      const minus = make('button', '-');
      minus.type = 'button';
      minus.setAttribute('aria-label', `One point less in ${s.name}`);
      minus.disabled = setup.spend[s.id] <= 0;
      minus.addEventListener('click', () => { setup.spend[s.id] -= 1; update(); });
      const plus = make('button', '+');
      plus.type = 'button';
      plus.setAttribute('aria-label', `One point more in ${s.name}`);
      plus.disabled = left <= 0 || final >= options.max;
      plus.addEventListener('click', () => { setup.spend[s.id] += 1; update(); });
      pts.append(minus, make('span', String(setup.spend[s.id]), 'count'), plus);
      tr.appendChild(pts);
      tr.appendChild(make('td', adj[s.id] > 0 ? `+${adj[s.id]}` : String(adj[s.id])));
      const finalCell = make('td', String(final), 'final');
      if (final > options.max || final < options.min) finalCell.classList.add('bad');
      tr.appendChild(finalCell);
      body.appendChild(tr);
    }
    const hits = finals.str + finals.hea + 1;
    $('setup-summary').textContent = [
      `${setup.name}, ${setup.ancestry.name}`,
      options.stats.map((s) => `${s.name} ${finals[s.id]}`).join(', '),
      `Hits ${hits}, Stamina ${hits} at level 1`,
      left ? `${left} point(s) still to spend.` : 'All points spent.',
    ].join('\n');
  }

  $('setup-confirm').addEventListener('click', async () => {
    $('setup-error').textContent = '';
    const build = {
      ancestry: setup.ancestry.id,
      spend: setup.spend,
      choices: { plus: setup.plus, minus: setup.minus },
    };
    if (setup.ancestry.id === 'human') build.extraLanguage = $('extra-language').value;
    try {
      const data = await post('/api/characters/setup', { token, name: setup.name, build });
      showCharacters(data);
    } catch (err) {
      $('setup-error').textContent = err.message;
    }
  });
  $('setup-cancel').addEventListener('click', async () => {
    const data = await post('/api/login-state', { token }).catch(() => null);
    if (data) showCharacters(data); else show('character-screen');
  });

  // ---------- Playing ----------
  // New text keeps you at the bottom only if you're there. If you've scrolled
  // up to read, it stays put and a "New text" button takes you down.
  let following = true;
  const atBottom = () => { const out = $('output'); return out.scrollHeight - out.clientHeight - out.scrollTop < 10; };
  function toBottom() {
    following = true;
    $('new-text').hidden = true;
    $('output').scrollTop = $('output').scrollHeight;
  }
  $('output').addEventListener('scroll', () => {
    following = atBottom();
    if (following) $('new-text').hidden = true;
  });
  $('new-text').addEventListener('click', () => { toBottom(); $('command').focus(); });
  // The box changes size as rows of buttons come and go below it.
  new ResizeObserver(() => { if (following) toBottom(); }).observe($('output'));

  // Only the newest messages stay on the page: with thousands, each new line
  // gets slow. While you're scrolled up reading, nothing goes (it would move
  // the text under you), up to a much higher limit.
  const KEEP = 1000;
  const KEEP_READING = 5000;
  function dropOld() {
    const out = $('output');
    const most = following ? KEEP : KEEP_READING;
    while (out.childElementCount > most) out.firstElementChild.remove();
  }

  // Game text may carry colour markers like {red}A wolf{/}. They become
  // coloured spans; the text itself is always set as plain text.
  // npc: NPC names, sky blue; item: things you can use, bold bright white
  // (the user's picks, 27 November 2026).
  const COLOURS = ['grey', 'green', 'white', 'yellow', 'orange', 'red', 'npc', 'item', 'tell', 'group', 'chat']; // orange: burning (the user's wish, 29 Nov 2026)
  function print(text) {
    const out = $('output');
    const block = make('pre', undefined, text.startsWith('[') && text.endsWith(']') ? 'prompt' : undefined);
    const parts = text.split(/(\{[a-z]+\}|\{\/\})/);
    let span = null;
    for (const part of parts) {
      const open = /^\{([a-z]+)\}$/.exec(part);
      if (open && COLOURS.includes(open[1])) { span = make('span', undefined, `c-${open[1]}`); block.appendChild(span); continue; }
      if (part === '{/}') { span = null; continue; }
      if (part) (span || block).appendChild(document.createTextNode(part));
    }
    out.appendChild(block);
    dropOld();
    if (following) toBottom(); else $('new-text').hidden = false;
  }

  // ---------- The status bar (notes 7.6) ----------
  // Filled from the server's "status" events. The buttons only type
  // commands; everything still works by typing.
  // Diagonals as NE, NW, SE, SW (the user's pick, 29 November 2026).
  const DIR_LABEL = { north: 'North', east: 'East', south: 'South', west: 'West', up: 'Up', down: 'Down', in: 'Enter', out: 'Exit', northeast: 'NE', northwest: 'NW', southeast: 'SE', southwest: 'SW' };

  function pool(cls, label, now, max) {
    const box = make('span', undefined, `pool ${cls}`);
    box.appendChild(make('span', label));
    const bar = make('span', undefined, 'bar');
    const fill = make('span', undefined, 'fill');
    fill.style.display = 'block';
    fill.style.width = `${Math.max(0, Math.min(100, (100 * now) / max))}%`;
    bar.appendChild(fill);
    bar.setAttribute('aria-hidden', 'true');
    box.appendChild(bar);
    box.appendChild(make('span', `${now}/${max}`));
    return box;
  }

  // The server leaves out the map, gear and skills when they haven't changed
  // and names them in "same" (onlyChanged in server/index.js).
  let big = {};
  function showStatus(s) {
    for (const part of s.same || []) s[part] = big[part];
    big = { map: s.map, gear: s.gear, skills: s.skills };
    $('status-bar').hidden = false;
    $('st-who').textContent = `${s.name}, level ${s.level}${s.className ? ` ${s.className}` : ''}${s.invisible ? ' (invisible, GM)' : ''}${s.poisoned ? ` · ${s.poisonWord || 'Poisoned'} (${s.poisoned})` : ''}${s.burning ? ` · Burning (${s.burning})` : ''}${s.paralyzed ? ` · Paralyzed (${s.paralyzed})` : ''}${s.slowed ? ` · Slowed (${s.slowed})` : ''}${s.venomCoat ? ' · Venom on weapon' : ''}${s.hasted ? ` · Hasted (${s.hasted})` : ''}`;
    $('st-room').textContent = s.room;
    $('st-xp').textContent = s.xpNext === null ? 'Highest level' : `XP ${s.xp}/${s.xpNext}`;
    $('st-coins').textContent = s.wealth; // "Wealth: 2g,6s,8c"
    const pools = $('st-pools');
    pools.textContent = '';
    pools.appendChild(pool('hits', 'Hits', s.hits, s.maxHits));
    if (s.maxStamina) pools.appendChild(pool('stamina', 'Stamina', s.stamina, s.maxStamina));
    if (s.maxPower) pools.appendChild(pool('power', 'Power', s.power, s.maxPower));
    const exits = $('st-exits');
    exits.textContent = '';
    if (!s.exits.length) exits.appendChild(make('span', 'none', 'status-none'));
    for (const dir of s.exits) {
      const b = make('button', DIR_LABEL[dir] || dir);
      b.type = 'button';
      b.dataset.command = dir;
      exits.appendChild(b);
    }
    if (!(s.same || []).includes('map')) showMap(s.map);
    showGear(s.gear);
    showGroup(s.group, s.groupInvite);
    showFoes(s.foes);
    showSkills(s);
  }

  // ---------- The fight panel (design/archive/fight-panel-draft.md) ----------
  // The Foes box: a click turns on that foe. Every part is redrawn only
  // when it changes, or a click could land on a button being replaced.
  let lastFoes = '';
  function showFoes(foes) {
    $('foes-box').hidden = !foes;
    $('side-panel').classList.toggle('fighting', Boolean(foes)); // a short window shrinks the map
    const key = JSON.stringify(foes);
    if (key === lastFoes) return;
    lastFoes = key;
    const list = $('foes-list');
    list.textContent = '';
    for (const x of foes || []) {
      const li = make('li');
      const b = make('button', undefined, `foe look-${x.look}${x.aimed ? ' aimed' : ''}`);
      b.type = 'button';
      b.title = x.aimed ? 'You are attacking this one' : `Attack this one (kill ${x.no})`;
      const line = make('span', undefined, 'foe-line');
      line.appendChild(make('span', x.aimed ? '\u25B6' : '', 'foe-arrow'));
      line.appendChild(make('span', `${x.no} ${x.name}`, 'foe-name'));
      b.appendChild(line);
      const bar = make('span', undefined, 'bar');
      bar.setAttribute('aria-hidden', 'true');
      const fill = make('span', undefined, 'fill');
      fill.style.width = `${[20, 40, 60, 80, 100][x.look]}%`;
      bar.appendChild(fill);
      b.appendChild(bar);
      b.appendChild(make('span', [x.word, x.on ? `${x.range}, on ${x.on}` : x.range, ...x.marks].join(' \u00B7 '), 'foe-note'));
      b.addEventListener('click', () => { if (!x.aimed) sendCommand(`kill ${x.no}`); $('command').focus(); });
      li.appendChild(b);
      list.appendChild(li);
    }
  }

  // The skill buttons, Flee and Drink, and the Help row: who your healing
  // goes to, until you change it or the fight ends.
  let lastSkills = '';
  let helping = null;
  let wasFighting = false;
  let lastStatus = {};
  function showSkills(s) {
    lastStatus = s;
    if (wasFighting && !s.foes) helping = null;
    wasFighting = Boolean(s.foes);
    const names = s.helping || [];
    if (!names.includes(helping)) helping = null;
    const key = JSON.stringify([s.skills, names, helping, s.foes ? [s.flee, s.drink, s.answers] : null]);
    if (key === lastSkills) return;
    lastSkills = key;
    const row = $('st-skills');
    row.textContent = '';
    row.hidden = !s.skills && !s.foes;
    if (!row.hidden) row.appendChild(make('span', s.skills ? 'Skills' : 'Fight', 'status-label'));
    // type: what it types. why: it would do nothing, and this is the reason.
    const add = (label, type, { cost, pool, title, why, lit, fill, cls } = {}) => {
      const b = make('button', label, `skill${why ? ' off' : ''}${lit ? ' lit' : ''}${cls ? ` ${cls}` : ''}`);
      b.type = 'button';
      if (typeof lit === 'number') b.appendChild(make('span', ` (${lit})`, 'left'));
      if (cost) b.appendChild(make('span', ` ${cost}`, `cost ${pool}`));
      b.title = [why, title].filter(Boolean).join('\n\n');
      if (why) b.setAttribute('aria-disabled', 'true');
      b.addEventListener('click', () => {
        if (why) print(`[${why}]`);
        else if (fill) $('command').value = `${type} `;
        else sendCommand(type);
        $('command').focus();
      });
      row.appendChild(b);
    };
    const at = names.indexOf(helping);
    for (const k of s.skills || []) {
      const friend = at >= 0 && k.friends;
      add(k.name, friend ? `${k.type} ${helping}` : k.type, {
        cost: k.cost, pool: k.pool, lit: k.lit, fill: k.fill, why: friend ? k.friends[at] : k.why,
        title: `${k.effect}${k.cost ? ` (${k.cost} ${k.pool === 'power' ? 'Power' : 'Stamina'})` : ''}`,
      });
    }
    if (s.foes) {
      add('Flee', 'flee', { title: 'Try to run out a random exit.', why: s.flee && s.flee.why, cls: 'flee' });
      if (s.drink) add(`Drink (${s.drink.count})`, s.drink.type, { title: `Drink a ${s.drink.name}. It costs your attack this round.`, why: s.drink.why });
      for (const a of s.answers || []) {
        add(a.type === 'dodge' ? 'Dodge' : 'Brace', a.type, {
          title: `${a.type === 'dodge' ? 'Get out of the way of something aimed at you.' : 'Keep your feet when something hits everybody.'} It uses your next turn.`,
          why: a.why, lit: a.lit,
        });
      }
    }
    const who = $('st-helping');
    who.textContent = '';
    who.hidden = !names.length;
    if (!names.length) return;
    who.appendChild(make('span', 'Help', 'status-label'));
    for (const name of [null, ...names]) {
      const b = make('button', name || 'You', `skill${name === helping ? ' lit' : ''}`);
      b.type = 'button';
      b.setAttribute('aria-pressed', String(name === helping));
      b.title = name ? `Healing and help go to ${name}` : 'Healing and help go to you';
      b.addEventListener('click', () => { helping = name; showSkills(lastStatus); $('command').focus(); });
      who.appendChild(b);
    }
  }

  // ---------- The Group box under the map (design/archive/groups-draft.md) ----------
  // Who's in your group, their Hits, and their room if it isn't yours. A
  // click on a name starts a tell. Or an invitation, with Yes and No.
  // Redrawn only when it changes, like the gear list.
  let lastGroup = '';
  function showGroup(group, invite) {
    const box = $('group-box');
    const key = JSON.stringify([group, invite]);
    box.hidden = !group && !invite;
    if (key === lastGroup) return;
    lastGroup = key;
    const list = $('group-list');
    list.textContent = '';
    $('group-title').textContent = group ? `Group (${group.length})` : 'Group';
    if (invite && !group) {
      const li = make('li');
      li.appendChild(make('div', `${invite} asks you to join their group.`));
      for (const [label, word] of [['Yes', 'group yes'], ['No', 'group no']]) {
        const b = make('button', label, 'answer');
        b.type = 'button';
        b.addEventListener('click', () => { sendCommand(word); $('command').focus(); });
        li.appendChild(b);
      }
      list.appendChild(li);
    }
    for (const m of group || []) {
      const li = make('li');
      const line = make('div', undefined, 'group-line');
      const name = m.you ? make('span', 'You', 'group-name') : make('button', m.name, 'group-name');
      if (!m.you) {
        name.type = 'button';
        name.title = `Send ${m.name} a tell`;
        name.addEventListener('click', () => { $('command').value = `tell ${m.name} `; $('command').focus(); });
      }
      line.appendChild(name);
      line.appendChild(make('span', m.leader ? 'leader' : '', 'group-note'));
      line.appendChild(make('span', m.lost ? '' : `${m.hits}/${m.maxHits}`, 'group-hits'));
      li.appendChild(line);
      if (!m.lost) {
        const bar = make('div', undefined, 'bar');
        bar.setAttribute('aria-hidden', 'true');
        const fill = make('div', undefined, 'fill');
        fill.style.width = `${Math.max(0, Math.min(100, (100 * m.hits) / m.maxHits))}%`;
        bar.appendChild(fill);
        li.appendChild(bar);
      }
      if (m.lost || !m.here) li.appendChild(make('div', m.lost ? 'lost their connection' : m.room, 'group-room'));
      list.appendChild(li);
    }
  }

  // ---------- The gear list under the map ----------
  // Only what's worn, head to feet, then rings, then weapons (the server
  // sends them in that order). A click types "examine <item>".
  // Redrawn only when the gear changes: the status comes every few seconds
  // while you heal, and a button swapped mid-click would lose the click.
  let lastGear = '';
  function showGear(gear) {
    const box = $('gear-box');
    if (!gear) { box.hidden = true; lastGear = ''; return; }
    box.hidden = false;
    const key = JSON.stringify(gear);
    if (key === lastGear) return;
    lastGear = key;
    const list = $('gear-list');
    list.textContent = '';
    if (!gear.length) list.appendChild(make('li', 'Nothing worn.', 'none'));
    for (const g of gear) {
      const li = make('li');
      li.appendChild(make('span', g.label, 'slot'));
      const b = make('button', g.short);
      b.type = 'button';
      b.title = g.detail;
      b.addEventListener('click', () => { sendCommand(`examine ${g.word}`); $('command').focus(); });
      li.appendChild(b);
      list.appendChild(li);
    }
  }

  // ---------- The map box (step 10, design/archive/map-draft.md) ----------
  // About 7 by 5 rooms of your floor around you, drawn from the status
  // data's "map". Rooms you haven't seen show as a short line leading off.
  const SVG = 'http://www.w3.org/2000/svg';
  const CELL = 30;
  const svg = (tag, attrs, text) => {
    const el = document.createElementNS(SVG, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    if (text !== undefined) el.textContent = text;
    return el;
  };
  const STEP = {
    north: [0, -1], south: [0, 1], east: [1, 0], west: [-1, 0],
    northeast: [1, -1], northwest: [-1, -1], southeast: [1, 1], southwest: [-1, 1],
  };

  function showMap(m) {
    const box = $('map-box');
    if (!m) { box.hidden = true; return; }
    box.hidden = false;
    $('map-title').textContent = m.floor ? `${m.area}, ${m.floor}` : m.area;
    const draw = $('map-svg');
    draw.textContent = '';
    const hw = Math.floor(m.width / 2);
    const hh = Math.floor(m.height / 2);
    draw.setAttribute('viewBox', `0 0 ${m.width * CELL} ${m.height * CELL}`);
    const px = (x) => (x - m.you.x + hw) * CELL + CELL / 2;
    const py = (y) => (y - m.you.y + hh) * CELL + CELL / 2;
    const paths = svg('g', {});
    const rooms = svg('g', {});
    draw.append(paths, rooms);
    for (const c of m.cells) {
      const x = px(c.x); const y = py(c.y);
      for (const l of c.links) {
        const [dx, dy] = STEP[l.dir];
        if (l.x === undefined) {
          // A way on to a room you haven't seen, or to another area.
          const len = dx && dy ? 11 : 15; // a diagonal stub as long as a straight one
          const line = svg('line', { x1: x, y1: y, x2: x + dx * len, y2: y + dy * len, class: l.off ? 'path off' : 'path' });
          if (l.off) line.appendChild(svg('title', {}, `${l.dir} to ${l.off}`));
          paths.appendChild(line);
          continue;
        }
        const tx = px(l.x); const ty = py(l.y);
        const straight = dx && dy
          ? (tx - x) * dx > 0 && (ty - y) * dy > 0 && Math.abs(tx - x) === Math.abs(ty - y) // a diagonal, corner to corner
          : (dx && ty === y && (tx - x) * dx > 0) || (dy && tx === x && (ty - y) * dy > 0);
        if (straight) {
          paths.appendChild(svg('line', { x1: x, y1: y, x2: tx, y2: ty, class: 'path' }));
        } else {
          // A loop that doesn't close: a bent line, out the right side first.
          const cx = dx ? x + dx * 12 : x; const cy = dy ? y + dy * 12 : y;
          // A diagonal that doesn't line up goes out its corner, then straight there.
          const corner = dx && dy ? `${cx},${cy}` : dx ? `${cx},${ty}` : `${tx},${cy}`;
          paths.appendChild(svg('polyline', { points: `${x},${y} ${cx},${cy} ${corner} ${tx},${ty}`, class: 'path' }));
        }
      }
      const g = svg('g', {});
      g.appendChild(svg('title', {}, c.name));
      g.appendChild(svg('rect', { x: x - 9, y: y - 9, width: 18, height: 18, rx: 2, class: c.you ? 'room you' : 'room' }));
      const glyph = c.shop ? '$' : c.person ? '*' : '';
      if (glyph) g.appendChild(svg('text', { x, y: y + 1, class: c.you ? 'glyph you-glyph' : 'glyph' }, glyph));
      // Ways up and down: small triangles at the room's right-hand corners.
      if (c.up) g.appendChild(svg('polygon', { points: `${x + 6},${y - 7} ${x + 14},${y - 7} ${x + 10},${y - 14}`, class: 'updown' }));
      if (c.down) g.appendChild(svg('polygon', { points: `${x + 6},${y + 7} ${x + 14},${y + 7} ${x + 10},${y + 14}`, class: 'updown' }));
      // A door in or out of a building: a small upright bar at the left.
      if (c.door) g.appendChild(svg('rect', { x: x - 14, y: y - 6, width: 4, height: 12, class: 'updown' }));
      rooms.appendChild(g);
    }
    if (!m.cells.some((c) => c.you)) {
      // In the dark, in a room you haven't seen with light.
      const x = px(m.you.x); const y = py(m.you.y);
      const g = svg('g', {});
      g.appendChild(svg('title', {}, 'Darkness'));
      g.appendChild(svg('rect', { x: x - 9, y: y - 9, width: 18, height: 18, rx: 2, class: 'room dark' }));
      rooms.appendChild(g);
    }
  }

  // The GM screen pops out into a window of its own, already logged in (the
  // login travels after the #, which never goes to the server).
  $('game-gm-button').addEventListener('click', () => {
    window.open(`/gm#t=${encodeURIComponent(token)}`, 'iron-torvah-gm', 'width=1150,height=800');
  });

  $('status-bar').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-command]');
    if (!b) return;
    sendCommand(b.dataset.command);
    $('command').focus();
  });

  function play(name) {
    $('output').textContent = '';
    toBottom();
    $('status-bar').hidden = true;
    big = {};
    $('map-box').hidden = true;
    $('gear-box').hidden = true;
    lastGear = '';
    $('group-box').hidden = true;
    lastGroup = '';
    $('foes-box').hidden = true;
    $('side-panel').classList.remove('fighting');
    lastFoes = '';
    lastSkills = '';
    helping = null;
    wasFighting = false;
    show('game-screen');
    const url = `/api/stream?token=${encodeURIComponent(token)}&character=${encodeURIComponent(name)}`;
    const mine = new EventSource(url);
    stream = mine;
    let lost = false;
    mine.onmessage = (e) => print(JSON.parse(e.data));
    mine.addEventListener('status', (e) => showStatus(JSON.parse(e.data)));
    // The server closed it on purpose (quit, or logged in elsewhere).
    mine.addEventListener('bye', () => {
      mine.close();
      print('[Disconnected. Reload the page to play again.]');
    });
    mine.onopen = () => {
      if (lost) print('[Reconnected.]');
      lost = false;
    };
    mine.onerror = () => {
      if (mine.readyState === EventSource.CLOSED) {
        // The server turned the reconnection down: most likely it was
        // restarted, which forgets logins.
        print('[Disconnected. Reload the page and log in again.]');
      } else if (!lost) {
        // A dropped connection: the browser keeps trying by itself.
        lost = true;
        print('[Connection lost. Trying to reconnect...]');
      }
    };
    $('command').focus();
  }

  // ---------- Logging in ----------
  async function auth(path) {
    $('auth-error').textContent = '';
    try {
      const data = await post(path, { name: $('auth-name').value, password: $('auth-password').value });
      token = data.token;
      accountName = data.account;
      $('game-gm-button').hidden = !data.gm; // GM accounts only
      $('auth-password').value = '';
      showCharacters(data);
    } catch (err) {
      $('auth-error').textContent = err.message;
    }
  }

  $('auth-form').addEventListener('submit', (e) => { e.preventDefault(); auth('/api/login'); });
  $('register-button').addEventListener('click', () => {
    if ($('auth-form').reportValidity()) auth('/api/register');
  });

  $('new-character-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    $('character-error').textContent = '';
    const name = $('new-character-name').value;
    try {
      await post('/api/characters', { token, name });
      $('new-character-name').value = '';
      // Go straight on to setting the new character up.
      const made = name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
      startSetup(made);
    } catch (err) {
      $('character-error').textContent = err.message;
    }
  });

  async function sendCommand(text) {
    toBottom(); // you'll want to see what it does
    print(`> ${text}`);
    try {
      await post('/api/command', { token, text });
    } catch (err) {
      print(`[${err.message}]`);
    }
  }

  // Command history: up and down arrows bring back what was typed before
  // (the user's yes to Claude's addition, notes 7.6).
  const history = [];
  let historyAt = 0; // history.length means "the line being typed"
  let typing = '';

  $('command-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const text = $('command').value;
    $('command').value = '';
    if (!text.trim()) return;
    if (history[history.length - 1] !== text) history.push(text);
    if (history.length > 100) history.shift();
    historyAt = history.length;
    typing = '';
    sendCommand(text);
  });

  $('command').addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    if (!history.length) return;
    e.preventDefault();
    if (historyAt === history.length) typing = $('command').value;
    historyAt = e.key === 'ArrowUp' ? Math.max(0, historyAt - 1) : Math.min(history.length, historyAt + 1);
    $('command').value = historyAt === history.length ? typing : history[historyAt];
    const end = $('command').value.length;
    $('command').setSelectionRange(end, end);
  });
})();
