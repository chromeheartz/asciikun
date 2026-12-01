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

// addquote 후에도 명언 파일이 아트 목록에 섞이면 안 됨
assert(!run(['list']).split('\n').includes('quotes'), 'quotes.txt는 아트가 아님');

const fails = (args, input) => {
  try { run(args, input); return false; } catch { return true; }
};
assert(fails(['say', 'ghost']), '없는 아트로 say하면 실패해야 함');
assert(fails(['add', '../escape'], 'x'), '경로 탈출 이름은 거부');
assert(!fs.existsSync(path.join(tmp, '..', 'escape.txt')), '밖에 파일이 생기면 안 됨');
assert(fails(['add', 'x', path.join(tmp, 'nope.txt')]), '없는 파일 add는 실패');

// 띄어쓰기 없는 긴 명언도 말풍선 폭 안에서 줄바꿈
run(['addquote', 'あ'.repeat(60)]);
for (let i = 0; i < 80; i++) {
  const top = run(['say']).split('\n')[0];
  assert(top.length <= 44, '말풍선이 폭 40을 넘으면 안 됨: ' + top.length);
}

// get: 로컬 서버를 GitHub raw 대신 세워 네트워크 없이 검증
const http = require('http');
const { execFile } = require('child_process');
const files = {
  '/u/asciikun-arts/main/index.txt': 'neko  猫\n',
  '/u/asciikun-arts/main/arts/neko.txt': '\x1b[31m=^.^=\x1b[0m\r\n',
  '/u/asciikun-arts/main/arts/big.txt': 'x'.repeat(30 * 1024),
};
const server = http.createServer((req, res) => {
  const body = files[req.url];
  res.writeHead(body ? 200 : 404);
  res.end(body || '');
});
const runAsync = (args) =>
  new Promise((resolve) => {
    const e = { ...env, ASCIIKUN_ARTS_BASE: `http://127.0.0.1:${server.address().port}` };
    execFile('node', [cli, ...args], { env: e, encoding: 'utf8' }, (err, stdout) =>
      resolve({ ok: !err, stdout }));
  });

server.listen(0, '127.0.0.1', async () => {
  try {
    assert.strictEqual((await runAsync(['get', 'u'])).stdout, 'neko  猫\n', '아이디만 주면 목록');
    assert((await runAsync(['get', 'u/neko'])).ok, 'get 성공');
    assert.strictEqual(run(['neko']), '[31m=^.^=[0m\n', '제어문자(ESC, CR)는 지우고 저장');
    assert(!(await runAsync(['get', 'u/neko'])).ok, '이미 있으면 --force 없이 실패');
    assert((await runAsync(['get', 'u/neko', '--force'])).ok, '--force 면 덮어씀');
    assert(!(await runAsync(['get', 'u/nope'])).ok, '404 는 실패');
    assert(!(await runAsync(['get', 'u/big'])).ok, '20KB 초과는 실패');
    assert(!fs.existsSync(path.join(tmp, 'big.txt')), '실패한 받기는 파일을 남기지 않음');
    assert(!(await runAsync(['get', 'u/../x'])).ok, '경로 탈출 이름 거부');
    console.log('ok');
  } finally {
    server.close();
  }
});
