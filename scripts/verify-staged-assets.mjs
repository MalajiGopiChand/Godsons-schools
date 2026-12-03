import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const staged = execFileSync('git', ['ls-files', '--stage', '-z', 'public'], { encoding: 'utf8' })
  .split('\0')
  .filter(Boolean);
const failures = [];
for (const entry of staged) {
  const [, expected, , file] = entry.split(/[\t ]/);
  const bytes = readFileSync(file);
  const actual = createHash('sha1')
    .update('blob ' + bytes.length + '\0')
    .update(bytes)
    .digest('hex');
  if (actual !== expected) failures.push(file);
}
const result = { publicAssetsChecked: staged.length, byteDifferences: failures };
writeFileSync('docs/git-asset-verification.json', JSON.stringify(result, null, 2) + '\n');
console.log(result);
if (failures.length) process.exitCode = 1;
