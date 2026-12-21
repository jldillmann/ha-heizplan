"""Copy strings.json to the translation files (all texts are German; en.json is a copy so
an English Home Assistant shows German instead of raw keys). Run after editing strings.json."""

from pathlib import Path
import shutil

COMPONENT = Path(__file__).resolve().parent.parent / "custom_components" / "heizplan"

for name in ("de.json", "en.json"):
    shutil.copyfile(COMPONENT / "strings.json", COMPONENT / "translations" / name)
