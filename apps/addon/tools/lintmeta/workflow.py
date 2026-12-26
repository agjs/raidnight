"""A line-based reader for the little of GitHub Actions YAML the CI rules need."""

import re
from dataclasses import dataclass, field

from core import read

WORKFLOWS = {"ci.yml": "addon", "addon-release.yml": "release"}
KEY = re.compile(r"^(?P<indent> *)(?P<dash>- +)?(?P<key>[\w.-]+):(?:\s+(?P<value>.*?))?\s*$")


@dataclass
class Step:
    line: int
    name: str = ""
    directory: str = ""
    run: list = field(default_factory=list)  # (line, text)


@dataclass
class Job:
    name: str
    line: int
    directory: str = ""
    steps: list = field(default_factory=list)


def workflow_path(root, name):
    return root.parent.parent / ".github" / "workflows" / name


def display(name):
    return f"../../.github/workflows/{name}"


def _value(raw):
    return re.sub(r"\s+#.*$", "", raw or "").strip().strip("\"'")


def _block(lines, start, indent):
    """The (line, text) rows of a block scalar that follows line index `start`."""
    rows = []
    for index in range(start + 1, len(lines)):
        text = lines[index]
        if text.strip() and len(text) - len(text.lstrip()) <= indent:
            break
        rows.append((index + 1, text.strip()))
    return rows


def _fill(step, match, lines, index):
    key, raw = match["key"], match["value"] or ""
    column = len(match["indent"]) + len(match["dash"] or "")
    if key == "name":
        step.name = _value(raw)
    elif key == "working-directory":
        step.directory = _value(raw)
    elif key == "run" and raw[:1] in ("|", ">"):
        step.run = _block(lines, index, column)
    elif key == "run":
        step.run = [(index + 1, raw.strip("\"'"))]
    return column


def parse(path):
    """The jobs of one workflow, each with its steps."""
    lines = read(path).splitlines()
    jobs, default, section = [], "", ""
    job, step, item_indent, skip_until = None, None, None, 0
    for index, text in enumerate(lines):
        match = KEY.match(text)
        if index + 1 <= skip_until or not match:
            continue
        indent, key = len(match["indent"]), match["key"]
        if indent == 0 and not match["dash"]:
            section, job = key, None
        elif section == "jobs" and indent == 2 and not match["dash"]:
            job, item_indent, step = Job(key, index + 1, default), None, None
            jobs.append(job)
        elif key == "working-directory" and (not job or item_indent is None):
            if job:
                job.directory = _value(match["value"])
            else:
                default = _value(match["value"])
        elif job and key == "steps":
            item_indent = -1
        elif job and item_indent is not None:
            if match["dash"] and item_indent in (-1, indent):
                item_indent, step = indent, Step(index + 1, directory=job.directory)
                job.steps.append(step)
            if step and indent + len(match["dash"] or "") == item_indent + 2:
                _fill(step, match, lines, index)
                if key == "run" and step.run:
                    skip_until = step.run[-1][0]
    return jobs


def commands(rows):
    """(line, words) of every simple command in a run script, continuation lines joined."""
    pending, first = "", 0
    for line, text in rows:
        if text.startswith("#"):
            continue
        first = first or line
        if text.endswith("\\"):
            pending += text[:-1] + " "
            continue
        for part in re.split(r"&&|\|\||\$\(|[;|()`]", pending + text):
            words = part.split()
            while words and (words[0] in ("sudo", "env", "exec", "time", "xargs", "then", "do", "else", "if", "!")
                             or re.match(r"[A-Za-z_]\w*=", words[0])):
                words = words[1:]
            if words:
                yield first, words
        pending, first = "", 0
