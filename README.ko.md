<div align="center">

# asciikun

**내 아스키아트를 이름으로 저장하고, 랜덤 일본어 명언과 함께 터미널에 뿌려주는 작은 CLI.**

`cowsay` + `fortune` 느낌인데, 캐릭터는 내가 직접 넣는다.
<sub>(ascii + くん → 아스키군)</sub>

[![npm](https://img.shields.io/npm/v/asciikun?color=e8a25c&label=npm)](https://www.npmjs.com/package/asciikun)
[![node](https://img.shields.io/node/v/asciikun?color=7fb28a)](https://nodejs.org)
[![license](https://img.shields.io/npm/l/asciikun?color=c9bca9)](LICENSE)
[![zero deps](https://img.shields.io/badge/dependencies-0-1d1a17)](package.json)

[English](README.md) · 한국어

<img src="https://raw.githubusercontent.com/chromeheartz/asciikun/main/docs/demo.png" alt="asciikun say 는 기본 캐릭터 kun 위에 랜덤 명언 말풍선을, asciikun say neko 는 직접 등록한 고양이 위에 말풍선을 출력한다" width="760">

</div>

## 설치

```sh
npm install -g asciikun
```

의존성 없음. Node.js 14 이상.

## 사용법

| 명령 | 하는 일 |
|---|---|
| `asciikun say [이름]` | 랜덤 명언 말풍선 + 아트 (생략 시 `kun`) |
| `asciikun <이름>` | 저장된 아트만 출력 |
| `asciikun add <이름> [파일]` | 아트 등록 (파일 생략 시 stdin 에서 읽음) |
| `asciikun addquote "명언"` | 명언 추가 |
| `asciikun list` | 아트 목록 |
| `asciikun remove <이름>` | 내가 등록한 아트 삭제 |
| `asciikun get <아이디>/<이름>` | GitHub `<아이디>/asciikun-arts` 에서 아트 받기 |
| `asciikun get <아이디>` | 받을 수 있는 아트 목록 |

## 예시

```sh
# 랜덤 명언 보기 (칠 때마다 바뀜)
asciikun say

# 내 아스키아트 등록: 파일로
asciikun add neko neko.txt

# 파이프로도 등록 가능
cat neko.txt | asciikun add neko

# 붙여넣기로 등록 (아트 붙여넣고 Ctrl+D)
asciikun add neko

# 등록한 아트로 명언 출력
asciikun say neko

# 내 명언 추가
asciikun addquote "七転び八起き。"
```

일본어·한글 같은 전각 문자는 터미널에서 2칸을 차지하는데, 말풍선이 그 폭을 계산해서 테두리가 맞는다.

## 아트 받기

동물, 일본, 먹을 것 등 아트 20종이 [chromeheartz/asciikun-arts](https://github.com/chromeheartz/asciikun-arts) 에 있다.

```sh
asciikun get chromeheartz          # 목록 보기
asciikun get chromeheartz/daruma   # 하나 받기
asciikun say daruma
```

누구나 같은 방식으로 공유할 수 있다. `asciikun-arts` 라는 공개 저장소에 `arts/<이름>.txt` 를 두면 된다.
받은 내용의 터미널 제어문자는 지우고, 20KB 까지만 받으며, 같은 이름이 있으면 `--force` 없이는 덮어쓰지 않는다.

## 터미널 켤 때 자동으로 띄우기

셸 시작 파일 맨 밑에 한 줄 넣으면 새 터미널 열 때마다 나온다.

```sh
# ~/.zshrc (또는 ~/.bashrc)
asciikun say          # 랜덤 명언 + 기본 캐릭터
# asciikun say neko   # 특정 아트로 고정하고 싶으면
```

## 저장 위치

- 등록한 아트와 명언은 `~/.asciikun/` 에 저장된다.
- 환경변수 `ASCIIKUN_DIR` 로 위치를 바꿀 수 있다.
- 기본 내장 아트(`kun`)와 기본 명언은 패키지에 들어 있고, 건드리지 않는다.

## 개발

```sh
git clone https://github.com/chromeheartz/asciikun.git
cd asciikun
npm link     # 전역 asciikun 명령이 로컬 코드를 실행
npm test
```

버그 제보와 아이디어는 [Issues](https://github.com/chromeheartz/asciikun/issues) 에 남겨 주세요.

## License

[MIT](LICENSE)
