import os

_UI_DIR  = os.path.dirname(os.path.abspath(__file__))
_CSS_DIR = os.path.join(_UI_DIR, "css")

_CSS_FILES = [
    "base.css",
    "social_media.css",
    "layout.css",
    "broadcast.css",
    "results.css",
    "ending_slides.css",
    "timeline.css",
    "transfer.css",
    "music_player.css",
    "vp_switcher.css",
    "responsive.css",
]

_JS_FILES = [
    "tooltips.js",
    "map_renderer.js",
    "support_panels.js",
    "voter_transfers.js",
    "quit_simulator.js",
    "polling_timeline.js",
    "transfer_view.js",
    "social_media.js",
    "ending_slides.js",
    "ui_polish.js",
    "election_night.js",
    "vp_switcher.js",
    "visit_timing.js",
    "console_cheats.js",
    "music_player.js",
    "observer.js",
]

def _read(directory, filename):
    with open(os.path.join(directory, filename), "r", encoding = "utf-8") as f: return f.read().strip("\n")

def _indent4(text):
    return "\n".join(("    " + ln) if ln else "" for ln in text.splitlines())

def _build_style_injector():
    css_text = "\n\n".join(_read(_CSS_DIR, name) for name in _CSS_FILES)

    return (
        '    if (typeof document !== "undefined" && document.head && !document.getElementById("takafuji_ui_css")) {\n'
        '        const st    = document.createElement("style");\n'
        '        st.id       = "takafuji_ui_css";\n'
        '\n'
        '        st.textContent = `\n'
        f'{css_text}\n'
        '`;\n'
        '\n'
        '        document.head.appendChild(st);\n'
        '    }'
    )

def _build_shared_ui_js():
    sections = [_indent4(_read(_UI_DIR, "theme_runtime.js")), _build_style_injector(), *(_indent4(_read(_UI_DIR, name)) for name in _JS_FILES)]
    return "(function initTakafujiUI() {\n" + "\n\n".join(sections) + "\n})();"

SHARED_UI_JS = _build_shared_ui_js()