'use strict';
const fs = require('fs');
const path = require('path');
const { globSync } = require('glob');

function sync(patterns, options = {}) {
  const { cwd = process.cwd(), dryRun = false, force = false, dot = false, ignore = [] } = options;
  const list = (Array.isArray(patterns) ? patterns : [patterns]).filter(Boolean);
  const include = list.filter((p) => !p.startsWith('!'));
  const negated = list.filter((p) => p.startsWith('!')).map((p) => p.slice(1));
  const root = path.resolve(cwd);
  const files = globSync(include, {
    cwd: root,
    dot,
    absolute: true,
    ignore: [...ignore, ...negated],
  }).sort((a, b) => b.length - a.length);

  const deleted = [];
  for (const file of files) {
    const rel = path.relative(process.cwd(), file);
    const outside = rel === '' || rel === '..' || rel.startsWith('..' + path.sep) || path.isAbsolute(rel);
    if (!force && outside) {
      throw new Error('Cannot delete files/folders outside the current working directory. Can be overridden with the `force` option.');
    }
    if (!dryRun) fs.rmSync(file, { recursive: true, force: true });
    deleted.push(file);
  }
  return deleted;
}

module.exports = async (patterns, options) => sync(patterns, options);
module.exports.sync = sync;
