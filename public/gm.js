// The GM screen (build step 10, design/archive/gm-screen-draft.md). Watches the
// world through /api/gm/stream (once a second) and sends actions to
// /api/gm/... All text is shown as plain text, never HTML.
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
  let lists = null;
  let lastPlayers = '';

  async function post(url, body = {}) {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...body, token }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Something went wrong.');
    return data;
  }

  const say = (text, bad = false) => {
    const el = $('gm-result');
    el.textContent = text;
    el.className = bad ? 'error' : 'gm-ok';
  };

  const time = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return h ? `${h}h ${m}m` : m ? `${m}m ${s}s` : `${s}s`;
  };

  const option = (value, label) => { const o = make('option', label); o.value = value; return o; };

  // ---------- Starting up ----------

  async function start() {
    await post('/api/gm/check');
    lists = await post('/api/gm/lists');
    for (const m of lists.monsters) $('gm-spawn-monster').appendChild(option(m.id, m.label));
    for (const i of lists.items) $('gm-give-item').appendChild(option(i.id, i.label));
    for (const r of lists.rooms) $('gm-move-room').appendChild(option(r.id, r.label));
    await loadRooms();
    await loadTests();
    $('gm-login').hidden = true;
    $('gm-screen').hidden = false;
    stream = new EventSource(`/api/gm/stream?token=${encodeURIComponent(token)}`);
    stream.onmessage = (e) => show(JSON.parse(e.data));
    // A dropped connection: the browser keeps trying by itself.
    let lost = false;
    stream.onopen = () => {
      if (lost) say('Back in touch with the game.');
      lost = false;
    };
    stream.onerror = () => {
      if (stream.readyState === EventSource.CLOSED) {
        // The server turned the reconnection down: most likely it was
        // restarted, which forgets logins.
        say('Lost touch with the game. Reload the page and log in again.', true);
      } else if (!lost) {
        lost = true;
        say('Lost touch with the game. Trying to reconnect...', true);
      }
    };
  }

  // Popped out from the game page: the login comes in the address's #.
  const fromGame = new URLSearchParams(location.hash.slice(1)).get('t');
  if (fromGame) {
    token = fromGame;
    history.replaceState(null, '', '/gm');
    start().catch((err) => { token = null; $('gm-login-error').textContent = err.message; });
  }

  $('gm-login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    $('gm-login-error').textContent = '';
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: $('gm-name').value, password: $('gm-password').value }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Something went wrong.');
      $('gm-password').value = '';
      if (!data.gm) throw new Error('This page is for GMs.');
      token = data.token;
      await start();
    } catch (err) {
      $('gm-login-error').textContent = err.message;
    }
  });

  // ---------- Watching ----------

  function show(s) {
    lastSnapshot = s;
    $('gm-online').textContent = `Online: ${s.players.length}`;
    $('gm-uptime').textContent = `Game running ${time(s.uptime)}`;
    const n = s.appeals.length;
    $('gm-appeal-count').textContent = n ? `Open appeals: ${n}` : 'No open appeals';
    $('gm-appeal-count').className = n ? 'gm-alert' : '';
    document.title = n ? `(${n}) Iron Torvah: GM screen` : 'Iron Torvah: GM screen';

    const body = $('gm-players').tBodies[0];
    body.textContent = '';
    for (const p of s.players) {
      const tr = make('tr');
      const name = make('td');
      const link = make('button', p.name, 'gm-link');
      link.type = 'button';
      link.addEventListener('click', () => detail(p.name));
      name.append(link, make('span', ` ${p.account}`, 'hint'));
      const hits = make('td');
      const bar = make('span', undefined, 'bar');
      const fill = make('span', undefined, 'fill');
      fill.style.width = `${p.maxHits ? Math.max(0, Math.min(100, (100 * p.hits) / p.maxHits)) : 0}%`;
      bar.appendChild(fill);
      hits.append(bar, make('span', ` ${p.hits}/${p.maxHits}`));
      tr.append(name, make('td', `${p.level}${p.className ? ` ${p.className}` : ''}`), make('td', p.where), hits, make('td', p.doing), make('td', time(p.idle)));
      body.appendChild(tr);
    }
    $('gm-nobody').hidden = s.players.length > 0;

    // Where each patrol is (the cliff top's scouts and sea roc).
    const pbody = $('gm-patrols').tBodies[0];
    pbody.textContent = '';
    for (const p of s.patrols || []) {
      const tr = make('tr');
      tr.append(make('td', p.name), make('td', p.where), make('td', p.heading), make('td', p.nextStep === null ? '' : time(p.nextStep)));
      pbody.appendChild(tr);
    }
    $('gm-no-patrols').hidden = (s.patrols || []).length > 0;

    // The player pickers follow who's online (kept as they are if no change).
    const names = s.players.map((p) => p.name).join(',');
    if (names !== lastPlayers) {
      lastPlayers = names;
      for (const sel of document.querySelectorAll('.gm-player-pick')) {
        const was = sel.value;
        sel.textContent = '';
        for (const p of s.players) sel.appendChild(option(p.name, p.name));
        if (names.split(',').includes(was)) sel.value = was;
      }
      const where = $('gm-spawn-where');
      const was = where.value;
      where.textContent = '';
      for (const p of s.players) where.appendChild(option(`player:${p.name}`, `Where ${p.name} is`));
      const rp = $('rm-player');
      rp.textContent = '';
      rp.appendChild(option('', 'Where a player is...'));
      for (const p of s.players) rp.appendChild(option(p.name, `Where ${p.name} is`));
      for (const r of lists.rooms) where.appendChild(option(`room:${r.id}`, r.label));
      if ([...where.options].some((o) => o.value === was)) where.value = was;
    }

    showAppeals(s.appeals);
    const log = $('gm-log');
    log.textContent = '';
    for (const l of s.log) log.appendChild(make('li', `${new Date(l.at).toLocaleTimeString()} ${l.gm}: ${l.text}`));
  }

  async function detail(name) {
    try {
      const d = await post('/api/gm/player', { name });
      $('gm-detail-box').hidden = false;
      $('gm-detail-name').textContent = `${d.name} (${d.account})`;
      $('gm-detail').textContent = [
        `${d.ancestry}, level ${d.level}${d.className ? ` ${d.className}` : ''}. ${d.where}.`,
        `Hits ${d.hits}${d.stamina ? `  Stamina ${d.stamina}` : ''}${d.power ? `  Power ${d.power}` : ''}  Experience ${d.xp}`,
        `Money: ${d.money}`,
        `Wearing: ${d.wearing.length ? d.wearing.join('; ') : 'nothing'}`,
        `Carrying: ${d.carrying.length ? d.carrying.join('; ') : 'nothing'}`,
        `Quests: ${d.quests.length ? d.quests.join('; ') : 'none'}`,
        ...(d.standing ? [d.standing] : []),
      ].join('\n');
    } catch (err) { say(err.message, true); }
  }

  // ---------- Appeals ----------
  // Redrawn only when the list changes, so a half-typed answer isn't lost.
  let lastAppeals = '';
  function showAppeals(appeals) {
    const key = JSON.stringify(appeals.map((a) => [a.id, a.answer]));
    if (key === lastAppeals) return;
    lastAppeals = key;
    const box = $('gm-appeals');
    box.textContent = '';
    $('gm-no-appeals').hidden = appeals.length > 0;
    for (const a of appeals) {
      const div = make('div', undefined, 'gm-appeal');
      div.appendChild(make('div', `${a.id}. ${a.character} (${a.account}), ${new Date(a.at).toLocaleString()}, in ${a.where}`, 'hint'));
      div.appendChild(make('div', `"${a.text}"`));
      if (a.answer) div.appendChild(make('div', `Answered: "${a.answer}"`, 'gm-ok'));
      const form = make('form', undefined, 'gm-form');
      const input = make('input');
      input.maxLength = 300;
      input.placeholder = 'Answer';
      const answer = make('button', 'Answer');
      answer.type = 'submit';
      const close = make('button', 'Close');
      close.type = 'button';
      const go = make('button', 'Go there');
      go.type = 'button';
      form.append(input, answer, close, go);
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        act('/api/gm/answer', { id: a.id, text: input.value }, () => { input.value = ''; });
      });
      close.addEventListener('click', () => act('/api/gm/close', { id: a.id }));
      go.addEventListener('click', () => {
        // Fill in the spawn and move forms with this appeal's room.
        $('gm-spawn-where').value = `room:${a.room}`;
        $('gm-move-room').value = a.room;
        if ([...$('gm-move-player').options].some((o) => o.value === a.character)) $('gm-move-player').value = a.character;
        say(`Forms set to ${a.where}.`);
      });
      div.appendChild(form);
      box.appendChild(div);
    }
  }

  // ---------- Rooms and areas (design/archive/rooms-areas-draft.md) ----------
  const DIRS = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest', 'up', 'down', 'in', 'out'];
  let roomLists = null;
  let editing = null; // the room in the form
  let lastSnapshot = null;

  async function loadRooms(keepArea) {
    roomLists = await post('/api/gm/rooms');
    const area = $('rm-area');
    const was = keepArea || area.value;
    area.textContent = '';
    $('rm-new-area').textContent = '';
    for (const a of roomLists.areas) {
      area.appendChild(option(a.id, a.name));
      $('rm-new-area').appendChild(option(a.id, a.name));
    }
    if (was) area.value = was;
    fillRoomPick();
    if (!$('rm-light').options.length) {
      for (const l of roomLists.lights) $('rm-light').appendChild(option(l, l));
      for (const t of roomLists.terrains) $('rm-terrain').appendChild(option(t, t));
      $('rm-rest').appendChild(option('', 'none'));
      for (const r of roomLists.rests) $('rm-rest').appendChild(option(r, r));
      for (const d of DIRS) $('rm-new-dir').appendChild(option(d, d));
    }
  }

  function fillRoomPick() {
    const a = roomLists.areas.find((x) => x.id === $('rm-area').value) || roomLists.areas[0];
    const pick = $('rm-room');
    pick.textContent = '';
    for (const r of a.rooms) pick.appendChild(option(r.id, r.name));
  }
  $('rm-area').addEventListener('change', fillRoomPick);

  // A room picker for an exit: "none", then every room grouped by area.
  function exitPicker(value) {
    const sel = make('select');
    sel.appendChild(option('', 'none'));
    for (const a of roomLists.areas) {
      const group = document.createElement('optgroup');
      group.label = a.name;
      for (const r of a.rooms) group.appendChild(option(r.id, r.name));
      sel.appendChild(group);
    }
    sel.value = value || '';
    return sel;
  }

  async function editRoom(id) {
    try {
      const r = await post('/api/gm/room', { id });
      editing = r;
      $('rm-form').hidden = false;
      $('rm-errors').textContent = '';
      $('rm-id').textContent = `Editing ${r.name} (${r.id}), ${r.areaName}.`;
      $('rm-name').value = r.name;
      $('rm-desc').value = r.description;
      $('rm-light').value = r.light;
      $('rm-terrain').value = r.terrain;
      $('rm-rest').value = r.rest;
      $('rm-menhir').checked = r.menhir;
      $('rm-sign').value = r.sign;
      $('rm-search').value = r.search;
      $('rm-fixed').textContent = r.fixed.length ? `Also here (change these in the area file): ${r.fixed.join('; ')}.` : '';
      const body = $('rm-exits').tBodies[0];
      body.textContent = '';
      for (const d of DIRS) {
        const tr = make('tr');
        tr.dataset.dir = d;
        const pick = make('td');
        const sel = exitPicker(r.exits[d]);
        sel.setAttribute('aria-label', `${d} leads to`);
        pick.appendChild(sel);
        const both = make('td');
        const box = make('input');
        box.type = 'checkbox';
        box.checked = true;
        box.setAttribute('aria-label', `${d}: both ways`);
        both.appendChild(box);
        tr.append(make('td', d), pick, both);
        body.appendChild(tr);
      }
      $('rm-new-area').value = r.area;
    } catch (err) { say(err.message, true); }
  }

  $('rm-pick').addEventListener('submit', (e) => {
    e.preventDefault();
    const who = $('rm-player').value;
    if (who) {
      const p = lastSnapshot && lastSnapshot.players.find((x) => x.name === who);
      $('rm-player').value = '';
      if (!p) return say(`${who} isn't in the world.`, true);
      return editRoom(p.room);
    }
    return editRoom($('rm-room').value);
  });

  $('rm-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!editing) return;
    const exits = {};
    const bothWays = {};
    for (const tr of $('rm-exits').tBodies[0].rows) {
      exits[tr.dataset.dir] = tr.querySelector('select').value;
      bothWays[tr.dataset.dir] = tr.querySelector('input').checked;
    }
    const changes = {
      name: $('rm-name').value, description: $('rm-desc').value,
      light: $('rm-light').value, terrain: $('rm-terrain').value, rest: $('rm-rest').value,
      menhir: $('rm-menhir').checked, sign: $('rm-sign').value, search: $('rm-search').value,
      exits, bothWays,
    };
    try {
      const r = await post('/api/gm/room-save', { id: editing.id, changes });
      say(r.text);
      $('rm-errors').textContent = '';
      await loadRooms();
      await editRoom(editing.id);
    } catch (err) {
      $('rm-errors').textContent = err.message;
      say('Not saved: see the Rooms section.', true);
    }
  });

  $('rm-new').addEventListener('click', async () => {
    if (!editing) return;
    try {
      const r = await post('/api/gm/room-new', {
        area: $('rm-new-area').value, name: $('rm-new-name').value, from: editing.id,
        dir: $('rm-new-dir').value, bothWays: $('rm-new-both').checked,
      });
      say(r.text);
      $('rm-new-name').value = '';
      $('rm-errors').textContent = '';
      await loadRooms(r.id.split('/')[0]);
      // The spawn and move forms pick up the new room too.
      lists = await post('/api/gm/lists');
      $('gm-move-room').textContent = '';
      for (const x of lists.rooms) $('gm-move-room').appendChild(option(x.id, x.label));
      lastPlayers = '\u0000'; // redraw the "where" list on the next update
      await editRoom(r.id);
    } catch (err) {
      $('rm-errors').textContent = err.message;
      say('Not made: see the Rooms section.', true);
    }
  });

  // ---------- Acting ----------

  async function act(url, body, after) {
    try {
      const r = await post(url, body);
      say(r.text);
      if (after) after();
    } catch (err) { say(err.message, true); }
  }

  $('gm-broadcast').addEventListener('submit', (e) => {
    e.preventDefault();
    act('/api/gm/broadcast', { text: $('gm-broadcast-text').value }, () => { $('gm-broadcast-text').value = ''; });
  });
  $('gm-spawn').addEventListener('submit', (e) => {
    e.preventDefault();
    const [kind, value] = $('gm-spawn-where').value.split(/:(.*)/s);
    act('/api/gm/spawn', { monster: $('gm-spawn-monster').value, [kind]: value });
  });
  $('gm-give').addEventListener('submit', (e) => {
    e.preventDefault();
    act('/api/gm/give', { player: $('gm-give-player').value, item: $('gm-give-item').value, count: $('gm-give-count').value });
  });
  $('gm-move').addEventListener('submit', (e) => {
    e.preventDefault();
    act('/api/gm/move', { player: $('gm-move-player').value, room: $('gm-move-room').value });
  });

  // ---------- Test characters (design/archive/test-characters-draft.md) ----------

  let tests = null;
  // What happened is said beside the box too: the page's top line may be
  // scrolled out of sight.
  async function testAct(url, body, after) {
    const line = $('gm-test-result');
    try {
      const r = await post(url, body);
      say(r.text);
      line.textContent = r.text;
      line.className = 'gm-ok';
      await after();
    } catch (err) {
      say(err.message, true);
      line.textContent = err.message;
      line.className = 'error';
    }
  }
  async function loadTests() {
    const first = !tests;
    tests = await post('/api/gm/test-options');
    if (first) {
      for (const c of tests.classes) $('gm-test-class').appendChild(option(c.id, c.id));
      for (const g of tests.gods) $('gm-test-god').appendChild(option(g.id, g.name));
      $('gm-test-level').min = tests.least;
      $('gm-test-level').max = tests.most;
      testChoices();
    }
    const list = $('gm-test-mine');
    list.textContent = '';
    for (const c of tests.mine) {
      const li = make('li', `${c.label} `);
      const b = make('button', 'Delete', 'gm-link');
      b.type = 'button';
      // Asks first: the button changes to "Really delete <name>?".
      b.addEventListener('click', () => {
        if (!b.dataset.sure) { b.dataset.sure = 'yes'; b.textContent = `Really delete ${c.name}?`; return; }
        testAct('/api/gm/test-delete', { name: c.name }, loadTests);
      });
      li.appendChild(b);
      list.appendChild(li);
    }
  }

  // A god only for the classes that have one; the camp and the dungeon
  // doors that go with the level.
  function testChoices() {
    const c = tests.classes.find((x) => x.id === $('gm-test-class').value);
    $('gm-test-god-row').hidden = !(c && c.god);
    const level = Number($('gm-test-level').value);
    const start = $('gm-test-start');
    const was = start.value;
    start.textContent = '';
    const camp = tests.camps.find((x) => level >= x.from);
    start.appendChild(option('camp', camp ? `The camp: ${camp.name}` : 'The camp'));
    for (const d of tests.doors) if (d.level <= level) start.appendChild(option(d.id, `The way into ${d.name} (level ${d.level})`));
    if ([...start.options].some((o) => o.value === was)) start.value = was;
  }
  $('gm-test-class').addEventListener('change', testChoices);
  $('gm-test-level').addEventListener('input', testChoices);
  $('gm-test').addEventListener('submit', (e) => {
    e.preventDefault();
    testAct('/api/gm/test-make', {
      name: $('gm-test-name').value.trim(), className: $('gm-test-class').value, god: $('gm-test-god-row').hidden ? null : $('gm-test-god').value,
      level: Number($('gm-test-level').value), gear: $('gm-test-gear').value, start: $('gm-test-start').value,
    }, () => { $('gm-test-name').value = ''; return loadTests(); });
  });
})();
