import os

_CYOA_DIR = os.path.dirname(os.path.abspath(__file__))

def _read(filename):
    with open(os.path.join(_CYOA_DIR, filename), "r", encoding = "utf-8") as f: return f.read().strip("\n")

YUUKI_CYOA_JS   = _read("yuuki.js")
SATSUKI_CYOA_JS = _read("satsuki.js")
