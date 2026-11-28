// The GM screen (build step 10, design/gm-screen-draft.md). Watches the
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
    $('gm-login').hidden = true;
    $('gm-screen').hidden = false;
    stream = new EventSource(`/api/gm/stream?token=${encodeURIComponent(token)}`);
    stream.onmessage = (e) => show(JSON.parse(e.data));
    stream.onerror = () => { stream.close(); say('Lost touch with the game. Reload the page.', true); };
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
})();
