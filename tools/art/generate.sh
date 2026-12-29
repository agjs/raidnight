#!/bin/sh
# Generates or edits a raster image through Codex's built-in image_gen tool, which runs on the
# ChatGPT login: no API key. Reads: the prompt file and any reference images. Writes: the output PNG you name (its folder is created if missing).
#
#   tools/art/generate.sh <out.png> <prompt.txt> [image...]
#
# Every image is attached to the prompt; the prompt says which is the style reference and which
# (if any) is the edit target. Codex works in a scratch directory; the result is copied to <out.png>.
set -eu

if [ "$#" -lt 2 ]; then
  echo "usage: $0 <out.png> <prompt.txt> [image...]" >&2
  exit 2
fi

out=$1
prompt_file=$2
shift 2

# Override with CODEX_IMAGE_MODEL if this model is retired for ChatGPT logins.
model=${CODEX_IMAGE_MODEL:-gpt-5.6-luna}
sandbox=${CODEX_SANDBOX:-workspace-write}
work=$(mktemp -d "${TMPDIR:-/tmp}/raid-art.XXXXXX")
trap 'rm -rf "$work"' EXIT

attach=""
for image in "$@"; do
  cp "$image" "$work/"
  attach="$attach -i $(basename "$image")"
done

prompt="$(cat "$prompt_file")

Use your imagegen skill with the built-in image_gen tool (not the CLI).
Save the final PNG in the current directory as result.png and print its path."

# -i takes several files, so the prompt goes after --. Codex reads stdin when it is open, so
# close it or the run waits forever.
# shellcheck disable=SC2086
(cd "$work" && codex exec -m "$model" --skip-git-repo-check -s "$sandbox" \
  -C "$work" $attach -- "$prompt" </dev/null >codex.log 2>&1) || {
  tail -20 "$work/codex.log" >&2
  exit 1
}

if [ ! -f "$work/result.png" ]; then
  echo "Codex finished without result.png:" >&2
  tail -20 "$work/codex.log" >&2
  exit 1
fi

mkdir -p "$(dirname "$out")"
cp "$work/result.png" "$out"
echo "$out"
