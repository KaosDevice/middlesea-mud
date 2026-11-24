// Speaking in a language others don't know: they see believable gibberish.
// The same word in the same language always turns into the same gibberish,
// so it reads like a real tongue rather than random noise.
const crypto = require('crypto');
const { LANGUAGES } = require('./ancestries');

// Each language has its own sounds, so Dwarvish and Elvish feel different.
const SOUNDS = {
  dwarvish: ['kar', 'dor', 'gru', 'zak', 'bor', 'thu', 'drum', 'ok', 'az', 'gor', 'rak', 'un', 'kh', 'zim'],
  orcish: ['gra', 'ush', 'nak', 'ug', 'bar', 'oth', 'kru', 'mog', 'ash', 'tar', 'gul', 'rok', 'ur', 'zag'],
  halfling: ['pim', 'ol', 'bel', 'wen', 'dro', 'li', 'ta', 'mo', 'fen', 'rib', 'nel', 'po', 'sa', 'tum'],
  elvish: ['ael', 'thi', 'lor', 'ien', 'sa', 'mir', 'ela', 'nor', 'il', 'wen', 'rae', 'lis', 'ath', 'ys'],
};

// Fallback for any language without its own sounds.
const DEFAULT_SOUNDS = ['ba', 'ko', 'ri', 'ten', 'lu', 'mor', 'sa', 'ven'];

function garbleWord(word, language) {
  const sounds = SOUNDS[language] || DEFAULT_SOUNDS;
  const hash = crypto.createHash('sha256').update(`${language}:${word.toLowerCase()}`).digest();
  const syllables = Math.max(1, Math.min(4, Math.ceil(word.length / 3)));
  let out = '';
  for (let i = 0; i < syllables; i++) out += sounds[hash[i] % sounds.length];
  // Keep a capital letter where the original had one.
  return word[0] === word[0].toUpperCase() && word[0] !== word[0].toLowerCase()
    ? out[0].toUpperCase() + out.slice(1)
    : out;
}

// Replace each word, keeping spaces and punctuation where they were.
function garble(text, language) {
  return text.replace(/[A-Za-z']+/g, (w) => garbleWord(w, language));
}

const languageName = (id) => LANGUAGES[id] || id;

module.exports = { garble, languageName };
