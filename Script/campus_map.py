from .config import CAMPUS_GRID, PRECINCTS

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

        nx1 = -1 if dy1 > 0 else ( 1 if dy1 < 0 else 0)
        ny1 =  1 if dx1 > 0 else (-1 if dx1 < 0 else 0)
        nx2 = -1 if dy2 > 0 else ( 1 if dy2 < 0 else 0)
        ny2 =  1 if dx2 > 0 else (-1 if dx2 < 0 else 0)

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