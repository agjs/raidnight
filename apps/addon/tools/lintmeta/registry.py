"""The ordered list of rules. A rule added here is run, documented and listed."""

from dataclasses import dataclass
from typing import Callable

import rules_ci
import rules_code as code
import rules_layout as layout
from rules_modules import layer_dependencies
from rules_toc import toc_load_order
from rules_version import version_parity


@dataclass(frozen=True)
class Rule:
    name: str
    description: str
    check: Callable


RULES = (
    Rule(
        "one-concern-per-file",
        "Each shipped file except Init.lua is <Layer>/<Feature>/<Feature>[.<sub>].<role>.lua with a known layer and role.",
        layout.one_concern_per_file,
    ),
    Rule(
        "file-length",
        f"A Lua file has at most {code.SOURCE_LINES} lines, a test file at most {code.TEST_LINES}.",
        code.file_length,
    ),
    Rule(
        "function-length",
        f"A function has at most {code.FUNCTION_LINES} lines; seen only where a line starts with `function` or "
        "has `= function(`, and closed by `end` at the same indentation (relies on StyLua formatting).",
        code.function_length,
    ),
    Rule(
        "identifier-length",
        f"Locals, parameters and loop variables have at least {code.IDENTIFIER_LENGTH} characters, except `_` and "
        "numeric counters i, j, k; table fields, globals and `self.x` members are not checked.",
        code.identifier_length,
    ),
    Rule(
        "layer-dependencies",
        'ns.module("Layer.Feature[.Sub]") reaches no higher layer and no other feature\'s Sub, and a file adds '
        "members only to its own feature; only literal names are seen.",
        layer_dependencies,
    ),
    Rule(
        "toc-load-order",
        "The TOC lists each shipped file once, Core/Namespace first, Init.lua last, features together and after "
        "what they reference, without cycles.",
        toc_load_order,
    ),
    Rule(
        "sibling-test-exists",
        "Every utils, service and ui file has <name>.<role>.test.lua beside it.",
        layout.sibling_test_exists,
    ),
    Rule(
        "no-inline-suppression",
        "No `luacheck:`, `@diagnostic` or `stylua: ignore` comments in the addon's Lua.",
        code.no_inline_suppression,
    ),
    Rule(
        "version-parity",
        "The TOC version, ns.version and the first version heading of CHANGELOG.md are the same.",
        version_parity,
    ),
    Rule(
        "ci-runs-gate",
        "The addon and release jobs run ./check.sh in apps/addon/ and call no Lua tool directly outside `Lua tools` steps.",
        rules_ci.ci_runs_gate,
    ),
    Rule(
        "actions-pinned",
        "Every `uses:` in the addon workflows names vX.Y.Z or a 40-character commit SHA.",
        rules_ci.actions_pinned,
    ),
    Rule(
        "downloads-checksummed",
        "Every curl in the addon workflows is followed in its step by `sha256sum -c` (one check covers those before it).",
        rules_ci.downloads_checksummed,
    ),
)
