#!/bin/sh
# Usage, from an empty scratch folder: sh <this folder>/run.sh <NERV checkout>. Reads origin/main as last fetched; the
# objects git merge-tree writes go to ./obj, never into the repository.
set -eu
here=$(cd "$(dirname "$0")" && pwd)
start=2026-12-09T03:51:47+01:00 middle=2026-12-16T03:51:47+01:00 end=2026-12-23T03:51:47+01:00
mkdir -p obj
python3 "$here/replay.py" "$1" $start $middle before.json
python3 "$here/replay.py" "$1" $middle $end after.json
python3 "$here/detail.py" "$1"
python3 "$here/notes.py" "$1" $start $middle
python3 "$here/notes.py" "$1" $middle $end
