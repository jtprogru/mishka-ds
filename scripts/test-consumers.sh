#!/usr/bin/env bash
# Ревизии из MIGRATION.md. Никаких записей в рабочие каталоги потребителей.
set -euo pipefail
root=$(cd "$(dirname "$0")/.." && pwd)
work=$(mktemp -d "${TMPDIR:-/tmp}/mishka-consumers.XXXXXXXX")
work=$(cd "$work" && pwd -P)
trap 'rm -rf -- "$work"' EXIT
# Используем инструменты вызывающего процесса, не mise.toml из чужого клона.
export MISE_IGNORED_CONFIG_PATHS="$work"
export GIT_TERMINAL_PROMPT=0 PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 ASTRO_TELEMETRY_DISABLED=1
# В lock докладов публичная тема указана через git+ssh. Ключей в CI нет.
export GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=url.https://github.com/.insteadOf GIT_CONFIG_VALUE_0=ssh://git@github.com/

checkout() {
  local repo=$1 sha=$2 dir=${3:-$1}
  echo "==> $repo @ $sha"
  grep -Fq "github.com/jtprogru/$repo/blob/$sha/" "$root/MIGRATION.md" || {
    echo "$repo: ревизия не совпадает с MIGRATION.md" >&2; exit 1;
  }
  git init -q "$dir"
  git -C "$dir" fetch -q --depth=1 "https://github.com/jtprogru/$repo.git" "$sha"
  git -C "$dir" checkout -q --detach "$sha"
}

cd "$work"
checkout jtprog.ru 175052b496777ae8bc94107c0c2899459eb49513
checkout hugo-mishka "$(git -C jtprog.ru rev-parse HEAD:themes/mishka)" jtprog.ru/themes/mishka
(
  cd jtprog.ru
  theme=themes/mishka
  "$theme/scripts/sync-ds.sh" "$root"
  vendor=$theme/assets/css/vendor/mishka-ds
  for layer in tokens base components-shell components print-web; do
    cmp "$root/dist/styles/$layer.css" "$vendor/$layer.css"
  done
  cmp "$root/dist/styles/fonts-hugo.css" "$vendor/fonts.css"
  cmp "$root/dist/chroma/chroma.css" "$vendor/chroma.css"
  for config in mermaid-config.json mermaid-config.dark.json; do
    cmp "$root/dist/mermaid/$config" "$theme/assets/mermaid/$config"
  done
  bash scripts/cover-rasterize.sh
  python3 scripts/mermaid-prerender.py --check
  # Новая схема без пререндера проходит через настоящий runtime-шаблон Hugo.
  cp "$root/tests/consumers/post.md" content/posts/mishka-fixture.md
  printf 'params:\n  mermaidSrc: /mermaid/mermaid.esm.min.mjs\n' > fixture.yaml
  hugo --config hugo.yaml,fixture.yaml --baseURL / --minify
  mkdir -p public/mermaid
  archive=$(npm pack --silent --ignore-scripts mermaid@11.17.2)
  tar -xzf "$archive" -C public/mermaid --strip-components=2 package/dist/mermaid.esm.min.mjs package/dist/chunks/mermaid.esm.min
  node "$root/tests/consumers/check.mjs" hugo public
)

checkout savinmi.ru 409af27ec61a95c96b6b4e8929083ba7905e4d8d
(
  cd savinmi.ru
  git rev-parse HEAD:vendor/mishka-ds | grep -Fx efd11d52c50b1bdc3db3e4e2e3cebc86b9c140df
  cp -R "$root/dist" vendor/mishka-ds/
  bun install --frozen-lockfile
  bun run build
  node "$root/tests/consumers/check.mjs" astro dist
)

bear=9a4c3c5f7e14d45c8e0eaa21fc34c2dd94afef93
checkout slidev-theme-bear "$bear"
MISHKA_DS="$root" node slidev-theme-bear/scripts/sync-brand.mjs
for file in mark logo mascot favicon-light favicon-dark; do
  cmp "$root/brand/$file.svg" "slidev-theme-bear/public/brand/$file.svg"
done
checkout cyber-model-infosys 03297d67c94c93017f705514b6111847f6141d30
checkout pkbd a9a298c755a8204ccca70a8feac9eb324c613624
for deck in cyber-model-infosys pkbd; do
  (
    cd "$deck"
    echo "==> Slidev: $deck"
    node -p "require('./package-lock.json').packages['node_modules/slidev-theme-bear'].resolved" | grep -F "#$bear"
    npm ci --no-audit --no-fund
    # Slidev читает установленную тему, не соседний клон.
    theme=node_modules/slidev-theme-bear
    cp ../slidev-theme-bear/components/brandAssets.ts "$theme/components/"
    cp -R ../slidev-theme-bear/public/brand/. "$theme/public/brand/"
    npm run build
    node "$root/tests/consumers/check.mjs" "$deck" dist
  )
done

# Отдельный доклад без локальных стилей и setup потребителя, на том же lock.
mkdir engineering
cd engineering
ln -s ../cyber-model-infosys/node_modules node_modules
cp "$root/skills/mishka-deck/examples/engineering.md" "$root"/dist/mermaid/*.json .
node_modules/.bin/slidev build engineering.md
node "$root/tests/consumers/check.mjs" engineering dist
