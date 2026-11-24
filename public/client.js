// The browser side: log in, pick a character, then show game text and send
// commands. All game text is shown as plain text, never as HTML.
(() => {
  const $ = (id) => document.getElementById(id);
  let token = null;
  let stream = null;

  const show = (screen) => {
    for (const id of ['auth-screen', 'character-screen', 'game-screen']) $(id).hidden = id !== screen;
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

  function showCharacters(accountName, characters) {
    $('account-name').textContent = accountName;
    const list = $('character-list');
    list.textContent = '';
    if (!characters.length) {
      const li = document.createElement('li');
      li.textContent = 'No characters yet. Make one below.';
      list.appendChild(li);
    }
    for (const name of characters) {
      const li = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = `Play ${name}`;
      button.addEventListener('click', () => play(name));
      li.appendChild(button);
      list.appendChild(li);
    }
    show('character-screen');
  }

  function print(text) {
    const out = $('output');
    const block = document.createElement('pre');
    block.textContent = text;
    out.appendChild(block);
    out.scrollTop = out.scrollHeight;
  }

  function play(name) {
    $('output').textContent = '';
    show('game-screen');
    const url = `/api/stream?token=${encodeURIComponent(token)}&character=${encodeURIComponent(name)}`;
    stream = new EventSource(url);
    stream.onmessage = (e) => print(JSON.parse(e.data));
    stream.onerror = () => {
      // The server closed the stream (quit, or logged in elsewhere).
      stream.close();
      print('[Disconnected. Reload the page to play again.]');
    };
    $('command').focus();
  }

  async function auth(path) {
    $('auth-error').textContent = '';
    try {
      const data = await post(path, { name: $('auth-name').value, password: $('auth-password').value });
      token = data.token;
      $('auth-password').value = '';
      showCharacters(data.account, data.characters);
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
    try {
      const data = await post('/api/characters', { token, name: $('new-character-name').value });
      $('new-character-name').value = '';
      showCharacters($('account-name').textContent, data.characters);
    } catch (err) {
      $('character-error').textContent = err.message;
    }
  });

  $('command-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = $('command').value;
    $('command').value = '';
    if (!text.trim()) return;
    print(`> ${text}`);
    try {
      await post('/api/command', { token, text });
    } catch (err) {
      print(`[${err.message}]`);
    }
  });
})();
