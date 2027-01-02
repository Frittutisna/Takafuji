import os, re

from .config import ROOT

_CYOA_DIR       = os.path.join(os.path.dirname(os.path.abspath(__file__)), "cyoa")
_UI_DIR         = os.path.join(os.path.dirname(os.path.abspath(__file__)), "ui")
_TWO_CHAR_OPS   = {"==", "!=", "<=", ">=", "&&", "||", "+=", "-="}
_THREE_CHAR_OPS = {"===", "!=="}

_JS_ESCAPES = {
    "n"     : "\n",
    "r"     : "\r",
    "t"     : "\t",
    "\\"    : "\\",
    '"'     : '"',
    "'"     : "'",
    "0"     : "\0",
}

def _tokenize_js(src):
    tokens  = []
    i       = 0
    n       = len(src)
    line    = 1

    while i < n:
        ch = src[i]

        if ch in " \t\r":
            i += 1
            continue

        if ch == "\n":
            line    += 1
            i       += 1

            continue

        if ch == "/" and i + 1 < n and src[i + 1] == "/":
            i += 2

            while i < n and src[i] != "\n": i += 1
            continue

        if ch == "/" and i + 1 < n and src[i + 1] == "*":
            i += 2

            while i + 1 < n and not (src[i] == "*" and src[i + 1] == "/"):
                if src[i] == "\n": line += 1
                i += 1
            i += 2

            continue

        if ch in ('"', "'"):
            quote       =   ch
            start_line  =   line
            i           +=  1
            buf         =   []

            while i < n and src[i] != quote:
                c = src[i]

                if c == "\\" and i + 1 < n:
                    nxt = src[i + 1]

                    if nxt == "\n"  : line += 1
                    else            : buf.append(_JS_ESCAPES.get(nxt, nxt))

                    i += 2
                else:
                    if c == "\n": line += 1

                    buf.append(c)
                    i += 1

            i += 1
            tokens.append(("STRING", "".join(buf), start_line))

            continue

        if ch.isalpha() or ch in "_$":
            start = i

            while i < n and (src[i].isalnum() or src[i] in "_$"): i += 1
            tokens.append(("IDENT", src[start:i], line))

            continue

        if ch.isdigit():
            start = i

            while i < n and (src[i].isdigit() or src[i] == "."): i += 1
            tokens.append(("NUMBER", src[start:i], line))

            continue

        if i + 3 <= n and src[i:i + 3] in _THREE_CHAR_OPS:
            tokens.append(("OP", src[i:i + 3], line))
            i += 3

            continue

        if i + 2 <= n and src[i:i + 2] in _TWO_CHAR_OPS:
            tokens.append(("OP", src[i:i + 2], line))
            i += 2

            continue

        tokens.append(("OP", ch, line))
        i += 1

    return tokens

def _find_matching(tokens, open_idx, open_ch, close_ch):
    depth = 0

    for i in range(open_idx, len(tokens)):
        k, v, _ = tokens[i]

        if      k == "OP" and v == open_ch: depth += 1
        elif    k == "OP" and v == close_ch:
            depth -= 1
            if depth == 0: return i

    return len(tokens) - 1

def _extract_function_body(tokens, fn_name):
    for i in range(len(tokens) - 3):
        if tokens[i][0] == "IDENT" and tokens[i][1] == "function" and tokens[i + 1][0] == "IDENT" and tokens[i + 1][1] == fn_name:
            if tokens[i + 2][0] == "OP" and tokens[i + 2][1] == "(":
                close_p = _find_matching(tokens, i + 2, "(", ")")

                if close_p + 1 < len(tokens) and tokens[close_p + 1][0] == "OP" and tokens[close_p + 1][1] == "{":
                    close_b = _find_matching(tokens, close_p + 1, "{", "}")
                    return tokens[close_p + 2:close_b]

    return []

def _split_top_level(tokens, sep_op):
    parts   = []
    cur     = []
    depth   = 0

    for tok in tokens:
        k, v, _ = tok

        if k == "OP" and v in "([{":
            depth += 1
            cur.append(tok)
        elif k == "OP" and v in ")]}":
            depth -= 1
            cur.append(tok)
        elif depth == 0 and k == "OP" and v == sep_op:
            parts.append(cur)
            cur = []
        else: cur.append(tok)

    parts.append(cur)
    return parts

def _eval_str_expr(tokens, env):
    if not tokens: return None

    while (len(tokens) >= 2 and tokens[0][0] == "OP" and tokens[0][1] == "(" and _find_matching(tokens, 0, "(", ")") == len(tokens) - 1): tokens = tokens[1:-1]
    if not tokens: return None

    depth       = 0
    q_idx       = None
    colon_idx   = None
    q_depth     = 0

    for i, (k, v, _) in enumerate(tokens):
        if      k       == "OP" and v in "([{": depth += 1
        elif    k       == "OP" and v in ")]}": depth -= 1
        elif    depth   == 0    and k == "OP" and v == "?":
            if q_idx is None: q_idx = i
            q_depth += 1
        elif depth == 0 and k == "OP" and v == ":" and q_idx is not None:
            q_depth -= 1

            if q_depth == 0:
                colon_idx = i
                break

    if q_idx is not None and colon_idx is not None:
        left    = _eval_str_expr(tokens[q_idx + 1:colon_idx],   env)
        right   = _eval_str_expr(tokens[colon_idx + 1:],        env)

        if left is None and right is None: return None
        out = []

        for s in (left or []) + (right or []):
            if s not in out: out.append(s)

        return out

    plus_parts = _split_top_level(tokens, "+")

    if len(plus_parts) > 1:
        combos = [""]

        for part in plus_parts:
            vals = _eval_str_expr(part, env)
            if vals is None: return None

            next_combos = []

            for prefix in combos:
                for val in vals:
                    combined = prefix + val
                    if combined not in next_combos: next_combos.append(combined)

            combos = next_combos[:16]

        return combos

    if len(tokens) == 1 and tokens[0][0] == "STRING"                        : return [tokens[0][1]]
    if len(tokens) == 1 and tokens[0][0] == "IDENT" and tokens[0][1] in env : return list(env[tokens[0][1]])

    if (
        len(tokens)         >= 5
        and tokens[-4]      == ("OP", ".",  tokens[-4][2])
        and tokens[-3][0]   == "IDENT"  and tokens[-3][1] in ("toUpperCase", "toLowerCase")
        and tokens[-2][0]   == "OP"     and tokens[-2][1] == "("
        and tokens[-1][0]   == "OP"     and tokens[-1][1] == ")"
    ):
        base = _eval_str_expr(tokens[:-4], env)

        if base is None                     : return None
        if tokens[-3][1] == "toUpperCase"   : return [s.upper() for s in base]

        return [s.lower() for s in base]

    return None

def _parse_condition(cond_tokens):
    codes           = []
    qids            = []
    choice_idxs     = []
    has_other_and   = False
    and_parts       = _split_top_level(cond_tokens, "&&")

    for part in and_parts:
        p = part
        while len(p) >= 2 and p[0][0] == "OP" and p[0][1] == "(" and _find_matching(p, 0, "(", ")") == len(p) - 1: p = p[1:-1]

        or_parts        = _split_top_level(p, "||")
        part_codes      = []
        part_qids       = []
        part_choices    = []
        all_code_or     = True

        for op in or_parts:
            sub = op
            while len(sub) >= 2 and sub[0][0] == "OP" and sub[0][1] == "(" and _find_matching(sub, 0, "(", ")") == len(sub) - 1: sub = sub[1:-1]

            if (
                len(sub)        == 3
                and sub[0][0]   == "IDENT"  and sub[0][1] == "code"
                and sub[1][0]   == "OP"     and sub[1][1] == "==="
                and sub[2][0]   == "STRING"
            ): part_codes.append(sub[2][1])
            elif (
                len(sub)        == 3
                and sub[0][0]   == "IDENT"  and sub[0][1] == "qid"
                and sub[1][0]   == "OP"     and sub[1][1] == "==="
                and sub[2][0]   == "STRING"
            ):
                part_qids.append(sub[2][1])
                all_code_or = False
            elif (
                len(sub)        == 5
                and sub[0][0]   == "IDENT"  and sub[0][1] == "ch"
                and sub[1][0]   == "OP"     and sub[1][1] == "."
                and sub[2][0]   == "IDENT"  and sub[2][1] == "index"
                and sub[3][0]   == "OP"     and sub[3][1] == "==="
                and sub[4][0]   == "NUMBER"
            ):
                part_choices.append(int(sub[4][1]))
                all_code_or = False
            else: all_code_or = False

        if      part_codes      and len(part_codes)     == len(or_parts)    : codes         = part_codes    if not codes        else [c     for c   in codes        if c    in part_codes]
        elif    part_qids       and len(part_qids)      == len(or_parts)    : qids          = part_qids     if not qids         else [q     for q   in qids         if q    in part_qids]
        elif    part_choices    and len(part_choices)   == len(or_parts)    : choice_idxs   = part_choices  if not choice_idxs  else [idx   for idx in choice_idxs  if idx  in part_choices]
        else                                                                : has_other_and = True

        if not all_code_or: has_other_and = True

    pure_code_cond = bool(codes) and not has_other_and and not qids and not choice_idxs
    return codes or None, qids or None, choice_idxs or None, pure_code_cond

def _parse_swaps_object(obj_tokens, env):
    entries = []

    i = 0
    n = len(obj_tokens)

    while i < n:
        if obj_tokens[i][0] in ("IDENT", "STRING") and i + 2 < n and obj_tokens[i + 1][0] == "OP" and obj_tokens[i + 1][1] == ":":
            code = obj_tokens[i][1]

            if obj_tokens[i + 2][0] == "OP" and obj_tokens[i + 2][1] == "[":
                end_arr     = _find_matching(obj_tokens, i + 2, "[", "]")
                arr_tokens  = obj_tokens[i + 3:end_arr]

                for pair_toks in _split_top_level(arr_tokens, ","):
                    if not pair_toks: continue

                    if pair_toks[0][0] == "OP" and pair_toks[0][1] == "[":
                        end_pair    = _find_matching(pair_toks, 0, "[", "]")
                        inner       = pair_toks[1:end_pair]
                        args        = _split_top_level(inner, ",")

                        if len(args) >= 2:
                            line_no = args[0][0][2] if args[0] else pair_toks[0][2]
                            needles = _eval_str_expr(args[0], env)
                            repls   = _eval_str_expr(args[1], env)

                            entries.append((code, line_no, needles, repls))

                i = end_arr + 1
                continue

        i += 1

    return entries

def _find_statement_end(tokens, start):
    i = start
    n = len(tokens)

    depth = 0

    while i < n:
        k, v, _ = tokens[i]

        if      k       == "OP" and v in "([{"              : depth += 1
        elif    k       == "OP" and v in ")]}"              : depth -= 1
        elif    depth   == 0    and k == "OP" and v == ";"  : return i + 1

        i += 1

    return n

def _parse_single_statement_span(tokens, start):
    n = len(tokens)
    if start >= n: return start, start

    k, v, _ = tokens[start]

    if k == "OP" and v == "{":
        end_b = _find_matching(tokens, start, "{", "}")
        return start, end_b + 1

    if k == "IDENT" and v == "if":
        if start + 1 < n and tokens[start + 1][0] == "OP" and tokens[start + 1][1] == "(":
            close_p     = _find_matching(tokens, start + 1, "(", ")")
            _, then_end = _parse_single_statement_span(tokens, close_p + 1)

            if then_end < n and tokens[then_end][0] == "IDENT" and tokens[then_end][1] == "else":
                _, else_end = _parse_single_statement_span(tokens, then_end + 1)
                return start, else_end

            return start, then_end

    if k == "IDENT" and v in ("for", "while"):
        if start + 1 < n and tokens[start + 1][0] == "OP" and tokens[start + 1][1] == "(":
            close_p     = _find_matching                (tokens, start      + 1, "(", ")")
            _, body_end = _parse_single_statement_span  (tokens, close_p    + 1)

            return start, body_end

    return start, _find_statement_end(tokens, start)

def _extract_replace_calls(stmt_tokens):
    calls = []

    i = 0
    n = len(stmt_tokens)

    while i < n:
        if (
            stmt_tokens[i][0]           == "OP"     and stmt_tokens[i][1]       == "." and i + 2 < n
            and stmt_tokens[i + 1][0]   == "IDENT"  and stmt_tokens[i + 1][1]   == "replace"
            and stmt_tokens[i + 2][0]   == "OP"     and stmt_tokens[i + 2][1]   == "("
        ):
            close_p = _find_matching    (stmt_tokens, i + 2, "(", ")")
            args    = _split_top_level  (stmt_tokens[i + 3:close_p], ",")

            if len(args) >= 2:
                target = None

                if i >= 1 and stmt_tokens[i - 1][0] == "IDENT":
                    if (
                        i                           >= 3
                        and stmt_tokens[i - 2][0]   == "OP" and stmt_tokens[i - 2][1] == "."
                        and stmt_tokens[i - 3][0]   == "IDENT"
                    ): target = f"{stmt_tokens[i - 3][1]}.{stmt_tokens[i - 1][1]}"
                    else: target = stmt_tokens[i - 1][1]

                line_no = args[0][0][2] if args[0] else stmt_tokens[i + 1][2]
                calls.append((target, line_no, args[0], args[1]))

            i = close_p + 1
            continue

        i += 1

    return calls

def _validate_ending_function(rel_path, tokens, fn_name, endings):
    body = _extract_function_body(tokens, fn_name)
    if not body: return 0, []

    pools   = {code: [data["html"]] for code, data in endings.items()}
    stale   = []
    checked = 0

    def check_swap(codes, line_no, needles, repls):
        nonlocal checked
        if not needles: return

        target_codes = codes if codes is not None else list(pools.keys())

        for code in target_codes:
            pool = pools.get(code)

            if pool is None:
                stale.append({
                    "file"      : rel_path,
                    "line"      : line_no,
                    "target"    : f"Ending {code} (missing in Ending/Route.txt)",
                    "needle"    : needles[0],
                })

                checked += 1
                continue

            for needle in needles:
                checked +=  1
                matched =   False
                seen    =   set(pool)

                for repl in (repls or [None]):
                    added = 0

                    for text in list(pool):
                        if needle in text:
                            matched = True
                            if repl is None: break

                            updated = text.replace(needle, repl, 1)

                            if updated not in seen:
                                seen.add(updated)
                                pool.append(updated)
                                added += 1

                                if added >= 4: break

                if not matched: stale.append({
                    "file"      : rel_path,
                    "line"      : line_no,
                    "target"    : f"Ending {code}",
                    "needle"    : needle,
                })

    def walk(stmts, active_codes, env):
        i = 0
        n = len(stmts)

        while i < n:
            start, end  = _parse_single_statement_span(stmts, i)
            stmt        = stmts[start:end]
            i           = end

            if not stmt: continue

            if stmt[0][0] == "OP" and stmt[0][1] == "{":
                walk(stmt[1:-1], active_codes, dict(env))
                continue

            if stmt[0][0] == "IDENT" and stmt[0][1] == "if":
                close_p                             = _find_matching(stmt, 1, "(", ")")
                cond_toks                           = stmt[2:close_p]
                cond_codes, _, _, pure_code_cond    = _parse_condition(cond_toks)

                if cond_codes is not None   : then_codes = cond_codes if active_codes is None else [c for c in active_codes if c in cond_codes]
                else                        : then_codes = active_codes

                t_start, t_end = _parse_single_statement_span(stmt, close_p + 1)
                walk(stmt[t_start:t_end], then_codes, dict(env))

                if t_end < len(stmt) and stmt[t_end][0] == "IDENT" and stmt[t_end][1] == "else":
                    if pure_code_cond and active_codes is not None  : else_codes = [c for c in active_codes if c not in cond_codes]
                    else                                            : else_codes = active_codes

                    walk(stmt[t_end + 1:], else_codes, dict(env))

                continue

            if stmt[0][0] == "IDENT" and stmt[0][1] in ("for", "while"):
                close_p = _find_matching(stmt, 1, "(", ")")
                header  = stmt[2:close_p]

                if any(t[0] == "IDENT" and t[1] == "swaps" for t in header): continue
                walk(stmt[close_p + 1:], active_codes, dict(env))

                continue

            if (
                len(stmt)       >= 4
                and stmt[0][0]  == "IDENT"  and stmt[0][1] in ("const", "let", "var")
                and stmt[1][0]  == "IDENT"  and stmt[1][1] == "swaps"
                and stmt[2][0]  == "OP"     and stmt[2][1] == "="
                and stmt[3][0]  == "OP"     and stmt[3][1] == "{"
            ):
                end_obj = _find_matching(stmt, 3, "{", "}")
                for code, line_no, needles, repls in _parse_swaps_object(stmt[4:end_obj], env): check_swap([code], line_no, needles, repls)

                continue

            if (
                len(stmt)       >= 4
                and stmt[0][0]  == "IDENT"  and stmt[0][1] in ("const", "let", "var")
                and stmt[1][0]  == "IDENT"
                and stmt[2][0]  == "OP"     and stmt[2][1] == "="
            ):
                rhs     = stmt[3:-1] if stmt[-1][0] == "OP" and stmt[-1][1] == ";" else stmt[3:]
                vals    = _eval_str_expr(rhs, env)

                if vals is not None: env[stmt[1][1]] = vals

            for target, line_no, needle_toks, repl_toks in _extract_replace_calls(stmt):
                if target != "html": continue

                needles = _eval_str_expr(needle_toks,   env)
                repls   = _eval_str_expr(repl_toks,     env)

                check_swap(active_codes, line_no, needles, repls)

    walk(body, None, {})
    return checked, stale

def _validate_question_function(rel_path, mode_label, tokens, bank):
    body = _extract_function_body(tokens, "injectQuestionIntoSlot")
    if not body: return 0, []

    prompt_pools    = {}
    choice_pools    = {}
    feedback_pools  = {}

    for qid, q in bank.items():
        p_list = [q["prompt"]]
        if q.get("prompt_two_ind"): p_list.append(q["prompt_two_ind"])
        prompt_pools[qid] = p_list

        for ch in q.get("choices", []):
            idx = ch["index"]

            choice_pools    [(qid, idx)] = [ch["text"]]
            feedback_pools  [(qid, idx)] = [o.get("feedback", "") for o in ch.get("outcomes", []) if o.get("feedback")]

    stale   = []
    checked = 0

    def check_swap(target, qids, choice_idxs, line_no, needles, repls):
        nonlocal checked
        if not needles or not qids: return

        for qid in qids:
            if qid not in bank:
                stale.append({
                    "file"      : rel_path,
                    "line"      : line_no,
                    "target"    : f"{mode_label} {qid} (missing in {mode_label}.txt)",
                    "needle"    : needles[0],
                })

                checked += 1
                continue

            if target == "promptText": pools_to_check = [(f"{mode_label} {qid} prompt", prompt_pools[qid])]
            elif target == "chText":
                idxs            = choice_idxs if choice_idxs is not None else [c["index"] for c in bank[qid]["choices"]]
                pools_to_check  = [(f"{mode_label} {qid} choice {idx} text", choice_pools.get((qid, idx), [])) for idx in idxs]
            elif target == "previewOut.feedback":
                idxs            = choice_idxs if choice_idxs is not None else [c["index"] for c in bank[qid]["choices"]]
                pools_to_check  = [(f"{mode_label} {qid} choice {idx} feedback", feedback_pools.get((qid, idx), [])) for idx in idxs]
            else: continue

            for needle in needles:
                checked +=  1
                matched =   False

                for _, pool in pools_to_check:
                    seen = set(pool)

                    for repl in (repls or [None]):
                        added = 0

                        for text in list(pool):
                            if needle in text:
                                matched = True
                                if repl is None: break

                                updated = text.replace(needle, repl, 1)

                                if updated not in seen:
                                    seen.add(updated)
                                    pool.append(updated)
                                    added += 1

                                    if added >= 4: break

                if not matched:
                    desc = pools_to_check[0][0] if len(pools_to_check) == 1 else f"{mode_label} {qid} ({target})"

                    stale.append({
                        "file"      : rel_path,
                        "line"      : line_no,
                        "target"    : desc,
                        "needle"    : needle,
                    })

    def walk(stmts, active_qids, active_choices, env):
        i = 0
        n = len(stmts)

        while i < n:
            start, end  = _parse_single_statement_span(stmts, i)
            stmt        = stmts[start:end]
            i           = end

            if not stmt: continue

            if stmt[0][0] == "OP" and stmt[0][1] == "{":
                walk(stmt[1:-1], active_qids, active_choices, dict(env))
                continue

            if stmt[0][0] == "IDENT" and stmt[0][1] == "if":
                close_p                     = _find_matching(stmt, 1, "(", ")")
                cond_toks                   = stmt[2:close_p]
                _, cond_qids, cond_ch, _    = _parse_condition(cond_toks)

                then_qids   = (cond_qids    if active_qids      is None else [q for q in active_qids    if q in cond_qids]) if cond_qids    is not None else active_qids
                then_ch     = (cond_ch      if active_choices   is None else [c for c in active_choices if c in cond_ch])   if cond_ch      is not None else active_choices

                t_start, t_end = _parse_single_statement_span(stmt, close_p + 1)
                walk(stmt[t_start:t_end], then_qids, then_ch, dict(env))

                if t_end < len(stmt) and stmt[t_end][0] == "IDENT" and stmt[t_end][1] == "else": walk(stmt[t_end + 1:], active_qids, active_choices, dict(env))
                continue

            if stmt[0][0] == "IDENT" and stmt[0][1] in ("for", "while"):
                close_p = _find_matching(stmt, 1, "(", ")")
                walk(stmt[close_p + 1:], active_qids, active_choices, dict(env))

                continue

            if (
                len(stmt)       >= 4
                and stmt[0][0]  == "IDENT"  and stmt[0][1] in ("const", "let", "var")
                and stmt[1][0]  == "IDENT"
                and stmt[2][0]  == "OP"     and stmt[2][1] == "="
            ):
                rhs = stmt[3:-1] if stmt[-1][0] == "OP" and stmt[-1][1] == ";" else stmt[3:]

                vals = _eval_str_expr(rhs, env)
                if vals is not None: env[stmt[1][1]] = vals

            for target, line_no, needle_toks, repl_toks in _extract_replace_calls(stmt):
                if target not in ("promptText", "chText", "previewOut.feedback"): continue

                needles = _eval_str_expr(needle_toks,   env)
                repls   = _eval_str_expr(repl_toks,     env)

                check_swap(target, active_qids, active_choices, line_no, needles, repls)

    walk(body, None, None, {})
    return checked, stale

def _js_regex_to_py(pattern, flags):
    py_flags = re.IGNORECASE if "i" in flags else 0
    return re.compile(pattern, py_flags)

def _extract_state_vars_and_flags(cyoa_sources):
    state_vars = set()
    flag_names = set()

    for src in cyoa_sources.values():
        m = re.search(r"const\s+takafujiState\s*=\s*\{([\s\S]*?)\n\};", src)

        if m:
            for key in re.findall(r"^\s*([A-Za-z_][A-Za-z0-9_]*)\s*:", m.group(1), re.M): state_vars.add(key)

        for fl in re.findall(r'takafujiState\.flags\s*\[\s*"([^"]+)"\s*\]', src): flag_names.add(fl)

    return state_vars, flag_names

def _validate_social_media(social_media, y_bank, s_bank, cyoa_sources):
    if not social_media: return 0, []

    sm_path     = os.path.join      (_UI_DIR, "social_media.js")
    rel_path    = os.path.relpath   (sm_path, ROOT).replace("\\", "/")

    with open(sm_path, "r", encoding = "utf-8") as f: sm_src = f.read()

    checked         = 0
    stale           = []
    dokkei_posts    = [p for p in social_media if (p.get("handle") or "").lower() == "@dokkei256"]
    matched_by_kind = {}
    kind_m          = re.search(r"function\s+getDokkeiModelKind\s*\([^)]*\)\s*\{([\s\S]*?)\n\}", sm_src)

    if kind_m:
        kind_start_line = sm_src[:kind_m.start()].count("\n") + 1

        for rm in re.finditer(r"/((?:\\/|[^/\n])+)/([gimsuy]*)\s*\.test\([^\n]*?\)\s*return\s*\"([^\"]+)\"", kind_m.group(1)):
            pat, fl, kind   =   rm.group(1), rm.group(2), rm.group(3)
            line_no         =   kind_start_line + kind_m.group(1)[:rm.start()].count("\n")
            py_re           =   _js_regex_to_py(pat, fl)
            checked         +=  1
            hits            =   [p for p in dokkei_posts if py_re.search(p.get("text") or "")]

            if hits: matched_by_kind[kind] = hits
            else: stale.append({
                "file"      : rel_path,
                "line"      : line_no,
                "target"    : f"SocialMedia @dokkei256 ({kind} model)",
                "needle"    : f"/{pat}/{fl}",
            })

    rep_m = re.search(r"function\s+getDynamicReplyText\s*\([^)]*\)\s*\{([\s\S]*?)\n\}", sm_src)

    if rep_m:
        rep_body        = rep_m.group(1)
        rep_start_line  = sm_src[:rep_m.start()].count("\n") + 1
        split_m         = re.search(r"\}\s*else\s*\{", rep_body)

        branches = [
            ("early", rep_body[:split_m.start()], 0)            if split_m else ("early", rep_body, 0),
            ("final", rep_body[split_m.end():], split_m.end())  if split_m else ("final", "",       0),
        ]

        for kind, branch_src, base_off in branches:
            posts_for_kind = matched_by_kind.get(kind, [])
            if not posts_for_kind: continue

            all_replies = [r for p in posts_for_kind for r in (p.get("replies") or [])]

            for hm in re.finditer(r'h\s*===\s*"(@[^"]+)"(?:\s*&&\s*/((?:\\/|[^/\n])+)/([gimsuy]*)\.test\(reply\.text\))?', branch_src):
                handle          =   hm.group(1).lower()
                text_pat        =   hm.group(2)
                text_fl         =   hm.group(3) or ""
                line_no         =   rep_start_line + rep_body[:base_off + hm.start()].count("\n")
                checked         +=  1
                handle_replies  =   [r for r in all_replies if (r.get("handle") or "").lower() == handle]

                if not handle_replies: stale.append({
                    "file"      : rel_path,
                    "line"      : line_no,
                    "target"    : f"SocialMedia @dokkei256 ({kind} reply handle)",
                    "needle"    : handle,
                })

                elif text_pat:
                    py_re = _js_regex_to_py(text_pat, text_fl)

                    if not any(py_re.search(r.get("text") or "") for r in handle_replies): stale.append({
                        "file"      : rel_path,
                        "line"      : line_no,
                        "target"    : f"SocialMedia @dokkei256 ({kind} reply {handle})",
                        "needle"    : f"/{text_pat}/{text_fl}",
                    })

    state_vars, flag_names  = _extract_state_vars_and_flags(cyoa_sources)
    builtin_atoms           = set(re.findall(r'atom\s*===\s*"([^"]+)"', sm_src))
    known_flags             = builtin_atoms | flag_names

    for post in social_media:
        scope = post.get("scope") or "all"

        for field_name in ("trigger", "gate"):
            expr = (post.get(field_name) or "").strip()
            if not expr: continue

            for raw_atom in re.split(r"\s+(?:and|or)\s+|&&|\|\||(?<!\()/(?![^()]*\))", expr, flags = re.I):
                atom = raw_atom.strip().strip("()!").strip()
                if not atom: continue

                checked += 1

                if re.match(r"^\d+(?:\.\d+)?%$", atom):                                     continue
                if re.match(r"^Route\s*(?:=|==|!=)\s*[A-E](?:\s*,\s*[A-E])*$", atom, re.I): continue

                qm = re.match(r"^([BA])([YS])(Q[0-9A-Za-z\-()/]+)$", atom, re.I)

                if qm:
                    mode, qid = qm.group(2).upper(), qm.group(3)
                    if re.match(r"^Q\d+$", qid, re.I): continue

                    bank = y_bank if mode == "Y" else s_bank

                    if qid not in bank: stale.append({
                        "file"      : "Text/SocialMedia.txt",
                        "line"      : post["id"] + 1,
                        "target"    : f"Tweet #{post['id']} ({post['handle']}) {field_name}",
                        "needle"    : atom,
                    })

                    continue

                cm = re.match(r"^([YS])?(Q[0-9A-Za-z\-()/]+)-(\d+|\[[0-9]+\])$", atom, re.I)

                if cm:
                    mode    = (cm.group(1) or ("Y" if scope == "yuuki" else "S")).upper()
                    qid     = cm.group(2)
                    idx_raw = cm.group(3)
                    bank    = y_bank if mode == "Y" else s_bank

                    if qid not in bank:
                        stale.append({
                            "file"      : "Text/SocialMedia.txt",
                            "line"      : post["id"] + 1,
                            "target"    : f"Tweet #{post['id']} ({post['handle']}) {field_name}",
                            "needle"    : atom,
                        })

                        continue

                    valid_idxs  = {c["index"]   for c   in bank[qid].get("choices", [])}
                    want_idxs   = [int(ch)      for ch  in idx_raw[1:-1]] if idx_raw.startswith("[") else [int(idx_raw)]

                    for idx in want_idxs:
                        if idx not in valid_idxs: stale.append({
                            "file"      : "Text/SocialMedia.txt",
                            "line"      : post["id"] + 1,
                            "target"    : f"Tweet #{post['id']} ({post['handle']}) {field_name} (invalid choice {idx})",
                            "needle"    : atom,
                        })
                    continue

                vm = re.match(r"^([A-Za-z]+)\s*(?:>=|<=|!=|==|=|>|<)\s*-?\d+$", atom)

                if vm:
                    if vm.group(1) not in state_vars: stale.append({
                        "file"      : "Text/SocialMedia.txt",
                        "line"      : post["id"] + 1,
                        "target"    : f"Tweet #{post['id']} ({post['handle']}) {field_name} (unknown var)",
                        "needle"    : atom,
                    })

                    continue

                if atom not in known_flags: stale.append({
                    "file"      : "Text/SocialMedia.txt",
                    "line"      : post["id"] + 1,
                    "target"    : f"Tweet #{post['id']} ({post['handle']}) {field_name} (unknown flag)",
                    "needle"    : atom,
                })

    return checked, stale

def _validate_achievements(achievements, cyoa_sources):
    if not achievements: return 0, []

    checked = 0
    stale   = []
    files   = dict(cyoa_sources)

    for fname in os.listdir(_UI_DIR):
        if fname.endswith(".js"):
            p = os.path.join(_UI_DIR, fname)
            with open(p, "r", encoding = "utf-8") as f: files[os.path.relpath(p, ROOT).replace("\\", "/")] = f.read()

    for rel_path, src in files.items():
        for m in re.finditer(r'\b(?:unlock|unlockAch|takafujiUnlockAchievement)\s*\(\s*"([^"]+)"\s*\)', src):
            ach_name    =   m.group(1)
            line_no     =   src[:m.start()].count("\n") + 1
            checked     +=  1

            if ach_name not in achievements: stale.append({
                "file"      : rel_path,
                "line"      : line_no,
                "target"    : "Achievement (missing in Text/Achievement.txt)",
                "needle"    : ach_name,
            })

    return checked, stale

def _validate_qid_and_ending_refs(endings, y_bank, s_bank, cyoa_sources):
    checked = 0
    stale   = []
    specs   = [("Script/cyoa/yuuki.js", "Yuuki", y_bank), ("Script/cyoa/satsuki.js", "Satsuki", s_bank)]

    for rel_path, mode_label, bank in specs:
        src = cyoa_sources.get(rel_path)
        if not src: continue

        for m in re.finditer(r'(?:seenQids|answeredQids)\s*\[\s*"(Q[^"]+)"\s*\]', src):
            qid     =   m.group(1)
            line_no =   src[:m.start()].count("\n") + 1
            checked +=  1

            if qid not in bank: stale.append({
                "file"      : rel_path,
                "line"      : line_no,
                "target"    : f"{mode_label} QID ref (missing in {mode_label}.txt)",
                "needle"    : qid,
            })

        for m in re.finditer(r'answeredChoices\s*\[\s*"(Q[^"]+)-(\d+)"\s*\]', src):
            qid, idx    =   m.group(1), int(m.group(2))
            line_no     =   src[:m.start()].count("\n") + 1
            checked     +=  1
            valid_idxs  =   {c["index"] for c in bank[qid].get("choices", [])} if qid in bank else set()

            if qid not in bank or idx not in valid_idxs: stale.append({
                "file"      : rel_path,
                "line"      : line_no,
                "target"    : f"{mode_label} choice ref (missing in {mode_label}.txt)",
                "needle"    : f"{qid}-{idx}",
            })

        for set_m in re.finditer(r"(?:VISIT|HIDDEN_OUTCOME)_QIDS\s*=\s*new\s+Set\s*\(\s*\[([\s\S]*?)\]\s*\)", src):
            base_line = src[:set_m.start()].count("\n") + 1

            for qm in re.finditer(r'"(Q[^"]+)"', set_m.group(1)):
                qid     =   qm.group(1)
                line_no =   base_line + set_m.group(1)[:qm.start()].count("\n")
                checked +=  1

                if qid not in bank: stale.append({
                    "file"      : rel_path,
                    "line"      : line_no,
                    "target"    : f"{mode_label} QID set (missing in {mode_label}.txt)",
                    "needle"    : qid,
                })

        for m in re.finditer(r'forcedEnding\s*=\s*"([A-Z][A-Z0-9]+)"', src):
            code    =   m.group(1)
            line_no =   src[:m.start()].count("\n") + 1
            checked +=  1

            if code not in endings: stale.append({
                "file"      : rel_path,
                "line"      : line_no,
                "target"    : "Ending code (missing in Text/Ending/Route.txt)",
                "needle"    : code,
            })

        for qid, q in bank.items():
            for ch in q.get("choices", []):
                for o in ch.get("outcomes", []):
                    for eff in o.get("effects", []):
                        if eff.get("op") == "ending":
                            code    =   eff.get("val")
                            checked +=  1

                            if code not in endings: stale.append({
                                "file"      : f"Text/{mode_label}.txt",
                                "line"      : 0,
                                "target"    : f"{mode_label} {qid} choice {ch['index']} ending",
                                "needle"    : str(code),
                            })

    return checked, stale

def validate_all_swaps(endings, y_bank, s_bank, social_media = None, achievements = None):
    total_checked   = 0
    all_stale       = []
    cyoa_sources    = {}
    specs           = [("yuuki.js", "Yuuki", "formatYuukiEndingHtml", y_bank), ("satsuki.js", "Satsuki", "formatSatsukiEndingHtml", s_bank)]

    for filename, mode_label, ending_fn, bank in specs:
        full_path   = os.path.join(_CYOA_DIR, filename)
        rel_path    = os.path.relpath(full_path, ROOT).replace("\\", "/")

        with open(full_path, "r", encoding = "utf-8") as f: src = f.read()

        cyoa_sources[rel_path]  = src
        tokens                  = _tokenize_js(src)

        c1, s1 = _validate_ending_function      (rel_path, tokens,      ending_fn,  endings)
        c2, s2 = _validate_question_function    (rel_path, mode_label,  tokens,     bank)

        total_checked += c1 + c2

        all_stale.extend(s1)
        all_stale.extend(s2)

    c3, s3 = _validate_social_media         (social_media, y_bank, s_bank, cyoa_sources)
    c4, s4 = _validate_achievements         (achievements, cyoa_sources)
    c5, s5 = _validate_qid_and_ending_refs  (endings, y_bank, s_bank, cyoa_sources)

    total_checked += c3 + c4 + c5

    all_stale.extend(s3)
    all_stale.extend(s4)
    all_stale.extend(s5)

    return total_checked, all_stale