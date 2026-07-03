'use strict';
// add -> show -> list -> remove 왕복이 깨지면 실패하는 최소 체크.
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const assert = require('assert');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'asciikun-'));
const env = { ...process.env, ASCIIKUN_DIR: tmp };
const cli = path.join(__dirname, 'bin', 'cli.js');
const run = (args, input) =>
  execFileSync('node', [cli, ...args], { input, env, encoding: 'utf8' });

run(['add', 'cat'], 'meow\n'); // stdin으로 등록
assert.strictEqual(run(['cat']), 'meow\n', 'show가 저장 내용을 그대로 내야 함');
assert(run(['list']).includes('cat'), 'list에 cat 있어야 함');
assert(run(['list']).includes('kun'), '내장 아트 kun도 보여야 함');
run(['remove', 'cat']);
assert(!run(['list']).includes('cat'), 'remove 후 cat 없어야 함');

// say: 말풍선 + 아트가 나와야 함
const said = run(['say']);
assert(said.includes('___') && said.includes('asciikun'), 'say는 명언 말풍선과 아트를 내야 함');
run(['addquote', 'テスト名言。']);
let found = false;
for (let i = 0; i < 50 && !found; i++) found = run(['say']).includes('テスト名言。');
assert(found, '추가한 명언이 랜덤 출력에 나와야 함');

console.log('ok');
