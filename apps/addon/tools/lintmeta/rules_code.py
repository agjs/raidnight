"""Size, naming and suppression rules over the Lua text itself."""

import re

from core import Violation, is_test, lua_files
from lua import line_of, load

SOURCE_LINES = 300
TEST_LINES = 400
FUNCTION_LINES = 40
IDENTIFIER_LENGTH = 2
COUNTERS = ("i", "j", "k")

FUNCTION_START = re.compile(r"^\s*(?:local\s+)?function\b|=\s*function\s*\(")
OPENERS = re.compile(r"\b(?:function|if|do|repeat)\b")
CLOSERS = re.compile(r"\b(?:end|until)\b")
NAMES = r"[A-Za-z_]\w*(?:\s*,\s*[A-Za-z_]\w*)*"
LOCALS = re.compile(r"\blocal\s+(?!function\b)(" + NAMES + ")")
LOCAL_FUNCTION = re.compile(r"\blocal\s+function\s+([A-Za-z_]\w*)")
PARAMETERS = re.compile(r"\bfunction\b[^()\n]*\(([^()]*)\)")
NUMERIC_FOR = re.compile(r"\bfor\s+([A-Za-z_]\w*)\s*=")
GENERIC_FOR = re.compile(r"\bfor\s+(" + NAMES + r")\s+in\b")
SUPPRESSION = re.compile(r"luacheck\s*:|^--+\s*@diagnostic|stylua\s*:\s*ignore")


def file_length(root):
    for rel in lua_files(root):
        count = len(load(root / rel).text.splitlines())
        limit = TEST_LINES if is_test(rel) else SOURCE_LINES
        if count > limit:
            yield Violation(rel, limit + 1, f"{count} lines, at most {limit}")


def _indent(line):
    return line[: len(line) - len(line.lstrip())]


def _function_length(lines, start):
    """Lines from `start` to its closing `end`, or 0 for a one-line or unclosed function."""
    first = lines[start]
    if len(OPENERS.findall(first)) <= len(CLOSERS.findall(first)):
        return 0
    closing = re.compile(re.escape(_indent(first)) + r"end\b")
    for index in range(start + 1, len(lines)):
        if closing.match(lines[index]):
            return index - start + 1
    return 0


def function_length(root):
    for rel in lua_files(root):
        lines = load(root / rel).code.split("\n")
        for index, line in enumerate(lines):
            if not FUNCTION_START.search(line):
                continue
            length = _function_length(lines, index)
            if length > FUNCTION_LINES:
                yield Violation(rel, index + 1, f"function is {length} lines, at most {FUNCTION_LINES}")


def _identifiers(code):
    """(offset, name, is_numeric_counter) of every declared name the patterns can see."""
    for pattern in (LOCALS, LOCAL_FUNCTION, PARAMETERS, NUMERIC_FOR, GENERIC_FOR):
        for match in pattern.finditer(code):
            for name in re.finditer(r"[A-Za-z_]\w*|\.\.\.", match[1]):
                if name[0] != "...":
                    yield match.start(1) + name.start(), name[0], pattern is NUMERIC_FOR


def identifier_length(root):
    for rel in lua_files(root):
        code = load(root / rel).code
        for offset, name, counter in sorted(_identifiers(code)):
            if len(name) >= IDENTIFIER_LENGTH or name == "_" or (counter and name in COUNTERS):
                continue
            yield Violation(rel, line_of(code, offset), f"identifier '{name}' is too short")


def no_inline_suppression(root):
    for rel in lua_files(root):
        for line, comment in load(root / rel).comments:
            if SUPPRESSION.search(comment):
                yield Violation(rel, line, "inline suppression comment; fix the code or the shared config")
