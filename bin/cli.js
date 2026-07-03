#!/usr/bin/env node
'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');

// 사용자가 등록한 아트 저장 위치. ASCIIKUN_DIR로 바꿀 수 있음(테스트/이전용).
const STORE = process.env.ASCIIKUN_DIR || path.join(os.homedir(), '.asciikun');
// 패키지에 기본 내장된 아트.
const BUNDLED = path.join(__dirname, '..', 'arts');

function artPath(name) {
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
      if (f.endsWith('.txt')) names.add(f.slice(0, -4));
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
  const words = String(text).split(/\s+/).filter(Boolean);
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
  console.log(bubble(q));
  if (p) process.stdout.write(fs.readFileSync(p, 'utf8'));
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
  const p = path.join(STORE, name + '.txt');
  if (!fs.existsSync(p)) {
    console.error(`내 아트에 '${name}' 없음.`);
    process.exit(1);
  }
  fs.unlinkSync(p);
  console.error(`삭제됨: ${name}`);
}

function help() {
  console.log(`asciikun — 내 아스키아트를 이름으로 저장하고 터미널에 뿌리는 툴

사용법:
  asciikun say [이름]           랜덤 명언 + 아트 출력 (fortune 느낌)
  asciikun <이름>              저장된 아트를 출력
  asciikun add <이름> [파일]    아트 등록 (파일 생략 시 stdin에서 읽음)
  asciikun addquote "명언"      명언 추가
  asciikun list                아트 목록
  asciikun remove <이름>        내가 등록한 아트 삭제

예시:
  asciikun say
  asciikun say cat
  asciikun add cat myart.txt
  cat myart.txt | asciikun add cat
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
  case 'remove':
  case 'rm':
    remove(rest[0]);
    break;
  default:
    show(cmd); // 그 외 인자는 아트 이름으로 취급
}
