#!/usr/bin/env node
'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');

// 사용자가 등록한 아트 저장 위치. ASCIIKUN_DIR로 바꿀 수 있음(테스트/이전용).
const STORE = process.env.ASCIIKUN_DIR || path.join(os.homedir(), '.asciikun');
// 패키지에 기본 내장된 아트.
const BUNDLED = path.join(__dirname, '..', 'arts');
// `get` 이 아트를 받는 곳: <user>/asciikun-arts 저장소의 raw 주소. 테스트에서만 바꿈.
const ARTS_BASE = process.env.ASCIIKUN_ARTS_BASE || 'https://raw.githubusercontent.com';
const MAX_ART_BYTES = 20 * 1024;
// 명언 파일이 아트와 같은 폴더에 있어서 아트 이름으로는 못 씀.
const RESERVED = 'quotes';

// `asciikun say | head` 처럼 파이프가 먼저 닫혀도 스택트레이스 없이 종료.
process.stdout.on('error', (e) => {
  if (e.code === 'EPIPE') process.exit(0);
  throw e;
});

// 경로 구분자/점으로 시작하는 이름을 막아 ~/.asciikun 밖에 쓰거나 지우는 걸 방지.
function checkName(name) {
  if (!name || !/^[^/\\.][^/\\]*$/.test(name) || name === RESERVED) {
    console.error(`쓸 수 없는 이름: '${name || ''}' (/, \\, 맨 앞 '.', '${RESERVED}' 불가)`);
    process.exit(1);
  }
}

function artPath(name) {
  if (name === RESERVED) return null;
  for (const dir of [STORE, BUNDLED]) {
    const p = path.join(dir, name + '.txt');
    if (fs.existsSync(p)) return p;
  }
  return null;
}

function list() {
  const names = new Set();
  for (const dir of [BUNDLED, STORE]) {
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir)) {
      if (f.endsWith('.txt') && f !== RESERVED + '.txt') names.add(f.slice(0, -4));
    }
  }
  return [...names].sort();
}

function show(name) {
  const p = artPath(name);
  if (!p) {
    console.error(`아트 '${name}' 없음. \`asciikun list\` 로 확인.`);
    process.exit(1);
  }
  process.stdout.write(fs.readFileSync(p, 'utf8'));
}

function add(name, file) {
  if (!name) {
    console.error('사용법: asciikun add <이름> [파일]   (파일 생략 시 stdin)');
    process.exit(1);
  }
  checkName(name);
  if (file && !fs.existsSync(file)) {
    console.error(`파일 없음: ${file}`);
    process.exit(1);
  }
  const data = file ? fs.readFileSync(file, 'utf8') : fs.readFileSync(0, 'utf8');
  fs.mkdirSync(STORE, { recursive: true });
  fs.writeFileSync(path.join(STORE, name + '.txt'), data);
  console.error(`저장됨: ${name}  (asciikun ${name})`);
}

function quotes() {
  const out = [];
  for (const p of [path.join(__dirname, '..', 'quotes.txt'), path.join(STORE, 'quotes.txt')]) {
    if (!fs.existsSync(p)) continue;
    for (const line of fs.readFileSync(p, 'utf8').split('\n')) {
      const t = line.trim();
      if (t && !t.startsWith('#')) out.push(t);
    }
  }
  return out;
}

// 전각(CJK 등) 문자는 터미널에서 2칸을 차지 → 표시폭 기준으로 계산.
const isWide = (c) =>
  /[ᄀ-ᅟ⺀-꓏가-힣豈-﫿︰-﹏＀-｠￠-￦]/.test(c);
const dw = (s) => [...s].reduce((n, c) => n + (isWide(c) ? 2 : 1), 0);
const padTo = (s, target) => s + ' '.repeat(target - dw(s));

// cowsay식 말풍선.
function bubble(text, width = 40) {
  // 띄어쓰기 없는 일본어처럼 한 단어가 폭을 넘으면 글자 단위로 자름.
  const words = [];
  for (const w of String(text).split(/\s+/).filter(Boolean)) {
    let chunk = '';
    for (const c of w) {
      if (chunk && dw(chunk) + dw(c) > width) {
        words.push(chunk);
        chunk = '';
      }
      chunk += c;
    }
    words.push(chunk);
  }
  const lines = [];
  let line = '';
  for (const w of words) {
    if (line && dw(line) + 1 + dw(w) > width) {
      lines.push(line);
      line = w;
    } else {
      line = line ? line + ' ' + w : w;
    }
  }
  if (line || !lines.length) lines.push(line);

  const max = Math.max(...lines.map(dw));
  const top = ' ' + '_'.repeat(max + 2);
  const bot = ' ' + '-'.repeat(max + 2);
  const body =
    lines.length === 1
      ? `< ${padTo(lines[0], max)} >`
      : lines
          .map((l, i) => {
            const [a, b] = i === 0 ? ['/', '\\'] : i === lines.length - 1 ? ['\\', '/'] : ['|', '|'];
            return `${a} ${padTo(l, max)} ${b}`;
          })
          .join('\n');
  return `${top}\n${body}\n${bot}`;
}

// fortune + cowsay: 랜덤 명언 + 아트.
function say(name) {
  const qs = quotes();
  if (!qs.length) {
    console.error('명언이 없어. quotes.txt 확인.');
    process.exit(1);
  }
  const q = qs[Math.floor(Math.random() * qs.length)];
  const p = artPath(name || 'kun');
  if (!p) {
    console.error(`아트 '${name}' 없음. \`asciikun list\` 로 확인.`);
    process.exit(1);
  }
  console.log(bubble(q));
  process.stdout.write(fs.readFileSync(p, 'utf8'));
}

function addquote(text) {
  if (!text) {
    console.error('사용법: asciikun addquote "명언"');
    process.exit(1);
  }
  fs.mkdirSync(STORE, { recursive: true });
  fs.appendFileSync(path.join(STORE, 'quotes.txt'), text + '\n');
  console.error('명언 추가됨.');
}

function remove(name) {
  checkName(name);
  const p = path.join(STORE, name + '.txt');
  if (!fs.existsSync(p)) {
    console.error(`내 아트에 '${name}' 없음.`);
    process.exit(1);
  }
  fs.unlinkSync(p);
  console.error(`삭제됨: ${name}`);
}

// https.get 사용 (Node 14 지원 위해 fetch 대신). 200 외 응답, 크기 초과, 10초 무응답은 실패.
function download(url) {
  return new Promise((resolve, reject) => {
    const lib = url.startsWith('http:') ? require('http') : require('https');
    const req = lib.get(url, { timeout: 10000 }, (res) => {
      if (res.statusCode !== 200) {
        res.resume();
        reject(new Error(res.statusCode === 404 ? '찾을 수 없음 (404)' : `HTTP ${res.statusCode}`));
        return;
      }
      const chunks = [];
      let size = 0;
      res.on('data', (c) => {
        size += c.length;
        if (size > MAX_ART_BYTES) req.destroy(new Error('20KB 초과'));
        else chunks.push(c);
      });
      res.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    });
    req.on('timeout', () => req.destroy(new Error('응답 없음 (10초)')));
    req.on('error', reject);
  });
}

// 남이 쓴 텍스트를 터미널에 찍으므로 ESC 등 제어문자는 지운다(줄바꿈·탭만 남김).
const clean = (s) => s.replace(/\r\n?/g, '\n').replace(/[\x00-\x08\x0b-\x1f\x7f-\x9f]/g, '');

async function get(spec, force) {
  const m = /^([A-Za-z0-9-]+)(?:\/(.+))?$/.exec(spec || '');
  if (!m) {
    console.error('사용법: asciikun get <github아이디>[/<이름>] [--force]');
    process.exit(1);
  }
  const [, user, name] = m;
  const repo = `${ARTS_BASE}/${user}/asciikun-arts/main`;
  try {
    if (!name) {
      process.stdout.write(clean(await download(`${repo}/index.txt`)));
      return;
    }
    checkName(name);
    const dest = path.join(STORE, name + '.txt');
    if (fs.existsSync(dest) && !force) {
      console.error(`이미 있음: ${name}. 덮어쓰려면 --force`);
      process.exit(1);
    }
    const url = `${repo}/arts/${encodeURIComponent(name)}.txt`;
    console.error(`받는 중  ${url}`);
    const data = clean(await download(url));
    if (!data.trim()) throw new Error('빈 파일');
    fs.mkdirSync(STORE, { recursive: true });
    fs.writeFileSync(dest, data);
    console.error(`저장됨: ${name}  (asciikun say ${name})`);
  } catch (e) {
    console.error(`받기 실패: ${e.message}`);
    process.exit(1);
  }
}

function help() {
  console.log(`asciikun: 내 아스키아트를 이름으로 저장하고 터미널에 뿌리는 툴

사용법:
  asciikun say [이름]           랜덤 명언 + 아트 출력 (fortune 느낌)
  asciikun <이름>              저장된 아트를 출력
  asciikun add <이름> [파일]    아트 등록 (파일 생략 시 stdin에서 읽음)
  asciikun addquote "명언"      명언 추가
  asciikun list                아트 목록
  asciikun remove <이름>        내가 등록한 아트 삭제
  asciikun get <아이디>/<이름>  GitHub <아이디>/asciikun-arts 에서 아트 받기
  asciikun get <아이디>         받을 수 있는 아트 목록

예시:
  asciikun say
  asciikun say cat
  asciikun add cat myart.txt
  cat myart.txt | asciikun add cat
  asciikun get chromeheartz/daruma
`);
}

const [cmd, ...rest] = process.argv.slice(2);

switch (cmd) {
  case undefined:
  case 'help':
  case '-h':
  case '--help':
    help();
    break;
  case 'list':
  case 'ls':
    console.log(list().join('\n'));
    break;
  case 'say':
    say(rest[0]);
    break;
  case 'add':
    add(rest[0], rest[1]);
    break;
  case 'addquote':
    addquote(rest[0]);
    break;
  case 'get':
    get(rest.find((a) => a !== '--force'), rest.includes('--force'));
    break;
  case 'remove':
  case 'rm':
    remove(rest[0]);
    break;
  default:
    show(cmd); // 그 외 인자는 아트 이름으로 취급
}
