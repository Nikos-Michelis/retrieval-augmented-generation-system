#!/usr/bin/env bash
# Creates the tickets of docs/tickets as GitHub issues, on a GitHub Project board.
# Run it from the project root, in Git Bash. Needs the GitHub CLI:
#   gh auth login && gh auth refresh -s project
# Safe to run again: it only adds what is missing and never changes an issue that exists.
set -euo pipefail

PROJECT="${PROJECT:-RAG PDF search}"
TICKETS=docs/tickets

fail() { echo "ERROR: $*" >&2; exit 1; }
field() { sed -nE "s/^\| \*\*$2\*\* \| (.*) \|$/\1/p" <<<"$1"; }        # one row of a ticket's table

command -v gh >/dev/null || fail "GitHub CLI not found. Install it: winget install GitHub.cli"
ls $TICKETS/RAG-*.md >/dev/null 2>&1 || fail "Run this from the project root"
gh auth status >/dev/null 2>&1 || fail "Not signed in. Run: gh auth login"

REPO=$(gh repo view --json nameWithOwner --jq .nameWithOwner)
VISIBILITY=$(gh repo view --json visibility --jq .visibility)
OWNER=${REPO%%/*}
gh project list --owner "$OWNER" >/dev/null 2>&1 || fail "No access to projects. Run: gh auth refresh -s project"

echo "Repository: $REPO ($VISIBILITY)"
echo "Project:    $PROJECT"
read -rp "Create the missing tickets there? [y/N] " answer
[[ $answer == [yY] ]] || exit 0

echo "1/4 Labels and milestones"
label() { gh label create "$1" --repo "$REPO" --color "$2" --force >/dev/null; }
label bug d73a4a; label story 0e8a16; label task 1d76db; label optional cccccc
for c in doc-api-search doc-worker-ingestion doc-func-reconciler doc-func-notifications doc-web-ui infrastructure; do
  label "$c" c5def5
done
MILESTONES=$(gh api "repos/$REPO/milestones?state=all&per_page=100" --jq '.[].title')
while IFS= read -r epic; do
  grep -qxF "$epic" <<<"$MILESTONES" || gh api "repos/$REPO/milestones" -f title="$epic" >/dev/null
done < <(cat $TICKETS/RAG-*.md | tr -d '\r' | sed -nE 's/^\| \*\*Epic\*\* \| (.*) \|$/\1/p' | sort -u)

echo "2/4 Project"
project_number() {
  gh project list --owner "$OWNER" --limit 100 --format json --jq '.projects[] | "\(.number)\t\(.title)"' |
    awk -F'\t' -v t="$PROJECT" '$2 == t && !n { n = $1 } END { print n }'
}
NUMBER=$(project_number)
if [[ -z $NUMBER ]]; then
  gh project create --owner "$OWNER" --title "$PROJECT" >/dev/null
  NUMBER=$(project_number)
fi
gh project link "$NUMBER" --owner "$OWNER" --repo "$REPO" >/dev/null 2>&1 || true    # already linked
PROJECT_ID=$(gh project view "$NUMBER" --owner "$OWNER" --format json --jq .id)
STATUS_ID=$(gh project field-list "$NUMBER" --owner "$OWNER" --format json --jq '.fields[] | select(.name == "Status") | .id')
OPTIONS=$(gh project field-list "$NUMBER" --owner "$OWNER" --format json \
  --jq '.fields[] | select(.name == "Status") | .options[] | "\(.name | ascii_downcase | gsub(" "; ""))\t\(.id)"')
ON_BOARD=$(gh project item-list "$NUMBER" --owner "$OWNER" --limit 500 --format json --jq '.items[].content.url')

echo "3/4 Tickets"
declare -A ISSUE                                                    # RAG-03 -> issue number
while IFS=$'\t' read -r number title; do
  [[ $title =~ ^(RAG-[0-9]+): ]] && ISSUE[${BASH_REMATCH[1]}]=$number
done < <(gh issue list --repo "$REPO" --state all --limit 1000 --json number,title --jq '.[] | "\(.number)\t\(.title)"')

for file in $TICKETS/RAG-*.md; do
  text=$(tr -d '\r' <"$file")
  title=$(sed -n '1s/^# //p' <<<"$text")
  key=${title%%:*}

  if [[ -z ${ISSUE[$key]:-} ]]; then
    links=()                                                        # link to an issue, or just the key
    for k in "${!ISSUE[@]}"; do links+=(-e "s/\[$k\]\([^)]*\)/#${ISSUE[$k]}/g"); done
    links+=(-e 's/\[(RAG-[0-9]+)\]\([^)]*\)/\1/g')
    body=$({ echo "**Blocked by:** $(field "$text" "Blocked by")"; echo; sed -n '/^## /,$p' <<<"$text"; } | sed -E "${links[@]}")

    labels=$(field "$text" Type | tr '[:upper:]' '[:lower:]'),$(field "$text" Component | sed 's/, /,/g')
    [[ $(field "$text" Priority) == Optional ]] && labels+=,optional
    url=$(gh issue create --repo "$REPO" --title "$title" --label "$labels" \
      --milestone "$(field "$text" Epic)" --body-file - <<<"$body")
    ISSUE[$key]=${url##*/}
    echo "  created  #${ISSUE[$key]}  $title"
    sleep 1                                                         # GitHub limits fast creation
  else
    echo "  exists   #${ISSUE[$key]}  $title"
  fi

  url="https://github.com/$REPO/issues/${ISSUE[$key]}"
  if ! grep -qxF "$url" <<<"$ON_BOARD"; then
    item=$(gh project item-add "$NUMBER" --owner "$OWNER" --url "$url" --format json --jq .id)
    status=$(field "$text" Status | tr '[:upper:]' '[:lower:]' | tr -d ' ')
    option=$(awk -F'\t' -v s="$status" '$1 == s { print $2 }' <<<"$OPTIONS")
    [[ -z $option ]] || gh project item-edit --id "$item" --project-id "$PROJECT_ID" \
      --field-id "$STATUS_ID" --single-select-option-id "$option" >/dev/null
  fi
done

echo "4/4 Blocked by"
for file in $TICKETS/RAG-*.md; do
  text=$(tr -d '\r' <"$file")
  key=$(sed -nE '1s/^# (RAG-[0-9]+):.*/\1/p' <<<"$text")
  blockers=$(field "$text" "Blocked by" | grep -oE '\[RAG-[0-9]+\]' | tr -d '[]' || true)
  [[ -n $blockers ]] || continue
  path="repos/$REPO/issues/${ISSUE[$key]}/dependencies/blocked_by"
  present=$(gh api "$path" --jq '.[].number' 2>/dev/null || true)
  for b in $blockers; do
    grep -qx "${ISSUE[$b]}" <<<"$present" && continue
    id=$(gh api "repos/$REPO/issues/${ISSUE[$b]}" --jq .id)
    gh api "$path" -F issue_id="$id" >/dev/null || echo "  could not link $key to $b; the text of the issue still says it"
  done
done

echo
echo "Done: $(gh project view "$NUMBER" --owner "$OWNER" --format json --jq .url)"
