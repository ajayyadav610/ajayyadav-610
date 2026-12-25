"""Compare tracked files and commits with the CONTENT_RULES list.

Exit codes: 0 no findings, 1 findings, 2 the check could not run.
Only item numbers and counts are printed.
"""
import collections
import fnmatch
import os
import re
import subprocess
import sys

SECTIONS = ("words", "files", "people")
MAX_BYTES = 5_000_000


def git(*args):
    out = subprocess.run(["git", *args], check=True, capture_output=True).stdout
    return out.decode("utf-8", "replace")


def load_rules(text):
    rules = {name: [] for name in SECTIONS}
    section = None
    for line in map(str.strip, text.splitlines()):
        if not line or line.startswith("#"):
            continue
        if line.startswith("[") and line.endswith("]") and line[1:-1] in SECTIONS:
            section = line[1:-1]
        elif section is None:
            raise ValueError("rule outside a section")
        else:
            rules[section].append(line)
    if not all(rules.values()):
        raise ValueError("empty section")
    rules["words"] = [re.compile(item, re.IGNORECASE) for item in rules["words"]]
    rules["people"] = {item.lower() for item in rules["people"]}
    return rules


def new_commits():
    """Commits that are not on main yet, or the newest one on main."""
    main = git("rev-parse", "origin/main").strip()
    if git("rev-parse", "HEAD").strip() == main:
        return ["-1", "HEAD"]
    return ["origin/main..HEAD"]


def main():
    try:
        rules = load_rules(os.environ.get("CONTENT_RULES", ""))
        if git("rev-parse", "--is-shallow-repository").strip() != "false":
            raise ValueError("full history needed")
        paths = [p for p in git("ls-files", "-z").split("\0") if p]
        log = git("log", "-z", "--format=%an%n%ae%n%cn%n%ce%n%B", "HEAD")
        added = [
            line[1:]
            for line in git(
                "log", "-p", "-U0", "--no-color", "--format=", *new_commits()
            ).splitlines()
            if line.startswith("+")
        ]
    except (ValueError, re.error, OSError, subprocess.CalledProcessError):
        print("content-check: could not run")
        return 2

    found = collections.Counter()

    def scan(text):
        for number, pattern in enumerate(rules["words"], 1):
            if pattern.search(text):
                found[f"item {number}"] += 1

    for path in paths:
        scan(path)
        if not any(fnmatch.fnmatchcase(path, item) for item in rules["files"]):
            found["file list"] += 1
        if os.path.islink(path):
            found["link"] += 1
            continue
        if os.path.getsize(path) <= MAX_BYTES:
            with open(path, "rb") as handle:
                data = handle.read()
            if b"\0" not in data:
                scan(data.decode("utf-8", "replace"))

    commits = [entry for entry in log.split("\0") if entry.strip()]
    for entry in commits:
        lines = entry.split("\n")
        scan(entry)
        if not {lines[1].lower(), lines[3].lower()} <= rules["people"]:
            found["people"] += 1
    scan("\n".join(added))

    for name, count in sorted(found.items()):
        print(f"{name}: {count} finding(s)")
    print(f"content-check: {len(paths)} files, {len(commits)} commits, "
          f"{sum(found.values())} findings")
    return 1 if found else 0


if __name__ == "__main__":
    sys.exit(main())
