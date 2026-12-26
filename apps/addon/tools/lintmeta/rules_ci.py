"""The workflows run the same gate as a developer does, from pinned and checked inputs."""

import re

from core import Violation, read
from workflow import WORKFLOWS, commands, display, parse, workflow_path

LUA_TOOLS = ("luajit", "luacheck", "stylua", "lua-language-server")
INSTALL_STEP = "Lua tools"
GATE_DIRECTORY = "apps/addon"
USES = re.compile(r"^\s*(?:-\s+)?uses:\s*[\"']?([^\s\"'#]+)")
PINNED = re.compile(r"@(?:v\d+\.\d+\.\d+|[0-9a-f]{40})$")


def _present(root):
    for name, job in WORKFLOWS.items():
        path = workflow_path(root, name)
        if path.is_file():
            yield name, job, path


def _missing(root):
    for name in WORKFLOWS:
        if not workflow_path(root, name).is_file():
            yield Violation(display(name), 1, "workflow is missing")


def _runs_gate(step):
    for _, words in commands(step.run):
        script = words[1] if words[0] in ("sh", "bash") and len(words) > 1 else words[0]
        if script == "./check.sh" or (script == "check.sh" and words[0] != script):
            return step.directory.strip("./") == GATE_DIRECTORY
    return False


def _direct_calls(name, job):
    for step in job.steps:
        if step.name.startswith(INSTALL_STEP):
            continue
        for line, words in commands(step.run):
            tool = words[0].rsplit("/", 1)[-1]
            if tool in LUA_TOOLS:
                yield Violation(display(name), line, f"runs {tool} directly; run it through ./check.sh")


def ci_runs_gate(root):
    yield from _missing(root)
    for name, wanted, path in _present(root):
        job = next((job for job in parse(path) if job.name == wanted), None)
        if not job:
            yield Violation(display(name), 1, f"job '{wanted}' is missing")
            continue
        if not any(_runs_gate(step) for step in job.steps):
            yield Violation(display(name), job.line, f"job '{wanted}' never runs ./check.sh in apps/addon/")
        yield from _direct_calls(name, job)


def _job_spans(path, wanted):
    """Line ranges (start, end) of the job named `wanted`: from its key to the next job's key."""
    starts = sorted(job.line for job in parse(path))
    for job in parse(path):
        if job.name == wanted:
            following = [start for start in starts if start > job.line]
            return job.line, (following[0] - 1 if following else len(read(path).splitlines()))
    return None


def actions_pinned(root):
    """Only the addon's jobs are checked: the app's own CI jobs are outside this repository's addon gate."""
    yield from _missing(root)
    for name, wanted, path in _present(root):
        span = _job_spans(path, wanted)
        if span is None:
            continue
        for number, line in enumerate(read(path).splitlines(), 1):
            match = USES.match(line)
            if span[0] <= number <= span[1] and match and not match[1].startswith("./") and not PINNED.search(match[1]):
                yield Violation(display(name), number, f"'{match[1]}' is not pinned to vX.Y.Z or a commit SHA")


def _checks_sum(words):
    return words[0] == "sha256sum" and any(word in ("-c", "--check") for word in words[1:])


def downloads_checksummed(root):
    yield from _missing(root)
    for name, _, path in _present(root):
        for step in (step for job in parse(path) for step in job.steps):
            unchecked = []
            for line, words in commands(step.run):
                if words[0].rsplit("/", 1)[-1] == "curl":
                    unchecked.append(line)
                elif _checks_sum(words):
                    unchecked = []
            for line in unchecked:
                yield Violation(display(name), line, "curl download without a later 'sha256sum -c' in this step")
