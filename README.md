<div align="center">

# asciikun

**Save your ASCII art by name. Print it in the terminal with a random Japanese proverb.**

Think `cowsay` + `fortune`, but with your own characters.
<sub>(ascii + くん, "kun", a friendly Japanese suffix)</sub>

[![npm](https://img.shields.io/npm/v/asciikun?color=e8a25c&label=npm)](https://www.npmjs.com/package/asciikun)
[![node](https://img.shields.io/node/v/asciikun?color=7fb28a)](https://nodejs.org)
[![license](https://img.shields.io/npm/l/asciikun?color=c9bca9)](LICENSE)
[![zero deps](https://img.shields.io/badge/dependencies-0-1d1a17)](package.json)

English · [한국어](README.ko.md)

<img src="https://raw.githubusercontent.com/chromeheartz/asciikun/main/docs/demo.png" alt="asciikun say prints a random proverb in a speech bubble above the built-in kun character, and asciikun say neko does the same with a custom cat" width="760">

</div>

## Install

```sh
npm install -g asciikun
```

No dependencies. Node.js 14 or newer.

## Usage

| Command | What it does |
|---|---|
| `asciikun say [name]` | Random proverb in a speech bubble + art (default: `kun`) |
| `asciikun <name>` | Print a saved art |
| `asciikun add <name> [file]` | Save an art (reads stdin when no file is given) |
| `asciikun addquote "text"` | Add your own proverb |
| `asciikun list` | List all arts |
| `asciikun remove <name>` | Delete an art you added |
| `asciikun get <id>/<name>` | Download an art from `<id>/asciikun-arts` on GitHub |
| `asciikun get <id>` | List the arts you can download |

## Examples

```sh
# A new proverb every time
asciikun say

# Save your art from a file
asciikun add neko neko.txt

# ...or from a pipe
cat neko.txt | asciikun add neko

# ...or paste it in, then press Ctrl+D
asciikun add neko

# Use your art with a proverb
asciikun say neko

# Add your own proverb
asciikun addquote "七転び八起き。"
```

Full-width characters (Japanese, Korean, Chinese) take two columns in the terminal,
and the speech bubble is sized for that, so the borders line up.

## Get more arts

20 ready-made arts (animals, Japan, food) live in [chromeheartz/asciikun-arts](https://github.com/chromeheartz/asciikun-arts).

```sh
asciikun get chromeheartz          # list them
asciikun get chromeheartz/daruma   # download one
asciikun say daruma
```

Anyone can share arts the same way: make a public `asciikun-arts` repo with `arts/<name>.txt` files.
Downloads strip terminal control characters, are capped at 20KB, and never overwrite an existing art unless you pass `--force`.

## Greet yourself in every new terminal

Add one line to the end of your shell config:

```sh
# ~/.zshrc or ~/.bashrc
asciikun say          # random proverb + kun
# asciikun say neko   # or always use your own art
```

## Where things are stored

- Your arts and proverbs live in `~/.asciikun/`.
- Set `ASCIIKUN_DIR` to store them somewhere else.
- The built-in `kun` art and the default proverbs ship with the package and are never modified.

## Development

```sh
git clone https://github.com/chromeheartz/asciikun.git
cd asciikun
npm link     # the global `asciikun` now runs your local code
npm test
```

Bug reports and ideas are welcome in [Issues](https://github.com/chromeheartz/asciikun/issues).

## License

[MIT](LICENSE)
