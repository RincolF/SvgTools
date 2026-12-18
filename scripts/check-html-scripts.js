'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const htmlFiles = ['renderer.html', 'editor.html'];

for (const relFile of htmlFiles) {
  const fullPath = path.join(root, relFile);
  const html = fs.readFileSync(fullPath, 'utf8');
  const matches = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
  if (matches.length === 0) {
    throw new Error(`No <script> block found in ${relFile}`);
  }
  matches.forEach((match, idx) => {
    new vm.Script(match[1], { filename: `${relFile}#script-${idx}` });
  });
  console.log(`OK: ${relFile} (${matches.length} script block(s) parsed cleanly)`);
}
