import json, os, re

from .config import GLOSSARY_IMAGE_TERMS, IMAGE_BASE_URL, IMAGE_DIR, MUSIC_BASE_URL, MUSIC_PLAYLISTS, STAT_BOARD_LAYOUT

def join_text_lines(lines):
    out = ""

    for raw in lines:
        part = raw.strip()

        if      not part                                                                                                        : continue
        if      not out                                                                                                         : out =     part
        elif    out.endswith(("—", "–", "(", "[", "“")) or part.startswith(("—", ",", ".", ";", ":", "!", "?", ")", "]", "”"))  : out +=    part
        else                                                                                                                    : out +=    " " + part

    return out

def _resolve_term_image_url(term):
    if os.path.isdir(IMAGE_DIR):
        for ext in (".webp", ".png", ".jpg", ".jpeg"):
            fname = f"{term}{ext}"
            if os.path.exists(os.path.join(IMAGE_DIR, fname)): return f"{IMAGE_BASE_URL}/{fname}"

    return f"{IMAGE_BASE_URL}/{term}.webp"

def parse_glossary(filepath):
    with open(filepath, "r", encoding = "utf-8") as f: lines = [l.rstrip("\r\n") for l in f]

    entries     = []
    cur_term    = None
    cur_body    = []

    def push_entry(term, body):
        entry = {"searchString": term, "explanationText": join_text_lines(body)}
        if term in GLOSSARY_IMAGE_TERMS: entry["imageUrl"] = _resolve_term_image_url(term)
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

    assert count == 1, "[!] Could not locate campaignTrail_temp.achievements in Code/1.js"
    with open(code1_path, "w", encoding = "utf-8") as f: f.write(new_src)

def parse_quotes(filepath):
    with open(filepath, "r", encoding = "utf-8") as f: lines = [l.rstrip("\r\n") for l in f]

    pools   = {"yuuki": [], "satsuki": [], "moheiji": []}
    cur_key = None

    for line in lines:
        stripped = line.strip()
        if not stripped: continue

        if      not line.startswith(" ") and stripped.endswith(":") and stripped[:-1].lower() in pools  : cur_key = stripped[:-1].lower()
        elif    cur_key is not None                                                                     : pools[cur_key].append(stripped)

    for key, items in pools.items(): assert items, f"[!] Empty '{key.capitalize()}:' pool in {filepath}"
    return pools

def sync_code1_quotes(code1_path, quotes):
    with open(code1_path, "r", encoding = "utf-8") as f: src = f.read()

    block           = f"var TAKAFUJI_QUOTES = {json.dumps(quotes, indent = 4, ensure_ascii = False)};"
    new_src, count  = re.subn(r"(?:const|var)\s+TAKAFUJI_QUOTES\s*=\s*\{[\s\S]*?\n\};", lambda _m: block, src, count = 1)

    assert  count == 1, "[!] Could not locate TAKAFUJI_QUOTES in Code/1.js"
    with    open(code1_path, "w", encoding = "utf-8") as f: f.write(new_src)

def sync_code1_endings(code1_path, endings):
    with open(code1_path, "r", encoding = "utf-8") as f: src = f.read()

    catalog         = {code: {"title": data.get("title", code)} for code, data in endings.items()}
    block           = f"const TAKAFUJI_ENDING_CATALOG = {json.dumps(catalog, indent = 4, ensure_ascii = False)};"
    new_src, count  = re.subn(r"const TAKAFUJI_ENDING_CATALOG\s*=\s*\{[\s\S]*?\n\};", lambda _m: block, src, count = 1)

    assert count == 1, "[!] Could not locate TAKAFUJI_ENDING_CATALOG in Code/1.js"
    with open(code1_path, "w", encoding = "utf-8") as f: f.write(new_src)

def sync_code1_credits_tooltip(code1_path, glossary):
    tip = next((e["explanationText"] for e in glossary if e["searchString"].lower() == "coding and english assistance"), "")
    if not tip: return

    with open(code1_path, "r", encoding = "utf-8") as f: src = f.read()

    line            = f"const TAKAFUJI_CREDITS_ASSISTANCE_TIP = {json.dumps(tip, ensure_ascii = False)};"
    new_src, count  = re.subn(r"const TAKAFUJI_CREDITS_ASSISTANCE_TIP\s*=\s*\"(?:\\.|[^\"\\])*\";", lambda _m: line, src, count = 1)

    assert count == 1, "[!] Could not locate TAKAFUJI_CREDITS_ASSISTANCE_TIP in Code/1.js"
    with open(code1_path, "w", encoding = "utf-8") as f: f.write(new_src)

CODE1_SECTIONS = ("Prologue", "Election", "Yuuki", "Satsuki", "Moheiji", "Difficulty")

def parse_code1_text(filepath):
    with open(filepath, "r", encoding = "utf-8") as f: lines = [l.rstrip("\r\n") for l in f]

    raw_sections    = {}
    cur_section     = None

    for line in lines:
        stripped = line.strip()

        if not line.startswith(" ") and stripped.endswith(":") and stripped[:-1] in CODE1_SECTIONS:
            cur_section                 = stripped[:-1]
            raw_sections[cur_section]   = []
        elif cur_section is not None: raw_sections[cur_section].append(line)

    parsed = {}

    for name in CODE1_SECTIONS:
        assert name in raw_sections, f"[!] Missing '{name}:' section in {filepath}"

        if name == "Difficulty": parsed[name] = [ln.strip() for ln in raw_sections[name] if ln.strip()]
        else:
            paragraphs  = []
            buf         = []

            for ln in raw_sections[name]:
                if ln.strip(): buf.append(ln)
                elif buf:
                    paragraphs.append(join_text_lines(buf))
                    buf = []

            if buf: paragraphs.append(join_text_lines(buf))
            parsed[name] = paragraphs

        assert parsed[name], f"[!] Empty '{name}:' section in {filepath}"

    return parsed

def sync_code1_text(code1_path, sections):
    with open(code1_path, "r", encoding = "utf-8") as f: src = f.read()

    def bold_names(text, tag):
        for name in ("Shinonome Satsuki", "Tatsumi Moheiji", "Oojima Yuuki"): text = re.sub(rf"(?<!<b>)(?<!<strong>)(?<!\w){re.escape(name)}(?!\w)", f"<{tag}>{name}</{tag}>", text)
        return text

    def replace_once(pattern, repl_fn, label):
        nonlocal src
        src, count = re.subn(pattern, repl_fn, src, count = 1)
        assert count == 1, f"[!] Could not locate {label} in Code/1.js"

    site_paras      = []
    prologue_paras  = []
    raw_prologue    = sections["Prologue"]

    for idx, para in enumerate(raw_prologue):
        s_para = bold_names(para, "b")
        p_para = bold_names(para, "b")

        if idx == 0 and s_para.startswith("Takafuji Academy"):
            s_para = '<span style="float: left; font-weight: 700; font-size: 3.3em; line-height: 0.78; margin: 2px 6px 0 0; color: #006464;">T</span><b style="color: #006464;">akafuji Academy</b>' + s_para[len("Takafuji Academy"):]
            p_para = "<b>Takafuji Academy</b>" + p_para[len("Takafuji Academy"):]

        margin = "0 0 8px 0" if idx < len(raw_prologue) - 1 else "0"

        site_paras      .append(f'<p style="margin: {margin};">{s_para}</p>')
        prologue_paras  .append(f"<p>{p_para}</p>")

    site_desc_html = '<div style="text-align: justify; line-height: 1.5; padding: 2px 4px;">' + "".join(site_paras) + "</div>"
    replace_once(r'("site_description"\s*:\s*)"(?:\\.|[^"\\])*"', lambda m: m.group(1) + json.dumps(site_desc_html, ensure_ascii = False), "election_json site_description")

    prologue_js = "const prologueHtml =\n" + " +\n".join(f"                {json.dumps(p, ensure_ascii = False)}" for p in prologue_paras) + ";"
    replace_once(r'const prologueHtml\s*=\s*(?:"(?:\\.|[^"\\])*"(?:\s*\+\s*)?)+;', lambda _m: prologue_js, "patchIntroScreen prologueHtml")

    election_html = "".join(f"<p>{bold_names(p, 'strong')}</p>" for p in sections["Election"])
    replace_once(r'("summary"\s*:\s*)"(?:\\.|[^"\\])*"', lambda m: m.group(1) + json.dumps(election_html, ensure_ascii = False), "election_json summary")

    for pk, key in ((1001, "Yuuki"), (1002, "Satsuki"), (1003, "Moheiji")):
        desc = "<br><br>".join(sections[key])
        desc = re.sub(r"^(\[[^\]]+\])", r'<b style="color: #006464;">\1</b>', desc)

        replace_once(rf'("pk"\s*:\s*{pk}[\s\S]*?"description"\s*:\s*)"(?:\\.|[^"\\])*"', lambda m, val = desc: m.group(1) + json.dumps(val, ensure_ascii = False), f"{key} (pk {pk}) description")

    diff_lines = []

    for idx, line in enumerate(sections["Difficulty"]):
        fmt = re.sub(r"^([A-Za-z][A-Za-z0-9 ]*:)(?=\s)", r"<strong>\1</strong>", line)
        fmt = re.sub(r"(?<!\w)(\d+%)", r"<strong>\1</strong>", fmt)

        if idx < len(sections["Difficulty"]) - 1: fmt += "<br>"
        diff_lines.append(fmt)

    diff_js = "if (descBox) descBox.innerHTML =\n" + " +\n".join(f"                {json.dumps(ln, ensure_ascii = False)}" for ln in diff_lines) + ";"
    replace_once(r'if \(descBox\) descBox\.innerHTML\s*=\s*(?:"(?:\\.|[^"\\])*"(?:\s*\+\s*)?)+;', lambda _m: diff_js, "patchSetupScreens descBox.innerHTML")

    with open(code1_path, "w", encoding = "utf-8") as f: f.write(src)

def parse_social_media(filepath):
    if not os.path.exists(filepath): return []
    with open(filepath, "r", encoding = "utf-8") as f: raw = f.read()

    posts       = []
    header_re   = re.compile(r"^\[([^|\]]+)\|\s*([^|\]]+)(?:\|\s*((?:[^\[\]]|\[[^\]]*\])+))?\]\s*(.+?)\s*\((@[^)]+)\)\s*$")
    reply_re    = re.compile(r"^(>+)\s*(?:\[\+?(\d+)\]\s*)?(.+?)\s*\((@[^)]+)\)\s*:\s*(.+)$")

    def find_avatar(author_name):
        for term in GLOSSARY_IMAGE_TERMS:
            if re.search(rf"\b{re.escape(term)}\b", author_name): return _resolve_term_image_url(term)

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

def parse_stats(filepath):
    if not os.path.exists(filepath): return {"yuuki": [], "satsuki": []}
    with open(filepath, "r", encoding = "utf-8") as f: raw = f.read()

    image_by_stem = {}

    if os.path.isdir(IMAGE_DIR):
        for fname in sorted(os.listdir(IMAGE_DIR)):
            stem, ext = os.path.splitext(fname)
            if ext.lower() in (".webp", ".png", ".jpg", ".jpeg"):
                key_l = stem.lower()
                if key_l not in image_by_stem or ext.lower() == ".webp": image_by_stem[key_l] = fname

    raw_stats   = {"yuuki": {}, "satsuki": {}}
    order       = {"yuuki": [], "satsuki": []}
    header_re   = re.compile(r"^\s*([A-Za-z]+)\s*/\s*([A-Za-z0-9 _\-]+)\s*$")
    cmp_re      = re.compile(r"^(?:(pre|primary|runoff)\s*,\s*)?(>=|<=|!=|==|=|>|<)\s*(-?\d+)$", re.I)

    for block in re.split(r"\r?\n\s*\r?\n", raw.strip()):
        lines = [ln.strip() for ln in block.splitlines() if ln.strip() and not ln.strip().startswith("#")]
        if len(lines) < 2: continue

        m = header_re.match(lines[0])
        if not m: continue

        mode = m.group(1).strip().lower()
        key  = re.sub(r"\s+", " ", m.group(2).strip())

        if mode not in raw_stats: continue
        tiers = []

        for ln in lines[1:]:
            parts = [p.strip() for p in ln.split("|")]

            if len(parts) >= 3:
                cond_raw    = re.sub(r"\s+", " ", parts[0])
                cm          = cmp_re.match(cond_raw)

                if cm:
                    phase_pre   = f"{cm.group(1).lower()}," if cm.group(1) else ""
                    cond        = f"{phase_pre}{cm.group(2)} {cm.group(3)}"
                else: cond      = cond_raw

                word    = re.sub(r"\s+", " ", parts[1])
                quote   = "|".join(parts[2:]).strip()

            elif len(parts) == 2:
                word    = re.sub(r"\s+", " ", parts[0])
                cond    = f"state:{word.lower()}"
                quote   = parts[1]

            else: continue

            if not word: continue
            tiers.append({"cond": cond, "word": word, "quote": quote})

        if not tiers: continue

        img_file    = image_by_stem.get(key.lower(), "")
        img_url     = f"{IMAGE_BASE_URL}/{img_file}" if img_file else ""
        layout      = STAT_BOARD_LAYOUT.get(mode, {})
        right_set   = {k.lower() for k in layout.get("right", [])}
        col         = "right" if key.lower() in right_set else "left"

        raw_stats[mode][key] = {"key": key, "label": key, "col": col, "image": img_url, "tiers": tiers}
        if key not in order[mode]: order[mode].append(key)

    stats = {"yuuki": [], "satsuki": []}

    for mode in ("yuuki", "satsuki"):
        layout          = STAT_BOARD_LAYOUT.get(mode, {})
        ordered_keys    = list(layout.get("left", [])) + list(layout.get("right", []))
        seen            = set()

        for k in ordered_keys:
            if k in raw_stats[mode]:
                stats[mode].append(raw_stats[mode][k])
                seen.add(k)

        for k in order[mode]:
            if k not in seen: stats[mode].append(raw_stats[mode][k])

    return stats

def parse_vp_text(filepath):
    if not os.path.exists(filepath): return {"yuuki": {}, "satsuki": {}}
    with open(filepath, "r", encoding = "utf-8") as f: raw = f.read()

    out         = {"yuuki": {}, "satsuki": {}}
    header_re   = re.compile(r"^\s*([A-Za-z]+)\s*/\s*([A-Za-z0-9 _\-]+)\s*$")

    for block in re.split(r"\r?\n\s*\r?\n", raw.strip()):
        lines = [ln.strip() for ln in block.splitlines() if ln.strip()]
        if len(lines) < 2: continue

        m = header_re.match(lines[0])
        if not m: continue

        mode    = m.group(1).strip().lower()
        key     = m.group(2).strip()

        if mode not in out: continue

        out[mode][key] = join_text_lines(lines[1:])

    return out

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

        pl_id = next((p["id"] for p in MUSIC_PLAYLISTS if p["min"] <= num <= p["max"]), "")
        if not pl_id: continue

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
                        else                                : filtered.append(p)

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

def parse_personal_endings(filepath):
    with open(filepath, "r", encoding = "utf-8") as f: lines = [l.rstrip("\r\n") for l in f]

    entries     = {}
    cur_key     = None
    cur_title   = ""
    cur_paras   = []
    cur_para    = []
    header_re   = re.compile(r"^((?:Yuuki|Satsuki)/[A-Za-z0-9/]+):\s*(.*)$")

    def flush():
        if cur_key:
            if cur_para: cur_paras.append(join_text_lines(cur_para))
            entries[cur_key] = {"title": cur_title, "html" : "".join(f"<p>{p}</p>" for p in cur_paras if p)}

    for line in lines:
        stripped    = line.strip()
        m           = header_re.match(stripped)

        if m and not line.startswith(" "):
            flush()

            cur_key     = m.group(1).strip()
            cur_title   = m.group(2).strip()
            cur_paras   = []
            cur_para    = []
        elif not stripped:
            if cur_para:
                cur_paras.append(join_text_lines(cur_para))
                cur_para = []
        else: cur_para.append(stripped)

    flush()
    return entries

def parse_wiki_ending(filepath):
    with open(filepath, "r", encoding = "utf-8") as f: lines = [l.rstrip("\r\n") for l in f]

    blocks      = {}
    cur_key     = None
    cur_paras   = []
    cur_para    = []
    header_re   = re.compile(r"^([A-Za-z0-9/_-]+):$")

    def flush():
        if cur_key:
            if cur_para: cur_paras.append(join_text_lines(cur_para))
            blocks[cur_key] = "\n\n".join(p for p in cur_paras if p)

    for line in lines:
        stripped    = line.strip()
        m           = header_re.match(stripped)

        if m and not line.startswith(" "):
            flush()

            cur_key     = m.group(1).strip()
            cur_paras   = []
            cur_para    = []
        elif not stripped:
            if cur_para:
                cur_paras.append(join_text_lines(cur_para))
                cur_para = []
        else: cur_para.append(stripped)

    flush()
    return blocks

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