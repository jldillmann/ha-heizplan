"""The pure layers stay free of Home Assistant (see CLAUDE.md, "Layers")."""

from __future__ import annotations

import ast
from pathlib import Path

import pytest

COMPONENT = Path(__file__).parents[2] / "custom_components" / "heizplan"

# Modules that must not import ``homeassistant``; add new pure modules here
# (e.g. ``heat_source/logic.py`` in phase 4).
PURE_MODULES = (
    "engine.py",
    "models.py",
    "settings.py",
    "heat_source/logic.py",
    "heat_source/command.py",
    "heat_source/days.py",
    "heat_source/gas.py",
)


def homeassistant_imports(source: str) -> list[str]:
    """Imported module names (also inside functions) that belong to Home Assistant."""
    found: list[str] = []
    for node in ast.walk(ast.parse(source)):
        if isinstance(node, ast.Import):
            names = [alias.name for alias in node.names]
        elif isinstance(node, ast.ImportFrom) and node.level == 0:
            names = [node.module or ""]
        else:
            continue
        found += [n for n in names if n == "homeassistant" or n.startswith("homeassistant.")]
    return found


def relative_imports(source: str, package: str = "") -> list[str]:
    """Modules of the integration imported relatively (``from .x import y`` -> ``x.py``),
    as paths from the integration's folder (``package``: folder of the importing module)."""
    found: list[str] = []
    for node in ast.walk(ast.parse(source)):
        if isinstance(node, ast.ImportFrom) and node.level == 1:
            if node.module:
                found.append(package + node.module.replace(".", "/") + ".py")
            else:
                found += [f"{package}{alias.name}.py" for alias in node.names]
    return found


@pytest.mark.parametrize("module", PURE_MODULES)
def test_pure_module_has_no_homeassistant_import(module: str) -> None:
    path = COMPONENT / module
    assert path.is_file(), f"{module} does not exist: update PURE_MODULES"
    source = path.read_text(encoding="utf-8")
    assert homeassistant_imports(source) == []
    # a pure module may only use other pure modules (else it imports HA indirectly)
    package = module.rpartition("/")[0]
    assert set(relative_imports(source, f"{package}/" if package else "")) <= set(PURE_MODULES)


@pytest.mark.parametrize(
    ("source", "expected"),
    [
        ("import homeassistant.core", ["homeassistant.core"]),
        ("from homeassistant.util import dt", ["homeassistant.util"]),
        ("def f():\n    import homeassistant", ["homeassistant"]),
        ("from . import engine\nimport homeassistantish", []),
    ],
)
def test_detector_finds_imports(source: str, expected: list[str]) -> None:
    assert homeassistant_imports(source) == expected
