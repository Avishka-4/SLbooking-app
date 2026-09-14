const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { test } = require('node:test');
const ts = require('typescript');

// Compile the pure TypeScript helpers in this test process without loading Expo.
require.extensions['.ts'] = (module, filename) => {
  const { outputText } = ts.transpileModule(readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
    fileName: filename,
  });
  module._compile(outputText, filename);
};

const { normalizeGoogleMapsUrl, googleMapsUrlError } = require('../src/lib/listingLocation.ts');
const { normalizeListing } = require('../src/lib/apiHelpers.ts');

test('preserves shared pin destinations, including short links and regional Maps URLs', () => {
  for (const link of [
    'https://maps.app.goo.gl/AbC123?g_st=iw',
    'https://goo.gl/maps/AbC123',
    'https://www.google.com/maps/place/Colombo/@6.9271,79.8612,17z',
    'https://www.google.com/maps/search/?api=1&query=6.9271%2C79.8612',
    'https://maps.google.com/?q=6.9271,79.8612',
    'https://www.google.lk/maps?q=6.9271,79.8612',
    'https://www.google.co.uk/maps?cid=123456789',
    'https://www.google.com/maps/dir/?api=1&destination=6.9271,79.8612',
  ]) {
    assert.equal(normalizeGoogleMapsUrl(`  ${link}\n`), link);
    assert.equal(googleMapsUrlError(link), undefined);
  }
});

test('rejects empty, malformed, non-Maps and misleading links', () => {
  for (const value of [
    undefined, null, 42, {}, '', '   ', 'Colombo, Sri Lanka',
    'javascript:alert(1)', 'http://maps.app.goo.gl/AbC123',
    'https://evil.example/maps', 'https://google.com.evil.example/maps?q=pin',
    'https://maps.app.goo.gl.evil.example/pin', 'https://evilgoogle.com/maps?q=pin',
    'https://www.google.com/url?q=https://evil.example',
    'https://www.google.com/search?q=Colombo',
    'https://user:password@maps.app.goo.gl/AbC123',
    'https://maps.app.goo.gl:8443/AbC123',
    'https://maps.app.goo.gl/', 'https://goo.gl/maps/',
    'https://www.google.com/maps/', 'https://www.google.com/maps/search/?api=1',
    'https://maps.google.com/', 'https://www.google.com/maps?q=',
    'https://maps.app.goo.gl/Ab C123',
  ]) assert.equal(normalizeGoogleMapsUrl(value), null, String(value));
  assert.match(googleMapsUrlError('  '), /required/);
  assert.match(googleMapsUrlError('not a link'), /valid HTTPS Google Maps/);
});

for (const category of ['repair', 'lifestyle', 'business', 'land']) {
  for (const createdByAdmin of [false, true]) {
    test(`${category}: preserves the saved pin for ${createdByAdmin ? 'admin' : 'user'} listings`, () => {
      const link = 'https://maps.app.goo.gl/ExactPin123';
      const listing = normalizeListing({
        id: 'listing-id', category, created_by_admin: createdByAdmin,
        address: 'A different street address', google_maps_url: ` ${link} `,
      });
      assert.equal(listing.google_maps_url, link);
      assert.equal(listing.created_by_admin, createdByAdmin);
      assert.equal(listing.address, 'A different street address');
    });
  }
}

test('legacy and invalid pins remain unavailable without fabricating an address search', () => {
  for (const google_maps_url of [undefined, null, '', 'https://evil.example/maps']) {
    const listing = normalizeListing({ category: 'land', address: 'Colombo', google_maps_url });
    assert.equal(listing.google_maps_url, null);
    assert.equal(listing.address, 'Colombo');
  }
});
