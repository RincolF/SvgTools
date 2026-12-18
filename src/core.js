'use strict';

const path = require('path');

const MIME_MAP = Object.freeze({
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  gif: 'image/gif',
  webp: 'image/webp',
  bmp: 'image/bmp',
  svg: 'image/svg+xml'
});

/**
 * Allow only http(s) URLs when delegating to an external browser.
 * Prevents file://, custom OS protocol handlers, or command injection via URLs.
 */
function isAllowedExternalUrl(rawUrl) {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) {
    return false;
  }
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch (_) {
    return false;
  }
}

/**
 * Resolve a direct child folder under basePath while blocking path traversal.
 */
function resolveSafeFolderPath(basePath, folderName) {
  if (typeof basePath !== 'string' || !basePath.trim()) {
    throw new Error('Invalid base path');
  }
  const normalizedName = String(folderName ?? '').trim();
  if (
    !normalizedName ||
    normalizedName === '.' ||
    normalizedName === '..' ||
    normalizedName.includes('/') ||
    normalizedName.includes('\\') ||
    normalizedName.includes('\0')
  ) {
    throw new Error('Invalid folder name');
  }
  const resolvedBase = path.resolve(basePath);
  const resolvedTarget = path.resolve(resolvedBase, normalizedName);
  const relative = path.relative(resolvedBase, resolvedTarget);
  if (!relative || relative.startsWith('..') || path.isAbsolute(relative)) {
    throw new Error('Folder path escapes base directory');
  }
  return resolvedTarget;
}

/**
 * Return the MIME type for supported image formats.
 */
function getMimeType(filePath) {
  if (typeof filePath !== 'string') {
    return 'application/octet-stream';
  }
  const ext = path.extname(filePath).slice(1).toLowerCase();
  return MIME_MAP[ext] || 'application/octet-stream';
}

/**
 * Decode a data URL (or raw base64 string) into a Buffer.
 * Supports subtypes with punctuation such as image/svg+xml.
 */
function decodeDataUrlBase64(dataUrl) {
  if (typeof dataUrl !== 'string') {
    throw new Error('Invalid image payload');
  }
  const stripped = dataUrl.replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/i, '');
  return Buffer.from(stripped, 'base64');
}

/**
 * Sanitize a file extension for output filenames.
 */
function sanitizeExtension(fileName, fallback = '.png') {
  if (typeof fileName !== 'string') return fallback;
  const ext = path.extname(fileName).toLowerCase();
  return /^\.[a-z0-9]{1,8}$/.test(ext) ? ext : fallback;
}

/**
 * Sanitize untrusted SVG markup before live preview or canvas rasterization.
 * Strips <script> blocks, inline on* event handlers, and javascript:/vbscript: URLs.
 */
function sanitizeSvg(svgCode) {
  if (typeof svgCode !== 'string') return '';
  return svgCode
    .replace(/<script\b[\s\S]*?<\/script\s*>/gi, '')
    .replace(/<script\b[^>]*\/?>/gi, '')
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|xlink:href)\s*=\s*("|')\s*(?:javascript|vbscript):[\s\S]*?\2/gi, '$1=$2#$2');
}

/**
 * Strip trailing markdown code fences from pasted LLM SVG output.
 */
function cleanSvgMarkdownFence(text) {
  if (typeof text !== 'string') return '';
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  if (lines.length > 0 && /^```[a-zA-Z0-9_-]*\s*$/.test(lines[0].trim())) {
    lines.shift();
  }
  if (lines.length > 0 && lines[lines.length - 1].trim() === '```') {
    lines.pop();
    if (lines.length > 0 && lines[lines.length - 1].trim() === '') {
      lines.pop();
    }
  }
  return lines.join('\n');
}

/**
 * Platform-aware candidate executable paths for Google Chrome.
 */
function getChromeCandidates(platform = process.platform) {
  if (platform === 'win32') {
    return [
      'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe'
    ];
  }
  if (platform === 'darwin') {
    return ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'];
  }
  return ['/usr/bin/google-chrome', '/usr/bin/chromium-browser', '/usr/bin/chromium'];
}

module.exports = {
  MIME_MAP,
  isAllowedExternalUrl,
  resolveSafeFolderPath,
  getMimeType,
  decodeDataUrlBase64,
  sanitizeExtension,
  sanitizeSvg,
  cleanSvgMarkdownFence,
  getChromeCandidates
};
