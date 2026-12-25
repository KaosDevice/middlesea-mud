// Player help (approved by the user on 26 November 2026,
// design/archive/player-help-draft.md): "help" lists the topics, "help <topic>"
// shows one, and the /guide page shows them all. Both are built from the
// one text in help-topics.js, so they can't drift apart. "help commands"
// shows the full command list; "help gm" the GM commands (GMs only).
const TOPICS = require('./help-topics');

const plainText = (s) => s.replace(/\*\*(.+?)\*\*/g, '$1');

// The topic a word finds: its id, one of its words, or a word of its title.
function findTopic(word) {
  const w = String(word || '').trim().toLowerCase();
  if (!w) return null;
  return TOPICS.find((t) => t.id === w || t.words.includes(w))
    || TOPICS.find((t) => t.title.toLowerCase() === w)
    || TOPICS.find((t) => t.title.toLowerCase().split(/[^a-z]+/).includes(w))
    || null;
}

// One topic as the game shows it: the title, then each paragraph, with
// lists as indented points.
function topicText(t) {
  const lines = [t.title.toUpperCase()];
  for (const block of t.text) {
    lines.push('');
    if (Array.isArray(block)) for (const item of block) lines.push(`  - ${plainText(item)}`);
    else lines.push(plainText(block));
  }
  return lines.join('\n');
}

// "help" on its own: the topic list.
function topicList(gm = false) {
  const width = Math.max(...TOPICS.map((t) => t.id.length));
  const lines = [
    'Help topics. Type "help <topic>" (or "? <topic>"), for example "help start".',
    ...TOPICS.map((t) => `  ${t.id.padEnd(width)}  ${t.title}`),
    '',
    '"help commands" lists every command. The player guide (the link below the game) has all of this on one page.',
  ];
  if (gm) lines.push('"help gm" lists the GM commands.');
  return lines.join('\n');
}

function notFound(word) {
  return `No help on "${word}". Topics: ${TOPICS.map((t) => t.id).join(', ')}. Or "help commands".`;
}

// ---------- The /guide page ----------

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const htmlText = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

function guideHtml() {
  const contents = TOPICS.map((t, i) => `      <li><a href="#${t.id}">${i + 1}. ${esc(t.title)}</a></li>`).join('\n');
  const sections = TOPICS.map((t, i) => {
    const body = t.text.map((block) => (Array.isArray(block)
      ? `      <ul>\n${block.map((item) => `        <li>${htmlText(item)}</li>`).join('\n')}\n      </ul>`
      : `      <p>${htmlText(block)}</p>`)).join('\n');
    return `    <section id="${t.id}">\n      <h2>${i + 1}. ${esc(t.title)}</h2>\n${body}\n      <p class="top"><a href="#contents">Back to the contents</a></p>\n    </section>`;
  }).join('\n');
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Iron Torvah: player guide</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; background: #15171a; color: #d8d4cc; font-family: Consolas, "Courier New", monospace; line-height: 1.55; }
    main { max-width: 760px; margin: 0 auto; padding: 16px 16px 48px; }
    h1 { margin: 4px 0 4px; font-size: 1.5rem; color: #e8b86a; }
    h2 { margin: 32px 0 8px; font-size: 1.15rem; color: #e8b86a; }
    a { color: #9cc3e6; }
    strong { color: #f0e6d2; }
    ul { padding-left: 1.4em; }
    li { margin: 4px 0; }
    .intro, .top { color: #a9a49a; font-size: 0.9rem; }
    #contents ol { list-style: none; padding-left: 0; columns: 2; }
  </style>
</head>
<body>
  <main>
    <h1>Iron Torvah: player guide</h1>
    <p class="intro">Everything here is also in the game: type "help" for the topics, or "help &lt;topic&gt;". <a href="/">Back to the game</a>.</p>
    <nav id="contents" aria-label="Contents">
      <h2>Contents</h2>
      <ol>
${contents}
      </ol>
    </nav>
${sections}
  </main>
</body>
</html>
`;
}

module.exports = { TOPICS, findTopic, topicText, topicList, notFound, guideHtml };
