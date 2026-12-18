'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const {
  isAllowedExternalUrl,
  resolveSafeFolderPath,
  getMimeType,
  decodeDataUrlBase64,
  sanitizeExtension,
  sanitizeSvg,
  cleanSvgMarkdownFence,
  getChromeCandidates
} = require('../src/core');

test('isAllowedExternalUrl accepts http and https URLs only', () => {
  assert.equal(isAllowedExternalUrl('https://gemini.google.com/app'), true);
  assert.equal(isAllowedExternalUrl('http://localhost:3000'), true);
  assert.equal(isAllowedExternalUrl('file:///etc/passwd'), false);
  assert.equal(isAllowedExternalUrl('javascript:alert(1)'), false);
  assert.equal(isAllowedExternalUrl('custom-proto://open'), false);
  assert.equal(isAllowedExternalUrl(''), false);
  assert.equal(isAllowedExternalUrl(null), false);
});

test('resolveSafeFolderPath resolves child folders and rejects traversal', () => {
  const base = path.resolve('/tmp/svgtools-output');
  assert.equal(resolveSafeFolderPath(base, '12'), path.join(base, '12'));
  assert.equal(resolveSafeFolderPath(base, ' sample_01 '), path.join(base, 'sample_01'));

  assert.throws(() => resolveSafeFolderPath(base, '..'), /Invalid folder name/);
  assert.throws(() => resolveSafeFolderPath(base, '../outside'), /Invalid folder name/);
  assert.throws(() => resolveSafeFolderPath(base, 'a/b'), /Invalid folder name/);
  assert.throws(() => resolveSafeFolderPath(base, 'a\\b'), /Invalid folder name/);
  assert.throws(() => resolveSafeFolderPath(base, ''), /Invalid folder name/);
  assert.throws(() => resolveSafeFolderPath('', '1'), /Invalid base path/);
});

test('getMimeType maps common raster and SVG extensions', () => {
  assert.equal(getMimeType('diagram.png'), 'image/png');
  assert.equal(getMimeType('photo.JPG'), 'image/jpeg');
  assert.equal(getMimeType('vector.svg'), 'image/svg+xml');
  assert.equal(getMimeType('preview.webp'), 'image/webp');
  assert.equal(getMimeType('unknown.xyz'), 'application/octet-stream');
});

test('decodeDataUrlBase64 handles raster and svg+xml data URLs', () => {
  const raw = Buffer.from('<svg></svg>', 'utf8').toString('base64');
  const svgUrl = `data:image/svg+xml;base64,${raw}`;
  assert.equal(decodeDataUrlBase64(svgUrl).toString('utf8'), '<svg></svg>');

  const pngRaw = Buffer.from([0x89, 0x50, 0x4e, 0x47]).toString('base64');
  assert.deepEqual(
    decodeDataUrlBase64(`data:image/png;base64,${pngRaw}`),
    Buffer.from([0x89, 0x50, 0x4e, 0x47])
  );
});

test('sanitizeExtension enforces safe short extensions', () => {
  assert.equal(sanitizeExtension('image.PNG'), '.png');
  assert.equal(sanitizeExtension('icon.svg'), '.svg');
  assert.equal(sanitizeExtension('noext'), '.png');
  assert.equal(sanitizeExtension('weird.tar.gz', '.jpg'), '.gz');
});

test('sanitizeSvg removes script tags, inline handlers, and javascript hrefs', () => {
  const malicious = [
    '<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)">',
    '  <script>alert("xss")</script>',
    '  <a href="javascript:alert(2)"><rect width="10" height="10" onclick="evil()"/></a>',
    '  <circle cx="5" cy="5" r="4" fill="#4A90D9"/>',
    '</svg>'
  ].join('\n');

  const cleaned = sanitizeSvg(malicious);
  assert.doesNotMatch(cleaned, /<script/i);
  assert.doesNotMatch(cleaned, /onload\s*=/i);
  assert.doesNotMatch(cleaned, /onclick\s*=/i);
  assert.doesNotMatch(cleaned, /javascript:/i);
  assert.match(cleaned, /<circle cx="5" cy="5" r="4" fill="#4A90D9"\/>/);
});

test('cleanSvgMarkdownFence strips markdown fences cleanly', () => {
  const fenced = '```svg\n<svg viewBox="0 0 10 10"></svg>\n```';
  assert.equal(cleanSvgMarkdownFence(fenced), '<svg viewBox="0 0 10 10"></svg>');
});

test('getChromeCandidates returns platform-specific browser paths', () => {
  assert.ok(getChromeCandidates('win32').some((p) => p.endsWith('chrome.exe')));
  assert.ok(getChromeCandidates('darwin').some((p) => p.includes('Google Chrome.app')));
  assert.ok(getChromeCandidates('linux').some((p) => p.includes('chrome')));
});
