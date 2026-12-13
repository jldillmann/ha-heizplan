#!/usr/bin/env bash
# Print the section "## [<version>]" of CHANGELOG.md (without its heading).
# Fails if the section is missing or holds nothing but headings and blank lines.
set -euo pipefail

version="${1:?usage: changelog-section.sh <version> [changelog]}"
changelog="${2:-CHANGELOG.md}"

section="$(awk -v heading="## [${version}]" '
  index($0, "## [") == 1 { if (found) exit; if (index($0, heading) == 1) { found = 1; next } }
  found && /^\[[^]]+\]: / { exit }  # link definitions at the end of the file
  found { print }
' "$changelog")"

# drop leading and trailing blank lines
section="$(printf '%s\n' "$section" | sed -e '/./,$!d' | sed -e ':a' -e '/^\n*$/{$d;N;ba' -e '}')"
# a section of only headings (### Hinzugefügt) and blank lines counts as empty
if ! printf '%s\n' "$section" | grep -v '^#' | grep -q '[^[:space:]]'; then
  echo "::error::CHANGELOG.md has no (or an empty) section \"## [${version}]\"." >&2
  exit 1
fi
printf '%s\n' "$section"
