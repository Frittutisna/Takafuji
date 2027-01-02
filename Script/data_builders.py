from .config import CANDIDATE_ISSUES, ISSUE_KEY_TO_PK, ISSUES, PRECINCTS, RUNNING_MATE_ISSUES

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

PRECINCT_FLAVOR_MULTS = {
    "Y1": {1001: 0.75, 1002: 0.70, 1003: 1.35, 1004: 0.85, 1005: 1.45},
    "Y2": {1001: 1.50, 1002: 1.22, 1003: 0.70, 1004: 0.92, 1005: 0.78},
    "Y3": {1001: 0.85, 1002: 1.15, 1003: 0.82, 1004: 1.15, 1005: 0.82},
    "GY": {1001: 0.88, 1002: 0.68, 1003: 1.58, 1004: 0.85, 1005: 0.92},
    "MH": {1001: 0.85, 1002: 1.26, 1003: 0.84, 1004: 1.22, 1005: 0.78},
    "CN": {1001: 1.15, 1002: 0.76, 1003: 1.26, 1004: 0.82, 1005: 1.18},
    "MS": {1001: 0.86, 1002: 1.12, 1003: 0.96, 1004: 1.18, 1005: 0.92},
    "AS": {1001: 1.18, 1002: 1.10, 1003: 0.65, 1004: 1.68, 1005: 1.25},
    "CA": {1001: 1.28, 1002: 0.86, 1003: 1.04, 1004: 0.95, 1005: 1.08},
    "AF": {1001: 0.88, 1002: 1.04, 1003: 1.06, 1004: 0.88, 1005: 0.94},
    "TK": {1001: 0.92, 1002: 1.10, 1003: 0.84, 1004: 1.10, 1005: 0.90},
}

def build_candidate_state_multiplier_json(mode):
    out = []
    pk  = 1

    for p in PRECINCTS:
        state_pk, abbr = p[0], p[1]

        if mode == "yuuki":
            base = {
                1001: 0.080, # Yuuki                (~3.5-4%)
                1002: 2.260, # Satsuki              (~39-46%)
                1003: 0.770, # Moheiji              (~30-34%)
                1004: 0.230, # Ayame                (~10.5%, bubble threat)
                1005: 0.195, # Other Independents   (~6.5%)
            }

            if abbr in ("AH", "Y2", "CA")   : base[1001] += 0.035
            if abbr in ("TR", "LB", "Y3")   : base[1002] += 0.26
            if abbr == "AF"                 : base[1003] += 0.08
            if abbr == "MD"                 : base[1002] += 0.45; base[1001]  = max(0.01, base[1001] - 0.02)
            if abbr == "WD"                 : base[1002] -= 0.25; base[1001] += 0.03
            if abbr == "GA"                 : base[1003]  = 5.50
            if abbr == "SC"                 : base[1004]  = 4.10
        else:
            base = {
                1001: 0.145, # Yuuki                (~5%, scales to ~12% Primary, ~24% Runoff)
                1002: 2.340, # Satsuki              (~46%)
                1003: 0.875, # Moheiji              (~34%)
                1004: 0.235, # Ayame                (~10%, bubble threat)
                1005: 0.140, # Other Independents   (~4.5%)
            }

            if abbr in ("TR", "LB", "Y3")   : base[1002] += 0.16
            if abbr in ("AH", "FA")         : base[1001] += 0.035
            if abbr == "AF"                 : base[1003] += 0.08
            if abbr == "MD"                 : base[1002] += 0.55; base[1003] -= 0.08
            if abbr == "WD"                 : base[1002] -= 0.30; base[1001] += 0.02; base[1003] += 0.06
            if abbr == "GA"                 : base[1003] =  5.50
            if abbr == "SC"                 : base[1004] =  4.10

        for cand_pk, factor in PRECINCT_FLAVOR_MULTS.get(abbr, {}).items(): base[cand_pk] = max(0.01, base[cand_pk] * factor)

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

SATSUKI_BASE_MULT   = {1002: 2.340, 1003: 0.875, 1001: 0.360}
YUUKI_BASE_MULT     = {1001: 0.155, 1002: 2.26,  1003: 0.770}
SATSUKI_STATE_VARS  = {"Conservatives", "Ami", "Hazuki", "Yuuki", "Mouri", "Moheiji", "Staff", "Poise", "Clubs", "FinAid"}
YUUKI_STATE_VARS    = {"Route", "Eighty", "Mouri", "CRC", "Chisato", "Budget", "Poise", "Satsuki"}

def _format_var_changes(effects, mode):
    allowed = YUUKI_STATE_VARS if mode == "yuuki" else SATSUKI_STATE_VARS
    out     = []

    for eff in effects or []:
        v, op, val = eff["var"], eff["op"], eff["val"]

        if op == "ending": out.append({"var": "Ending", "change": f"= {val}"})
        elif v in allowed:
            disp_val = -val if (mode == "satsuki" and v in ("Clubs", "FinAid") and isinstance(val, (int, float))) else val

            if      op == "set": out.append({"var": v, "change": f"= {disp_val}"})
            elif    op == "add":
                sign = "+" if disp_val >= 0 else ""
                out.append({"var": v, "change": f"{sign}{disp_val}"})

    return out

def _compute_initial_scores(qid, choice_idx, effects, mode, _):
    globals_out = []
    states_out  = []

    for eff in effects or []:
        v, op, val = eff["var"], eff["op"], eff["val"]
        if op != "add": continue

        if mode == "satsuki":
            if v == "Poll" and val > -50:
                delta = val * (0.010 if val > 0 else 0.045)
                globals_out.append((1002, round(delta / SATSUKI_BASE_MULT[1002], 4)))
            elif v == "MoheijiPoll" and val > -50:
                delta = val * (0.032 if val > 0 else 0.015)
                globals_out.append((1003, round(delta / SATSUKI_BASE_MULT[1003], 4)))
            elif v == "YuukiPoll" and val > -50:
                delta = val * (0.020 if val > 0 else 0.014)
                globals_out.append((1001, round(delta / SATSUKI_BASE_MULT[1001], 4)))
            elif v == "Clubs":
                delta = round((-0.18 * val) if val > 0 else (-0.14 * val), 4)
                states_out.append((1002, 105, delta))
            elif v == "FinAid":
                delta = round((-0.22 * val) if val > 0 else (-0.16 * val), 4)
                states_out.append((1002, 115, delta))
        else:
            if v == "Poll" and val > -50:
                delta = val * (0.015 if val > 0 else 0.024)
                globals_out.append((1001, round(delta / YUUKI_BASE_MULT[1001], 4)))
            elif v == "MoheijiPoll" and val > -50:
                delta = val * 0.035
                globals_out.append((1003, round(delta / YUUKI_BASE_MULT[1003], 4)))
            elif v == "SatsukiPoll" and val > -50:
                delta = val * 0.050
                globals_out.append((1002, round(delta / YUUKI_BASE_MULT[1002], 4)))

    if mode == "satsuki":
        if      qid == "Q09" and choice_idx == 1: states_out.extend([(1002, 118, 0.35), (1002, 119, -0.10)])
        elif    qid == "Q11" and choice_idx == 1: states_out.append((1002, 119, 0.18))
        elif    qid == "Q21":
            if      choice_idx == 1: states_out.append((1002, 116, -0.55))
            elif    choice_idx == 2: states_out.append((1002, 116, 0.35))
            elif    choice_idx == 3: states_out.extend([(1002, 116, -1.25), (1003, 116, 0.25)])
    else:
        if qid == "Q08":
            if      choice_idx == 1: states_out.append((1001, 113, 0.55))
            elif    choice_idx == 2: states_out.append((1001, 113, 0.28))
            elif    choice_idx == 3: states_out.append((1001, 113, -0.25))

    return globals_out, states_out

def build_initial_slots(default_q_ids, bank, player_pk):
    mode = "yuuki" if player_pk == 1001 else "satsuki"

    questions_json      = []
    answers_json        = []
    feedback_json       = []
    score_global_json   = []
    score_issue_json    = []
    score_state_json    = []

    a_pk    = 10001
    fb_pk   = 20001
    sg_pk   = 30001
    si_pk   = 40001
    ss_pk   = 45001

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
            first_out   = ch["outcomes"][0] if ch["outcomes"] else {"feedback": "", "effects": []}
            var_changes = _format_var_changes(first_out.get("effects", []), mode)

            answers_json.append({
                "model"     : "campaign_trail.answer",
                "pk"        : a_pk,
                "fields"    : {
                    "question"              : q_pk,
                    "description"           : ch["text"],
                    "_takafujiChoiceIndex"  : ch["index"],
                    "_takafujiVarChanges"   : var_changes,
                },
            })

            if (first_out.get("feedback") or "").strip(): feedback_json.append({
                "model"     : "campaign_trail.answer_feedback",
                "pk"        : fb_pk,
                "fields"    : {
                    "answer"            : a_pk,
                    "candidate"         : player_pk,
                    "answer_feedback"   : first_out["feedback"],
                },
            })

            g_scores, s_scores = _compute_initial_scores(qid, ch["index"], first_out.get("effects", []), mode, player_pk)

            for aff_cand, g_mult in g_scores:
                if g_mult == 0: continue

                score_global_json.append({
                    "model"     : "campaign_trail.answer_score_global",
                    "pk"        : sg_pk,
                    "fields"    : {
                        "answer"                : a_pk,
                        "candidate"             : player_pk,
                        "affected_candidate"    : aff_cand,
                        "global_multiplier"     : g_mult,
                    },
                })

                sg_pk += 1

            for aff_cand, st_pk, s_mult in s_scores:
                if s_mult == 0: continue

                score_state_json.append({
                    "model"     : "campaign_trail.answer_score_state",
                    "pk"        : ss_pk,
                    "fields"    : {
                        "answer"                : a_pk,
                        "state"                 : st_pk,
                        "candidate"             : player_pk,
                        "affected_candidate"    : aff_cand,
                        "state_multiplier"      : s_mult,
                    },
                })

                ss_pk += 1

            for eff in first_out["effects"]:
                v, op, val = eff["var"], eff["op"], eff["val"]
                if op != "add": continue

                if v in ISSUE_KEY_TO_PK:
                    imp_scale   = 0.04 if mode == "satsuki" else 0.40
                    imp_cap     = 0.25 if mode == "satsuki" else 2.00

                    score_issue_json.append({
                        "model"     : "campaign_trail.answer_score_issue",
                        "pk"        : si_pk,
                        "fields"    : {
                            "answer"            : a_pk,
                            "issue"             : ISSUE_KEY_TO_PK[v],
                            "issue_score"       : max(-1.0, min(1.0, round(val * 0.25, 3))),
                            "issue_importance"  : min(imp_cap, round(abs(val) * imp_scale, 2)),
                        },
                    })

                    si_pk += 1

            a_pk    += 1
            fb_pk   += 1

    return questions_json, answers_json, feedback_json, score_global_json, score_issue_json, score_state_json