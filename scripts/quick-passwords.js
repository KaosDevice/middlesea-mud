// For the tests only: scrambles their made-up passwords the quick way.
//
// The real scrambling is slow on purpose, so that a stolen save file is hard
// to guess passwords from. The tests make thousands of throwaway accounts, and
// spent about half their time on it. scripts/run-tests.js loads this file
// before each test; nothing in server/ knows about it, so the game always does
// it the slow, safe way (test/walk-saves.test.js checks that).
const crypto = require('crypto');

const real = crypto.scryptSync;
crypto.scryptSync = (password, salt, length, options) => real(password, salt, length, { ...options, N: 16 });
