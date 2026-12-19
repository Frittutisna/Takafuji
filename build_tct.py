#!/usr/bin/env python3
"""
Takafuji Campaign Trail — Code 2 Generator
Reads Text/Yuuki.txt, Text/Satsuki.txt, Text/Ending.txt, and Text/Glossary.txt
and generates playable NCT / Campaign Trail Showcase Code 2 files:
  - Text/Code2_Yuuki.txt
  - Text/Code2_Satsuki.txt
"""

import json
import os
import re

ROOT = os.path.dirname(os.path.abspath(__file__))
TEXT_DIR = os.path.join(ROOT, "Text")

# ---------------------------------------------------------------------------
# 1. Shared Data: 5 Issue Axes & 18 Campus Precincts (Total = 6,000 students)
# ---------------------------------------------------------------------------

ISSUES = [
    {
        "pk": 501,
        "key": "Clubs",
        "name": "Club Policy",
        "description": "Whether Takafuji Academy should preserve and expand all student clubs or enforce strict ROI-based audits and dissolutions.",
        "stances": [
            "Expand All Club Budgets",
            "Protect Endangered Clubs",
            "Moderate Club Protection",
            "Balanced Oversight",
            "Targeted Efficiency Audits",
            "Strict Club Reform Plan",
            "Full Austerity Purge",
        ],
    },
    {
        "pk": 502,
        "key": "FinAid",
        "name": "FinAid & Classism",
        "description": "Whether to dismantle institutional classism and protect FinAid grants or convert non-performing grants into interest-bearing loans.",
        "stances": [
            "Abolish Forced Labor & Expand Grants",
            "Strong Anti-Discrimination Reform",
            "Protect Existing FinAid Grants",
            "Pragmatic Oversight Review",
            "Conditional Waivers & Accountability",
            "Convert Non-Performing Grants to Loans",
            "Full Loan Conversion & Strict Hierarchy",
        ],
    },
    {
        "pk": 503,
        "key": "Gov",
        "name": "Governance Style",
        "description": "Grassroots Independent reform challenging the Big Three duopoly versus institutional order backed by Treasury, Security, or General Affairs.",
        "stances": [
            "Full Grassroots Anti-Establishment",
            "Independent Outsider Reform",
            "Cautious Reformer",
            "Pragmatic Balance",
            "Institutional Cooperation",
            "Big Three Administrative Order",
            "Unchecked Machine Authority",
        ],
    },
    {
        "pk": 504,
        "key": "Econ",
        "name": "Campus Economy",
        "description": "Repealing the 80% Rule and opening vendor contracts to competitive bidding versus maintaining regulated vendor orthodoxy and strict ledgers.",
        "stances": [
            "Repeal 80% Rule & Triple Lock",
            "Open Competitive Bidding",
            "Flexible Purchasing Rules",
            "Balanced Budget Realism",
            "Fiscal Prudence",
            "Preserve Regulated Vendor Contracts",
            "Strict Orthodoxy & Treasury Control",
        ],
    },
    {
        "pk": 505,
        "key": "Optics",
        "name": "Campaign Optics",
        "description": "Warm, personal grassroots sincerity versus polished, data-driven technocratic professionalism.",
        "stances": [
            "Raw Grassroots Heart",
            "Personal & Relatable Appeal",
            "Warm Underdog Sincerity",
            "Balanced Statesmanship",
            "Disciplined Professionalism",
            "Formal Technocratic Poise",
            "Cold Corporate Precision",
        ],
    },
]

ISSUE_KEY_TO_PK = {i["key"]: i["pk"] for i in ISSUES}

# 18 Precincts summing to 6,000 students (600 EVs = 1 EV per 10 students)
# Coordinates fit cleanly inside jquery.usmap's 930x590 Raphael viewBox!
PRECINCTS = [
    # (pk, abbr, name, students, Clubs, FinAid, Gov, Econ, Optics, weights, poll_close, rect_xywh)
    (101, "Y1", "1st-Year Wing",                 450, -0.2, -0.1, -0.2,  0.0, -0.2, (1.0, 0.9, 1.0, 0.8, 1.3), 25, ( 25,  30, 205, 110)),
    (102, "Y2", "2nd-Year Wing",                 450, -0.3,  0.0, -0.1,  0.0, -0.2, (1.1, 0.9, 1.0, 0.9, 1.1), 30, (245,  30, 205, 110)),
    (103, "Y3", "3rd-Year Wing",                 450,  0.3,  0.2,  0.4,  0.3,  0.4, (1.0, 0.8, 1.1, 1.1, 1.2), 35, (465,  30, 205, 110)),
    (104, "LB", "Library & Academic Wing",       350,  0.6,  0.2,  0.4,  0.6,  0.7, (1.1, 0.8, 1.0, 1.3, 1.4), 40, (685,  30, 220, 110)),
    (105, "AH", "Arts & Hobbies Wing",           350, -0.9, -0.3, -0.7, -0.6, -0.6, (1.6, 1.0, 1.3, 1.2, 1.1), 20, ( 25, 160, 195, 120)),
    (106, "CM", "Culture & Music Annex",         300, -0.5, -0.2, -0.2, -0.3, -0.1, (1.4, 0.9, 1.0, 1.0, 1.0), 45, ( 25, 295, 195, 120)),
    (107, "MH", "Main Hall & Courtyard",         400, -0.1,  0.0,  0.0,  0.0,  0.0, (1.1, 1.1, 1.1, 1.0, 1.3), 60, (235, 160, 225, 120)),
    (108, "CN", "Main Canteen",                  400, -0.2, -0.1, -0.2, -0.1, -0.3, (1.1, 1.0, 1.0, 1.2, 1.1), 50, (235, 295, 225, 120)),
    (109, "AF", "Athletic Field & Track",        350,  0.2,  0.5,  0.2, -0.1,  0.1, (1.4, 1.2, 0.9, 1.0, 0.9), 55, (475, 160, 200, 120)),
    (110, "GY", "Gymnasium & Martial Arts",      300,  0.4,  0.4,  0.5,  0.2,  0.4, (1.3, 1.1, 1.1, 0.9, 1.0), 65, (475, 295, 200, 120)),
    (111, "TR", "Treasury & Council Wing",       250,  0.9,  0.6,  0.9,  0.9,  0.9, (1.3, 1.0, 1.4, 1.5, 1.3), 70, (690, 160, 215,  78)),
    (112, "GA", "General Affairs & Maint.",      250, -0.5,  0.3,  0.5, -0.4, -0.2, (1.2, 1.1, 1.4, 1.2, 0.9), 75, (690, 250, 215,  78)),
    (113, "SC", "Security HQ & Gatehouse",       200,  0.2,  0.3,  0.9,  0.6,  0.6, (0.9, 1.0, 1.6, 1.2, 1.1), 80, (690, 340, 215,  75)),
    (114, "AS", "Asougi Media Center",           150,  0.0, -0.2, -0.3,  0.0,  0.2, (0.9, 1.0, 1.2, 0.9, 1.6), 45, ( 25, 435, 160, 120)),
    (115, "FA", "FinAid Office & Work-Study",    300, -0.3, -1.0, -0.6, -0.4, -0.4, (1.0, 1.8, 1.3, 1.1, 0.9), 85, (200, 435, 165, 120)),
    (116, "TK", "Takos & Shopping Arcade",       300, -0.2,  0.0,  0.1,  0.7,  0.0, (1.0, 0.8, 0.9, 1.7, 0.9), 60, (380, 435, 165, 120)),
    (117, "MS", "Campus Metro Station",          450, -0.1, -0.1, -0.1, -0.1, -0.2, (1.1, 1.1, 1.1, 1.1, 1.1), 90, (560, 435, 165, 120)),
    (118, "DM", "Dormitories (Boys' & Girls')",  300, -0.2, -0.2,  0.0,  0.0, -0.1, (1.0, 1.1, 1.0, 0.9, 1.2), 75, (740, 435, 165, 120)),
]

assert sum(p[3] for p in PRECINCTS) == 6000, "Precinct students must sum to 6,000!"

CANDIDATE_ISSUES = {
    1001: (-0.75, -0.30, -0.60, -0.30, -0.70),  # Yuuki
    1002: ( 0.85,  0.80,  0.75,  0.85,  0.85),  # Satsuki
    1003: (-0.60,  0.25,  0.40, -0.45, -0.20),  # Moheiji
    1004: (-0.20, -0.10, -0.50,  0.10,  0.20),  # Ayame
    1005: (-0.40, -0.10, -0.70, -0.20, -0.50),  # Other Independents
}

RUNNING_MATE_ISSUES = {
    2001: (-0.90, -0.30, -0.70, -0.30, -0.80),  # CRC
    2002: ( 0.90,  0.80,  0.85,  0.90,  0.90),  # Functional Groups
    2003: (-0.50,  0.40,  0.60, -0.50, -0.10),  # GA Lieutenants
}


def build_usmap_shapes():
    """Returns rounded architectural SVG paths { ABBR: 'M...Z' } and label metadata for 18 campus precincts."""
    shapes = {}
    labels = []
    r = 10  # rounded corner radius for crisp architectural building blocks
    for p in PRECINCTS:
        abbr, name, students = p[1], p[2], p[3]
        x, y, w, h = p[11]
        # Rounded rectangle path using SVG arcs (works natively in SVG <path>)
        shapes[abbr] = (
            f"M{x+r},{y}"
            f"L{x+w-r},{y}Q{x+w},{y} {x+w},{y+r}"
            f"L{x+w},{y+h-r}Q{x+w},{y+h} {x+w-r},{y+h}"
            f"L{x+r},{y+h}Q{x},{y+h} {x},{y+h-r}"
            f"L{x},{y+r}Q{x},{y} {x+r},{y}Z"
        )
        short_name = name.replace(" (Boys' & Girls')", "").replace(" & ", " / ")
        labels.append({
            "abbr": abbr,
            "name": short_name,
            "students": students,
            "x": x,
            "y": y,
            "w": w,
            "h": h,
            "cx": x + w // 2,
            "cy": y + h // 2,
        })
    return shapes, labels


# ---------------------------------------------------------------------------
# 2. Parsers for Glossary.txt, Ending.txt, Yuuki.txt, and Satsuki.txt
# ---------------------------------------------------------------------------

def parse_glossary(filepath):
    with open(filepath, "r", encoding="utf-8") as f:
        lines = [l.rstrip("\r\n") for l in f]
    entries = []
    cur_term = None
    cur_body = []
    for line in lines:
        if re.match(r"^[A-Za-z0-9%'\- ]+:$", line.strip()) and not line.startswith(" "):
            if cur_term and cur_body:
                entries.append({
                    "searchString": cur_term,
                    "explanationText": " ".join(cur_body).strip(),
                })
            cur_term = line.strip()[:-1]
            cur_body = []
        elif line.strip():
            cur_body.append(line.strip())
    if cur_term and cur_body:
        entries.append({
            "searchString": cur_term,
            "explanationText": " ".join(cur_body).strip(),
        })
    # Sort longest searchString first so multi-word terms match before sub-words
    entries.sort(key=lambda e: -len(e["searchString"]))
    return entries


def parse_endings(filepath):
    with open(filepath, "r", encoding="utf-8") as f:
        lines = [l.rstrip("\r\n") for l in f]
    endings = {}
    cur_code = None
    cur_title = None
    cur_paras = []
    cur_para = []
    header_re = re.compile(r"^([A-Z0-9/]+):\s+(.+)$")

    def flush():
        if cur_code:
            if cur_para:
                cur_paras.append(" ".join(cur_para).strip())
            if "/" in cur_code:
                # Split PB/PD cleanly so PB only sees PB's closing and PD only sees PD's closing
                subs = [s.strip() for s in cur_code.split("/")]
                titles = [t.strip() for t in cur_title.split("/")]
                for idx, sub in enumerate(subs):
                    sub_title = titles[idx] if idx < len(titles) else cur_title
                    filtered = []
                    for p in cur_paras:
                        if p.startswith("PB:"):
                            if sub == "PB":
                                filtered.append(p[3:].strip().lstrip("(").rstrip(")"))
                        elif p.startswith("PD:"):
                            if sub == "PD":
                                filtered.append(p[3:].strip().lstrip("(").rstrip(")"))
                        else:
                            filtered.append(p)
                    html = f"<h3>{sub_title}</h3>" + "".join(f"<p>{p}</p>" for p in filtered if p)
                    endings[sub] = {"title": sub_title, "html": html}
            else:
                html = f"<h3>{cur_title}</h3>" + "".join(f"<p>{p}</p>" for p in cur_paras if p)
                endings[cur_code] = {"title": cur_title, "html": html}

    for line in lines:
        m = header_re.match(line.strip())
        if m and not line.strip().startswith(("PB: (", "PD: (", "RuntimeError:", "Developer Note:")):
            flush()
            cur_code = m.group(1).strip()
            cur_title = m.group(2).strip()
            cur_paras = []
            cur_para = []
        elif not line.strip():
            if cur_para:
                cur_paras.append(" ".join(cur_para).strip())
                cur_para = []
        else:
            cur_para.append(line.strip())
    flush()
    return endings


def parse_effects_block(raw):
    inner = raw.strip()[1:-1].strip()
    if not inner:
        return []
    ops = []
    for part in inner.split(","):
        part = part.strip()
        if not part:
            continue
        m = re.match(r"^([A-Za-z]+)\s*(\+=|-=|=|:)\s*(.+)$", part)
        if not m:
            continue
        var, op, val = m.group(1), m.group(2), m.group(3).strip()
        if op in ("+=", "-="):
            num = int(val)
            if op == "-=":
                num = -num
            ops.append({"var": var, "op": "add", "val": num})
        elif op == "=":
            try:
                ops.append({"var": var, "op": "set", "val": int(val)})
            except ValueError:
                ops.append({"var": var, "op": "set", "val": val})
        elif op == ":":
            ops.append({"var": var, "op": "ending", "val": val})
    return ops


def clean_q18_prompt(raw_prompt, ayame_passed=False):
    """
    Turns Q18A / Q18BD / Q18C conditional prompt markup
    ('Common: ... Lone Independent: ... Two Independents: ... Common: ...')
    into one clean, seamless prompt string with zero raw tags.
    """
    if "Lone Independent:" not in raw_prompt and "Two Independents:" not in raw_prompt:
        return raw_prompt
    # Split into tagged segments
    pattern = re.compile(r"(Common:|Lone Independent:|Two Independents:)")
    tokens = pattern.split(raw_prompt)
    # tokens = [prefix_before_first_tag, tag1, text1, tag2, text2, ...]
    out_parts = []
    if tokens[0].strip():
        out_parts.append(tokens[0].strip())
    i = 1
    while i + 1 < len(tokens):
        tag = tokens[i].strip()
        body = tokens[i + 1].strip()
        # Strip wrapping parens used in Q18A
        if body.startswith("(") and body.endswith(")"):
            body = body[1:-1].strip()
        if tag == "Common:":
            out_parts.append(body)
        elif tag == "Lone Independent:" and not ayame_passed:
            out_parts.append(body)
        elif tag == "Two Independents:" and ayame_passed:
            out_parts.append(body)
        i += 2
    # Join cleanly without double ellipses
    joined = " ".join(out_parts)
    joined = re.sub(r"\.\.\.\s*\.\.\.", " ", joined)
    joined = re.sub(r"\s+", " ", joined).strip()
    return joined


def parse_script(filepath):
    with open(filepath, "r", encoding="utf-8") as f:
        lines = [l.rstrip("\r\n") for l in f]

    q_re = re.compile(r"^(Q[0-9A-Za-z\-()/]+)\.\s*(\[[^\]]*\])?\s*(.*)$")
    c_re = re.compile(r"^\[([^\]]*)\]\s*(.*)$")
    outcome_prefix_re = re.compile(
        r"^(\[[^\]]+\]|\(Route\s*=\s*[A-Z]\)|\(Q30-1\)|Q14BCD-3|Q38E-[12]|Else)\s*:\s*(\(.*)$"
    )

    questions = {}
    q_order = []
    cur_q = None
    cur_choice = None
    cur_outcome = None
    in_feedback = False

    def close_outcome():
        nonlocal cur_outcome, in_feedback
        if cur_outcome is not None and cur_choice is not None:
            cur_outcome["feedback"] = " ".join(cur_outcome["feedback_lines"]).strip()
            if cur_outcome["feedback"].startswith("(") and cur_outcome["feedback"].endswith(")"):
                cur_outcome["feedback"] = cur_outcome["feedback"][1:-1].strip()
            del cur_outcome["feedback_lines"]
            cur_choice["outcomes"].append(cur_outcome)
        cur_outcome = None
        in_feedback = False

    def close_choice():
        nonlocal cur_choice
        close_outcome()
        if cur_choice is not None and cur_q is not None:
            cur_q["choices"].append(cur_choice)
        cur_choice = None

    def close_question():
        nonlocal cur_q
        close_choice()
        if cur_q is not None:
            raw_prompt = " ".join(cur_q["prompt_lines"]).strip()
            if "Lone Independent:" in raw_prompt or "Two Independents:" in raw_prompt:
                cur_q["prompt"] = clean_q18_prompt(raw_prompt, ayame_passed=False)
                cur_q["prompt_two_ind"] = clean_q18_prompt(raw_prompt, ayame_passed=True)
            else:
                cur_q["prompt"] = raw_prompt
            del cur_q["prompt_lines"]
            questions[cur_q["id"]] = cur_q
            q_order.append(cur_q["id"])
        cur_q = None

    for raw_line in lines:
        line = raw_line.strip()
        if not line:
            continue

        mq = q_re.match(line)
        if mq and not in_feedback:
            close_question()
            cur_q = {
                "id": mq.group(1).strip(),
                "tag": (mq.group(2) or "").strip(),
                "prompt_lines": [mq.group(3).strip()] if mq.group(3).strip() else [],
                "choices": [],
            }
            continue

        if cur_q is None:
            continue

        if line.startswith("{") and line.endswith("}"):
            if cur_outcome is None and cur_choice is not None:
                cur_outcome = {"cond": "", "feedback_lines": [], "effects": []}
            if cur_outcome is not None:
                cur_outcome["effects"].extend(parse_effects_block(line))
                close_outcome()
            continue

        mc = c_re.match(line)
        if mc and not outcome_prefix_re.match(line) and not in_feedback:
            close_choice()
            cur_choice = {
                "index": len(cur_q["choices"]) + 1,
                "cond": mc.group(1).strip(),
                "text": mc.group(2).strip(),
                "outcomes": [],
            }
            continue

        if cur_choice is not None:
            mo = outcome_prefix_re.match(line)
            if mo:
                close_outcome()
                cond_str = mo.group(1).strip()
                fb_start = mo.group(2).strip()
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

        if cur_choice is None:
            cur_q["prompt_lines"].append(line)

    close_question()
    return q_order, questions


# ---------------------------------------------------------------------------
# 3. Shared TCT JSON Builders
# ---------------------------------------------------------------------------

def build_states_json():
    out = []
    for p in PRECINCTS:
        pk, abbr, name, students, *_rest = p
        poll_close = p[10]
        out.append({
            "model": "campaign_trail.state",
            "pk": pk,
            "fields": {
                "name": name,
                "abbr": abbr,
                "electoral_votes": students // 10,
                "popular_votes": students,
                "poll_closing_time": poll_close,
                "winner_take_all_flg": 0,
                "election": 20,
            },
        })
    return out


def build_issues_json():
    out = []
    for iss in ISSUES:
        fields = {
            "name": iss["name"],
            "description": iss["description"],
            "election": 20,
        }
        for idx, st in enumerate(iss["stances"], start=1):
            fields[f"stance_{idx}"] = st
            fields[f"stance_desc_{idx}"] = ""
        out.append({
            "model": "campaign_trail.issue",
            "pk": iss["pk"],
            "fields": fields,
        })
    return out


def build_state_issue_score_json():
    out = []
    pk = 1
    for p in PRECINCTS:
        state_pk = p[0]
        scores = p[4:9]
        weights = p[9]
        for idx, iss in enumerate(ISSUES):
            out.append({
                "model": "campaign_trail.state_issue_score",
                "pk": pk,
                "fields": {
                    "state": state_pk,
                    "issue": iss["pk"],
                    "state_issue_score": scores[idx],
                    "weight": weights[idx],
                },
            })
            pk += 1
    return out


def build_candidate_issue_score_json():
    out = []
    pk = 1
    for cand_pk, scores in CANDIDATE_ISSUES.items():
        for idx, iss in enumerate(ISSUES):
            out.append({
                "model": "campaign_trail.candidate_issue_score",
                "pk": pk,
                "fields": {
                    "candidate": cand_pk,
                    "issue": iss["pk"],
                    "issue_score": scores[idx],
                },
            })
            pk += 1
    return out


def build_running_mate_issue_score_json():
    out = []
    pk = 1
    for rm_pk, scores in RUNNING_MATE_ISSUES.items():
        for idx, iss in enumerate(ISSUES):
            out.append({
                "model": "campaign_trail.candidate_issue_score",
                "pk": pk,
                "fields": {
                    "candidate": rm_pk,
                    "issue": iss["pk"],
                    "issue_score": scores[idx],
                },
            })
            pk += 1
    return out


def build_candidate_state_multiplier_json(mode):
    out = []
    pk = 1
    for p in PRECINCTS:
        state_pk, abbr = p[0], p[1]
        if mode == "yuuki":
            base = {
                1001: 0.42,  # Yuuki
                1002: 0.96,  # Satsuki
                1003: 0.86,  # Moheiji
                1004: 0.42,  # Ayame
                1005: 0.82,  # Other Independents (Primary field)
            }
            if abbr in ("AH", "Y2", "CM"):
                base[1001] += 0.14
            if abbr in ("TR", "LB", "Y3"):
                base[1002] += 0.12
            if abbr in ("GA", "AF"):
                base[1003] += 0.12
        else:
            base = {
                1001: 0.62,  # Yuuki
                1002: 0.98,  # Satsuki
                1003: 0.86,  # Moheiji
                1004: 0.10,  # Ayame
                1005: 0.15,  # Other Independents
            }
            if abbr in ("TR", "LB", "Y3"):
                base[1002] += 0.10
            if abbr in ("AH", "FA"):
                base[1001] += 0.12
            if abbr in ("GA", "AF"):
                base[1003] += 0.10

        for cand_pk, mult in base.items():
            out.append({
                "model": "campaign_trail.candidate_state_multiplier",
                "pk": pk,
                "fields": {
                    "candidate": cand_pk,
                    "state": state_pk,
                    "state_multiplier": round(mult, 3),
                },
            })
            pk += 1
    return out


def build_initial_slots(default_q_ids, bank, player_pk):
    questions_json = []
    answers_json = []
    feedback_json = []
    score_global_json = []
    score_issue_json = []

    a_pk = 10001
    fb_pk = 20001
    sg_pk = 30001
    si_pk = 40001

    for slot_idx, qid in enumerate(default_q_ids):
        q = bank[qid]
        q_pk = 1001 + slot_idx
        questions_json.append({
            "model": "campaign_trail.question",
            "pk": q_pk,
            "fields": {
                "priority": slot_idx,
                "description": q["prompt"],
                "likelihood": 1.0,
            },
        })
        for ch in q["choices"]:
            answers_json.append({
                "model": "campaign_trail.answer",
                "pk": a_pk,
                "fields": {
                    "question": q_pk,
                    "description": ch["text"],
                },
            })
            first_out = ch["outcomes"][0] if ch["outcomes"] else {"feedback": "", "effects": []}
            feedback_json.append({
                "model": "campaign_trail.answer_feedback",
                "pk": fb_pk,
                "fields": {
                    "answer": a_pk,
                    "candidate": player_pk,
                    "answer_feedback": first_out["feedback"],
                },
            })
            for eff in first_out["effects"]:
                v, op, val = eff["var"], eff["op"], eff["val"]
                if op != "add":
                    continue
                if v == "Poll":
                    score_global_json.append({
                        "model": "campaign_trail.answer_score_global",
                        "pk": sg_pk,
                        "fields": {
                            "answer": a_pk,
                            "candidate": player_pk,
                            "affected_candidate": player_pk,
                            "global_multiplier": round(val * 0.008, 4),
                        },
                    })
                    sg_pk += 1
                elif v in ("MoheijiPoll", "SatsukiPoll", "YuukiPoll"):
                    target = {"MoheijiPoll": 1003, "SatsukiPoll": 1002, "YuukiPoll": 1001}[v]
                    score_global_json.append({
                        "model": "campaign_trail.answer_score_global",
                        "pk": sg_pk,
                        "fields": {
                            "answer": a_pk,
                            "candidate": player_pk,
                            "affected_candidate": target,
                            "global_multiplier": round(val * 0.008, 4),
                        },
                    })
                    sg_pk += 1
                elif v in ISSUE_KEY_TO_PK:
                    score_issue_json.append({
                        "model": "campaign_trail.answer_score_issue",
                        "pk": si_pk,
                        "fields": {
                            "answer": a_pk,
                            "issue": ISSUE_KEY_TO_PK[v],
                            "issue_score": max(-1.0, min(1.0, round(val * 0.25, 3))),
                            "issue_importance": min(3.0, round(abs(val) * 0.6, 2)),
                        },
                    })
                    si_pk += 1
            a_pk += 1
            fb_pk += 1

    return questions_json, answers_json, feedback_json, score_global_json, score_issue_json


# ---------------------------------------------------------------------------
# 4. Shared UI / Map / Tooltip / Ending Helper JS (Works in NCT & CTS)
# ---------------------------------------------------------------------------

SHARED_UI_JS = r"""
// ==================== TAKAFUJI UI, CUSTOM 18-PRECINCT USMAP, & FLOATING TOOLTIPS ====================
(function initTakafujiUI() {
    // 1) Inject CSS for Glossary triggers, floating downward tooltip portal, and clean Advisor Feedback layout
    if (typeof document !== "undefined" && document.head && !document.getElementById("takafuji_ui_css")) {
        const st = document.createElement("style");
        st.id = "takafuji_ui_css";
        st.textContent = `
.mytooltip {
    display: inline;
    border-bottom: 1.5px dotted #006464;
    color: #004d4d;
    cursor: help;
    font-weight: 600;
}
#takafuji_floating_tooltip {
    position: fixed;
    z-index: 999999;
    max-width: 320px;
    background-color: #162a2a;
    color: #f4fafa;
    text-align: left;
    font-family: sans-serif;
    font-weight: normal;
    font-size: 13px;
    line-height: 1.45;
    border-radius: 6px;
    border: 1.5px solid #4aa3a3;
    padding: 9px 12px;
    box-shadow: 0 6px 18px rgba(0,0,0,0.4);
    pointer-events: none;
    display: none;
}
.overlay_window {
    height: auto !important;
    max-height: 84vh !important;
    overflow-y: auto !important;
    overflow-x: hidden !important;
    padding-bottom: 14px !important;
}
.overlay_window_content {
    height: auto !important;
    max-height: none !important;
    overflow: visible !important;
}
.overlay_window_content::after {
    content: "";
    display: table;
    clear: both;
}
.overlay_buttons {
    position: static !important;
    clear: both !important;
    margin-top: 10px !important;
    padding-top: 6px !important;
}
#no_feedback_button,
#no_advisor_button {
    display: none !important;
}
`;
        document.head.appendChild(st);
    }

    // 2) Floating tooltip portal on document.body (opens DOWNWARD, never clipped, never causes horizontal scroll)
    function getTooltipPortal() {
        if (typeof document === "undefined" || !document.body) return null;
        let box = document.getElementById("takafuji_floating_tooltip");
        if (!box) {
            box = document.createElement("div");
            box.id = "takafuji_floating_tooltip";
            document.body.appendChild(box);
        }
        return box;
    }

    if (typeof document !== "undefined" && !document._takafujiTooltipBound) {
        document._takafujiTooltipBound = true;
        document.addEventListener("mouseover", function (ev) {
            const target = ev.target && ev.target.closest ? ev.target.closest(".mytooltip") : null;
            if (!target) return;
            const text = target.getAttribute("data-tip");
            const box = getTooltipPortal();
            if (!text || !box) return;
            box.textContent = text;
            box.style.display = "block";
            const rect = target.getBoundingClientRect();
            const bw = box.offsetWidth || 300;
            const bh = box.offsetHeight || 80;
            // Open DOWNWARD by default; flip above only if it would overflow bottom of viewport
            let top = rect.bottom + 8;
            if (top + bh > window.innerHeight - 12 && rect.top - bh - 8 > 12) {
                top = rect.top - bh - 8;
            }
            let left = rect.left + rect.width / 2 - bw / 2;
            left = Math.max(12, Math.min(window.innerWidth - bw - 12, left));
            box.style.top = Math.round(top) + "px";
            box.style.left = Math.round(left) + "px";
        });
        document.addEventListener("mouseout", function (ev) {
            const target = ev.target && ev.target.closest ? ev.target.closest(".mytooltip") : null;
            if (!target) return;
            const box = document.getElementById("takafuji_floating_tooltip");
            if (box) box.style.display = "none";
        });
    }

    // 3) Full self-contained 18-Precinct Takafuji SVG Map replacement for $.fn.usmap
    //    Eliminates default US states completely; works for BOTH Campaign Visits and Election Day!
    function renderTakafujiMap(container, opts) {
        if (!container || typeof document === "undefined") return;
        const cfg = Object.assign({
            stateStyles: { fill: "#C9C9C9", stroke: "#1f3b3b" },
            stateHoverStyles: { fill: "#ffe299" },
            stateSpecificStyles: {},
            stateSpecificHoverStyles: {}
        }, opts || {});
        container._takafujiMapOpts = cfg;
        container.innerHTML = "";

        const ns = "http://www.w3.org/2000/svg";
        const svg = document.createElementNS(ns, "svg");
        svg.setAttribute("viewBox", "0 0 930 585");
        svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
        svg.style.width = "100%";
        svg.style.height = "100%";
        svg.style.display = "block";
        svg.style.userSelect = "none";

        // Defs: soft architectural drop shadow + subtle terrain gradients
        const defs = document.createElementNS(ns, "defs");
        defs.innerHTML = `
            <linearGradient id="tfLawn" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#e3efe5"/>
                <stop offset="100%" stop-color="#d2e4d6"/>
            </linearGradient>
            <linearGradient id="tfRiver" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stop-color="#7ec4cf"/>
                <stop offset="50%" stop-color="#65b2c4"/>
                <stop offset="100%" stop-color="#7ec4cf"/>
            </linearGradient>
            <filter id="tfShadow" x="-6%" y="-6%" width="114%" height="118%">
                <feDropShadow dx="0" dy="3" stdDeviation="2.5" flood-color="#14332d" flood-opacity="0.22"/>
            </filter>
        `;
        svg.appendChild(defs);

        // Campus grounds + decorative walkways, quad plaza, river, rail line, and district backdrops
        const bgLayer = document.createElementNS(ns, "g");
        bgLayer.innerHTML = `
            <rect x="0" y="0" width="930" height="585" rx="12" fill="url(#tfLawn)" stroke="#7fa194" stroke-width="2"/>
            <!-- South River & Lock Gate canal -->
            <path d="M0,560 Q230,548 465,560 T930,556 L930,585 L0,585 Z" fill="url(#tfRiver)" opacity="0.85"/>
            <!-- Main Campus Walkways / Promenade -->
            <rect x="16" y="146" width="898" height="10" rx="5" fill="#f3efe6" opacity="0.9"/>
            <rect x="16" y="420" width="898" height="11" rx="5" fill="#f3efe6" opacity="0.9"/>
            <rect x="223" y="28" width="9" height="528" rx="4" fill="#f3efe6" opacity="0.85"/>
            <rect x="462" y="28" width="9" height="400" rx="4" fill="#f3efe6" opacity="0.85"/>
            <rect x="678" y="28" width="9" height="400" rx="4" fill="#f3efe6" opacity="0.85"/>
            <!-- Metro rail track into Campus Metro Station -->
            <line x1="560" y1="562" x2="725" y2="562" stroke="#4b5a5a" stroke-width="3" stroke-dasharray="8,5" opacity="0.7"/>
            <!-- Decorative campus trees -->
            <circle cx="14" cy="151" r="6" fill="#6aa37a" opacity="0.75"/>
            <circle cx="916" cy="151" r="6" fill="#6aa37a" opacity="0.75"/>
            <circle cx="227" cy="151" r="7" fill="#5e996f" opacity="0.8"/>
            <circle cx="466" cy="151" r="7" fill="#5e996f" opacity="0.8"/>
            <circle cx="682" cy="151" r="7" fill="#5e996f" opacity="0.8"/>
            <circle cx="227" cy="425" r="7" fill="#5e996f" opacity="0.8"/>
            <circle cx="466" cy="425" r="7" fill="#5e996f" opacity="0.8"/>
            <circle cx="682" cy="425" r="7" fill="#5e996f" opacity="0.8"/>
            <!-- Header Banner -->
            <rect x="215" y="4" width="500" height="22" rx="11" fill="#004d4d"/>
            <text x="465" y="19" text-anchor="middle" font-family="Georgia, serif" font-size="13" font-weight="bold" letter-spacing="0.8" fill="#f4fafa">TAKAFUJI ACADEMY — CAMPUS PRECINCT MAP</text>
        `;
        svg.appendChild(bgLayer);

        const pathMap = {};
        for (const lbl of TAKAFUJI_MAP_LABELS) {
            const abbr = lbl.abbr;
            const d = TAKAFUJI_STATE_SHAPES[abbr];
            if (!d) continue;

            const baseFill = (cfg.stateSpecificStyles[abbr] && cfg.stateSpecificStyles[abbr].fill) ||
                             (cfg.stateStyles && cfg.stateStyles.fill) || "#C9C9C9";
            const hoverFill = (cfg.stateSpecificHoverStyles[abbr] && cfg.stateSpecificHoverStyles[abbr].fill) ||
                              (cfg.stateHoverStyles && cfg.stateHoverStyles.fill) || "#ffe299";

            const path = document.createElementNS(ns, "path");
            path.setAttribute("id", abbr);
            path.setAttribute("d", d);
            path.setAttribute("fill", baseFill);
            path.setAttribute("stroke", "#1b3b36");
            path.setAttribute("stroke-width", "2");
            path.setAttribute("filter", "url(#tfShadow)");
            path.style.cursor = "pointer";
            path.style.transition = "fill 0.14s ease, stroke-width 0.12s ease";

            path.addEventListener("mouseenter", function (ev) {
                path.setAttribute("fill", hoverFill);
                path.setAttribute("stroke", "#0b1f1c");
                path.setAttribute("stroke-width", "3.2");
                if (typeof cfg.mouseover === "function") {
                    try { cfg.mouseover(ev, { name: abbr }); } catch (e) {}
                }
            });
            path.addEventListener("mouseleave", function (ev) {
                const curFill = (container._takafujiMapOpts.stateSpecificStyles[abbr] && container._takafujiMapOpts.stateSpecificStyles[abbr].fill) || baseFill;
                path.setAttribute("fill", curFill);
                path.setAttribute("stroke", "#1b3b36");
                path.setAttribute("stroke-width", "2");
                if (typeof cfg.mouseout === "function") {
                    try { cfg.mouseout(ev, { name: abbr }); } catch (e) {}
                }
            });
            path.addEventListener("click", function (ev) {
                if (typeof cfg.click === "function") {
                    try { cfg.click(ev, { name: abbr }); } catch (e) {}
                }
            });
            svg.appendChild(path);
            pathMap[abbr] = path;

            // Subtle decorative inner frame / track oval on Athletic Field
            const deco = document.createElementNS(ns, "g");
            deco.setAttribute("pointer-events", "none");
            if (abbr === "AF") {
                const oval = document.createElementNS(ns, "rect");
                oval.setAttribute("x", String(lbl.x + 12));
                oval.setAttribute("y", String(lbl.y + 10));
                oval.setAttribute("width", String(lbl.w - 24));
                oval.setAttribute("height", String(lbl.h - 20));
                oval.setAttribute("rx", "42");
                oval.setAttribute("fill", "none");
                oval.setAttribute("stroke", "rgba(255,255,255,0.45)");
                oval.setAttribute("stroke-width", "2");
                oval.setAttribute("stroke-dasharray", "6,4");
                deco.appendChild(oval);
            } else {
                const inset = document.createElementNS(ns, "rect");
                inset.setAttribute("x", String(lbl.x + 5));
                inset.setAttribute("y", String(lbl.y + 5));
                inset.setAttribute("width", String(lbl.w - 10));
                inset.setAttribute("height", String(lbl.h - 10));
                inset.setAttribute("rx", "7");
                inset.setAttribute("fill", "none");
                inset.setAttribute("stroke", "rgba(255,255,255,0.38)");
                inset.setAttribute("stroke-width", "1.2");
                deco.appendChild(inset);
            }
            svg.appendChild(deco);

            // High-contrast, large, readable precinct labels (pointer-events: none so clicks hit <path>)
            const gTxt = document.createElementNS(ns, "g");
            gTxt.setAttribute("pointer-events", "none");

            const parts = lbl.name.split(" / ");
            const compactHeight = lbl.h < 85;
            if (parts.length === 2 && lbl.name.length > 16) {
                const l1 = document.createElementNS(ns, "text");
                l1.setAttribute("x", String(lbl.cx));
                l1.setAttribute("y", String(lbl.cy - (compactHeight ? 9 : 13)));
                l1.setAttribute("text-anchor", "middle");
                l1.setAttribute("font-family", "sans-serif");
                l1.setAttribute("font-size", compactHeight ? "13" : "14");
                l1.setAttribute("font-weight", "bold");
                l1.setAttribute("fill", "#111111");
                l1.setAttribute("style", "paint-order:stroke;stroke:rgba(255,255,255,0.9);stroke-width:3.5px;stroke-linejoin:round;");
                l1.textContent = parts[0];
                gTxt.appendChild(l1);

                const l2 = document.createElementNS(ns, "text");
                l2.setAttribute("x", String(lbl.cx));
                l2.setAttribute("y", String(lbl.cy + (compactHeight ? 6 : 5)));
                l2.setAttribute("text-anchor", "middle");
                l2.setAttribute("font-family", "sans-serif");
                l2.setAttribute("font-size", compactHeight ? "12" : "13");
                l2.setAttribute("font-weight", "bold");
                l2.setAttribute("fill", "#111111");
                l2.setAttribute("style", "paint-order:stroke;stroke:rgba(255,255,255,0.9);stroke-width:3.5px;stroke-linejoin:round;");
                l2.textContent = "& " + parts[1];
                gTxt.appendChild(l2);
            } else {
                const l1 = document.createElementNS(ns, "text");
                l1.setAttribute("x", String(lbl.cx));
                l1.setAttribute("y", String(lbl.cy - (compactHeight ? 2 : 5)));
                l1.setAttribute("text-anchor", "middle");
                l1.setAttribute("font-family", "sans-serif");
                l1.setAttribute("font-size", compactHeight ? "13.5" : "14.5");
                l1.setAttribute("font-weight", "bold");
                l1.setAttribute("fill", "#111111");
                l1.setAttribute("style", "paint-order:stroke;stroke:rgba(255,255,255,0.9);stroke-width:3.5px;stroke-linejoin:round;");
                l1.textContent = lbl.name;
                gTxt.appendChild(l1);
            }

            // Sleek voter count pill badge
            const pillY = lbl.cy + (compactHeight ? 11 : 14);
            const pill = document.createElementNS(ns, "rect");
            pill.setAttribute("x", String(lbl.cx - 38));
            pill.setAttribute("y", String(pillY));
            pill.setAttribute("width", "76");
            pill.setAttribute("height", "18");
            pill.setAttribute("rx", "9");
            pill.setAttribute("fill", "rgba(22,42,42,0.78)");
            gTxt.appendChild(pill);

            const sub = document.createElementNS(ns, "text");
            sub.setAttribute("x", String(lbl.cx));
            sub.setAttribute("y", String(pillY + 13));
            sub.setAttribute("text-anchor", "middle");
            sub.setAttribute("font-family", "sans-serif");
            sub.setAttribute("font-size", "11");
            sub.setAttribute("font-weight", "600");
            sub.setAttribute("fill", "#f4fafa");
            sub.textContent = lbl.students + " students";
            gTxt.appendChild(sub);

            svg.appendChild(gTxt);
        }
        container._takafujiPathMap = pathMap;
        container.appendChild(svg);
    }

    if (typeof $ !== "undefined" && $.fn) {
        $.fn.usmap = function (arg1, arg2, arg3) {
            return this.each(function () {
                if (typeof arg1 === "string") {
                    // Handle $.fn.usmap('trigger', abbr, eventName) or style updates
                    if (arg1 === "trigger" && this._takafujiMapOpts && typeof this._takafujiMapOpts[arg3] === "function") {
                        try { this._takafujiMapOpts[arg3]({}, { name: arg2 }); } catch (e) {}
                    } else if (arg1 === "stateSpecificStyles" && arg2 && this._takafujiPathMap) {
                        this._takafujiMapOpts.stateSpecificStyles = arg2;
                        for (const abbr in arg2) {
                            if (this._takafujiPathMap[abbr] && arg2[abbr].fill) {
                                this._takafujiPathMap[abbr].setAttribute("fill", arg2[abbr].fill);
                            }
                        }
                    }
                    return;
                }
                renderTakafujiMap(this, arg1);
            });
        };
        $.fn.usmap._takafujiPatched = true;
    }

    // 4) Glossary Hover Tooltips + Hide 'Don't give me advice' button
    const escapedTerms = (typeof tooltipList !== "undefined" ? tooltipList : [])
        .map(t => t.searchString.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
        .filter(Boolean);
    const termLookup = {};
    for (const t of (typeof tooltipList !== "undefined" ? tooltipList : [])) {
        termLookup[t.searchString.toLowerCase()] = t.explanationText;
    }
    const termRegex = escapedTerms.length
        ? new RegExp("\\b(" + escapedTerms.join("|") + ")\\b", "g")
        : null;

    function decorateTooltips(root) {
        if (!termRegex || !root || typeof document === "undefined" || !document.createTreeWalker) return;
        const targets = root.querySelectorAll
            ? root.querySelectorAll(".inner_window_question h3, #question_form label, .overlay_window_content p, #final_results_description p")
            : [];
        targets.forEach(function (el) {
            if (el.dataset && el.dataset.takafujiTipped) return;
            const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null, false);
            const textNodes = [];
            let node;
            while ((node = walker.nextNode())) {
                if (!node.parentElement) continue;
                const tag = node.parentElement.tagName;
                if (tag === "SCRIPT" || tag === "STYLE" || node.parentElement.closest(".mytooltip")) continue;
                if (termRegex.test(node.nodeValue)) textNodes.push(node);
                termRegex.lastIndex = 0;
            }
            for (const tn of textNodes) {
                const frag = document.createDocumentFragment();
                let lastIdx = 0;
                const txt = tn.nodeValue;
                termRegex.lastIndex = 0;
                let m;
                while ((m = termRegex.exec(txt)) !== null) {
                    if (m.index > lastIdx) {
                        frag.appendChild(document.createTextNode(txt.slice(lastIdx, m.index)));
                    }
                    const span = document.createElement("span");
                    span.className = "mytooltip";
                    span.textContent = m[0];
                    span.setAttribute("data-tip", termLookup[m[0].toLowerCase()] || "");
                    frag.appendChild(span);
                    lastIdx = m.index + m[0].length;
                }
                if (lastIdx < txt.length) {
                    frag.appendChild(document.createTextNode(txt.slice(lastIdx)));
                }
                tn.parentNode.replaceChild(frag, tn);
            }
            if (el.dataset) el.dataset.takafujiTipped = "1";
        });
    }

    function hideNoAdviceButtons(root) {
        if (!root || !root.querySelectorAll) return;
        root.querySelectorAll(".overlay_buttons button").forEach(function (btn) {
            const txt = (btn.textContent || "").toLowerCase();
            if (txt.includes("advice") || btn.id === "no_feedback_button" || btn.id === "no_advisor_button") {
                btn.style.display = "none";
            }
        });
    }

    function hideStateSummaryEvPv(root) {
        if (!root || !root.querySelectorAll) return;
        const boxes = root.querySelectorAll("#state_info, #state_result_data_summary, #overall_details_container");
        boxes.forEach(function (box) {
            box.querySelectorAll("p, li").forEach(function (el) {
                const txt = (el.textContent || "").trim();
                if (/^(Electoral Votes|Popular Votes)\s*:/i.test(txt)) {
                    el.style.display = "none";
                }
            });
        });
    }

    if (typeof MutationObserver !== "undefined" && typeof document !== "undefined") {
        let ticking = false;
        const obs = new MutationObserver(function () {
            if (ticking) return;
            ticking = true;
            setTimeout(function () {
                ticking = false;
                const gw = document.getElementById("game_window") || document.body;
                if (!gw) return;
                hideNoAdviceButtons(gw);
                hideStateSummaryEvPv(gw);
                decorateTooltips(gw);
                // ONLY populate #final_results_description if genuinely blank
                const frd = document.getElementById("final_results_description");
                if (frd && typeof window !== "undefined" && typeof window.takafujiRenderEndingIfNeeded === "function") {
                    window.takafujiRenderEndingIfNeeded(frd);
                }
            }, 30);
        });
        const target = document.getElementById("game_window") || document.body;
        if (target && target.nodeType === 1) {
            obs.observe(target, { childList: true, subtree: true });
        }
    }
})();
"""

# ---------------------------------------------------------------------------
# 5. CYOA Runtime JavaScript Templates
# ---------------------------------------------------------------------------

YUUKI_CYOA_JS = r"""
// ==================== TAKAFUJI CYOA ENGINE (YUUKI) ====================
campaignTrail_temp.multiple_endings = true;

const takafujiState = {
    Route: "B",
    Eighty: 0,
    Mouri: 0,
    CRC: 0,
    Chisato: 0,
    Budget: 1,
    Poise: 0,
    Satsuki: 0,
    flags: {},
    currentQid: "Q01",
    slot: 0,
    primaryPassed: false,
    ayamePassed: false,
    forcedEnding: null,
    nextAnswerPk: 50000,
    nextFbPk: 60000,
    nextSgPk: 70000,
    nextSiPk: 80000
};

const ISSUE_KEY_TO_PK = { Clubs: 501, FinAid: 502, Gov: 503, Econ: 504, Optics: 505 };

function getCandidatePopularShare(candPk) {
    try {
        if (typeof campaignTrail_temp.final_overall_results !== "undefined" && campaignTrail_temp.final_overall_results) {
            const row = campaignTrail_temp.final_overall_results.find(r => r.candidate === candPk);
            if (row && row.popular_vote_percent != null) return row.popular_vote_percent;
        }
    } catch (e) {}
    let cSum = 0, tSum = 0;
    for (const m of campaignTrail_temp.candidate_state_multiplier_json) {
        if (m.fields.candidate === candPk) cSum += Math.max(0, m.fields.state_multiplier);
        tSum += Math.max(0, m.fields.state_multiplier);
    }
    return tSum > 0 ? (cSum / tSum) * 100 : 12;
}

function adjustGlobal(candPk, delta) {
    for (const m of campaignTrail_temp.candidate_state_multiplier_json) {
        if (m.fields.candidate === candPk) {
            m.fields.state_multiplier = Math.max(0, +(m.fields.state_multiplier + delta).toFixed(4));
        }
    }
}

function zeroCandidate(candPk) {
    for (const m of campaignTrail_temp.candidate_state_multiplier_json) {
        if (m.fields.candidate === candPk) m.fields.state_multiplier = 0.0001;
    }
}

function syncCandidateEndingMessages() {
    const cands = campaignTrail_temp.candidate_json || [];
    const yuuki = cands.find(c => c.pk === 1001);
    if (!yuuki) return;
    if (takafujiState.forcedEnding && takafujiEndings[takafujiState.forcedEnding]) {
        const html = takafujiEndings[takafujiState.forcedEnding].html;
        yuuki.fields.electoral_victory_message = html;
        yuuki.fields.electoral_loss_message = html;
        yuuki.fields.no_electoral_majority_message = html;
        return;
    }
    const r = ["A", "B", "C", "D", "E"].includes(takafujiState.Route) ? takafujiState.Route : "B";
    const e1 = (takafujiEndings[r + "1"] || takafujiEndings["XY"]).html;
    const e2 = (takafujiEndings[r + "2"] || takafujiEndings["XY"]).html;
    const e3 = (takafujiEndings[r + "3"] || takafujiEndings["XY"]).html;
    yuuki.fields.electoral_victory_message = e1;
    yuuki.fields.no_electoral_majority_message = e2;
    yuuki.fields.electoral_loss_message = e3;
}

function choiceAllowed(cond) {
    if (!cond) return true;
    const c = cond.trim();
    if (c === "Route = B") return takafujiState.Route === "B";
    if (c === "Route = A") return takafujiState.Route === "A";
    if (c === "Route = A, B") return takafujiState.Route === "A" || takafujiState.Route === "B";
    if (c === "Still a member") return takafujiState.Chisato > -50 && takafujiState.CRC > -20;
    if (c === "Q37E-1") return !!takafujiState.flags["Q37E-1"];
    if (c === "Q37E-2") return !!takafujiState.flags["Q37E-2"];
    if (c === "Q37E-3") return !!takafujiState.flags["Q37E-3"];
    return true;
}

function resolveOutcome(choice) {
    const outs = choice.outcomes || [];
    if (outs.length <= 1) return outs[0] || { feedback: "", effects: [] };
    for (const o of outs) {
        const c = (o.cond || "").trim();
        if (!c) return o;
        if (c === "(Route = B)" && takafujiState.Route === "B") return o;
        if (c === "(Route = C)" && takafujiState.Route === "C") return o;
        if (c === "(Route = D)" && takafujiState.Route === "D") return o;
        if (c === "(Q30-1)" && takafujiState.flags["Q30-1"]) return o;
        if (c === "Q14BCD-3" && takafujiState.flags["Q14BCD-3"]) return o;
        if (c === "Q38E-1" && takafujiState.flags["Q38E-1"]) return o;
        if (c === "Q38E-2" && takafujiState.flags["Q38E-2"]) return o;
        if (c === "[Mouri >= 1]" && takafujiState.Mouri >= 1) return o;
        if (c === "[Mouri < 1]" && takafujiState.Mouri < 1) return o;
        if (c === "[Poise >= 3]" && takafujiState.Poise >= 3) return o;
        if (c === "[Poise 0..2]" && takafujiState.Poise >= 0 && takafujiState.Poise <= 2) return o;
        if (c === "[Poise < 0]" && takafujiState.Poise < 0) return o;
        if (c === "[Poise < 3]" && takafujiState.Poise < 3) return o;
        const mGate = c.match(/^\[(.+),\s*else\s*(\d+)%\]$/);
        if (mGate) {
            const expr = mGate[1];
            const pct = parseInt(mGate[2], 10);
            let pass = false;
            if (expr.includes("Poise >= 3 or CRC >= 4")) pass = takafujiState.Poise >= 3 || takafujiState.CRC >= 4;
            else if (expr.includes("Poise >= 1 or CRC >= 2")) pass = takafujiState.Poise >= 1 || takafujiState.CRC >= 2;
            else if (expr.includes("Poise >= 4 or CRC >= 5")) pass = takafujiState.Poise >= 4 || takafujiState.CRC >= 5;
            else if (expr.includes("Poise >= 2 or CRC >= 2")) pass = takafujiState.Poise >= 2 || takafujiState.CRC >= 2;
            else if (expr === "Poise >= 2") pass = takafujiState.Poise >= 2;
            else if (expr === "Poise >= 4") pass = takafujiState.Poise >= 4;
            else if (expr === "Chisato >= 3") pass = takafujiState.Chisato >= 3;
            else if (expr === "CRC >= 3") pass = takafujiState.CRC >= 3;
            else if (expr === "CRC >= 5") pass = takafujiState.CRC >= 5;
            if (pass || Math.random() * 100 < pct) return o;
        }
        const mPct = c.match(/^(\d+)%$/);
        if (mPct && Math.random() * 100 < parseInt(mPct[1], 10)) return o;
        if (c === "Else" || c === "[Fail]") return o;
    }
    return outs[outs.length - 1];
}

function applyEffects(effects) {
    for (const eff of effects || []) {
        const { var: v, op, val } = eff;
        if (op === "ending") {
            if (["Z1", "Z2", "Z3"].includes(val)) takafujiState.forcedEnding = val;
            continue;
        }
        if (v === "Route") {
            takafujiState.Route = val;
        } else if (["Eighty", "Mouri", "CRC", "Chisato", "Budget", "Poise", "Satsuki"].includes(v)) {
            takafujiState[v] = op === "set" ? val : (takafujiState[v] || 0) + val;
        } else if (v === "Poll") {
            adjustGlobal(1001, val * 0.008);
        } else if (v === "MoheijiPoll") {
            adjustGlobal(1003, val * 0.008);
        } else if (v === "SatsukiPoll") {
            adjustGlobal(1002, val * 0.008);
        }
    }
    if ((takafujiState.Route === "A" || takafujiState.Route === "B") && takafujiState.Mouri <= -4) {
        takafujiState.Route = "C";
        takafujiState.Budget = Math.min(takafujiState.Budget, 1);
    }
    syncCandidateEndingMessages();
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
    if (curQid === "Q09A") return "Q10A";
    if (curQid === "Q09B") return "Q09-2B";
    if (curQid === "Q09-2B" || curQid === "Q09C") return "Q10BC";
    if (curQid === "Q10A" || curQid === "Q10BC") return "Q11";
    if (curQid === "Q11") return "Q12";
    if (curQid === "Q12") return R === "A" ? "Q13A" : "Q13BCD";
    if (curQid === "Q13A") return "Q14A";
    if (curQid === "Q13BCD") return "Q14BCD";
    if (curQid === "Q14A" || curQid === "Q14BCD") return "Q15";
    if (curQid === "Q15") return getCandidatePopularShare(1001) >= 5 ? "Q16" : "Q16-Alt";
    if (curQid === "Q16" || curQid === "Q16-Alt") return "Q17";
    if (curQid === "Q17") {
        const share = getCandidatePopularShare(1001) + (takafujiState.Budget >= 2 ? 1.5 : 0);
        if (share < 10) {
            takafujiState.forcedEnding = "P" + (["A", "B", "C", "D"].includes(R) ? R : "C");
            syncCandidateEndingMessages();
            return null;
        }
        takafujiState.primaryPassed = true;
        takafujiState.ayamePassed = getCandidatePopularShare(1004) >= 10;
        zeroCandidate(1005);
        adjustGlobal(1001, 0.32);
        return R === "A" ? "Q18A" : (R === "C" ? "Q18C" : "Q18BD");
    }
    if (curQid === "Q18A") return R === "C" ? "Q19C" : "Q19A";
    if (curQid === "Q18BD") return "Q19BD";
    if (curQid === "Q18C") return "Q19C";
    if (curQid === "Q19A" || curQid === "Q19BD") {
        if (R !== "C") zeroCandidate(1004);
        return "Q20";
    }
    if (curQid === "Q19C") return "Q20";
    if (curQid === "Q20") return "Q21";
    if (curQid === "Q21") return "Q22";
    if (curQid === "Q22") return choiceIdx === 3 ? "Q22-3" : "Q23";
    if (curQid === "Q22-3") return "Q23";
    if (curQid === "Q23") return "Q24";
    if (curQid === "Q24") return "Q25";
    if (curQid === "Q25") return "Q26";
    if (curQid === "Q26") return "Q27";
    if (curQid === "Q27") return "Q28";
    if (curQid === "Q28") return "Q29";
    if (curQid === "Q29") return "Q30";
    if (curQid === "Q30") {
        if (choiceIdx === 1) { F["Q30-1"] = true; return "Q30-1"; }
        return R === "A" ? "Q31A" : "Q31BCD";
    }
    if (curQid === "Q30-1" || curQid === "Q31A" || curQid === "Q31BCD") return "Q32";
    if (curQid === "Q32") return R === "A" ? "Q33A" : (R === "E" ? "Q33E" : "Q33BCD");
    if (curQid === "Q33A" || curQid === "Q33-1BCD" || curQid === "Q33-3BCD") return "Q34ABCD";
    if (curQid === "Q33E") return "Q34(-1ABCD/E)";
    if (curQid === "Q33BCD") {
        if (choiceIdx === 1 && choiceAllowed("Still a member")) return "Q33-1BCD";
        if (choiceIdx === 3) return "Q33-3BCD";
        return "Q34ABCD";
    }
    if (curQid === "Q34ABCD") {
        if (choiceIdx === 1) return "Q34(-1ABCD/E)";
        if (choiceIdx === 2) return "Q34-2ABCD";
        return "Q34-3ABCD";
    }
    if (curQid === "Q34(-1ABCD/E)" || curQid === "Q34-2ABCD" || curQid === "Q34-3ABCD") return "Q35";
    if (curQid === "Q35") {
        if (R === "E") return "Q36E";
        if (R !== "A" && takafujiState.Eighty > 0) return "Q36BCD-Alt";
        return "Q36ABCD";
    }
    if (curQid === "Q36ABCD") return "Q37ABCD";
    if (curQid === "Q36BCD-Alt") {
        if (choiceIdx === 4) { F["Q36BCD-Alt-4"] = true; return "Q37ABCD"; }
        return "Q37BCD-Alt";
    }
    if (curQid === "Q36E") return "Q37E";
    if (curQid === "Q37ABCD" || curQid === "Q37BCD-Alt") return "Q38ABCD";
    if (curQid === "Q37E") return choiceIdx === 3 ? "Q38E-Alt" : "Q38E";
    if (curQid === "Q38ABCD") {
        if (R === "A" || R === "D") return "Q39AD";
        if (takafujiState.Eighty > 0 && !F["Q36BCD-Alt-4"] && !F["Q37BCD-Alt-4"]) return "Q39BC-Alt";
        return "Q39(BC/E-Alt)";
    }
    if (curQid === "Q38E") return "Q39E";
    if (curQid === "Q38E-Alt") return "Q39(BC/E-Alt)";
    if (curQid === "Q39AD" || curQid === "Q39BC-Alt") return "Q40ABCD";
    if (curQid === "Q39(BC/E-Alt)") return R === "E" ? "Q40E" : "Q40ABCD";
    if (curQid === "Q39E") return "Q40E";
    return null;
}

function injectQuestionIntoSlot(slotIdx, qid) {
    const q = takafujiBank[qid];
    if (!q) return;
    const promptText = (takafujiState.ayamePassed && q.prompt_two_ind) ? q.prompt_two_ind : q.prompt;
    if (!campaignTrail_temp.questions_json[slotIdx]) {
        campaignTrail_temp.questions_json.push({
            model: "campaign_trail.question",
            pk: 1001 + slotIdx,
            fields: { priority: slotIdx, description: promptText, likelihood: 1.0 }
        });
        campaignTrail_temp.global_parameter_json[0].fields.question_count = campaignTrail_temp.questions_json.length;
    }
    const qObj = campaignTrail_temp.questions_json[slotIdx];
    const qPk = qObj.pk;
    qObj.fields.description = promptText;
    campaignTrail_temp.answers_json = campaignTrail_temp.answers_json.filter(a => a.fields.question !== qPk);
    const validChoices = q.choices.filter(ch => choiceAllowed(ch.cond));
    for (const ch of validChoices) {
        const aPk = takafujiState.nextAnswerPk++;
        campaignTrail_temp.answers_json.push({
            model: "campaign_trail.answer",
            pk: aPk,
            fields: { question: qPk, description: ch.text, _takafujiChoiceIndex: ch.index }
        });
        const previewOut = resolveOutcome(ch);
        campaignTrail_temp.answer_feedback_json.push({
            model: "campaign_trail.answer_feedback",
            pk: takafujiState.nextFbPk++,
            fields: { answer: aPk, candidate: 1001, answer_feedback: previewOut.feedback }
        });
        for (const eff of previewOut.effects || []) {
            if (eff.op === "add" && ISSUE_KEY_TO_PK[eff.var]) {
                campaignTrail_temp.answer_score_issue_json.push({
                    model: "campaign_trail.answer_score_issue",
                    pk: takafujiState.nextSiPk++,
                    fields: {
                        answer: aPk,
                        issue: ISSUE_KEY_TO_PK[eff.var],
                        issue_score: Math.max(-1, Math.min(1, +(eff.val * 0.25).toFixed(3))),
                        issue_importance: Math.min(3, +(Math.abs(eff.val) * 0.6).toFixed(2))
                    }
                });
            }
        }
    }
}

cyoAdventure = function (a) {
    const ansObj = campaignTrail_temp.answers_json.find(x => x.pk === a);
    const q = takafujiBank[takafujiState.currentQid];
    if (!q || !ansObj) return;
    const choiceIdx = ansObj.fields._takafujiChoiceIndex ||
        (q.choices.findIndex(ch => ch.text === ansObj.fields.description) + 1);
    const ch = q.choices.find(c => c.index === choiceIdx) || q.choices[0];
    if (takafujiState.currentQid === "Q14BCD" && choiceIdx === 3) takafujiState.flags["Q14BCD-3"] = true;
    if (takafujiState.currentQid === "Q37BCD-Alt" && choiceIdx === 4) takafujiState.flags["Q37BCD-Alt-4"] = true;
    if (takafujiState.currentQid === "Q37E") takafujiState.flags["Q37E-" + choiceIdx] = true;
    if (takafujiState.currentQid === "Q38E") takafujiState.flags["Q38E-" + choiceIdx] = true;

    const outcome = resolveOutcome(ch);
    applyEffects(outcome.effects);

    const fbRow = campaignTrail_temp.answer_feedback_json.find(f => f.fields.answer === a);
    if (fbRow && outcome.feedback) fbRow.fields.answer_feedback = outcome.feedback;

    const nextQid = nextYuukiQuestionId(takafujiState.currentQid, choiceIdx);
    takafujiState.slot += 1;

    if (takafujiState.forcedEnding || !nextQid) {
        syncCandidateEndingMessages();
        campaignTrail_temp.global_parameter_json[0].fields.question_count = takafujiState.slot;
        return;
    }
    if (takafujiState.slot >= campaignTrail_temp.global_parameter_json[0].fields.question_count) {
        campaignTrail_temp.global_parameter_json[0].fields.question_count = takafujiState.slot + 1;
    }
    takafujiState.currentQid = nextQid;
    injectQuestionIntoSlot(takafujiState.slot, nextQid);
};

function resolveYuukiEnding(overall_results) {
    if (takafujiState.forcedEnding && takafujiEndings[takafujiState.forcedEnding]) {
        return takafujiEndings[takafujiState.forcedEnding];
    }
    const sorted = (overall_results || []).slice().sort((a, b) => (b.popular_votes || 0) - (a.popular_votes || 0));
    const rank = sorted.findIndex(r => r.candidate === 1001) + 1;
    const place = rank === 1 ? "1" : (rank === 2 ? "2" : "3");
    const code = takafujiState.Route + place;
    return takafujiEndings[code] || takafujiEndings["XY"];
}

endingPicker = function (out, totv, aa, quickstats) {
    const end = resolveYuukiEnding(aa);
    campaignTrail_temp.header = "<h3>" + end.title + "</h3>";
    campaignTrail_temp.pages = [end.html];
    return end.html;
};

campaignTrail_temp.ending_function = function (overall_results) {
    return resolveYuukiEnding(overall_results).html;
};

if (typeof window !== "undefined") {
    window.takafujiRenderEndingIfNeeded = function (frd) {
        if (!frd || frd.dataset.takafujiEndingDone) return;
        const end = resolveYuukiEnding(campaignTrail_temp.final_overall_results || []);
        if (!end) return;
        if (frd.textContent.trim().length < 20) {
            frd.innerHTML = end.html;
        }
        frd.dataset.takafujiEndingDone = "1";
    };
}

syncCandidateEndingMessages();
"""

SATSUKI_CYOA_JS = r"""
// ==================== TAKAFUJI CYOA ENGINE (SATSUKI) ====================
campaignTrail_temp.multiple_endings = true;
campaignTrail_temp.global_parameter_json[0].fields.question_count = 24;

const takafujiState = {
    Hazuki: 0,
    Yuuki: 0,
    Staff: 0,
    Poise: 0,
    flags: {},
    currentQid: "Q01",
    slot: 0,
    forcedEnding: null,
    nextAnswerPk: 50000,
    nextFbPk: 60000,
    nextSgPk: 70000,
    nextSiPk: 80000
};

const ISSUE_KEY_TO_PK = { Clubs: 501, FinAid: 502, Gov: 503, Econ: 504, Optics: 505 };

function adjustGlobal(candPk, delta) {
    for (const m of campaignTrail_temp.candidate_state_multiplier_json) {
        if (m.fields.candidate === candPk) {
            m.fields.state_multiplier = Math.max(0, +(m.fields.state_multiplier + delta).toFixed(4));
        }
    }
}

function zeroCandidate(candPk) {
    for (const m of campaignTrail_temp.candidate_state_multiplier_json) {
        if (m.fields.candidate === candPk) m.fields.state_multiplier = 0.0001;
    }
}

function syncCandidateEndingMessages() {
    const cands = campaignTrail_temp.candidate_json || [];
    const satsuki = cands.find(c => c.pk === 1002);
    if (!satsuki) return;
    if (takafujiState.forcedEnding && takafujiEndings[takafujiState.forcedEnding]) {
        const html = takafujiEndings[takafujiState.forcedEnding].html;
        satsuki.fields.electoral_victory_message = html;
        satsuki.fields.electoral_loss_message = html;
        satsuki.fields.no_electoral_majority_message = html;
        return;
    }
    let winCode = "S1";
    if (takafujiState.flags["DateRevealed"]) winCode = "S3";
    else if (takafujiState.Hazuki >= 2 || takafujiState.Yuuki >= 3) winCode = "S2";
    satsuki.fields.electoral_victory_message = (takafujiEndings[winCode] || takafujiEndings["XX"]).html;
    satsuki.fields.no_electoral_majority_message = (takafujiEndings["S4"] || takafujiEndings["XX"]).html;
    satsuki.fields.electoral_loss_message = (takafujiEndings["S5"] || takafujiEndings["XX"]).html;
}

function choiceAllowed(cond) {
    if (!cond) return true;
    const c = cond.trim();
    if (c === "Yuuki >= 3") return takafujiState.Yuuki >= 3;
    return true;
}

function resolveOutcome(choice) {
    const outs = choice.outcomes || [];
    if (outs.length <= 1) return outs[0] || { feedback: "", effects: [] };
    for (const o of outs) {
        const c = (o.cond || "").trim();
        if (!c) return o;
        if (c === "[Poise >= 2]" && takafujiState.Poise >= 2) return o;
        if (c === "[Poise < 2]" && takafujiState.Poise < 2) return o;
        if (c === "[Poise >= 4]" && takafujiState.Poise >= 4) return o;
        if (c === "[Poise < 4]" && takafujiState.Poise < 4) return o;
        if (c === "[Hazuki >= -1, else 50%]" && (takafujiState.Hazuki >= -1 || Math.random() < 0.5)) return o;
        if (c === "[Fail, 50%]" && Math.random() < 0.5) return o;
        if (c === "[Poise >= 3, else 50%]" && (takafujiState.Poise >= 3 || Math.random() < 0.5)) return o;
        if (c === "[Fail]") return o;
    }
    return outs[outs.length - 1];
}

function applyEffects(effects) {
    for (const eff of effects || []) {
        const { var: v, op, val } = eff;
        if (op === "ending") {
            takafujiState.forcedEnding = val;
            continue;
        }
        if (["Hazuki", "Yuuki", "Staff", "Poise"].includes(v)) {
            takafujiState[v] = op === "set" ? val : (takafujiState[v] || 0) + val;
        } else if (v === "Poll") {
            adjustGlobal(1002, val * 0.008);
        } else if (v === "MoheijiPoll") {
            adjustGlobal(1003, val * 0.008);
        } else if (v === "YuukiPoll") {
            adjustGlobal(1001, val * 0.008);
        }
    }
    if (takafujiState.Yuuki <= -50) {
        zeroCandidate(1001);
    }
    syncCandidateEndingMessages();
}

function nextSatsukiQuestionId(curQid, choiceIdx) {
    const F = takafujiState.flags;
    const seq = ["Q01","Q02","Q03","Q04","Q05","Q06","Q07","Q08","Q09","Q10","Q11"];
    const idx = seq.indexOf(curQid);
    if (idx >= 0 && idx < seq.length - 1) {
        if (curQid === "Q10") zeroCandidate(1005);
        return seq[idx + 1];
    }
    if (curQid === "Q11") return choiceIdx === 1 ? "Q11-1" : "Q12";
    if (curQid === "Q11-1") return "Q12";
    if (curQid === "Q12") return "Q13";
    if (curQid === "Q13") return "Q14";
    if (curQid === "Q14") return "Q15";
    if (curQid === "Q15") return "Q16";
    if (curQid === "Q16") return "Q17";
    if (curQid === "Q17") return takafujiState.Yuuki <= -50 ? "Q18-1" : "Q18";
    if (curQid === "Q18") return choiceIdx === 1 ? "Q18-1" : (choiceIdx === 2 ? "Q18-2" : "Q18-3");
    if (curQid === "Q18-1") return takafujiState.Yuuki > -50 ? "Q18-1-A" : "Q19";
    if (curQid === "Q18-2" || curQid === "Q18-3") return "Q19";
    if (curQid === "Q18-1-A") {
        if (choiceIdx === 3) { F["DateRevealed"] = true; return "Q18-1-A-3"; }
        return "Q19";
    }
    if (curQid === "Q18-1-A-3") return choiceIdx === 1 ? "Q18-1-A-3-1" : "Q19";
    if (curQid === "Q18-1-A-3-1") {
        if (choiceIdx === 3) { takafujiState.forcedEnding = "SW"; syncCandidateEndingMessages(); return null; }
        return "Q19";
    }
    if (curQid === "Q19") return "Q20";
    if (curQid === "Q20") return "Q21";
    if (curQid === "Q21") return takafujiState.Yuuki <= -50 ? "Q23" : "Q22";
    if (curQid === "Q22") return "Q23";
    return null;
}

function injectQuestionIntoSlot(slotIdx, qid) {
    const q = takafujiBank[qid];
    if (!q) return;
    if (!campaignTrail_temp.questions_json[slotIdx]) {
        campaignTrail_temp.questions_json.push({
            model: "campaign_trail.question",
            pk: 1001 + slotIdx,
            fields: { priority: slotIdx, description: q.prompt, likelihood: 1.0 }
        });
        campaignTrail_temp.global_parameter_json[0].fields.question_count = campaignTrail_temp.questions_json.length;
    }
    const qObj = campaignTrail_temp.questions_json[slotIdx];
    const qPk = qObj.pk;
    qObj.fields.description = q.prompt;
    campaignTrail_temp.answers_json = campaignTrail_temp.answers_json.filter(a => a.fields.question !== qPk);
    const validChoices = q.choices.filter(ch => choiceAllowed(ch.cond));
    for (const ch of validChoices) {
        const aPk = takafujiState.nextAnswerPk++;
        campaignTrail_temp.answers_json.push({
            model: "campaign_trail.answer",
            pk: aPk,
            fields: { question: qPk, description: ch.text, _takafujiChoiceIndex: ch.index }
        });
        const previewOut = resolveOutcome(ch);
        campaignTrail_temp.answer_feedback_json.push({
            model: "campaign_trail.answer_feedback",
            pk: takafujiState.nextFbPk++,
            fields: { answer: aPk, candidate: 1002, answer_feedback: previewOut.feedback }
        });
        for (const eff of previewOut.effects || []) {
            if (eff.op === "add" && ISSUE_KEY_TO_PK[eff.var]) {
                campaignTrail_temp.answer_score_issue_json.push({
                    model: "campaign_trail.answer_score_issue",
                    pk: takafujiState.nextSiPk++,
                    fields: {
                        answer: aPk,
                        issue: ISSUE_KEY_TO_PK[eff.var],
                        issue_score: Math.max(-1, Math.min(1, +(eff.val * 0.25).toFixed(3))),
                        issue_importance: Math.min(3, +(Math.abs(eff.val) * 0.6).toFixed(2))
                    }
                });
            }
        }
    }
}

cyoAdventure = function (a) {
    const ansObj = campaignTrail_temp.answers_json.find(x => x.pk === a);
    const q = takafujiBank[takafujiState.currentQid];
    if (!q || !ansObj) return;
    const choiceIdx = ansObj.fields._takafujiChoiceIndex ||
        (q.choices.findIndex(ch => ch.text === ansObj.fields.description) + 1);
    const ch = q.choices.find(c => c.index === choiceIdx) || q.choices[0];

    const outcome = resolveOutcome(ch);
    applyEffects(outcome.effects);

    const fbRow = campaignTrail_temp.answer_feedback_json.find(f => f.fields.answer === a);
    if (fbRow && outcome.feedback) fbRow.fields.answer_feedback = outcome.feedback;

    const nextQid = nextSatsukiQuestionId(takafujiState.currentQid, choiceIdx);
    takafujiState.slot += 1;

    if (takafujiState.forcedEnding || !nextQid) {
        syncCandidateEndingMessages();
        campaignTrail_temp.global_parameter_json[0].fields.question_count = takafujiState.slot;
        return;
    }
    if (takafujiState.slot >= campaignTrail_temp.global_parameter_json[0].fields.question_count) {
        campaignTrail_temp.global_parameter_json[0].fields.question_count = takafujiState.slot + 1;
    }
    takafujiState.currentQid = nextQid;
    injectQuestionIntoSlot(takafujiState.slot, nextQid);
};

function resolveSatsukiEnding(overall_results) {
    if (takafujiState.forcedEnding && takafujiEndings[takafujiState.forcedEnding]) {
        return takafujiEndings[takafujiState.forcedEnding];
    }
    const sorted = (overall_results || []).slice().sort((a, b) => (b.popular_votes || 0) - (a.popular_votes || 0));
    const winner = sorted[0] ? sorted[0].candidate : 1002;
    let code = "XX";
    if (winner === 1002) {
        if (takafujiState.flags["DateRevealed"]) code = "S3";
        else if (takafujiState.Hazuki >= 2 || takafujiState.Yuuki >= 3) code = "S2";
        else code = "S1";
    } else if (winner === 1001) {
        code = "S4";
    } else {
        code = "S5";
    }
    return takafujiEndings[code] || takafujiEndings["XX"];
}

endingPicker = function (out, totv, aa, quickstats) {
    const end = resolveSatsukiEnding(aa);
    campaignTrail_temp.header = "<h3>" + end.title + "</h3>";
    campaignTrail_temp.pages = [end.html];
    return end.html;
};

campaignTrail_temp.ending_function = function (overall_results) {
    return resolveSatsukiEnding(overall_results).html;
};

if (typeof window !== "undefined") {
    window.takafujiRenderEndingIfNeeded = function (frd) {
        if (!frd || frd.dataset.takafujiEndingDone) return;
        const end = resolveSatsukiEnding(campaignTrail_temp.final_overall_results || []);
        if (!end) return;
        if (frd.textContent.trim().length < 20) {
            frd.innerHTML = end.html;
        }
        frd.dataset.takafujiEndingDone = "1";
    };
}

syncCandidateEndingMessages();
"""


def write_code2(out_path, mode, bank, default_q_ids, endings, glossary, cyoa_js):
    player_pk = 1001 if mode == "yuuki" else 1002
    q_json, a_json, fb_json, sg_json, si_json = build_initial_slots(default_q_ids, bank, player_pk)
    usmap_shapes, usmap_labels = build_usmap_shapes()

    if mode == "yuuki":
        ticket_header = [
            'campaignTrail_temp.candidate_image_url = "https://file.garden/agPr6wzKlhVH5W33/Yuuki.png";',
            'campaignTrail_temp.running_mate_image_url = "https://file.garden/agPr6wzKlhVH5W33/Logo1.png";',
            'campaignTrail_temp.candidate_last_name = "Yuuki";',
            'campaignTrail_temp.running_mate_last_name = "CRC";',
        ]
    else:
        ticket_header = [
            'campaignTrail_temp.candidate_image_url = "https://file.garden/agPr6wzKlhVH5W33/Satsuki.png";',
            'campaignTrail_temp.running_mate_image_url = "https://file.garden/agPr6wzKlhVH5W33/Logo2.png";',
            'campaignTrail_temp.candidate_last_name = "Satsuki";',
            'campaignTrail_temp.running_mate_last_name = "Functional Groups";',
        ]

    chunks = [
        f"// Takafuji Campaign Trail — Code 2 ({mode.capitalize()})",
        "// Auto-generated by build_tct.py from Text/ scripts",
        "",
        *ticket_header,
        "",
        f"const TAKAFUJI_STATE_SHAPES = {json.dumps(usmap_shapes, ensure_ascii=False)};",
        f"const TAKAFUJI_MAP_LABELS = {json.dumps(usmap_labels, ensure_ascii=False)};",
        "",
        f"campaignTrail_temp.states_json = {json.dumps(build_states_json(), indent=2, ensure_ascii=False)};",
        "",
        f"campaignTrail_temp.issues_json = {json.dumps(build_issues_json(), indent=2, ensure_ascii=False)};",
        "",
        f"campaignTrail_temp.state_issue_score_json = {json.dumps(build_state_issue_score_json(), indent=2, ensure_ascii=False)};",
        "",
        f"campaignTrail_temp.candidate_issue_score_json = {json.dumps(build_candidate_issue_score_json(), indent=2, ensure_ascii=False)};",
        "",
        f"campaignTrail_temp.running_mate_issue_score_json = {json.dumps(build_running_mate_issue_score_json(), indent=2, ensure_ascii=False)};",
        "",
        f"campaignTrail_temp.candidate_state_multiplier_json = {json.dumps(build_candidate_state_multiplier_json(mode), indent=2, ensure_ascii=False)};",
        "",
        f"campaignTrail_temp.questions_json = {json.dumps(q_json, indent=2, ensure_ascii=False)};",
        "",
        f"campaignTrail_temp.answers_json = {json.dumps(a_json, indent=2, ensure_ascii=False)};",
        "",
        f"campaignTrail_temp.answer_feedback_json = {json.dumps(fb_json, indent=2, ensure_ascii=False)};",
        "",
        f"campaignTrail_temp.answer_score_global_json = {json.dumps(sg_json, indent=2, ensure_ascii=False)};",
        "",
        f"campaignTrail_temp.answer_score_issue_json = {json.dumps(si_json, indent=2, ensure_ascii=False)};",
        "",
        "campaignTrail_temp.answer_score_state_json = [];",
        "",
        f"tooltipList = {json.dumps(glossary, indent=2, ensure_ascii=False)};",
        "",
        f"const takafujiBank = {json.dumps(bank, ensure_ascii=False)};",
        "",
        f"const takafujiEndings = {json.dumps(endings, ensure_ascii=False)};",
        "",
        SHARED_UI_JS.strip(),
        "",
        cyoa_js.strip(),
        "",
    ]

    with open(out_path, "w", encoding="utf-8") as f:
        f.write("\n".join(chunks))


def main():
    glossary = parse_glossary(os.path.join(TEXT_DIR, "Glossary.txt"))
    endings = parse_endings(os.path.join(TEXT_DIR, "Ending.txt"))
    y_order, y_bank = parse_script(os.path.join(TEXT_DIR, "Yuuki.txt"))
    s_order, s_bank = parse_script(os.path.join(TEXT_DIR, "Satsuki.txt"))

    yuuki_default = [
        "Q01", "Q02", "Q03", "Q04", "Q05", "Q06", "Q07", "Q08",
        "Q09B", "Q09-2B", "Q10BC", "Q11", "Q12", "Q13BCD", "Q14BCD", "Q15",
        "Q16", "Q17", "Q18BD", "Q19BD", "Q20", "Q21", "Q22", "Q23",
        "Q24", "Q25", "Q26", "Q27", "Q28", "Q29", "Q30", "Q31BCD",
        "Q32", "Q33BCD", "Q34ABCD", "Q34(-1ABCD/E)", "Q35", "Q36ABCD", "Q37ABCD", "Q38ABCD",
    ]

    satsuki_default = [
        "Q01", "Q02", "Q03", "Q04", "Q05", "Q06", "Q07", "Q08",
        "Q09", "Q10", "Q11", "Q12", "Q13", "Q14", "Q15", "Q16",
        "Q17", "Q18", "Q18-1", "Q19", "Q20", "Q21", "Q22", "Q23",
    ]

    write_code2(
        os.path.join(TEXT_DIR, "Code2_Yuuki.txt"),
        "yuuki", y_bank, yuuki_default, endings, glossary, YUUKI_CYOA_JS
    )
    write_code2(
        os.path.join(TEXT_DIR, "Code2_Satsuki.txt"),
        "satsuki", s_bank, satsuki_default, endings, glossary, SATSUKI_CYOA_JS
    )

    # Sanity check Q18BD cleaned prompt
    assert "Common:" not in y_bank["Q18BD"]["prompt"], "Q18BD still has Common:"
    assert "Lone Independent:" not in y_bank["Q18BD"]["prompt"], "Q18BD still has Lone Independent:"
    assert "Two Independents:" not in y_bank["Q18BD"]["prompt"], "Q18BD still has Two Independents:"
    assert "Two Independents:" not in y_bank["Q18BD"]["prompt_two_ind"], "Q18BD two_ind still has Two Independents:"

    print(f"Parsed {len(glossary)} glossary entries, {len(endings)} endings.")
    print(f"Yuuki:   {len(y_bank)} questions -> Text/Code2_Yuuki.txt")
    print(f"Satsuki: {len(s_bank)} questions -> Text/Code2_Satsuki.txt")


if __name__ == "__main__":
    main()
