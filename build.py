import colorsys, json, os, re

ROOT        = os.path.dirname(os.path.abspath(__file__))
TEXT_DIR    = os.path.join(ROOT, "Text")
SCRIPT_DIR  = os.path.join(ROOT, "Script")

ISSUES = [
    {
        "pk"            : 501,
        "key"           : "Clubs",
        "name"          : "Clubs",
        "description"   : "Preserve and expand all student clubs or enforce strict ROI-based audits and dissolutions",
        "stances"       : ["Expand Budgets", "Protect Clubs", "Moderate Protection", "Balanced Oversight", "Targeted Audits", "Strict Reform", "Full Purge"],
    }, {
        "pk"            : 502,
        "key"           : "FinAid",
        "name"          : "FinAid",
        "description"   : "Dismantle institutional classism and protect FinAid grants or convert non-performing grants into interest-bearing loans",
        "stances"       : ["Full Reform", "Strong Reform", "Protect Grants", "Pragmatic Oversight", "Conditional Waivers", "Partial Conversion", "Full Conversion"],
    }, {
        "pk"            : 503,
        "key"           : "Gov",
        "name"          : "Governance",
        "description"   : "Grassroots Independent reform challenging the Big Three vs. Institutional order from the Big Three",
        "stances"       : ["Full Grassroots", "Independent Outsider", "Cautious Reformer", "Pragmatic Balance", "Institutional Cooperation", "Status Quo", "Unchecked Authority"],
    }, {
        "pk"            : 504,
        "key"           : "Econ",
        "name"          : "Economy",
        "description"   : "Repealing the 80% Rule and opening vendor contracts to competitive bidding versus maintaining regulated vendor orthodoxy and strict ledgers",
        "stances"       : ["Full Reform", "Open Bidding", "Flexible Purchasing", "Balanced Realism", "Fiscal Prudence", "Preserve Contracts", "Strict Control"],
    }, {
        "pk"            : 505,
        "key"           : "Optics",
        "name"          : "Optics",
        "description"   : "Warm, personal grassroots sincerity vs. polished, data-driven technocratic professionalism",
        "stances"       : ["Raw Heart", "Personal Appeal", "Warm Sincerity", "Balanced Statesmanship", "Disciplined Professionalism", "Formal Poise", "Cold Precision"],
    },
]

ISSUE_KEY_TO_PK = {i["key"]: i["pk"] for i in ISSUES}

# PK, Abbreviation, Name, Students, Clubs, FinAid, Gov, Econ, Optics, Weights, Poll Closing Time, (Label Col, Label Row)
PRECINCTS = [
    (101, "Y1", "1st-Year Wing",            463, -0.2, -0.1, -0.2,  0.0, -0.2, (1.0, 0.9, 1.0, 0.8, 1.3),  30, (13.5,  8.5)),
    (102, "Y2", "2nd-Year Wing",            447, -0.3,  0.0, -0.1,  0.0, -0.2, (1.1, 0.9, 1.0, 0.9, 1.1),  40, ( 9.0, 11.5)),
    (103, "Y3", "3rd-Year Wing",            438,  0.3,  0.2,  0.4,  0.3,  0.4, (1.0, 0.8, 1.1, 1.1, 1.2),  50, (16.2, 11.4)),
    (104, "LB", "Library",                  342,  0.6,  0.2,  0.4,  0.6,  0.7, (1.1, 0.8, 1.0, 1.3, 1.4),  60, ( 9.5,  6.5)),
    (105, "AH", "Arts and Hobbies Wing",    359, -0.9, -0.3, -0.7, -0.6, -0.6, (1.6, 1.0, 1.3, 1.2, 1.1),  20, ( 1.5,  2.5)),
    (106, "CA", "Cultural Annex",           314, -0.5, -0.2, -0.2, -0.3, -0.1, (1.4, 0.9, 1.0, 1.0, 1.0),  70, ( 5.5,  2.5)),
    (107, "MH", "Main Hall",                412, -0.1,  0.0,  0.0,  0.0,  0.0, (1.1, 1.1, 1.1, 1.0, 1.3), 100, (16.5,  5.5)),
    (108, "CN", "Main Canteen",             389, -0.2, -0.1, -0.2, -0.1, -0.3, (1.1, 1.0, 1.0, 1.2, 1.1),  80, (18.0,  8.5)),
    (109, "AF", "Athletic Field",           364,  0.2,  0.5,  0.2, -0.1,  0.1, (1.4, 1.2, 0.9, 1.0, 0.9),  90, (10.0,  2.0)),
    (110, "GY", "Gymnasium",                287,  0.4,  0.4,  0.5,  0.2,  0.4, (1.3, 1.1, 1.1, 0.9, 1.0), 110, (17.5,  1.5)),
    (111, "TR", "Treasury HQ",              243,  0.9,  0.6,  0.9,  0.9,  0.9, (1.3, 1.0, 1.4, 1.5, 1.3), 120, (22.5, 10.5)),
    (112, "GA", "General Affairs HQ",       261, -0.5,  0.3,  0.5, -0.4, -0.2, (1.2, 1.1, 1.4, 1.2, 0.9), 130, (19.0, 14.6)),
    (113, "SC", "Security HQ",              194,  0.2,  0.3,  0.9,  0.6,  0.6, (0.9, 1.0, 1.6, 1.2, 1.1), 140, ( 6.5,  8.5)),
    (114, "AS", "Asougi Office",            146,  0.0, -0.2, -0.3,  0.0,  0.2, (0.9, 1.0, 1.2, 0.9, 1.6),  70, ( 3.5,  7.5)),
    (115, "FA", "FinAid Office",            291, -0.3, -1.0, -0.6, -0.4, -0.4, (1.0, 1.8, 1.3, 1.1, 0.9), 150, ( 9.0, 15.0)),
    (116, "TK", "Takos",                    308, -0.2,  0.0,  0.1,  0.7,  0.0, (1.0, 0.8, 0.9, 1.7, 0.9), 100, ( 3.5, 13.5)),
    (117, "MS", "Metro Station",            436, -0.1, -0.1, -0.1, -0.1, -0.2, (1.1, 1.1, 1.1, 1.1, 1.1), 160, ( 1.0,  9.0)),
    (118, "DM", "Dormitories",              306, -0.2, -0.2,  0.0,  0.0, -0.1, (1.0, 1.1, 1.0, 0.9, 1.2), 130, (22.5,  5.0)),
]

# 24-by-16 interlocking campus partition
CAMPUS_GRID = [
    "AH AH AH CA CA CA CA AF AF AF AF AF AF AF AF AF GY GY GY GY GY DM DM DM".split(),
    "AH AH AH CA CA CA CA AF AF AF AF AF AF AF AF AF GY GY GY GY GY DM DM DM".split(),
    "AH AH AH CA CA CA CA AF AF AF AF AF AF AF AF AF GY GY GY GY GY DM DM DM".split(),
    "AH AH AH AH CA CA CA AF AF AF AF AF AF AF AF AF GY GY GY MH DM DM DM DM".split(),
    "AH AH AH AH CA CA CA AF AF AF AF AF AF MH MH MH MH MH MH MH DM DM DM DM".split(),
    "MS MS AH AH AH LB LB LB LB LB LB LB LB MH MH MH MH MH MH MH DM DM DM DM".split(),
    "MS MS AS AS AS LB LB LB LB LB LB LB LB MH MH MH MH MH MH MH DM DM DM DM".split(),
    "MS MS AS AS AS SC SC SC LB LB LB Y1 Y1 Y1 Y1 Y1 CN CN CN CN CN TR TR TR".split(),
    "MS MS AS AS AS SC SC SC Y1 Y1 Y1 Y1 Y1 Y1 Y1 Y1 CN CN CN CN CN TR TR TR".split(),
    "MS MS SC SC SC SC SC SC Y1 Y1 Y1 Y1 Y1 Y1 Y1 Y1 CN CN CN CN TR TR TR TR".split(),
    "MS MS SC SC SC Y2 Y2 Y2 Y2 Y2 Y2 Y2 Y2 Y3 Y3 Y3 Y3 Y3 Y3 Y3 TR TR TR TR".split(),
    "MS MS TK TK TK Y2 Y2 Y2 Y2 Y2 Y2 Y2 Y2 Y3 Y3 Y3 Y3 Y3 Y3 Y3 TR TR TR TR".split(),
    "MS MS TK TK TK Y2 Y2 Y2 Y2 Y2 Y2 Y2 Y2 Y3 Y3 Y3 Y3 Y3 Y3 GA GA TR TR TR".split(),
    "TK TK TK TK TK FA FA Y2 Y2 Y2 Y2 FA FA Y3 Y3 Y3 GA GA GA GA GA GA GA GA".split(),
    "TK TK TK TK TK FA FA FA FA FA FA FA FA GA GA GA GA GA GA GA GA GA GA GA".split(),
    "TK TK TK TK TK FA FA FA FA FA FA FA FA GA GA GA GA GA GA GA GA GA GA GA".split(),
]

assert sum(p[3] for p in PRECINCTS) == 6000, "[!] Precinct students must sum to 6,000"

CANDIDATE_ISSUES = {
    1001: (-0.75, -0.30, -0.60, -0.30, -0.70), # Yuuki
    1002: ( 0.85,  0.80,  0.75,  0.85,  0.85), # Satsuki
    1003: (-0.60,  0.25,  0.40, -0.45, -0.20), # Moheiji
    1004: (-0.20, -0.10, -0.50,  0.10,  0.20), # Ayame
    1005: (-0.40, -0.10, -0.70, -0.20, -0.50), # Other Independents
}

RUNNING_MATE_ISSUES = {
    2001: (-0.90, -0.30, -0.70, -0.30, -0.80), # CRC
    2002: ( 0.90,  0.80,  0.85,  0.90,  0.90), # Functional Groups
    2003: (-0.50,  0.40,  0.60, -0.50, -0.10), # General Affairs
}

def grid_cells_to_inset_svg_path(cells, ox = 24, oy = 24, cw = 38, ch = 32, pad = 6, r = 4):
    cell_set    = set(cells)
    edges       = {}

    for gx, gy in cell_set:
        if (gx, gy - 1) not in cell_set: edges.setdefault((gx,      gy),        []).append((gx + 1, gy))
        if (gx + 1, gy) not in cell_set: edges.setdefault((gx + 1,  gy),        []).append((gx + 1, gy + 1))
        if (gx, gy + 1) not in cell_set: edges.setdefault((gx + 1,  gy + 1),    []).append((gx,     gy + 1))
        if (gx - 1, gy) not in cell_set: edges.setdefault((gx,      gy + 1),    []).append((gx,     gy))

    start   = min(edges.keys())
    loop    = [start]
    cur     = start
    prev    = None

    while True:
        nxts = edges[cur]

        if len(nxts) == 1: nxt = nxts[0]
        else:
            dx, dy  = (cur[0] - prev[0], cur[1] - prev[1]) if prev else (1, 0)
            nxt     = sorted(nxts, key = lambda p: -((p[0] - cur[0]) * (-dy) + (p[1] - cur[1]) * dx))[0]

        edges[cur].remove(nxt)
        if nxt == start: break

        loop.append(nxt)
        prev, cur = cur, nxt

    simp    = []
    n       = len(loop)

    for i in range(n):
        p0, p1, p2 = loop[(i - 1) % n], loop[i], loop[(i + 1) % n]
        if (p1[0] - p0[0]) * (p2[1] - p1[1]) != (p1[1] - p0[1]) * (p2[0] - p1[0]): simp.append(p1)

    pts_px  = [(ox + gx * cw, oy + gy * ch) for gx, gy in simp]
    m       = len(pts_px)
    inset   = []

    for i in range(m):
        x0, y0      = pts_px[(i - 1) % m]
        x1, y1      = pts_px[i]
        x2, y2      = pts_px[(i + 1) % m]
        dx1, dy1    = x1 - x0, y1 - y0
        dx2, dy2    = x2 - x1, y2 - y1

        nx1 = -1 if dy1 > 0 else (1     if dy1 < 0 else 0)
        ny1 =  1 if dx1 > 0 else (-1    if dx1 < 0 else 0)
        nx2 = -1 if dy2 > 0 else (1     if dy2 < 0 else 0)
        ny2 =  1 if dx2 > 0 else (-1    if dx2 < 0 else 0)

        inset.append((x1 + (nx1 + nx2) * pad, y1 + (ny1 + ny2) * pad))

    cmds = []

    for i in range(m):
        x0, y0      = inset[(i - 1) % m]
        x1, y1      = inset[i]
        x2, y2      = inset[(i + 1) % m]
        dx1, dy1    = x1 - x0, y1 - y0
        dx2, dy2    = x2 - x1, y2 - y1
        len1        = abs(dx1) + abs(dy1)
        len2        = abs(dx2) + abs(dy2)
        cr          = min(r, len1 // 2, len2 // 2)

        ux1 = 1 if dx1 > 0 else (-1 if dx1 < 0 else 0)
        uy1 = 1 if dy1 > 0 else (-1 if dy1 < 0 else 0)
        ux2 = 1 if dx2 > 0 else (-1 if dx2 < 0 else 0)
        uy2 = 1 if dy2 > 0 else (-1 if dy2 < 0 else 0)

        sx, sy = x1 - ux1 * cr, y1 - uy1 * cr
        ex, ey = x1 + ux2 * cr, y1 + uy2 * cr

        if i == 0   : cmds.append(f"M{sx},{sy}")
        else        : cmds.append(f"L{sx},{sy}")

        cmds.append(f"Q{x1},{y1} {ex},{ey}")

    cmds.append("Z")
    return "".join(cmds)

def build_usmap_shapes():
    ox, oy, cw, ch, pad = 24, 24, 38, 32, 6
    by_abbr             = {}

    for gy, row in enumerate(CAMPUS_GRID):
        assert len(row) == 24, f"[!] Row {gy} must have 24 columns"
        for gx, abbr in enumerate(row): by_abbr.setdefault(abbr, []).append((gx, gy))

    shapes = {}
    labels = []

    for p in PRECINCTS:
        abbr, name, students    = p[1], p[2], p[3]
        lcx, lcy                = p[11]
        cells                   = by_abbr.get(abbr, [])

        assert cells, f"[!] No grid cells assigned for {abbr}"

        shapes[abbr]    = grid_cells_to_inset_svg_path(cells, ox = ox, oy = oy, cw = cw, ch = ch, pad = pad, r = 4)
        short_name      = name.replace(" (Boys' & Girls')", "").replace(" & ", " / ")

        labels.append({
            "abbr"      : abbr,
            "name"      : short_name,
            "students"  : students,
            "cx"        : round(ox + lcx * cw),
            "cy"        : round(oy + lcy * ch),
        })

    return shapes, labels

IMAGE_BASE_URL          = "https://file.garden/agPr6wzKlhVH5W33/TCT/Image"
GLOSSARY_IMAGE_TERMS    = {"Ai", "Ariake", "Chisato", "Hazuki", "Hidaka", "Isara", "Kii", "Michiru", "Mifuyu", "Moheiji", "Mouri", "Non-chan", "Oboro", "Reiji", "Satsuki", "Yuuki"}
CHARACTER_COLOR_HEX     = {"yuuki": "#d4882a", "satsuki": "#326496"}

def _hex_to_hsl(hex_color):
    h               = hex_color.lstrip("#")
    r, g, b         = (int(h[i:i + 2], 16) / 255.0 for i in (0, 2, 4))
    hue, lit, sat   = colorsys.rgb_to_hls(r, g, b)

    return hue, sat, lit

def _hsl_to_rgb255(hue, sat, lit):
    r, g, b = colorsys.hls_to_rgb(hue % 1.0, max(0.0, min(1.0, lit)), max(0.0, min(1.0, sat)))
    return round(r * 255), round(g * 255), round(b * 255)

def _hsl_hex(hue, sat, lit):
    r, g, b = _hsl_to_rgb255(hue, sat, lit)
    return f"#{r:02x}{g:02x}{b:02x}"

def _hsl_rgba(hue, sat, lit, alpha):
    r, g, b = _hsl_to_rgb255(hue, sat, lit)
    return f"rgba({r}, {g}, {b}, {alpha})"

def _select_arrow_url(hex_color):
    enc = "%23" + hex_color.lstrip("#")
    return f"url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='none' stroke='{enc}' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round' d='M2.5 4.5L6 8l3.5-3.5'/%3E%3C/svg%3E\")"

def build_theme_from_hex(color_hex):
    hue, sat, lit   = _hex_to_hsl(color_hex)
    s_dark          = min(0.80, max(0.48, sat))
    s_mid           = min(0.74, max(0.42, sat * 0.92))
    s_border        = min(0.48, max(0.28, sat * 0.68))
    s_light         = min(0.54, max(0.28, sat * 0.64))
    s_accent        = min(0.84, max(0.55, sat * 1.08))

    l_top       = min(lit,  0.56)
    l_mid       = max(0.18, l_top - 0.07)
    l_win_top   = max(0.19, l_top - 0.08)
    l_win_solid = max(0.15, l_top - 0.12)
    l_dark      = max(0.12, l_top - 0.16)
    l_deepest   = max(0.09, l_top - 0.21)

    deepest         = _hsl_hex(hue, s_dark,         l_deepest)
    container_solid = _hsl_hex(hue, s_dark,         l_deepest + 0.03)
    dark            = _hsl_hex(hue, s_dark,         l_dark)
    container_top   = _hsl_hex(hue, s_dark,         l_dark + 0.03)
    window_solid    = _hsl_hex(hue, s_dark,         l_win_solid)
    header_bot      = _hsl_hex(hue, s_dark,         l_dark + 0.02)
    header_mid      = _hsl_hex(hue, s_dark,         l_mid)
    header_solid    = _hsl_hex(hue, s_dark,         l_mid + 0.02)
    window_top      = _hsl_hex(hue, s_dark,         l_win_top)
    modal_head_bot  = _hsl_hex(hue, s_dark,         l_mid)
    modal_head_top  = _hsl_hex(hue, s_dark,         l_top)
    header_top      = _hsl_hex(hue, s_dark,         l_top)
    active_hov_top  = _hsl_hex(hue, s_dark,         min(0.60, l_top + 0.04))
    active_hov_bot  = _hsl_hex(hue, s_dark,         l_mid + 0.03)
    border          = _hsl_hex(hue, s_border,       0.50)
    surface_bot     = _hsl_hex(hue, s_light,        0.96)
    ink             = _hsl_hex(hue, min(0.55, sat), 0.13)
    ink_strong      = _hsl_hex(hue, s_dark,         0.16)
    arrow_stroke    = _hsl_hex(hue, s_dark,         0.24)
    arrow_hov       = _hsl_hex(hue, s_dark,         0.17)

    css_vars = {
        "--tk-deepest"                  : deepest,
        "--tk-container-solid"          : container_solid,
        "--tk-dark"                     : dark,
        "--tk-container-top"            : container_top,
        "--tk-window-solid"             : window_solid,
        "--tk-header-bot"               : header_bot,
        "--tk-header-mid"               : header_mid,
        "--tk-header-solid"             : header_solid,
        "--tk-window-top"               : window_top,
        "--tk-modal-head-bot"           : modal_head_bot,
        "--tk-modal-head-top"           : modal_head_top,
        "--tk-base"                     : color_hex,
        "--tk-bright"                   : _hsl_hex          (hue, s_accent,         min(0.58, max(lit, 0.42))),
        "--tk-header-top"               : header_top,
        "--tk-active-hover-top"         : active_hov_top,
        "--tk-active-hover-bot"         : active_hov_bot,
        "--tk-active-hover-border"      : container_top,
        "--tk-scrollbar-thumb"          : _hsl_hex          (hue, s_border,         0.46),
        "--tk-border"                   : border,
        "--tk-border-soft"              : _hsl_hex          (hue, s_border,         0.74),
        "--tk-border-subtle"            : _hsl_hex          (hue, s_border,         0.79),
        "--tk-border-dashed"            : _hsl_hex          (hue, s_border,         0.83),
        "--tk-border-row"               : _hsl_hex          (hue, s_border,         0.88),
        "--tk-surface-top"              : "#ffffff",
        "--tk-surface-bot"              : surface_bot,
        "--tk-surface-alt"              : _hsl_hex          (hue, s_light,          0.97),
        "--tk-surface-overlay"          : _hsl_hex          (hue, s_light,          0.965),
        "--tk-head-top"                 : _hsl_hex          (hue, s_light,          0.93),
        "--tk-head-bot"                 : _hsl_hex          (hue, s_light,          0.87),
        "--tk-ach-label"                : _hsl_hex          (hue, s_light,          0.88),
        "--tk-btn-bot"                  : _hsl_hex          (hue, s_light,          0.97),
        "--tk-btn-hover"                : _hsl_hex          (hue, s_light,          0.89),
        "--tk-btn-active-top"           : _hsl_hex          (hue, s_light,          0.89),
        "--tk-btn-active-bot"           : _hsl_hex          (hue, s_light,          0.95),
        "--tk-hover-bg"                 : _hsl_hex          (hue, s_light,          0.95),
        "--tk-checked-bg"               : _hsl_hex          (hue, s_light,          0.90),
        "--tk-select-bg"                : _hsl_hex          (hue, s_light,          0.97),
        "--tk-select-bot"               : _hsl_hex          (hue, s_light,          0.93),
        "--tk-select-hover-bot"         : _hsl_hex          (hue, s_light,          0.89),
        "--tk-select-opt-hover"         : _hsl_hex          (hue, s_light,          0.85),
        "--tk-input-focus-bg"           : _hsl_hex          (hue, s_light,          0.98),
        "--tk-saved-item-bg"            : _hsl_hex          (hue, s_light,          0.94),
        "--tk-ink"                      : ink,
        "--tk-ink-strong"               : ink_strong,
        "--tk-ink-btn"                  : _hsl_hex          (hue, s_dark,           0.14),
        "--tk-ink-checked"              : _hsl_hex          (hue, s_dark,           0.12),
        "--tk-ink-muted"                : _hsl_hex          (hue, s_border,         0.34),
        "--tk-tooltip-link"             : _hsl_hex          (hue, s_dark,           0.28),
        "--tk-ink-light"                : _hsl_hex          (hue, s_light + 0.14,   0.90),
        "--tk-ink-light-dim"            : _hsl_hex          (hue, s_light + 0.08,   0.79),
        "--tk-ink-light-bright"         : _hsl_hex          (hue, s_light + 0.12,   0.93),
        "--tk-witty-quote"              : _hsl_hex          (hue, s_light + 0.14,   0.91),
        "--tk-link-hover-dark"          : _hsl_hex          (hue, s_accent,         0.84),
        "--tk-tooltip-bg"               : _hsl_hex          (hue, s_mid,            0.12),
        "--tk-tooltip-fg"               : _hsl_hex          (hue, s_light,          0.97),
        "--tk-tooltip-border"           : _hsl_hex          (hue, s_accent,         0.56),
        "--tk-map-tooltip-underline"    : _hsl_hex          (hue, s_accent,         0.72),
        "--tk-glass-bg"                 : _hsl_rgba         (hue, s_dark,           0.10, 0.92),
        "--tk-glass-footer"             : _hsl_rgba         (hue, s_dark,           0.13, 0.72),
        "--tk-glass-track"              : _hsl_rgba         (hue, s_dark,           0.10, 0.6),
        "--tk-ref-box-bg"               : _hsl_rgba         (hue, s_dark,           0.11, 0.5),
        "--tk-card-border-alpha"        : _hsl_rgba         (hue, s_dark,           0.30, 0.32),
        "--tk-focus-ring"               : _hsl_rgba         (hue, s_accent,         0.40, 0.24),
        "--tk-btn-hover-shadow"         : _hsl_rgba         (hue, s_dark,           0.22, 0.24),
        "--tk-btn-active-shadow"        : _hsl_rgba         (hue, s_dark,           0.22, 0.18),
        "--tk-select-shadow"            : _hsl_rgba         (hue, s_dark,           0.22, 0.14),
        "--tk-desc-inset"               : _hsl_rgba         (hue, s_dark,           0.20, 0.06),
        "--tk-credits-underline"        : _hsl_rgba         (hue, s_light + 0.14,   0.90, 0.45),
        "--tk-select-arrow"             : _select_arrow_url (arrow_stroke),
        "--tk-select-arrow-hover"       : _select_arrow_url (arrow_hov),
        "--tk-tv-bg-top"                : _hsl_rgba         (hue, s_dark,           0.10, 0.96),
        "--tk-tv-bg-bot"                : _hsl_rgba         (hue, s_dark,           0.07, 0.98),
        "--tk-tv-border"                : _hsl_rgba         (hue, s_accent,         0.64, 0.36),
        "--tk-tv-head-1"                : _hsl_hex          (hue, s_dark,           0.20),
        "--tk-tv-head-2"                : _hsl_hex          (hue, s_dark,           0.14),
        "--tk-tv-head-3"                : _hsl_hex          (hue, s_dark,           0.10),
        "--tk-tv-text"                  : _hsl_hex          (hue, s_light,          0.97),
        "--tk-tv-meta"                  : _hsl_hex          (hue, s_light + 0.10,   0.85),
        "--tk-tv-sub"                   : _hsl_hex          (hue, s_light + 0.05,   0.72),
        "--tk-tv-avatar-bg"             : _hsl_hex          (hue, s_dark, 0.12),
        "--tk-tv-ticker-bg"             : _hsl_rgba         (hue, s_dark,           0.06, 0.74),
        "--tk-tv-ticker-fg"             : _hsl_hex          (hue, s_light + 0.10,   0.84),
        "--tk-mp-bg-top"                : _hsl_rgba         (hue, s_dark,           0.12, 0.96),
        "--tk-mp-bg-bot"                : _hsl_rgba         (hue, s_dark,           0.08, 0.98),
        "--tk-mp-top-1"                 : _hsl_rgba         (hue, s_dark,           0.24, 0.55),
        "--tk-mp-top-2"                 : _hsl_rgba         (hue, s_dark,           0.16, 0.35),
        "--tk-mp-badge-bg"              : _hsl_rgba         (hue, s_dark,           0.07, 0.55),
        "--tk-mp-badge-border"          : _hsl_rgba         (hue, s_accent,         0.64, 0.30),
        "--tk-mp-badge-fg"              : _hsl_hex          (hue, s_light + 0.12,   0.78),
        "--tk-mp-eq"                    : _hsl_hex          (hue, s_accent,         0.65),
        "--tk-mp-sep"                   : _hsl_rgba         (hue, s_light + 0.12,   0.78, 0.50),
        "--tk-mp-artist"                : _hsl_hex          (hue, s_light + 0.10,   0.76),
        "--tk-mp-btn-fg"                : _hsl_hex          (hue, s_light + 0.12,   0.86),
        "--tk-mp-btn-hover-border"      : _hsl_rgba         (hue, s_accent,         0.70, 0.28),
        "--tk-mp-btn-focus-border"      : _hsl_hex          (hue, s_accent,         0.72),
        "--tk-mp-btn-focus-ring"        : _hsl_rgba         (hue, s_accent,         0.72, 0.30),
        "--tk-mp-btn-active-bg"         : _hsl_rgba         (hue, s_dark,           0.32, 0.48),
        "--tk-mp-btn-active-border"     : _hsl_rgba         (hue, s_accent,         0.65, 0.55),
        "--tk-mp-play-top"              : _hsl_hex          (hue, s_dark,           l_top),
        "--tk-mp-play-bot"              : _hsl_hex          (hue, s_dark,           l_mid),
        "--tk-mp-play-border"           : _hsl_rgba         (hue, s_accent,         0.75, 0.52),
        "--tk-mp-play-hover-top"        : active_hov_top,
        "--tk-mp-play-hover-bot"        : active_hov_bot,
        "--tk-mp-play-hover-border"     : _hsl_rgba         (hue, s_accent,         0.85, 0.78),
        "--tk-mp-time"                  : _hsl_hex          (hue, s_light + 0.10,   0.75),
        "--tk-mp-buf"                   : _hsl_rgba         (hue, s_accent,         0.74, 0.26),
        "--tk-mp-fill"                  : _hsl_hex          (hue, s_accent,         0.60),
        "--tk-mp-thumb-bg"              : _hsl_hex          (hue, s_light,          0.95),
    }

    return {
        "color_hex"             : color_hex,
        "coloring_title"        : header_solid,
        "coloring_window"       : window_solid,
        "coloring_container"    : container_solid,
        "vars"                  : css_vars,

        "modBoxTheme": {
            "header_color"                  : header_solid,
            "header_text_color"             : "#ffffff",
            "description_text_color"        : ink,
            "description_background_color"  : surface_bot,
            "main_color"                    : window_solid,
            "secondary_color"               : color_hex,
            "secondary_hover_color"         : active_hov_top,
            "ui_text_color"                 : "#ffffff",
            "image_border"                  : f"2px solid {color_hex}",
            "scrollbar_color"               : f"{border} {dark}",
            "scrollbar_width"               : "thin"
        }
    }

def join_text_lines(lines):
    out = ""

    for raw in lines:
        part = raw.strip()

        if      not part                                                                                                        : continue
        if      not out                                                                                                         : out =     part
        elif    out.endswith(("—", "–", "(", "[", "“")) or part.startswith(("—", ",", ".", ";", ":", "!", "?", ")", "]", "”"))  : out +=    part
        else                                                                                                                    : out +=    " " + part
    return out

def parse_glossary(filepath):
    with open(filepath, "r", encoding = "utf-8") as f: lines = [l.rstrip("\r\n") for l in f]

    entries     = []
    cur_term    = None
    cur_body    = []

    def push_entry(term, body):
        entry = {"searchString": term, "explanationText": join_text_lines(body)}
        if term in GLOSSARY_IMAGE_TERMS: entry["imageUrl"] = f"{IMAGE_BASE_URL}/{term}.webp"
        entries.append(entry)

    for line in lines:
        if re.match(r"^[A-Za-z0-9%'\- ]+:$", line.strip()) and not line.startswith(" "):
            if cur_term and cur_body: push_entry(cur_term, cur_body)

            cur_term = line.strip()[:-1]
            cur_body = []
        elif line.strip(): cur_body.append(line.strip())

    if cur_term and cur_body: push_entry(cur_term, cur_body)

    entries.sort(key = lambda e: -len(e["searchString"]))
    return entries

MUSIC_BASE_URL      = "https://file.garden/agPr6wzKlhVH5W33/TCT/Music"
ELECTION_MUSIC_URL  = f"{MUSIC_BASE_URL}/21.mp3"
ENDING_MUSIC_URL    = f"{MUSIC_BASE_URL}/22.mp3"

MUSIC_PLAYLISTS = [
    {"id": "flashback", "name": "Flashback",    "min": 1,   "max": 20},
    {"id": "koichoco",  "name": "KoiChoco",     "min": 23,  "max": 51},
    {"id": "artist",    "name": "Artist",       "min": 52,  "max": 69},
]

def parse_achievements(filepath):
    with open(filepath, "r", encoding = "utf-8") as f: raw = f.read()
    items = {}

    for block in re.split(r"\r?\n\s*\r?\n", raw.strip()):
        lines = [ln.strip() for ln in block.splitlines() if ln.strip()]
        if not lines: continue

        head    = lines[0]
        m       = re.match(r"^(.+?)\s*\[([^\]]+)\]\s*$", head)

        if m:
            title   = m.group(1).strip()
            img_raw = m.group(2).strip()
            img_url = img_raw if re.match(r"^https?://", img_raw, re.I) else f"{IMAGE_BASE_URL}/{img_raw}"
        else:
            title   = head.strip()
            img_url = f"{IMAGE_BASE_URL}/Election.png"

        desc            = join_text_lines(lines[1:])
        items[title]    = {"image": img_url, "description": desc}

    return dict(sorted(items.items(), key = lambda kv: kv[0].lower()))

def sync_code1_achievements(code1_path, achievements):
    with open(code1_path, "r", encoding = "utf-8") as f: src = f.read()

    block           = f"campaignTrail_temp.achievements = {json.dumps(achievements, indent = 4, ensure_ascii = False)};"
    new_src, count  = re.subn(r"campaignTrail_temp\.achievements\s*=\s*\{[\s\S]*?\n\};", lambda _m: block, src, count = 1)

    assert count == 1, "[!] Could not locate campaignTrail_temp.achievements in Script/Code1.js"
    with open(code1_path, "w", encoding = "utf-8") as f: f.write(new_src)

def parse_social_media(filepath):
    if not os.path.exists(filepath): return []
    with open(filepath, "r", encoding = "utf-8") as f: raw = f.read()

    posts       = []
    header_re   = re.compile(r"^\[([^|\]]+)\|\s*([^|\]]+)(?:\|\s*([^\]]+))?\]\s*(.+?)\s*\((@[^)]+)\)\s*$")
    reply_re    = re.compile(r"^(>+)\s*(?:\[\+?(\d+)\]\s*)?(.+?)\s*\((@[^)]+)\)\s*:\s*(.+)$")

    def find_avatar(author_name):
        for term in GLOSSARY_IMAGE_TERMS:
            if re.search(rf"\b{re.escape(term)}\b", author_name):
                return f"{IMAGE_BASE_URL}/{term}.webp"

        return ""

    for block in re.split(r"\r?\n\s*\r?\n", raw.strip()):
        lines = [ln.strip() for ln in block.splitlines() if ln.strip() and not ln.strip().startswith("#")]
        if len(lines) < 2: continue

        m = header_re.match(lines[0])
        if not m: continue

        scope       = m.group(1).strip().lower()
        trigger     = m.group(2).strip()
        gate        = (m.group(3) or "").strip()
        author      = m.group(4).strip()
        handle      = m.group(5).strip()
        body_lines  = []
        replies     = []

        for ln in lines[1:]:
            rm = reply_re.match(ln)

            if rm:
                depth       = len(rm.group(1))
                delay       = min(5, max(0, int(rm.group(2)))) if rm.group(2) is not None else 0
                r_author    = rm.group(3).strip()
                r_handle    = rm.group(4).strip()
                r_text      = rm.group(5).strip()

                replies.append({
                    "depth"     : depth,
                    "delay"     : delay,
                    "author"    : r_author,
                    "handle"    : r_handle,
                    "text"      : r_text,
                    "avatar"    : find_avatar(r_author),
                })
            else: body_lines.append(ln)

        body = join_text_lines(body_lines)
        if not body: continue

        posts.append({
            "id"        : len(posts),
            "scope"     : scope,
            "trigger"   : trigger,
            "gate"      : gate,
            "author"    : author,
            "handle"    : handle,
            "text"      : body,
            "avatar"    : find_avatar(author),
            "replies"   : replies,
        })

    return posts

def parse_music(filepath):
    with open(filepath, "r", encoding = "utf-8") as f: lines = [l.rstrip("\r\n") for l in f]

    tracks  = []
    line_re = re.compile(r"^(\d+)\.\s+(.+)$")

    for raw in lines:
        line = raw.strip()
        if not line: continue

        m = line_re.match(line)
        if not m: continue

        num     = int(m.group(1))
        num_str = m.group(1).zfill(2)
        rest    = m.group(2).strip()
        pl_id   = next((p["id"] for p in MUSIC_PLAYLISTS if p["min"] <= num <= p["max"]), "")

        if " by " in rest   : title, artist = rest.rsplit(" by ", 1)
        else                : title, artist = rest, ""

        tracks.append({
            "id"        : num_str,
            "playlist"  : pl_id,
            "title"     : title.strip(),
            "artist"    : artist.strip(),
            "url"       : f"{MUSIC_BASE_URL}/{num_str}.mp3",
        })

    return tracks

def parse_endings(filepath):
    with open(filepath, "r", encoding = "utf-8") as f: lines = [l.rstrip("\r\n") for l in f]

    endings     = {}
    cur_code    = None
    cur_title   = None
    cur_paras   = []
    cur_para    = []
    header_re   = re.compile(r"^([A-Z0-9/]+):\s+(.+)$")

    def flush():
        if cur_code:
            if cur_para: cur_paras.append(join_text_lines(cur_para))

            if "/" in cur_code:
                subs    = [s.strip() for s in cur_code  .split("/")]
                titles  = [t.strip() for t in cur_title .split("/")]

                for idx, sub in enumerate(subs):
                    sub_title   = titles[idx] if idx < len(titles) else cur_title
                    filtered    = []
                    active_sub  = None

                    for p in cur_paras:
                        sub_match = re.match(r"^(PB|PD):\s*(.*)$", p)

                        if sub_match:
                            active_sub = sub_match.group(1)

                            body = sub_match.group(2).strip()
                            if body.startswith("("): body = body[1:].strip()

                            ends_block = body.endswith(")") and body.count("(") < body.count(")")
                            if ends_block: body = body[:-1].strip()

                            if sub == active_sub and body   : filtered.append(body)
                            if ends_block                   : active_sub = None
                        elif active_sub is not None:
                            body = p.strip()

                            ends_block = body.endswith(")") and body.count("(") < body.count(")")
                            if ends_block: body = body[:-1].strip()

                            if sub == active_sub and body   : filtered.append(body)
                            if ends_block                   : active_sub = None
                        else: filtered.append(p)

                    html            = f"<h3>{sub}: {sub_title}</h3>" + "".join(f"<p>{p}</p>" for p in filtered if p)
                    endings[sub]    = {"title": sub_title, "html": html}
            else:
                html                = f"<h3>{cur_code}: {cur_title}</h3>" + "".join(f"<p>{p}</p>" for p in cur_paras if p)
                endings[cur_code]   = {"title": cur_title, "html": html}

    for line in lines:
        m = header_re.match(line.strip())

        if m and not line.strip().startswith(("PB: (", "PD: (", "RuntimeError:", "Developer Note:")):
            flush()

            cur_code    = m.group(1).strip()
            cur_title   = m.group(2).strip()
            cur_paras   = []
            cur_para    = []
        elif not line.strip():
            if cur_para:
                cur_paras.append(join_text_lines(cur_para))
                cur_para = []
        else: cur_para.append(line.strip())

    flush()
    return endings

def parse_effects_block(raw):
    inner = raw.strip()[1:-1].strip()
    if not inner: return []

    ops = []

    for part in inner.split(","):
        part = part.strip()
        if not part: continue

        m = re.match(r"^([A-Za-z]+)\s*(\+=|-=|=|:)\s*(.+)$", part)
        if not m: continue

        var, op, val = m.group(1), m.group(2), m.group(3).strip()
        if op in ("+=", "-="):
            num = int(val)
            if op == "-=": num = -num
            ops.append({"var": var, "op": "add", "val": num})
        elif op == "=":
            try                 : ops.append({"var": var, "op": "set",      "val": int(val)})
            except ValueError   : ops.append({"var": var, "op": "set",      "val": val})
        elif op == ":"          : ops.append({"var": var, "op": "ending",   "val": val})
    return ops

def clean_q18_prompt(raw_prompt, ayame_passed = False):
    if "Lone Independent:" not in raw_prompt and "Two Independents:" not in raw_prompt: return raw_prompt

    pattern     = re.compile(r"(Common:|Lone Independent:|Two Independents:)")
    tokens      = pattern.split(raw_prompt)
    out_parts   = []

    if tokens[0].strip(): out_parts.append(tokens[0].strip())
    i = 1

    while i + 1 < len(tokens):
        tag     = tokens[i]     .strip()
        body    = tokens[i + 1] .strip()

        if      body.startswith("(")        and body.endswith(")")  : body = body[1:-1].strip()
        if      tag == "Common:"                                    : out_parts.append(body)
        elif    tag == "Lone Independent:"  and not ayame_passed    : out_parts.append(body)
        elif    tag == "Two Independents:"  and ayame_passed        : out_parts.append(body)

        i += 2

    joined = join_text_lines(out_parts)
    joined = re.sub(r"\.\.\.\s*\.\.\.", " ",    joined)
    joined = re.sub(r"—\s+", "—",               joined)
    joined = re.sub(r"\s+", " ",                joined).strip()

    return joined

def parse_script(filepath):
    with open(filepath, "r", encoding = "utf-8") as f: lines = [l.rstrip("\r\n") for l in f]

    q_re = re.compile(r"^(Q[0-9A-Za-z\-()/]+)\.\s*(\[(?:[^\[\]]|\[[^\]]*\])*\])?\s*(.*)$")
    c_re = re.compile(r"^\[([^\]]*)\]\s*(.*)$")

    outcome_prefix_re = re.compile(r"^(\[[^\]]+\]|\(Route\s*=\s*[A-Z]\)|\(Q30-1\)|Q14BCD-3|Q14A-3|Q38E-[12]|\d+%|Else)\s*:\s*(\(.*)$")

    questions   = {}
    q_order     = []
    cur_q       = None
    cur_choice  = None
    cur_outcome = None
    in_feedback = False

    def close_outcome():
        nonlocal cur_outcome, in_feedback

        if cur_outcome is not None and cur_choice is not None:
            cur_outcome["feedback"] = join_text_lines(cur_outcome["feedback_lines"])
            if cur_outcome["feedback"].startswith("(") and cur_outcome["feedback"].endswith(")"): cur_outcome["feedback"] = cur_outcome["feedback"][1:-1].strip()
            del cur_outcome["feedback_lines"]
            cur_choice["outcomes"].append(cur_outcome)

        cur_outcome = None
        in_feedback = False

    def close_choice():
        nonlocal cur_choice
        close_outcome()
        if cur_choice is not None and cur_q is not None: cur_q["choices"].append(cur_choice)
        cur_choice = None

    def close_question():
        nonlocal cur_q
        close_choice()

        if cur_q is not None:
            raw_prompt = join_text_lines(cur_q["prompt_lines"])

            if "Lone Independent:" in raw_prompt or "Two Independents:" in raw_prompt:
                cur_q["prompt"]         = clean_q18_prompt(raw_prompt, ayame_passed = False)
                cur_q["prompt_two_ind"] = clean_q18_prompt(raw_prompt, ayame_passed = True)
            else: cur_q["prompt"]       = raw_prompt

            del cur_q["prompt_lines"]
            questions[cur_q["id"]] = cur_q
            q_order.append(cur_q["id"])

        cur_q = None

    for raw_line in lines:
        line = raw_line.strip()
        if not line: continue

        mq = q_re.match(line)

        if mq and not in_feedback:
            close_question()

            cur_q = {
                "id"            : mq.group(1)                           .strip(),
                "tag"           : (mq.group(2) or "")                   .strip(),
                "prompt_lines"  : [mq.group(3).strip()] if mq.group(3)  .strip() else [],
                "choices"       : [],
            }

            continue

        if cur_q is None: continue

        if line.startswith("{") and line.endswith("}"):
            if cur_outcome is None and cur_choice is not None: cur_outcome = {"cond": "", "feedback_lines": [], "effects": []}

            if cur_outcome is not None:
                cur_outcome["effects"].extend(parse_effects_block(line))
                close_outcome()

            continue

        mc = c_re.match(line)

        if mc and not outcome_prefix_re.match(line) and not in_feedback:
            close_choice()

            cur_choice = {
                "index"     : len(cur_q["choices"]) + 1,
                "cond"      : mc.group(1).strip(),
                "text"      : mc.group(2).strip(),
                "outcomes"  : [],
            }

            continue

        if cur_choice is not None:
            mo = outcome_prefix_re.match(line)

            if mo:
                close_outcome()

                cond_str    = mo.group(1).strip()
                fb_start    = mo.group(2).strip()
                cur_outcome = {"cond": cond_str, "feedback_lines": [fb_start], "effects": []}
                in_feedback = not fb_start.endswith(")")

                continue

            if line.startswith("(") and not in_feedback:
                close_outcome()

                cur_outcome = {"cond": "", "feedback_lines": [line], "effects": []}
                in_feedback = not line.endswith(")")

                continue

            if cur_outcome is not None:
                cur_outcome["feedback_lines"].append(line)
                if line.endswith(")"):
                    in_feedback = False
                continue

        if cur_choice is None: cur_q["prompt_lines"].append(line)

    close_question()
    return q_order, questions

def build_states_json():
    out = []

    for p in PRECINCTS:
        pk, abbr, name, students, *_rest    = p
        poll_close                          = p[10]

        out.append({
            "model"     : "campaign_trail.state",
            "pk"        : pk,
            "fields"    : {
                "name"                  : name,
                "abbr"                  : abbr,
                "electoral_votes"       : students,
                "popular_votes"         : students,
                "poll_closing_time"     : poll_close,
                "winner_take_all_flg"   : 0,
                "election"              : 20,
            },
        })

    return out

def build_issues_json():
    out = []

    for iss in ISSUES:
        fields = {
            "name"          : iss["name"],
            "description"   : iss["description"],
            "election"      : 20,
        }

        for idx, st in enumerate(iss["stances"], start = 1):
            fields[f"stance_{idx}"]         = st
            fields[f"stance_desc_{idx}"]    = ""

        out.append({
            "model"     : "campaign_trail.issue",
            "pk"        : iss["pk"],
            "fields"    : fields,
        })

    return out

def build_state_issue_score_json():
    out = []
    pk  = 1

    for p in PRECINCTS:
        state_pk    = p[0]
        scores      = p[4:9]
        weights     = p[9]

        for idx, iss in enumerate(ISSUES):
            out.append({
                "model"     : "campaign_trail.state_issue_score",
                "pk"        : pk,
                "fields"    : {
                    "state"             : state_pk,
                    "issue"             : iss["pk"],
                    "state_issue_score" : scores[idx],
                    "weight"            : weights[idx],
                },
            })

            pk += 1

    return out

def build_candidate_issue_score_json():
    out = []
    pk  = 1

    for cand_pk, scores in CANDIDATE_ISSUES.items():
        for idx, iss in enumerate(ISSUES):
            out.append({
                "model"     : "campaign_trail.candidate_issue_score",
                "pk"        : pk,
                "fields"    : {
                    "candidate"     : cand_pk,
                    "issue"         : iss["pk"],
                    "issue_score"   : scores[idx],
                },
            })

            pk += 1

    return out

def build_running_mate_issue_score_json():
    out = []
    pk  = 1

    for rm_pk, scores in RUNNING_MATE_ISSUES.items():
        for idx, iss in enumerate(ISSUES):
            out.append({
                "model"     : "campaign_trail.candidate_issue_score",
                "pk"        : pk,
                "fields"    : {
                    "candidate"     : rm_pk,
                    "issue"         : iss["pk"],
                    "issue_score"   : scores[idx],
                },
            })

            pk += 1

    return out

def build_candidate_state_multiplier_json(mode):
    out = []
    pk  = 1

    for p in PRECINCTS:
        state_pk, abbr = p[0], p[1]

        if mode == "yuuki":
            base = {
                1001: 0.155, # Yuuki                (~6%)
                1002: 2.050, # Satsuki              (~44%)
                1003: 0.840, # Moheiji              (~33%)
                1004: 0.175, # Ayame                (~8%)
                1005: 0.235, # Other Independents   (~9%)
            }

            if abbr in ("AH", "Y2", "CA")   : base[1001] += 0.06
            if abbr in ("TR", "LB", "Y3")   : base[1002] += 0.26
            if abbr == "AF"                 : base[1003] += 0.08
            if abbr == "GA"                 : base[1003] =  5.50
            if abbr == "SC"                 : base[1004] =  4.10
        else:
            base = {
                1001: 0.504, # Yuuki                (~14%)
                1002: 1.800, # Satsuki              (~43%)
                1003: 1.086, # Moheiji              (~36%)
                1004: 0.067, # Ayame                (~3%)
                1005: 0.134, # Other Independents   (~4%)
            }

            if abbr in ("TR", "LB", "Y3")   : base[1002] += 0.16
            if abbr in ("AH", "FA")         : base[1001] += 0.12
            if abbr == "AF"                 : base[1003] += 0.08
            if abbr == "GA"                 : base[1003] =  5.50
            if abbr == "SC"                 : base[1004] =  1.40

        for cand_pk, mult in base.items():
            out.append({
                "model"     : "campaign_trail.candidate_state_multiplier",
                "pk"        : pk,
                "fields"    : {
                    "candidate"         : cand_pk,
                    "state"             : state_pk,
                    "state_multiplier"  : round(mult, 3),
                },
            })

            pk += 1

    return out

def build_initial_slots(default_q_ids, bank, player_pk):
    questions_json      = []
    answers_json        = []
    feedback_json       = []
    score_global_json   = []
    score_issue_json    = []

    a_pk    = 10001
    fb_pk   = 20001
    si_pk   = 40001

    for slot_idx, qid in enumerate(default_q_ids):
        q       = bank[qid]
        q_pk    = 1001 + slot_idx

        questions_json.append({
            "model"     : "campaign_trail.question",
            "pk"        : q_pk,
            "fields"    : {
                "priority"      : slot_idx,
                "description"   : q["prompt"],
                "likelihood"    : 1.0,
            },
        })

        for ch in q["choices"]:
            answers_json.append({
                "model"     : "campaign_trail.answer",
                "pk"        : a_pk,
                "fields"    : {
                    "question"              : q_pk,
                    "description"           : ch["text"],
                    "_takafujiChoiceIndex"  : ch["index"],
                },
            })

            first_out = ch["outcomes"][0] if ch["outcomes"] else {"feedback": "", "effects": []}

            if (first_out.get("feedback") or "").strip(): feedback_json.append({
                "model"     : "campaign_trail.answer_feedback",
                "pk"        : fb_pk,
                "fields"    : {
                    "answer"            : a_pk,
                    "candidate"         : player_pk,
                    "answer_feedback"   : first_out["feedback"],
                },
            })

            for eff in first_out["effects"]:
                v, op, val = eff["var"], eff["op"], eff["val"]
                if op != "add": continue

                if v in ISSUE_KEY_TO_PK:
                    score_issue_json.append({
                        "model"     : "campaign_trail.answer_score_issue",
                        "pk"        : si_pk,
                        "fields"    : {
                            "answer"            : a_pk,
                            "issue"             : ISSUE_KEY_TO_PK[v],
                            "issue_score"       : max(-1.0, min(1.0, round(val * 0.25, 3))),
                            "issue_importance"  : min(3.0,  round(abs(val) * 0.6, 2)),
                        },
                    })

                    si_pk += 1

            a_pk    += 1
            fb_pk   += 1

    return questions_json, answers_json, feedback_json, score_global_json, score_issue_json

SHARED_UI_JS = r"""
(function initTakafujiUI() {
    if (typeof TAKAFUJI_THEME !== "undefined" && TAKAFUJI_THEME) {
        if (typeof document !== "undefined" && document.head && TAKAFUJI_THEME.vars) {
            let tst = document.getElementById("takafuji_theme_css");

            if (!tst) {
                tst     = document.createElement("style");
                tst.id  = "takafuji_theme_css";

                document.head.appendChild(tst);
            }

            const decls     = Object.keys(TAKAFUJI_THEME.vars).map(function (k) {return "    " + k + ": " + TAKAFUJI_THEME.vars[k] + ";"}).join("\n");
            tst.textContent = ":root {\n" + decls + "\n}";
        }

        try {if (typeof nct_stuff !== "undefined" && nct_stuff && nct_stuff.themes && nct_stuff.themes[nct_stuff.selectedTheme]) {
            nct_stuff.themes[nct_stuff.selectedTheme].coloring_title        = TAKAFUJI_THEME.coloring_title;
            nct_stuff.themes[nct_stuff.selectedTheme].coloring_window       = TAKAFUJI_THEME.coloring_window;
            nct_stuff.themes[nct_stuff.selectedTheme].coloring_container    = TAKAFUJI_THEME.coloring_container;
            if (TAKAFUJI_THEME.header_image_url) nct_stuff.themes[nct_stuff.selectedTheme].banner = TAKAFUJI_THEME.header_image_url;
        }} catch (e) {}

        try {if (typeof jet_data !== "undefined" && jet_data && TAKAFUJI_THEME.header_image_url) {
            jet_data.bannerImageUrl = TAKAFUJI_THEME.header_image_url;
        }} catch (e) {}

        try {if (typeof campaignTrail_temp !== "undefined" && campaignTrail_temp && TAKAFUJI_THEME.modBoxTheme) {
            campaignTrail_temp.modBoxTheme = Object.assign({}, campaignTrail_temp.modBoxTheme || {}, TAKAFUJI_THEME.modBoxTheme);
        }} catch (e) {}

        if (typeof document !== "undefined") {
            const gameHeaderEl = document.getElementsByClassName("game_header")[0];
            if (gameHeaderEl) gameHeaderEl.style.backgroundColor = TAKAFUJI_THEME.coloring_title;

            const gameWindowEl = document.getElementById("game_window");
            if (gameWindowEl) gameWindowEl.style.backgroundColor = TAKAFUJI_THEME.coloring_window;

            const containerEl = document.querySelector(".container");
            if (containerEl) containerEl.style.backgroundColor = TAKAFUJI_THEME.coloring_container;

            const themeMeta = document.querySelector('meta[name="theme-color"]');
            if (themeMeta) themeMeta.setAttribute("content", TAKAFUJI_THEME.coloring_window);

            const headerEl = document.getElementById("header");

            if (headerEl && TAKAFUJI_THEME.header_image_url) {
                headerEl.src            = TAKAFUJI_THEME.header_image_url;
                headerEl.style.display  = "block";
            }
        }
    }

    if (typeof document !== "undefined" && document.head && !document.getElementById("takafuji_ui_css")) {
        const st    = document.createElement("style");
        st.id       = "takafuji_ui_css";

        st.textContent = `
.mytooltip {
    display         : inline;
    border-bottom   : 1.5px dotted var(--tk-base, #006464);
    color           : var(--tk-tooltip-link, #004d4d);
    cursor          : help;
    font-weight     : 600;
}

#results_container .mytooltip, #final_results_description .mytooltip {
    color               : inherit                                   !important;
    border-bottom-color : var(--tk-map-tooltip-underline, #8ad8d8)  !important;
}

#final_results_description h3 .mytooltip {font-weight: inherit}

#takafuji_floating_tooltip {
    position            : fixed;
    z-index             : 999999;
    max-width           : 320px;
    background-color    : var(--tk-tooltip-bg, #122828);
    color               : var(--tk-tooltip-fg, #f4fafa);
    text-align          : justify;
    font-family         : var(--tk-font, "Segoe UI", "Helvetica Neue", Helvetica, Arial, sans-serif);
    font-weight         : normal;
    font-size           : 13px;
    line-height         : 1.45;
    border-radius       : 6px;
    border              : 1.5px solid var(--tk-tooltip-border, #4aa3a3);
    padding             : 9px 12px;
    box-shadow          : none;
    pointer-events      : none;
    display             : none;
}

#takafuji_floating_tooltip.has-img {max-width: calc(100vw - 24px)}

#takafuji_floating_tooltip .tk-tooltip-body {
    display     : flex;
    align-items : flex-start;
    gap         : 10px;
}

#takafuji_floating_tooltip .tk-tooltip-img {
    display         : block;
    flex            : 0 0 auto;
    width           : auto;
    max-width       : none;
    object-fit      : contain;
    border-radius   : 4px;
    border          : 1px solid var(--tk-tooltip-border, #4aa3a3);
    background      : rgba(255, 255, 255, 0.06);
    box-sizing      : border-box;
}

#takafuji_floating_tooltip .tk-tooltip-text {
    display     : block;
    flex        : 1 1 auto;
    min-width   : 0;
    text-align  : justify;
}

#takafuji_floating_tooltip.has-img .tk-tooltip-text {
    flex        : 0 0 auto;
    width       : 296px;
    max-width   : calc(100vw - 48px);
}

.inner_window_question {
    background      : var(--tk-surface-bot, #f2f8f8)                                    !important;
    border          : 1px solid var(--tk-card-border-alpha, rgba(0, 100, 100, 0.32))    !important;
    border-radius   : 6px                                                               !important;
    box-shadow      : none                                                              !important;
    margin          : 16px 16px 0 16px                                                  !important;
    padding         : 0 0 12px 0                                                        !important;
    color           : var(--tk-ink, #142828)                                            !important;
    height          : auto                                                              !important;
    min-height      : 0                                                                 !important;
    max-height      : none                                                              !important;
    overflow        : visible                                                           !important;
    box-sizing      : border-box                                                        !important;
}

.inner_window_question > .inner_inner_window {
    height  : auto  !important;
    margin  : 0     !important;
    padding : 0     !important;
}

.inner_window_question h3 {
    background      : var(--tk-head-bot, #d2eaea)               !important;
    border          : none                                      !important;
    border-bottom   : 1px solid var(--tk-border-soft, #a9cfcf)  !important;
    border-radius   : 5px 5px 0 0                               !important;
    color           : var(--tk-ink-strong, #0b3a3a)             !important;
    font-size       : 1.04em                                    !important;
    font-weight     : 600                                       !important;
    line-height     : 1.44                                      !important;
    margin          : 0 0 8px 0                                 !important;
    padding         : 10px 16px                                 !important;
    box-sizing      : border-box                                !important;
    text-align      : justify                                   !important;
    text-transform  : none                                      !important;
}

#question_form {
    margin  : 0         !important;
    padding : 0 14px    !important;
}

#question_form br {display: none !important}

#question_form form {
    display                 : grid      !important;
    grid-template-columns   : auto 1fr  !important;
    align-items             : start     !important;
    row-gap                 : 2px       !important;
    max-width               : 100%      !important;
    margin                  : 0         !important;
    padding                 : 0         !important;
    text-align              : left      !important;
}

#question_form input[type="radio"] {
    grid-column     : 1                         !important;
    margin          : 6px 4px 0 2px             !important;
    cursor          : pointer                   !important;
    accent-color    : var(--tk-base, #006464)   !important;
}

#question_form input[type="radio"] + label {
    grid-column     : 2                                                     !important;
    display         : block                                                 !important;
    padding         : 5px 8px 5px 4px                                       !important;
    margin          : 0                                                     !important;
    font-size       : 14px                                                  !important;
    font-weight     : 400                                                   !important;
    line-height     : 1.38                                                  !important;
    color           : var(--tk-ink, #142828)                                !important;
    border-bottom   : 1px dashed var(--tk-border-dashed, #c7dddd)           !important;
    border-radius   : 4px                                                   !important;
    cursor          : pointer                                               !important;
    transition      : background-color 0.14s ease, border-color 0.14s ease  !important;
}

#question_form form > input[type="radio"]:last-of-type + label {border-bottom: none !important}

#question_form input[type="radio"] + label:hover {
    background-color    : var(--tk-hover-bg, #eef7f7)   !important;
    font-size           : 14px                          !important;
    font-weight         : 400                           !important;
}

#question_form input[type="radio"]:checked + label {
    background-color    : var(--tk-checked-bg,  #dff0f0)    !important;
    border-bottom-color : var(--tk-base,        #006464)    !important;
    color               : var(--tk-ink-checked, #062b2b)    !important;
    font-size           : 14px                              !important;
    font-weight         : 400                               !important;
}

.inner_window_question p:has(#answer_select_button), .inner_window_question p:last-of-type:has(button) {
    display         : flex          !important;
    justify-content : center        !important;
    align-items     : center        !important;
    gap             : 10px          !important;
    margin          : 10px auto 0   !important;
    padding         : 0 14px        !important;
}

#answer_select_button, #view_electoral_map, #takafuji_tweet_btn {margin: 0 !important}

#takafuji_tweet_window {
    position        : fixed;
    z-index         : 1005;
    width           : 430px;
    max-width       : calc(100vw - 24px);
    max-height      : 82vh;
    display         : none;
    flex-direction  : column;
    background      : var(--tk-glass-bg, rgba(0, 34, 34, 0.94));
    border          : 2px solid var(--tk-base, #006464);
    border-radius   : 7px;
    color           : #ffffff;
    overflow        : hidden;
    box-sizing      : border-box;
    font-family     : var(--tk-font, "Segoe UI", "Helvetica Neue", Helvetica, Arial, sans-serif);
    text-align      : left;
}

#takafuji_tweet_window.is-open {display: flex}

#takafuji_tweet_header {
    position        : relative;
    display         : block;
    text-align      : center;
    background      : var(--tk-modal-head-bot, #005555);
    color           : #ffffff;
    border-bottom   : 1px solid var(--tk-dark, #003e3e);
    font-size       : 15.5px;
    font-weight     : 600;
    padding         : 9px 38px;
    cursor          : move;
    user-select     : none;
    flex            : 0 0 auto;
}

#takafuji_tweet_close {
    position        : absolute;
    top             : 50%;
    left            : 8px;
    transform       : translateY(-50%);
    width           : 26px;
    height          : 26px;
    padding         : 0;
    margin          : 0;
    background      : transparent;
    border          : none;
    outline         : none;
    border-radius   : 4px;
    color           : #ffffff;
    font-size       : 14px;
    font-weight     : 400;
    line-height     : 26px;
    cursor          : pointer;
}

#takafuji_tweet_close:hover {background: rgba(255, 255, 255, 0.18)}

.tk-tw-body {
    flex            : 1 1 auto;
    overflow-y      : auto;
    overflow-x      : hidden;
    padding         : 0 12px 12px;
    max-height      : 470px;
    box-sizing      : border-box;
    scrollbar-width : thin;
    scrollbar-color : var(--tk-border, #5f9696) var(--tk-glass-track, rgba(0, 34, 34, 0.6));
}

.tk-tw-stats-grid {
    position                : sticky;
    top                     : 0;
    z-index                 : 2;
    display                 : grid;
    grid-template-columns   : repeat(2, minmax(0, 1fr));
    gap                     : 6px;
    margin                  : 0 -12px 10px -12px;
    padding                 : 8px 12px 9px;
    background              : var(--tk-container-solid, #002424);
    border-bottom           : 1px solid rgba(255, 255, 255, 0.14);
}

.tk-tw-stat-card {
    padding         : 6px 9px;
    border-radius   : 6px;
    background      : rgba(255, 255, 255, 0.08);
    border          : 1px solid rgba(255, 255, 255, 0.16);
    font-size       : 12.2px;
    line-height     : 1.35;
    color           : var(--tk-tv-text, #f2fafa);
    box-sizing      : border-box;
}

.tk-tw-stat-card b {
    color       : #ffffff;
    font-weight : 700;
}

.tk-tw-unread-dot {
    display         : inline-block;
    width           : 6px;
    height          : 6px;
    flex            : 0 0 6px;
    border-radius   : 50%;
    background      : #ffffff;
    margin-left     : auto;
    align-self      : center;
    animation       : tkLivePulse 1s ease-in-out infinite;
}

#takafuji_tweet_btn {
    display         : inline-flex;
    align-items     : center    !important;
    justify-content : center    !important;
    gap             : 6px       !important;
}

#takafuji_tweet_btn.tk-tw-btn-hidden {display: none !important}

.tk-tw-btn-dot {
    display         : inline-block;
    width           : 6px;
    height          : 6px;
    flex            : 0 0 6px;
    border-radius   : 50%;
    background      : var(--tk-base, #006464);
    animation       : tkLivePulse 1s ease-in-out infinite;
}

.tk-tw-feed {
    display         : flex;
    flex-direction  : column;
    gap             : 8px;
}

.tk-tw-card {
    display         : flex;
    flex-direction  : column;
    gap             : 8px;
    padding         : 9px 11px;
    border-radius   : 6px;
    background      : rgba(255, 255, 255, 0.06);
    border          : 1px solid rgba(255, 255, 255, 0.14);
    box-sizing      : border-box;
}

.tk-tw-main {
    display     : flex;
    align-items : flex-start;
    gap         : 10px;
}

.tk-tw-avatar {
    width           : 36px;
    height          : 36px;
    flex            : 0 0 36px;
    border-radius   : 50%;
    overflow        : hidden;
    background      : var(--tk-tv-avatar-bg, #0c2628);
    border          : 1.5px solid var(--tk-border, #5f9696);
    display         : flex;
    align-items     : center;
    justify-content : center;
    font-size       : 13px;
    font-weight     : 700;
    color           : #ffffff;
    box-sizing      : border-box;
    user-select     : none;
}

.tk-tw-avatar img {
    width           : 100%;
    height          : 100%;
    object-fit      : cover;
    object-position : top center;
    display         : block;
}

.tk-tw-content {
    min-width   : 0;
    flex        : 1 1 auto;
}

.tk-tw-meta {
    display     : flex;
    align-items : baseline;
    gap         : 5px;
    flex-wrap   : wrap;
    line-height : 1.2;
}

.tk-tw-author {
    font-size   : 13px;
    font-weight : 700;
    color       : #ffffff;
}

.tk-tw-handle {
    font-size   : 11.5px;
    color       : var(--tk-tv-sub, #9cc6c6);
}

.tk-tw-text {
    margin-top  : 4px;
    font-size   : 13px;
    line-height : 1.44;
    color       : var(--tk-tv-text, #f2fafa);
    word-break  : break-word;
}

.tk-tw-tag {
    color       : var(--tk-mp-eq, #6fd3d3);
    font-weight : 600;
}

.tk-tw-link {
    color           : var(--tk-mp-eq, #6fd3d3);
    text-decoration : underline;
}

.tk-tw-actions {
    display                 : flex;
    align-items             : center;
    gap                     : 10px;
    margin-top              : 6px;
    font-size               : 11.5px;
    color                   : var(--tk-tv-sub, #9cc6c6);
    font-variant-numeric    : tabular-nums;
    user-select             : none;
}

.tk-tw-act {
    display     : inline-flex;
    align-items : center;
    gap         : 3.5px;
}

.tk-tw-act svg {
    width   : 13px;
    height  : 13px;
    display : block;
    flex    : 0 0 auto;
}

.tk-tw-thread {
    display         : flex;
    flex-direction  : column;
    gap             : 5px;
    padding-top     : 6px;
    border-top      : 1px solid rgba(255, 255, 255, 0.10);
}

.tk-tw-reply-item {
    border-left : 2px solid var(--tk-border, #5f9696);
    padding     : 3px 0 3px 9px;
    box-sizing  : border-box;
}

.tk-tw-reply-meta {
    display     : flex;
    align-items : baseline;
    gap         : 5px;
    flex-wrap   : wrap;
    line-height : 1.2;
}

.tk-tw-reply-author {
    font-size   : 12px;
    font-weight : 700;
    color       : #ffffff;
}

.tk-tw-reply-handle {
    font-size   : 11px;
    color       : var(--tk-tv-sub, #9cc6c6);
}

.tk-tw-reply-text {
    margin-top  : 2px;
    font-size   : 12.2px;
    line-height : 1.38;
    color       : var(--tk-tv-meta, #cbe8e8);
    word-break  : break-word;
}

.tk-tw-more-below {
    position        : absolute;
    left            : 50%;
    bottom          : 12px;
    transform       : translate(-50%, 6px);
    z-index         : 5;
    display         : inline-flex;
    align-items     : center;
    gap             : 5px;
    padding         : 4px 12px;
    border-radius   : 99px;
    background      : var(--tk-header-mid, #005757);
    border          : 1px solid var(--tk-mp-eq, #6fd3d3);
    color           : #ffffff;
    font-family     : var(--tk-font, "Segoe UI", "Helvetica Neue", Helvetica, Arial, sans-serif);
    font-size       : 12px;
    font-weight     : 600;
    line-height     : 1.3;
    cursor          : pointer;
    opacity         : 0;
    pointer-events  : none;
    transition      : opacity 0.16s ease, transform 0.16s ease, background-color 0.14s ease;
    outline         : none;
    white-space     : nowrap;
}

.tk-tw-more-below.is-visible {
    opacity         : 1;
    transform       : translate(-50%, 0);
    pointer-events  : auto;
}

.tk-tw-more-below:hover {background: var(--tk-active-hover-top, #008888)}

.tk-tw-empty {
    padding         : 16px 12px;
    text-align      : center;
    font-size       : 13px;
    color           : var(--tk-tv-sub, #9cc6c6);
    background      : rgba(255, 255, 255, 0.05);
    border          : 1px solid rgba(255, 255, 255, 0.14);
    border-radius   : 6px;
}

.takafuji-bottom-strip {
    display         : flex          !important;
    justify-content : center        !important;
    align-items     : center        !important;
    gap             : 12px          !important;
    margin          : 16px auto 0   !important;
    padding         : 0 16px        !important;
    width           : 100%          !important;
    box-sizing      : border-box    !important;
}

img#candidate_pic, img#running_mate_pic {
    border          : 2px solid var(--tk-base, #006464) !important;
    border-radius   : 5px                               !important;
    box-shadow      : none                              !important;
    background      : #ffffff                           !important;
    object-fit      : contain                           !important;
    padding         : 0                                 !important;
    width           : 170px                             !important;
    height          : 170px                             !important;
    box-sizing      : border-box                        !important;
    flex            : 0 0 auto                          !important;
}

img#candidate_pic {
    float   : left              !important;
    margin  : 14px 0 0 150px    !important;
}

img#running_mate_pic {
    float   : right             !important;
    margin  : 14px 150px 0 0    !important;
}

.takafuji-bottom-strip img#candidate_pic,
.takafuji-bottom-strip img#running_mate_pic {
    float   : none  !important;
    margin  : 0     !important;
}

.inner_window_sign_display {
    background      : transparent           !important;
    border          : none                  !important;
    box-shadow      : none                  !important;
    display         : flex                  !important;
    flex-direction  : column                !important;
    align-items     : center                !important;
    justify-content : center                !important;
    gap             : 0                     !important;
    width           : auto                  !important;
    height          : 170px                 !important;
    min-height      : 170px                 !important;
    margin          : 14px 326px 0 326px    !important;
    padding         : 0                     !important;
    flex            : 0 0 auto              !important;
}

.takafuji-bottom-strip .inner_window_sign_display {
    margin  : 0 !important;
    padding : 0 !important;
}

.inner_window_sign_display.tk-banner-hidden, #campaign_sign.tk-banner-hidden    {display: none !important}
#progress_bar                                                                   {display: none !important}

#campaign_sign {
    background-position : center        !important;
    background-size     : contain       !important;
    background-repeat   : no-repeat     !important;
    background-color    : transparent   !important;
    border              : none          !important;
    box-shadow          : none          !important;
    height              : 170px         !important;
    width               : auto          !important;
    min-width           : 0             !important;
    margin              : 0             !important;
    padding             : 0             !important;
    display             : flex          !important;
    align-items         : center        !important;
    justify-content     : center        !important;
}

#campaign_sign img.takafuji-banner-img {
    display         : block                             !important;
    height          : 170px                             !important;
    width           : auto                              !important;
    max-width       : 380px                             !important;
    border          : 2px solid var(--tk-base, #006464) !important;
    border-radius   : 5px                               !important;
    box-shadow      : none                              !important;
    box-sizing      : border-box                        !important;
    margin          : 0                                 !important;
    padding         : 0                                 !important;
}

#campaign_sign p {
    color       : transparent   !important;
    visibility  : hidden        !important;
    margin      : 0             !important;
    line-height : 0             !important;
    font-size   : 0             !important;
}

.visit_text, #margin_switcher, #difficulty_mult, #overall_details_button, #recommended_reading_button   {display        : none !important}
#state_info p:not(.takafuji-keep), #state_result_data_summary p:not(.takafuji-keep)                     {display        : none !important}
#game_window h3, #game_window h4                                                                        {text-transform : none !important}

#overall_result_container   button,
#state_result_container     button,
#overall_result             button,
#state_result               button,
#pvswitcher, #ev_est {display: none !important}

#main_content_area {
    height      : auto          !important;
    margin      : 0             !important;
    box-sizing  : border-box    !important;
}

#main_content_area:has(#map_container):not([style*="display: none"]) {
    display     : flex          !important;
    align-items : flex-start    !important;
    gap         : 4px           !important;
    padding     : 10px 12px 0   !important;
    box-sizing  : border-box    !important;
}

#game_window:has(#map_container), #game_window:has(#results_container) {padding-bottom: 10px !important}

#map_container {
    background          : transparent   !important;
    background-color    : transparent   !important;
    border              : none          !important;
    box-shadow          : none          !important;
    float               : none          !important;
    margin              : 0             !important;
    height              : auto          !important;
    min-height          : 0             !important;
    flex                : 1 1 75%       !important;
}

#menu_container {
    background          : transparent   !important;
    background-color    : transparent   !important;
    border              : none          !important;
    box-shadow          : none          !important;
    float               : none          !important;
    margin              : 0             !important;
    display             : flex          !important;
    flex-direction      : column        !important;
    gap                 : 0             !important;
    padding             : 4px 4px 4px 0 !important;
    color               : #ffffff       !important;
    flex                : 0 0 22%       !important;
    width               : auto          !important;
    box-sizing          : border-box    !important;
}

#game_window:has(#final_result_button) #menu_container, #main_content_area.takafuji-election-night #menu_container {display: none !important}

#game_window:has(#final_result_button) #main_content_area:has(#map_container), #main_content_area.takafuji-election-night:has(#map_container) {
    flex-direction  : column        !important;
    align-items     : stretch       !important;
    justify-content : flex-start    !important;
    gap             : 4px           !important;
    padding         : 12px 14px 4px !important;
}

#game_window:has(#final_result_button), #game_window:has(#main_content_area.takafuji-election-night)                            {padding-bottom : 6px   !important}
#game_window:has(#final_result_button) #map_footer, #game_window:has(#main_content_area.takafuji-election-night) #map_footer    {display        : none  !important}

#game_window:has(#final_result_button) #map_container, #main_content_area.takafuji-election-night #map_container {
    margin      : 0         !important;
    width       : 100%      !important;
    max-width   : 100%      !important;
    flex        : 0 0 auto  !important;
}

#map_footer:empty {display: none !important}

@keyframes tkLivePulse {
    0%, 100%    {opacity: 1}
    50%         {opacity: 0.35}
}

@keyframes tkStampPop {
    0% {
        opacity     : 0;
        transform   : scale(1.35);
    }

    100% {
        opacity     : 1;
        transform   : scale(1);
    }
}

@keyframes tkF1MoveUp {
    0% {
        background-color    : rgba(46, 204, 113, 0.34);
        box-shadow          : inset 3px 0 0 #2ecc71;
    }

    65% {
        background-color    : rgba(46, 204, 113, 0.14);
        box-shadow          : inset 3px 0 0 rgba(46, 204, 113, 0.6);
    }

    100% {
        background-color    : transparent;
        box-shadow          : inset 0 0 0 transparent;
    }
}

@keyframes tkF1MoveDown {
    0% {
        background-color    : rgba(231, 76, 60, 0.28);
        box-shadow          : inset 3px 0 0 #e74c3c;
    }

    65% {
        background-color    : rgba(231, 76, 60, 0.10);
        box-shadow          : inset 3px 0 0 rgba(231, 76, 60, 0.5);
    }

    100% {
        background-color    : transparent;
        box-shadow          : inset 0 0 0 transparent;
    }
}

#takafuji_tv_broadcast {
    width           : 100%;
    box-sizing      : border-box;
    background      : var(--tk-tv-bg-top, rgba(0, 32, 36, 0.96));
    border          : 1.5px solid var(--tk-tv-border, rgba(110, 195, 195, 0.36));
    border-top      : 3px solid var(--tk-base, #006464);
    border-radius   : 7px;
    box-shadow      : none;
    color           : var(--tk-tv-text, #f2fafa);
    overflow        : hidden;
    font-family     : var(--tk-font, "Segoe UI", "Helvetica Neue", Helvetica, Arial, sans-serif);
    text-align      : left;
}

.tk-tv-head {
    display         : flex;
    align-items     : center;
    justify-content : space-between;
    gap             : 12px;
    padding         : 7px 14px;
    background      : var(--tk-tv-head-2, #00353a);
    border-bottom   : 1px solid rgba(255, 255, 255, 0.14);
}

.tk-tv-brand {
    display     : flex;
    align-items : center;
    gap         : 9px;
}

.tk-tv-live {
    display         : inline-flex;
    align-items     : center;
    gap             : 5px;
    background      : #c83232;
    color           : #ffffff;
    font-size       : 10.5px;
    font-weight     : 700;
    letter-spacing  : 0.9px;
    padding         : 2px 7px;
    border-radius   : 3px;
}

.tk-tv-live-dot {
    width           : 6px;
    height          : 6px;
    border-radius   : 50%;
    background      : #ffffff;
    animation       : tkLivePulse 1s ease-in-out infinite;
}

.tk-tv-title {
    font-size       : 14.5px;
    font-weight     : 700;
    letter-spacing  : 0.4px;
    color           : #ffffff;
}

.tk-tv-meta {
    display                 : flex;
    align-items             : center;
    gap                     : 10px;
    font-size               : 12px;
    color                   : var(--tk-tv-meta, #cbe8e8);
    font-variant-numeric    : tabular-nums;
}

#takafuji_tv_broadcast #final_result_button {
    height      : 24px      !important;
    line-height : 20px      !important;
    padding     : 0 11px    !important;
    font-size   : 12px      !important;
    margin      : 0         !important;
}

.tk-tv-prog-wrap {
    width           : 92px;
    height          : 6px;
    background      : rgba(255, 255, 255, 0.14);
    border-radius   : 99px;
    overflow        : hidden;
}

.tk-tv-prog-fill {
    height      : 100%;
    width       : 0%;
    background  : var(--tk-base, #006464);
    transition  : width 0.45s ease;
}

.tk-tv-rows {
    display         : flex;
    flex-direction  : column;
    padding         : 8px 14px 10px;
    gap             : 7px;
}

.tk-tv-row {
    position                : relative;
    display                 : grid;
    grid-template-columns   : 36px 175px 1fr 96px;
    align-items             : center;
    gap                     : 10px;
    padding                 : 4px 6px;
    border-radius           : 5px;
    background              : rgba(255, 255, 255, 0.035);
    transition              : background-color 0.25s ease;
    will-change             : transform;
}

.tk-tv-row.is-leader {background: rgba(255, 255, 255, 0.075)}

.tk-tv-row.is-move-up {
    z-index     : 2;
    animation   : tkF1MoveUp 2s ease-out;
}

.tk-tv-row.is-move-down {
    z-index     : 1;
    animation   : tkF1MoveDown 2s ease-out;
}

.tk-tv-delta {
    position        : absolute;
    inset           : 0;
    display         : none;
    align-items     : center;
    justify-content : center;
    color           : #ffffff;
    font-size       : 16px;
    font-weight     : 700;
    line-height     : 1;
    pointer-events  : none;
    animation       : tkStampPop 0.25s ease-out forwards;
}

.tk-tv-delta.is-up {
    display     : flex;
    background  : #229954;
}

.tk-tv-delta.is-down {
    display     : flex;
    background  : #c83232;
}

.tk-tv-avatar {
    position        : relative;
    width           : 36px;
    height          : 36px;
    border-radius   : 5px;
    border          : 2px solid var(--tk-border, #5f9696);
    object-fit      : cover;
    object-position : top center;
    background      : var(--tk-tv-avatar-bg, #0c2628);
    display         : flex;
    align-items     : center;
    justify-content : center;
    font-size       : 13px;
    font-weight     : 700;
    color           : #ffffff;
    box-sizing      : border-box;
    overflow        : hidden;
}

.tk-tv-avatar img {
    width           : 100%;
    height          : 100%;
    object-fit      : cover;
    object-position : top center;
    display         : block;
}

.tk-tv-name-col {
    display         : flex;
    flex-direction  : column;
    min-width       : 0;
}

.tk-tv-name-line {
    display     : flex;
    align-items : center;
    gap         : 6px;
}

.tk-tv-name {
    font-size       : 13.5px;
    font-weight     : 700;
    color           : #ffffff;
    white-space     : nowrap;
    overflow        : hidden;
    text-overflow   : ellipsis;
}

.tk-tv-party {
    font-size       : 11px;
    color           : var(--tk-tv-sub, #9cc6c6);
    white-space     : nowrap;
    overflow        : hidden;
    text-overflow   : ellipsis;
}

.tk-tv-stamp {
    display         : none;
    align-items     : center;
    justify-content : center;
    background      : var(--tk-header-mid, #005757);
    border          : 1px solid var(--tk-tooltip-border, #4aa3a3);
    color           : #ffffff;
    font-size       : 10.5px;
    font-weight     : 700;
    letter-spacing  : 0.4px;
    padding         : 1px 6px;
    border-radius   : 3px;
    line-height     : 1.25;
    animation       : tkStampPop 0.25s ease-out forwards;
}

.tk-tv-stamp.is-called {display: inline-flex}

.tk-tv-track {
    position        : relative;
    height          : 18px;
    background      : rgba(255, 255, 255, 0.08);
    border-radius   : 3px;
    overflow        : hidden;
}

.tk-tv-bar {
    height          : 100%;
    width           : 0%;
    border-radius   : 3px;
    transition      : width 0.55s cubic-bezier(0.22, 1, 0.36, 1);
}

.tk-tv-stats {
    display                 : flex;
    flex-direction          : column;
    align-items             : flex-end;
    font-variant-numeric    : tabular-nums;
    line-height             : 1.18;
}

.tk-tv-pct {
    font-size   : 15px;
    font-weight : 700;
    color       : #ffffff;
}

.tk-tv-votes {
    font-size   : 11px;
    color       : var(--tk-tv-sub, #9cc6c6);
}

.tk-tv-counted-mobile {display: none}

@keyframes tkTickerRoll {
    0%      {transform: translateX(0)}
    100%    {transform: translateX(-50%)}
}

.tk-tv-ticker-dup {display: none}

.tk-tv-ticker {
    display         : flex;
    align-items     : center;
    justify-content : space-between;
    gap             : 10px;
    padding         : 6px 14px;
    background      : var(--tk-tv-ticker-bg, rgba(0, 14, 18, 0.72));
    border-top      : 1px solid rgba(255, 255, 255, 0.1);
    font-size       : 12px;
    color           : var(--tk-tv-ticker-fg, #c6e6e6);
    white-space     : nowrap;
    overflow        : hidden;
    text-overflow   : ellipsis;
}

.tk-tv-ticker-track {
    display         : flex;
    align-items     : center;
    justify-content : space-between;
    gap             : 10px;
    width           : 100%;
}

#overall_result_container, #state_result_container, #overall_result, #state_result, #state_info, #state_result_data_summary {
    height              : auto          !important;
    min-height          : 0             !important;
    margin              : 0             !important;
    padding             : 0 4px         !important;
    background          : transparent   !important;
    background-color    : transparent   !important;
    border              : none          !important;
    box-shadow          : none          !important;
    color               : #ffffff       !important;
    text-shadow         : none          !important;
}

#state_info                                                                                                                 {margin-top : 16px !important}
#overall_result > h3, #overall_result_container > h3, #state_info > h3, #state_result_container > h3, #state_result > h3    {display    : none !important}

#overall_result ul {
    list-style  : none  !important;
    padding     : 0     !important;
    margin      : 0     !important;
    text-align  : left  !important;
}

#overall_result li {
    color       : #ffffff   !important;
    font-size   : 13.5px    !important;
    line-height : 1.24      !important;
    margin      : 1px 0     !important;
    padding     : 0         !important;
}

#state_info p.takafuji-keep, #state_result_data_summary p.takafuji-keep, #state_info h4                                 {display: none !important}
#main_content_area:has(#map_container) #state_result, #main_content_area:has(#map_container) #state_result_data_summary {display: none !important}

.takafuji-map-place-name {
    color       : #ffffff       !important;
    font-weight : 700           !important;
    font-size   : 16px          !important;
    margin      : 0 0 16px 0    !important;
    text-align  : left          !important;
    text-shadow : none          !important;
}

#state_info ul, #state_result_data_summary ul {
    list-style  : none  !important;
    padding     : 0     !important;
    margin      : 0     !important;
    text-align  : left  !important;
}

#state_info li, #state_result_data_summary li {
    color       : var(--tk-ink-light-bright, #e4f5f5)   !important;
    font-size   : 13.5px                                !important;
    line-height : 1.28                                  !important;
    padding     : 0                                     !important;
    margin      : 0                                     !important;
}

#state_info .tooltip, #state_result_data_summary .tooltip {
    display         : inline        !important;
    background      : transparent   !important;
    border          : none          !important;
    color           : #ffffff       !important;
    font-weight     : 700           !important;
    cursor          : default       !important;
    padding         : 0             !important;
    text-decoration : none          !important;
}

#state_info .tooltip .tooltiptext, #state_result_data_summary .tooltip .tooltiptext {display: none !important}

#map_footer {
    display         : flex          !important;
    justify-content : center        !important;
    align-items     : center        !important;
    flex-wrap       : wrap          !important;
    gap             : 10px          !important;
    padding         : 4px 14px 0    !important;
    margin          : 0             !important;
}

#results_container {
    height      : auto          !important;
    padding     : 6px 20px 2px  !important;
    box-sizing  : border-box    !important;
    color       : #ffffff       !important;
}

#results_container::after {
    content : "";
    display : table;
    clear   : both;
}

#results_container > br, #overall_vote_statistics br {display: none !important}

#results_container img.person_image {
    float           : left                              !important;
    width           : 205px                             !important;
    height          : auto                              !important;
    max-height      : 245px                             !important;
    margin          : 2px 10px 0 0                      !important;
    border          : 2px solid var(--tk-base, #006464) !important;
    border-radius   : 5px                               !important;
    box-shadow      : none                              !important;
    background      : #ffffff                           !important;
    object-fit      : contain                           !important;
    box-sizing      : border-box                        !important;
}

#final_results_description {
    color       : #ffffff   !important;
    font-size   : 14.5px    !important;
    line-height : 1.56      !important;
    text-align  : justify   !important;
}

#final_results_description h3 {
    color           : #ffffff   !important;
    font-size       : 1.45em    !important;
    font-weight     : 700       !important;
    line-height     : 1.2       !important;
    text-align      : center    !important;
    margin          : 0 0 4px 0 !important;
    padding         : 0         !important;
    text-shadow     : none      !important;
}

#final_results_description p {
    color       : #ffffff       !important;
    margin      : 0 0 10px 0    !important;
    text-align  : justify       !important;
}

#final_results_description p:last-child {margin-bottom  : 8px       !important}
#overall_vote_statistics                {margin-top     : 14px      !important}
.person_image                           {object-fit     : contain   !important}

.takafuji-end-nav {
    display         : flex          !important;
    justify-content : center        !important;
    align-items     : center        !important;
    flex-wrap       : wrap          !important;
    gap             : 8px           !important;
    margin          : 6px auto 2px  !important;
    padding         : 0             !important;
}

.takafuji-end-nav button {margin: 0 !important}

#map_footer.takafuji-end-nav {
    gap     : 8px           !important;
    padding : 6px 14px 2px  !important;
    margin  : 0             !important;
}

table.takafuji-styled-table {
    border-collapse : separate                              !important;
    border-spacing  : 0                                     !important;
    margin          : 8px auto 6px auto                     !important;
    width           : auto                                  !important;
    min-width       : 0                                     !important;
    max-width       : 92%                                   !important;
    background      : var(--tk-surface-bot, #f2f8f8)        !important;
    border          : 1.5px solid var(--tk-border, #5f9696) !important;
    border-radius   : 6px                                   !important;
    overflow        : hidden                                !important;
    box-shadow      : none                                  !important;
    color           : var(--tk-ink, #142828)                !important;
    text-shadow     : none                                  !important;
}

table.takafuji-styled-table *, table.takafuji-styled-table th, table.takafuji-styled-table td, table.takafuji-styled-table span {text-shadow: none !important}

table.takafuji-styled-table th {
    background      : var(--tk-head-bot, #d2eaea)               !important;
    color           : var(--tk-ink-strong, #0b3a3a)             !important;
    border          : none                                      !important;
    border-bottom   : 1px solid var(--tk-border-soft, #a9cfcf)  !important;
    font-weight     : 600                                       !important;
    font-size       : 13.5px                                    !important;
    padding         : 7px 16px                                  !important;
    text-align      : center                                    !important;
}

table.takafuji-styled-table td {
    background      : transparent                               !important;
    color           : var(--tk-ink, #142828)                    !important;
    border          : none                                      !important;
    border-bottom   : 1px solid var(--tk-border-row, #dceaea)   !important;
    font-size       : 13.5px                                    !important;
    padding         : 6px 16px                                  !important;
    text-align      : center                                    !important;
    vertical-align  : middle                                    !important;
}

table.takafuji-styled-table td:first-child {
    text-align      : left !important;
    padding-left    : 10px !important;
}

table.takafuji-styled-table tr:nth-child(even)  td {background      : var(--tk-surface-alt, #f5fbfb)    !important}
table.takafuji-styled-table tr:last-child       td {border-bottom   : none                              !important}

table.takafuji-styled-table .takafuji-table-swatch {
    display         : inline-block                  !important;
    width           : 12px                          !important;
    height          : 12px                          !important;
    min-width       : 12px                          !important;
    min-height      : 12px                          !important;
    padding         : 0                             !important;
    margin          : 0 6px 0 0                     !important;
    vertical-align  : middle                        !important;
    border-radius   : 2px                           !important;
    border          : 1px solid rgba(0, 0, 0, 0.25) !important;
    box-sizing      : border-box                    !important;
    line-height     : 12px                          !important;
}

#drop_down_area_state {
    width       : 100%          !important;
    margin      : 0             !important;
    padding     : 0             !important;
    box-sizing  : border-box    !important;
}

#sort_tab_area, #state_tab_area {
    text-align  : center    !important;
    margin      : 0         !important;
    padding     : 0         !important;
}

#game_window:not(:has(#map_container)) #state_result_container,
#game_window:not(:has(#map_container)) #state_result_data_summary,
#game_window:not(:has(#map_container)) #state_result_data_details,
#game_window:not(:has(#map_container)) :has(.takafuji-state-controls) {
    width           : 100%          !important;
    max-width       : 100%          !important;
    float           : none          !important;
    margin-left     : 0             !important;
    margin-right    : 0             !important;
    padding-left    : 0             !important;
    padding-right   : 0             !important;
    box-sizing      : border-box    !important;
    text-align      : center        !important;
}

.takafuji-state-controls {
    display         : flex              !important;
    justify-content : center            !important;
    align-items     : center            !important;
    flex-wrap       : wrap              !important;
    gap             : 8px               !important;
    width           : 100%              !important;
    float           : none              !important;
    clear           : both              !important;
    margin          : 2px auto 10px     !important;
    padding         : 0                 !important;
    box-sizing      : border-box        !important;
}

#game_window .takafuji-state-controls select, .takafuji-state-controls select {margin: 0 !important}

.takafuji-export-row {
    display         : flex          !important;
    justify-content : center        !important;
    align-items     : center        !important;
    gap             : 8px           !important;
    margin          : 12px auto 6px !important;
}

.takafuji-load-btn {
    display         : inline-flex                           !important;
    align-items     : center                                !important;
    justify-content : center                                !important;
    background      : var(--tk-btn-bot, #e7f0f0)            !important;
    border          : 1.5px solid var(--tk-border, #5f9696) !important;
    border-radius   : 5px                                   !important;
    color           : var(--tk-ink-btn, #0d2b2b)            !important;
    cursor          : pointer                               !important;
    font-weight     : normal                                !important;
    font-size       : 13.5px                                !important;
    height          : 30px                                  !important;
    line-height     : 26px                                  !important;
    padding         : 0 14px                                !important;
    box-sizing      : border-box                            !important;
    box-shadow      : none                                  !important;
    text-decoration : none                                  !important;
    margin          : 0                                     !important;
    text-shadow     : none                                  !important;
}

.takafuji-load-btn:hover {
    background      : var(--tk-btn-hover,   #d4e8e8)    !important;
    border-color    : var(--tk-base,        #006464)    !important;
    box-shadow      : none                              !important;
}

#recommended_reading_box {
    background      : var(--tk-ref-box-bg, rgba(0, 38, 38, 0.5))    !important;
    border          : 1px solid rgba(255, 255, 255, 0.22)           !important;
    border-radius   : 6px                                           !important;
    padding         : 12px 16px                                     !important;
    margin          : 10px auto                                     !important;
    color           : #ffffff                                       !important;
}

.takafuji-ref-box, .takafuji-ref-box h3, .takafuji-ref-box p, .takafuji-ref-box a {
    color       : #ffffff   !important;
    text-shadow : none      !important;
}

.takafuji-ref-box a         {text-decoration    : underline                             !important}
.takafuji-ref-box a:hover   {color              : var(--tk-link-hover-dark, #b8f2f2)    !important}

@keyframes tkEqBar1 {
    0%, 100%    {height: 4px}
    50%         {height: 13px}
}

@keyframes tkEqBar2 {
    0%, 100%    {height: 11px}
    45%         {height: 4px}
    80%         {height: 14px}
}

@keyframes tkEqBar3 {
    0%, 100%    {height: 6px}
    35%         {height: 12px}
    70%         {height: 3px}
}

#takafuji_music_player {
    width           : 100%;
    box-sizing      : border-box;
    margin          : 0 auto 0.35em;
    background      : var(--tk-mp-bg-top, rgba(0, 44, 46, 0.96));
    border          : 1px solid rgba(255, 255, 255, 0.24);
    border-top      : 2px solid var(--tk-bright, #007777);
    border-radius   : 6px;
    box-shadow      : none;
    color           : var(--tk-tv-text, #eef9f9);
    font-family     : var(--tk-font, "Segoe UI", "Helvetica Neue", Helvetica, Arial, sans-serif);
    overflow        : hidden;
    user-select     : none;
    outline         : none;
}

#takafuji_music_player.tk-mp-hidden {display: none !important}

.tk-mp-top {
    display         : flex;
    align-items     : center;
    justify-content : space-between;
    gap             : 12px;
    padding         : 8px 14px 7px;
    background      : var(--tk-mp-top-2, rgba(0, 52, 54, 0.35));
    border-bottom   : 1px solid rgba(255, 255, 255, 0.11);
}

.tk-mp-meta {
    display     : flex;
    align-items : center;
    gap         : 10px;
    min-width   : 0;
    flex        : 1 1 auto;
}

.tk-mp-badge {
    display                 : inline-flex;
    align-items             : center;
    gap                     : 5px;
    padding                 : 2px 5px;
    border-radius           : 4px;
    background              : var(--tk-mp-badge-bg, rgba(0, 20, 22, 0.55));
    border                  : 1px solid var(--tk-mp-badge-border, rgba(110, 195, 195, 0.3));
    font-size               : 11px;
    font-weight             : 600;
    color                   : var(--tk-mp-badge-fg, #a9dede);
    font-variant-numeric    : tabular-nums;
    flex                    : 0 0 auto;
    letter-spacing          : 0.4px;
}

.tk-mp-eq {
    display     : inline-flex;
    align-items : flex-end;
    gap         : 2px;
    height      : 14px;
    width       : 10px;
}

.tk-mp-eq span {
    display         : block;
    width           : 2px;
    flex            : 0 0 2px;
    height          : 4px;
    border-radius   : 1px;
    background      : var(--tk-mp-eq, #6fd3d3);
    transition      : height 0.18s ease, opacity 0.18s ease;
    opacity         : 0.55;
}

#takafuji_music_player.is-playing .tk-mp-eq span                    {opacity    : 1}
#takafuji_music_player.is-playing .tk-mp-eq span:nth-child(1)       {animation  : tkEqBar1 0.85s ease-in-out infinite}
#takafuji_music_player.is-playing .tk-mp-eq span:nth-child(2)       {animation  : tkEqBar2 0.72s ease-in-out infinite}
#takafuji_music_player.is-playing .tk-mp-eq span:nth-child(3)       {animation  : tkEqBar3 0.94s ease-in-out infinite}

@keyframes tkMpMarquee {
    0%      {transform: translateX(0)}
    100%    {transform: translateX(-50%)}
}

.tk-mp-track-text {
    display         : flex;
    flex-direction  : column;
    justify-content : center;
    min-width       : 0;
    flex            : 1 1 auto;
    line-height     : 1.22;
    gap             : 1px;
}

.tk-mp-track-title {
    font-size       : 14px;
    font-weight     : 700;
    color           : #ffffff;
    white-space     : nowrap;
    overflow        : hidden;
    text-overflow   : ellipsis;
}

.tk-mp-track-title.is-overflow {text-overflow: clip}

.tk-mp-track-title-inner {
    display     : inline-flex;
    white-space : nowrap;
}

.tk-mp-track-title-seg {
    display     : inline-block;
    white-space : nowrap;
}

.tk-mp-track-title-seg.is-dup                                   {display        : none}
.tk-mp-track-title.is-overflow .tk-mp-track-title-seg           {padding-right  : 20px}
.tk-mp-track-title.is-overflow .tk-mp-track-title-seg.is-dup    {display        : inline-block}
.tk-mp-track-title.is-overflow .tk-mp-track-title-inner         {animation      : tkMpMarquee 7s linear infinite}

.tk-mp-track-artist {
    font-size       : 11px;
    font-weight     : 400;
    color           : var(--tk-mp-artist, #a6d4d4);
    white-space     : nowrap;
    overflow        : hidden;
    text-overflow   : ellipsis;
}

.tk-mp-modes {
    display     : flex;
    align-items : center;
    gap         : 4px;
    flex        : 0 0 auto;
}

#takafuji_music_player .tk-mp-playlist {
    height              : 28px;
    padding             : 0 22px 0 8px;
    margin              : 0 2px 0 0;
    border              : 1px solid var(--tk-mp-badge-border, rgba(110, 195, 195, 0.3));
    border-radius       : 5px;
    background-color    : var(--tk-mp-badge-bg, rgba(0, 20, 22, 0.55));
    background-image    : url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10' viewBox='0 0 12 12'%3E%3Cpath fill='none' stroke='%23cdeaea' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round' d='M2.5 4.5L6 8l3.5-3.5'/%3E%3C/svg%3E");
    background-repeat   : no-repeat;
    background-position : right 6px center;
    background-size     : 10px 10px;
    color               : var(--tk-mp-btn-fg, #cdeaea);
    font-family         : var(--tk-font, "Segoe UI", "Helvetica Neue", Helvetica, Arial, sans-serif);
    font-size           : 11.5px;
    font-weight         : 600;
    line-height         : 26px;
    cursor              : pointer;
    outline             : none;
    appearance          : none;
    -webkit-appearance  : none;
    box-sizing          : border-box;
    transition          : background-color 0.14s ease, border-color 0.14s ease, color 0.14s ease;
}

#takafuji_music_player .tk-mp-playlist:hover {
    background-color    : rgba(255, 255, 255, 0.11);
    border-color        : var(--tk-mp-btn-hover-border, rgba(140, 215, 215, 0.28));
    color               : #ffffff;
}

#takafuji_music_player .tk-mp-playlist:focus-visible {
    border-color    : var(--tk-mp-btn-focus-border, #7ee0e0);
    box-shadow      : none;
}

#takafuji_music_player .tk-mp-playlist option {
    background-color    : var(--tk-deepest, #002e2e);
    color               : #ffffff;
}

.tk-mp-deck {
    display     : flex;
    align-items : center;
    gap         : 14px;
    padding     : 8px 14px 9px;
}

.tk-mp-transport {
    display     : flex;
    align-items : center;
    gap         : 6px;
    flex        : 0 0 auto;
}

.tk-mp-btn {
    position        : relative;
    display         : inline-flex;
    align-items     : center;
    justify-content : center;
    width           : 28px;
    height          : 28px;
    padding         : 0;
    margin          : 0;
    border          : 1px solid transparent;
    border-radius   : 5px;
    background      : transparent;
    color           : var(--tk-mp-btn-fg, #cdeaea);
    cursor          : pointer;
    transition      : background-color 0.14s ease, border-color 0.14s ease, color 0.14s ease, transform 0.1s ease;
    box-sizing      : border-box;
    outline         : none;
}

.tk-mp-btn:hover {
    background      : rgba(255, 255, 255, 0.11);
    border-color    : var(--tk-mp-btn-hover-border, rgba(140, 215, 215, 0.28));
    color           : #ffffff;
}

.tk-mp-btn:active {transform: none}

.tk-mp-btn:focus-visible {
    border-color    : var(--tk-mp-btn-focus-border, #7ee0e0);
    box-shadow      : none;
}

.tk-mp-btn svg {
    width           : 16px;
    height          : 16px;
    display         : block;
    pointer-events  : none;
}

.tk-mp-btn.is-active {
    background      : var(--tk-mp-btn-active-bg, rgba(0, 128, 128, 0.45));
    border-color    : var(--tk-mp-btn-active-border, rgba(111, 211, 211, 0.55));
    color           : #ffffff;
}

.tk-mp-btn.tk-mp-play {
    width           : 34px;
    height          : 34px;
    border-radius   : 50%;
    background      : var(--tk-mp-play-bot, #005b5b);
    border          : 1.5px solid var(--tk-mp-play-border, rgba(152, 232, 232, 0.52));
    color           : #ffffff;
    box-shadow      : none;
}

.tk-mp-btn.tk-mp-play:hover {
    background      : var(--tk-mp-play-hover-bot, #006a6a);
    border-color    : var(--tk-mp-play-hover-border, rgba(190, 245, 245, 0.78));
}

.tk-mp-btn.tk-mp-play svg {
    width   : 17px;
    height  : 17px;
}

.tk-mp-scrub {
    display     : flex;
    align-items : center;
    gap         : 9px;
    flex        : 1 1 auto;
    min-width   : 140px;
}

.tk-mp-time {
    font-size               : 11px;
    color                   : var(--tk-mp-time, #a4d1d1);
    min-width               : 34px;
    text-align              : center;
    font-variant-numeric    : tabular-nums;
    flex                    : 0 0 auto;
}

.tk-mp-bar-wrap {
    position    : relative;
    flex        : 1 1 auto;
    height      : 20px;
    display     : flex;
    align-items : center;
    cursor      : pointer;
}

.tk-mp-bar-track {
    position        : absolute;
    left            : 0;
    right           : 0;
    height          : 5px;
    border-radius   : 99px;
    background      : rgba(255, 255, 255, 0.14);
    overflow        : hidden;
    pointer-events  : none;
}

.tk-mp-bar-buf {
    position            : absolute;
    inset               : 0;
    background          : var(--tk-mp-buf, rgba(154, 224, 224, 0.26));
    transform-origin    : left center;
    transform           : scaleX(0);
    pointer-events      : none;
}

.tk-mp-bar-fill {
    position            : absolute;
    inset               : 0;
    background          : var(--tk-mp-fill, #4dc8c8);
    transform-origin    : left center;
    transform           : scaleX(0);
    pointer-events      : none;
}

.tk-mp-bar-thumb {
    position        : absolute;
    left            : 0;
    width           : 12px;
    height          : 12px;
    margin-left     : -6px;
    border-radius   : 50%;
    background      : var(--tk-mp-thumb-bg, #eafafa);
    border          : 2px solid var(--tk-base, #006464);
    box-shadow      : none;
    pointer-events  : none;
    transform       : translate3d(0, 0, 0);
    box-sizing      : border-box;
    transition      : width 0.12s ease, height 0.12s ease, margin-left 0.12s ease;
}

.tk-mp-bar-wrap:hover .tk-mp-bar-thumb {
    width       : 14px;
    height      : 14px;
    margin-left : -7px;
}

.tk-mp-seeker {
    position    : absolute;
    inset       : 0;
    width       : 100%;
    height      : 100%;
    margin      : 0;
    opacity     : 0;
    cursor      : pointer;
    z-index     : 2;
}

.tk-mp-vol {
    display     : flex;
    align-items : center;
    gap         : 6px;
    flex        : 0 0 auto;
}

.tk-mp-vol-wrap {
    position    : relative;
    width       : 76px;
    height      : 18px;
    display     : flex;
    align-items : center;
    cursor      : pointer;
}

.tk-mp-vol-track {
    position        : absolute;
    left            : 0;
    right           : 0;
    height          : 4px;
    border-radius   : 99px;
    background      : rgba(255, 255, 255, 0.18);
    overflow        : hidden;
    pointer-events  : none;
}

.tk-mp-vol-fill {
    position            : absolute;
    inset               : 0;
    background          : var(--tk-mp-fill, #4dc8c8);
    transform-origin    : left center;
    transform           : scaleX(0.25);
    pointer-events      : none;
}

.tk-mp-vol-thumb {
    position        : absolute;
    left            : 25%;
    width           : 11px;
    height          : 11px;
    margin-left     : -5.5px;
    border-radius   : 50%;
    background      : var(--tk-mp-thumb-bg, #eafafa);
    border          : 1.5px solid var(--tk-header-mid, #005757);
    box-shadow      : none;
    pointer-events  : none;
    box-sizing      : border-box;
}

.tk-mp-vol-slider {
    position    : absolute;
    inset       : 0;
    width       : 100%;
    height      : 100%;
    margin      : 0;
    padding     : 0;
    opacity     : 0;
    cursor      : pointer;
    z-index     : 2;
}

.tk-mp-vol-pct {
    font-size               : 11px;
    color                   : var(--tk-mp-time, #a4d1d1);
    min-width               : 30px;
    text-align              : right;
    font-variant-numeric    : tabular-nums;
}

@media only screen and (max-width: 768px) {
    .tk-mp-top {
        padding : 7px 10px 6px;
        gap     : 8px;
    }

    #takafuji_music_player .tk-mp-playlist {
        font-size   : 11px;
        padding     : 0 20px 0 6px;
    }

    .tk-mp-deck {
        flex-wrap       : wrap;
        gap             : 8px 10px;
        padding         : 7px 10px 8px;
        justify-content : space-between;
    }

    .tk-mp-scrub {
        order   : -1;
        flex    : 1 0 100%;
    }

    .tk-mp-vol-wrap {width: 64px}
}

@media only screen and (max-width: 768px) {
    #takafuji_music_player {
        order   : -1            !important;
        margin  : 2px 0 6px 0   !important;
    }

    #takafuji_floating_tooltip, #takafuji_floating_tooltip.has-img {
        width           : calc(100vw - 24px)                            !important;
        max-width       : calc(100vw - 24px)                            !important;
        left            : 12px                                          !important;
        right           : 12px                                          !important;
        box-sizing      : border-box                                    !important;
        border          : 1.5px solid var(--tk-tooltip-border, #4aa3a3) !important;
        border-radius   : 6px                                           !important;
        padding         : 9px 11px                                      !important;
    }

    #takafuji_floating_tooltip .tk-tooltip-body {display: block !important}

    #takafuji_floating_tooltip .tk-tooltip-body::after {
        content : "";
        display : table;
        clear   : both;
    }

    #takafuji_floating_tooltip .tk-tooltip-img {
        float       : left          !important;
        width       : auto          !important;
        max-width   : 42%           !important;
        height      : 84px          !important;
        max-height  : 84px          !important;
        margin      : 2px 8px 0 0   !important;
        object-fit  : cover         !important;
    }

    #takafuji_floating_tooltip .tk-tooltip-text {
        display : block !important;
        width   : auto  !important;
    }

    .inner_window_question                                                                      {margin     : 10px 8px 0 8px    !important}
    .takafuji-bottom-strip, img#candidate_pic, img#running_mate_pic, .inner_window_sign_display {display    : none              !important}

    #main_content_area {
        width       : 100%          !important;
        max-width   : 100%          !important;
        min-width   : 0             !important;
        box-sizing  : border-box    !important;
        overflow-x  : hidden        !important;
    }

    #main_content_area:has(#map_container):not([style*="display: none"]) {
        flex-direction  : column        !important;
        align-items     : stretch       !important;
        width           : 100%          !important;
        max-width       : 100%          !important;
        padding         : 10px 8px 4px  !important;
        gap             : 6px           !important;
        box-sizing      : border-box    !important;
    }

    #game_window:has(#final_result_button) #main_content_area:has(#map_container), #main_content_area.takafuji-election-night:has(#map_container) {
        padding     : 8px 8px 4px   !important;
        width       : 100%          !important;
        max-width   : 100%          !important;
        overflow-x  : hidden        !important;
        box-sizing  : border-box    !important;
    }

    #takafuji_tv_broadcast {
        width       : 100%          !important;
        max-width   : 100%          !important;
        min-width   : 0             !important;
        overflow    : hidden        !important;
        box-sizing  : border-box    !important;
    }

    #map_container {
        width       : 100%      !important;
        max-width   : 100%      !important;
        min-width   : 0         !important;
        flex        : 0 0 auto  !important;
    }

    #map_container svg text.tk-map-label {font-size: 22px !important}

    #menu_container {
        width                   : 100%                          !important;
        max-width               : 100%                          !important;
        min-width               : 0                             !important;
        flex                    : 0 0 auto                      !important;
        display                 : grid                          !important;
        grid-template-columns   : minmax(0, 1fr) minmax(0, 1fr) !important;
        gap                     : 8px 12px                      !important;
        align-items             : start                         !important;
        padding                 : 6px 4px 2px                   !important;
        box-sizing              : border-box                    !important;
    }

    #overall_result_container, #state_result_container {
        width       : 100%  !important;
        min-width   : 0     !important;
        padding     : 0     !important;
    }

    #state_info                 {margin-top     : 0     !important}
    .takafuji-map-place-name    {margin-bottom  : 6px   !important}

    .tk-tv-head {
        flex-direction  : column    !important;
        align-items     : stretch   !important;
        padding         : 7px 10px  !important;
        gap             : 6px       !important;
    }

    .tk-tv-brand {
        display                 : grid          !important;
        grid-template-columns   : auto 1fr auto !important;
        align-items             : center        !important;
        width                   : 100%          !important;
        gap                     : 8px           !important;
    }

    .tk-tv-title {
        font-size       : 13px      !important;
        text-align      : center    !important;
        white-space     : nowrap    !important;
        overflow        : hidden    !important;
        text-overflow   : ellipsis  !important;
    }

    .tk-tv-meta {
        display                 : grid          !important;
        grid-template-columns   : auto 1fr auto !important;
        align-items             : center        !important;
        width                   : 100%          !important;
        gap                     : 8px           !important;
        font-size               : 11px          !important;
    }

    .tk-tv-prog-wrap {width: 100% !important}

    .tk-tv-counted-mobile {
        display     : inline !important;
        white-space : nowrap !important;
    }

    .tk-tv-rows {
        padding : 6px 8px 8px   !important;
        gap     : 5px           !important;
    }

    .tk-tv-track {display: none !important}

    .tk-tv-row {
        grid-template-columns   : 32px minmax(0, 1fr) auto  !important;
        gap                     : 8px                       !important;
        padding                 : 4px 6px                   !important;
        width                   : 100%                      !important;
        min-width               : 0                         !important;
        box-sizing              : border-box                !important;
    }

    .tk-tv-name-col {
        min-width   : 0         !important;
        overflow    : hidden    !important;
    }

    .tk-tv-avatar {
        width   : 32px !important;
        height  : 32px !important;
    }

    .tk-tv-delta    {font-size: 14px    !important}
    .tk-tv-pct      {font-size: 13.5px  !important}
    .tk-tv-votes    {font-size: 10.5px  !important}

    .tk-tv-ticker {
        display     : block         !important;
        width       : 100%          !important;
        max-width   : 100%          !important;
        padding     : 6px 0         !important;
        overflow    : hidden        !important;
        box-sizing  : border-box    !important;
    }

    .tk-tv-ticker-track {
        display         : inline-flex                       !important;
        width           : max-content                       !important;
        white-space     : nowrap                            !important;
        gap             : 0                                 !important;
        padding-left    : 0                                 !important;
        animation       : tkTickerRoll 6s linear infinite   !important;
    }

    #tk_tv_ticker_msg, #tk_tv_ticker_msg_dup    {padding-right  : 20px      !important}
    .tk-tv-ticker-dup                           {display        : inline    !important}
    #tk_tv_ticker_cnt                           {display        : none      !important}

    .takafuji-state-controls {
        flex-direction  : column            !important;
        align-items     : stretch           !important;
        width           : 92%               !important;
        max-width       : 92%               !important;
        gap             : 4px               !important;
        padding         : 0                 !important;
        margin          : 2px auto 8px auto !important;
        box-sizing      : border-box        !important;
    }

    #game_window:not(:has(#map_container)) table.takafuji-styled-table {
        width       : 92% !important;
        max-width   : 92% !important;
    }

    .takafuji-state-controls select, #game_window .takafuji-state-controls select {
        width       : 100%  !important;
        max-width   : 100%  !important;
        margin      : 0     !important;
    }

    #sort_tab_area, #state_tab_area {
        width   : 100%  !important;
        margin  : 0     !important;
        padding : 0     !important;
    }

    #results_container img.person_image {
        float       : none      !important;
        display     : block     !important;
        width       : 100%      !important;
        max-width   : 100%      !important;
        height      : auto      !important;
        max-height  : none      !important;
        margin      : 0 0 8px 0 !important;
    }

    #takafuji_tweet_window {
        width       : 92vw !important;
        max-width   : 92vw !important;
        max-height  : 86vh !important;
        height      : auto !important;
    }

    .tk-tw-body {max-height: min(350px, calc(86vh - 44px)) !important}
}
`;

        document.head.appendChild(st);
    }

    function getTooltipPortal() {
        if (typeof document === "undefined" || !document.body) return null;
        let box = document.getElementById("takafuji_floating_tooltip");

        if (!box) {
            box     = document.createElement("div");
            box.id  = "takafuji_floating_tooltip";

            document.body.appendChild(box);
        }

        return box;
    }

    if (typeof document !== "undefined" && !document._takafujiTooltipBound) {
        document._takafujiTooltipBound  = true;
        let activeTooltipTarget         = null;

        function hideTooltip() {
            activeTooltipTarget = null;

            const box = document.getElementById("takafuji_floating_tooltip");
            if (box) box.style.display = "none";
        }

        function syncTooltipImageHeight(box) {
            const img   = box.querySelector(".tk-tooltip-img");
            const txtEl = box.querySelector(".tk-tooltip-text");

            if (!img || !txtEl || img.style.display === "none") return;

            if (window.innerWidth <= 768) {
                img.style.height    = "";
                img.style.width     = "";

                return;
            }

            const h = txtEl.getBoundingClientRect().height;

            if (h > 0) {
                img.style.height    = h.toFixed(2) + "px";
                img.style.width     = "auto";
            }
        }

        function positionTooltip(target, box) {
            syncTooltipImageHeight(box);

            const rect      = target.getBoundingClientRect();
            const isMobile  = window.innerWidth <= 768;
            const bw        = isMobile ? (window.innerWidth - 24) : (box.offsetWidth || 300);
            const bh        = box.offsetHeight || 80;
            let top         = rect.bottom + 8;

            if (top + bh > window.innerHeight - 12 && rect.top - bh - 8 > 12) top = rect.top - bh - 8;
            top = Math.max(8, Math.min(window.innerHeight - bh - 8, top));

            let left        = isMobile ? 12 : Math.max(12, Math.min(window.innerWidth - bw - 12, rect.left + rect.width / 2 - bw / 2));
            box.style.top   = Math.round(top)   + "px";
            box.style.left  = Math.round(left)  + "px";
        }

        function showTooltipFor(target) {
            let text    = target.getAttribute("data-tip");
            let imgUrl  = target.getAttribute("data-tip-img");

            if (!text && target.classList.contains("tooltip")) {
                const tt = target.querySelector(".tooltiptext");
                if (tt) text = (tt.textContent || "").trim();
            }

            const box = getTooltipPortal();

            if (!text || !box) {
                hideTooltip();
                return;
            }

            activeTooltipTarget = target;
            box.textContent     = "";

            box.classList.toggle("has-img", Boolean(imgUrl));

            const bodyEl        = document.createElement("div");
            bodyEl.className    = "tk-tooltip-body";

            if (imgUrl) {
                const img       = document.createElement("img");
                img.className   = "tk-tooltip-img";
                img.alt         = "";
                img.src         = imgUrl;

                img.addEventListener("load", function () {if (activeTooltipTarget === target && box.style.display !== "none") positionTooltip(target, box)});

                img.addEventListener("error", function () {
                    img.style.display = "none";
                    box.classList.remove("has-img");
                    if (activeTooltipTarget === target && box.style.display !== "none") positionTooltip(target, box);
                });

                bodyEl.appendChild(img);
            }

            const txtEl         = document.createElement("div");
            txtEl.className     = "tk-tooltip-text";
            txtEl.textContent   = text;

            bodyEl  .appendChild(txtEl);
            box     .appendChild(bodyEl);

            box.style.display = "block";
            positionTooltip(target, box);
        }

        document.addEventListener("mouseover", function (ev) {
            const target = ev.target && ev.target.closest ? ev.target.closest(".mytooltip") : null;

            if (!target) {
                if (activeTooltipTarget) hideTooltip();
                return;
            }

            if (target !== activeTooltipTarget) showTooltipFor(target);
        });

        document.addEventListener("pointermove", function (ev) {
            if (!activeTooltipTarget) return;

            if (!activeTooltipTarget.isConnected) {
                hideTooltip();
                return;
            }

            const target = ev.target && ev.target.closest ? ev.target.closest(".mytooltip") : null;
            if (!target) hideTooltip();
        }, {passive: true});

        document.addEventListener("mouseout", function (ev) {
            if (!activeTooltipTarget) return;

            const next = ev.relatedTarget && ev.relatedTarget.closest ? ev.relatedTarget.closest(".mytooltip") : null;
            if (!next) hideTooltip();
        });

        document.addEventListener("pointerdown", function (ev) {
            const target = ev.target && ev.target.closest ? ev.target.closest(".mytooltip") : null;
            if (!target) hideTooltip();
        }, true);

        document.addEventListener("click", function (ev) {
            const target = ev.target && ev.target.closest ? ev.target.closest(".mytooltip") : null;

            if (target) {
                ev.preventDefault   ();
                ev.stopPropagation  ();

                if (activeTooltipTarget === target) hideTooltip     ();
                else                                showTooltipFor  (target);

                return;
            }

            hideTooltip();
        }, true);

        document    .addEventListener("scroll", hideTooltip, true);
        window      .addEventListener("blur",   hideTooltip);

        if (document.documentElement) document.documentElement.addEventListener("mouseleave", hideTooltip);
    }

    function getContrastTextColor(color) {
        if (!color) return "#111111";
        let r = 200, g = 200, b = 200;
        const hex = String(color).trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);

        if (hex) {
            const h = hex[1].length === 3 ? hex[1].split("").map(c => c + c).join("") : hex[1];
            r = parseInt(h.slice(0, 2), 16);
            g = parseInt(h.slice(2, 4), 16);
            b = parseInt(h.slice(4, 6), 16);
        } else {
            const rgb = String(color).match(/rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
            if (rgb) {
                r = parseInt(rgb[1], 10);
                g = parseInt(rgb[2], 10);
                b = parseInt(rgb[3], 10);
            }
        }

        const brightness = (r * 299 + g * 587 + b * 114) / 1000;
        return brightness >= 145 ? "#111111" : "#ffffff";
    }

    function renderTakafujiMap(container, opts) {
        if (!container || typeof document === "undefined") return;

        const cfg = Object.assign({
            stateStyles                 : {fill: "#C9C9C9", stroke: "#1f3b3b"},
            stateHoverStyles            : {fill: "#ffe299"},
            stateSpecificStyles         : {},
            stateSpecificHoverStyles    : {}
        }, opts || {});

        container._takafujiMapOpts  = cfg;
        container.innerHTML         = "";

        const ns    = "http://www.w3.org/2000/svg";
        const svg   = document.createElementNS(ns, "svg");

        svg.setAttribute("viewBox",             "24 24 912 512");
        svg.setAttribute("preserveAspectRatio", "xMidYMid meet");

        svg.style.width         = "100%";
        svg.style.height        = "auto";
        svg.style.display       = "block";
        svg.style.userSelect    = "none";

        const pathMap = {};
        const textMap = {};

        function applyTileFill(abbr, fillColor) {
            if (pathMap[abbr]) pathMap[abbr].setAttribute("fill", fillColor);
            if (textMap[abbr]) {
                const txtColor = getContrastTextColor(fillColor);
                for (const t of textMap[abbr]) t.setAttribute("fill", txtColor);
            }
        }

        for (const lbl of TAKAFUJI_MAP_LABELS) {
            const abbr = lbl.abbr;

            const d = TAKAFUJI_STATE_SHAPES[abbr];
            if (!d) continue;

            const baseFill  = (cfg.stateSpecificStyles      [abbr] && cfg.stateSpecificStyles       [abbr].fill) || (cfg.stateStyles        && cfg.stateStyles      .fill) || "#d9dde0";
            const hoverFill = (cfg.stateSpecificHoverStyles [abbr] && cfg.stateSpecificHoverStyles  [abbr].fill) || (cfg.stateHoverStyles   && cfg.stateHoverStyles .fill) || "#ffe299";

            const path = document.createElementNS(ns, "path");

            path.setAttribute("id",             abbr);
            path.setAttribute("d",              d);
            path.setAttribute("fill",           baseFill);
            path.setAttribute("stroke",         "#2c3e50");
            path.setAttribute("stroke-width",   "1.75");

            path.style.cursor       = "pointer";
            path.style.transition   = "fill 0.12s ease";

            path.addEventListener("mouseenter", function (ev) {
                const curCfg    = container._takafujiMapOpts || cfg;
                const curHover  = (curCfg.stateSpecificHoverStyles && curCfg.stateSpecificHoverStyles[abbr] && curCfg.stateSpecificHoverStyles[abbr].fill) || (curCfg.stateHoverStyles && curCfg.stateHoverStyles.fill) || hoverFill;

                applyTileFill(abbr, curHover);

                path.setAttribute("stroke",         "#000000");
                path.setAttribute("stroke-width",   "2.75");

                if (typeof curCfg.mouseover === "function") {try {curCfg.mouseover(ev, {name: abbr})} catch (e) {}}
                takafujiHoveredAbbr = abbr;

                syncHoverStateInfo          ();
                syncEnginePopularVote       (abbr);
                syncElectionNightBroadcast  ();
            });

            path.addEventListener("mouseleave", function (ev) {
                if (takafujiStickyAbbr && window.innerWidth <= 768) return;

                const curCfg    = container._takafujiMapOpts || cfg;
                const curFill   = (curCfg.stateSpecificStyles && curCfg.stateSpecificStyles[abbr] && curCfg.stateSpecificStyles[abbr].fill) || (curCfg.stateStyles && curCfg.stateStyles.fill) || baseFill;

                applyTileFill(abbr, curFill);

                path.setAttribute("stroke",         "#2c3e50");
                path.setAttribute("stroke-width",   "1.75");

                if (typeof curCfg.mouseout === "function") {try {curCfg.mouseout(ev, {name: abbr})} catch (e) {}}
                takafujiHoveredAbbr = null;

                syncHoverStateInfo          ();
                syncEnginePopularVote       (null);
                syncElectionNightBroadcast  ();
            });

            path.addEventListener("click", function (ev) {
                if (window.innerWidth <= 768) {
                    if (takafujiStickyAbbr && takafujiStickyAbbr !== abbr && pathMap[takafujiStickyAbbr]) {
                        const prevCfg   = container._takafujiMapOpts || cfg;
                        const prevFill  = (prevCfg.stateSpecificStyles && prevCfg.stateSpecificStyles[takafujiStickyAbbr] && prevCfg.stateSpecificStyles[takafujiStickyAbbr].fill) || (prevCfg.stateStyles && prevCfg.stateStyles.fill) || "#d9dde0";

                        applyTileFill(takafujiStickyAbbr, prevFill);

                        pathMap[takafujiStickyAbbr].setAttribute("stroke",          "#2c3e50");
                        pathMap[takafujiStickyAbbr].setAttribute("stroke-width",    "1.75");
                    }

                    takafujiStickyAbbr  = abbr;
                    takafujiHoveredAbbr = abbr;
                    const curCfg        = container._takafujiMapOpts || cfg;
                    const curHover      = (curCfg.stateSpecificHoverStyles && curCfg.stateSpecificHoverStyles[abbr] && curCfg.stateSpecificHoverStyles[abbr].fill) || (curCfg.stateHoverStyles && curCfg.stateHoverStyles.fill) || hoverFill;

                    applyTileFill(abbr, curHover);

                    path.setAttribute("stroke",         "#000000");
                    path.setAttribute("stroke-width",   "2.75");

                    if (typeof curCfg.mouseover === "function") {try {curCfg.mouseover(ev, {name: abbr})} catch (e) {}}

                    syncHoverStateInfo          ();
                    syncEnginePopularVote       (abbr);
                    syncElectionNightBroadcast  ();
                }

                const curCfg = container._takafujiMapOpts || cfg;
                if (typeof curCfg.click === "function") {try {curCfg.click(ev, {name: abbr})} catch (e) {}}
            });

            svg.appendChild(path);

            pathMap[abbr]   = path;
            const gTxt      = document.createElementNS(ns, "g");
            const txtColor  = getContrastTextColor(baseFill);

            gTxt.setAttribute("pointer-events", "none");
            const l1 = document.createElementNS(ns, "text");

            l1.setAttribute("class",        "tk-map-label");
            l1.setAttribute("x",            String(lbl.cx));
            l1.setAttribute("y",            String(lbl.cy - 5));
            l1.setAttribute("text-anchor",  "middle");
            l1.setAttribute("font-family",  "sans-serif");
            l1.setAttribute("font-size",    "17");
            l1.setAttribute("font-weight",  "bold");
            l1.setAttribute("fill",         txtColor);

            l1.textContent = abbr;
            gTxt.appendChild(l1);
            const sub = document.createElementNS(ns, "text");

            sub.setAttribute("class",       "tk-map-label");
            sub.setAttribute("x",           String(lbl.cx));
            sub.setAttribute("y",           String(lbl.cy + 16));
            sub.setAttribute("text-anchor", "middle");
            sub.setAttribute("font-family", "sans-serif");
            sub.setAttribute("font-size",   "17");
            sub.setAttribute("font-weight", "bold");
            sub.setAttribute("fill",        txtColor);

            sub.textContent = String(lbl.students);

            gTxt    .appendChild(sub);
            svg     .appendChild(gTxt);
            textMap[abbr] = [l1, sub];
        }

        container._takafujiPathMap      = pathMap;
        container._takafujiTextMap      = textMap;
        container._takafujiApplyFill    = applyTileFill;

        container.appendChild(svg);
    }

    if (typeof $ !== "undefined" && $.fn) {
        $.fn.usmap = function (arg1, arg2, arg3) {
            return this.each(function () {
                if (typeof arg1 === "string") {
                    if (arg1 === "trigger" && this._takafujiMapOpts && typeof this._takafujiMapOpts[arg3] === "function") {try {this._takafujiMapOpts[arg3]({}, {name: arg2})} catch (e) {}}
                    else if (arg1 === "stateSpecificStyles" && arg2 && this._takafujiPathMap) {
                        this._takafujiMapOpts.stateSpecificStyles = arg2;

                        for (const abbr in arg2) {
                            if (this._takafujiPathMap[abbr] && arg2[abbr].fill) {
                                if (typeof this._takafujiApplyFill === "function") this._takafujiApplyFill(abbr, arg2[abbr].fill);
                                else this._takafujiPathMap[abbr].setAttribute("fill", arg2[abbr].fill);
                            }
                        }
                    }

                    return;
                }

                if (arg1 && typeof arg1 === "object" && this._takafujiPathMap && this.querySelector("svg")) {
                    const nextCfg = Object.assign({
                        stateStyles                 : {fill: "#C9C9C9", stroke: "#1f3b3b"},
                        stateHoverStyles            : {fill: "#ffe299"},
                        stateSpecificStyles         : {},
                        stateSpecificHoverStyles    : {}
                    }, arg1);

                    this._takafujiMapOpts = nextCfg;

                    for (const abbr in this._takafujiPathMap) {
                        if (!Object.prototype.hasOwnProperty.call(this._takafujiPathMap, abbr)) continue;
                        const isHovered = takafujiHoveredAbbr === abbr;

                        const fill = isHovered
                            ? ((nextCfg.stateSpecificHoverStyles[abbr] && nextCfg.stateSpecificHoverStyles[abbr].fill) || (nextCfg.stateHoverStyles && nextCfg.stateHoverStyles.fill) || (nextCfg.stateSpecificStyles[abbr] && nextCfg.stateSpecificStyles[abbr].fill) || "#ffe299")
                            : ((nextCfg.stateSpecificStyles[abbr] && nextCfg.stateSpecificStyles[abbr].fill) || (nextCfg.stateStyles && nextCfg.stateStyles.fill) || "#d9dde0");

                        if (typeof this._takafujiApplyFill === "function")  this._takafujiApplyFill                     (abbr,      fill);
                        else                                                this._takafujiPathMap[abbr].setAttribute    ("fill",    fill);
                    }

                    return;
                }

                renderTakafujiMap(this, arg1);
            });
        };

        $.fn.usmap._takafujiPatched = true;
    }

    const escapedTerms = (typeof tooltipList !== "undefined" ? tooltipList : []).map(t => t.searchString.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).filter(Boolean);

    const termLookup = {};
    for (const t of (typeof tooltipList !== "undefined" ? tooltipList : [])) {termLookup[t.searchString.toLowerCase()] = {text: t.explanationText, image: t.imageUrl || ""}}

    const termRegex = escapedTerms.length ? new RegExp("\\b(" + escapedTerms.join("|") + ")\\b", "g") : null;

    function decorateTooltips(root) {
        if (!termRegex || !root || typeof document === "undefined" || !document.createTreeWalker) return;
        const targets = root.querySelectorAll ? root.querySelectorAll(".inner_window_question h3, #question_form label, .overlay_window_content p, #final_results_description h3, #final_results_description p") : [];

        targets.forEach(function (el) {
            if (el.dataset && el.dataset.takafujiTipped) return;

            const walker    = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null, false);
            const textNodes = [];

            let node;

            while ((node = walker.nextNode())) {
                if (!node.parentElement) continue;
                const tag = node.parentElement.tagName;

                if (tag === "SCRIPT" || tag === "STYLE" || node.parentElement.closest(".mytooltip"))    continue;
                if (termRegex.test(node.nodeValue))                                                     textNodes.push(node);

                termRegex.lastIndex = 0;
            }

            for (const tn of textNodes) {
                const frag          = document.createDocumentFragment();
                let lastIdx         = 0;
                const txt           = tn.nodeValue;
                termRegex.lastIndex = 0;

                let m;

                while ((m = termRegex.exec(txt)) !== null) {
                    if (m.index > lastIdx) {frag.appendChild(document.createTextNode(txt.slice(lastIdx, m.index)))}

                    const entry         = termLookup[m[0].toLowerCase()] || {text: "", image: ""};
                    const span          = document.createElement("span");
                    span.className      = "mytooltip";
                    span.textContent    = m[0];

                    span.setAttribute("data-tip", entry.text || "");
                    if (entry.image) span.setAttribute("data-tip-img", entry.image);

                    frag.appendChild(span);
                    lastIdx = m.index + m[0].length;
                }

                if (lastIdx < txt.length) {frag.appendChild(document.createTextNode(txt.slice(lastIdx)))}
                tn.parentNode.replaceChild(frag, tn);
            }

            if (el.dataset) el.dataset.takafujiTipped = "1";
        });
    }

    function skipEmptyAdvisorFeedback(root) {
        const scope = (typeof document !== "undefined" && document.querySelectorAll) ? document : root;
        if (!scope || !scope.querySelectorAll) return;

        scope.querySelectorAll(".overlay_window").forEach(function (ov) {
            if (ov.id === "visit_window" || ov.dataset.takafujiAutoSkipped) return;

            const btns = Array.from(ov.querySelectorAll("button"));
            if (!btns.length) return;

            const hasYesNo = btns.some(b => /^(yes|no)$/i.test((b.textContent || "").trim()));
            if (hasYesNo) return;

            const okBtn = ov.querySelector("#ok_button") || btns.find(b => /^(ok|next|continue)$/i.test((b.textContent || "").trim()));
            if (!okBtn) return;

            const h3 = ov.querySelector("h3");

            const title = h3 ? (h3.textContent || "").trim() : "";
            if (title && !/advisor\s+feedback|feedback/i.test(title)) return;

            let isEmpty = false;
            const clone = ov.cloneNode(true);

            clone.querySelectorAll("h1, h2, h3, h4, button, .overlay_buttons, script, style").forEach(function (el) {el.remove()});

            const bodyTxt = (clone.textContent || "").replace(/[\s\u00a0]+/g, "").trim();
            if (!bodyTxt || bodyTxt === "null" || bodyTxt === "undefined") isEmpty = true;

            if (!isEmpty && typeof campaignTrail_temp !== "undefined" && Array.isArray(campaignTrail_temp.player_answers) && campaignTrail_temp.player_answers.length) {
                const lastAnsPk = Number(campaignTrail_temp.player_answers[campaignTrail_temp.player_answers.length - 1]);
                const fbList    = campaignTrail_temp.answer_feedback_json || [];

                const fbRow = fbList.find(f => f && f.fields && Number(f.fields.answer) === lastAnsPk);
                if (!fbRow || !(fbRow.fields.answer_feedback || "").trim()) isEmpty = true;
            }

            if (isEmpty) {
                ov.dataset.takafujiAutoSkipped = "1";
                ov.style.setProperty("display", "none", "important");

                if (ov.parentElement && ov.parentElement.classList && ov.parentElement.classList.contains("overlay")) ov.parentElement.style.setProperty("display", "none", "important")
                try {okBtn.click()} catch (e) {}
                setTimeout(function () {if (document.body.contains(okBtn)) okBtn.click()}, 0);
            }
        });
    }

    function hideNoAdviceButtons(root) {
        if (!root || !root.querySelectorAll) return;

        root.querySelectorAll(".overlay_buttons button").forEach(function (btn) {
            const txt = (btn.textContent || "").toLowerCase();
            if (txt.includes("advice") || btn.id === "no_feedback_button" || btn.id === "no_advisor_button") {btn.style.display = "none"}
        });
    }

    let takafujiHoveredAbbr = null;
    let takafujiStickyAbbr  = null;

    if (typeof document !== "undefined" && !document._takafujiStickyClearBound) {
        document._takafujiStickyClearBound = true;

        document.addEventListener("click", function (ev) {
            if (!takafujiStickyAbbr || window.innerWidth > 768) return;
            const t = ev.target;

            if (!t)                                                                                                                                         return;
            if (t.closest && (t.closest("#visit_window") || t.closest("#visit_overlay") || t.closest("#map_container path") || t.closest(".mytooltip")))    return;

            const prevAbbr      = takafujiStickyAbbr;
            takafujiStickyAbbr  = null;
            takafujiHoveredAbbr = null;
            const mapCont       = document.getElementById("map_container");

            if (mapCont && mapCont._takafujiPathMap && mapCont._takafujiPathMap[prevAbbr]) {
                const curCfg    = mapCont._takafujiMapOpts || {};
                const curFill   = (curCfg.stateSpecificStyles && curCfg.stateSpecificStyles[prevAbbr] && curCfg.stateSpecificStyles[prevAbbr].fill) || (curCfg.stateStyles && curCfg.stateStyles.fill) || "#d9dde0";

                if (typeof mapCont._takafujiApplyFill === "function") mapCont._takafujiApplyFill(prevAbbr, curFill);

                mapCont._takafujiPathMap[prevAbbr].setAttribute("stroke",       "#2c3e50");
                mapCont._takafujiPathMap[prevAbbr].setAttribute("stroke-width", "1.75");
            }

            syncHoverStateInfo          ();
            syncEnginePopularVote       (null);
            syncElectionNightBroadcast  ();
        });
    }

    let takafujiCachedA2Key = null;
    let takafujiCachedA2Res = null;

    function getCachedA2StateResults() {
        if (typeof campaignTrail_temp === "undefined")                                                              return null;
        if (Array.isArray(campaignTrail_temp.final_state_results) && campaignTrail_temp.final_state_results.length) return campaignTrail_temp.final_state_results;

        const paLen     = Array.isArray(campaignTrail_temp.player_answers)  ? campaignTrail_temp.player_answers .length : 0;
        const visLen    = Array.isArray(campaignTrail_temp.player_visits)   ? campaignTrail_temp.player_visits  .length : 0;
        const qNum      = campaignTrail_temp.question_number != null        ? campaignTrail_temp.question_number        : paLen;
        const key       = paLen + "|" + visLen + "|" + qNum;

        if (takafujiCachedA2Key === key && Array.isArray(takafujiCachedA2Res) && takafujiCachedA2Res.length) return takafujiCachedA2Res;

        try {
            if (typeof A === "function") {
                const res = A(2);

                if (Array.isArray(res) && res.length) {
                    takafujiCachedA2Key = key;
                    takafujiCachedA2Res = res;

                    return res;
                }
            }
        } catch (e) {}

        return null;
    }

    function computeSupportEntries(abbr) {
        if (typeof campaignTrail_temp === "undefined") return [];

        const states        = campaignTrail_temp.states_json                        || [];
        const stateIssues   = campaignTrail_temp.state_issue_score_json             || [];
        const candIssues    = campaignTrail_temp.candidate_issue_score_json         || [];
        const rmIssues      = campaignTrail_temp.running_mate_issue_score_json      || [];
        const mults         = campaignTrail_temp.candidate_state_multiplier_json    || [];
        const candMeta      = campaignTrail_temp.candidate_json                     || [];
        const rmMap         = {1001: 2001, 1002: 2002, 1003: 2003};
        const cands         = [1001, 1002, 1003, 1004, 1005];
        const cIssMap       = {};

        for (const c of cands) {
            cIssMap[c] = {};
            const rmPk = rmMap[c];

            for (const row of candIssues) {
                if (row.fields.candidate === c) {
                    const iss   = row.fields.issue;
                    let sc      = row.fields.issue_score;

                    if (rmPk) {
                        const rmRow = rmIssues.find(r => r.fields.candidate === rmPk && r.fields.issue === iss);
                        if (rmRow) sc = (10 * sc + 3 * rmRow.fields.issue_score) / 13;
                    }

                    cIssMap[c][iss] = sc;
                }
            }
        }

        const targetStates  = abbr ? states.filter(s => s.fields.abbr === abbr) : states;
        const votes         = {1001: 0, 1002: 0, 1003: 0, 1004: 0, 1005: 0};
        let totalVotes      = 0;

        for (const st of targetStates) {
            const stPk  = st.pk;
            const pop   = st.fields.popular_votes || 1;
            const sIss  = stateIssues.filter(r => r.fields.state === stPk);
            const wSum  = sIss.reduce((acc, r) => acc + (r.fields.weight || 1), 0) || 1;
            const raw   = {};
            let rawSum  = 0;

            for (const c of cands) {
                const mRow  = mults.find(m => m.fields.candidate === c && m.fields.state === stPk);
                const mVal  = mRow ? Math.max(0, mRow.fields.state_multiplier) : 0;

                if (mVal <= 0) {raw[c] = 0; continue;}
                let dist2 = 0;

                for (const r of sIss) {
                    const cSc   =   (cIssMap[c] && cIssMap[c][r.fields.issue] != null) ? cIssMap[c][r.fields.issue] : 0;
                    const d     =   r.fields.state_issue_score - cSc;
                    dist2       +=  (r.fields.weight || 1) * d * d;
                }

                const align =   Math.exp(-1.125 * (dist2 / wSum));
                raw[c]      =   mVal * align;
                rawSum      +=  raw[c];
            }

            if (rawSum > 0) {for (const c of cands) votes[c] += pop * (raw[c] / rawSum)}
            totalVotes += pop;
        }

        const entries = [];

        for (const c of cands) {
            const pct = totalVotes > 0 ? Math.round((votes[c] / totalVotes) * 100) : 0;
            if (pct <= 0) continue;

            const meta  = candMeta.find(x => x.pk === c);
            const name  = (meta && meta.fields && meta.fields.last_name) || String(c);
            const color = (meta && meta.fields && meta.fields.color_hex) || "#666666";

            entries.push({pk: c, name: name, color: color, pct: pct});
        }

        entries.sort((a, b) => b.pct - a.pct);
        return entries;
    }

    function updateEstimatedSupportPanel(abbr) {
        if (typeof document === "undefined") return;

        const container = document.getElementById("overall_result") || document.getElementById("overall_result_container");
        if (!container) return;

        const entries = computeSupportEntries(abbr);
        if (!entries.length) return;

        let list = container.querySelector("ul");

        if (!list) {
            list = document.createElement("ul");
            container.appendChild(list);
        }

        const html = entries.map(function (e) {return (
            '<li><span style="color: ' + e.color + '; background-color: ' + e.color +
            '; display: inline-block; width: 10px; height: 10px; margin-right: 6px; vertical-align: middle; border: 1px solid rgba(255,255,255,0.45); border-radius: 2px;"></span>' +
            e.name + ": " + e.pct + "%</li>"
        )}).join("");

        if (list.innerHTML !== html) list.innerHTML = html;
    }

    function syncCampaignBanner() {
        if (typeof document === "undefined") return;

        const candPic   = document.getElementById   ("candidate_pic");
        const rmPic     = document.getElementById   ("running_mate_pic");
        const signWrap  = document.querySelector    (".inner_window_sign_display");
        const sign      = document.getElementById   ("campaign_sign");

        if (candPic && rmPic && signWrap && !candPic.closest(".takafuji-bottom-strip")) {
            const parent = candPic.parentElement;

            if (parent) {
                const strip     = document.createElement("div");
                strip.className = "takafuji-bottom-strip";

                parent.insertBefore(strip, candPic);

                strip.appendChild(candPic);
                strip.appendChild(signWrap);
                strip.appendChild(rmPic);
            }
        }

        if (!sign) return;

        const isSatsuki = (typeof campaignTrail_temp !== "undefined" && campaignTrail_temp.candidate_last_name === "Satsuki");
        let bannerUrl   = null;

        if      (isSatsuki)                                                             bannerUrl = "https://file.garden/agPr6wzKlhVH5W33/TCT/Image/Banner-Satsuki.jpeg";
        else if (typeof takafujiState !== "undefined" && !!takafujiState.primaryPassed) bannerUrl = "https://file.garden/agPr6wzKlhVH5W33/TCT/Image/Banner-Yuuki.jpeg";

        if (bannerUrl) {
            if (signWrap) signWrap.classList.remove("tk-banner-hidden");

            sign.classList.remove("tk-banner-hidden");
            if (sign.style.backgroundImage !== "none") sign.style.backgroundImage = "none";

            let img = sign.querySelector("img.takafuji-banner-img");

            if (!img) {
                img             = document.createElement("img");
                img.className   = "takafuji-banner-img";
                img.alt         = "Campaign Banner";

                sign.appendChild(img);
            }

            if (img.getAttribute("src") !== bannerUrl) img.setAttribute("src", bannerUrl);
        } else {
            if (signWrap) signWrap.classList.add("tk-banner-hidden");

            sign.classList.add("tk-banner-hidden");
            if (sign.style.backgroundImage !== "none") sign.style.backgroundImage = "none";
        }
    }

    function syncHoverStateInfo() {
        if (typeof document === "undefined") return;

        const si = document.getElementById("state_info");
        if (!si) return;

        const wantDisplay = takafujiHoveredAbbr ? "" : "none";
        if (si.style.display !== wantDisplay) si.style.display = wantDisplay;
    }

    function computeExactTctEntries(abbr) {
        if (typeof campaignTrail_temp === "undefined") return [];

        const candMeta  = campaignTrail_temp.candidate_json || [];
        const states    = campaignTrail_temp.states_json    || [];

        if (!abbr && Array.isArray(campaignTrail_temp.final_overall_results) && campaignTrail_temp.final_overall_results.length) {
            const out = [];

            for (const r of campaignTrail_temp.final_overall_results) {
                const pct = Number(r.popular_vote_percent || 0);
                if (pct <= 0) continue;

                const meta  = candMeta.find(x => x.pk === r.candidate);
                const name  = (meta && meta.fields && meta.fields.last_name) || String(r.candidate);
                const color = (meta && meta.fields && meta.fields.color_hex) || "#888888";

                out.push({pk: r.candidate, name: name, color: color, pct: pct});
            }

            out.sort((a, b) => b.pct - a.pct);
            if (out.length) return out;
        }

        try {
            const stateRes = getCachedA2StateResults();

            if (Array.isArray(stateRes) && stateRes.length) {
                const targetSt  = abbr ? states.find(s => s.fields.abbr === abbr) : null;
                const targetPk  = targetSt ? targetSt.pk : null;
                const totals    = {};
                let grandTotal  = 0;

                for (const st of stateRes) {
                    if (targetPk != null && Number(st.state) !== Number(targetPk)) continue;
                    const rows = st.result || st.results || [];

                    for (const row of rows) {
                        const v                 =   Number(row.votes || row.popular_votes || 0);
                        totals[row.candidate]   =   (totals[row.candidate] || 0) + v;
                        grandTotal              +=  v;
                    }
                }

                if (grandTotal > 0) {
                    const out = [];

                    for (const k in totals) {
                        const pk = Number(k);

                        const pct = (totals[k] / grandTotal) * 100;
                        if (pct <= 0) continue;

                        const meta  = candMeta.find(x => x.pk === pk);
                        const name  = (meta && meta.fields && meta.fields.last_name) || String(pk);
                        const color = (meta && meta.fields && meta.fields.color_hex) || "#888888";

                        out.push({pk: pk, name: name, color: color, pct: pct});
                    }

                    out.sort((a, b) => b.pct - a.pct);
                    if (out.length) return out;
                }
            }
        } catch (e) {}

        const targetStates  = abbr ? states.filter(s => s.fields.abbr === abbr) : states;
        const stateIssues   = campaignTrail_temp.state_issue_score_json             || [];
        const candIssues    = campaignTrail_temp.candidate_issue_score_json         || [];
        const rmIssues      = campaignTrail_temp.running_mate_issue_score_json      || [];
        const mults         = campaignTrail_temp.candidate_state_multiplier_json    || [];
        const ansIss        = campaignTrail_temp.answer_score_issue_json            || [];
        const playerAns     = Array.isArray(campaignTrail_temp.player_answers) ? campaignTrail_temp.player_answers : [];
        const playerPk      = Number(campaignTrail_temp.candidate_id                || (campaignTrail_temp.candidate_last_name === "Satsuki" ? 1002 : 1001));
        const diffMult      = Number(campaignTrail_temp.difficulty_level_multiplier || 1);
        const rmMap         = {1001: 2001, 1002: 2002, 1003: 2003};
        const cands         = [1001, 1002, 1003, 1004, 1005];
        const cIssMap       = {};

        for (const c of cands) {
            cIssMap[c] = {};
            const rmPk = rmMap[c];

            for (const row of candIssues) {
                if (row.fields.candidate === c) {
                    const iss   = row.fields.issue;
                    let num     = 10 * row.fields.issue_score;
                    let den     = 10;

                    if (rmPk) {
                        const rmRow = rmIssues.find(r => r.fields.candidate === rmPk && r.fields.issue === iss);

                        if (rmRow) {
                            num += 3 * rmRow.fields.issue_score;
                            den += 3;
                        }
                    }

                    if (c === playerPk && playerAns.length) {
                        for (const ansPk of playerAns) {
                            for (const ai of ansIss) {
                                if (Number(ai.fields.answer) === Number(ansPk) && ai.fields.issue === iss) {
                                    const imp = Number(ai.fields.issue_importance || 0);

                                    num += Number(ai.fields.issue_score || 0) * imp;
                                    den += imp;
                                }
                            }
                        }
                    }

                    cIssMap[c][iss] = den > 0 ? num / den : 0;
                }
            }
        }

        const votes     = {1001: 0, 1002: 0, 1003: 0, 1004: 0, 1005: 0};
        let totalVotes  = 0;

        for (const st of targetStates) {
            const stPk  = st.pk;
            const pop   = st.fields.popular_votes || 1;
            const sIss  = stateIssues.filter(r => r.fields.state === stPk);
            const wSum  = sIss.reduce((acc, r) => acc + (r.fields.weight || 1), 0) || 1;
            const raw   = {};
            let rawSum  = 0;

            for (const c of cands) {
                const mRow  = mults.find(m => m.fields.candidate === c && m.fields.state === stPk);
                let mVal    = mRow ? Math.max(0, mRow.fields.state_multiplier) : 0;

                if (mVal <= 0) {
                    raw[c] = 0;
                    continue;
                }

                if (c === playerPk) mVal *= diffMult;
                let dist2 = 0;

                for (const r of sIss) {
                    const cSc   =   (cIssMap[c] && cIssMap[c][r.fields.issue] != null) ? cIssMap[c][r.fields.issue] : 0;
                    const d     =   r.fields.state_issue_score - cSc;
                    dist2       +=  (r.fields.weight || 1) * d * d;
                }

                const align =   Math.exp(-1.125 * (dist2 / wSum));
                raw[c]      =   mVal * align;
                rawSum      +=  raw[c];
            }

            if (rawSum > 0) {for (const c of cands) votes[c] += pop * (raw[c] / rawSum)}
            totalVotes += pop;
        }

        const out = [];

        for (const c of cands) {
            const pct = totalVotes > 0 ? (votes[c] / totalVotes) * 100 : 0;
            if (pct <= 0) continue;

            const meta  = candMeta.find(x => x.pk === c);
            const name  = (meta && meta.fields && meta.fields.last_name) || String(c);
            const color = (meta && meta.fields && meta.fields.color_hex) || "#888888";

            out.push({pk: c, name: name, color: color, pct: pct});
        }

        out.sort((a, b) => b.pct - a.pct);
        return out;
    }

    function isElectionNightReveal() {
        if (typeof document === "undefined") return false;

        const gw = document.getElementById("game_window");
        if (!gw) return false;

        return Array.from(gw.querySelectorAll("button")).some(function (b) {
            if (b.style.display === "none") return false;

            const t = (b.textContent || "").trim();
            return /^(Go to Final Results|Go back to questions|Skip)$/i.test(t) || b.id === "final_result_button" || b.id === "overlay_result_button";
        });
    }

    function syncEnginePopularVote(abbr) {
        if (typeof document === "undefined") return;

        const mainArea = document.getElementById("main_content_area");
        const isReveal = isElectionNightReveal();

        if (mainArea) mainArea.classList.toggle("takafuji-election-night", isReveal);
        if (isReveal) return;

        const overallRes = document.getElementById("overall_result");
        if (!overallRes) return;

        const targetAbbr = (typeof abbr !== "undefined") ? abbr : takafujiHoveredAbbr;

        const entries = computeExactTctEntries(targetAbbr);
        if (!entries.length) return;

        Array.from(overallRes.children).forEach(function (ch) {
            if (ch.classList && (ch.classList.contains("takafuji-support-list") || ch.classList.contains("takafuji-map-place-name"))) {
                if (ch.style.display === "none") ch.style.display = "";
                return;
            }

            if (ch.tagName === "H3" || ch.tagName === "BUTTON") return;
            if (ch.style.display !== "none")                    ch.style.display = "none";
        });

        let placeEl = overallRes.querySelector("div.takafuji-map-place-name");

        if (!placeEl) {
            placeEl             = document.createElement("div");
            placeEl.className   = "takafuji-map-place-name";

            overallRes.insertBefore(placeEl, overallRes.firstChild);
        }

        let placeName = "Campus-Wide";

        if (targetAbbr && typeof TAKAFUJI_MAP_LABELS !== "undefined") {
            const lbl = TAKAFUJI_MAP_LABELS.find(l => l.abbr === targetAbbr);
            if (lbl && lbl.name) placeName = lbl.name;
        }

        if (placeEl.textContent !== placeName) placeEl.textContent = placeName;
        let list = overallRes.querySelector("ul.takafuji-support-list");

        if (!list) {
            list            = document.createElement("ul");
            list.className  = "takafuji-support-list";

            overallRes.appendChild(list);
        }

        const html = entries.map(function (e) {return (
            '<li><span class="takafuji-swatch" style="display: inline-block; width: 11px; height: 11px; '   +
            'margin-right: 6px; vertical-align: middle; border: 1px solid rgba(255,255,255,0.55); '         +
            'border-radius: 2px; background-color: ' + e.color + ';"></span>'                               +
            '<strong>' + e.name + ':</strong> ' + e.pct.toFixed(2) + '%</li>'
        )}).join("");

        if (list.innerHTML !== html) list.innerHTML = html;
    }

    function syncInlineQuestionNumber(root) {
        if (!root || !root.querySelector) return;

        const qH3 = root.querySelector(".inner_window_question h3");
        if (!qH3) return;

        let qNum = null;
        const pb = document.getElementById("progress_bar");

        if (pb) {
            const m = (pb.textContent || "").match(/Question\s+(\d+)/i);
            if (m) qNum = m[1];
        }

        if (!qNum && typeof campaignTrail_temp !== "undefined") qNum = String((Array.isArray(campaignTrail_temp.player_answers) ? campaignTrail_temp.player_answers.length : 0) + 1)
        if (!qNum)                                              return;

        const prefix    = "Q" + qNum + ": ";
        let tag         = qH3.querySelector("span.takafuji-qnum");

        if (!tag) {
            tag             = document.createElement("span");
            tag.className   = "takafuji-qnum";

            qH3.insertBefore(tag, qH3.firstChild);
        }

        if (tag.textContent !== prefix) tag.textContent = prefix;
    }

    let takafujiTweetSavedPos       = null;
    let takafujiTweetSeen           = {};
    let takafujiTweetRead           = {};
    let takafujiTweetLastRendered   = {};
    let takafujiTweetSeq            = 0;

    const TW_ICON_LIKE      = '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M8 13.8s-5.5-3.3-5.5-7A3.2 3.2 0 0 1 8 4.6a3.2 3.2 0 0 1 5.5 2.2c0 3.7-5.5 7-5.5 7z"/></svg>';
    const TW_ICON_COMMENT   = '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M2.6 3h10.8A1.6 1.6 0 0 1 15 4.6v6a1.6 1.6 0 0 1-1.6 1.6H6.3L3.1 14.5a.45.45 0 0 1-.7-.37V12.2A1.6 1.6 0 0 1 1 10.6v-6A1.6 1.6 0 0 1 2.6 3z"/></svg>';
    const TW_ICON_REPOST    = '<svg viewBox="0 0 16 16" fill="none"><path d="M2.5 8V6.3A1.8 1.8 0 0 1 4.3 4.5h8.2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M11.2 2 14.5 4.5 11.2 7V2z" fill="currentColor"/><path d="M13.5 8v1.7a1.8 1.8 0 0 1-1.8 1.8H3.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M4.8 14 1.5 11.5 4.8 9v5z" fill="currentColor"/></svg>';
    const TW_ICON_BOOKMARK  = '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M4 2.2A1.2 1.2 0 0 1 5.2 1h5.6A1.2 1.2 0 0 1 12 2.2v12.2a.45.45 0 0 1-.73.35L8 12.15l-3.27 2.6a.45.45 0 0 1-.73-.35V2.2z"/></svg>';

    function escapeTweetHtml(str) {return String(str == null ? "" : str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")}

    function formatTweetBodyHtml(text) {
        const escaped = escapeTweetHtml(text);
        return escaped.replace(/(https?:\/\/[^\s<>"'()]+|www\.[^\s<>"'()]+)|(^|[\s(])([#@][A-Za-z0-9_]+)/g, function (_m, url, pre, tag) {
            if (url) {
                const trail = url.match(/[.,!?:]+$/);
                const clean = trail ? url.slice(0, -trail[0].length) : url;

                return '<span class="tk-tw-link">' + clean + '</span>' + (trail ? trail[0] : '');
            }

            return pre + '<span class="tk-tw-tag">' + tag + '</span>';
        });
    }

    function getTweetInitials(name) {
        const parts = String(name || "?").trim().split(/\s+/);
        if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();

        return String(name || "?").slice(0, 2).toUpperCase();
    }

    function getCurrentTweetSlot() {
        if (typeof takafujiState !== "undefined" && takafujiState && typeof takafujiState.slot === "number") return takafujiState.slot;
        return Array.isArray(campaignTrail_temp && campaignTrail_temp.player_answers) ? campaignTrail_temp.player_answers.length : 0;
    }

    function getTweetProgressPct() {
        const slot  = getCurrentTweetSlot();
        const total = (typeof campaignTrail_temp !== "undefined" && campaignTrail_temp.global_parameter_json && campaignTrail_temp.global_parameter_json[0] && campaignTrail_temp.global_parameter_json[0].fields && campaignTrail_temp.global_parameter_json[0].fields.question_count) || (typeof TAKAFUJI_MODE !== "undefined" && TAKAFUJI_MODE === "satsuki" ? 24 : 40);

        return Math.max(0, Math.min(100, Math.round((slot / Math.max(1, total - 1)) * 100)));
    }

    function hasQidNum(mapObj, trgNum) {
        if (!mapObj) return false;
        const re = new RegExp("^Q0*" + trgNum + "(?:$|[^0-9])", "i");

        for (const k in mapObj) {
            if (mapObj[k] && re.test(k)) return true;
        }

        return false;
    }

    function evalTweetAtom(rawAtom, st, mode) {
        const atom = String(rawAtom || "").trim();
        if (!atom) return true;

        const pctMatch = atom.match(/^(\d+(?:\.\d+)?)%$/);
        if (pctMatch) return getTweetProgressPct() >= parseFloat(pctMatch[1]);

        const qTrig = atom.match(/^([BA])([YS])(Q\d+(?:[A-Za-z0-9\-()/]+)?)$/i);

        if (qTrig) {
            const when      = qTrig[1].toUpperCase();
            const trgMode   = qTrig[2].toUpperCase() === "Y" ? "yuuki" : "satsuki";
            const qid       = qTrig[3];

            if (trgMode !== mode) return false;
            const isBare = /^Q\d+$/i.test(qid);

            if (!isBare) {
                if (when === "A") return Boolean(st.answeredQids && st.answeredQids[qid]);
                return st.currentQid === qid || Boolean(st.seenQids && st.seenQids[qid]) || Boolean(st.answeredQids && st.answeredQids[qid]);
            }

            const trgNum    = parseInt(qid.slice(1), 10);
            const curM      = String(st.currentQid || "").match(/^Q(\d+)/i);
            const curNum    = curM ? parseInt(curM[1], 10) : 0;

            if (when === "A") return curNum > trgNum || hasQidNum(st.answeredQids, trgNum);
            return curNum >= trgNum || hasQidNum(st.seenQids, trgNum) || hasQidNum(st.answeredQids, trgNum);
        }

        const chGate = atom.match(/^([YS])?(Q[0-9A-Za-z\-()/]+)-(\d+|\[[0-9]+\])$/i);

        if (chGate) {
            const chMode = chGate[1] ? (chGate[1].toUpperCase() === "Y" ? "yuuki" : "satsuki") : mode;
            if (chMode !== mode) return false;

            const qid       = chGate[2];
            const idxSpec   = chGate[3];
            const ansMap    = st.answeredChoices || {};

            if (idxSpec.startsWith("[")) {
                const digits = idxSpec.slice(1, -1);

                for (let i = 0; i < digits.length; i++) {
                    if (ansMap[qid + "-" + digits[i]]) return true;
                }

                return false;
            }

            return Boolean(ansMap[qid + "-" + idxSpec]);
        }

        if (/^Q\d/i.test(atom)) {
            if (st.currentQid === atom)             return true;
            if (st.seenQids && st.seenQids[atom])   return true;

            const curM = String(st.currentQid || "").match(/^Q(\d+)/i);
            const trgM = atom.match(/^Q(\d+)$/i);

            if (curM && trgM && parseInt(curM[1], 10) >= parseInt(trgM[1], 10)) return true;
            return false;
        }

        if (atom === "PrimaryPassed")   return Boolean(st.primaryPassed);
        if (atom === "DateRevealed")    return Boolean(st.flags && st.flags["DateRevealed"]);
        if (atom === "AmiDismissed")    return Boolean(st.flags && st.flags["AmiDismissed"]);
        if (atom === "MoheijiRumors")   return Boolean(st.flags && st.flags["MoheijiRumors"]);
        if (atom === "YuukiOut")        return Boolean((Number(st.Yuuki) || 0) <= -50);

        const routeMatch = atom.match(/^Route\s*(=|==|!=)\s*([A-E](?:\s*,\s*[A-E])*)$/i);

        if (routeMatch) {
            const op        = routeMatch[1];
            const targets   = routeMatch[2].toUpperCase().split(",").map(s => s.trim());
            const curR      = String(st.Route || "").toUpperCase();
            const hit       = targets.includes(curR);

            return op === "!=" ? !hit : hit;
        }

        const cmpMatch = atom.match(/^([A-Za-z]+)\s*(>=|<=|!=|==|=|>|<)\s*(-?\d+)$/);

        if (cmpMatch) {
            const curVal    = Number(st[cmpMatch[1]]) || 0;
            const op        = cmpMatch[2];
            const rhs       = parseInt(cmpMatch[3], 10);

            if (op === ">")     return curVal >     rhs;
            if (op === ">=")    return curVal >=    rhs;
            if (op === "<")     return curVal <     rhs;
            if (op === "<=")    return curVal <=    rhs;
            if (op === "!=")    return curVal !==   rhs;

            return curVal === rhs;
        }

        if (st.flags && Object.prototype.hasOwnProperty.call(st.flags, atom)) return Boolean(st.flags[atom]);
        return false;
    }

    function evalTweetExpr(rawExpr, st, mode) {
        const expr = String(rawExpr || "").trim();
        if (!expr) return true;

        if (expr.includes("/") && !/^[BA][YS]Q\d+\([^)]*\/[^)]*\)$/i.test(expr)) {
            const parts = expr.split("/").map(s => s.trim()).filter(Boolean);

            for (let i = 0; i < parts.length; i++) {
                const pm = parts[i].match(/^([YS])\s*:\s*(.+)$/i);

                if (pm) {
                    const pMode = pm[1].toUpperCase() === "Y" ? "yuuki" : "satsuki";
                    if (pMode === mode) return evalTweetExpr(pm[2], st, mode);
                } else if (evalTweetExpr(parts[i], st, mode)) return true;
            }

            return false;
        }

        const tokens    = [];
        let i           = 0;

        while (i < expr.length) {
            if (/\s/.test(expr[i])) {
                i++;
                continue;
            }

            if (expr[i] === "(" || expr[i] === ")" || expr[i] === "!") {
                if (expr[i] === "!" && expr[i + 1] === "=") {}
                else {
                    tokens.push(expr[i]);
                    i++;

                    continue;
                }
            }

            if (expr.slice(i, i + 2) === "&&") {
                tokens.push("AND");
                i += 2;

                continue;
            }

            if (expr.slice(i, i + 2) === "||") {
                tokens.push("OR");
                i += 2;

                continue;
            }

            const kw = expr.slice(i).match(/^(and|or)\b/i);

            if (kw && (tokens.length > 0)) {
                tokens.push(kw[1].toUpperCase());
                i += kw[1].length;

                continue;
            }

            let start = i;

            while (i < expr.length) {
                if (expr[i] === "(" || expr[i] === ")")                             break;
                if (expr.slice(i, i + 2) === "&&" || expr.slice(i, i + 2) === "||") break;
                if (/\s/.test(expr[i]) && /^\s+(?:and|or)\b/i.test(expr.slice(i)))  break;

                i++;
            }

            const chunk = expr.slice(start, i).trim();
            if (chunk) tokens.push(chunk);
        }

        let pos = 0;

        function parseOr() {
            let val = parseAnd();

            while (pos < tokens.length && tokens[pos] === "OR") {
                pos++;
                const rhs = parseAnd();
                val = val || rhs;
            }

            return val;
        }

        function parseAnd() {
            let val = parseNot();

            while (pos < tokens.length && tokens[pos] === "AND") {
                pos++;
                const rhs = parseNot();
                val = val && rhs;
            }

            return val;
        }

        function parseNot() {
            if (pos < tokens.length && tokens[pos] === "!") {
                pos++;
                return !parseNot();
            }

            if (pos < tokens.length && tokens[pos] === "(") {
                pos++;

                const val = parseOr();
                if (pos < tokens.length && tokens[pos] === ")") pos++;

                return val;
            }

            if (pos < tokens.length) return evalTweetAtom(tokens[pos++], st, mode);
            return false;
        }

        return parseOr();
    }

    function isTweetUnlocked(post) {
        if (!post) return false;

        const mode = typeof TAKAFUJI_MODE !== "undefined" ? TAKAFUJI_MODE : "yuuki";
        if (post.scope && post.scope !== "all" && post.scope !== mode) return false;

        const st    = typeof takafujiState !== "undefined" && takafujiState ? takafujiState : {};
        const trig  = String(post.trigger || "0%").trim();
        const gate  = String(post.gate || "").trim();

        if (!evalTweetExpr(trig, st, mode))         return false;
        if (gate && !evalTweetExpr(gate, st, mode)) return false;

        return true;
    }

    function syncTweetSeen() {
        const allPosts  = (typeof TAKAFUJI_SOCIAL_MEDIA !== "undefined" && Array.isArray(TAKAFUJI_SOCIAL_MEDIA)) ? TAKAFUJI_SOCIAL_MEDIA : [];
        const curSlot   = getCurrentTweetSlot();

        for (let i = 0; i < allPosts.length; i++) {
            const p = allPosts[i];
            if (!takafujiTweetSeen[p.id] && isTweetUnlocked(p)) takafujiTweetSeen[p.id] = {firstSlot: curSlot, seq: ++takafujiTweetSeq};
        }
    }

    function tweetHash(str) {
        let h = 2166136261;

        for (let i = 0; i < str.length; i++) {
            h ^= str.charCodeAt(i);
            h = Math.imul(h, 16777619);
        }

        return h >>> 0;
    }

    function computeTweetCounters(post, age, visibleRepliesCount) {
        const clampedAge    = Math.max(0, Math.min(5, age));
        const cumScale      = [1.00, 1.48, 1.75, 1.90, 1.98, 2.02][clampedAge];
        const seed          = tweetHash(String(post.id) + "|" + String(post.handle || ""));
        const isMedia       = /@(asougi_news|dokkei256|kitsunews_tk|hidaka_asougi|kirsche_kn)/i.test(post.handle || "");
        const replyBoost    = (post.replies && post.replies.length >= 4) ? 2.1 : ((post.replies && post.replies.length > 0) ? 1.35 : 1.0);
        const tierMult      = (isMedia ? 2.4 : 1.0) * replyBoost;
        const subMult       = 0.55 * tierMult + 0.45;
        const baseFav       = Math.round((14    + (seed     %   38))        * tierMult);
        const baseRepost    = Math.round((1     + ((seed    >>> 6)  % 6))   * subMult);
        const baseComment   = Math.round((1     + ((seed    >>> 12) % 4))   * subMult);
        const baseBookmark  = Math.round((1     + ((seed    >>> 18) % 5))   * subMult);

        return {
            comments    : Math.round(baseComment    * cumScale) + visibleRepliesCount,
            reposts     : Math.round(baseRepost     * cumScale),
            favorites   : Math.round(baseFav        * cumScale),
            bookmarks   : Math.round(baseBookmark   * cumScale),
        };
    }

    function buildStatLines() {
        const mode  = typeof TAKAFUJI_MODE !== "undefined" ? TAKAFUJI_MODE : "yuuki";
        const st    = typeof takafujiState !== "undefined" && takafujiState ? takafujiState : {};

        if (mode === "yuuki") {
            const poise     = Number(st.Poise)      || 0;
            const budget    = Number(st.Budget)     || 0;
            const crc       = Number(st.CRC)        || 0;
            const chisato   = Number(st.Chisato)    || 0;
            const mouri     = Number(st.Mouri)      || 0;
            const satsuki   = Number(st.Satsuki)    || 0;

            const chisatoReconciled = Boolean(st.flags && st.flags["chisatoReconciled"]);
            const chisatoLeft       = chisato <= -50 && !chisatoReconciled;

            return [
                {label: "Poise",    text: poise     >=  4   ? "Solid"   : (poise                                        >= 2 ? "Steady"     : (poise    >= 0    ? "Earnest"     : "Rattled")),                                          num: poise},
                {label: "Budget",   text: budget    >=  4   ? "Flush"   : (budget                                       >= 3 ? "Healthy"    : (budget   >= 2    ? "Positive"    : (budget   >= 1    ? "Shoestring"  : "Depleted"))),    num: budget},
                {label: "CRC",      text: crc       <=  -50 ? "Split"   : (crc                                          >= 5 ? "United"     : (crc      >= 3    ? "Solid"       : (crc      >= 1    ? "Supportive"  : "Tense"))),       num: crc <= -50     ? "Out"     : crc},
                {label: "Chisato",  text: chisatoLeft       ? "Out"     : (chisatoReconciled ? "Reconciled" : (chisato  >= 3 ? "Devoted"    : (chisato  >= 1    ? "Steadfast"   : (chisato  >= 0    ? "Cautious"    : "Strained")))),   num: chisatoLeft    ? "Left"    : (chisatoReconciled ? "Back" : chisato)},
                {label: "Mouri",    text: mouri     >=  3   ? "Aligned" : (mouri                                        >= 1 ? "Cordial"    : (mouri    >= -1   ? "Neutral"     : (mouri    >= -3   ? "Frosty"      : "Burned"))),      num: mouri},
                {label: "Satsuki",  text: satsuki   >=  4   ? "Close"   : (satsuki                                      >= 2 ? "Warming"    : (satsuki  >= 1    ? "Cautious"    : "Rival")),                                            num: satsuki},
            ];
        }

        const poise             = Number(st.Poise)  || 0;
        const staff             = Number(st.Staff)  || 0;
        const hazuki            = Number(st.Hazuki) || 0;
        const yuuki             = Number(st.Yuuki)  || 0;
        const yuukiWithdrawn    = yuuki <= -50;
        const yuukiForfeited    = !yuukiWithdrawn && Boolean(st.nuked && st.nuked[1001]);
        const yuukiOut          = yuukiWithdrawn || yuukiForfeited;

        return [
            {label: "Poise",    text: poise             >= 4    ? "Immaculate"  : (poise    >= 2    ? "Composed"    : (poise    >= 0    ? "Controlled"      : "Rattled")),                                      num: poise},
            {label: "Staff",    text: staff             >= 3    ? "United"      : (staff    >= 1    ? "Disciplined" : (staff    >= -1   ? "Professional"    : "Restless")),                                     num: staff},
            {label: "Hazuki",   text: hazuki            >= 2    ? "Thawing"     : (hazuki   >= 1    ? "Guarded"     : (hazuki   >= 0    ? "Distant"         : "Icy")),                                          num: hazuki},
            {label: "Yuuki",    text: yuukiWithdrawn    ? "Withdrawn"           : (yuukiForfeited   ? "Forfeited"   : (yuuki    >= 3    ? "Close"           : (yuuki >= 1 ? "Respectful" : "Adversarial"))),    num: yuukiOut ? "Out" : yuuki},
        ];
    }

    function isElectionCoverageActive() {
        if (typeof takafujiState !== "undefined" && takafujiState && takafujiState.primaryActive)                                                                                                                                       return true;
        if (typeof document !== "undefined" && document.querySelector("#takafuji_tv_broadcast, #election_night_window, #election_night_buttons, #final_result_button, #main_content_area.takafuji-election-night, #results_container")) return true;

        return false;
    }

    function hasUnreadTweetItems() {
        syncTweetSeen();

        const allPosts  = (typeof TAKAFUJI_SOCIAL_MEDIA !== "undefined" && Array.isArray(TAKAFUJI_SOCIAL_MEDIA)) ? TAKAFUJI_SOCIAL_MEDIA : [];
        const curSlot   = getCurrentTweetSlot();

        for (let i = 0; i < allPosts.length; i++) {
            const p = allPosts[i];

            const meta = takafujiTweetSeen[p.id];
            if (!meta) continue;

            const rd = takafujiTweetRead[p.id];
            if (!rd || !rd.seen) return true;

            const age = Math.max(0, curSlot - meta.firstSlot);

            const visCount = (p.replies || []).filter(function (r) {return (Number(r.delay) || 0) <= age}).length;
            if (visCount > (rd.replies || 0)) return true;
        }

        return false;
    }

    function markRenderedTweetsRead() {
        for (const pid in takafujiTweetLastRendered) {
            if (!Object.prototype.hasOwnProperty.call(takafujiTweetLastRendered, pid)) continue;

            const snap = takafujiTweetLastRendered[pid];
            const prev = takafujiTweetRead[pid];

            takafujiTweetRead[pid] = {
                seen    : true,
                replies : Math.max(prev ? (prev.replies || 0) : 0, snap.replies || 0)
            };
        }
    }

    function markAllTweetsRead() {
        const allPosts  = (typeof TAKAFUJI_SOCIAL_MEDIA !== "undefined" && Array.isArray(TAKAFUJI_SOCIAL_MEDIA)) ? TAKAFUJI_SOCIAL_MEDIA : [];
        const curSlot   = getCurrentTweetSlot();

        for (let i = 0; i < allPosts.length; i++) {
            const p = allPosts[i];

            const meta = takafujiTweetSeen[p.id];
            if (!meta) continue;

            const age = Math.max(0, curSlot - meta.firstSlot);

            const visCount = (p.replies || []).filter(function (r) {return (Number(r.delay) || 0) <= age}).length;
            takafujiTweetRead[p.id] = {seen: true, replies: visCount};
        }
    }

    function closeTweetWindow() {
        const win = document.getElementById("takafuji_tweet_window");

        if (win && win.classList.contains("is-open")) {
            markAllTweetsRead       ();
            win.classList.remove    ("is-open");
        }

        syncTweetButtonPressed();
    }

    function renderTweetWindowContent() {
        const win = document.getElementById("takafuji_tweet_window");
        if (!win) return;

        const body = win.querySelector(".tk-tw-body");
        if (!body) return;

        syncTweetSeen();

        const curSlot       = getCurrentTweetSlot();
        const statLines     = buildStatLines();
        const statsGrid     = document.createElement("div");
        statsGrid.className = "tk-tw-stats-grid";

        statLines.forEach(function (item) {
            const card      = document.createElement("div");
            card.className  = "tk-tw-stat-card";
            card.innerHTML  = '<b>' + escapeTweetHtml(item.label) + ':</b> ' + escapeTweetHtml(item.text);

            statsGrid.appendChild(card);
        });

        const allPosts  = (typeof TAKAFUJI_SOCIAL_MEDIA !== "undefined" && Array.isArray(TAKAFUJI_SOCIAL_MEDIA)) ? TAKAFUJI_SOCIAL_MEDIA : [];
        const visible   = allPosts.filter(function (p) {return Boolean(takafujiTweetSeen[p.id])}).sort(function (a, b) {return takafujiTweetSeen[b.id].seq - takafujiTweetSeen[a.id].seq});

        body.innerHTML = "";
        body.appendChild(statsGrid);

        if (!visible.length) {
            const empty         = document.createElement("div");
            empty.className     = "tk-tw-empty";
            empty.textContent   = "No tweets yet; check again later";

            body.appendChild(empty);
            return;
        }

        const feedEl            = document.createElement("div");
        feedEl.className        = "tk-tw-feed";
        const renderedSnapshot  = {};

        visible.forEach(function (post) {
            const meta      = takafujiTweetSeen[post.id] || {firstSlot: curSlot, seq: 0};
            const age       = Math.max(0, curSlot - meta.firstSlot);
            const replies   = (post.replies || []).filter(function (r) {return (Number(r.delay) || 0) <= age});

            renderedSnapshot[post.id] = {seen: true, replies: replies.length};

            const counts    = computeTweetCounters(post, age, replies.length);
            const readInfo  = takafujiTweetRead[post.id];
            const isUnread  = !readInfo || !readInfo.seen;
            const readReps  = readInfo ? (readInfo.replies || 0) : 0;
            const card      = document.createElement("div");
            card.className  = "tk-tw-card";
            const main      = document.createElement("div");
            main.className  = "tk-tw-main";
            const av        = document.createElement("div");
            av.className    = "tk-tw-avatar";

            if (post.avatar) {
                const img   = document.createElement("img");
                img.src     = post.avatar;
                img.alt     = post.author;
                img.loading = "lazy";

                img.onerror = function () {
                    av.innerHTML = "";
                    av.textContent = getTweetInitials(post.author);
                };

                av.appendChild(img);
            } else av.textContent = getTweetInitials(post.author);

            const content       = document.createElement("div");
            content.className   = "tk-tw-content";

            content.innerHTML =
                '<div class="tk-tw-meta">' +
                    '<span class="tk-tw-author">' + escapeTweetHtml(post.author) + '</span>' +
                    '<span class="tk-tw-handle">' + escapeTweetHtml(post.handle) + '</span>' +
                    (isUnread ? '<span class="tk-tw-unread-dot" title="New"></span>' : '') +
                '</div>' +
                '<div class="tk-tw-text">' + formatTweetBodyHtml(post.text) + '</div>' +
                '<div class="tk-tw-actions">' +
                    '<span class="tk-tw-act tk-tw-act-like" title="Likes">'         + TW_ICON_LIKE      + '<span>' + counts.favorites   + '</span></span>' +
                    '<span class="tk-tw-act tk-tw-act-comment" title="Comments">'   + TW_ICON_COMMENT   + '<span>' + counts.comments    + '</span></span>' +
                    '<span class="tk-tw-act tk-tw-act-repost" title="Reposts">'     + TW_ICON_REPOST    + '<span>' + counts.reposts     + '</span></span>' +
                    '<span class="tk-tw-act tk-tw-act-bookmark" title="Bookmarks">' + TW_ICON_BOOKMARK  + '<span>' + counts.bookmarks   + '</span></span>' +
                '</div>';

            main.appendChild(av);
            main.appendChild(content);
            card.appendChild(main);

            if (replies.length) {
                const thread        = document.createElement("div");
                thread.className    = "tk-tw-thread";

                replies.forEach(function (r, idx) {
                    const depth             = Math.max(1, Math.min(4, Number(r.depth) || 1));
                    const rUnread           = idx >= readReps;
                    const rEl               = document.createElement("div");
                    rEl.className           = "tk-tw-reply-item";
                    rEl.style.marginLeft    = ((depth - 1) * 14) + "px";

                    rEl.innerHTML =
                        '<div class="tk-tw-reply-meta">' +
                            '<span class="tk-tw-reply-author">' + escapeTweetHtml(r.author) + '</span>' +
                            '<span class="tk-tw-reply-handle">' + escapeTweetHtml(r.handle) + '</span>' +
                            (rUnread ? '<span class="tk-tw-unread-dot" title="New"></span>' : '') +
                        '</div>' +
                        '<div class="tk-tw-reply-text">' + formatTweetBodyHtml(r.text) + '</div>';
                    thread.appendChild(rEl);
                });

                card.appendChild(thread);
            }

            feedEl.appendChild(card);
        });

        body.appendChild(feedEl);
        takafujiTweetLastRendered = renderedSnapshot;
    }

    function syncTweetButtonPressed() {
        const btn = document.getElementById("takafuji_tweet_btn");
        const win = document.getElementById("takafuji_tweet_window");

        if (!btn) return;

        const isOpen = Boolean(win && win.classList.contains("is-open"));
        btn.setAttribute("aria-pressed", String(isOpen));

        const showDot   = !isOpen && !isElectionCoverageActive() && hasUnreadTweetItems();
        let dot         = btn.querySelector(".tk-tw-btn-dot");

        if (showDot && !dot) {
            dot             = document.createElement("span");
            dot.className   = "tk-tw-btn-dot";

            btn.appendChild(dot);
        } else if (!showDot && dot) dot.remove();
    }

    function clampTweetWindowPos(win, left, top) {
        const w     = win.offsetWidth  || 430;
        const h     = win.offsetHeight || 480;
        const maxL  = Math.max(8, window.innerWidth  - w - 8);
        const maxT  = Math.max(8, window.innerHeight - Math.min(h, window.innerHeight - 16) - 8);

        return {
            left    : Math.max(8, Math.min(maxL, Math.round(left))),
            top     : Math.max(8, Math.min(maxT, Math.round(top))),
        };
    }

    function syncTweetMoreBelow() {
        const win = document.getElementById("takafuji_tweet_window");
        if (!win) return;

        const body = win.querySelector(".tk-tw-body");

        const pill = win.querySelector(".tk-tw-more-below");
        if (!body || !pill) return;

        if (!win.classList.contains("is-open")) {
            pill.classList.remove("is-visible");
            return;
        }

        const bodyRect  = body.getBoundingClientRect();
        const dots      = body.querySelectorAll(".tk-tw-unread-dot");
        let hasBelow    = false;

        for (let i = 0; i < dots.length; i++) {
            const r = dots[i].getBoundingClientRect();

            if (r.top > bodyRect.bottom - 2) {
                hasBelow = true;
                break;
            }
        }

        pill.classList.toggle("is-visible", hasBelow);
    }

    function ensureTweetWindow() {
        let win = document.getElementById("takafuji_tweet_window");
        if (win) return win;

        win     = document.createElement("div");
        win.id  = "takafuji_tweet_window";

        win.innerHTML =
            '<div id="takafuji_tweet_header">' +
                '<button type="button" id="takafuji_tweet_close" aria-label="Close">✕</button>' +
                '<span>Tweet</span>' +
            '</div>' +
            '<div class="tk-tw-body"></div>' +
            '<button type="button" class="tk-tw-more-below">More Below ↓</button>';

        document.body.appendChild(win);

        const bodyEl    = win.querySelector(".tk-tw-body");
        const morePill  = win.querySelector(".tk-tw-more-below");

        if (bodyEl) bodyEl.addEventListener("scroll", syncTweetMoreBelow, {passive: true});

        if (morePill && bodyEl) morePill.addEventListener("click", function () {
            const bodyRect  = bodyEl.getBoundingClientRect();
            const dots      = bodyEl.querySelectorAll(".tk-tw-unread-dot");

            for (let i = 0; i < dots.length; i++) {
                const r = dots[i].getBoundingClientRect();

                if (r.top > bodyRect.bottom - 2) {
                    const target = dots[i].closest(".tk-tw-reply-item, .tk-tw-card") || dots[i];
                    target.scrollIntoView({behavior: "smooth", block: "nearest"});

                    break;
                }
            }
        });

        const closeBtn = win.querySelector("#takafuji_tweet_close");

        if (closeBtn) closeBtn.addEventListener("click", function (ev) {
            ev.stopPropagation  ();
            closeTweetWindow    ();
        });

        const header = win.querySelector("#takafuji_tweet_header");

        if (header) {
            header.addEventListener("mousedown", function (ev) {
                if (ev.target && ev.target.closest("#takafuji_tweet_close")) return;
                ev.preventDefault();

                const rect = win.getBoundingClientRect();
                const offX = ev.clientX - rect.left;
                const offY = ev.clientY - rect.top;

                function onMove(e) {
                    const pos               = clampTweetWindowPos(win, e.clientX - offX, e.clientY - offY);
                    win.style.left          = pos.left + "px";
                    win.style.top           = pos.top  + "px";
                    takafujiTweetSavedPos   = pos;
                }

                function onUp() {
                    document.removeEventListener("mousemove",   onMove);
                    document.removeEventListener("mouseup",     onUp);
                }

                document.addEventListener("mousemove",  onMove);
                document.addEventListener("mouseup",    onUp);
            });
        }

        return win;
    }

    function toggleTweetWindow() {
        if (isElectionCoverageActive()) {
            closeTweetWindow();
            return;
        }

        const win       = ensureTweetWindow();
        const willOpen  = !win.classList.contains("is-open");

        if (willOpen) {
            renderTweetWindowContent();
            win.classList.add("is-open");

            requestAnimationFrame(function () {
                if (takafujiTweetSavedPos) {
                    const pos       = clampTweetWindowPos(win, takafujiTweetSavedPos.left, takafujiTweetSavedPos.top);
                    win.style.left  = pos.left + "px";
                    win.style.top   = pos.top  + "px";
                } else {
                    const w                 = win.offsetWidth  || 430;
                    const h                 = win.offsetHeight || 480;
                    const pos               = clampTweetWindowPos(win, (window.innerWidth - w) / 2, (window.innerHeight - h) / 2);
                    win.style.left          = pos.left + "px";
                    win.style.top           = pos.top  + "px";
                    takafujiTweetSavedPos   = pos;
                }

                syncTweetMoreBelow();
            });
        } else {
            markAllTweetsRead       ();
            win.classList.remove    ("is-open");
        }

        syncTweetButtonPressed();
    }

    if (typeof window !== "undefined") {
        window.takafujiCloseTweetWindow = closeTweetWindow;

        window.takafujiRefreshTweetWindow = function () {
            if (isElectionCoverageActive()) {
                closeTweetWindow();
                return;
            }

            const win = document.getElementById("takafuji_tweet_window");

            const isOpen = Boolean(win && win.classList.contains("is-open"));
            if (isOpen) markRenderedTweetsRead();

            syncTweetSeen();

            if (isOpen) {
                renderTweetWindowContent    ();
                requestAnimationFrame       (syncTweetMoreBelow);
            }

            syncTweetButtonPressed();
        };
    }

    function hideStateSummaryEvPv(root) {
        if (!root || !root.querySelectorAll)    return;
        if (isElectionCoverageActive())         closeTweetWindow();

        root.querySelectorAll("button").forEach(function (btn) {
            const t = (btn.textContent || "").trim();

            if (/^CONTINUE$/i.test(t) && t !== "Next") {
                btn.textContent         = "Next";
                btn.style.textTransform = "none";
                btn.style.fontWeight    = "normal";
            } else if (t === "Next") {
                if (btn.style.fontWeight !== "normal") btn.style.fontWeight = "normal";
            } else if (btn.id === "view_electoral_map" || /^Latest Polls\/Electoral Map$|^View Electoral Map$/i.test(t)) {
                if (t !== "Map") {
                    btn.textContent         = "Map";
                    btn.style.textTransform = "none";
                }

                const visitsEnabled = !(typeof campaignTrail_temp !== "undefined" && campaignTrail_temp.election_json && campaignTrail_temp.election_json[0] && campaignTrail_temp.election_json[0].fields && campaignTrail_temp.election_json[0].fields.has_visits === 0);
                const wantDisplay   = visitsEnabled ? "" : "none";

                if (btn.style.display !== wantDisplay) btn.style.display = wantDisplay;
                let tweetBtn = document.getElementById("takafuji_tweet_btn");

                if (!tweetBtn && btn.parentNode) {
                    tweetBtn                = document.createElement("button");
                    tweetBtn.type           = "button";
                    tweetBtn.id             = "takafuji_tweet_btn";
                    tweetBtn.textContent    = "Tweet";

                    tweetBtn.setAttribute("aria-pressed", "false");

                    tweetBtn.addEventListener("click", function (ev) {
                        ev.preventDefault();
                        toggleTweetWindow();
                    });

                    btn.insertAdjacentElement("afterend", tweetBtn);
                }

                if (tweetBtn) {
                    tweetBtn.classList.toggle("tk-tw-btn-hidden", !visitsEnabled);
                    if (tweetBtn.style.display !== wantDisplay) tweetBtn.style.display = wantDisplay;

                    if (!visitsEnabled) {
                        const tw = document.getElementById("takafuji_tweet_window");
                        if (tw) tw.classList.remove("is-open");
                    }

                    syncTweetButtonPressed();
                }
            } else if (/margin\s+colou?ring\s+gradient/i.test(t)) {
                if (btn.style.display !== "none") btn.style.display = "none";
            } else if (/^Back to the game$/i.test(t)) {
                btn.textContent         = "Back";
                btn.style.textTransform = "none";
            } else if (/^Disable\s+advisor\s+feedback$/i.test(t)) {
                btn.textContent         = "Feedback";
                btn.style.textTransform = "none";
                btn.setAttribute("aria-pressed", "true");
            } else if (/^Enable\s+advisor\s+feedback$/i.test(t)) {
                btn.textContent         = "Feedback";
                btn.style.textTransform = "none";
                btn.setAttribute("aria-pressed", "false");
            } else if (/^YES$/i.test(t) && t !== "Yes") {
                btn.textContent         = "Yes";
                btn.style.textTransform = "none";
            } else if (/^NO$/i.test(t) && t !== "No") {
                btn.textContent         = "No";
                btn.style.textTransform = "none";
            } else if (/^Go to Final Results$/i.test(t)) {
                btn.textContent         = "Skip";
                btn.style.textTransform = "none";
            } else if (/^Final Election Results$/i.test(t)) {
                btn.textContent         = "Results";
                btn.style.textTransform = "none";
            } else if (/^Election Map$/i.test(t)) {
                btn.textContent         = "Map";
                btn.style.textTransform = "none";
            } else if (/^Results by State$/i.test(t)) {
                btn.textContent         = "Breakdown";
                btn.style.textTransform = "none";
            } else if (/^(Overall Results Details|Details)$/i.test(t)) {
                btn.textContent         = "Details";
                btn.style.display       = "none";
            } else if (/^(Further Reading|Reference)$/i.test(t)) {
                btn.textContent         = "Reference";
                btn.style.display       = "none";
            } else if (/^Play Again!?$/i.test(t) && t !== "Play Again") {
                btn.textContent         = "Play Again";
                btn.style.textTransform = "none";
            } else if (/^Export Game as File$/i.test(t)) {
                btn.textContent         = "Export";
                btn.style.textTransform = "none";
            }
        });

        root.querySelectorAll(".overlay_buttons, #visit_buttons").forEach(function (ob) {
            Array.from(ob.childNodes).forEach(function (n) {
                if (n.nodeType === 3 && /^[\s\u00a0]*$/.test(n.nodeValue || "")) ob.removeChild(n);
            });
        });

        const nextBtn = document.getElementById("answer_select_button");

        if (nextBtn && nextBtn.parentElement) {
            const parent = nextBtn.parentElement;
            Array.from(parent.childNodes).forEach(function (n) {if (n.nodeType === 3 && /^[\s\u00a0]*$/.test(n.nodeValue || "")) parent.removeChild(n)});
        }

        root.querySelectorAll("h1, h2, h3, h4").forEach(function (hd) {
            const t = (hd.textContent || "").trim();
            if (/^(ESTIMATED SUPPORT|STATE SUMMARY|PROFILE)$/i.test(t)) {if (hd.style.display !== "none") hd.style.display = "none"}
        });

        const supportBoxes = root.querySelectorAll("#overall_result_container, #state_result_container, #overall_result, #state_result, #state_result_data_summary, #overall_details_container");

        supportBoxes.forEach(function (box) {
            if (typeof document !== "undefined" && document.createTreeWalker) {
                const tw = document.createTreeWalker(box, NodeFilter.SHOW_TEXT, null, false);
                let tn;

                while ((tn = tw.nextNode())) {
                    if (tn.parentElement && tn.parentElement.closest(".tooltiptext, .mytooltip")) continue;

                    if (tn.nodeValue && /\s+-\s+\d+(?:\.\d+)?%/.test(tn.nodeValue)) {
                        const updated = tn.nodeValue.replace(/\s+-\s+(\d+(?:\.\d+)?%)/g, ": $1");
                        if (tn.nodeValue !== updated) tn.nodeValue = updated;
                    }
                }
            }
        });

        syncHoverStateInfo          ();
        syncEnginePopularVote       ();
        syncInlineQuestionNumber    (root);

        const boxes         = root.querySelectorAll("#state_info, #state_result_data_summary");
        const hideMapHintRe = /Click(?:\s*\/\s*hover)?\s+on\s+a\s+state|Hover\s+(?:over|on)\s+a\s+state|Use\s+this\s+map\s+to\s+click|Precise\s+results\s+will\s+be/i;

        boxes.forEach(function (box) {
            box.querySelectorAll("p, li").forEach(function (el) {
                const txt = (el.textContent || "").trim();

                if (/^(Electoral Votes|Popular Votes|Delegates)\s*:/i.test(txt) || hideMapHintRe.test(txt)) {
                    if (el.style.display !== "none") el.style.display = "none";
                    el.classList.remove("takafuji-keep");
                } else {
                    if (typeof document !== "undefined" && document.createTreeWalker) {
                        el.querySelectorAll(".tooltip").forEach(function (tt) {
                            Array.from(tt.childNodes).forEach(function (cn) {
                                if (cn.nodeType === 3 && cn.nodeValue !== cn.nodeValue.trim()) cn.nodeValue = cn.nodeValue.trim();
                            });
                        });

                        const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null, false);
                        let tn;

                        while ((tn = tw.nextNode())) {
                            if (tn.parentElement && tn.parentElement.closest(".tooltiptext, .mytooltip, .tooltip")) continue;

                            if (tn.nodeValue && /^\s*(?:--|—|–|:)\s*/.test(tn.nodeValue)) {
                                const updated = tn.nodeValue.replace(/^\s*(?:--|—|–|:)\s*/, ": ");
                                if (tn.nodeValue !== updated) tn.nodeValue = updated;
                            } else if (tn.nodeValue && /\s*(?:--|—|–)\s*/.test(tn.nodeValue)) {
                                const updated = tn.nodeValue.replace(/\s*(?:--|—|–)\s*/, ": ");
                                if (tn.nodeValue !== updated) tn.nodeValue = updated;
                            }
                        }
                    }

                    if (el.tagName === "P" && !el.classList.contains("takafuji-keep")) el.classList.add("takafuji-keep");
                }
            });
        });

        root.querySelectorAll("p, span, div, li").forEach(function (el) {
            if (el.children.length > 0 && el.tagName === "DIV") return;

            const txt = (el.textContent || "").trim();
            if (hideMapHintRe.test(txt)) {if (el.style.display !== "none") el.style.display = "none"}
        });

        syncCampaignBanner();
    }

    function styleResultsTable(tbl, omitPercent) {
        if (!tbl) return;
        tbl.classList.add("takafuji-styled-table");

        const headerRow = tbl.querySelector("tr");
        if (!headerRow) return;

        const headers   = Array.from(headerRow.children);
        const hideCols  = [];
        let pvColIdx    = -1;

        headers.forEach(function (th, idx) {
            const txt = (th.textContent || "").trim();

            if      (/electoral\s*vote|^ev$|^delegates?$/i.test(txt))   hideCols.push(idx);
            else if (omitPercent && /%|percent/i.test(txt))             hideCols.push(idx);

            else if (/^Popular\s+Votes?$/i.test(txt)) {
                if (txt !== "Popular Vote") th.textContent = "Popular Vote";
                pvColIdx = idx;
            }
        });

        const allRows = Array.from(tbl.querySelectorAll("tr"));

        if (pvColIdx !== -1 && allRows.length > 2) {
            const dataRows  = allRows.slice(1);
            const rowParent = dataRows[0].parentNode;

            const decorated = dataRows.map(function (tr, idx) {
                const cell  = tr.children[pvColIdx];
                const raw   = cell ? (cell.textContent || "").replace(/[^0-9.\-]/g, "") : "";
                const num   = parseFloat(raw);

                return {tr: tr, idx: idx, val: Number.isFinite(num) ? num : -Infinity};
            });

            const sorted = decorated.slice().sort(function (a, b) {
                if (b.val !== a.val) return b.val - a.val;
                return a.idx - b.idx;
            });

            let needsReorder = false;

            for (let i = 0; i < sorted.length; i++) {
                if (sorted[i].tr !== dataRows[i]) {
                    needsReorder = true;
                    break;
                }
            }

            if (needsReorder && rowParent) sorted.forEach(function (item) {rowParent.appendChild(item.tr)});
        }

        tbl.querySelectorAll("tr").forEach(function (tr, rowIdx) {
            hideCols.forEach(function (idx) {if (tr.children[idx] && tr.children[idx].style.display !== "none") tr.children[idx].style.display = "none"});

            if (rowIdx > 0 && tr.children[0]) {
                const firstCell = tr.children[0];

                firstCell.querySelectorAll("span").forEach(function (sp) {
                    const bg = sp.style && sp.style.backgroundColor;

                    if (bg) {
                        sp.classList.add("takafuji-table-swatch");
                        sp.textContent = "";

                        if (sp.nextSibling && sp.nextSibling.nodeType === 3) {
                            const trimmed = sp.nextSibling.nodeValue.replace(/^[\s\u00a0]+/, "");
                            if (sp.nextSibling.nodeValue !== trimmed) sp.nextSibling.nodeValue = trimmed;
                        }
                    }
                });

                if (!firstCell.querySelector(".takafuji-table-swatch") && typeof campaignTrail_temp !== "undefined" && Array.isArray(campaignTrail_temp.candidate_json)) {
                    const cellName = (firstCell.textContent || "").trim().toLowerCase();

                    const candMatch = campaignTrail_temp.candidate_json.find(function (c) {
                        if (!c || !c.fields || c.fields.running_mate) return false;

                        const full = ((c.fields.first_name || "") + " " + (c.fields.last_name || "")).trim().toLowerCase();
                        const last = (c.fields.last_name || "").trim().toLowerCase();

                        return cellName === full || cellName === last;
                    });

                    if (candMatch && candMatch.fields.color_hex) {
                        const sw                    = document.createElement("span");
                        sw.className                = "takafuji-table-swatch";
                        sw.style.backgroundColor    = candMatch.fields.color_hex;

                        firstCell.insertBefore(sw, firstCell.firstChild);
                    }
                }
            }
        });
    }

    function patchEndGameScreens(root) {
        if (!root || !root.querySelectorAll) return;
        const endNavLabels = new Set(["Results", "Map", "Breakdown", "Details", "Reference", "Play Again"]);

        root.querySelectorAll("button").forEach(function (btn) {
            if (!endNavLabels.has((btn.textContent || "").trim())) return;

            const parent = btn.parentElement;
            if (!parent) return;

            if (!parent.classList.contains("takafuji-end-nav")) {
                const navBtns = Array.from(parent.querySelectorAll(":scope > button")).filter(b => endNavLabels.has((b.textContent || "").trim()));

                if (navBtns.length >= 4) {
                    parent.classList.add("takafuji-end-nav");
                    Array.from(parent.childNodes).forEach(function (n) {if (n.nodeType === 3 && /^[\s\u00a0]*$/.test(n.nodeValue || "")) parent.removeChild(n)});
                }
            }

            if (parent.classList.contains("takafuji-end-nav")) {
                const resBtn = parent.querySelector("#overall_results_button");
                const mapBtn = parent.querySelector("#final_election_map_button");
                const brkBtn = parent.querySelector("#state_results_button");

                if (resBtn && mapBtn && brkBtn) {
                    resBtn.style.display = "none";
                    mapBtn.style.display = "none";
                    brkBtn.style.display = "none";

                    const activeVal = resBtn.disabled ? "results" : (mapBtn.disabled ? "map" : (brkBtn.disabled ? "breakdown" : "results"));
                    let sel         = parent.querySelector("#takafuji_end_view_select");

                    if (!sel) {
                        sel             = document.createElement("select");
                        sel.id          = "takafuji_end_view_select";
                        sel.className   = "takafuji-end-view-select";

                        [
                            {val: "results",    label: "Results"},
                            {val: "map",        label: "Map"},
                            {val: "breakdown",  label: "Breakdown"}
                        ].forEach(function (opt) {
                            const o         = document.createElement("option");
                            o.value         = opt.val;
                            o.textContent   = opt.label;

                            sel.appendChild(o);
                        });

                        sel.addEventListener("change", function () {
                            const v = sel.value;

                            if      (v === "results"    && !resBtn.disabled) resBtn.click();
                            else if (v === "map"        && !mapBtn.disabled) mapBtn.click();
                            else if (v === "breakdown"  && !brkBtn.disabled) brkBtn.click();
                        });

                        const playBtn = parent.querySelector("#play_again_button");

                        if (playBtn)    parent.insertBefore(sel, playBtn);
                        else            parent.insertBefore(sel, parent.firstChild);
                    }

                    if (sel.value !== activeVal) sel.value = activeVal;
                }
            }
        });

        root.querySelectorAll("h1, h2, h3, h4, p, div, span, u, strong").forEach(function (el) {
            if (el.children.length > 0 && (el.tagName === "DIV" || el.tagName === "P") && !/^Difficulty\s+Multiplier/i.test((el.textContent || "").trim())) return;
            const txt = (el.textContent || "").trim();

            if (
                /^Difficulty\s+Multiplier\s*:/i.test(txt)                   ||
                /^Election\s+Results\s+and\s+Data\s+by\s+State$/i.test(txt) ||
                /^Overall\s+Election\s+Details$/i.test(txt)                 ||
                /^Results\s*[-–—]\s*(This\s+Game|Historical)$/i.test(txt)
            ) if (el.style.display !== "none") el.style.display = "none";
        });

        const allTables = Array.from(root.querySelectorAll("table"))    .filter(t   => !t.classList.contains("takafuji-combined-details") && t.style.display !== "none");
        const exportBtn = Array.from(root.querySelectorAll("button"))   .find(b     => /^(Export|Export Game as File)$/i.test((b.textContent || "").trim()));

        if (exportBtn) {
            const detailTables = allTables.filter(t => !t.closest("#map_container"));

            if (detailTables.length >= 2 && !root.querySelector("table.takafuji-combined-details")) {
                const tActual       = detailTables[0];
                const tHistoric     = detailTables[1];
                const actualRows    = [];

                Array.from(tActual.querySelectorAll("tr")).slice(1).forEach(function (tr) {
                    const tds = Array.from(tr.children);
                    if (tds.length < 2) return;

                    const candHtml  = tds[0].innerHTML;
                    const candName  = (tds[0].textContent || "").trim();
                    const pv        = (tds[1].textContent || "").trim();
                    const pct       = tds[2] ? (tds[2].textContent || "").trim() : "";

                    actualRows.push({candHtml: candHtml, candName: candName, actual: pct ? (pv + " (" + pct + ")") : pv});
                });

                const histMap = {};

                Array.from(tHistoric.querySelectorAll("tr")).slice(1).forEach(function (tr) {
                    const tds = Array.from(tr.children);
                    if (tds.length < 2) return;

                    const name  = (tds[0].textContent || "").trim();
                    const pv    = (tds[1].textContent || "").trim();
                    const pct   = tds[2] ? (tds[2].textContent || "").trim() : "";

                    if (name && name !== "N/A" && pv !== "0") histMap[name.toLowerCase()] = pct ? (pv + " (" + pct + ")") : pv;
                });

                const combined      = document.createElement("table");
                combined.className  = "takafuji-styled-table takafuji-combined-details";

                combined.innerHTML = "<tr><th>Candidate</th><th>Actual</th><th>Historic</th></tr>" + actualRows.map(function (r) {
                    const hVal = histMap[r.candName.toLowerCase()] || "—";
                    return "<tr><td>" + r.candHtml + "</td><td>" + r.actual + "</td><td>" + hVal + "</td></tr>";
                }).join("");

                combined.querySelectorAll("td:first-child span").forEach(function (sp) {if (sp.style && sp.style.backgroundColor) {
                    sp.classList.add("takafuji-table-swatch");
                    sp.textContent = "";
                }});

                tActual.parentNode.insertBefore(combined, tActual);

                tActual     .style.display = "none";
                tHistoric   .style.display = "none";
            }

            const loadLink = Array.from(root.querySelectorAll("a, span, label")).find(el => /load\s+exported\s+save/i.test((el.textContent || "").trim()));

            if (loadLink) {
                if ((loadLink.textContent || "").trim() !== "Load") loadLink.textContent = "Load";

                loadLink.classList.add("takafuji-load-btn");
                const p = loadLink.parentElement;

                if (p && !p.classList.contains("takafuji-export-row")) {
                    if (p.contains(exportBtn)) {
                        p.classList.add("takafuji-export-row");
                        Array.from(p.childNodes).forEach(function (n) {if (n.nodeType === 3 && /^[\s\u00a0()]*$/.test(n.nodeValue || "")) p.removeChild(n)});
                    } else if (exportBtn.parentElement) {
                        const row       = document.createElement("div");
                        row.className   = "takafuji-export-row";

                        exportBtn.parentNode.insertBefore(row, exportBtn);

                        row.appendChild(exportBtn);
                        row.appendChild(loadLink);

                        if (p && !p.textContent.trim().replace(/[()]/g, "") && !p.querySelector("button, a, input")) p.style.display = "none";
                    }
                }
            }
        } else allTables.forEach(function (tbl) {styleResultsTable(tbl, true)});

        const sortTab = root.querySelector("#sort_tab");

        if (sortTab && !sortTab.dataset.takafujiSortPatched) {
            sortTab.dataset.takafujiSortPatched = "1";

            const curVal    = sortTab.value;
            const allowed   = new Set(["moheiji", "satsuki", "yuuki"]);
            const kept      = [];

            Array.from(sortTab.options).forEach(function (opt) {
                const txt = (opt.textContent || "").trim();

                if (/^Most\s+Electoral\s+Votes$/i.test(txt)) {
                    opt.textContent = "Most Popular Votes";
                    kept.push(opt);
                } else if (/^Closest\s+States$/i.test(txt)) {
                    opt.textContent = "Closest Precincts";
                    kept.push(opt);
                } else if (/^Closest\s+.+\s+Wins$/i.test(txt)) {
                    opt.remove();
                } else {
                    const hm = txt.match(/^Highest\s+(.+?)\s*(?:%|Share)$/i);

                    if (hm) {
                        const name = hm[1].trim();

                        if (allowed.has(name.toLowerCase())) {
                            opt.textContent = "Highest " + name + " Share";
                            kept.push(opt);
                        } else opt.remove();
                    } else kept.push(opt);
                }
            });

            kept.sort       (function (a, b)    {return (a.textContent || "").trim().localeCompare((b.textContent || "").trim(), undefined, {sensitivity: "base"})});
            kept.forEach    (function (opt)     {sortTab.appendChild(opt)});

            if (kept.some(function (opt) {return opt.value === curVal})) sortTab.value = curVal;
        }

        const stateSelects = Array.from(root.querySelectorAll("select")).filter(function (s) {
            return s.id !== "election_id" && s.id !== "candidate_id" && s.id !== "running_mate_id" && s.id !== "game_type_id" && s.id !== "difficulty_level_id" && s.id !== "takafuji_end_view_select" && s.offsetParent !== null;
        });

        if (stateSelects.length === 2 && !stateSelects[0].closest(".takafuji-state-controls")) {
            const s1 = stateSelects[0];
            const s2 = stateSelects[1];
            const p1 = s1.parentElement;
            const p2 = s2.parentElement;

            const row       = document.createElement("div");
            row.className   = "takafuji-state-controls";
            const anchor    = (p1 && p1.parentElement) ? p1 : s1;

            anchor.parentNode.insertBefore(row, anchor);

            row.appendChild(s1);
            row.appendChild(s2);

            [p1, p2].forEach(function (p) {
                if (!p || p === row) return;

                const txt = (p.textContent || "").trim();
                if (!p.querySelector("select, button, table, input") && (!txt || /^(View\s+States\s+by|Select\s+a\s+state)\s*:?$/i.test(txt))) p.style.display = "none";
            });
        }

        if (stateSelects.length === 2 && typeof document !== "undefined" && document.createTreeWalker) {
            const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false);
            let tn;
            while ((tn = tw.nextNode())) {if (tn.nodeValue && /^(View\s+States\s+by|Select\s+a\s+state)\s*:?$/i.test(tn.nodeValue.trim())) tn.nodeValue = ""}
        }

        const refHeading = Array.from(root.querySelectorAll("h3")).find(h => /^Further\s+Reading$/i.test((h.textContent || "").trim()));

        const refContainer = document.getElementById("recommended_reading_box") ||
            Array.from(root.querySelectorAll("div, p")).find(el => /This election has no further reading/i.test((el.textContent || "").trim()) && el.children.length <= 2) ||
            (refHeading ? refHeading.parentElement : null);

        if (refContainer && !refContainer.dataset.takafujiRefPatched) {
            refContainer.dataset.takafujiRefPatched = "1";
            refContainer.classList.add("takafuji-ref-box");

            const h3 = refContainer.querySelector("h3") || refHeading;

            if (h3) {
                h3.textContent = "Reference";
                h3.style.color = "#ffffff";
            }

            const linkHtml = '<p><a href="https://vndb.org/v4028" target="_blank" rel="noopener noreferrer">Koi to Senkyo to Chocolate (Love, Election, and Chocolate)—Visual Novel</a></p>';

            if (refContainer.tagName === "P") {
                refContainer.innerHTML = '<a href="https://vndb.org/v4028" target="_blank" rel="noopener noreferrer">Koi to Senkyo to Chocolate (Love, Election, and Chocolate)—Visual Novel</a>';
            } else if (/This election has no further reading/i.test(refContainer.textContent || "") || !refContainer.querySelector('a[href*="vndb.org/v4028"]')) {
                const nav = refContainer.querySelector(".takafuji-end-nav");

                if (nav) {
                    Array.from(refContainer.children).forEach(function (ch) {if (ch !== h3 && ch !== nav && !ch.contains(nav)) ch.remove()});

                    const p     = document.createElement("p");
                    p.innerHTML = '<a href="https://vndb.org/v4028" target="_blank" rel="noopener noreferrer">Koi to Senkyo to Chocolate (Love, Election, and Chocolate)—Visual Novel</a>';

                    refContainer.insertBefore(p, nav);
                } else refContainer.innerHTML = (h3 ? h3.outerHTML : "<h3>Reference</h3>") + linkHtml;
            }
        }
    }

    function polishTakafujiUI(root) {
        if (!root || !root.querySelectorAll) return;

        root.querySelectorAll("h1, h2, h3, h4, th, strong, .overall_result_header").forEach(function (el) {
            const t = (el.textContent || "").trim();
            if (/^(ESTIMATED SUPPORT|STATE SUMMARY|PROFILE)$/i.test(t)) {if (el.style.display !== "none") el.style.display = "none"}
        });

        if (typeof document !== "undefined" && document.createTreeWalker) {
            const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false);
            let node;

            while ((node = walker.nextNode())) {
                if (node.nodeValue && /Question\s+\d+\s+of\s+\d+/i.test(node.nodeValue)) {
                    const nextVal = node.nodeValue.replace(/Question\s+(\d+)\s+of\s+\d+/gi, "Question $1");
                    if (node.nodeValue !== nextVal) node.nodeValue = nextVal;
                }
            }
        }

        root.querySelectorAll("h1, h2, h3, h4, p, li, div").forEach(function (el) {
            if (el.children.length > 0 && el.tagName === "DIV") return;
            const txt = (el.textContent || "").trim();

            if (/^(Projected\s+|Est\.?\s+|Total\s+)?Electoral\s+Votes?\b/i.test(txt) || /^\d+\s+to\s+win\b/i.test(txt) || /Electoral\s+Votes?\s*:/i.test(txt)) {
                if (el.style.display !== "none") el.style.display = "none";

                if (/^H[1-4]$/.test(el.tagName)) {
                    const sib = el.nextElementSibling;

                    if (sib && (sib.tagName === "UL" || sib.tagName === "P" || sib.tagName === "DIV") && !/Popular\s+Vote/i.test(sib.textContent || "")) {
                        if (sib.style.display !== "none") sib.style.display = "none";
                    }
                }
            }
        });

        root.querySelectorAll("table").forEach(function (tbl) {
            const headerRow = tbl.querySelector("tr");
            if (!headerRow) return;

            const headers   = Array.from(headerRow.children);
            const evCols    = [];

            headers.forEach(function (th, idx) {if (/electoral\s*vote|^ev$/i.test((th.textContent || "").trim())) evCols.push(idx)});
            if (!evCols.length) return;

            tbl.querySelectorAll("tr").forEach(function (tr) {
                evCols.forEach(function (idx) {
                    if (tr.children[idx] && tr.children[idx].style.display !== "none") tr.children[idx].style.display = "none";
                });
            });
        });

        root.querySelectorAll(".person_image, #final_results_description img").forEach(function (img) {
            const src = img.getAttribute("src") || "";

            if (!src || src === "undefined" || src === "null" || (img.complete && img.naturalWidth === 0)) {
                const fallback = (typeof campaignTrail_temp !== "undefined" && (campaignTrail_temp.image || campaignTrail_temp.candidate_image_url)) || "https://file.garden/agPr6wzKlhVH5W33/TCT/Image/Election.png";
                if (img.src !== fallback) img.src = fallback;
            }
        });

        syncCampaignBanner();
    }

    function rewriteVisitConfirmText(root) {
        if (!root || !root.querySelectorAll) return;
        const nodes = root.querySelectorAll(".overlay_window_content p, .overlay_window_content h3, .overlay_window p, #visit_content p, #visit_window p");

        nodes.forEach(function (el) {
            const txt = el.textContent || "";

            if (/You have chosen to visit (?!the ).+?\s*(?:--|—|–)\s*is this correct\?/i.test(txt)) {
                const updated = txt.replace(/You have chosen to visit (?!the )(.+?)\s*(?:--|—|–)\s*is this correct\?/i, "You have chosen to visit the $1; is this correct?");
                if (el.textContent !== updated) el.textContent = updated;
            }
        });
    }

    function isPrimaryElectionNight() {return typeof takafujiState !== "undefined" && Boolean(takafujiState && takafujiState.primaryActive)}

    function computeTakafujiCallState(ct, isPrimary, reportPct) {
        const finalVotesByCand      = {};
        const countedVotesByCand    = {};
        let finalTotalV             = 0;
        let countedTotalV           = 0;

        if (ct && Array.isArray(ct.final_state_results) && ct.final_state_results.length) {
            ct.final_state_results.forEach(function (st) {
                if (!Array.isArray(st.result)) return;

                st.result.forEach(function (r) {
                    const pk    = Number(r.candidate);
                    const v     = Number(r.votes) || 0;

                    finalVotesByCand[pk]    =   (finalVotesByCand[pk] || 0) + v;
                    finalTotalV             +=  v;
                });
            });
        }

        if (finalTotalV <= 0) finalTotalV = 6000;
        const overall = (ct && Array.isArray(ct.final_overall_results)) ? ct.final_overall_results : [];

        overall.forEach(function (r) {
            const pk    = Number(r.candidate);
            const v     = Math.round(Number(r.popular_votes) || 0);

            countedVotesByCand[pk]  =   v;
            countedTotalV           +=  v;
        });

        const remainingV        = Math.max(0, finalTotalV - countedTotalV);
        const finalShareByCand  = {};
        const allPks            = new Set();

        Object.keys(finalVotesByCand)   .forEach(function (k)   {allPks.add(Number(k))});
        Object.keys(countedVotesByCand) .forEach(function (k)   {allPks.add(Number(k))});
        allPks                          .forEach(function (pk)  {finalShareByCand[pk] = ((finalVotesByCand[pk] || 0) / finalTotalV) * 100});

        const nukedMap = (typeof takafujiState !== "undefined" && takafujiState && takafujiState.nuked) ? takafujiState.nuked : {};

        const realFinalSorted = Array.from(allPks).filter(function (pk) {
            return pk !== 1005 && !nukedMap[pk] && ((finalVotesByCand[pk] || 0) > 0 || (countedVotesByCand[pk] || 0) > 0);
        }).map(function (pk) {
            return {
                pk              : pk,
                finalVotes      : finalVotesByCand      [pk] || 0,
                finalShare      : finalShareByCand      [pk] || 0,
                countedVotes    : countedVotesByCand    [pk] || 0
            };
        }).sort(function (a, b) {return b.finalVotes - a.finalVotes || a.pk - b.pk});

        const finalWinner       = realFinalSorted[0]            || null;
        const finalRunnerUp     = realFinalSorted[1]            || null;
        const playerPk          = Number(ct && ct.candidate_id) || 1001;
        const passTarget        = finalTotalV * 0.10;
        const majorityTarget    = finalTotalV / 2;

        const state = {
            finalTotalV         : finalTotalV,
            countedTotalV       : countedTotalV,
            remainingV          : remainingV,
            finalVotesByCand    : finalVotesByCand,
            finalShareByCand    : finalShareByCand,
            countedVotesByCand  : countedVotesByCand,
            passTarget          : passTarget,
            majorityTarget      : majorityTarget,
            anyoneFinalMajority : false,
            primaryWinPk        : null,
            passedPks           : {},
            eliminatedPks       : {},
            primaryOutcome      : null,
            winnerCalled        : false,
            calledWinnerPk      : null
        };

        if (isPrimary) {
            const finalMajorityCand     = realFinalSorted.find(function (c) {return c.finalShare > 50}) || null;
            state.anyoneFinalMajority   = Boolean(finalMajorityCand);

            if (finalMajorityCand) {
                const marginOver50  = finalMajorityCand.finalShare - 50;
                const reqPct        = marginOver50 >= 15 ? 0 : Math.round(94 * Math.pow(1 - Math.min(marginOver50, 15) / 15, 1.7));
                const mathLock      = finalMajorityCand.countedVotes > majorityTarget || reportPct >= 100;
                const visibleCheck  = reqPct === 0 || (finalMajorityCand.countedVotes > 0 && countedTotalV > 0 && (finalMajorityCand.countedVotes / countedTotalV) * 100 > 48);

                if (mathLock || reqPct === 0 || (reportPct >= reqPct && visibleCheck)) {
                    state.primaryWinPk = finalMajorityCand.pk;

                    state.primaryOutcome = {
                        type        : finalMajorityCand.pk === playerPk ? "win_majority" : "lose_majority",
                        winnerPk    : finalMajorityCand.pk
                    };
                }
            } else {
                realFinalSorted.forEach(function (c) {
                    if (c.finalShare >= 10) {
                        const excess        = c.finalShare - 10;
                        const reqPct        = c.finalShare >= 20 ? 0 : Math.round(95 * Math.pow(1 - Math.min(excess, 10) / 10, 1.8));
                        const mathLock      = c.countedVotes >= passTarget || reportPct >= 100;
                        const visibleCheck  = reqPct === 0 || (c.countedVotes > 0 && countedTotalV > 0 && (c.countedVotes / countedTotalV) * 100 >= 9.5);

                        if (mathLock || reqPct === 0 || (reportPct >= reqPct && visibleCheck)) state.passedPks[c.pk] = true;
                    } else {
                        const deficit       = 10 - c.finalShare;
                        const reqPct        = Math.max(15, Math.round(95 * Math.pow(1 - Math.min(deficit, 10) / 10, 1.5)));
                        const mathElim      = (c.countedVotes + remainingV < passTarget) || reportPct >= 100;
                        const visibleCheck  = countedTotalV > 0 && (c.countedVotes / countedTotalV) * 100 < 10.5;

                        if (mathElim || (reportPct >= reqPct && visibleCheck)) state.eliminatedPks[c.pk] = true;
                    }
                });

                const bigTwoBroken = (finalShareByCand[1002] || 0) < 10 || (finalShareByCand[1003] || 0) < 10;

                if      (state.eliminatedPks[1002] || state.eliminatedPks[1003])    state.primaryOutcome = {type: "broken",         winnerPk: null};
                else if (!bigTwoBroken && state.passedPks[playerPk])                state.primaryOutcome = {type: "pass",           winnerPk: playerPk};
                else if (state.eliminatedPks[playerPk])                             state.primaryOutcome = {type: "lose_threshold", winnerPk: null};
            }
        } else if (finalWinner) {
            const finalMarginPct    = finalRunnerUp ? (finalWinner.finalShare - finalRunnerUp.finalShare) : finalWinner.finalShare;
            const mathLock          = finalWinner.countedVotes > majorityTarget || (finalRunnerUp && (finalWinner.countedVotes - finalRunnerUp.countedVotes) > remainingV) || reportPct >= 100;
            const reqPct            = finalMarginPct >= 20 ? 10 : Math.max(10, Math.round(96 * Math.pow(1 - Math.min(finalMarginPct, 20) / 20, 1.75)));
            const isLeadingNow      = !finalRunnerUp || finalWinner.countedVotes > finalRunnerUp.countedVotes;

            if (reportPct >= 10 && (mathLock || (reportPct >= reqPct && isLeadingNow && finalWinner.countedVotes > 0))) {
                state.winnerCalled      = true;
                state.calledWinnerPk    = finalWinner.pk;
            }
        }

        return state;
    }

    function getTakafujiCandidateName(ct, pk) {
        const cand = ((ct && ct.candidate_json) || []).find(function (c) {return c && Number(c.pk) === Number(pk)});
        if (!cand || !cand.fields) return "your opponent";

        return ((cand.fields.first_name || "") + " " + (cand.fields.last_name || "")).trim() || cand.fields.last_name || "your opponent";
    }

    function buildTakafujiOutcomeMessage(ct, isPrimary, callState) {
        const playerPk = Number(ct && ct.candidate_id) || 1001;

        if (isPrimary && callState && callState.primaryOutcome) {
            const out = callState.primaryOutcome;

            if (out.type === "pass") {
                return "Asougi projects that you have cleared the 10% threshold and advanced to the Runoff! The cramped CRC room erupts in cheers—you've just become the first Independent to survive the Takafuji Primary since 2003.";
            }

            if (out.type === "win_majority") {
                return "Asougi has called an outright Primary majority in your favor—over half the student body has backed your ticket on the first ballot! No Runoff will even be needed, and the CRC room is in total disbelief.";
            }

            if (out.type === "lose_majority") {
                const winName = getTakafujiCandidateName(ct, out.winnerPk);
                return "Asougi projects that " + winName + " has won an outright majority in the Primary, ending the race on the first ballot. Inside the CRC room, your team watches in stunned silence as the Runoff is called off.";
            }

            if (out.type === "broken") {
                return "Asougi's decision desk is scrambling in disbelief—with a major ticket projected to miss the 10% cutoff, the Primary math has completely broken down. Nobody in the CRC room quite knows what happens next.";
            }

            return "Asougi projects that your campaign will fall short of the 10% Primary threshold. A heavy quiet settles over the CRC room as the broadcast shifts its focus to the Runoff contenders.";
        }

        const calledPk  = callState && callState.calledWinnerPk;
        const winName   = calledPk ? getTakafujiCandidateName(ct, calledPk) : "your opponent";
        const playerWon = Boolean(calledPk && Number(calledPk) === playerPk);

        if (playerPk === 1001) {
            return playerWon
                ? "Asougi has called the race—you are the next Student Council President of Takafuji Academy! Cheers erupt across the CRC room as your underdog campaign officially topples the Big Three."
                : "Asougi has called the election for " + winName + ". A quiet hush settles over the CRC room as the remaining precincts slip out of reach. You gave Takafuji's entrenched machines a real fight, even if the Presidency wasn't in the cards tonight.";
        }

        if (playerPk === 1002) {
            return playerWon
                ? "Asougi has called the election—you are the next Student Council President of Takafuji Academy. Inside Treasury HQ, your aides exhale in quiet relief as the returns confirm what your ledgers projected all along."
                : "Asougi has called the election for " + winName + ". A stunned silence falls over Treasury HQ as your staff sets down their clipboards. Despite every projection and endorsement, the student body has chosen a different direction.";
        }

        return playerWon
            ? "Asougi has called the race—you are the next Student Council President of Takafuji Academy! The campus broadcast flashes your name across the banner as your supporters erupt in celebration."
            : "Asougi has called the election for " + winName + ". Your campaign HQ falls quiet as the remaining precincts slip out of reach.";
    }

    function syncElectionNightBroadcast() {
        const finalBtn  = document.getElementById("final_result_button");
        const mainArea  = document.getElementById("main_content_area");
        const mapCont   = document.getElementById("map_container");

        if (!finalBtn || !mainArea || !mapCont) return;

        mainArea.classList.add("takafuji-election-night");
        closeTweetWindow();

        const ct = typeof campaignTrail_temp !== "undefined" ? campaignTrail_temp : null;
        if (!ct) return;

        const isPrimary = isPrimaryElectionNight();

        if (isPrimary) {
            const enP = document.querySelector("#election_night_content p");

            if (enP && /One of many election nights/i.test(enP.textContent || "")) {
                enP.textContent = "Primary polls have closed across Takafuji Academy. Returns are now coming in—candidates must get 10% of the campus-wide popular vote to advance to the Runoff.";
            }
        }

        let panel = document.getElementById("takafuji_tv_broadcast");

        if (!panel) {
            panel       = document.createElement("div");
            panel.id    = "takafuji_tv_broadcast";

            panel.innerHTML =
                '<div class="tk-tv-head">' +
                    '<div class="tk-tv-brand" id="tk_tv_brand">' +
                        '<span class="tk-tv-live"><span class="tk-tv-live-dot"></span>LIVE</span>' +
                        '<span class="tk-tv-title">Takafuji Decides 2010</span>' +
                    '</div>' +
                    '<div class="tk-tv-meta" id="tk_tv_meta">' +
                        '<span id="tk_tv_reporting_txt">0%</span>' +
                        '<div class="tk-tv-prog-wrap"><div class="tk-tv-prog-fill" id="tk_tv_prog_fill"></div></div>' +
                        '<span id="tk_tv_counted_txt" class="tk-tv-counted-mobile">0 counted</span>' +
                    '</div>' +
                '</div>' +
                '<div class="tk-tv-rows" id="tk_tv_rows"></div>' +
                '<div class="tk-tv-ticker" id="tk_tv_ticker">' +
                    '<div class="tk-tv-ticker-track" id="tk_tv_ticker_track">' +
                        '<span id="tk_tv_ticker_msg">Polls close across Takafuji Academy at 6PM JST</span>' +
                        '<span id="tk_tv_ticker_msg_dup" class="tk-tv-ticker-dup" aria-hidden="true">Polls close across Takafuji Academy at 6PM JST</span>' +
                        '<span id="tk_tv_ticker_cnt">0 counted</span>' +
                    '</div>' +
                '</div>';

            mainArea.insertBefore(panel, mapCont);
        }

        const titleEl = panel.querySelector(".tk-tv-title");

        if (titleEl) {
            const wantTitle = isPrimary ? "Takafuji Primary 2010" : "Takafuji Decides 2010";
            if (titleEl.textContent !== wantTitle) titleEl.textContent = wantTitle;
        }

        const brandEl = document.getElementById("tk_tv_brand");

        if (brandEl && finalBtn.parentElement !== brandEl) {
            if (/^(Go to Final Results|Go back to questions)$/i.test((finalBtn.textContent || "").trim())) finalBtn.textContent = "Skip";
            brandEl.appendChild(finalBtn);
        }

        const cands = (ct.candidate_json || []).filter(function (c) {return c && c.fields && !c.fields.running_mate});

        const candMap = new Map();
        cands.forEach(function (c) {candMap.set(Number(c.pk), c.fields)});

        const overall   = Array.isArray(ct.final_overall_results) ? ct.final_overall_results : [];
        const totalV    = overall.reduce(function (acc, r) {return acc + (Number(r.popular_votes) || 0)}, 0);
        const ovP       = document.querySelector("#overall_result > p");
        const pctMatch  = ovP           ? (ovP.textContent || "").match(/(\d+)\s*%/)        : null;
        const rawPct    = pctMatch      ? parseInt(pctMatch[1], 10)                         : 0;
        let reportPct   = totalV > 0    ? Math.min(100, Math.round((totalV / 6000) * 100))  : Math.min(100, rawPct * 2);

        if (rawPct >= 100 || totalV >= 5990)                                    reportPct               = 100;
        if (isPrimary && reportPct >= 100 && finalBtn.textContent !== "Next")   finalBtn.textContent    = "Next";

        const repTxt    = document.getElementById("tk_tv_reporting_txt");
        const progFill  = document.getElementById("tk_tv_prog_fill");
        const cntTxt    = document.getElementById("tk_tv_counted_txt");
        const repLabel  = reportPct + "%";
        const cntLabel  = totalV.toLocaleString() + " counted";

        if (repTxt      && repTxt.textContent   !== repLabel) repTxt.textContent    = repLabel;
        if (progFill    && progFill.style.width !== repLabel) progFill.style.width  = repLabel;
        if (cntTxt      && cntTxt.textContent   !== cntLabel) cntTxt.textContent    = cntLabel;

        const rowsWrap  = document.getElementById("tk_tv_rows");
        if (!rowsWrap) return;

        const rowsData = overall.map(function (r) {
            const pk    = Number(r.candidate);
            const f     = candMap.get(pk) || {};
            const name  = ((f.first_name || "") + " " + (f.last_name || "")).trim() || ("Candidate " + pk);
            const votes = Math.round(Number(r.popular_votes) || 0);
            const share = totalV > 0 ? (votes / totalV) * 100 : 0;

            return {
                pk      : pk,
                name    : name,
                party   : f.party       || "",
                color   : f.color_hex   || "#5f9696",
                img     : f.image_url   || "",
                votes   : votes,
                share   : share,
            };
        }).filter(function (d) {
            const isNuked = typeof takafujiState !== "undefined" && takafujiState && takafujiState.nuked && takafujiState.nuked[d.pk];
            return !isNuked && (d.votes > 0 || d.pk === 1001 || d.pk === 1002 || d.pk === 1003 || (isPrimary && (d.pk === 1004 || d.pk === 1005)));
        });

        rowsData.sort(function (a, b) {return b.votes - a.votes || a.pk - b.pk});

        const leader            = rowsData[0] || null;
        const runnerUp          = rowsData[1] || null;
        const maxVotes          = (leader && leader.votes > 0) ? leader.votes : 0;
        const callState         = computeTakafujiCallState(ct, isPrimary, reportPct);
        const winnerCalled      = callState.winnerCalled;
        const calledWinnerRow   = callState.calledWinnerPk ? (rowsData.find(function (d) {return d.pk === callState.calledWinnerPk}) || leader) : null;
        const prevTopByPk       = {};
        const prevRankByPk      = {};

        rowsWrap.querySelectorAll(".tk-tv-row").forEach(function (el) {
            const pk = el.getAttribute("data-cand-pk");
            if (!pk) return;

            prevTopByPk[pk] = el.getBoundingClientRect().top;
            if (el.dataset.tkRank !== undefined) prevRankByPk[pk] = parseInt(el.dataset.tkRank, 10);
        });

        const movedRows = [];

        rowsData.forEach(function (d, idx) {
            let row = rowsWrap.querySelector('.tk-tv-row[data-cand-pk="' + d.pk + '"]');

            if (!row) {
                row             = document.createElement("div");
                row.className   = "tk-tv-row";

                row.setAttribute("data-cand-pk", String(d.pk));
                const initials = d.name.split(/\s+/).map(function (w) {return w[0] || ""}).join("").slice(0, 2).toUpperCase();

                const avatarHtml = d.img
                    ? '<div class="tk-tv-avatar" style="border-color:' + d.color + '"><img src="' + d.img   + '" alt=""><span class="tk-tv-delta"></span></div>'
                    : '<div class="tk-tv-avatar" style="border-color:' + d.color + ';background:' + d.color + '">' + initials + '<span class="tk-tv-delta"></span></div>';

                row.innerHTML =
                    avatarHtml +
                    '<div class="tk-tv-name-col">' +
                        '<div class="tk-tv-name-line">' +
                            '<span class="tk-tv-name"></span>' +
                            '<span class="tk-tv-stamp">' + (isPrimary ? 'Pass' : 'Win') + '</span>' +
                        '</div>' +
                        '<span class="tk-tv-party"></span>' +
                    '</div>' +
                    '<div class="tk-tv-track"><div class="tk-tv-bar"></div></div>' +
                    '<div class="tk-tv-stats">' +
                        '<span class="tk-tv-pct">0.00%</span>' +
                        '<span class="tk-tv-votes">0</span>' +
                    '</div>';

                row.querySelector(".tk-tv-name")    .textContent        = d.name;
                row.querySelector(".tk-tv-party")   .textContent        = d.party;
                row.querySelector(".tk-tv-bar")     .style.background   = d.color;

                rowsWrap.appendChild(row);
            }

            const pkKey         = String(d.pk);
            const prevRank      = prevRankByPk[pkKey];
            row.style.order     = String(idx);
            row.dataset.tkRank  = String(idx);

            row.classList.toggle("is-leader", idx === 0 && d.votes > 0);
            if (totalV > 0 && typeof prevRank === "number" && !isNaN(prevRank) && prevRank !== idx) movedRows.push({row: row, pkKey: pkKey, delta: prevRank - idx, rank: idx + 1});

            const barEl     = row.querySelector(".tk-tv-bar");
            const pctEl     = row.querySelector(".tk-tv-pct");
            const votesEl   = row.querySelector(".tk-tv-votes");
            const stampEl   = row.querySelector(".tk-tv-stamp");
            const barPct    = maxVotes > 0 ? (d.votes / maxVotes) * 100 : 0;
            const barW      = Math.min(100, barPct).toFixed (2) + "%";
            const pctStr    = d.share.toFixed               (2) + "%";
            const votesStr  = d.votes.toLocaleString        ()  + " votes";

            if (barEl   && barEl    .style.width !== barW)      barEl   .style.width = barW;
            if (pctEl   && pctEl    .textContent !== pctStr)    pctEl   .textContent = pctStr;
            if (votesEl && votesEl  .textContent !== votesStr)  votesEl .textContent = votesStr;

            if (stampEl) {
                if (isPrimary) {
                    const primaryWin    = Boolean(callState.primaryWinPk && d.pk === callState.primaryWinPk);
                    const primaryPass   = !callState.anyoneFinalMajority && Boolean(callState.passedPks[d.pk]) && !primaryWin;

                    if (primaryWin) {
                        if (stampEl.textContent !== "Win") stampEl.textContent = "Win";
                        stampEl.classList.add("is-called");
                    } else if (primaryPass) {
                        if (stampEl.textContent !== "Pass") stampEl.textContent = "Pass";
                        stampEl.classList.add("is-called");
                    } else stampEl.classList.remove("is-called");
                } else {
                    if (stampEl.textContent !== "Win") stampEl.textContent = "Win";
                    stampEl.classList.toggle("is-called", Boolean(winnerCalled && callState.calledWinnerPk === d.pk));
                }
            }
        });

        if (movedRows.length) {
            movedRows.forEach(function (item) {
                const row       = item.row;
                const prevTop   = prevTopByPk[item.pkKey];
                const newTop    = row.getBoundingClientRect().top;
                const dy        = typeof prevTop === "number" ? (prevTop - newTop) : 0;

                if (Math.abs(dy) >= 1) {
                    row.style.transition    = "none";
                    row.style.transform     = "translateY(" + dy.toFixed(1) + "px)";

                    void row.offsetHeight;

                    row.style.transition    = "transform 0.48s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.25s ease";
                    row.style.transform     = "translateY(0)";
                }

                const deltaEl = row.querySelector(".tk-tv-delta");

                row.classList.remove("is-move-up", "is-move-down");
                void row.offsetWidth;
                row.classList.add(item.delta > 0 ? "is-move-up" : "is-move-down");

                if (deltaEl) {
                    deltaEl.classList.remove("is-up", "is-down");
                    deltaEl.textContent = String(item.rank);
                    deltaEl.classList.add(item.delta > 0 ? "is-up" : "is-down");
                }

                if (row._tkDeltaTimer) clearTimeout(row._tkDeltaTimer);

                row._tkDeltaTimer = setTimeout(function () {
                    row.classList.remove("is-move-up", "is-move-down");

                    row.style.transition    = "";
                    row.style.transform     = "";

                    if (deltaEl) {
                        deltaEl.classList.remove("is-up", "is-down");
                        deltaEl.textContent = "";
                    }
                }, 2000);
            });
        }

        const tickerEl = document.getElementById("tk_tv_ticker");

        if (tickerEl) {
            const setTicker = function (msgHtml, countText) {
                const msgEl = document.getElementById("tk_tv_ticker_msg");
                const dupEl = document.getElementById("tk_tv_ticker_msg_dup");
                const cntEl = document.getElementById("tk_tv_ticker_cnt");

                if (msgEl && msgEl.innerHTML    !== msgHtml)    msgEl.innerHTML     = msgHtml;
                if (dupEl && dupEl.innerHTML    !== msgHtml)    dupEl.innerHTML     = msgHtml;
                if (cntEl && cntEl.textContent  !== countText)  cntEl.textContent   = countText;
            };

            if (takafujiHoveredAbbr && Array.isArray(ct.final_state_results)) {
                const stObj     = (ct.states_json || []).find(function (s) {return s.fields.abbr === takafujiHoveredAbbr});
                const stRes     = stObj ? ct.final_state_results.find(function (r) {return r.state === stObj.pk}) : null;
                const defHex    = ((ct.global_parameter_json && ct.global_parameter_json[0] && ct.global_parameter_json[0].fields && ct.global_parameter_json[0].fields.default_map_color_hex) || "#C9C9C9").toLowerCase();
                const curStyle  = mapCont._takafujiMapOpts && mapCont._takafujiMapOpts.stateSpecificStyles && mapCont._takafujiMapOpts.stateSpecificStyles[takafujiHoveredAbbr];
                const isCalled  = Boolean(curStyle && curStyle.fill && String(curStyle.fill).toLowerCase() !== defHex);
                const frac      = (stRes && typeof stRes._takafujiRevealFrac === "number") ? stRes._takafujiRevealFrac : (isCalled ? 1 : 0);

                if (stObj && frac <= 0) {
                    setTicker('<strong>' + stObj.fields.name + '</strong>: Returns not yet available', stObj.fields.popular_votes + ' students');
                    return;
                }

                if (stObj && stRes && Array.isArray(stRes.result)) {
                    const stTotal = stRes.result.reduce(function (a, b) {return a + (Number(b.votes) || 0)}, 0);

                    const revRows = stRes.result.map(function (r) {
                        const rawV = Number(r.votes) || 0;
                        return {candidate: r.candidate, votes: frac >= 1 ? rawV : Math.round(rawV * frac)};
                    });

                    const stRevTot  = revRows.reduce(function (a, b) {return a + b.votes}, 0);
                    const pctIn     = frac >= 1 ? 100 : Math.min(99, Math.max(1, Math.round(frac * 100)));

                    const top3 = revRows.filter(function (r) {
                        const isNuked = typeof takafujiState !== "undefined" && takafujiState && takafujiState.nuked && takafujiState.nuked[Number(r.candidate)];
                        return !isNuked && r.votes > 0;
                    }).sort(function (a, b) {return b.votes - a.votes}).slice(0, 3).map(function (r) {
                        const cf = candMap.get(Number(r.candidate)) || {};
                        const ln = cf.last_name || ("#" + r.candidate);
                        const sp = stRevTot > 0 ? ((r.votes / stRevTot) * 100).toFixed(2) : "0.00";

                        return ln + " " + sp + "%";
                    }).join("  ·  ");

                    setTicker('<strong>' + stObj.fields.name + '</strong> (' + pctIn + '% in): ' + top3, stRevTot.toLocaleString() + '/' + stTotal.toLocaleString() + ' counted');
                    return;
                }
            }

            const hoverVerb = (typeof window !== "undefined" && window.innerWidth <= 768) ? "tap" : "hover";

            if (isPrimary) {
                const majorityWinner    = callState.primaryWinPk        ? (rowsData.find(function (d) {return d.pk === callState.primaryWinPk}) || null) : null;
                const passedCands       = callState.anyoneFinalMajority ? [] : rowsData.filter(function (d) {return Boolean(callState.passedPks[d.pk])});

                if (majorityWinner) {
                    setTicker('Asougi projects <strong>' + majorityWinner.name + '</strong> wins an outright Primary majority!', totalV.toLocaleString() + ' counted');
                } else if (reportPct >= 100) {
                    if (passedCands.length) {
                        setTicker('Primary complete. Advancing to the Runoff: <strong>' + passedCands.map(function (c) {return c.name}).join(", ") + '</strong>', totalV.toLocaleString() + ' counted');
                    } else {
                        setTicker('Primary complete. No candidate cleared the 10% threshold', totalV.toLocaleString() + ' counted');
                    }
                } else if (passedCands.length) {
                    setTicker('Projected to advance: <strong>' + passedCands.map(function (c) {return c.name}).join(", ") + '</strong>; ' + hoverVerb + ' any precinct for detailed returns', totalV.toLocaleString() + ' counted');
                } else if (leader && leader.votes > 0) {
                    setTicker('Primary returns coming in: 10% required to advance; ' + hoverVerb + ' any precinct for detailed returns', totalV.toLocaleString() + ' counted');
                } else {
                    setTicker('Primary polls close across Takafuji Academy at 6PM JST; 10% required to advance', '0 counted');
                }
            } else if (winnerCalled && calledWinnerRow) {
                setTicker('Asougi projects <strong>' + calledWinnerRow.name + '</strong> as the next Takafuji Student Council President', totalV.toLocaleString() + ' counted');
            } else if (leader && leader.votes > 0) {
                const margin = runnerUp ? (leader.votes - runnerUp.votes).toLocaleString() : leader.votes.toLocaleString();
                setTicker(leader.name + ' leads by ' + margin + ' votes; ' + hoverVerb + ' any precinct for detailed returns', totalV.toLocaleString() + ' counted');
            } else setTicker('Polls close across Takafuji Academy at 6PM JST', '0 counted');
        }
    }

    (function initTakafujiElectionNight() {
        if (typeof window === "undefined") return;

        function parseHexRgb(hex) {
            const clean = String(hex || "").trim().replace(/^#/, "");

            if (clean.length === 3) return [
                parseInt(clean[0] + clean[0], 16) || 0,
                parseInt(clean[1] + clean[1], 16) || 0,
                parseInt(clean[2] + clean[2], 16) || 0
            ];

            if (clean.length === 6) return [
                parseInt(clean.slice(0, 2), 16) || 0,
                parseInt(clean.slice(2, 4), 16) || 0,
                parseInt(clean.slice(4, 6), 16) || 0
            ];

            return [201, 201, 201];
        }

        function blendHexColors(hexA, hexB, weightB) {
            const w     = Math.max(0, Math.min(1, Number(weightB) || 0));
            const a     = parseHexRgb(hexA);
            const b     = parseHexRgb(hexB);
            const r     = Math.round(a[0] + (b[0] - a[0]) * w);
            const g     = Math.round(a[1] + (b[1] - a[1]) * w);
            const bl    = Math.round(a[2] + (b[2] - a[2]) * w);

            return "#" + [r, g, bl].map(function (v) {return Math.max(0, Math.min(255, v)).toString(16).padStart(2, "0")}).join("");
        }

        function buildStateLookup(ct) {
            const map = new Map();
            ((ct && ct.states_json) || []).forEach(function (s) {if (s) map.set(String(s.pk), s.fields || {})});

            return map;
        }

        function buildCandLookup(ct) {
            const map = new Map();
            ((ct && ct.candidate_json) || []).forEach(function (c) {if (c) map.set(String(c.pk), c.fields || {})});

            return map;
        }

        function ensurePrecinctDropSchedule(stRes, stateMap, forceReset) {
            if (!stRes)                                                                             return;
            if (!forceReset && Array.isArray(stRes._takafujiSteps) && stRes._takafujiSteps.length)  return;

            const stFields  = stateMap.get(String(stRes.state))     || {};
            const pollClose = Number(stFields.poll_closing_time)    || 0;
            const steps     = [];
            let cum         = 0;

            while (cum < 1) {
                const inc   = 0.05 + Math.random() * 0.05;
                cum         = Math.min(1, cum + inc);

                if (1 - cum < 1e-4) cum = 1;
                steps.push(cum);
            }

            stRes._takafujiPollClose    = pollClose;
            stRes._takafujiSteps        = steps;
            stRes._takafujiRevealFrac   = 0;
            stRes.result_time           = pollClose + Math.max(0, steps.length - 1) * 10;
        }

        function getPrecinctRevealFraction(stRes, time, stateMap) {
            if (!stRes)         return 0;
            if (time >= 500)    return 1;

            ensurePrecinctDropSchedule(stRes, stateMap, false);

            const pollClose = Number(stRes._takafujiPollClose) || 0;
            if (time < pollClose) return 0;

            const idx   = Math.floor((time - pollClose) / 10);
            const steps = stRes._takafujiSteps || [1];

            return idx >= steps.length ? 1 : steps[idx];
        }

        window.handleFinalResults = function (t) {
            const ct = typeof campaignTrail_temp !== "undefined" ? campaignTrail_temp : null;
            if (!ct || !Array.isArray(ct.final_overall_results) || !Array.isArray(ct.final_state_results)) return 0;

            const stateMap  = buildStateLookup(ct);
            let completed   = 0;

            ct.final_overall_results.forEach(function (f) {
                f.popular_votes     = 0;
                f.electoral_votes   = 0;
            });

            ct.final_state_results.forEach(function (stRes) {
                const frac = getPrecinctRevealFraction(stRes, t, stateMap);
                stRes._takafujiRevealFrac = frac;

                if (frac >= 1) completed++;
                if (frac <= 0) return;

                (stRes.result || []).forEach(function (g) {
                    const rawV  = Number(g.votes)           || 0;
                    const rawEv = Number(g.electoral_votes) || 0;
                    const revV  = frac >= 1 ? rawV  : Math.round(rawV   * frac);
                    const revEv = frac >= 1 ? rawEv : Math.round(rawEv  * frac);

                    ct.final_overall_results.forEach(function (h) {if (h.candidate === g.candidate) {
                        h.popular_votes     += revV;
                        h.electoral_votes   += revEv;
                    }});
                });
            });

            ct.final_overall_results.forEach(function (f) {f.electoral_votes += (ct.extraEVs && ct.extraEVs[f.candidate]) ? ct.extraEVs[f.candidate] : 0});

            ct.final_overall_results.sort(function (a, b) {
                if (b.electoral_votes !== a.electoral_votes) return b.electoral_votes - a.electoral_votes;
                return b.popular_votes - a.popular_votes;
            });

            return completed;
        };

        window.mapResultColor = function (time) {
            const ct            = typeof campaignTrail_temp !== "undefined" ? campaignTrail_temp : null;
            const candMap       = buildCandLookup(ct);
            const stateMap      = buildStateLookup(ct);
            const defHex        = (ct && ct.global_parameter_json && ct.global_parameter_json[0] && ct.global_parameter_json[0].fields && ct.global_parameter_json[0].fields.default_map_color_hex) || "#C9C9C9";
            const opacity       = (ct && ct.stateOpacity != null) ? ct.stateOpacity : 1;
            const stateColor    = {};

            ((ct && ct.final_state_results) || []).forEach(function (f) {
                const frac = getPrecinctRevealFraction(f, time, stateMap);
                f._takafujiRevealFrac = frac;

                const sorted    = (f.result || []).slice().sort(function (a, b) {return (Number(b.votes) || 0) - (Number(a.votes) || 0)});
                const leader    = sorted[0] ? candMap.get(String(sorted[0].candidate)) : null;
                const cHex      = (leader && leader.color_hex) || defHex;
                let fillHex     = defHex;

                if      (frac >= 1) fillHex = cHex;
                else if (frac >  0) fillHex = blendHexColors(defHex, cHex, 0.35 + 0.65 * frac);

                stateColor[f.abbr] = {
                    fill            : fillHex,
                    "fill-opacity"  : opacity
                };
            });

            return {
                stateStyles                 : {fill: "transparent"},
                stateHoverStyles            : {fill: "transparent"},
                stateSpecificStyles         : stateColor,
                stateSpecificHoverStyles    : stateColor,

                click: function (i, a) {
                    const stateResElement = typeof $ !== "undefined" ? $("#state_result") : null;
                    if (!stateResElement || !stateResElement.length || !ct) return;

                    const stateResults = (ct.final_state_results || []).find(function (f) {return String(f.abbr) === String(a.name)});
                    if (!stateResults) return;

                    const frac = getPrecinctRevealFraction(stateResults, time, stateMap);

                    if (frac <= 0) {
                        stateResElement.html("<h3>Precinct Results</h3><p>Returns for this precinct are not yet available</p>");
                        return;
                    }

                    const stateObj = (ct.states_json || []).find(function (f) {return String(f.fields.abbr) === String(a.name)});
                    if (!stateObj) return;

                    const pctIn = frac >= 1 ? 100 : Math.min(99, Math.max(1, Math.round(frac * 100)));

                    const resultHtml = (stateResults.result || [])
                        .slice()    .sort   (function (x, y)    {return (Number(y.votes)    || 0) -         (Number(x.votes) || 0)})
                        .slice(0, 4).filter (function (f)       {return (Number(f.percent)  || 0) > 0 ||    (Number(f.votes) || 0) > 0})
                        .map(function (f) {
                            const candObj = candMap.get(String(f.candidate));
                            if (!candObj) return "";

                            return '<li><span style="color:' + candObj.color_hex + '; background-color:' + candObj.color_hex + '">--</span> ' + candObj.last_name + ': ' + (100 * (Number(f.percent) || 0)).toFixed(1) + '%</li>';
                        }).join("");

                    stateResElement.html("<h3>Precinct</h3>" + "<p>" + stateObj.fields.name + " (" + pctIn + "% reporting)</p>" + "<ul>" + resultHtml + "</ul>");
                }
            };
        };

        window.showOutcomePopup = function (election, results, customMessage) {
            const ct = typeof campaignTrail_temp !== "undefined" ? campaignTrail_temp : null;
            if (!ct || typeof $ === "undefined") return;

            const electionObj   = ((ct.election_json || []).find(function (x) {return String(x.pk) === String(election || ct.election_id)}) || {}).fields || {};
            const isPrimary     = isPrimaryElectionNight();
            let message         = customMessage;

            if (!message) {
                const topPk = (Array.isArray(results) && results[0]) ? Number(results[0].candidate) : null;

                const callState = {
                    winnerCalled    : true,
                    calledWinnerPk  : topPk,
                    primaryOutcome  : null
                };

                message = buildTakafujiOutcomeMessage(ct, isPrimary, callState);
            }

            $("#election_night_overlay, #election_night_window").remove();

            $("#game_window").append(
                '<div class="overlay" id="election_night_overlay"></div>' +
                '<div class="overlay_window" id="election_night_window">' +
                    '<div class="overlay_window_content" id="election_night_content">' +
                        '<h3>Advisor Feedback</h3>' +
                        '<img src="' + (electionObj.advisor_url || "") + '" width="208" height="128"/>' +
                        '<p>' + message + '</p>' +
                    '</div>' +
                    '<div class="overlay_buttons" id="winner_buttons">' +
                        '<button id="ok_button">Next</button>' +
                        '<br>' +
                        '<button id="overlay_result_button">Skip</button>' +
                    '</div>' +
                '</div>'
            );
        };

        window.electionNight = function (type, timestep, states) {
            const ct = typeof campaignTrail_temp !== "undefined" ? campaignTrail_temp : null;
            if (!ct || typeof $ === "undefined") return;

            clearTimeout(window.results_timeout);

            const isGeneral     = (type || "general") === "general";
            const globalParam   = (ct.global_parameter_json && ct.global_parameter_json[0] && ct.global_parameter_json[0].fields) || {};
            const activeStates  = isGeneral ? (ct.states_json || []) : (states || []);
            const stateMap      = buildStateLookup(ct);
            const sortedCands   = typeof window.getSortedCands === "function" ? window.getSortedCands() : [];
            const ignoreEVs     = Number(ct.game_type_id) === 2 || (ct.states_json || []).every(function (s) {return s.fields.electoral_votes <= 0});

            const listHtml = sortedCands.map(function (f) {
                const hasNoVotes = (ct.final_state_results || []).every(function (st) {return (st.result || []).every(function (c) {return c.candidate !== f.candidate || (c.votes === 0 && c.electoral_votes === 0)})});
                return hasNoVotes ? "" : '<li><span style="color:' + f.color + '; background-color:' + f.color + '">--</span> ' + f.last_name + ': ' + (!ignoreEVs ? '0 / ' : '') + '0.0%</li>';
            }).join("");

            const electionObj   = ((ct.election_json || []).find(function (x) {return String(x.pk) === String(ct.election_id)}) || {}).fields || {};
            const winningEV     = Number(electionObj.winning_electoral_vote_number) || 3001;
            const fmtWinEV      = typeof window.formatNumbers === "function" ? window.formatNumbers(winningEV) : winningEV.toLocaleString();
            const evsToWin      = !ignoreEVs ? "</br>" + fmtWinEV + " " + (ct.winDescriptor || "to win") : "";
            const footerText    = isGeneral ? "Go to Final Results" : "Go back to questions";

            const removeElectionNightWindows = function () {$("#election_night_overlay, #election_night_window").remove()};

            $("#game_window").html(
                '<div class="game_header">' + (window.corrr || "") + '</div>' +
                '<div id="main_content_area">' +
                    '<div id="map_container"></div>' +
                    '<div id="menu_container">' +
                        '<div id="overall_result_container">' +
                            '<div id="overall_result">' +
                                '<h3>' + (isGeneral ? 'ELECTORAL VOTES' : 'DELEGATES') + '</h3>' +
                                '<ul>' + listHtml + '</ul>' +
                                '<p>0% complete ' + evsToWin + '</p>' +
                            '</div>' +
                        '</div>' +
                        '<div id="state_result_container">' +
                            '<div id="state_result">' +
                                '<h3>Precinct Results</h3>' +
                                '<p>Click on a precinct to view detailed results once returns for that precinct arrive</p>' +
                            '</div>' +
                        '</div>' +
                    '</div>' +
                '</div>' +
                '<div id="map_footer">' +
                    '<button id="final_result_button">' + footerText + '</button>' +
                '</div>' +
                '<div class="overlay" id="election_night_overlay"></div>' +
                '<div class="overlay_window" id="election_night_window">' +
                    '<div class="overlay_window_content" id="election_night_content">' +
                        '<h3>Advisor Feedback</h3>' +
                        '<img src="' + (electionObj.advisor_url || "") + '" width="208" height="128"/>' +
                        '<p>' + (isGeneral ? (ct.ElectionPopup || "Polls have closed across Takafuji Academy. Precinct returns are coming in now as Asougi's decision desk begins tabulating the vote for Student Council President.") : "Primary polls have closed across Takafuji Academy. Returns are coming in now—you need at least 10% of the campus-wide popular vote to advance to the Runoff.") + '</p>' +
                    '</div>' +
                    '<div class="overlay_buttons" id="election_night_buttons">' +
                        '<button id="ok_button">Next</button><br>' +
                    '</div>' +
                '</div>'
            );

            const defaultStyles = {};

            activeStates.forEach(function (st) {
                if (st && st.fields) {
                    defaultStyles[st.fields.abbr] = {
                        fill            : globalParam.default_map_color_hex || "#C9C9C9",
                        "fill-opacity"  : ct.stateOpacity
                    };
                }
            });

            const finalResListener = function () {
                clearTimeout(window.results_timeout);
                $("#map_footer").html("<i>Processing Results, wait one moment...</i>");

                if (isGeneral) {
                    window.handleFinalResults(500);
                    if (typeof window.m === "function") window.m();
                } else {
                    ct.question_number++;
                    if (typeof window.nextQuestion === "function") window.nextQuestion();
                }
            };

            $("#map_container").usmap({
                stateStyles                 : {fill: "transparent"},
                stateHoverStyles            : {fill: "transparent"},
                stateSpecificStyles         : defaultStyles,
                stateSpecificHoverStyles    : defaultStyles
            });

            $("#final_result_button").click(finalResListener);

            ct.final_overall_results = (ct.final_state_results && ct.final_state_results[0] && ct.final_state_results[0].result || []).map(function (f) {return {
                candidate       : f.candidate,
                electoral_votes : 0,
                popular_votes   : 0
            }});

            const overallRes    = ct.final_overall_results;
            let minPollClose    = Infinity;
            let finalTotalV     = 0;

            (ct.final_state_results || []).forEach(function (f) {
                ensurePrecinctDropSchedule(f, stateMap, true);

                if (f._takafujiPollClose < minPollClose) minPollClose = f._takafujiPollClose;
                (f.result || []).forEach(function (r) {finalTotalV += (Number(r.votes) || 0)});
            });

            const step          = 10;
            const startTime     = isFinite(minPollClose) ? Math.floor(minPollClose / step) * step : 0;
            const tickMs        = 2000;
            let outcomeShown    = false;

            syncElectionNightBroadcast();

            $("#ok_button").click(function () {
                removeElectionNightWindows();

                window.results_timeout = setTimeout(function () {
                    (function loop(time) {
                        const completedStates   = window.handleFinalResults(time);
                        const totalVotes        = overallRes.reduce(function (sum, f) {return sum + (Number(f.popular_votes) || 0)}, 0);
                        const isDone            = time >= 500 || completedStates >= activeStates.length;
                        const candList          = typeof window.generateCandidateList === "function" ? window.generateCandidateList(sortedCands, overallRes, ct.final_state_results, totalVotes, ignoreEVs) : "";
                        const h                 = isDone ? 100 : (finalTotalV > 0 ? Math.min(99, Math.round((totalVotes / finalTotalV) * 100)) : 0);
                        const p                 = window.mapResultColor(time);

                        if (typeof window.updateUsMapStyles === "function") window.updateUsMapStyles(p);
                        else                                                $("#map_container").usmap(p);

                        $("#overall_result > ul")   .html(candList);
                        $("#overall_result > p")    .html(h + "% complete " + evsToWin);

                        syncElectionNightBroadcast();

                        const callState         = computeTakafujiCallState(ct, !isGeneral, h);
                        const shouldShowOutcome = !outcomeShown && (isGeneral ? callState.winnerCalled : Boolean(callState.primaryOutcome));

                        if (shouldShowOutcome && typeof window.showOutcomePopup === "function") {
                            outcomeShown    = true;
                            const msg       = buildTakafujiOutcomeMessage(ct, !isGeneral, callState);

                            window.showOutcomePopup(ct.election_id, overallRes, msg);

                            $("#ok_button").click(function () {
                                removeElectionNightWindows();
                                if (!isDone) window.results_timeout = setTimeout(function () {loop(time + step)}, tickMs);
                            });

                            $("#overlay_result_button").click(function () {
                                removeElectionNightWindows();

                                if (!isGeneral && typeof window.takafujiFinalizePrimary === "function") window.takafujiFinalizePrimary();
                                finalResListener();
                            });
                        } else if (!isDone) window.results_timeout = setTimeout(function () {loop(time + step)}, tickMs);
                    })(startTime);
                }, tickMs);
            });
        };
    })();

    (function initTakafujiVisitTiming() {
        if (typeof window === "undefined") return;

        window.nextQuestion = function () {
            const ct = typeof campaignTrail_temp !== "undefined" ? campaignTrail_temp : null;
            if (!ct || typeof $ === "undefined") return false;

            if (Number(ct.game_type_id) === 3 && typeof window.A === "function" && typeof window.shining_cal === "function") window.shining_cal(window.A(2));

            const t         = typeof window.A === "function" ? window.A(2) : null;
            const prevQid   = (typeof takafujiState !== "undefined" && takafujiState) ? takafujiState.currentQid : null;

            if (ct.cyoa && typeof cyoAdventure === "function") {
                if (ct.collect_results && typeof window.A === "function" && typeof window.getLatestRes === "function") {
                    const a = window.A(2);
                    ct.current_results = [window.getLatestRes(a)[0], a];
                }

                cyoAdventure(ct.questions_json[ct.question_number]);
            }

            let primaryTriggered = false;

            if (ct.primary && Array.isArray(ct.primary_code) && typeof window.primaryFunction === "function") {
                window.primary_breaks   = ct.primary_code.map(function (f) {return f.breakQ});
                primaryTriggered        = window.primaryFunction(window.primary_breaks.includes(ct.question_number), window.primary_breaks);

                if (primaryTriggered) {
                    ct.corQuestion = true;
                    return false;
                }
            }

            const qCount = Number((ct.global_parameter_json && ct.global_parameter_json[0] && ct.global_parameter_json[0].fields && ct.global_parameter_json[0].fields.question_count) || 0);

            if (ct.corQuestion) ct.corQuestion = false;
            else                ct.question_number++;

            if (Array.isArray(ct.player_answers) && ct.player_answers.length < ct.question_number) while (ct.player_answers.length !== ct.question_number) ct.player_answers.push(null);

            if (ct.question_number === qCount) {
                if (typeof window.A             === "function") ct.final_state_results = window.A(1);
                if (typeof window.electionNight === "function") window.electionNight();

                if (ct.primary) {
                    if (typeof window.handleFinalResults    === "function") window.handleFinalResults(500);
                    if (typeof window.m                     === "function") window.m();
                }
            } else {
                const electionObj   = ((ct.election_json || []).find(function (x) {return String(x.pk) === String(ct.election_id)}) || {}).fields || {};
                const nextQid       = (typeof takafujiState !== "undefined" && takafujiState) ? takafujiState.currentQid : null;

                const shouldVisit = Boolean(electionObj.has_visits) && (
                    typeof window.takafujiShouldVisitBefore === "function"
                        ? window.takafujiShouldVisitBefore(nextQid, prevQid)
                        : (ct.question_number % 2 === 0)
                );

                if (shouldVisit && typeof window.rFunc === "function") {
                    $("#game_window").html(
                        '<div class="game_header">' + (window.corrr || "") + '</div>' +
                        '<div id="main_content_area">' +
                            '<div id="map_container"></div>' +
                            '<div id="menu_container">' +
                                '<div id="overall_result_container">' +
                                    '<div id="overall_result">' +
                                        '<h3>ESTIMATED SUPPORT</h3>' +
                                        '<p>Click on a precinct to view more info.</p>' +
                                    '</div>' +
                                '</div>' +
                                '<div id="state_result_container">' +
                                    '<div id="state_info">' +
                                        '<h3>PRECINCT SUMMARY</h3>' +
                                        '<p>Click/hover on a precinct to view more info.</p>' +
                                        '<p>Precise results will be available on election night.</p>' +
                                    '</div>' +
                                '</div>' +
                            '</div>' +
                        '</div>' +
                        '<p class="visit_text">' +
                            '<font size="2">Use this map to click on the next precinct you wish to visit. Choose wisely and focus your efforts where they will have the most impact.</font>' +
                        '</p>'
                    );

                    const visitMap = window.rFunc(t, 1);
                    $("#map_container").usmap(visitMap);
                } else {
                    if (ct.question_number < qCount - 1 && typeof window.mapCache === "function")   setTimeout(function () {window.mapCache(false)}, 0);
                    if (typeof window.questionHTML === "function")                                  window.questionHTML(t);
                }
            }

            const imp = $("#importfile")[0];
            if (imp && imp.value !== "" && typeof window.importgame === "function") window.importgame(ct.dagakotowaru);

            return true;
        };
    })();

    (function initTakafujiConsoleCheats() {
        if (typeof document === "undefined" || typeof window === "undefined") return;

        const VALID_CMDS    = ["global", "precinct", "optrng", "answerhints", "sortanswers", "reset"];
        const DISABLED_CMDS = new Set(["ignore", "unignore", "autovisit", "answerscript"]);

        const INIT_LOGS = [
            "global Oojima Yuuki; 0.05 # Boosts Yuuki globally by 0.05",
            "precinct Satsuki; TR; 0.02 # Boosts Satsuki in the Treasury HQ by 0.02",
            "optrng on # Toggles optimal RNG rolls",
            "answerhints on # Toggles color-coded answer hints",
            "sortanswers on # Sorts answers from best to worst",
            "reset # Resets all cheats"
        ];

        function appendTerminalLine(bodyEl, msg, color) {
            if (!bodyEl) return;

            const line              = document.createElement("div");
            line.textContent        = String(msg);
            line.style.color        = color || "#fff";
            line.style.whiteSpace   = "pre-wrap";

            bodyEl.appendChild(line);
            bodyEl.scrollTop = bodyEl.scrollHeight;
        }

        function getTakafujiAutocomplete(currentInput) {
            if (!currentInput) return null;

            const ct        = typeof campaignTrail_temp !== "undefined" ? campaignTrail_temp : null;
            const tokens    = currentInput.split(" ");
            const firstWord = tokens[0].toLowerCase();

            if (tokens.length === 1) {
                const match = VALID_CMDS.find(function (c) {return c.startsWith(firstWord) && c !== firstWord});
                if (match) return {full: match + " ", ghost: match.slice(firstWord.length) + " "};

                return null;
            }

            const rest      = currentInput.substring(tokens[0].length).replace(/^\s+/, "");
            const restLower = rest.toLowerCase();

            if (firstWord === "optrng" || firstWord === "answerhints" || firstWord === "sortanswers") {
                const m = ["on", "off"].find(function (o) {return o.startsWith(restLower) && o !== restLower});
                if (m) return {full: tokens[0] + " " + m, ghost: m.slice(restLower.length)};
            }

            const candNames = ct && Array.isArray(ct.candidate_json)
                ? ct.candidate_json.filter(function (c) {return c && c.fields && c.fields.election === ct.election_id && !c.fields.running_mate})
                    .map(function (c) {return ((c.fields.first_name || "") + " " + (c.fields.last_name || "")).trim()})
                    .filter(Boolean)
                : [];

            const precinctOpts = ct && Array.isArray(ct.states_json)
                ? ct.states_json.map(function (s) {return String((s && s.fields && s.fields.abbr) || "")}).filter(Boolean)
                    .concat(ct.states_json.map(function (s) {return String((s && s.fields && s.fields.name) || "")}).filter(Boolean))
                : [];

            if (firstWord === "global") {
                const subParts = rest.split(";");

                if (subParts.length === 1 && !rest.includes(";")) {
                    const m = candNames.find(function (n) {return n.toLowerCase().startsWith(restLower) && n.toLowerCase() !== restLower});
                    if (m) return {full: tokens[0] + " " + m + "; ", ghost: m.slice(restLower.length) + "; "};
                }
            }

            if (firstWord === "precinct") {
                const subParts = rest.split(";");

                if (subParts.length === 1) {
                    const opts  = candNames.concat(precinctOpts);
                    const m     = opts.find(function (o) {return o.toLowerCase().startsWith(restLower) && o.toLowerCase() !== restLower});

                    if (m) return {full: tokens[0] + " " + m + "; ", ghost: m.slice(restLower.length) + "; "};
                } else if (subParts.length === 2) {
                    const pPart = subParts[1].replace(/^\s+/, "").toLowerCase();
                    const m     = precinctOpts.find(function (o) {return o.toLowerCase().startsWith(pPart) && o.toLowerCase() !== pPart});

                    if (m) return {full: tokens[0] + " " + subParts[0].trim() + "; " + m + "; ", ghost: m.slice(pPart.length) + "; "};
                }
            }

            return null;
        }

        function rewriteTerminalLine(node) {
            if (!node || node.nodeType !== 1) return;

            const txt   = node.textContent || "";
            let next  = txt;

            if (/^(?:>|▶)\s*state\b/i.test(next))                       next = next.replace(/^(>|▶)\s*state\b/i, "$1 precinct");
            if (/Added state modifier of/i.test(next))                  next = next.replace(/Added state modifier of/i, "Added precinct modifier of");
            if (/unresolved candidate\/state\/modifier/i.test(next))    next = next.replace(/unresolved candidate\/state\/modifier\. Example: state MI; 0\.02/i, "unresolved candidate/precinct/modifier. Example: precinct TR; 0.02");

            if (next !== txt) node.textContent = next;
        }

        function patchTerminal(container) {
            if (!container || container.dataset.takafujiConsolePatched) return;
            container.dataset.takafujiConsolePatched = "1";

            const bodyEl    = container.querySelector(".terminal-body");
            const inputEl   = container.querySelector(".terminal-input");
            const ghostEl   = container.querySelector(".terminal-ghost-hint");
            const submitBtn = container.querySelector(".submit-button");

            if (bodyEl) {
                bodyEl.dataset.takafujiTextPatched  = "1";
                bodyEl.innerHTML                    = "";

                INIT_LOGS.forEach(function (text) {appendTerminalLine(bodyEl, text, "#aaa")});

                const bodyObs = new MutationObserver(function (muts) {muts.forEach(function (m) {m.addedNodes.forEach(function (n) {rewriteTerminalLine(n)})})});
                bodyObs.observe(bodyEl, {childList: true});
            }

            if (!inputEl) return;

            let tkSuggestion    = null;
            const tkHistory     = [];
            let tkHistoryIdx    = -1;

            function syncGhost(val) {
                tkSuggestion = getTakafujiAutocomplete(val);
                if (ghostEl) ghostEl.textContent = tkSuggestion ? (val + tkSuggestion.ghost) : "";
            }

            function interceptSubmission(ev) {
                const raw = (inputEl.value || "").trim();
                if (!raw) return;

                const parts     = raw.split(/\s+/);
                const cmdName   = parts[0].toLowerCase();

                if (DISABLED_CMDS.has(cmdName)) {
                    ev.preventDefault           ();
                    ev.stopImmediatePropagation ();

                    appendTerminalLine(bodyEl, "> " + raw, "#fff");
                    appendTerminalLine(bodyEl, "Command '" + cmdName + "' is disabled in Takafuji Campaign Trail.", "#f77");

                    tkHistory.unshift(raw);

                    tkHistoryIdx    = -1;
                    inputEl.value   = "";

                    syncGhost("");
                    return;
                }

                if (cmdName === "state") {
                    ev.preventDefault           ();
                    ev.stopImmediatePropagation ();

                    appendTerminalLine(bodyEl, "> " + raw, "#fff");
                    appendTerminalLine(bodyEl, "Command 'state' not recognized. Use 'precinct' instead.", "#f77");

                    tkHistory.unshift(raw);

                    tkHistoryIdx    = -1;
                    inputEl.value   = "";

                    syncGhost("");
                    return;
                }

                tkHistory.unshift(raw);
                tkHistoryIdx = -1;

                if (cmdName === "precinct") inputEl.value = "state" + raw.slice(parts[0].length);
                setTimeout(function () {syncGhost("")}, 0);
            }

            inputEl.addEventListener("input", function () {setTimeout(function () {syncGhost(inputEl.value)}, 0)});

            inputEl.addEventListener("keydown", function (ev) {
                if (ev.key === "Enter" || ev.which === 13) interceptSubmission(ev);
                else if (ev.key === "Tab" || ev.which === 9 || ((ev.key === "ArrowRight" || ev.which === 39) && inputEl.selectionStart === inputEl.value.length)) {
                    ev.preventDefault           ();
                    ev.stopImmediatePropagation ();

                    if (tkSuggestion) {
                        inputEl.value = tkSuggestion.full;
                        syncGhost(tkSuggestion.full);
                    }
                } else if (ev.key === "ArrowUp" || ev.which === 38) {
                    ev.preventDefault           ();
                    ev.stopImmediatePropagation ();

                    if (tkHistory.length) {
                        tkHistoryIdx = Math.min(tkHistoryIdx + 1, tkHistory.length - 1);

                        inputEl.value = tkHistory[tkHistoryIdx];
                        syncGhost(inputEl.value);
                    }
                } else if (ev.key === "ArrowDown" || ev.which === 40) {
                    ev.preventDefault           ();
                    ev.stopImmediatePropagation ();

                    tkHistoryIdx = Math.max(tkHistoryIdx - 1, -1);

                    inputEl.value = tkHistoryIdx >= 0 ? tkHistory[tkHistoryIdx] : "";
                    syncGhost(inputEl.value);
                }
            }, true);

            if (submitBtn) submitBtn.addEventListener("click", function (ev) {interceptSubmission(ev)}, true);
        }

        const existing = document.querySelector(".terminal-container");
        if (existing) patchTerminal(existing);

        if (document.body) {
            const obs = new MutationObserver(function () {
                const term = document.querySelector(".terminal-container:not([data-takafuji-console-patched])");
                if (term) patchTerminal(term);
            });

            obs.observe(document.body, {childList: true});
        }
    })();

    let syncMusicPlayerMode = function () {};

    (function initTakafujiMusicPlayer() {
        if (typeof document === "undefined" || typeof window === "undefined")                                                       return;
        if (typeof TAKAFUJI_MUSIC_TRACKS === "undefined" || !Array.isArray(TAKAFUJI_MUSIC_TRACKS) || !TAKAFUJI_MUSIC_TRACKS.length) return;
        if (typeof window._takafujiMusicCleanup === "function")                                                                     try {window._takafujiMusicCleanup()} catch (e) {}

        const STORAGE_KEY       = "takafuji_music_state_v2";
        const ELECTION_BG_URL   = (typeof TAKAFUJI_ELECTION_MUSIC_URL   !== "undefined" && TAKAFUJI_ELECTION_MUSIC_URL) ? TAKAFUJI_ELECTION_MUSIC_URL   : "https://file.garden/agPr6wzKlhVH5W33/TCT/Music/21.mp3";
        const ENDING_BG_URL     = (typeof TAKAFUJI_ENDING_MUSIC_URL     !== "undefined" && TAKAFUJI_ENDING_MUSIC_URL)   ? TAKAFUJI_ENDING_MUSIC_URL     : "https://file.garden/agPr6wzKlhVH5W33/TCT/Music/22.mp3";

        const SVG = {
            play        : '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.14v14l11-7-11-7z"/></svg>',
            pause       : '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>',
            prev        : '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 6h2v12H6zm3.5 6 8.5 6V6l-8.5 6z"/></svg>',
            next        : '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16 6h2v12h-2zM6 18l8.5-6L6 6v12z"/></svg>',
            shuffle     : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg>',
            repeat      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>',
            repeatOne   : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/><path d="M12.3 9.2v5.6M10.8 10.4L12.3 9.2" stroke-width="1.8"/></svg>',
            heart       : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
            volHigh     : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
            volMute     : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>'
        };

        function loadSaved() {
            try {
                const raw = localStorage.getItem(STORAGE_KEY);
                return raw ? JSON.parse(raw) : {};
            } catch (e) {return {}}
        }

        function saveState(patch) {
            try {
                const next = Object.assign(loadSaved(), patch);
                localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
            } catch (e) {}
        }

        function shuffleCopy(arr) {
            const out = arr.slice();

            for (let i = out.length - 1; i > 0; i--) {
                const j     = Math.floor(Math.random() * (i + 1));
                const tmp   = out[i];
                out[i]      = out[j];
                out[j]      = tmp;
            }

            return out;
        }

        function fmtTime(sec) {
            if (!isFinite(sec) || sec < 0) return "--:--";

            const total = Math.floor(sec);
            const m     = Math.floor(total / 60);
            const s     = total % 60;

            return m + ":" + (s < 10 ? "0" + s : s);
        }

        const saved         = loadSaved();
        const playlistDefs  = (typeof TAKAFUJI_MUSIC_PLAYLISTS !== "undefined" && Array.isArray(TAKAFUJI_MUSIC_PLAYLISTS) && TAKAFUJI_MUSIC_PLAYLISTS.length)
            ? TAKAFUJI_MUSIC_PLAYLISTS
            : [{id: "all", name: "All"}];

        const playlists = playlistDefs.map(function (pl) {
            const tracks = pl.id === "all"
                ? TAKAFUJI_MUSIC_TRACKS.slice()
                : TAKAFUJI_MUSIC_TRACKS.filter(function (t) {return t.playlist === pl.id});

            return {id: pl.id, name: pl.name, tracks: tracks};
        }).filter(function (pl) {return pl.tracks.length > 0});

        if (!playlists.length) playlists.push({id: "all", name: "All", tracks: TAKAFUJI_MUSIC_TRACKS.slice()});

        function findPlaylist(id) {return playlists.find(function (pl) {return pl.id === id}) || playlists[0]}

        const DEFAULT_TRACK_ID  = "48";
        let activePlaylist      = playlists.find(function (pl) {return pl.tracks.some(function (t) {return t.id === DEFAULT_TRACK_ID})}) || playlists[0];
        let baseTracks          = activePlaylist.tracks.slice();
        let isShuffle           = Boolean(saved.shuffle);
        let repeatMode          = ["all", "one", "none"].includes(saved.repeatMode) ? saved.repeatMode : "all";
        let volume              = (typeof saved.volume === "number" && saved.volume >= 0 && saved.volume <= 1) ? saved.volume : 0.1;
        let isMuted             = Boolean(saved.muted);
        let lastNonZeroVol      = volume > 0 ? volume : 0.1;
        let likedIds            = new Set(Array.isArray(saved.favorites) ? saved.favorites : []);
        let order               = isShuffle ? shuffleCopy(baseTracks) : baseTracks.slice();
        let currentIndex        = 0;
        const startIdx          = order.findIndex(function (t) {return t.id === DEFAULT_TRACK_ID});

        if (startIdx >= 0) {
            if (isShuffle && startIdx > 0) {
                const tmp       = order[0];
                order[0]        = order[startIdx];
                order[startIdx] = tmp;
                currentIndex    = 0;
            } else currentIndex = startIdx;
        }

        const mainAudio     = new Audio();
        mainAudio.preload   = "metadata";
        const bgAudio       = new Audio();
        bgAudio.preload     = "none";
        bgAudio.loop        = true;
        let isSeeking       = false;
        let rafId           = 0;
        let barWidth        = 0;
        let currentMode     = "normal";
        let resumeAfterBg   = false;
        let pendingBgRetry  = false;

        const oldEl = document.getElementById("takafuji_music_player");
        if (oldEl) oldEl.remove();

        const root      = document.createElement("div");
        root.id         = "takafuji_music_player";
        root.tabIndex   = 0;

        root.setAttribute("role",       "region");
        root.setAttribute("aria-label", "Soundtrack Player");

        const playlistOptsHtml = playlists.map(function (pl) {return '<option value="' + pl.id + '"' + (pl.id === activePlaylist.id ? ' selected' : '') + '>' + pl.name + '</option>'}).join("");

        root.innerHTML =
            '<div class="tk-mp-top">' +
                '<div class="tk-mp-meta">' +
                    '<div class="tk-mp-badge">' +
                        '<span class="tk-mp-eq" aria-hidden="true"><span></span><span></span><span></span></span>' +
                        '<span class="tk-mp-idx">01/' + String(order.length).padStart(2, "0") + '</span>' +
                    '</div>' +
                    '<div class="tk-mp-track-text" role="status" aria-live="polite"></div>' +
                '</div>' +
                '<div class="tk-mp-modes">' +
                    '<select class="tk-mp-playlist" title="Playlist" aria-label="Playlist">' + playlistOptsHtml + '</select>' +
                    '<button type="button" class="tk-mp-btn tk-mp-fav" title="Favorite" aria-label="Favorite" aria-pressed="false">' + SVG.heart + '</button>' +
                    '<button type="button" class="tk-mp-btn tk-mp-shuffle" title="Shuffle" aria-label="Shuffle" aria-pressed="false">' + SVG.shuffle + '</button>' +
                    '<button type="button" class="tk-mp-btn tk-mp-repeat" title="Repeat" aria-label="Repeat">' + SVG.repeat + '</button>' +
                '</div>' +
            '</div>' +
            '<div class="tk-mp-deck">' +
                '<div class="tk-mp-transport">' +
                    '<button type="button" class="tk-mp-btn tk-mp-prev" title="Previous" aria-label="Previous">' + SVG.prev + '</button>' +
                    '<button type="button" class="tk-mp-btn tk-mp-play" title="Play" aria-label="Play">' + SVG.play + '</button>' +
                    '<button type="button" class="tk-mp-btn tk-mp-next" title="Next" aria-label="Next">' + SVG.next + '</button>' +
                '</div>' +
                '<div class="tk-mp-scrub">' +
                    '<span class="tk-mp-time tk-mp-cur">0:00</span>' +
                    '<div class="tk-mp-bar-wrap">' +
                        '<div class="tk-mp-bar-track">' +
                            '<div class="tk-mp-bar-buf"></div>' +
                            '<div class="tk-mp-bar-fill"></div>' +
                        '</div>' +
                        '<div class="tk-mp-bar-thumb"></div>' +
                        '<input type="range" class="tk-mp-seeker" min="0" max="100" step="0.1" value="0" aria-label="Seek">' +
                    '</div>' +
                    '<span class="tk-mp-time tk-mp-dur">--:--</span>' +
                '</div>' +
                '<div class="tk-mp-vol">' +
                    '<button type="button" class="tk-mp-btn tk-mp-mute" title="Mute" aria-label="Mute">' + SVG.volHigh + '</button>' +
                    '<div class="tk-mp-vol-wrap">' +
                        '<div class="tk-mp-vol-track"><div class="tk-mp-vol-fill"></div></div>' +
                        '<div class="tk-mp-vol-thumb"></div>' +
                        '<input type="range" class="tk-mp-vol-slider" min="0" max="1" step="0.01" value="' + volume + '" aria-label="Volume">' +
                    '</div>' +
                    '<span class="tk-mp-vol-pct">' + Math.round(volume * 100) + '%</span>' +
                '</div>' +
            '</div>';

        const gw = document.getElementById("game_window");

        if      (gw && gw.parentNode)   gw.parentNode.insertBefore(root, gw.nextSibling);
        else if (document.body)         document.body.appendChild(root);

        const idxEl         = root.querySelector(".tk-mp-idx");
        const trackTextEl   = root.querySelector(".tk-mp-track-text");
        const playlistSel   = root.querySelector(".tk-mp-playlist");
        const favBtn        = root.querySelector(".tk-mp-fav");
        const shufBtn       = root.querySelector(".tk-mp-shuffle");
        const repBtn        = root.querySelector(".tk-mp-repeat");
        const prevBtn       = root.querySelector(".tk-mp-prev");
        const playBtn       = root.querySelector(".tk-mp-play");
        const nextBtn       = root.querySelector(".tk-mp-next");
        const curEl         = root.querySelector(".tk-mp-cur");
        const durEl         = root.querySelector(".tk-mp-dur");
        const barWrap       = root.querySelector(".tk-mp-bar-wrap");
        const barBuf        = root.querySelector(".tk-mp-bar-buf");
        const barFill       = root.querySelector(".tk-mp-bar-fill");
        const barThumb      = root.querySelector(".tk-mp-bar-thumb");
        const seeker        = root.querySelector(".tk-mp-seeker");
        const muteBtn       = root.querySelector(".tk-mp-mute");
        const volFill       = root.querySelector(".tk-mp-vol-fill");
        const volThumb      = root.querySelector(".tk-mp-vol-thumb");
        const volSlider     = root.querySelector(".tk-mp-vol-slider");
        const volPctEl      = root.querySelector(".tk-mp-vol-pct");

        function currentTrack() {return order[currentIndex] || order[0]}

        function applyVolume() {
            const effVol                = isMuted ? 0 : volume;
            const pct                   = Math.round(effVol * 100);
            mainAudio.volume            = effVol;
            mainAudio.muted             = isMuted;
            bgAudio.volume              = effVol;
            bgAudio.muted               = isMuted;
            volSlider.value             = String(effVol);
            volFill.style.transform     = "scaleX(" + effVol.toFixed(4) + ")";
            volThumb.style.left         = pct + "%";
            volPctEl.textContent        = pct + "%";
            muteBtn.innerHTML           = (isMuted || effVol === 0) ? SVG.volMute : SVG.volHigh;
            muteBtn.title               = (isMuted || effVol === 0) ? "Unmute" : "Mute";

            muteBtn.setAttribute("aria-label", muteBtn.title);
        }

        function updateProgressUI(pct, bufPct) {
            const ratio     = Math.max(0, Math.min(1, pct       / 100));
            const bufRatio  = Math.max(0, Math.min(1, bufPct    / 100));
            const w         = barWidth || barWrap.clientWidth || 0;

            barFill     .style.transform = "scaleX("        + ratio         .toFixed(4) + ")";
            barBuf      .style.transform = "scaleX("        + bufRatio      .toFixed(4) + ")";
            barThumb    .style.transform = "translate3d("   + (w * ratio)   .toFixed(2) + "px, 0, 0)";
        }

        function getBufferedPct() {
            if (!mainAudio.duration || !mainAudio.buffered || !mainAudio.buffered.length) return 0;

            try {
                const end = mainAudio.buffered.end(mainAudio.buffered.length - 1);
                return (end / mainAudio.duration) * 100;
            } catch (e) {return 0}
        }

        function syncPlayStateUI() {
            const playing = !mainAudio.paused && !mainAudio.ended;
            root.classList.toggle("is-playing", playing);

            playBtn.innerHTML   = playing ? SVG.pause   : SVG.play;
            playBtn.title       = playing ? "Pause"     : "Play";

            playBtn.setAttribute("aria-label", playBtn.title);
        }

        function syncModesUI() {
            const tr    = currentTrack();
            const liked = Boolean(tr && likedIds.has(tr.id));

            favBtn.classList.toggle("is-active", liked);
            favBtn.setAttribute("aria-pressed", String(liked));
            favBtn.title = liked ? "Unfavorite" : "Favorite";

            shufBtn.classList.toggle("is-active", isShuffle);
            shufBtn.setAttribute("aria-pressed", String(isShuffle));
            shufBtn.title = isShuffle ? "Shuffle: On" : "Shuffle: Off";

            repBtn.classList.toggle("is-active", repeatMode !== "none");

            repBtn.innerHTML    = repeatMode === "one" ? SVG.repeatOne : SVG.repeat;
            repBtn.title        = repeatMode === "one" ? "Repeat: One" : (repeatMode === "all" ? "Repeat: All" : "Repeat: Off");

            repBtn.setAttribute("aria-label", repBtn.title);
        }

        function syncTitleMarquee() {
            const titleEl   = trackTextEl   ? trackTextEl   .querySelector(".tk-mp-track-title")                    : null;
            const innerEl   = titleEl       ? titleEl       .querySelector(".tk-mp-track-title-inner")              : null;
            const segEl     = innerEl       ? innerEl       .querySelector(".tk-mp-track-title-seg:not(.is-dup)")   : null;

            if (!titleEl || !innerEl || !segEl) return;

            titleEl.classList.remove("is-overflow");
            innerEl.style.animationDuration = "";

            const boxW = titleEl.clientWidth;
            const txtW = segEl.scrollWidth;

            if (boxW > 0 && txtW > boxW + 2) {
                const dur = Math.max(4.5, Math.min(11, (txtW + 40) / 55)).toFixed(2) + "s";
                innerEl.style.animationDuration = dur;
                titleEl.classList.add("is-overflow");
            }
        }

        function syncTrackInfoUI() {
            const tr = currentTrack();
            if (!tr) return;

            const fullLabel         = tr.artist ? (tr.title + " — " + tr.artist) : tr.title;
            idxEl.textContent       = String(currentIndex + 1).padStart(2, "0") + "/" + String(order.length).padStart(2, "0");
            trackTextEl.title       = fullLabel;
            trackTextEl.innerHTML   = "";
            const titleEl           = document.createElement("div");
            titleEl.className       = "tk-mp-track-title";
            const innerEl           = document.createElement("span");
            innerEl.className       = "tk-mp-track-title-inner";
            const seg1              = document.createElement("span");
            seg1.className          = "tk-mp-track-title-seg";
            seg1.textContent        = tr.title || "";
            const seg2              = document.createElement("span");
            seg2.className          = "tk-mp-track-title-seg is-dup";
            seg2.textContent        = tr.title || "";

            seg2.setAttribute("aria-hidden", "true");

            innerEl     .appendChild(seg1);
            innerEl     .appendChild(seg2);
            titleEl     .appendChild(innerEl);
            trackTextEl .appendChild(titleEl);

            if (tr.artist) {
                const artistEl          = document.createElement("span");
                artistEl.className      = "tk-mp-track-artist";
                artistEl.textContent    = tr.artist;

                trackTextEl.appendChild(artistEl);
            }

            requestAnimationFrame   (syncTitleMarquee);
            syncModesUI             ();
        }

        function stopRaf() {
            if (rafId) {
                cancelAnimationFrame(rafId);
                rafId = 0;
            }
        }

        function tickProgress() {
            if (mainAudio.paused || mainAudio.ended || currentMode !== "normal") {
                rafId = 0;
                return;
            }

            if (!isSeeking && isFinite(mainAudio.duration) && mainAudio.duration > 0) {
                const pct           = (mainAudio.currentTime / mainAudio.duration) * 100;
                seeker.value        = pct.toFixed(2);
                curEl.textContent   = fmtTime(mainAudio.currentTime);

                updateProgressUI(pct, getBufferedPct());
            }

            rafId = requestAnimationFrame(tickProgress);
        }

        function startRaf() {
            if (!rafId && !mainAudio.paused && currentMode === "normal") rafId = requestAnimationFrame(tickProgress);
        }

        function loadTrack(idx, autoPlay) {
            if (!order.length) return;

            currentIndex    = ((idx % order.length) + order.length) % order.length;
            const tr        = currentTrack();

            stopRaf();

            mainAudio.src = tr.url;
            mainAudio.load();

            seeker.value        = "0";
            curEl.textContent   = "0:00";
            durEl.textContent   = "--:--";

            updateProgressUI    (0, 0);
            syncTrackInfoUI     ();
            saveState           ({lastTrackId: tr.id});

            if (autoPlay && currentMode === "normal") {
                const p = mainAudio.play();
                if (p && typeof p.catch === "function") p.catch(function () {syncPlayStateUI()});
            }

            syncPlayStateUI();
        }

        function togglePlay() {
            if (currentMode !== "normal") return;

            if (mainAudio.paused || mainAudio.ended) {
                const p = mainAudio.play();
                if (p && typeof p.catch === "function") p.catch(function () {syncPlayStateUI()});
            } else mainAudio.pause();
        }

        function playNext(forcePlay) {
            const shouldPlay = typeof forcePlay === "boolean" ? forcePlay : (!mainAudio.paused || forcePlay === true);
            loadTrack(currentIndex + 1, shouldPlay);
        }

        function playPrev() {
            if (mainAudio.currentTime > 3) {
                mainAudio.currentTime   = 0;
                curEl.textContent       = "0:00";

                updateProgressUI(0, getBufferedPct());
                return;
            }

            loadTrack(currentIndex - 1, !mainAudio.paused);
        }

        function selectPlaylist(id, autoPlay) {
            const nextPl = findPlaylist(id);
            if (!nextPl || nextPl.id === activePlaylist.id) return;

            activePlaylist  = nextPl;
            baseTracks      = activePlaylist.tracks.slice();
            order           = isShuffle ? shuffleCopy(baseTracks) : baseTracks.slice();
            currentIndex    = 0;

            if (playlistSel && playlistSel.value !== activePlaylist.id) playlistSel.value = activePlaylist.id;

            saveState({playlistId: activePlaylist.id});
            loadTrack(0, autoPlay);
        }

        if (playlistSel) playlistSel.addEventListener("change", function () {
            const wasPlaying = !mainAudio.paused && !mainAudio.ended;
            selectPlaylist(playlistSel.value, wasPlaying);
        });

        playBtn.addEventListener("click", togglePlay);
        nextBtn.addEventListener("click", function () {playNext(!mainAudio.paused)});
        prevBtn.addEventListener("click", playPrev);

        favBtn.addEventListener("click", function () {
            const tr = currentTrack();
            if (!tr) return;

            if (likedIds.has(tr.id))    likedIds.delete (tr.id);
            else                        likedIds.add    (tr.id);

            saveState   ({favorites: Array.from(likedIds)});
            syncModesUI ();
        });

        shufBtn.addEventListener("click", function () {
            const tr    = currentTrack();
            isShuffle   = !isShuffle;
            order       = isShuffle ? shuffleCopy(baseTracks) : baseTracks.slice();

            if (tr) {
                const nextIdx   = order.findIndex(function (x) {return x.id === tr.id});
                currentIndex    = nextIdx >= 0 ? nextIdx : 0;
            }

            saveState       ({shuffle: isShuffle});
            syncTrackInfoUI ();
        });

        repBtn.addEventListener("click", function () {
            const modes = ["all", "one", "none"];
            repeatMode  = modes[(modes.indexOf(repeatMode) + 1) % modes.length];

            saveState   ({repeatMode: repeatMode});
            syncModesUI ();
        });

        muteBtn.addEventListener("click", function () {
            if (isMuted || volume === 0) {
                isMuted = false;
                if (volume === 0) volume = lastNonZeroVol || 0.1;
            } else {
                lastNonZeroVol  = volume;
                isMuted         = true;
            }

            applyVolume ();
            saveState   ({volume: volume, muted: isMuted});
        });

        volSlider.addEventListener("input", function () {
            const v = parseFloat(volSlider.value);
            if (!isFinite(v)) return;

            volume  = Math.max(0, Math.min(1, v));
            isMuted = volume === 0;

            if (volume > 0) lastNonZeroVol = volume;

            applyVolume ();
            saveState   ({volume: volume, muted: isMuted});
        });

        seeker.addEventListener("pointerdown", function () {isSeeking = true});

        seeker.addEventListener("input", function () {
            isSeeking = true;
            const pct = parseFloat(seeker.value) || 0;

            updateProgressUI(pct, getBufferedPct());
            if (isFinite(mainAudio.duration) && mainAudio.duration > 0) curEl.textContent = fmtTime((pct / 100) * mainAudio.duration);
        });

        function commitSeek() {
            if (!isSeeking) return;

            isSeeking = false;
            const pct = parseFloat(seeker.value) || 0;

            if (isFinite(mainAudio.duration) && mainAudio.duration > 0) {
                mainAudio.currentTime   = (pct / 100) * mainAudio.duration;
                curEl.textContent       = fmtTime(mainAudio.currentTime);
            }

            updateProgressUI(pct, getBufferedPct());
        }

        seeker.addEventListener("change",       commitSeek);
        seeker.addEventListener("pointerup",    commitSeek);

        mainAudio.addEventListener("loadedmetadata", function () {
            durEl.textContent = fmtTime(mainAudio.duration);
            updateProgressUI(0, getBufferedPct());
        });

        mainAudio.addEventListener("progress", function () {
            if (isSeeking) return;

            const pct = (isFinite(mainAudio.duration) && mainAudio.duration > 0) ? (mainAudio.currentTime / mainAudio.duration) * 100 : 0;
            updateProgressUI(pct, getBufferedPct());
        });

        mainAudio.addEventListener("play", function () {
            syncPlayStateUI ();
            startRaf        ();
        });

        mainAudio.addEventListener("pause", function () {
            syncPlayStateUI ();
            stopRaf         ();
        });

        mainAudio.addEventListener("ended", function () {
            stopRaf();
            if (currentMode !== "normal") return;

            if (repeatMode === "one") {
                mainAudio.currentTime = 0;

                const p = mainAudio.play();
                if (p && typeof p.catch === "function") p.catch(function () {});

                return;
            }

            if (repeatMode === "all") {
                if (isShuffle && currentIndex >= order.length - 1 && baseTracks.length > 1) {
                    const lastId    = currentTrack() ? currentTrack().id : "";
                    order           = shuffleCopy(baseTracks);

                    if (order[0] && order[0].id === lastId) {
                        const swapIdx   = 1 + Math.floor(Math.random() * (order.length - 1));
                        const tmp       = order[0];
                        order[0]        = order[swapIdx];
                        order[swapIdx]  = tmp;
                    }

                    loadTrack(0, true);
                } else loadTrack(currentIndex + 1, true);
            } else if (currentIndex < order.length - 1) {
                loadTrack(currentIndex + 1, true);
            } else {
                updateProgressUI    (100, 100);
                syncPlayStateUI     ();
            }
        });

        mainAudio.addEventListener("error", function () {
            stopRaf         ();
            syncPlayStateUI ();
        });

        root.addEventListener("keydown", function (ev) {
            const tag = (document.activeElement && document.activeElement.tagName || "").toLowerCase();
            if (tag === "input" || tag === "textarea" || tag === "select") return;

            if      (ev.key === " " || ev.key === "k" || ev.key === "K")    {ev.preventDefault(); togglePlay    ()}
            else if (ev.key === "m" || ev.key === "M")                      {ev.preventDefault(); muteBtn.click ()}
            else if (ev.key === "s" || ev.key === "S")                      {ev.preventDefault(); shufBtn.click ()}
            else if (ev.key === "r" || ev.key === "R")                      {ev.preventDefault(); repBtn.click  ()}
            else if (ev.key === "n" || ev.key === "N")                      {ev.preventDefault(); playNext      (!mainAudio.paused)}
            else if (ev.key === "p" || ev.key === "P")                      {ev.preventDefault(); playPrev      ()}
        });

        let ro = null;

        if (typeof ResizeObserver !== "undefined") {
            ro = new ResizeObserver(function (entries) {
                for (let i = 0; i < entries.length; i++) {
                    barWidth = entries[i].contentRect.width;
                    updateProgressUI(parseFloat(seeker.value) || 0, getBufferedPct());
                }

                syncTitleMarquee();
            });

            ro.observe(barWrap);
        }

        function isEndingScreen() {
            const gw = document.getElementById("game_window");
            if (!gw) return false;

            return Boolean(gw.querySelector("#results_container, #final_results_description, #play_again_button, .final_menu_button, .takafuji-end-nav"));
        }

        function tryStartBgAudio() {
            if (currentMode === "normal") return;
            const p = bgAudio.play();

            if (p && typeof p.catch === "function") {
                p.catch(function () {
                    if (pendingBgRetry) return;
                    pendingBgRetry = true;

                    const retry = function () {
                        pendingBgRetry = false;

                        if (currentMode !== "normal" && bgAudio.paused) {
                            const r = bgAudio.play();
                            if (r && typeof r.catch === "function") r.catch(function () {});
                        }
                    };

                    document.addEventListener("pointerdown",    retry, {once: true});
                    document.addEventListener("keydown",        retry, {once: true});
                });
            }
        }

        syncMusicPlayerMode = function () {
            const nextMode = isElectionNightReveal() ? "election" : (isEndingScreen() ? "ending" : "normal");
            if (nextMode === currentMode) return;

            const prevMode  = currentMode;
            currentMode     = nextMode;

            if (nextMode === "normal") {
                bgAudio.pause();
                bgAudio.currentTime = 0;

                root.classList.remove("tk-mp-hidden");

                if (resumeAfterBg) {
                    const p = mainAudio.play();
                    if (p && typeof p.catch === "function") p.catch(function () {syncPlayStateUI()});
                }

                syncPlayStateUI();
                return;
            }

            if (prevMode === "normal") {
                resumeAfterBg = !mainAudio.paused && !mainAudio.ended;

                mainAudio.pause ();
                stopRaf         ();
            }

            root.classList.add("tk-mp-hidden");
            const targetUrl = nextMode === "ending" ? ENDING_BG_URL : ELECTION_BG_URL;
            bgAudio.pause();

            if (bgAudio.getAttribute("src") !== targetUrl) {
                bgAudio.src = targetUrl;
                bgAudio.load();
            }

            bgAudio.currentTime = 0;

            applyVolume     ();
            tryStartBgAudio ();
        };

        function cleanupMusicPlayer() {
            stopRaf();
            if (ro) {try {ro.disconnect()} catch (e) {} ro = null;}

            try {mainAudio  .pause(); mainAudio .src = ""} catch (e) {}
            try {bgAudio    .pause(); bgAudio   .src = ""} catch (e) {}

            if (root && root.parentNode) root.parentNode.removeChild(root);
        }

        window._takafujiMusicCleanup = cleanupMusicPlayer;
        window.addEventListener("beforeunload", cleanupMusicPlayer);

        applyVolume         ();
        loadTrack           (currentIndex, true);
        syncMusicPlayerMode ();
    })();

    if (typeof MutationObserver !== "undefined" && typeof document !== "undefined") {
        let ticking     = false;
        const target    = document.getElementById("game_window") || document.body;

        function runDomPatches() {
            const gw = document.getElementById("game_window") || document.body;
            if (!gw) return;

            obs.disconnect();

            try {
                skipEmptyAdvisorFeedback    (gw);
                hideStateSummaryEvPv        (gw);
                hideNoAdviceButtons         (gw);
                polishTakafujiUI            (gw);
                patchEndGameScreens         (gw);
                syncElectionNightBroadcast  ();
                syncMusicPlayerMode         ();
                rewriteVisitConfirmText     (gw);

                const frd = document.getElementById("final_results_description");
                if (frd && typeof window !== "undefined" && typeof window.takafujiRenderEndingIfNeeded === "function") {window.takafujiRenderEndingIfNeeded(frd)}

                decorateTooltips(gw);
            } finally {if (target && target.nodeType === 1) obs.observe(target, {childList: true, subtree: true})}
        }

        const obs = new MutationObserver(function () {
            const gw = document.getElementById("game_window") || document.body;

            if (gw) {
                obs.disconnect();

                try {
                    skipEmptyAdvisorFeedback    (gw);
                    hideStateSummaryEvPv        (gw);
                    patchEndGameScreens         (gw);
                    syncElectionNightBroadcast  ();
                    syncMusicPlayerMode         ();
                } finally {if (target && target.nodeType === 1) obs.observe(target, {childList: true, subtree: true})}
            }

            if (typeof window !== "undefined" && typeof window.takafujiSyncCYOA === "function") {window.takafujiSyncCYOA()}

            if (ticking) return;
            ticking = true;

            setTimeout(function () {
                ticking = false;
                runDomPatches();
            }, 30);
        });

        if (target && target.nodeType === 1) {obs.observe(target, {childList: true, subtree: true})}
    }
})();
"""

YUUKI_CYOA_JS = r"""
campaignTrail_temp.cyoa             = true;
campaignTrail_temp.multiple_endings = true;
campaignTrail_temp.primary          = false;
campaignTrail_temp.primary_code     = null;
campaignTrail_temp.primary_states   = null;

if (campaignTrail_temp.election_json && campaignTrail_temp.election_json[0] && campaignTrail_temp.election_json[0].fields) {campaignTrail_temp.election_json[0].fields.has_visits = 0}

const takafujiState = {
    Route               : "B",
    Eighty              : 0,
    Mouri               : 0,
    CRC                 : 0,
    Chisato             : 0,
    Budget              : 1,
    Poise               : 0,
    Satsuki             : 0,
    flags               : {},
    nuked               : {},
    seenQids            : {"Q01": true},
    answeredQids        : {},
    answeredChoices     : {},
    lastProcessedLen    : 0,
    currentQid          : "Q01",
    slot                : 0,
    primaryActive       : false,
    primaryResolved     : false,
    primaryPassed       : false,
    ayamePassed         : false,
    forcedEnding        : null,
    nextAnswerPk        : 50000,
    nextFbPk            : 60000,
    nextSgPk            : 70000,
    nextSiPk            : 80000
};

const ISSUE_KEY_TO_PK = {Clubs: 501, FinAid: 502, Gov: 503, Econ: 504, Optics: 505};

function getCandidatePopularShare(candPk) {
    if (takafujiState.nuked[candPk]) return 0;

    try {
        if (typeof campaignTrail_temp.final_overall_results !== "undefined" && campaignTrail_temp.final_overall_results) {
            const row = campaignTrail_temp.final_overall_results.find(r => r.candidate === candPk);
            if (row && row.popular_vote_percent != null) return row.popular_vote_percent;
        }
    } catch (e) {}

    const states        = campaignTrail_temp.states_json                        || [];
    const stateIssues   = campaignTrail_temp.state_issue_score_json             || [];
    const candIssues    = campaignTrail_temp.candidate_issue_score_json         || [];
    const rmIssues      = campaignTrail_temp.running_mate_issue_score_json      || [];
    const mults         = campaignTrail_temp.candidate_state_multiplier_json    || [];
    const rmMap         = {1001: 2001, 1002: 2002, 1003: 2003};
    const cands         = [1001, 1002, 1003, 1004, 1005];
    const cIssMap       = {};

    for (const c of cands) {
        cIssMap[c] = {};
        const rmPk = rmMap[c];

        for (const row of candIssues) {
            if (row.fields.candidate === c) {
                const iss   = row.fields.issue;
                let sc      = row.fields.issue_score;

                if (rmPk) {
                    const rmRow = rmIssues.find(r => r.fields.candidate === rmPk && r.fields.issue === iss);
                    if (rmRow) sc = (10 * sc + 3 * rmRow.fields.issue_score) / 13;
                }

                cIssMap[c][iss] = sc;
            }
        }
    }

    let candVotes   = 0;
    let totalVotes  = 0;

    for (const st of states) {
        const stPk  = st.pk;
        const pop   = st.fields.popular_votes || 1;
        const sIss  = stateIssues.filter(r => r.fields.state === stPk);
        const wSum  = sIss.reduce((acc, r) => acc + (r.fields.weight || 1), 0) || 1;
        const raw   = {};
        let rawSum  = 0;

        for (const c of cands) {
            if (takafujiState.nuked[c]) {
                raw[c] = 0;
                continue;
            }

            const mRow  = mults.find(m => m.fields.candidate === c && m.fields.state === stPk);
            const mVal  = mRow ? Math.max(0, mRow.fields.state_multiplier) : 0;
            let dist2   = 0;

            for (const r of sIss) {
                const cSc   =   (cIssMap[c] && cIssMap[c][r.fields.issue] != null) ? cIssMap[c][r.fields.issue] : 0;
                const d     =   r.fields.state_issue_score - cSc;
                dist2       +=  (r.fields.weight || 1) * d * d;
            }

            const align =   Math.exp(-1.125 * (dist2 / wSum));
            raw[c]      =   mVal * align;
            rawSum      +=  raw[c];
        }

        if (rawSum > 0) candVotes += pop * (raw[candPk] / rawSum);
        totalVotes += pop;
    }

    return totalVotes > 0 ? (candVotes / totalVotes) * 100 : 12;
}

function adjustGlobal(candPk, delta) {
    if (takafujiState.nuked[candPk]) return;

    for (const m of campaignTrail_temp.candidate_state_multiplier_json) {
        if (m.fields.candidate === candPk) {m.fields.state_multiplier = Math.max(0.00001, +(m.fields.state_multiplier + delta).toFixed(4))}
    }
}

function zeroCandidate(candPk) {
    takafujiState.nuked[candPk] = true;

    for (const m of campaignTrail_temp.candidate_state_multiplier_json) {
        if (m.fields.candidate === candPk) m.fields.state_multiplier = 0;
    }

    if (Array.isArray(campaignTrail_temp.answer_score_global_json)) {
        for (const sg of campaignTrail_temp.answer_score_global_json) {
            if (sg.fields && sg.fields.affected_candidate === candPk) sg.fields.global_multiplier = 0;
        }
    }
}

function formatYuukiEndingHtml(code) {
    const end = takafujiEndings[code] || takafujiEndings["XY"];
    if (!end) return "";

    let html            = end.html;
    const F             = takafujiState.flags || {};
    const chisatoLeft   = takafujiState.Chisato <= -50      && !F["chisatoReconciled"];
    const sawDReveal    = !!(takafujiState.seenQids         && takafujiState.seenQids["Q33-3BCD"]);
    const sawQ13A       = !!(takafujiState.seenQids         && takafujiState.seenQids["Q13A"]);
    const q13aBackend   = !!(takafujiState.answeredChoices  && takafujiState.answeredChoices["Q13A-2"]);

    if (code === "PA" || code === "A3") {
        if (!sawQ13A) {
            if (code === "PA") {
                html = html.replace(
                    "Students noticed the stiff, top-down flyers and the uniformed aides around your booth, and most of them simply walked past.",
                    "Word of Security's sudden last-minute funding and logistical push spread fast, and plenty of skeptical students simply walked past."
                );

                html = html.replace(
                    "Outside in the hall, the Security aides assigned to your booth are already packing up their crates with polite, brisk efficiency.",
                    "Outside in the hall, two Security aides are already packing up the borrowed printing gear and crates with polite, brisk efficiency."
                );
            } else {
                html = html.replace(
                    "The stiff, top-down canvassing, the obvious Security presence around your booth, and your heavy reliance on Mouri's team undercut your outsider appeal.",
                    "Security's sudden emergency funding, Mouri's quiet hand behind your logistics, and your heavy reliance on his team undercut your outsider appeal."
                );
            }
        } else if (q13aBackend) {
            if (code === "PA") {
                html = html.replace(
                    "the uniformed aides around your booth,",
                    "the Security crates stacked behind your booth,"
                );
            } else {
                html = html.replace(
                    "the obvious Security presence around your booth,",
                    "the unmistakable Security machinery behind your campaign,"
                );
            }
        }
    }

    if (code === "PD" && F["mouriRejected"]) {
        html = html.replace(
            "Trying to pair Mouri's behind-the-scenes advice with an independent message left you straddling the fence—a bit too tied to Security for diehard outsiders, yet a bit too unconventional for cautious moderates.",
            "Running without departmental backing while trying to stay clear of Security's quiet shadow left your campaign stretched thin."
        );
    }

    if (!F["mouriRejected"]) {
        if (code === "PC") {
            html = html.replace(
                "a result everyone in the room, deep down, knew was the likeliest outcome the moment you politely turned Mouri down.",
                "a harsh reality check after your brief partnership with Mouri collapsed before Primary Day."
            );

            html = html.replace(
                "Running a true Independent campaign with no departmental backing, no big budget, and no organized machine was an uphill battle from day one.",
                "Finishing the Primary as a true Independent after losing Security's backing left you scrambling on a shoestring budget with no organized machine behind you."
            );
        } else if (code === "C1") {
            html = html.replace(
                "Against every early projection, on a shoestring budget, and without backing from any of the Big Three,",
                "Against every early projection, after walking away from Security's backing and finishing the race on a shoestring budget,"
            );
        } else if (code === "C2") {
            html = html.replace(
                "You ran a completely independent campaign with no departmental backing, no big budget, and no institutional machine, and you pushed the front-runner all the way to the wire.",
                "After breaking with Security and finishing the race on your own with no big budget and no institutional machine, you still pushed the front-runner all the way to the wire."
            );
        } else if (code === "C3") {
            html = html.replace(
                "Inside the CRC room, there are no bitter post-mortems, no shady deals to hide, and no compromised principles to explain away.",
                "Inside the CRC room, there are no bitter post-mortems—you walked away from Security when it mattered and finished the race on your own terms."
            );
        }
    }

    if (code === "D1" && !sawDReveal) {
        html = html.replace(
            "You didn't win this race on idealism alone; you won it by digging into the Katagiri-General Affairs mess, trading on sensitive files, and using Security's leverage to undercut your rivals when it counted.",
            "You won the vote on your own legs, yet ever since you caught Michiru tailing you outside Takos, you could feel Security's quiet machinery humming just beneath the race—even if you never pulled back the curtain to see how deep it ran."
        );

        html = html.replace(
            "\"You pulled on the right threads until the whole board tipped your way. But don't kid yourself into thinking you dismantled the game—you just took over the best seat at the table.\"",
            "\"You noticed the shadow behind your campaign and chose not to pull the thread. Smart—most people don't want to see what keeps this academy running until they're sitting in that chair.\""
        );
    }

    if (code === "D2" && !sawDReveal) {
        html = html.replace(
            "After what you uncovered about the Katagiri Faction and Security's quiet accounting, sitting in the President's chair would have put you right in the middle of a mess you couldn't easily contain.",
            "Ever since you caught Michiru tailing you outside Takos, you could feel gears turning behind Security's curtain—and sitting in the President's chair would have dropped you straight into a mess you never fully mapped out."
        );

        html = html.replace(
            "\"You keep the Katagiri records and Kana's arrangement out of the papers, and in return, your club's budget and status stay completely off the chopping block.\"",
            "\"You never went digging into Security's internal business, and in return, your club's budget and status stay completely off the chopping block.\""
        );

        html = html.replace(
            "You protected your friends, yet you did it by cutting a silent truce with the very backroom politics you tried to expose—safe for now, as long as everyone keeps their side of the bargain.",
            "You protected your friends, yet you did it by accepting a quiet truce with the shadows you never chased down—safe for now, as long as nobody starts asking questions."
        );
    }

    if (code === "D3" && !sawDReveal) {
        html = html.replace(
            "You dug too deep without the backing to protect yourself. By stepping away from the campaign trail to chase down Security's internal cover-up, Michiru's background, and the Katagiri Faction's ties, you picked a fight with people who knew every rule of campus administration better than you did. Mouri didn't need to attack you publicly—his office simply tightened the screws on logistics, permits, and schedules until your ground game ran out of steam.",
            "Ever since you caught Michiru tailing you outside Takos, you sensed Security's quiet shadow hanging over the race—yet without committing to dig into what Mouri was hiding or securing the backing to counter it, your ground game slowly ran out of steam."
        );

        html = html.replace(
            "Before the broadcast wraps up, two Security aides stop by to collect the files and copies tied to Mouri's internal investigation. They don't raise their voices, just a quick, thorough sweep that leaves your desk bare. Mouri doesn't come in person; Michiru's phone simply buzzes with a brief confirmation that the matter is closed.",
            "Mouri doesn't come in person; Michiru's phone simply buzzes with a brief confirmation that her monitoring detail is closed."
        );
    } else if (code === "D3" && sawDReveal) {
        if (F["Q33-3BCD-3"]) {
            html = html.replace(
                "Michiru stands near the corner, looking down with quiet guilt,",
                "Michiru stands near the corner, her expression quiet and resolute,"
            );

            html = html.replace(
                "Before the broadcast wraps up, two Security aides stop by to collect the files and copies tied to Mouri's internal investigation. They don't raise their voices, just a quick, thorough sweep that leaves your desk bare. Mouri doesn't come in person; Michiru's phone simply buzzes with a brief confirmation that the matter is closed.",
                "Mouri doesn't come in person; Michiru's phone simply buzzes with a brief confirmation that her monitoring detail is closed—along with the hospital room number she's been searching for. Even in defeat, she stays beside you quietly, harmonica tucked in her palm, grateful you told her the truth when Mouri wouldn't."
            );
        } else {
            html = html.replace(
                "You dug too deep without the backing to protect yourself. By stepping away from the campaign trail to chase down Security's internal cover-up, Michiru's background, and the Katagiri Faction's ties, you picked a fight with people who knew every rule of campus administration better than you did. Mouri didn't need to attack you publicly—his office simply tightened the screws on logistics, permits, and schedules until your ground game ran out of steam.",
                "Playing along with Mouri's quiet bargain bought you intel on General Affairs, yet keeping secrets from your own club drained the energy that carried you into the Runoff. Caught between Security's backroom chess game and a restless base, your ground game steadily ran out of steam."
            );
        }
    }

    if (code === "D1" && F["Q33-3BCD-3"]) {
        html = html.replace(
            "You didn't win this race on idealism alone; you won it by digging into the Katagiri-General Affairs mess, trading on sensitive files, and using Security's leverage to undercut your rivals when it counted.",
            "You didn't win this race by playing Mouri's game—you defied his ultimatum to bring Michiru the truth about Kana, yet you still learned too much about the Katagiri-General Affairs mess to walk away clean."
        );

        html = html.replace(
            "You won the election, though to keep the peace—and keep everyone protected—you've stepped straight into the same backroom politics you once wanted to escape.",
            "You won the election, though to keep the peace—and keep everyone protected—you've stepped straight into the same backroom politics you once wanted to escape. Still, the quiet photo Michiru texts you that evening—her harmonica resting beside a vase of flowers in Kana's hospital room—reminds you that some bargains were worth the weight."
        );
    }

    if (code === "D2" && F["Q33-3BCD-3"]) {
        html = html.replace(
            "You protected your friends, yet you did it by cutting a silent truce with the very backroom politics you tried to expose—safe for now, as long as everyone keeps their side of the bargain.",
            "Even after defying Mouri to tell Michiru the truth, you ended up accepting a quiet standoff with the very backroom politics you tried to expose—keeping the CRC safe, and buying Michiru the quiet evenings she finally gets to spend playing her harmonica at Kana's bedside."
        );
    }

    if (code === "E1" && F["Q37E-3"]) {
        html = html.replace(
            "\"I toss you a lifeline when your club's sinking, hand you a stage, and you turn around and walk off with the whole prize. Guess I underestimated how quick you learn, kid.\"",
            "\"I strip your clubroom, pull your permits, and lock the doors—and you still walk off with the whole prize. Guess I underestimated how stubborn you are, kid.\""
        );

        if (!chisatoLeft) {
            html = html.replace(
                "Chisato watches you with quiet, aching disappointment—unsure how the friend she knew turned into someone who beat Moheiji at his own game.",
                "Chisato steps over and squeezes your hand through tired, relieved laughter—still bruised by how close you came to losing everything, yet fiercely proud that you stood up to Moheiji when it counted."
            );
        }
    }

    if (code === "E2" && F["Q37E-3"]) {
        html = html.replace(
            "A battered Independent ticket, stripped of most of its team and supposed to serve as General Affairs' junior partner, somehow surged ahead of expectations and blew up Moheiji's careful math. He thought he'd recruited a handy sidekick; instead, he gave you just enough oxygen to steal his thunder.",
            "A battered Independent ticket—stripped of its HQ, permits, and gear after refusing Moheiji's ultimatum—somehow surged back on foot and blew up General Affairs' careful math. He thought cutting you loose would bury your run; instead, it gave you the sympathy wave that stole his thunder."
        );
    }

    if (code === "E1" && F["Q37E-2"] && !chisatoLeft) {
        const e1ChisatoLine = F["Q38E-1"]
            ? "Chisato steps over and punches your shoulder lightly through watery, relieved laughter—still rattled by how long you kept her in the dark, yet unmistakably proud that you blew Moheiji's trap sky-high on live television."
            : "Chisato offers a tired, relieved smile—still shaken by how far you had to push to beat Moheiji at his own game, yet grateful you didn't let him buy you.";

        html = html.replace(
            "Chisato watches you with quiet, aching disappointment—unsure how the friend she knew turned into someone who beat Moheiji at his own game.",
            e1ChisatoLine
        );
    }

    if (code === "E3" && F["Q37E-1"]) {
        html = html.replace(
            "your campaign finishes in a distant 3rd place, while Moheiji happily collects the spillover from your faded run.",
            "having formally withdrawn on stage, Moheiji happily collects the spillover from your endorsement."
        );
    }

    if (code === "E3" && (F["Q37E-2"] || F["Q37E-3"])) {
        const rep = F["Q37E-2"]
            ? "Even after tearing up his script live on stage, the damage from aligning with General Affairs was already done—your comeback fell short of the votes you needed."
            : "Even after refusing his ultimatum to his face, General Affairs' last-minute purge left your campaign with too little time and too few votes to recover.";

        const moheijiRep = F["Q37E-2"]
            ? "Over at General Affairs headquarters, Moheiji isn't smiling anymore—your live double-cross bruised his pride, yet his machine still had enough margin to outlast your late revolt. You blew up his script in front of the whole school, only to come up short when the ballots were counted."
            : "Over at General Affairs headquarters, Moheiji doesn't spare you a second glance as the results roll in. Stripping your permits and locking your clubroom did its job—your stubborn last stand earned quiet respect, yet never had the reach to catch the Big Three.";

        const closingRep = F["Q37E-2"]
            ? "You broke free of Moheiji's script at the very last minute, yet the deal you signed still cost you your team—and left you with nothing but pride to show for it."
            : "You finally told Moheiji no when it counted, yet the deal you signed earlier had already hollowed out your campaign—leaving you with nothing left to salvage the race.";

        html = html.replace(
            "There was no surprise comeback nor clever double-cross—you read Moheiji's lines, absorbed Satsuki's pushback, and watched your own support quietly evaporate.",
            rep
        );

        html = html.replace(
            "Over at General Affairs headquarters, Moheiji barely pauses as the results roll in. He flashes you an easy, breezy wave and a cheerful \"Hey, thanks for the help, kid!\" before turning right back to joke and celebrate with his real inner circle. You did the job he needed, a convenient buffer to keep Satsuki busy, and now the race is over.",
            moheijiRep
        );

        html = html.replace(
            "and Chisato sits quietly at her desk in the dim light, staring at the draft withdrawal speech she found on your clipboard.",
            "and Chisato sits quietly at her desk in the dim light, staring at the empty chairs around her."
        );

        html = html.replace(
            "You gave up your independence, strained your friendships, and carried water for a slick operator who's already moved on, and in the end, you didn't even get the win to show for it.",
            closingRep
        );
    }

    if (!F["reijiJoined"]) {
        if (code === "E1") {
            html = html.replace(
                "Non-chan quit when you made the deal, Reiji and Ariake walked away,",
                "Non-chan quit when you made the deal, the rest of the club drifted away,"
            );
        } else if (code === "E3") {
            html = html.replace(
                "Non-chan left weeks ago, Reiji and Ariake broke up the Supporters' Association,",
                "Non-chan left weeks ago, the rest of your volunteers drifted away,"
            );
        }
    }

    if (chisatoLeft) {
        const swaps = {
            A1: [["You glance over at Chisato and the rest of the CRC.", "You glance over at the rest of the CRC—and the empty chair where Chisato used to sit."]],
            A2: [["Chisato lets out a quiet sigh of relief, even without the Presidency, your turnout gives the CRC enough goodwill to negotiate a safe landing with the incoming cabinet.", "Mifuyu lets out a quiet sigh of relief, even without the Presidency, your turnout gives the CRC enough goodwill to negotiate a safe landing with the incoming cabinet."]],
            A3: [["Chisato sits among the half-packed boxes of your quiet HQ, staring at the floor in tired disappointment.", "Mifuyu sits among the half-packed boxes of your quiet HQ, staring at the floor in tired disappointment."]],
            B1: [
                ["Chisato throws her arms around you, laughing through tears, while Mifuyu, Non-chan, and Hazuki clap and crowd around the desk.", "Mifuyu, Non-chan, and Hazuki clap and crowd around the desk, though the empty chair where Chisato used to sit keeps the celebration bittersweet."],
                ["Yet as Chisato hands you the presidential seal and quietly presses half of a chocolate bar into your palm with a shy, tearful smile, you know the decisions ahead are truly yours to make.", "Yet as you hold the presidential seal, you know the decisions ahead are truly yours to make—even if repairing things with Chisato will take time."]
            ],
            B2: [["Chisato smiles as she begins packing up the leftover flyers.", "Mifuyu offers a quiet smile as she begins packing up the leftover flyers—leaving you to wonder if you can still make things right with Chisato."]],
            B3: [["Chisato sits quietly at her desk, straightening a stack of leftover flyers in the dim clubroom.", "You sit quietly beside the empty desk Chisato left behind, straightening a stack of leftover flyers in the dim clubroom."]],
            C1: [
                ["Chisato breaks into happy tears and wraps her arms around your neck, while Mifuyu, Non-chan, Oboro (nearly tackling you in a celebratory hug), and the rest of the team cheer themselves hoarse.", "Mifuyu, Non-chan, Oboro, and the rest of the team cheer themselves hoarse—though the empty seat Chisato left behind lends a quiet ache to the celebration."],
                ["Yet as Chisato hands you the presidential seal and eats her chocolate bar with a bright, relieved smile, you know your term starts with a completely clean slate.", "Yet as you hold the presidential seal, you know your term starts with a clean slate—and a bridge with Chisato you still hope to mend."]
            ],
            C2: [["Chisato steps beside you, wiping her eyes with a warm, proud smile.", "Mifuyu steps beside you with a quiet, proud smile, even as Chisato's absence lingers over the room."]],
            C3: [["Chisato steps over and squeezes your hand with a grateful, proud smile.", "Even with Chisato's chair still empty, your remaining friends gather close around the table."]],
            D1: [["Chisato stands near the doorway, watching you with a quiet, worried expression.", "The doorway stands empty—Chisato walked out weeks ago, and the distance feels wider than ever."]],
            D2: [["Chisato sits at her desk, looking quietly at the floor.", "Chisato's empty desk sits in the corner, a quiet reminder of what this race cost."]],
            D3: [["while Chisato slowly folds leftover banners that already feel like relics from another week.", "while Mifuyu slowly folds leftover banners that already feel like relics from another week."]],
            E1: [["and Chisato watches you with quiet, aching disappointment—unsure how the friend she knew turned into someone who beat Moheiji at his own game.", "and Chisato's chair sits empty, a quiet reminder of how much you burned down to beat Moheiji at his own game."]],
            E3: [
                ["and Chisato sits quietly at her desk in the dim light, staring at the draft withdrawal speech she found on your clipboard.", "and Chisato's empty desk sits in the dim light, a quiet reminder of everything this race cost."],
                ["and Chisato sits quietly at her desk in the dim light, staring at the empty chairs around her.", "and Chisato's empty desk sits in the dim light, a quiet reminder of everything this race cost."],
                ["\"Was it worth it?\" she asks softly, not even looking up. ", ""]
            ],
            Z1: [
                ["You and Chisato stumble into the aisle, chests heaving and legs burning from a dead sprint across campus.", "You stumble into the aisle, chest heaving and legs burning from a dead sprint across campus after getting Chisato to safety."],
                ["He doesn't ask where you were or why Chisato is still catching her breath beside you.", "He doesn't ask where you were or why you're still catching your breath."],
                ["Chisato sinks onto the edge of an empty chair, burying her face in her hands.", "You sink onto the edge of an empty chair, burying your face in your hands."]
            ],
            Z2: [["\"I'm sorry...\" Chisato whispers finally, her voice trembling. \"You went through all of that for me... and we lost the whole campaign.\"", "\"I'm sorry...\" Chisato whispers finally, her voice trembling—even after walking away from the campaign, the guilt in her eyes is unmistakable. \"You still came for me... and you lost the whole election.\""]],
            Z3: [
                ["Beside you, Chisato argues herself hoarse, demanding to know where this \"Clause 11-D\" came from, yet the staffers only offer apologetic smiles and stall for time.", "You argue yourself hoarse demanding to know where this \"Clause 11-D\" came from, yet the staffers only offer apologetic smiles and stall for time."],
                ["Chisato walks slowly down the aisle and drops into an empty chair, staring quietly at the dark stage.", "You walk slowly down the aisle and drop into an empty chair, staring quietly at the dark stage."]
            ]
        };

        for (const [from, to] of (swaps[code] || [])) html = html.replace(from, to);
    }

    if (F["nonchanLeft"]) {
        if (code === "B1") {
            html = html.replace(
                "while Mifuyu, Non-chan, and Hazuki clap and crowd around the desk.",
                "while Mifuyu and Hazuki clap and crowd around the desk—though Non-chan's empty seat still lingers after your chat with Moheiji."
            );

            html = html.replace(
                "Mifuyu, Non-chan, and Hazuki clap and crowd around the desk,",
                "Mifuyu and Hazuki clap and crowd around the desk,"
            );
        } else if (code === "C1") {
            html = html.replace(
                "while Mifuyu, Non-chan, Oboro (nearly tackling you in a celebratory hug), and the rest of the team cheer themselves hoarse.",
                "while Mifuyu, Oboro (nearly tackling you in a celebratory hug), and the rest of the team cheer themselves hoarse—even if Non-chan never quite came back after your chat with Moheiji."
            );

            html = html.replace(
                "Mifuyu, Non-chan, Oboro, and the rest of the team",
                "Mifuyu, Oboro, and the rest of the team"
            );
        }
    }

    if (takafujiState.Satsuki >= 4) {
        if (code === "A3") {
            html = html.replace(
                "Without Mouri's backing or a strong voter mandate to fall back on, the CRC's future is left exposed to the incoming administration.",
                "Without Mouri's backing or a strong voter mandate to fall back on, the CRC should have been first on the chopping block—yet a week later, a quiet Treasury memo signed by Shinonome Satsuki grants the club a formal probation waiver for the coming year."
            );
        } else if (code === "B3") {
            html = html.replace(
                "Meanwhile, the CRC's future is left in the hands of whoever won the Presidency, and without a strong vote share, you have little leverage to push back.",
                "Without a strong vote share, you expected the CRC to be first on the chopping block—yet a week later, a crisp Treasury memo from Shinonome Satsuki quietly clears the club through next year's audits."
            );
        } else if (code === "D3") {
            html = html.replace(
                "The race is over, the CRC is left hoping for leniency from the new council, and your leverage is gone.",
                "The race is over and your leverage is gone—yet a week later, a quiet Treasury audit exemption bearing Shinonome Satsuki's seal ensures the CRC survives intact for next year anyway."
            );
        } else if (["C3", "E3", "Z1", "Z2", "Z3"].includes(code)) {
            html += "<p>A week later, an unexpected notice from the Treasury lands in the CRC mailbox bearing Shinonome Satsuki's seal: citing the club's conduct and community standing, the Treasury has cleared the CRC's charter and budget through next year's audits.</p>";
        } else if (["A2", "B2", "C2", "D2", "E2"].includes(code)) {
            html += "<p>Better still, a quiet follow-up memo from Shinonome Satsuki's desk confirms the Treasury won't drag its feet on the paperwork—guaranteeing the CRC clears next year's audits without a hitch.</p>";
        }
    }

    return html;
}

function syncCandidateEndingMessages() {
    const cands = campaignTrail_temp.candidate_json || [];

    const yuuki = cands.find(c => c.pk === 1001);
    if (!yuuki) return;

    if (takafujiState.forcedEnding && takafujiEndings[takafujiState.forcedEnding]) {
        const html = formatYuukiEndingHtml(takafujiState.forcedEnding);

        yuuki.fields.electoral_victory_message      = html;
        yuuki.fields.electoral_loss_message         = html;
        yuuki.fields.no_electoral_majority_message  = html;

        return;
    }

    const r     = ["A", "B", "C", "D", "E"].includes(takafujiState.Route) ? takafujiState.Route : "B";
    const e1    = formatYuukiEndingHtml(r + "1");
    const e2    = formatYuukiEndingHtml(r + "2");
    const e3    = formatYuukiEndingHtml(r + "3");

    yuuki.fields.electoral_victory_message      = e1;
    yuuki.fields.no_electoral_majority_message  = e2;
    yuuki.fields.electoral_loss_message         = e3;
}

function choiceAllowed(cond, choiceText) {
    if (!cond) return true;
    const c = cond.trim();

    if (c === "Route = B")      return takafujiState.Route === "B" || (takafujiState.Route === "D" && !(takafujiState.flags && takafujiState.flags["mouriRejected"]));
    if (c === "Route = A")      return takafujiState.Route === "A";
    if (c === "Route = A, B")   return takafujiState.Route === "A" || takafujiState.Route === "B" || (takafujiState.Route === "D" && !(takafujiState.flags && (takafujiState.flags["mouriRejected"] || takafujiState.flags["Q33-3BCD-3"])));

    if (c === "Still a member") {
        const F = takafujiState.flags || {};

        if (takafujiState.Route === "E" && !(takafujiState.currentQid === "Q39(BC/E-Alt)" && F["Q37E-3"])) return false;
        if (takafujiState.CRC   <=  -50 && !(takafujiState.currentQid === "Q39(BC/E-Alt)" && F["Q37E-3"])) return false;

        const txt = choiceText || "";
        if (txt.includes("Chisato") && takafujiState.Chisato <= -50 && !F["chisatoReconciled"]) return false;

        return true;
    }

    if (c === "Q37E-1") return !!takafujiState.flags["Q37E-1"];
    if (c === "Q37E-2") return !!takafujiState.flags["Q37E-2"];
    if (c === "Q37E-3") return !!takafujiState.flags["Q37E-3"];

    return true;
}

function resolveOutcome(choice) {
    const outs = choice.outcomes || [];
    if (outs.length <= 1) return outs[0] || {feedback: "", effects: []};

    if (outs.every(o => /^\d+%$/.test((o.cond || "").trim()))) {
        const roll  = Math.random() * 100;
        let acc     = 0;

        for (const o of outs) {
            acc += parseInt(o.cond.trim(), 10);
            if (roll < acc) return o;
        }

        return outs[outs.length - 1];
    }

    for (const o of outs) {
        const c = (o.cond || "").trim();
        if (!c) return o;

        if (c === "(Route = B)"     && takafujiState.Route ===  "B")                            return o;
        if (c === "(Route = C)"     && takafujiState.Route ===  "C")                            return o;
        if (c === "(Route = D)"     && takafujiState.Route ===  "D")                            return o;
        if (c === "(Q30-1)"         && takafujiState.flags["Q30-1"])                            return o;
        if (c === "Q14BCD-3"        && takafujiState.flags["Q14BCD-3"])                         return o;
        if (c === "Q14A-3"          && takafujiState.flags["Q14A-3"])                           return o;
        if (c === "Q38E-1"          && takafujiState.flags["Q38E-1"])                           return o;
        if (c === "Q38E-2"          && takafujiState.flags["Q38E-2"])                           return o;
        if (c === "[Mouri >= 1]"    && takafujiState.Mouri >=   1)                              return o;
        if (c === "[Mouri < 1]"     && takafujiState.Mouri <    1)                              return o;
        if (c === "[Poise >= 3]"    && takafujiState.Poise >=   3)                              return o;
        if (c === "[Poise 0..2]"    && takafujiState.Poise >=   0 && takafujiState.Poise <= 2)  return o;
        if (c === "[Poise < 0]"     && takafujiState.Poise <    0)                              return o;
        if (c === "[Poise < 3]"     && takafujiState.Poise <    3)                              return o;

        const mGate = c.match(/^\[(.+),\s*else\s*(\d+)%\]$/);

        if (mGate) {
            const expr  = mGate[1];
            const pct   = parseInt(mGate[2], 10);
            let pass    = false;

            if      (expr.includes("Poise >= 3 or CRC >= 4"))   pass = takafujiState.Poise      >= 3 || takafujiState.CRC >= 4;
            else if (expr.includes("Poise >= 1 or CRC >= 2"))   pass = takafujiState.Poise      >= 1 || takafujiState.CRC >= 2;
            else if (expr.includes("Poise >= 4 or CRC >= 5"))   pass = takafujiState.Poise      >= 4 || takafujiState.CRC >= 5;
            else if (expr.includes("Poise >= 2 or CRC >= 2"))   pass = takafujiState.Poise      >= 2 || takafujiState.CRC >= 2;
            else if (expr === "Poise >= 2")                     pass = takafujiState.Poise      >= 2;
            else if (expr === "Poise >= 4")                     pass = takafujiState.Poise      >= 4;
            else if (expr === "Chisato >= 3")                   pass = takafujiState.Chisato    >= 3;
            else if (expr === "CRC >= 3")                       pass = takafujiState.CRC        >= 3;
            else if (expr === "CRC >= 5")                       pass = takafujiState.CRC        >= 5;

            if (pass || Math.random() * 100 < pct) return o;
        }

        const mPct = c.match(/^(\d+)%$/);

        if (mPct && Math.random() * 100 < parseInt(mPct[1], 10))    return o;
        if (c === "Else" || c === "[Fail]")                         return o;
    }

    return outs[outs.length - 1];
}

function applyEffects(effects) {
    for (const eff of effects || []) {
        const {var: v, op, val} = eff;

        if (op === "ending") {
            if (["Z1", "Z2", "Z3"].includes(val)) takafujiState.forcedEnding = val;
            continue;
        }

        if      (v === "Route")                                                                     takafujiState.Route = val;
        else if (["Eighty", "Mouri", "CRC", "Chisato", "Budget", "Poise", "Satsuki"].includes(v))   takafujiState[v] = op === "set" ? val : (takafujiState[v] || 0) + val;
        else if (v === "Poll") {
            if (val <= -50) zeroCandidate(1001);
            else {
                const R = takafujiState.Route;
                let step;

                if (!takafujiState.primaryPassed) {
                    if (val > 0) {
                        const routeGain = R === "A" ? 1.25 : (R === "B" ? 1.00 : (R === "D" ? 0.90 : 0.78));
                        step            = val * 0.015 * routeGain;
                    } else {
                        const negScale  = R === "C" ? 0.028 : 0.024;
                        step            = val * negScale;
                    }
                } else {
                    if (val > 0) {
                        const routeGain = R === "A" ? 1.05 : (R === "B" ? 1.00 : (R === "D" ? 0.95 : (R === "C" ? 0.90 : 1.00)));
                        step            = val * 0.028 * routeGain;
                    } else step         = val * 0.048;
                }

                const b          = Math.max(0, Math.min(4, Number(takafujiState.Budget) || 0));
                const budgetMult = val > 0 ? (1 + (b - 1) * 0.12) : (1 - (b - 1) * 0.06);

                adjustGlobal(1001, step * budgetMult);
            }
        } else if (v === "MoheijiPoll") {
            if (val <= -50) zeroCandidate   (1003);
            else            adjustGlobal    (1003, val * 0.035);
        } else if (v === "SatsukiPoll") {
            if (val <= -50) zeroCandidate   (1002);
            else            adjustGlobal    (1002, val * 0.050);
        }
    }

    let mouriDropped = false;

    if ((takafujiState.Route === "A" || takafujiState.Route === "B" || (takafujiState.Route === "D" && !(takafujiState.flags && takafujiState.flags["mouriRejected"]))) && takafujiState.Mouri <= -4) {
        takafujiState.Route     = "C";
        takafujiState.Budget    = Math.min(takafujiState.Budget, 1);
        mouriDropped            = true;

        if (typeof window !== "undefined" && typeof window.takafujiUnlockAchievement === "function") window.takafujiUnlockAchievement("Biting the Hand");
    }

    syncCandidateEndingMessages();
    return mouriDropped;
}

function nextYuukiQuestionId(curQid, choiceIdx) {
    const R = takafujiState.Route;
    const F = takafujiState.flags;

    if (curQid === "Q01") return "Q02";
    if (curQid === "Q02") return "Q03";
    if (curQid === "Q03") return "Q04";
    if (curQid === "Q04") return "Q05";
    if (curQid === "Q05") return "Q06";
    if (curQid === "Q06") return "Q07";
    if (curQid === "Q07") return "Q08";
    if (curQid === "Q08") return R === "A" ? "Q09A" : (R === "B" ? "Q09B" : "Q09C");

    function unlockYuukiVisits() {
        if (campaignTrail_temp.election_json && campaignTrail_temp.election_json[0] && campaignTrail_temp.election_json[0].fields) {
            campaignTrail_temp.election_json[0].fields.has_visits = 1;
        }
    }

    if (curQid === "Q09A") {
        unlockYuukiVisits();
        return "Q10A";
    }

    if (curQid === "Q09B") {
        if (choiceIdx === 3) {
            unlockYuukiVisits();
            return "Q10BC";
        }

        return "Q09-2B";
    }

    if (curQid === "Q09-2B" || curQid === "Q09C") {
        unlockYuukiVisits();
        return "Q10BC";
    }

    if (curQid === "Q10A"   || curQid === "Q10BC")      return "Q11";
    if (curQid === "Q11")                               return "Q12";
    if (curQid === "Q12")                               return R === "A"                            ? "Q13A"    : "Q13BCD";
    if (curQid === "Q13A")                              return "Q14A";
    if (curQid === "Q13BCD")                            return "Q14BCD";
    if (curQid === "Q14A"   || curQid === "Q14BCD")     return "Q15";
    if (curQid === "Q15")                               return getCandidatePopularShare(1001) >= 5  ? "Q16"     : "Q16-Alt";
    if (curQid === "Q16"    || curQid === "Q16-Alt")    return "Q17";
    if (curQid === "Q17")                               return null;

    if (curQid === "Q18A") {
        zeroCandidate(1004);
        return R !== "C" ? "Q19A" : "Q19C";
    }

    if (curQid === "Q18BD") {
        if (R === "C") {
            zeroCandidate(1004);
            return "Q19C";
        }

        return "Q19BD";
    }

    if (curQid === "Q18C") {
        zeroCandidate(1004);
        return "Q19C";
    }

    if (curQid === "Q19A" || curQid === "Q19BD") {
        zeroCandidate(1004);
        return "Q20";
    }

    if (curQid === "Q19C")  return "Q20";
    if (curQid === "Q20")   return "Q21";
    if (curQid === "Q21")   return "Q22";
    if (curQid === "Q22")   return choiceIdx === 3 ? "Q22-3" : "Q23";
    if (curQid === "Q22-3") return "Q23";
    if (curQid === "Q23")   return "Q24";
    if (curQid === "Q24")   return "Q25";
    if (curQid === "Q25")   return "Q26";
    if (curQid === "Q26")   return "Q27";
    if (curQid === "Q27")   return "Q28";
    if (curQid === "Q28")   return "Q29";
    if (curQid === "Q29")   return "Q30";

    if (curQid === "Q30") {
        if (choiceIdx === 1) {
            F["Q30-1"] = true;
            return "Q30-1";
        }

        return R === "A" ? "Q31A" : "Q31BCD";
    }

    if (curQid === "Q30-1"  || curQid === "Q31A"        || curQid === "Q31BCD")     return "Q32";
    if (curQid === "Q32")                                                           return R === "A" ? "Q33A" : (R === "E" ? "Q33E" : "Q33BCD");
    if (curQid === "Q33A"   || curQid === "Q33-1BCD"    || curQid === "Q33-3BCD")   return "Q34ABCD";
    if (curQid === "Q33E")                                                          return "Q34(-1ABCD/E)";

    if (curQid === "Q33BCD") {
        if (choiceIdx === 1 && choiceAllowed("Still a member", "Chisato"))  return "Q33-1BCD";
        if (choiceIdx === 3 && R === "D")                                   return "Q33-3BCD";

        return "Q34ABCD";
    }

    if (curQid === "Q34ABCD") {
        if (choiceIdx === 1) return "Q34(-1ABCD/E)";
        if (choiceIdx === 2) return "Q34-2ABCD";

        return "Q34-3ABCD";
    }

    if (curQid === "Q34(-1ABCD/E)" || curQid === "Q34-2ABCD" || curQid === "Q34-3ABCD") return "Q35";

    if (curQid === "Q35") {
        if (R === "E")                              return "Q36E";
        if (R !== "A" && takafujiState.Eighty > 0)  return "Q36BCD-Alt";

        return "Q36ABCD";
    }

    if (curQid === "Q36ABCD") return "Q37ABCD";

    if (curQid === "Q36BCD-Alt") {
        if (choiceIdx === 4) {
            F["Q36BCD-Alt-4"] = true;
            return "Q37ABCD";
        }

        return "Q37BCD-Alt";
    }

    if (curQid === "Q36E")                                  return "Q37E";
    if (curQid === "Q37ABCD" || curQid === "Q37BCD-Alt")    return "Q38ABCD";
    if (curQid === "Q37E")                                  return choiceIdx === 3 ? "Q38E-Alt" : "Q38E";

    if (curQid === "Q38ABCD") {
        if (R === "A" || R === "D")                                                 return "Q39AD";
        if (takafujiState.Eighty > 0 && !F["Q36BCD-Alt-4"] && !F["Q37BCD-Alt-4"])   return "Q39BC-Alt";

        return "Q39(BC/E-Alt)";
    }

    if (curQid === "Q38E")                              return "Q39E";
    if (curQid === "Q38E-Alt")                          return "Q39(BC/E-Alt)";
    if (curQid === "Q39AD" || curQid === "Q39BC-Alt")   return "Q40ABCD";
    if (curQid === "Q39(BC/E-Alt)")                     return R === "E" ? "Q40E" : "Q40ABCD";
    if (curQid === "Q39E")                              return "Q40E";

    return null;
}

function injectQuestionIntoSlot(slotIdx, qid) {
    const q = takafujiBank[qid];
    if (!q) return;

    let promptText  = (takafujiState.ayamePassed && q.prompt_two_ind) ? q.prompt_two_ind : q.prompt;
    const F         = takafujiState.flags || {};

    if (qid === "Q13A" && F["Q09A-3"]) {
        promptText = promptText.replace(
            "two uniformed members from Security enter the CRC room carrying heavy equipment crates. They politely inform you that per Mouri's directive,",
            "two uniformed members from Security knock politely outside the CRC door, leaving heavy equipment crates in the hallway in deference to your earlier boundary. They inform you that per Mouri's directive,"
        );
    }

    if (qid === "Q18BD" && takafujiState.Route === "D" && F["mouriRejected"]) {
        promptText = promptText.replace(
            "Mouri texts Chisato asking for a quick, late-night strategy check-in.",
            "Mouri texts Chisato out of the blue asking for a quick, late-night word."
        );
    }

    if (qid === "Q19A" && !takafujiState.ayamePassed) {
        promptText = promptText.replace(
            'news breaks that Ayame has been disqualified for "procedural violations."',
            "news breaks that Security has quietly disciplined several Katagiri officers tied to Ayame's failed spoiler run."
        );
    }

    if (qid === "Q19C"  && takafujiState.ayamePassed)   promptText = "Overnight, word spreads that Security quietly disqualified Ayame over procedural violations—leaving a clean three-way race. " + promptText;
    if (qid === "Q23"   && takafujiState.Route === "D") promptText = "Earlier that afternoon, you caught Michiru sitting alone by the dorm wall quietly playing a single repetitive melody on her worn harmonica—flinching when a passing senior shouted before slipping back into her usual blank mask. Back in HQ, " + promptText.charAt(0).toLowerCase() + promptText.slice(1);

    if (qid === "Q26" && takafujiState.Budget >= 3) {
        promptText = promptText.replace(
            "your team sets up a makeshift stage at the park near the Metro Station—a strategic bottleneck to catch spillover from Satsuki and Moheiji's bigger, well-funded rallies.",
            "your team sets up a proper stage at the park near the Metro Station—a strategic bottleneck to go toe-to-toe with Satsuki and Moheiji's rallies."
        );
    }

    if (qid === "Q32" && takafujiState.Route === "E") {
        promptText = promptText.replace(
            "Oboro had the period right before lunch off, so you tasked him with claiming the prime campaign spot right outside the Metro Station to hand out Yaoi Sticks. However, someone beat him to the punch—a FinAid worker handing out flyers for Satsuki's campaign.",
            "With most of your volunteers gone after your deal with Moheiji, you head out during your free period to claim the prime campaign spot outside the Metro Station yourself. However, someone beat you to the punch—a FinAid worker handing out flyers for Satsuki's campaign."
        );
    }

    if (qid === "Q35" && takafujiState.Route === "E") {
        promptText = promptText.replace(
            "You need to deploy your own team to make sure your performance gets fair play. How do you coordinate your surrogates?",
            "With your team gone, you're on your own to make sure your performance gets fair play. How do you handle the spin room?"
        );
    }

    if (qid === "Q36ABCD") {
        const yShare    = getCandidatePopularShare(1001);
        const topOther  = Math.max(getCandidatePopularShare(1002), getCandidatePopularShare(1003));

        if (yShare >= topOther + 3) {
            promptText = promptText.replace(
                "Your campaign is hovering right on the edge of a breakthrough,",
                "Your campaign is holding a surprising lead heading into the final stretch,"
            );
        } else if (yShare < topOther - 8) {
            promptText = promptText.replace(
                "Your campaign is hovering right on the edge of a breakthrough,",
                "Your campaign still faces an uphill climb in the numbers,"
            );
        }
    }

    if (qid === "Q38ABCD" && takafujiState.Route === "D" && takafujiState.Eighty > 0 && !F["Q36BCD-Alt-4"] && !F["Q37BCD-Alt-4"]) {
        promptText = "Earlier that afternoon, Security quietly brings the Takos shopkeeper in for questioning over the firework incident, putting the vendor threat to rest. " + promptText;
    }

    if (qid === "Q38E") {
        if (!F["reijiJoined"]) {
            promptText = promptText.replace(
                "Non-chan quit, Reiji and Ariake disbanded your Supporters' Association, and the energy from the Primary is gone.",
                "Non-chan quit, the club's momentum collapsed, and the energy from the Primary is gone."
            );
        }

        if (takafujiState.Chisato <= -50) {
            promptText = promptText.replace(
                "You find Chisato sitting alone at her desk in the dim light.",
                "Even after quitting as your campaign manager, Chisato still stopped by the empty clubroom, sitting alone at her desk in the dim light."
            );
        }
    }

    if (qid === "Q38E-Alt" && takafujiState.Chisato <= -50) {
        promptText = promptText.replace(
            "Chisato sits near the door, holding a single cardboard box of club items, her eyes red from fighting back tears.",
            "Even after quitting as your campaign manager, Chisato still came by to salvage the club's things—sitting near the door with a single cardboard box, her eyes red from fighting back tears."
        );
    }

    if (qid === "Q40ABCD" && takafujiState.seenQids && takafujiState.seenQids["Q39(BC/E-Alt)"]) {
        promptText = promptText.replace(
            "Thanks to the Election Committee delaying your speech for ten agonizing minutes, the stage is still live. Just as the moderator raises a hand to close the program, the doors at the back of the Main Hall burst open. Thousands of stunned eyes turn toward you—your uniform is rumpled, your breath is ragged, yet you stride straight up to the microphone.",
            "After slipping past General Affairs' lobby stall with seconds to spare, you stride out onto the stage just before the moderator can close the program. Thousands of eyes turn toward you as you catch your breath and step up to the microphone."
        );
    }

    if (qid === "Q40E" && F["Q37E-3"]) {
        promptText = promptText.replace(
            "Moheiji watches expectantly from the wings, tilting his mask with a warm, confident nod.",
            "Moheiji watches coolly from the wings, his mask tilted in wary silence after his marshals failed to keep you off the stage."
        );
    }

    if (!campaignTrail_temp.questions_json[slotIdx]) {
        campaignTrail_temp.questions_json.push({
            model   : "campaign_trail.question",
            pk      : 1001 + slotIdx,
            fields  : {priority: slotIdx, description: promptText, likelihood: 1.0}
        });

        campaignTrail_temp.global_parameter_json[0].fields.question_count = campaignTrail_temp.questions_json.length;
    }

    const qObj  = campaignTrail_temp.questions_json[slotIdx];
    const qPk   = qObj.pk;

    qObj.fields.description         = promptText;
    campaignTrail_temp.answers_json = campaignTrail_temp.answers_json.filter(a => a.fields.question !== qPk);
    const validChoices              = q.choices.filter(ch => choiceAllowed(ch.cond, ch.text));

    for (const ch of validChoices) {
        const aPk           = takafujiState.nextAnswerPk++;
        const rawOut        = resolveOutcome(ch);
        const previewOut    = {cond: rawOut.cond, feedback: rawOut.feedback || "", effects: rawOut.effects || []};
        let chText          = ch.text;

        if (qid === "Q18A" && !takafujiState.ayamePassed && ch.index === 1) {
            previewOut.feedback = previewOut.feedback.replace("moves to clear Ayame off the board", "moves to discipline the rogue Katagiri officers");
        }

        if (qid === "Q19A" && !takafujiState.ayamePassed) {
            if (ch.index === 1) previewOut.feedback = previewOut.feedback.replace("defending a rival's convenient disqualification", "defending Mouri's internal housecleaning");
            if (ch.index === 3) chText              = "Express quiet sympathy for the student volunteers caught in Security's internal power struggle";
        }

        if (qid === "Q18BD" && takafujiState.Route === "D" && F["mouriRejected"] && ch.index === 1) {
            chText              = "Let her go. If Security's already been tailing us, we can't afford to ignore what Mouri knows";
            previewOut.feedback = previewOut.feedback.replace("keeps Security's support warm and reliable", "keeps an uneasy line open with Security");
        }

        if (qid === "Q19BD") {
            if (!takafujiState  .ayamePassed && ch.index    === 1)                      previewOut.feedback = previewOut.feedback.replace("Within hours, Security moves to sideline Ayame. It clears the Runoff field,", "Within hours, Security quietly disciplines the Katagiri officers behind the failed spoiler run,");
            if (takafujiState   .ayamePassed && (ch.index   === 2 || ch.index === 3))   previewOut.feedback = (previewOut.feedback || "").trim() + " Overnight, Security quietly disqualifies Ayame on procedural grounds anyway, leaving a clean three-way Runoff.";

            if (takafujiState.Route === "D" && F["mouriRejected"]) {
                if (ch.index === 1) previewOut.feedback = previewOut.feedback.replace("rather than blowing up the partnership", "rather than picking a fight with Security");

                if (ch.index === 2) {
                    chText              = chText.replace("demand full control over our campaign strategy and access to Security's resources without strings", "demand access to Security's printing and logistical network without strings");
                    previewOut.feedback = previewOut.feedback.replace("he concedes full operational control and opens", "he concedes and opens");
                }

                if (ch.index === 3) previewOut.feedback = previewOut.feedback.replace("losing Security's backing leaves your team", "cutting off Security's informal channel leaves your team");
            }
        }

        if (qid === "Q19C"  && !F["mouriRejected"]          && ch.index === 1) previewOut.feedback = previewOut.feedback.replace("Reminding her why you turned Mouri down",                                                         "Reminding her why you walked away from Mouri");
        if (qid === "Q28"   && takafujiState.Chisato <= -50 && ch.index === 3) previewOut.feedback = previewOut.feedback.replace(", and Chisato shifts uneasily, remembering her father's bitter falling out with Takos' founder",  "");

        if (qid === "Q30" && (takafujiState.Route === "C" || (takafujiState.Route === "D" && F["mouriRejected"])) && ch.index === 1) previewOut.feedback = previewOut.feedback
            .replace("while Mouri calmly tears the proposal apart in private—pointing out", "while Security's office issues a dry, pointed memo tearing the proposal apart—noting")
            .replace("Mouri is livid",                                                      "Security is livid");

        if (qid === "Q31BCD") {
            if (!F["reijiJoined"] && ch.index === 2) {
                chText = chText.replace(
                    "Meet with Reiji, Ariake, and the other volunteer leaders privately",
                    "Meet with your remaining club allies and volunteer leads privately"
                );
            }

            if (takafujiState.Eighty > 0 && ch.index === 3) {
                chText = chText.replace(
                    "Counter his pitch by promising to abolish the 80% Rule so clubs can spend their budgets off-campus freely",
                    "Double down on your Town Hall pledge to abolish the 80% Rule so clubs can spend their budgets off-campus freely"
                );

                previewOut.feedback = previewOut.feedback.replace(
                    "Creative clubs love the idea of open-market shopping, yet you've just crossed a major line with Mouri.",
                    "Creative clubs rally behind your doubled-down pledge for open-market shopping, but seeing you actually mean it is the final straw for Mouri."
                );
            }

            if ((takafujiState.Route === "C" || (takafujiState.Route === "D" && F["mouriRejected"])) && ch.index === 3) {
                previewOut.feedback = "Creative clubs love the idea of open-market shopping, and without Security backing to lose, Mouri can only watch coolly from the sidelines—even as the 80% Rule ties directly into Takos' exclusive campus contract.";
                previewOut.effects  = previewOut.effects.filter(e => e.var !== "Route" && e.var !== "Budget" && e.var !== "Mouri");
            }
        }

        if (qid === "Q33A" && !(takafujiState.seenQids && takafujiState.seenQids["Q10A"]) && ch.index === 2) {
            previewOut.feedback = "You invite Michiru out into town for lunch, giving her a quiet break from the Security-backed campaign buzz. Away from campus, her stiff, deadpan posture softens a notch—she still keeps her guard up, yet offers a rare, quiet word of thanks, making for a calm afternoon that builds trust all around";
        }

        if (qid === "Q32" && takafujiState.Route === "E") {
            if (ch.index === 2) previewOut.feedback = previewOut.feedback.replace("Your clubmates are glad to get the spot,",                       "You get the prime spot,");
            if (ch.index === 4) previewOut.feedback = previewOut.feedback.replace("frustrates your volunteers and trims your polling slightly,",    "trims your visibility and polling slightly,");
        }

        if (qid === "Q33BCD" && takafujiState.Chisato <= -50 && ch.index === 2) {
            previewOut.feedback = previewOut.feedback.replace(
                "With a gentle, bittersweet smile, she quietly urges you to keep looking out for Chisato, leaving her own unspoken feelings tucked neatly behind her loyalty.",
                "With a gentle, bittersweet smile, she quietly urges you to make things right with Chisato when the dust settles, leaving her own unspoken feelings tucked neatly behind her loyalty."
            );
        }

        if (qid === "Q33BCD" && takafujiState.answeredChoices && takafujiState.answeredChoices["Q30-1-3"] && ch.index === 4) {
            previewOut.feedback = "You and Isara spend the entire day making the rounds with your shaken clubmates and volunteers to own up to the HR blunder, apologize directly, and clear the air. Seeing you swallow your pride alongside Isara's quiet sincerity gradually melts the lingering tension in HQ. By sunset, the whole team is back on the same page, pulling your campaign back from the brink";
        }

        if (qid === "Q33BCD" && takafujiState.Route !== "D" && ch.index === 3) {
            previewOut.feedback = previewOut.feedback.replace(
                "As you get back to the CRC room at dusk, she finally confesses something to you...",
                "As you get back to the CRC room at dusk, she offers a quiet nod and slips away before you can ask what's on her mind."
            );

            previewOut.effects = [{var: "CRC", op: "add", val: 1}, {var: "Poise", op: "add", val: 1}];
        }

        if (qid === "Q33-3BCD") {
            if (F["mouriRejected"] && ch.index === 1) {
                previewOut.feedback = previewOut.feedback.replace(
                    "Security immediately pulls back and leaves your campaign to fight on a shoestring budget",
                    "Security tightens the screws on your permits and leaves your campaign fighting uphill on its own"
                );

                previewOut.effects = previewOut.effects.filter(e => e.var !== "Budget");
            }

            if (takafujiState.Chisato <= -50 && ch.index === 2) {
                previewOut.feedback = previewOut.feedback.replace("strains your bond with Chisato and the club", "strains your bond with the rest of the club");
            }
        }

        if (qid === "Q34-2ABCD" && !(takafujiState.seenQids && (takafujiState.seenQids["Q31A"] || takafujiState.seenQids["Q31BCD"])) && ch.index === 1) {
            chText = chText.replace(
                "quietly dangles inflated budgets to poach club volunteers behind closed doors?",
                "quietly dangles inflated budgets and backroom favors to buy club support behind closed doors?"
            );
        }

        if (qid === "Q34(-1ABCD/E)" && takafujiState.Eighty > 0 && ch.index === 3) {
            previewOut.feedback = previewOut.feedback.replace(
                "putting the 80% Rule firmly on the record",
                "putting the 80% Rule back under the spotlight"
            );
        }

        if (qid === "Q35" && takafujiState.Route === "E"  && ch.index === 3) previewOut.feedback = previewOut.feedback.replace("You lead your team out the back exit,", "You slip out the back exit alone,");

        if (qid === "Q38ABCD" && takafujiState.Chisato <= -50 && ch.index === 2) {
            previewOut.feedback = previewOut.feedback.replace(
                ", while Chisato hovers anxiously by the doorway in case the midnight stress gets to Mifuyu's fragile health",
                ", pushing through visible fatigue despite her fragile health"
            );
        }

        if (qid === "Q38E" && F["Q37E-2"] && ch.index === 1) chText = "Keep her in the dark and play the sellout: tell her principles don't save club budgets, leverage does";

        if (qid === "Q38E-Alt" && takafujiState.Chisato <= -50) {
            if (ch.index === 2) previewOut.feedback = previewOut.feedback.replace("before Chisato gently pulls you away to save your voice for tomorrow",                   "before Chisato quietly tells you to save your voice for tomorrow");
            if (ch.index === 3) previewOut.feedback = previewOut.feedback.replace("and Chisato quietly wraps an arm around your shoulder as club spirits and momentum sag", "and Chisato watches in quiet, tired silence from beside her cardboard box as your remaining momentum sags");
        }

        campaignTrail_temp.answers_json.push({
            model   : "campaign_trail.answer",
            pk      : aPk,
            fields  : {question: qPk, description: chText, _takafujiChoiceIndex: ch.index, _takafujiResolvedOutcome: previewOut}
        });

        if ((previewOut.feedback || "").trim()) campaignTrail_temp.answer_feedback_json.push({
            model   : "campaign_trail.answer_feedback",
            pk      : takafujiState.nextFbPk++,
            fields  : {answer: aPk, candidate: 1001, answer_feedback: previewOut.feedback}
        });

        for (const eff of previewOut.effects || []) {
            if (eff.op === "add" && ISSUE_KEY_TO_PK[eff.var]) {
                campaignTrail_temp.answer_score_issue_json.push({
                    model   : "campaign_trail.answer_score_issue",
                    pk      : takafujiState.nextSiPk++,
                    fields  : {
                        answer              : aPk,
                        issue               : ISSUE_KEY_TO_PK[eff.var],
                        issue_score         : Math.max(-1,  Math.min(1, +(eff.val * 0.25)   .toFixed(3))),
                        issue_importance    : Math.min(3,   +(Math.abs(eff.val) * 0.6)      .toFixed(2))
                    }
                });
            }
        }
    }
}

function computePrimaryVoteTotals() {
    const votesByCand   = {1001: 0, 1002: 0, 1003: 0, 1004: 0, 1005: 0};
    let totalVotes      = 0;

    if (Array.isArray(campaignTrail_temp.final_state_results) && campaignTrail_temp.final_state_results.length) {
        for (const st of campaignTrail_temp.final_state_results) {
            for (const r of (st.result || [])) {
                const pk        =   Number(r.candidate);
                const v         =   Number(r.votes)     || 0;
                votesByCand[pk] =   (votesByCand[pk]    || 0) + v;
                totalVotes      +=  v;
            }
        }
    }

    if (totalVotes <= 0) {
        totalVotes = 6000;
        for (const pk of [1001, 1002, 1003, 1004, 1005]) votesByCand[pk] = Math.round((getCandidatePopularShare(pk) / 100) * totalVotes);
    }

    const shareByCand = {};
    for (const pk of [1001, 1002, 1003, 1004, 1005]) shareByCand[pk] = totalVotes > 0 ? ((votesByCand[pk] || 0) / totalVotes) * 100 : 0;

    return {votesByCand, totalVotes, shareByCand};
}

function finalizeTakafujiPrimary() {
    if (!takafujiState.primaryActive || takafujiState.primaryResolved) return;

    takafujiState.primaryResolved                   = true;
    takafujiState.primaryActive                     = false;
    const {votesByCand, totalVotes, shareByCand}    = computePrimaryVoteTotals();
    const R                                         = takafujiState.Route;

    const majorityMap = [
        [1002, "PS"],
        [1003, "PM"],
        [1001, "PY"],
        [1004, "PK"]
    ];

    let majorityEnding = null;

    for (const [pk, code] of majorityMap) {
        if (totalVotes > 0 && (votesByCand[pk] || 0) > totalVotes / 2) {
            majorityEnding = code;
            break;
        }
    }

    const satsukiPassed = (shareByCand[1002] || 0) >= 10;
    const moheijiPassed = (shareByCand[1003] || 0) >= 10;
    const yuukiPassed   = (shareByCand[1001] || 0) >= 10;
    const ayamePassed   = (shareByCand[1004] || 0) >= 10;

    if (majorityEnding) {
        takafujiState.forcedEnding = majorityEnding;
        syncCandidateEndingMessages();
        campaignTrail_temp.global_parameter_json[0].fields.question_count = takafujiState.slot;

        return;
    }

    if (!satsukiPassed || !moheijiPassed) {
        takafujiState.forcedEnding = "PX";
        syncCandidateEndingMessages();
        campaignTrail_temp.global_parameter_json[0].fields.question_count = takafujiState.slot;

        return;
    }

    if (!yuukiPassed) {
        takafujiState.forcedEnding = "P" + (["A", "B", "C", "D"].includes(R) ? R : "C");
        syncCandidateEndingMessages();
        campaignTrail_temp.global_parameter_json[0].fields.question_count = takafujiState.slot;

        return;
    }

    takafujiState.primaryPassed = true;
    if (typeof window !== "undefined" && typeof window.takafujiUnlockAchievement === "function") window.takafujiUnlockAchievement("Past the Line");

    takafujiState.ayamePassed                   = ayamePassed;
    campaignTrail_temp.primary                  = false;
    campaignTrail_temp.primary_code             = null;
    campaignTrail_temp.primary_states           = null;
    campaignTrail_temp.final_state_results      = null;
    campaignTrail_temp.final_overall_results    = null;

    zeroCandidate(1005);
    if (!takafujiState.ayamePassed) zeroCandidate(1004);

    adjustGlobal(1001, takafujiState.ayamePassed ? 0.05 : 0.14);

    const nextQid = R === "A" ? "Q18A" : (R === "C" ? "Q18C" : "Q18BD");
    if (takafujiState.slot >= campaignTrail_temp.global_parameter_json[0].fields.question_count) campaignTrail_temp.global_parameter_json[0].fields.question_count = takafujiState.slot + 1;

    takafujiState.currentQid = nextQid;
    if (takafujiState.seenQids) takafujiState.seenQids[nextQid] = true;
    injectQuestionIntoSlot(takafujiState.slot, nextQid);
    syncCandidateEndingMessages();
}

if (typeof window !== "undefined") window.takafujiFinalizePrimary = finalizeTakafujiPrimary;

if (typeof document !== "undefined") {
    if (typeof window !== "undefined" && window._takafujiPrimaryClickHandler) document.removeEventListener("click", window._takafujiPrimaryClickHandler, true);

    const primaryClickHandler = function (ev) {
        if (!takafujiState.primaryActive || takafujiState.primaryResolved) return;

        const btn = ev.target && ev.target.closest ? ev.target.closest("#final_result_button, #overlay_result_button") : null;
        if (btn) finalizeTakafujiPrimary();
    };

    if (typeof window !== "undefined") window._takafujiPrimaryClickHandler = primaryClickHandler;
    document.addEventListener("click", primaryClickHandler, true);
}

cyoAdventure = function (a) {
    if (takafujiState.primaryActive && !takafujiState.primaryResolved && Array.isArray(campaignTrail_temp.final_state_results) && campaignTrail_temp.final_state_results.length) {
        finalizeTakafujiPrimary();
        return;
    }

    const pa = Array.isArray(campaignTrail_temp.player_answers) ? campaignTrail_temp.player_answers : [];
    if (pa.length && takafujiState.lastProcessedLen >= pa.length) return;

    const ansPk     = pa.length ? Number(pa[pa.length - 1]) : Number(a);
    const ansObj    = campaignTrail_temp.answers_json.find(x => Number(x.pk) === ansPk);

    const q = takafujiBank[takafujiState.currentQid];
    if (!q || !ansObj) return;

    takafujiState.lastProcessedLen = pa.length || (takafujiState.lastProcessedLen + 1);

    const choiceIdx = ansObj.fields._takafujiChoiceIndex || (q.choices.findIndex(ch => ch.text === ansObj.fields.description) + 1);
    const ch        = q.choices.find(c => c.index === choiceIdx) || q.choices[0];

    if (takafujiState.answeredQids)     takafujiState.answeredQids      [takafujiState.currentQid]                      = true;
    if (takafujiState.answeredChoices)  takafujiState.answeredChoices   [takafujiState.currentQid + "-" + choiceIdx]    = true;

    if (takafujiState.currentQid === "Q08"      && choiceIdx === 3)                         takafujiState.flags["mouriRejected"]    = true;
    if (takafujiState.currentQid === "Q09A"     && choiceIdx === 3)                         takafujiState.flags["Q09A-3"]           = true;
    if (takafujiState.currentQid === "Q13BCD"   && (choiceIdx === 1 || choiceIdx === 2))    takafujiState.flags["reijiJoined"]      = true;
    if (takafujiState.currentQid === "Q14A"     && choiceIdx === 3)                         takafujiState.flags["Q14A-3"]           = true;
    if (takafujiState.currentQid === "Q14BCD"   && choiceIdx === 3)                         takafujiState.flags["Q14BCD-3"]         = true;

    const hadMouriBefore = takafujiState.Route === "A" || takafujiState.Route === "B" || (takafujiState.Route === "D" && !takafujiState.flags["mouriRejected"]);

    if (takafujiState.currentQid === "Q19BD"        && choiceIdx === 2) takafujiState.flags["mouriRejected"]        = false;
    if (takafujiState.currentQid === "Q30-1"        && choiceIdx === 2) takafujiState.flags["nonchanLeft"]          = true;
    if (takafujiState.currentQid === "Q33BCD"       && choiceIdx === 4) takafujiState.flags["nonchanLeft"]          = false;
    if (takafujiState.currentQid === "Q33-3BCD"     && choiceIdx === 3) takafujiState.flags["Q33-3BCD-3"]           = true;
    if (takafujiState.currentQid === "Q37BCD-Alt"   && choiceIdx === 4) takafujiState.flags["Q37BCD-Alt-4"]         = true;
    if (takafujiState.currentQid === "Q37E")                            takafujiState.flags["Q37E-" + choiceIdx]    = true;
    if (takafujiState.currentQid === "Q38E")                            takafujiState.flags["Q38E-" + choiceIdx]    = true;

    if (takafujiState.Chisato <= -50 && (
        (takafujiState.currentQid === "Q38E"        && choiceIdx === 2) ||
        (takafujiState.currentQid === "Q38E-Alt"    && choiceIdx === 1) ||
        (takafujiState.currentQid === "Q40E"        && choiceIdx === 2 && takafujiState.flags["Q38E-1"])
    )) takafujiState.flags["chisatoReconciled"] = true;

    const prevRoute = takafujiState.Route;
    const unlockAch = typeof window !== "undefined" && typeof window.takafujiUnlockAchievement === "function" ? window.takafujiUnlockAchievement : null;

    if (unlockAch) {
        if (takafujiState.currentQid === "Q23"      && choiceIdx === 4) unlockAch("Hope and Change");
        if (takafujiState.currentQid === "Q29"      && choiceIdx === 2) unlockAch("Long-Form Audit");
        if (takafujiState.currentQid === "Q33-1BCD" && choiceIdx === 1) unlockAch("Wedding Bells");
    }

    const outcome       = ansObj.fields._takafujiResolvedOutcome || resolveOutcome(ch);
    const mouriDropped  = applyEffects(outcome.effects);

    if (mouriDropped) {
        const dropNote      = "Seeing you clash with him one too many times, Mouri quietly pulls Security's backing and freezes your extra funding—leaving you to finish the campaign on your own.";
        outcome.feedback    = (outcome.feedback || "").trim() ? (outcome.feedback.trim() + " " + dropNote) : dropNote;
    }

    if (unlockAch && hadMouriBefore && takafujiState.Route === "C")                                                                         unlockAch("Biting the Hand");
    if (unlockAch && (prevRoute === "B" || (prevRoute === "D" && !takafujiState.flags["mouriRejected"])) && takafujiState.Route === "A")    unlockAch("Locked Down");

    const fbText    = (outcome.feedback || "").trim();
    const fbRow     = campaignTrail_temp.answer_feedback_json.find(f => Number(f.fields.answer) === ansPk);

    if (fbText) {
        if (fbRow) fbRow.fields.answer_feedback = outcome.feedback;
        else campaignTrail_temp.answer_feedback_json.push({
            model   : "campaign_trail.answer_feedback",
            pk      : takafujiState.nextFbPk++,
            fields  : {answer: ansPk, candidate: 1001, answer_feedback: outcome.feedback}
        });
    } else if (fbRow) campaignTrail_temp.answer_feedback_json = campaignTrail_temp.answer_feedback_json.filter(f => Number(f.fields.answer) !== ansPk);

    if (takafujiState.currentQid === "Q17") {
        const q17Slot               = takafujiState.slot;
        takafujiState.primaryActive = true;

        if (typeof window !== "undefined" && typeof window.takafujiCloseTweetWindow === "function") window.takafujiCloseTweetWindow();

        takafujiState.primaryResolved   =   false;
        takafujiState.slot              +=  1;

        campaignTrail_temp.primary = true;

        campaignTrail_temp.primary_code = [{
            breakQ : q17Slot,
            states : (campaignTrail_temp.states_json || []).map(s => s.pk)
        }];

        return;
    }

    const nextQid       =   nextYuukiQuestionId(takafujiState.currentQid, choiceIdx);
    takafujiState.slot  +=  1;

    if (takafujiState.forcedEnding || !nextQid) {
        syncCandidateEndingMessages();

        campaignTrail_temp.global_parameter_json[0].fields.question_count = takafujiState.slot;
        if (typeof window !== "undefined" && typeof window.takafujiCloseTweetWindow === "function") window.takafujiCloseTweetWindow();

        return;
    }

    if (takafujiState.slot >= campaignTrail_temp.global_parameter_json[0].fields.question_count) campaignTrail_temp.global_parameter_json[0].fields.question_count = takafujiState.slot + 1

    takafujiState.currentQid = nextQid;
    if (takafujiState.seenQids) takafujiState.seenQids[nextQid] = true;

    injectQuestionIntoSlot(takafujiState.slot, nextQid);
    if (typeof window !== "undefined" && typeof window.takafujiRefreshTweetWindow === "function") window.takafujiRefreshTweetWindow();
};

if (typeof window !== "undefined") {
    const YUUKI_VISIT_QIDS = new Set([
        "Q10A",
        "Q10BC",
        "Q12",
        "Q14A",
        "Q14BCD",
        "Q15",
        "Q22",
        "Q24",
        "Q26",
        "Q31A",
        "Q31BCD",
        "Q32",
        "Q34ABCD",
        "Q36ABCD",
        "Q36BCD-Alt",
        "Q36E",
        "Q37ABCD",
        "Q37BCD-Alt",
        "Q37E"
    ]);

    window.takafujiShouldVisitBefore = function (nextQid, prevQid) {
        if (!nextQid)                                           return false;
        if (nextQid === "Q34(-1ABCD/E)" && prevQid === "Q33E")  return true;

        return YUUKI_VISIT_QIDS.has(nextQid);
    };

    window.takafujiSyncCYOA = function () {if (Array.isArray(campaignTrail_temp.player_answers) && campaignTrail_temp.player_answers.length > takafujiState.lastProcessedLen) cyoAdventure()};
}

function resolveYuukiEndingCode(overall_results) {
    if (takafujiState.forcedEnding && takafujiEndings[takafujiState.forcedEnding]) return takafujiState.forcedEnding;

    const sorted    = (overall_results || []).slice().sort((a, b) => (b.popular_votes || 0) - (a.popular_votes || 0));
    const rank      = sorted.findIndex(r => r.candidate === 1001) + 1;
    const place     = rank === 1 ? "1" : (rank === 2 ? "2" : "3");

    return takafujiState.Route + place;
}

function resolveYuukiEnding(overall_results) {
    const code  = resolveYuukiEndingCode(overall_results);
    const end   = takafujiEndings[code] || takafujiEndings["XY"];

    return {title: end.title, html: formatYuukiEndingHtml(code)};
}

function unlockYuukiEndingAchievements(code, overall_results) {
    if (takafujiState.endingAchUnlocked) return;
    takafujiState.endingAchUnlocked = true;

    const unlock = typeof window !== "undefined" && typeof window.takafujiUnlockAchievement === "function" ? window.takafujiUnlockAchievement : null;
    if (!unlock) return;

    const isVeryEasy = Number(campaignTrail_temp.difficulty_level_id) === 1 || Number(campaignTrail_temp.difficulty_level_multiplier) >= 1.15;
    const isVeryHard = Number(campaignTrail_temp.difficulty_level_id) === 5 || Number(campaignTrail_temp.difficulty_level_multiplier) <= 0.85;

    if (["PY", "PK", "PX", "PS", "PM"].includes(code)) {
        unlock("Frenzy MAX");
        return;
    }

    if (code === "Z2") unlock("Kenkou Hoken");

    if (takafujiState.forcedEnding) {
        if (["PA", "PB", "PC", "PD", "Z1", "Z2", "Z3"].includes(code) && isVeryEasy) unlock("Election Newbie");
        return;
    }

    const endingAchMap = {
        C1: "Unbought Horizon",
        D1: "Shadow Minister",
        E1: "Ashes and Rust",
        E2: "Offensive Coordinator"
    };

    if (endingAchMap[code]) unlock(endingAchMap[code]);

    const sorted        = (overall_results || []).slice().sort((a, b) => (b.popular_votes || 0) - (a.popular_votes || 0));
    const totalV        = sorted.reduce((acc, r) => acc + (Number(r.popular_votes) || 0), 0);
    const won           = sorted[0] && Number(sorted[0].candidate) === 1001;
    const winPct        = totalV > 0 && sorted[0] ? ((Number(sorted[0].popular_votes) || 0) / totalV) * 100 : 0;
    const secPct        = totalV > 0 && sorted[1] ? ((Number(sorted[1].popular_votes) || 0) / totalV) * 100 : 0;
    const stateResults  = campaignTrail_temp.final_state_results || [];
    const trState       = stateResults.find(s => Number(s.state) === 111);
    const trTop         = trState && Array.isArray(trState.result) && trState.result.length ? trState.result.slice().sort((a, b) => (Number(b.votes) || 0) - (Number(a.votes) || 0))[0] : null;

    if (trTop && Number(trTop.candidate) === 1001 && (Number(trTop.votes) || 0) > 0) unlock("Behind Enemy Lines");

    if (stateResults.length >= 18 && stateResults.every(st => {
        const top = Array.isArray(st.result) && st.result.length ? st.result.slice().sort((a, b) => (Number(b.votes) || 0) - (Number(a.votes) || 0))[0] : null;
        return top && Number(top.candidate) === 1001 && (Number(top.votes) || 0) > 0;
    })) unlock("Clean Sweep");

    if (won) {
        if (winPct >= (200 / 3))                                                                                                                                                        unlock("Amendment Powers");
        if ((winPct - secPct) < 0.5)                                                                                                                                                    unlock("Recount Margins");
        if (takafujiState.seenQids && takafujiState.seenQids["Q36BCD-Alt"] && takafujiState.Eighty > 0 && !takafujiState.flags["Q36BCD-Alt-4"] && !takafujiState.flags["Q37BCD-Alt-4"]) unlock("Four-Fifths Clause");
        if (isVeryHard)                                                                                                                                                                 unlock("Takafuji Legend");
    } else if (isVeryEasy) unlock("Election Newbie");
}

endingPicker = function (out, totv, aa, quickstats) {
    const code      = resolveYuukiEndingCode(aa);
    const end       = takafujiEndings[code] || takafujiEndings["XY"];
    const html      = formatYuukiEndingHtml(code);
    const sorted    = (aa || []).slice().sort((a, b) => (b.popular_votes || 0) - (a.popular_votes || 0));
    const winCand   = sorted[0] ? (campaignTrail_temp.candidate_json || []).find(c => c.pk === sorted[0].candidate) : null;

    unlockYuukiEndingAchievements(code, aa);

    campaignTrail_temp.image    = (winCand && winCand.fields && winCand.fields.image_url) || campaignTrail_temp.candidate_image_url || "https://file.garden/agPr6wzKlhVH5W33/TCT/Image/Election.png";
    campaignTrail_temp.header   = "<h3>" + end.title + "</h3>";
    campaignTrail_temp.pages    = [html];

    return html;
};

campaignTrail_temp.ending_function = function (overall_results) {return resolveYuukiEnding(overall_results).html};

if (typeof window !== "undefined") {window.takafujiRenderEndingIfNeeded = function (frd) {
    if (!frd || frd.dataset.takafujiEndingDone) return;

    const code  = resolveYuukiEndingCode(campaignTrail_temp.final_overall_results || []);
    const end   = takafujiEndings[code] || takafujiEndings["XY"];

    if (!end) return;
    unlockYuukiEndingAchievements(code, campaignTrail_temp.final_overall_results || []);

    if (frd.textContent.trim().length < 20) {frd.innerHTML = formatYuukiEndingHtml(code)}
    frd.dataset.takafujiEndingDone = "1";
}}

syncCandidateEndingMessages();
"""

SATSUKI_CYOA_JS = r"""
campaignTrail_temp.cyoa                                             = true;
campaignTrail_temp.multiple_endings                                 = true;
campaignTrail_temp.primary                                          = false;
campaignTrail_temp.primary_code                                     = null;
campaignTrail_temp.primary_states                                   = null;
campaignTrail_temp.global_parameter_json[0].fields.question_count   = 24;

if (campaignTrail_temp.election_json && campaignTrail_temp.election_json[0] && campaignTrail_temp.election_json[0].fields) {campaignTrail_temp.election_json[0].fields.has_visits = 1}

const takafujiState = {
    Hazuki              : 0,
    Yuuki               : 0,
    Staff               : 0,
    Poise               : 0,
    flags               : {},
    nuked               : {},
    seenQids            : {"Q01": true},
    answeredQids        : {},
    answeredChoices     : {},
    lastProcessedLen    : 0,
    currentQid          : "Q01",
    slot                : 0,
    forcedEnding        : null,
    nextAnswerPk        : 50000,
    nextFbPk            : 60000,
    nextSgPk            : 70000,
    nextSiPk            : 80000
};

const ISSUE_KEY_TO_PK = {Clubs: 501, FinAid: 502, Gov: 503, Econ: 504, Optics: 505};

function getCandidatePopularShare(candPk) {
    if (takafujiState.nuked[candPk]) return 0;

    try {
        if (typeof campaignTrail_temp.final_overall_results !== "undefined" && campaignTrail_temp.final_overall_results) {
            const row = campaignTrail_temp.final_overall_results.find(r => r.candidate === candPk);
            if (row && row.popular_vote_percent != null) return row.popular_vote_percent;
        }
    } catch (e) {}

    const states        = campaignTrail_temp.states_json                        || [];
    const stateIssues   = campaignTrail_temp.state_issue_score_json             || [];
    const candIssues    = campaignTrail_temp.candidate_issue_score_json         || [];
    const rmIssues      = campaignTrail_temp.running_mate_issue_score_json      || [];
    const mults         = campaignTrail_temp.candidate_state_multiplier_json    || [];
    const rmMap         = {1001: 2001, 1002: 2002, 1003: 2003};
    const cands         = [1001, 1002, 1003, 1004, 1005];
    const cIssMap       = {};

    for (const c of cands) {
        cIssMap[c] = {};
        const rmPk = rmMap[c];

        for (const row of candIssues) {
            if (row.fields.candidate === c) {
                const iss   = row.fields.issue;
                let sc      = row.fields.issue_score;

                if (rmPk) {
                    const rmRow = rmIssues.find(r => r.fields.candidate === rmPk && r.fields.issue === iss);
                    if (rmRow) sc = (10 * sc + 3 * rmRow.fields.issue_score) / 13;
                }

                cIssMap[c][iss] = sc;
            }
        }
    }

    let candVotes   = 0;
    let totalVotes  = 0;

    for (const st of states) {
        const stPk  = st.pk;
        const pop   = st.fields.popular_votes || 1;
        const sIss  = stateIssues.filter(r => r.fields.state === stPk);
        const wSum  = sIss.reduce((acc, r) => acc + (r.fields.weight || 1), 0) || 1;
        const raw   = {};
        let rawSum  = 0;

        for (const c of cands) {
            if (takafujiState.nuked[c]) {
                raw[c] = 0;
                continue;
            }

            const mRow  = mults.find(m => m.fields.candidate === c && m.fields.state === stPk);
            const mVal  = mRow ? Math.max(0, mRow.fields.state_multiplier) : 0;
            let dist2   = 0;

            for (const r of sIss) {
                const cSc   =   (cIssMap[c] && cIssMap[c][r.fields.issue] != null) ? cIssMap[c][r.fields.issue] : 0;
                const d     =   r.fields.state_issue_score - cSc;
                dist2       +=  (r.fields.weight || 1) * d * d;
            }

            const align =   Math.exp(-1.125 * (dist2 / wSum));
            raw[c]      =   mVal * align;
            rawSum      +=  raw[c];
        }

        if (rawSum > 0) candVotes += pop * (raw[candPk] / rawSum);
        totalVotes += pop;
    }

    return totalVotes > 0 ? (candVotes / totalVotes) * 100 : 12;
}

function adjustGlobal(candPk, delta) {
    if (takafujiState.nuked[candPk]) return;

    for (const m of campaignTrail_temp.candidate_state_multiplier_json) {
        if (m.fields.candidate === candPk) {
            m.fields.state_multiplier = Math.max(0.00001, +(m.fields.state_multiplier + delta).toFixed(4));
        }
    }
}

function zeroCandidate(candPk) {
    takafujiState.nuked[candPk] = true;

    for (const m of campaignTrail_temp.candidate_state_multiplier_json) {
        if (m.fields.candidate === candPk) m.fields.state_multiplier = 0;
    }

    if (Array.isArray(campaignTrail_temp.answer_score_global_json)) {
        for (const sg of campaignTrail_temp.answer_score_global_json) {
            if (sg.fields && sg.fields.affected_candidate === candPk) sg.fields.global_multiplier = 0;
        }
    }
}

function formatSatsukiEndingHtml(code) {
    const end = takafujiEndings[code] || takafujiEndings["XS"];
    if (!end) return "";

    let html = end.html;

    if (code === "S2") {
        if (takafujiState.Yuuki < 3) {
            html = html.replace(
                "Even Yuuki, stopping by the Student Council hallway to drop off a revised club charter, offers you a wry smile and a nod of real respect.",
                "Even skeptical club officers—stopping by the Student Council hallway to drop off revised charters—offer you a polite nod of real respect."
            );
        }

        if (takafujiState.Hazuki < 2 && !(takafujiState.flags && takafujiState.flags["hazukiReconciled"])) {
            html = html.replace(
                "<p>Later that evening, a quiet knock sounds at your office door. Hazuki steps inside carrying a small thermos of warm tea, her usual guarded sarcasm nowhere in sight. For the first time in years, there are no sharp deflections or unspoken walls between you. As you pour two cups and look out over the lit courtyard below, the ledger finally feels balanced, both for Takafuji, and for your own peace of mind.</p>",
                "<p>Later that evening, your phone rests quietly beside your desk—the rift with Hazuki still hasn't thawed, a reminder that some ledgers take longer to balance than a school budget. Still, looking out over the lit courtyard below, you know you've started your term on firmer, fairer ground.</p>"
            );
        }
    }

    if (code === "S3" && !takafujiState.flags["AmiDismissed"]) {
        html = html.replace(
            "answer a retaliatory smear head-on, and turn Moheiji's cheeky ambush back on General Affairs won over voters across campus. You held onto your traditionalist core while sweeping undecided moderates and female students in every grade, rebuilding your team around advisors who value candor over spin.",
            "weather a backstage leak without flinching, and turn Moheiji's cheeky ambush back on General Affairs won over voters across campus. You held onto your traditionalist core while sweeping undecided moderates and female students in every grade, proving that even the Head Treasurer doesn't have to hide behind a script."
        );
    }

    if (takafujiState.flags["AmiDismissed"]) {
        if (code === "SM") {
            html = html.replace(
                "Beside you, Ami adjusts her glasses with a sharp, vindicated nod, already compiling a list of General Affairs' uncosted promises as you open a fresh audit binder and uncap your red pen.",
                "Even after dismissing Ami and rebuilding your inner circle from scratch, your remaining staff falls into step beside you as you open a fresh audit binder and uncap your red pen."
            );
        }

        if (code === "SY") {
            html = html.replace(
                "Back at Treasury HQ, Ami is already drafting an aggressive opposition memo, though you quietly set it aside—as Head Treasurer, you'll keep Yuuki's idealism anchored to reality without sabotaging him out of spite.",
                "With Ami's old guard gone from Treasury HQ, there's no one left pushing you to sabotage him out of spite—as Head Treasurer, you'll simply keep Yuuki's idealism anchored to reality."
            );
        }
    }

    if (code === "SY" && takafujiState.flags["DateRevealed"]) {
        html = html.replace(
            "Ten minutes later, you walk out to the lively crowd outside the Main Hall, step up to President-elect Oojima, and offer him a clean, formal handshake in front of the cameras. \"The ledgers will be on your desk by eight tomorrow morning,\" you tell him evenly, catching the brief flicker of nerves in his eyes. \"Try not to bankrupt the school in your first month.\"",
            "Ten minutes later, you walk out to the lively crowd outside the Main Hall, step up to President-elect Oojima, and offer him a crisp, formal handshake in front of the flashing cameras—keeping your expression strictly businesslike even as he gives your fingers a quick, quiet squeeze. \"The ledgers will be on your desk by eight tomorrow morning,\" you tell him evenly, catching the sheepish grin behind the brief flicker of nerves in his eyes. \"Try not to bankrupt the school in your first month.\""
        );
    }

    return html;
}

function syncCandidateEndingMessages() {
    const cands = campaignTrail_temp.candidate_json || [];

    const satsuki = cands.find(c => c.pk === 1002);
    if (!satsuki) return;

    if (takafujiState.forcedEnding && takafujiEndings[takafujiState.forcedEnding]) {
        const html = formatSatsukiEndingHtml(takafujiState.forcedEnding);

        satsuki.fields.electoral_victory_message        = html;
        satsuki.fields.electoral_loss_message           = html;
        satsuki.fields.no_electoral_majority_message    = html;

        return;
    }

    let winCode = "S1";

    if      (takafujiState.flags["DateRevealed"])                                                               winCode = "S3";
    else if (takafujiState.Hazuki >= 2 || takafujiState.flags["hazukiReconciled"] || takafujiState.Yuuki >= 3)  winCode = "S2";

    satsuki.fields.electoral_victory_message        = formatSatsukiEndingHtml(winCode);
    satsuki.fields.no_electoral_majority_message    = formatSatsukiEndingHtml("SY");
    satsuki.fields.electoral_loss_message           = formatSatsukiEndingHtml("SM");
}

function choiceAllowed(cond) {
    if (!cond) return true;
    const c = cond.trim();

    if (c === "Yuuki >= 3") return takafujiState.Yuuki >=   3;
    if (c === "Yuuki < 3")  return takafujiState.Yuuki <    3;

    return true;
}

function resolveOutcome(choice) {
    const outs = choice.outcomes || [];
    if (outs.length <= 1) return outs[0] || {feedback: "", effects: []};

    if (outs.every(o => /^\d+%$/.test((o.cond || "").trim()))) {
        const roll  = Math.random() * 100;
        let acc     = 0;

        for (const o of outs) {
            acc += parseInt(o.cond.trim(), 10);
            if (roll < acc) return o;
        }

        return outs[outs.length - 1];
    }

    for (const o of outs) {
        const c = (o.cond || "").trim();

        if (!c)                                                                                                 return o;
        if (c === "[Poise >= 2]"                && takafujiState.Poise      >= 2)                               return o;
        if (c === "[Poise < 2]"                 && takafujiState.Poise      < 2)                                return o;
        if (c === "[Poise >= 4]"                && takafujiState.Poise      >= 4)                               return o;
        if (c === "[Poise < 4]"                 && takafujiState.Poise      < 4)                                return o;
        if (c === "[Poise >= 3, else 50%]"      && (takafujiState.Poise     >= 3    || Math.random() < 0.5))    return o;
        if (c === "[Fail]") return o;
    }

    return outs[outs.length - 1];
}

function applyEffects(effects) {
    for (const eff of effects || []) {
        const {var: v, op, val} = eff;

        if (op === "ending") {
            takafujiState.forcedEnding = val;
            continue;
        }

        if (["Hazuki", "Yuuki", "Staff", "Poise"].includes(v))  takafujiState[v] = op === "set" ? val : (takafujiState[v] || 0) + val;
        else if (v === "Poll") {
            if (val <= -50) zeroCandidate(1002);
            else {
                const staffClamped  = Math.max(-10, Math.min(10, Number(takafujiState.Staff) || 0));
                const staffMult     = val > 0 ? (1 + staffClamped * 0.03) : (1 - staffClamped * 0.02);

                adjustGlobal(1002, val * (val > 0 ? 0.010 : 0.045) * staffMult);
            }
        } else if (v === "MoheijiPoll") {
            if (val <= -50) zeroCandidate(1003);
            else            adjustGlobal(1003, val * (val > 0 ? 0.032 : 0.015));
        } else if (v === "YuukiPoll") {
            if (val <= -50) zeroCandidate(1001);
            else            adjustGlobal(1001, val * (val > 0 ? 0.020 : 0.014));
        }
    }

    if (takafujiState.Yuuki <= -50) zeroCandidate(1001);
    syncCandidateEndingMessages();
}

function nextSatsukiQuestionId(curQid, choiceIdx) {
    const F     = takafujiState.flags;
    const seq   = ["Q01","Q02","Q03","Q04","Q05","Q06","Q07","Q08","Q09","Q10","Q11"];
    const idx   = seq.indexOf(curQid);

    if (idx >= 0 && idx < seq.length - 1) {
        if (curQid === "Q10") {
            zeroCandidate(1004);
            zeroCandidate(1005);
        }

        return seq[idx + 1];
    }

    if (curQid === "Q11")   return choiceIdx === 1 ? "Q11-1" : "Q12";
    if (curQid === "Q11-1") return "Q12";
    if (curQid === "Q12")   return "Q13";
    if (curQid === "Q13")   return "Q14";
    if (curQid === "Q14")   return "Q15";
    if (curQid === "Q15")   return "Q16";
    if (curQid === "Q16")   return "Q17";

    const yuukiOut = takafujiState.Yuuki <= -50 || !!takafujiState.nuked[1001];

    if (curQid === "Q17") return yuukiOut           ? "Q18-1" : "Q18";
    if (curQid === "Q18") return choiceIdx === 1    ? "Q18-1" : (choiceIdx === 2 ? "Q18-2" : "Q18-3");

    if (curQid === "Q18-1" || curQid === "Q18-3") {
        if (!yuukiOut && takafujiState.Yuuki >= 3) {
            F["MoheijiRumors"] = true;
            return "Q18-1-A";
        }

        return "Q19";
    }

    if (curQid === "Q18-2") return "Q19";

    if (curQid === "Q18-1-A") {
        if (choiceIdx === 3) F["DateRevealed"] = true;
        return "Q19";
    }

    if (curQid === "Q19") return F["DateRevealed"] ? "Q18-1-A-3" : "Q20";

    if (curQid === "Q18-1-A-3") {
        if (choiceIdx === 1) {
            F["AmiDismissed"] = true;
            return "Q18-1-A-3-1";
        }

        return "Q20";
    }

    if (curQid === "Q18-1-A-3-1") {
        if (choiceIdx === 3) {
            takafujiState.forcedEnding = "SX";
            syncCandidateEndingMessages();

            return null;
        }

        return "Q20";
    }

    if (curQid === "Q20") return "Q21";
    if (curQid === "Q21") return yuukiOut ? "Q23" : "Q22";
    if (curQid === "Q22") return "Q23";

    return null;
}

function injectQuestionIntoSlot(slotIdx, qid) {
    const q = takafujiBank[qid];
    if (!q) return;

    const yuukiOut  = takafujiState.Yuuki <= -50 || !!takafujiState.nuked[1001];
    const F         = takafujiState.flags || {};
    const sLeading  = getCandidatePopularShare(1002) >= Math.max(getCandidatePopularShare(1001), getCandidatePopularShare(1003));
    let promptText  = q.prompt;

    if (qid === "Q08" && !sLeading) {
        promptText = promptText.replace(
            "hurt your current polling lead.",
            "cost you ground in a tightening race."
        );
    }

    if (qid === "Q17" && !yuukiOut && takafujiState.Yuuki >= 3) {
        promptText = promptText.replace(
            "Late at night, a heavily intoxicated Hazuki calls you.",
            "Not long after you return from a quiet, off-campus evening in Ginji-cho—foreign pastries, Kopiko, and an unexpectedly warm date with Yuuki—a heavily intoxicated Hazuki calls you late at night."
        );
    }

    if (qid === "Q18") {
        if (!sLeading) {
            promptText = promptText.replace(
                "As the front-runner, this is your key opportunity",
                "This is your key opportunity"
            );
        }

        if (!yuukiOut && takafujiState.Yuuki >= 3) {
            promptText = promptText.replace(
                "Who will you target with your first attack?",
                "Across the stage, Moheiji flashes you an unusually knowing wave—making you briefly wonder if he knows something you don't. Who will you target with your first attack?"
            );
        }
    }

    if (qid === "Q19") {
        if (!sLeading) {
            promptText = promptText.replace(
                "As the Head Treasurer and front-runner,",
                "As Head Treasurer,"
            );
        }

        if (yuukiOut) {
            promptText = promptText.replace(
                "Moheiji's affable PR representatives and Yuuki's passionate club surrogates are already working the reporters",
                "Moheiji's affable PR representatives are already working the reporters"
            );
        }
    }

    if (qid === "Q20" && yuukiOut) {
        promptText = promptText.replace(
            "CRC's Election HQ was targeted in a violent, late-night attack. A live firework explosive was detonated inside their room, leaving singed debris, damaged property, and a thoroughly rattled campaign team in its wake.",
            "CRC's clubroom was targeted in a violent, late-night attack. A live firework explosive was detonated inside their room, leaving singed debris, damaged property, and a thoroughly rattled club in its wake."
        );

        promptText = promptText.replace(
            "sweeps scorched flyers out of the corridor",
            "sweeps scorched papers out of the corridor"
        );
    }

    if (qid === "Q21" && !yuukiOut) {
        promptText = promptText.replace(
            "pivots to a brewing scandal implicating Chisato's father.",
            "pivots to Yuuki's push to repeal the mandate—and a brewing scandal implicating Chisato's father."
        );
    } else if (qid === "Q21" && yuukiOut) {
        promptText = "With campus vendor contracts drawing fresh scrutiny over the 80% Rule, Asougi's ever-fleeting sensationalism pivots to a fresh rumor—anonymous flyers accusing your Treasury of propping up Takos' campus monopoly at the expense of student budgets. With students arguing over whether the store's contract is fair or indispensable, the student body looks to you for an authoritative stance on the vendor ecosystem. How do you handle this unexpected development?";
    }

    if (qid === "Q23") {
        const yuukiWithdrawn = takafujiState.Yuuki <= -50;
        const yuukiForfeited = !yuukiWithdrawn && !!takafujiState.nuked[1001];

        if (yuukiWithdrawn) {
            promptText = promptText.replace(
                "With the chaos settled and the moderator officially granting you the microphone, the hall falls into an expectant hush.",
                "The Main Hall is packed for the final Presidential addresses. After Moheiji wraps up his warm, crowd-pleasing remarks, the moderator officially grants you the microphone, and the hall falls into an expectant hush."
            );
        } else if (yuukiForfeited) {
            promptText = promptText.replace(
                "With the chaos settled and the moderator officially granting you the microphone, the hall falls into an expectant hush.",
                "With Oojima formally disqualified under Clause 14-B and Moheiji wrapping up his remarks, the moderator officially grants you the microphone, and the hall falls into an expectant hush."
            );
        } else {
            promptText = promptText.replace(
                "With the chaos settled and the moderator officially granting you the microphone, the hall falls into an expectant hush.",
                "With the speaking-order swap approved and the moderator calling you to the podium early, the hall falls into an expectant hush."
            );
        }
    }

    if (!campaignTrail_temp.questions_json[slotIdx]) {
        campaignTrail_temp.questions_json.push({
            model   : "campaign_trail.question",
            pk      : 1001 + slotIdx,
            fields  : {priority: slotIdx, description: promptText, likelihood: 1.0}
        });

        campaignTrail_temp.global_parameter_json[0].fields.question_count = campaignTrail_temp.questions_json.length;
    }

    const qObj                      = campaignTrail_temp.questions_json[slotIdx];
    const qPk                       = qObj.pk;
    qObj.fields.description         = promptText;
    campaignTrail_temp.answers_json = campaignTrail_temp.answers_json.filter(a => a.fields.question !== qPk);
    const validChoices              = q.choices.filter(ch => choiceAllowed(ch.cond));

    for (const ch of validChoices) {
        const aPk           = takafujiState.nextAnswerPk++;
        const rawOut        = resolveOutcome(ch);
        const previewOut    = {cond: rawOut.cond, feedback: rawOut.feedback || "", effects: rawOut.effects || []};
        let chText          = ch.text;

        if (qid === "Q19") {
            if (yuukiOut && ch.index === 3) {
                previewOut.feedback = previewOut.feedback.replace("leaving the Annex Hall entirely to Moheiji and Yuuki.", "leaving the Annex Hall entirely to Moheiji.");
            }

            if      (!F["MoheijiRumors"]    && ch.index === 4) previewOut.feedback = previewOut.feedback.replace("about the debate and the rumors Moheiji raised.", "about the debate and your Club Reform Plan.");
            else if (F["DateRevealed"]      && ch.index === 4) previewOut.feedback = previewOut.feedback.replace("about the debate and the rumors Moheiji raised.", "about the debate and your surprise on-stage confession.");
        }

        if (qid === "Q20" && yuukiOut && ch.index === 2) {
            chText              = "Quietly offer Yuuki the use of a spare Treasury room to serve as the temporary clubroom away from the cameras";
            previewOut.feedback = previewOut.feedback.replace("the temporary workspace lets Yuuki's team get back on their feet.", "the temporary clubroom lets Yuuki and his clubmates get back on their feet.");
        }

        if (qid === "Q20" && ch.index === 3) {
            if (yuukiOut) {
                chText = chText.replace("check on Yuuki and his team", "check on Yuuki and his clubmates");

                previewOut.feedback = previewOut.feedback.replace(
                    "You bring them a small, neatly wrapped box of chocolates as a polite gesture, only for Yuuki to awkwardly hide it behind his back before Chisato sees it. Your advisors wince at the unscripted gesture and grumble about lost campaign hours, but your genuine concern moves Yuuki and softens your reputation with the press.",
                    "You keep the visit brief and formal, verifying that everyone is unharmed and promising the Treasury will process their damage inventory promptly. Your advisors wince at the unscripted detour and grumble about lost campaign hours, but even a guarded Yuuki acknowledges the gesture—and seeing a steadier, fairer side beneath your strict exterior softens your reputation with the press."
                );
            } else if (F["DateRevealed"]) {
                previewOut.feedback = previewOut.feedback.replace(
                    "only for Yuuki to awkwardly hide it behind his back before Chisato sees it.",
                    "drawing a warm, grateful smile from Yuuki while Chisato rolls her eyes with a knowing grin."
                );
            }
        }

        if (qid === "Q21" && yuukiOut && ch.index === 1) {
            previewOut.feedback = previewOut.feedback.replace(
                "borrowing a headline plank from Yuuki's platform, framing it as a late scramble. It calms some nerves over vendor contracts, but looking derivative trims your polling slightly and hands Yuuki a small boost",
                "borrowing a fringe talking point, framing it as a late scramble. It calms some nerves over vendor contracts, but looking derivative trims your polling slightly"
            );
        }

        campaignTrail_temp.answers_json.push({
            model   : "campaign_trail.answer",
            pk      : aPk,
            fields  : {question: qPk, description: chText, _takafujiChoiceIndex: ch.index, _takafujiResolvedOutcome: previewOut}
        });

        if ((previewOut.feedback || "").trim()) campaignTrail_temp.answer_feedback_json.push({
            model   : "campaign_trail.answer_feedback",
            pk      : takafujiState.nextFbPk++,
            fields  : {answer: aPk, candidate: 1002, answer_feedback: previewOut.feedback}
        });

        for (const eff of previewOut.effects || []) {
            if (eff.op === "add" && ISSUE_KEY_TO_PK[eff.var]) {
                campaignTrail_temp.answer_score_issue_json.push({
                    model   : "campaign_trail.answer_score_issue",
                    pk      : takafujiState.nextSiPk++,
                    fields  : {
                        answer              : aPk,
                        issue               : ISSUE_KEY_TO_PK[eff.var],
                        issue_score         : Math.max(-1,  Math.min(1, +(eff.val * 0.25)   .toFixed(3))),
                        issue_importance    : Math.min(3,   +(Math.abs(eff.val) * 0.6)      .toFixed(2))
                    }
                });
            }
        }
    }
}

cyoAdventure = function (a) {
    const pa = Array.isArray(campaignTrail_temp.player_answers) ? campaignTrail_temp.player_answers : [];
    if (pa.length && takafujiState.lastProcessedLen >= pa.length) return;

    const ansPk  = pa.length ? Number(pa[pa.length - 1]) : Number(a);
    const ansObj = campaignTrail_temp.answers_json.find(x => Number(x.pk) === ansPk);

    const q = takafujiBank[takafujiState.currentQid];
    if (!q || !ansObj) return;

    takafujiState.lastProcessedLen = pa.length || (takafujiState.lastProcessedLen + 1);

    const choiceIdx = ansObj.fields._takafujiChoiceIndex || (q.choices.findIndex(ch => ch.text === ansObj.fields.description) + 1);
    const ch        = q.choices.find(c => c.index === choiceIdx) || q.choices[0];

    if (takafujiState.answeredQids)                                                 takafujiState.answeredQids      [takafujiState.currentQid]                      = true;
    if (takafujiState.answeredChoices)                                              takafujiState.answeredChoices   [takafujiState.currentQid + "-" + choiceIdx]    = true;
    if (takafujiState.currentQid === "Q17" && (choiceIdx === 1 || choiceIdx === 3)) takafujiState.flags             ["hazukiReconciled"]                            = true;

    const unlockAch = typeof window !== "undefined" && typeof window.takafujiUnlockAchievement === "function" ? window.takafujiUnlockAchievement : null;

    if (unlockAch) {
        if (takafujiState.currentQid === "Q09" && choiceIdx === 1) unlockAch("Degree in Marketing");
        if (takafujiState.currentQid === "Q11" && choiceIdx === 1) unlockAch("2AM Intruder");
        if (takafujiState.currentQid === "Q14" && choiceIdx === 3) unlockAch("Long-Form Audit");
        if (takafujiState.currentQid === "Q17" && choiceIdx === 3) unlockAch("Sponsored by BetterHelp");
    }

    const outcome = ansObj.fields._takafujiResolvedOutcome || resolveOutcome(ch);
    applyEffects(outcome.effects);

    const fbText    = (outcome.feedback || "").trim();
    const fbRow     = campaignTrail_temp.answer_feedback_json.find(f => Number(f.fields.answer) === ansPk);

    if (fbText) {
        if (fbRow) fbRow.fields.answer_feedback = outcome.feedback;
        else campaignTrail_temp.answer_feedback_json.push({
            model   : "campaign_trail.answer_feedback",
            pk      : takafujiState.nextFbPk++,
            fields  : {answer: ansPk, candidate: 1002, answer_feedback: outcome.feedback}
        });
    } else if (fbRow) campaignTrail_temp.answer_feedback_json = campaignTrail_temp.answer_feedback_json.filter(f => Number(f.fields.answer) !== ansPk);

    const nextQid       =   nextSatsukiQuestionId(takafujiState.currentQid, choiceIdx);
    takafujiState.slot  +=  1;

    if (takafujiState.forcedEnding || !nextQid) {
        syncCandidateEndingMessages();

        campaignTrail_temp.global_parameter_json[0].fields.question_count = takafujiState.slot;
        if (typeof window !== "undefined" && typeof window.takafujiCloseTweetWindow === "function") window.takafujiCloseTweetWindow();

        return;
    }

    if (takafujiState.slot >= campaignTrail_temp.global_parameter_json[0].fields.question_count) campaignTrail_temp.global_parameter_json[0].fields.question_count = takafujiState.slot + 1;

    takafujiState.currentQid = nextQid;
    if (takafujiState.seenQids) takafujiState.seenQids[nextQid] = true;

    injectQuestionIntoSlot(takafujiState.slot, nextQid);
    if (typeof window !== "undefined" && typeof window.takafujiRefreshTweetWindow === "function") window.takafujiRefreshTweetWindow();
};

if (typeof window !== "undefined") {
    window.takafujiSyncCYOA = function () {if (Array.isArray(campaignTrail_temp.player_answers) && campaignTrail_temp.player_answers.length > takafujiState.lastProcessedLen) cyoAdventure()};
}

function resolveSatsukiEndingCode(overall_results) {
    if (takafujiState.forcedEnding && takafujiEndings[takafujiState.forcedEnding]) return takafujiState.forcedEnding;

    const sorted = (overall_results || []).slice().sort((a, b) => (b.popular_votes || 0) - (a.popular_votes || 0));
    const winner = sorted[0] ? sorted[0].candidate : 1002;

    if (winner === 1002) {
        if      (takafujiState.flags["DateRevealed"])                                                               return "S3";
        else if (takafujiState.Hazuki >= 2 || takafujiState.flags["hazukiReconciled"] || takafujiState.Yuuki >= 3)  return "S2";
        else                                                                                                        return "S1";
    } else if (winner === 1001) return "SY";

    return "SM";
}

function resolveSatsukiEnding(overall_results) {
    const code  = resolveSatsukiEndingCode(overall_results);
    const end   = takafujiEndings[code] || takafujiEndings["XS"];

    return {title: end.title, html: formatSatsukiEndingHtml(code)};
}

function unlockSatsukiEndingAchievements(code, overall_results) {
    if (takafujiState.endingAchUnlocked) return;
    takafujiState.endingAchUnlocked = true;

    const unlock = typeof window !== "undefined" && typeof window.takafujiUnlockAchievement === "function" ? window.takafujiUnlockAchievement : null;
    if (!unlock) return;

    const isVeryEasy = Number(campaignTrail_temp.difficulty_level_id) === 1 || Number(campaignTrail_temp.difficulty_level_multiplier) >= 1.15;
    const isVeryHard = Number(campaignTrail_temp.difficulty_level_id) === 5 || Number(campaignTrail_temp.difficulty_level_multiplier) <= 0.85;

    if (code === "SX") {
        unlock("Voluntary Audit");
        if (isVeryEasy) unlock("Election Newbie");

        return;
    }

    if (takafujiState.forcedEnding) return;
    if (code === "S3")              unlock("Queen of Hearts");

    const sorted        = (overall_results || []).slice().sort((a, b) => (b.popular_votes || 0) - (a.popular_votes || 0));
    const totalV        = sorted.reduce((acc, r) => acc + (Number(r.popular_votes) || 0), 0);
    const won           = sorted[0] && Number(sorted[0].candidate) === 1002;
    const winPct        = totalV > 0 && sorted[0] ? ((Number(sorted[0].popular_votes) || 0) / totalV) * 100 : 0;
    const secPct        = totalV > 0 && sorted[1] ? ((Number(sorted[1].popular_votes) || 0) / totalV) * 100 : 0;
    const stateResults  = campaignTrail_temp.final_state_results || [];
    const ahState       = stateResults.find(s => Number(s.state) === 105);
    const ahTop         = ahState && Array.isArray(ahState.result) && ahState.result.length ? ahState.result.slice().sort((a, b) => (Number(b.votes) || 0) - (Number(a.votes) || 0))[0] : null;

    if (ahTop && Number(ahTop.candidate) === 1002 && (Number(ahTop.votes) || 0) > 0) unlock("Heart of the Hobbyists");

    const trState   = stateResults.find(s => Number(s.state) === 111);
    const trTop     = trState && Array.isArray(trState.result) && trState.result.length ? trState.result.slice().sort((a, b) => (Number(b.votes) || 0) - (Number(a.votes) || 0))[0] : null;

    if (trTop && Number(trTop.candidate) !== 1002 && (Number(trTop.votes) || 0) > 0) unlock("Den of Traitors");

    if (stateResults.length >= 18 && stateResults.every(st => {
        const top = Array.isArray(st.result) && st.result.length ? st.result.slice().sort((a, b) => (Number(b.votes) || 0) - (Number(a.votes) || 0))[0] : null;
        return top && Number(top.candidate) === 1002 && (Number(top.votes) || 0) > 0;
    })) unlock("Clean Sweep");

    if (won) {
        if (winPct >= (200 / 3))        unlock("Amendment Powers");
        if ((winPct - secPct) < 0.5)    unlock("Recount Margins");
        if (isVeryHard)                 unlock("Takafuji Legend");
    } else if (isVeryEasy)              unlock("Election Newbie");
}

endingPicker = function (out, totv, aa, quickstats) {
    const code      = resolveSatsukiEndingCode(aa);
    const end       = takafujiEndings[code] || takafujiEndings["XS"];
    const html      = formatSatsukiEndingHtml(code);
    const sorted    = (aa || []).slice().sort((a, b) => (b.popular_votes || 0) - (a.popular_votes || 0));
    const winCand   = sorted[0] ? (campaignTrail_temp.candidate_json || []).find(c => c.pk === sorted[0].candidate) : null;

    unlockSatsukiEndingAchievements(code, aa);

    campaignTrail_temp.image    = (winCand && winCand.fields && winCand.fields.image_url) || campaignTrail_temp.candidate_image_url || "https://file.garden/agPr6wzKlhVH5W33/TCT/Image/Election.png";
    campaignTrail_temp.header   = "<h3>" + end.title + "</h3>";
    campaignTrail_temp.pages    = [html];

    return html;
};

campaignTrail_temp.ending_function = function (overall_results) {return resolveSatsukiEnding(overall_results).html};

if (typeof window !== "undefined") {
    const SATSUKI_VISIT_QIDS = new Set([
        "Q07",
        "Q08",
        "Q09",
        "Q12",
        "Q16",
        "Q17",
        "Q18",
        "Q20",
        "Q21",
        "Q22"
    ]);

    window.takafujiShouldVisitBefore = function (nextQid, prevQid) {
        if (!nextQid)                                   return false;
        if (nextQid === "Q18-1" && prevQid === "Q17")   return true;
        if (nextQid === "Q23"   && prevQid === "Q21")   return true;

        return SATSUKI_VISIT_QIDS.has(nextQid);
    };

    window.takafujiRenderEndingIfNeeded = function (frd) {
        if (!frd || frd.dataset.takafujiEndingDone) return;

        const code = resolveSatsukiEndingCode(campaignTrail_temp.final_overall_results || []);

        const end = takafujiEndings[code] || takafujiEndings["XS"];
        if (!end) return;

        unlockSatsukiEndingAchievements(code, campaignTrail_temp.final_overall_results || []);

        if (frd.textContent.trim().length < 20) frd.innerHTML = formatSatsukiEndingHtml(code);
        frd.dataset.takafujiEndingDone = "1";
    };
}

syncCandidateEndingMessages();
"""

def write_code2(out_path, mode, bank, default_q_ids, endings, glossary, music_tracks, social_media, cyoa_js):
    player_pk                                   = 1001 if mode == "yuuki" else 1002
    q_json, a_json, fb_json, sg_json, si_json   = build_initial_slots(default_q_ids, bank, player_pk)
    usmap_shapes, usmap_labels                  = build_usmap_shapes()
    theme_data                                  = build_theme_from_hex(CHARACTER_COLOR_HEX[mode])
    theme_data["header_image_url"]              = f"{IMAGE_BASE_URL}/Header-{mode.capitalize()}.jpeg"

    if mode == "yuuki": ticket_header = [
        'campaignTrail_temp.candidate_image_url     = "https://file.garden/agPr6wzKlhVH5W33/TCT/Image/Yuuki.webp";',
        'campaignTrail_temp.running_mate_image_url  = "https://file.garden/agPr6wzKlhVH5W33/TCT/Image/Logo-Yuuki.png";',
        'campaignTrail_temp.candidate_last_name     = "Yuuki";',
        'campaignTrail_temp.running_mate_last_name  = "CRC";',
        'campaignTrail_temp.ElectionPopup           = "Polls have closed across Takafuji Academy. Precinct returns are coming in now as Asougi\'s decision desk begins tabulating the vote for Student Council President.";',
        'campaignTrail_temp.WinPopup                = "Asougi has called the race—you are the next Student Council President of Takafuji Academy! Cheers erupt across the CRC room as your underdog campaign officially topples the Big Three.";',
        'campaignTrail_temp.LosePopup               = "Asougi has called the election against you. A quiet hush settles over the CRC room as the remaining precincts slip out of reach. You gave Takafuji\'s entrenched machines a real fight, even if the Presidency wasn\'t in the cards tonight.";',
    ]
    else: ticket_header = [
        'campaignTrail_temp.candidate_image_url     = "https://file.garden/agPr6wzKlhVH5W33/TCT/Image/Satsuki.webp";',
        'campaignTrail_temp.running_mate_image_url  = "https://file.garden/agPr6wzKlhVH5W33/TCT/Image/Logo-Satsuki.png";',
        'campaignTrail_temp.candidate_last_name     = "Satsuki";',
        'campaignTrail_temp.running_mate_last_name  = "Functional Groups";',
        'campaignTrail_temp.ElectionPopup           = "Polls have closed across Takafuji Academy. Precinct returns are coming in now as Asougi\'s decision desk begins tabulating the vote for Student Council President.";',
        'campaignTrail_temp.WinPopup                = "Asougi has called the election—you are the next Student Council President of Takafuji Academy. Inside Treasury HQ, your aides exhale in quiet relief as the returns confirm what your ledgers projected all along.";',
        'campaignTrail_temp.LosePopup               = "Asougi has called the election against you. A stunned silence falls over Treasury HQ as your staff sets down their clipboards. Despite every projection and endorsement, the student body has chosen a different direction.";',
    ]


    chunks = [
        f"// Takafuji Campaign Trail: Code 2 ({mode.capitalize()}), auto-generated by Build.py", "", *ticket_header, "",
        f"const TAKAFUJI_THEME = {json                                  .dumps(theme_data,                                                      indent = 4, ensure_ascii = False)};", "",
        f"const TAKAFUJI_STATE_SHAPES = {json                           .dumps(usmap_shapes,                                                    indent = 4, ensure_ascii = False)};", "",
        f"const TAKAFUJI_MAP_LABELS = {json                             .dumps(usmap_labels,                                                    indent = 4, ensure_ascii = False)};", "",
        f"campaignTrail_temp.states_json = {json                        .dumps(build_states_json                        (),                     indent = 4, ensure_ascii = False)};", "",
        f"campaignTrail_temp.issues_json = {json                        .dumps(build_issues_json                        (),                     indent = 4, ensure_ascii = False)};", "",
        f"campaignTrail_temp.state_issue_score_json = {json             .dumps(build_state_issue_score_json             (),                     indent = 4, ensure_ascii = False)};", "",
        f"campaignTrail_temp.candidate_issue_score_json = {json         .dumps(build_candidate_issue_score_json         (),                     indent = 4, ensure_ascii = False)};", "",
        f"campaignTrail_temp.running_mate_issue_score_json = {json      .dumps(build_running_mate_issue_score_json      (),                     indent = 4, ensure_ascii = False)};", "",
        f"campaignTrail_temp.candidate_state_multiplier_json = {json    .dumps(build_candidate_state_multiplier_json    (mode),                 indent = 4, ensure_ascii = False)};", "",
        f"campaignTrail_temp.questions_json = {json                     .dumps(q_json,                                                          indent = 4, ensure_ascii = False)};", "",
        f"campaignTrail_temp.answers_json = {json                       .dumps(a_json,                                                          indent = 4, ensure_ascii = False)};", "",
        f"campaignTrail_temp.answer_feedback_json = {json               .dumps(fb_json,                                                         indent = 4, ensure_ascii = False)};", "",
        f"campaignTrail_temp.answer_score_global_json = {json           .dumps(sg_json,                                                         indent = 4, ensure_ascii = False)};", "",
        f"campaignTrail_temp.answer_score_issue_json = {json            .dumps(si_json,                                                         indent = 4, ensure_ascii = False)};", "",
        "campaignTrail_temp.answer_score_state_json = [];","",
        f"tooltipList = {json                                           .dumps(glossary,                                                        indent = 4, ensure_ascii = False)};", "",
        f"const takafujiBank = {json                                    .dumps(bank,                                                            indent = 4, ensure_ascii = False)};", "",
        f"const takafujiEndings = {json                                 .dumps(endings,                                                         indent = 4, ensure_ascii = False)};", "",
        f"const TAKAFUJI_MODE = {json                                   .dumps(mode,                                                            indent = 4, ensure_ascii = False)};", "",
        f"const TAKAFUJI_SOCIAL_MEDIA = {json                           .dumps(social_media,                                                    indent = 4, ensure_ascii = False)};", "",
        f"const TAKAFUJI_MUSIC_PLAYLISTS = {json                        .dumps([{'id': p['id'], 'name': p['name']} for p in MUSIC_PLAYLISTS],   indent = 4, ensure_ascii = False)};", "",
        f"const TAKAFUJI_MUSIC_TRACKS = {json                           .dumps(music_tracks,                                                    indent = 4, ensure_ascii = False)};", "",
        f"const TAKAFUJI_ELECTION_MUSIC_URL = {json                     .dumps(ELECTION_MUSIC_URL,                                              indent = 4, ensure_ascii = False)};", "",
        f"const TAKAFUJI_ENDING_MUSIC_URL = {json                       .dumps(ENDING_MUSIC_URL,                                                indent = 4, ensure_ascii = False)};", "",
        SHARED_UI_JS.strip(), "", cyoa_js.strip()
    ]

    os.makedirs(os.path.dirname(out_path), exist_ok = True)
    with open(out_path, "w", encoding = "utf-8") as f: f.write("\n".join(chunks))

def main():
    glossary        = parse_glossary        (os.path.join(TEXT_DIR, "Glossary.txt"))
    endings         = parse_endings         (os.path.join(TEXT_DIR, "Ending.txt"))
    music_tracks    = parse_music           (os.path.join(TEXT_DIR, "Music.txt"))
    social_media    = parse_social_media    (os.path.join(TEXT_DIR, "SocialMedia.txt"))
    achievements    = parse_achievements    (os.path.join(TEXT_DIR, "Achievement.txt"))
    _, y_bank       = parse_script          (os.path.join(TEXT_DIR, "Yuuki.txt"))
    _, s_bank       = parse_script          (os.path.join(TEXT_DIR, "Satsuki.txt"))

    yuuki_default = [
        "Q01",
        "Q02",
        "Q03",
        "Q04",
        "Q05",
        "Q06",
        "Q07",
        "Q08",
        "Q09B",
        "Q09-2B",
        "Q10BC",
        "Q11",
        "Q12",
        "Q13BCD",
        "Q14BCD",
        "Q15",
        "Q16",
        "Q17",
        "Q18BD",
        "Q19BD",
        "Q20",
        "Q21",
        "Q22",
        "Q23",
        "Q24",
        "Q25",
        "Q26",
        "Q27",
        "Q28",
        "Q29",
        "Q30",
        "Q31BCD",
        "Q32",
        "Q33BCD",
        "Q34ABCD",
        "Q34(-1ABCD/E)",
        "Q35",
        "Q36ABCD",
        "Q37ABCD",
        "Q38ABCD",
    ]

    satsuki_default = [
        "Q01",
        "Q02",
        "Q03",
        "Q04",
        "Q05",
        "Q06",
        "Q07",
        "Q08",
        "Q09",
        "Q10",
        "Q11",
        "Q12",
        "Q13",
        "Q14",
        "Q15",
        "Q16",
        "Q17",
        "Q18",
        "Q18-1",
        "Q19",
        "Q20",
        "Q21",
        "Q22",
        "Q23",
    ]

    sync_code1_achievements(os.path.join(SCRIPT_DIR, "Code1.js"), achievements)

    write_code2(os.path.join(SCRIPT_DIR, "Code2-Yuuki.js"),     "yuuki",    y_bank, yuuki_default,      endings, glossary, music_tracks, social_media, YUUKI_CYOA_JS)
    write_code2(os.path.join(SCRIPT_DIR, "Code2-Satsuki.js"),   "satsuki",  s_bank, satsuki_default,    endings, glossary, music_tracks, social_media, SATSUKI_CYOA_JS)

    assert "Common:"            not in y_bank["Q18BD"]["prompt"],           "Q18BD still has Common:"
    assert "Lone Independent:"  not in y_bank["Q18BD"]["prompt"],           "Q18BD still has Lone Independent:"
    assert "Two Independents:"  not in y_bank["Q18BD"]["prompt"],           "Q18BD still has Two Independents:"
    assert "Two Independents:"  not in y_bank["Q18BD"]["prompt_two_ind"],   "Q18BD two_ind still has Two Independents:"

    print(f"Parsed {len(glossary)} glossary entries, {len(endings)} endings, {len(music_tracks)} music tracks, {len(social_media)} tweets, and {len(achievements)} achievements")
    print(f"Yuuki   : {len(y_bank)} questions, Script/Code2-Yuuki.js")
    print(f"Satsuki : {len(s_bank)} questions, Script/Code2-Satsuki.js")

if __name__ == "__main__": main()