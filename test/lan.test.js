// Playing from other PCs at home (the user's yes, 26 November 2026, notes
// 7.1): the normal start listens on this PC only; "--lan" listens on the
// home network too, and the startup message lists this PC's addresses.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { listenOptions, lanAddresses } = require('../server/index');

test('the normal start is this PC only; --lan opens it to the network', () => {
  assert.deepEqual(listenOptions([], {}), { port: 4000, host: '127.0.0.1' });
  assert.deepEqual(listenOptions(['--data=data-x'], { PORT: '4001' }), { port: 4001, host: '127.0.0.1' });
  assert.deepEqual(listenOptions(['--lan'], {}), { port: 4000, host: '0.0.0.0' });
  assert.deepEqual(listenOptions(['--data=data-x', '--lan'], { PORT: '4001' }), { port: 4001, host: '0.0.0.0' });
});

test('the startup message lists IPv4 network addresses, not this PC-only ones', () => {
  const fake = {
    'Wi-Fi': [
      { address: 'fe80::1', family: 'IPv6', internal: false },
      { address: '192.168.1.20', family: 'IPv4', internal: false },
    ],
    'Loopback Pseudo-Interface 1': [{ address: '127.0.0.1', family: 'IPv4', internal: true }],
    Ethernet: [{ address: '10.0.0.5', family: 4, internal: false }],
  };
  assert.deepEqual(lanAddresses(fake), ['192.168.1.20', '10.0.0.5']);
  assert.deepEqual(lanAddresses({}), []);
});

test('"npm run start-lan" starts with --lan; "npm start" does not', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8'));
  assert.equal(pkg.scripts.start, 'node server/index.js');
  assert.equal(pkg.scripts['start-lan'], 'node server/index.js --lan');
});
