# asciikun 🐾

내 아스키아트를 이름으로 저장하고, 터미널에 뿌려주는 작은 CLI.
랜덤 일본어 명언까지 얹어주는 **cowsay + fortune** 느낌.

(ascii + くん → 아스키군)

```
 ________________
< 継続は力なり。 >
 ----------------
        ___
      /     \
     | -   - |
     |   ω   |    asciikun
      \  ▽  /
       \___/
      /|   |\
     " |   | "
       |___|
```

## 설치

```sh
npm install -g asciikun
```

## 사용법

```sh
asciikun say [이름]           # 랜덤 명언 + 아트 (fortune 느낌). 이름 생략 시 기본 캐릭터
asciikun <이름>              # 저장된 아트만 출력
asciikun add <이름> [파일]    # 아트 등록 (파일 생략 시 stdin에서 읽음)
asciikun addquote "명언"      # 명언 추가
asciikun list                # 아트 목록
asciikun remove <이름>        # 등록한 아트 삭제
```

## 예시

```sh
# 랜덤 명언 보기 (여러 번 치면 바뀜)
asciikun say

# 내 아스키아트 등록 — 파일로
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

## 터미널 켤 때 자동으로 띄우기

셸 시작 파일에 한 줄 넣으면 새 터미널 열 때마다 나와.

```sh
# ~/.zshrc (또는 ~/.bashrc) 맨 밑에
asciikun say          # 랜덤 명언 + 기본 캐릭터
# asciikun say neko   # 특정 아트로 고정하고 싶으면
```

## 저장 위치

- 등록한 아트 / 명언 → `~/.asciikun/`
- 환경변수 `ASCIIKUN_DIR` 로 위치 변경 가능

기본 내장 아트(`kun`)와 기본 명언은 패키지에 포함돼 있고, 사용자가 추가한 건
로컬(`~/.asciikun/`)에만 저장됨.

## License

MIT
