import colorsys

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
    hue, sat, lit = _hex_to_hsl(color_hex)

    s_dark      = min(0.80, max(0.48, sat))
    s_mid       = min(0.74, max(0.42, sat * 0.92))
    s_border    = min(0.48, max(0.28, sat * 0.68))
    s_light     = min(0.54, max(0.28, sat * 0.64))
    s_accent    = min(0.84, max(0.55, sat * 1.08))
    l_top       = min(lit,  0.56)
    l_mid       = max(0.18, l_top - 0.07)
    l_win_solid = max(0.15, l_top - 0.12)
    l_dark      = max(0.12, l_top - 0.16)
    l_deepest   = max(0.09, l_top - 0.21)

    deepest         = _hsl_hex(hue, s_dark,         l_deepest)
    container_solid = _hsl_hex(hue, s_dark,         l_deepest + 0.03)
    dark            = _hsl_hex(hue, s_dark,         l_dark)
    container_top   = _hsl_hex(hue, s_dark,         l_dark + 0.03)
    window_solid    = _hsl_hex(hue, s_dark,         l_win_solid)
    header_mid      = _hsl_hex(hue, s_dark,         l_mid)
    header_solid    = _hsl_hex(hue, s_dark,         l_mid + 0.02)
    modal_head_bot  = _hsl_hex(hue, s_dark,         l_mid)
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
        "--tk-window-solid"             : window_solid,
        "--tk-header-mid"               : header_mid,
        "--tk-header-solid"             : header_solid,
        "--tk-modal-head-bot"           : modal_head_bot,
        "--tk-base"                     : color_hex,
        "--tk-bright"                   : _hsl_hex          (hue, s_accent,         min(0.58, max(lit, 0.42))),
        "--tk-active-hover-top"         : active_hov_top,
        "--tk-active-hover-border"      : container_top,
        "--tk-scrollbar-thumb"          : _hsl_hex          (hue, s_border,         0.46),
        "--tk-border"                   : border,
        "--tk-border-soft"              : _hsl_hex          (hue, s_border,         0.74),
        "--tk-border-subtle"            : _hsl_hex          (hue, s_border,         0.79),
        "--tk-border-dashed"            : _hsl_hex          (hue, s_border,         0.83),
        "--tk-border-row"               : _hsl_hex          (hue, s_border,         0.88),
        "--tk-surface-bot"              : surface_bot,
        "--tk-surface-alt"              : _hsl_hex          (hue, s_light,          0.97),
        "--tk-surface-overlay"          : _hsl_hex          (hue, s_light,          0.965),
        "--tk-head-top"                 : _hsl_hex          (hue, s_light,          0.93),
        "--tk-head-bot"                 : _hsl_hex          (hue, s_light,          0.87),
        "--tk-btn-bot"                  : _hsl_hex          (hue, s_light,          0.97),
        "--tk-btn-hover"                : _hsl_hex          (hue, s_light,          0.89),
        "--tk-btn-active-top"           : _hsl_hex          (hue, s_light,          0.89),
        "--tk-hover-bg"                 : _hsl_hex          (hue, s_light,          0.95),
        "--tk-checked-bg"               : _hsl_hex          (hue, s_light,          0.90),
        "--tk-select-bg"                : _hsl_hex          (hue, s_light,          0.97),
        "--tk-select-hover-bot"         : _hsl_hex          (hue, s_light,          0.89),
        "--tk-select-opt-hover"         : _hsl_hex          (hue, s_light,          0.85),
        "--tk-input-focus-bg"           : _hsl_hex          (hue, s_light,          0.98),
        "--tk-ink"                      : ink,
        "--tk-ink-strong"               : ink_strong,
        "--tk-ink-btn"                  : _hsl_hex          (hue, s_dark,           0.14),
        "--tk-ink-checked"              : _hsl_hex          (hue, s_dark,           0.12),
        "--tk-tooltip-link"             : _hsl_hex          (hue, s_dark,           0.28),
        "--tk-ink-light"                : _hsl_hex          (hue, s_light + 0.14,   0.90),
        "--tk-ink-light-dim"            : _hsl_hex          (hue, s_light + 0.08,   0.79),
        "--tk-ink-light-bright"         : _hsl_hex          (hue, s_light + 0.12,   0.93),
        "--tk-witty-quote"              : _hsl_hex          (hue, s_light + 0.14,   0.91),
        "--tk-tooltip-bg"               : _hsl_hex          (hue, s_mid,            0.12),
        "--tk-tooltip-fg"               : _hsl_hex          (hue, s_light,          0.97),
        "--tk-tooltip-border"           : _hsl_hex          (hue, s_accent,         0.56),
        "--tk-map-tooltip-underline"    : _hsl_hex          (hue, s_accent,         0.72),
        "--tk-glass-bg"                 : _hsl_rgba         (hue, s_dark,           0.10, 0.92),
        "--tk-glass-footer"             : _hsl_rgba         (hue, s_dark,           0.13, 0.72),
        "--tk-glass-track"              : _hsl_rgba         (hue, s_dark,           0.10, 0.6),
        "--tk-card-border-alpha"        : _hsl_rgba         (hue, s_dark,           0.30, 0.32),
        "--tk-credits-underline"        : _hsl_rgba         (hue, s_light + 0.14,   0.90, 0.45),
        "--tk-select-arrow"             : _select_arrow_url (arrow_stroke),
        "--tk-select-arrow-hover"       : _select_arrow_url (arrow_hov),
        "--tk-tv-bg-top"                : _hsl_rgba         (hue, s_dark,           0.10, 0.96),
        "--tk-tv-border"                : _hsl_rgba         (hue, s_accent,         0.64, 0.36),
        "--tk-tv-head-2"                : _hsl_hex          (hue, s_dark,           0.14),
        "--tk-tv-text"                  : _hsl_hex          (hue, s_light,          0.97),
        "--tk-tv-meta"                  : _hsl_hex          (hue, s_light + 0.10,   0.85),
        "--tk-tv-sub"                   : _hsl_hex          (hue, s_light + 0.05,   0.72),
        "--tk-tv-avatar-bg"             : _hsl_hex          (hue, s_dark, 0.12),
        "--tk-tv-ticker-bg"             : _hsl_rgba         (hue, s_dark,           0.06, 0.74),
        "--tk-tv-ticker-fg"             : _hsl_hex          (hue, s_light + 0.10,   0.84),
        "--tk-mp-bg-top"                : _hsl_rgba         (hue, s_dark,           0.12, 0.96),
        "--tk-mp-top-2"                 : _hsl_rgba         (hue, s_dark,           0.16, 0.35),
        "--tk-mp-badge-bg"              : _hsl_rgba         (hue, s_dark,           0.07, 0.55),
        "--tk-mp-badge-border"          : _hsl_rgba         (hue, s_accent,         0.64, 0.30),
        "--tk-mp-badge-fg"              : _hsl_hex          (hue, s_light + 0.12,   0.78),
        "--tk-mp-eq"                    : _hsl_hex          (hue, s_accent,         0.65),
        "--tk-mp-artist"                : _hsl_hex          (hue, s_light + 0.10,   0.76),
        "--tk-mp-btn-fg"                : _hsl_hex          (hue, s_light + 0.12,   0.86),
        "--tk-mp-btn-hover-border"      : _hsl_rgba         (hue, s_accent,         0.70, 0.28),
        "--tk-mp-btn-focus-border"      : _hsl_hex          (hue, s_accent,         0.72),
        "--tk-mp-btn-active-bg"         : _hsl_rgba         (hue, s_dark,           0.32, 0.48),
        "--tk-mp-btn-active-border"     : _hsl_rgba         (hue, s_accent,         0.65, 0.55),
        "--tk-mp-play-bot"              : _hsl_hex          (hue, s_dark,           l_mid),
        "--tk-mp-play-border"           : _hsl_rgba         (hue, s_accent,         0.75, 0.52),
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