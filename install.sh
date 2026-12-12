#!/bin/bash
# Vibe Learning：安装，或者更新到最新（Mac 和 Linux）。
#
#   curl -fsSL https://raw.githubusercontent.com/richtowndx/vibe-learning/main/install.sh | bash
#   或者：git clone https://github.com/richtowndx/vibe-learning <装到哪> && bash <装到哪>/install.sh
#       （有的网络连不上 raw.githubusercontent.com，用这个。从下载好的文件夹里运行，就装在那个文件夹；curl … | bash 时装到默认位置）
#
# 做的事：
#   1. 确认这台电脑上有能用的 AI 命令：pi、codex 或 claude，有一个就行（页面上的 AI 用哪个，serve.mjs 自己检测）
#   2. 把程序放到 ~/.claude/skills/vibe-learning/（它同时是一个 Claude Code skill，打 /vibe-learning 就能用；Pi 从 ~/.agents/skills/ 也能装）
#   3. 找一个 18 版以上的 Node；没有就下载官方的一份，只放在 ~/.vibe-learning/_node/，不动系统
#   4. 运行 setup.mjs：在「应用程序」里做 Vibe Learning 图标、桌面放一个快捷方式、打开首页
# 学习记录在 ~/.vibe-learning/，更新时不动。
#
# 测试用的环境变量（平时不用）：VIBE_LEARNING_SOURCE（从本地文件夹装，不下载）、VIBE_LEARNING_DIR（装到哪）、
# VIBE_LEARNING_HOME（数据目录）、VIBE_LEARNING_APP_DIR、VIBE_LEARNING_DESKTOP、VIBE_LEARNING_NO_OPEN、VIBE_LEARNING_NODE_DOWNLOAD
set -euo pipefail

# 整个脚本包在 main 里：用 curl … | bash 运行时，bash 先读完整个脚本再执行
main() {

  # 从哪个仓库下载程序（只在这个脚本不是从仓库里运行的时候用到，比如 curl … | bash）：默认是本仓库；
  # 别的 fork 改这里，或者用环境变量 VIBE_LEARNING_REPO 指定（写成 用户名/仓库名）
  REPO="${VIBE_LEARNING_REPO:-richtowndx/vibe-learning}"
  BRANCH="main"
  # 装到哪：这个脚本是从一个下载好的文件夹里运行的（旁边有 serve.mjs），又没说装到哪，就装在那个文件夹（更新也是这样）；
  # curl … | bash 时没有这样的文件夹，装到默认位置
  SELF=""
  if [ -n "${BASH_SOURCE[0]:-}" ]; then SELF="$(cd "$(dirname "${BASH_SOURCE[0]}")" 2>/dev/null && pwd || true)"; fi
  DIR="${VIBE_LEARNING_DIR:-$(if [ -n "$SELF" ] && [ -f "$SELF/serve.mjs" ]; then echo "$SELF"; else echo "$HOME/.claude/skills/vibe-learning"; fi)}"
  DATA="${VIBE_LEARNING_HOME:-$HOME/.vibe-learning}"
  NODE_MAJOR=22

  step() { printf '\n▶ %s\n' "$*"; }
  fail() { printf '\n✗ 没装好：%s\n' "$*" >&2; exit 1; }

  [ "$(uname -s)" = "Darwin" ] || [ "$(uname -s)" = "Linux" ] || fail "Vibe Learning 目前只支持 Mac 和 Linux。"

  # ---------- 1. AI 命令 ----------
  step "检查 AI 命令（pi、codex 或 claude，有一个就行）"
  FOUND=""
  for a in pi codex claude; do
    p="$(command -v "$a" 2>/dev/null || true)"
    if [ -z "$p" ]; then
      for c in "$HOME/.local/bin/$a" "$HOME/.claude/local/$a" /opt/homebrew/bin/$a /usr/local/bin/$a; do
        if [ -z "$p" ] && [ -x "$c" ]; then p="$c"; fi
      done
    fi
    if [ -n "$p" ]; then FOUND="$FOUND $a"; export PATH="$(dirname "$p"):$PATH"; fi
  done
  [ -n "$FOUND" ] || fail "这台电脑上找不到 pi、codex 或 claude。先装好其中一个并登录（Claude Code：https://claude.com/claude-code），再运行一次。"
  # 图标会记下现在的 PATH，确保里面有找到的命令
  echo "  找到了：$FOUND"

  # ---------- 2. 程序 ----------
  step "下载 Vibe Learning"
  mkdir -p "$(dirname "$DIR")"
  if [ -e "$DIR" ] && [ ! -f "$DIR/serve.mjs" ]; then
    fail "$DIR 已经有别的东西了（不是 Vibe Learning）。挪走它再运行一次。"
  fi
  can_git() { command -v git >/dev/null 2>&1 && { [ "$(uname -s)" != "Darwin" ] || /usr/bin/xcode-select -p >/dev/null 2>&1; }; }
  if [ -n "${VIBE_LEARNING_SOURCE:-}" ]; then
    mkdir -p "$DIR"
    rsync -a --delete --exclude .git --exclude local "$VIBE_LEARNING_SOURCE/" "$DIR/"
    echo "  从 $VIBE_LEARNING_SOURCE 复制好了"
  elif [ -d "$DIR/.git" ] && can_git; then
    git -C "$DIR" pull --ff-only --quiet || fail "$DIR 里的文件改过，没法自动更新。用 git 自己合并一下，或者删掉这个文件夹再装。"
    echo "  更新好了"
  elif [ ! -e "$DIR" ] && can_git; then
    git clone --quiet --depth 1 -b "$BRANCH" "https://github.com/$REPO.git" "$DIR" || fail "下载失败，看看网络（上 GitHub 要开代理的话，先打开代理）。"
    echo "  下载好了"
  else
    # 没有 git（新 Mac 上常见）：下载压缩包
    TMP="$(mktemp -d)"
    trap 'rm -rf "$TMP"' EXIT
    curl -fsSL "https://codeload.github.com/$REPO/tar.gz/refs/heads/$BRANCH" | tar -xz -C "$TMP" \
      || fail "下载失败，看看网络（上 GitHub 要开代理的话，先打开代理）。"
    SRC="$(find "$TMP" -mindepth 1 -maxdepth 1 -type d | head -n 1)"
    [ -f "$SRC/serve.mjs" ] || fail "下载下来的东西不对。"
    mkdir -p "$DIR"
    rsync -a --delete --exclude .git --exclude local "$SRC/" "$DIR/"
    echo "  下载好了"
  fi

  # ---------- 3. Node ----------
  step "检查 Node"
  node_ok() { [ -x "$1" ] && [ "$("$1" -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0)" -ge 18 ]; }
  NODE=""
  # VIBE_LEARNING_NODE_DOWNLOAD=1：测试用，不管有没有 Node 都下载一份
  if [ -z "${VIBE_LEARNING_NODE_DOWNLOAD:-}" ]; then
    for n in "$DATA/_node/bin/node" "$(command -v node 2>/dev/null || true)" /opt/homebrew/bin/node /usr/local/bin/node /usr/bin/node; do
      if [ -z "$NODE" ] && [ -n "$n" ] && node_ok "$n"; then NODE="$n"; fi
    done
  fi
  if [ -z "$NODE" ]; then
    case "$(uname -s)" in Darwin) OS=darwin ;; Linux) OS=linux ;; esac
    case "$(uname -m)" in arm64|aarch64) ARCH=arm64 ;; x86_64) ARCH=x64 ;; *) fail "不认识这台电脑的芯片：$(uname -m)" ;; esac
    # 校验码：Mac 用 shasum，Linux 用 sha256sum
    sha256() { if command -v sha256sum >/dev/null 2>&1; then sha256sum "$1" | awk '{print $1}'; else shasum -a 256 "$1" | awk '{print $1}'; fi; }
    TMPN="$(mktemp -d)"
    got=""
    # 官方源连不上时，换国内的镜像（内容一样，下面会对校验码）
    for base in "https://nodejs.org/dist/latest-v$NODE_MAJOR.x" "https://npmmirror.com/mirrors/node/latest-v$NODE_MAJOR.x"; do
      echo "  没有合适的 Node，从 $(echo "$base" | cut -d/ -f3) 下载一份（只给 Vibe Learning 用）"
      sums="$(curl -fsSL --retry 3 --retry-delay 2 --retry-all-errors --max-time 60 "$base/SHASUMS256.txt")" || continue
      file="$(printf '%s\n' "$sums" | awk -v a="-$OS-$ARCH.tar.gz" '$2 ~ a"$" {print $2; exit}')"
      want="$(printf '%s\n' "$sums" | awk -v f="$file" '$2 == f {print $1; exit}')"
      [ -n "$file" ] && [ -n "$want" ] || continue
      curl -fsSL --retry 3 --retry-delay 2 --retry-all-errors --max-time 900 -o "$TMPN/$file" "$base/$file" || continue
      [ "$(sha256 "$TMPN/$file")" = "$want" ] || { echo "  校验码对不上，换一个源"; continue; }
      got="$TMPN/$file"; break
    done
    [ -n "$got" ] || fail "Node 下载失败，看看网络。也可以自己从 https://nodejs.org 装好 Node，再运行一次。"
    rm -rf "$DATA/_node"; mkdir -p "$DATA/_node"
    tar -xzf "$got" -C "$DATA/_node" --strip-components 1
    rm -rf "$TMPN"
    NODE="$DATA/_node/bin/node"
    node_ok "$NODE" || fail "Node 装上了却运行不了：$NODE"
  fi
  echo "  用这个：${NODE}（$("$NODE" -v)）"

  # ---------- 4. 打开（Mac 上先做图标） ----------
  step "$([ "$(uname -s)" = "Darwin" ] && echo '做图标，打开首页' || echo '打开首页')"
  "$NODE" "$DIR/setup.mjs"
}

main "$@"
