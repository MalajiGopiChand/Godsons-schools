import { scryptSync, randomBytes } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
if (process.stdin.isTTY) process.stdin.setRawMode(true);
let input = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => {
  input += chunk;
  if (/[\r\n]/.test(input)) {
    const { email, password } = JSON.parse(input.trim());
    const salt = randomBytes(24).toString('hex');
    const hash = scryptSync(password, salt, 64).toString('hex');
    mkdirSync('src/lib/cms', { recursive: true });
    writeFileSync(
      'src/lib/cms/bootstrap.ts',
      `import 'server-only';\nexport const INITIAL_ADMIN_EMAIL=${JSON.stringify(email)};\nexport const INITIAL_PASSWORD_HASH=${JSON.stringify(salt + ':' + hash)};\n`,
    );
    console.log('Initial credentials hashed; no plaintext password stored.');
    process.exit(0);
  }
});
console.log('Ready for bootstrap JSON on stdin (input is not echoed).');
