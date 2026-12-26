"""A small Lua 5.1 lexer: tells code, strings and comments apart without parsing."""

import re
from functools import lru_cache
from pathlib import Path

from core import read

TOKEN = re.compile(
    r"(?P<long_comment>--\[(?P<c_eq>=*)\[(?s:.*?)\](?P=c_eq)\])"
    r"|(?P<comment>--[^\n]*)"
    r"|(?P<long_string>\[(?P<s_eq>=*)\[(?s:.*?)\](?P=s_eq)\])"
    r"|(?P<string>\"(?:\\(?s:.)|[^\"\\\n])*\"|'(?:\\(?s:.)|[^'\\\n])*')"
)
COMMENTS = ("comment", "long_comment")
MODULE_CALL = re.compile(r"\bns\.module\s*\(?\s*([\"'])([^\"'\n]*)\1")


def blank(text: str) -> str:
    return re.sub(r"[^\n]", " ", text)


def line_of(text: str, offset: int) -> int:
    return text.count("\n", 0, offset) + 1


class Source:
    """One file. `code` has comments and strings blanked, `uncommented` only comments; offsets are unchanged."""

    def __init__(self, text: str):
        self.text = text
        self.comments = []
        self.code = TOKEN.sub(self._blank_token, text)
        self.uncommented = TOKEN.sub(lambda match: blank(match[0]) if self._is_comment(match) else match[0], text)

    @staticmethod
    def _is_comment(match) -> bool:
        return any(match[group] is not None for group in COMMENTS)

    def _blank_token(self, match) -> str:
        if self._is_comment(match):
            self.comments.append((line_of(self.text, match.start()), match[0]))
        return blank(match[0])

    def module_calls(self) -> list:
        """(offset, line, name) of every ns.module call with a literal name."""
        return [
            (match.start(), line_of(self.text, match.start()), match[2])
            for match in MODULE_CALL.finditer(self.uncommented)
            if self.code.startswith("ns.", match.start())
        ]


@lru_cache(maxsize=None)
def _parse(text: str) -> Source:
    return Source(text)


def load(path: Path) -> Source:
    return _parse(read(path))
