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
        let next    = txt;

        if (/^(?:>|▶)\s*state\b/i.test(next)) next = next.replace(/^(>|▶)\s*state\b/i, "$1 precinct");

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

    function getVarChangesForAnswer(answerPk) {
        const ct = typeof campaignTrail_temp !== "undefined" ? campaignTrail_temp : null;
        if (!ct || !Array.isArray(ct.answers_json)) return [];

        const ans = ct.answers_json.find(function (a) {return a && Number(a.pk) === Number(answerPk)});
        return (ans && ans.fields && Array.isArray(ans.fields._takafujiVarChanges)) ? ans.fields._takafujiVarChanges : [];
    }

    function isHiddenOutcomeAnswer(answerPk) {
        const ct = typeof campaignTrail_temp !== "undefined" ? campaignTrail_temp : null;
        if (!ct || !Array.isArray(ct.answers_json)) return false;

        const ans = ct.answers_json.find(function (a) {return a && Number(a.pk) === Number(answerPk)});
        return Boolean(ans && ans.fields && ans.fields._takafujiHiddenOutcome);
    }

    function formatVarChangeList    (list) {return list.map(function (c) {return c.var + " " + c.change}).join(", ")}
    function shortCandName          (name) {return String(name || "").trim().replace(/^(?:Oojima|Shinonome|Tatsumi|Shirakawa)\s+/i, "")}

    function roundUpTo2(rawNum) {
        const n = Number(rawNum);
        if (!isFinite(n)) return rawNum;

        const r = Number(n.toFixed(2));
        return Object.is(r, -0) ? "0" : String(r);
    }

    function formatSigned2(rawNum) {
        const s = roundUpTo2(rawNum);
        const n = Number(s);

        return (isFinite(n) && n > 0) ? ("+" + s) : s;
    }

    function decorateBenefitCheckerVars() {
        const bc = document.getElementById("benefitcontent");
        if (!bc) return;

        const inputs = Array.from(document.querySelectorAll("#question_form input[name='game_answers']"));
        const blocks = Array.from(bc.querySelectorAll("p"));

        if (!inputs.length || !blocks.length) return;
        const n = Math.min(inputs.length, blocks.length);

        for (let i = 0; i < n; i++) {
            const p = blocks[i];
            if (p.dataset.tkVarsAdded === "1") continue;

            if (isHiddenOutcomeAnswer(inputs[i].value)) {
                const head              = p.innerHTML.split(/<br\s*\/?>/i)[0];
                p.innerHTML             = head + "<br><em>Hidden outcome</em>";
                p.dataset.tkVarsAdded   = "1";

                continue;
            }

            p.innerHTML = p.innerHTML.replace(/(<br\s*\/?>\s*)?<em>\s*Global:\s*<\/em>\s*Affects\s+(.+?)\s+for\s+(.+?)\s+by\s+(-?\d+(?:\.\d+)?)/gi, function (_m, br, aff, _cand, num) {
                const s = formatSigned2(num);
                return s === "0" ? "" : ((br || "") + "<em>Global:</em> " + shortCandName(aff) + " " + s);
            }).replace(/(<br\s*\/?>\s*)?<em>\s*State:\s*<\/em>\s*Affects\s+(.+?)\s+for\s+(.+?)\s+in\s+(.+?)\s+by\s+(-?\d+(?:\.\d+)?)/gi, function (_m, br, aff, _cand, st, num) {
                const s = formatSigned2(num);
                return s === "0" ? "" : ((br || "") + "<em>Precinct:</em> " + shortCandName(aff) + " " + s + " in " + st.trim());
            }).replace(/(<br\s*\/?>\s*)?<em>\s*Issue:\s*<\/em>\s*Affects\s+(.+?)'s\s+stance\s+on\s+(.+?)\s+by\s+(-?\d+(?:\.\d+)?)\s+with\s+an\s+importance\s+of\s+(-?\d+(?:\.\d+)?)/gi, function (_m, br, tgt, iss, sc, imp) {
                const impS = roundUpTo2(imp);
                return impS === "0" ? "" : ((br || "") + "<em>Issue:</em> " + shortCandName(tgt) + " (" + roundUpTo2(sc) + " with " + impS + " importance) on " + iss.trim());
            });

            const changes = getVarChangesForAnswer(inputs[i].value);
            p.dataset.tkVarsAdded = "1";

            if (!changes.length) continue;

            const line      = document.createElement("span");
            line.className  = "tk-bc-vars";
            line.innerHTML  = "<br><em>Variables:</em> " + formatVarChangeList(changes);

            p.appendChild(line);
        }
    }

    function renderTakafujiVariableChanges() {
        if          (typeof stopVariableObserver === "function")                                                    stopVariableObserver    ();
        if          (typeof clearAnnotations     === "function")                                                    clearAnnotations        ();
        else for    (const el of document.querySelectorAll("#question_form .vs-inline"))                            el.remove               ();
        if          (typeof variableChanges     === "undefined" || !variableChanges || !variableChanges.enabled)    return;

        const inputs = Array.from(document.querySelectorAll("#question_form input[name='game_answers']"));

        for (const input of inputs) {
            if (isHiddenOutcomeAnswer(input.value)) continue;
            const label = document.querySelector('#question_form label[for="' + CSS.escape(input.id) + '"]');
            if (!label) continue;

            const changes = getVarChangesForAnswer(input.value);
            if (!changes.length) continue;

            if (typeof renderChangeAnnotation === "function") label.insertAdjacentHTML("beforeend", renderChangeAnnotation(changes));
            else {
                const span          = document.createElement("span");
                span.className      = "vs-inline";
                span.textContent    = changes.map(function (c) {return (c.var + " " + c.change).replace(/ /g, "\u00A0")}).join(", ");

                label.appendChild(span);
            }
        }

        if (typeof startVariableObserver === "function") startVariableObserver();
    }

    let tkRestoringHiddenHints = false;

    function syncHiddenAnswerHints() {
        if (tkRestoringHiddenHints) return;

        const qForm = document.getElementById("question_form");
        if (!qForm) return;

        const inputs = Array.from(qForm.querySelectorAll("input[name='game_answers']"));
        if (!inputs.length || !inputs.some(function (inp) {return isHiddenOutcomeAnswer(inp.value)})) return;

        if (!qForm.dataset.tkHiddenHintObs) {
            qForm.dataset.tkHiddenHintObs = "1";

            const hintObs = new MutationObserver(function () {syncHiddenAnswerHints()});
            hintObs.observe(qForm, {childList: true, subtree: true, attributes: true, attributeFilter: ["style", "class"]});
        }

        const ct        = typeof campaignTrail_temp !== "undefined" ? campaignTrail_temp : null;
        const paSet     = new Set((ct && Array.isArray(ct.player_answers) ? ct.player_answers : []).map(Number));
        const answered  = inputs.some   (function (inp) {return paSet.has(Number(inp.value))});
        const labels    = inputs.map    (function (inp) {return qForm.querySelector('label[for="' + CSS.escape(inp.id) + '"]')}).filter(Boolean);

        if (!answered) {
            qForm._tkHiddenOrder = inputs.map(function (inp) {return String(inp.value)});

            for (const lbl of labels) {
                const st = (lbl.getAttribute("style") || "").trim();

                if (st) {
                    qForm.dataset.tkHiddenHintStyle = st;
                    break;
                }
            }

            for (const inp of inputs) {
                const st = (inp.getAttribute("style") || "").trim();

                if (st) {
                    qForm.dataset.tkHiddenRadioStyle = st;
                    break;
                }
            }

            return;
        }

        const savedStyle        = qForm.dataset.tkHiddenHintStyle   || "";
        const savedRadioStyle   = qForm.dataset.tkHiddenRadioStyle  || "";
        const savedOrder        = Array.isArray(qForm._tkHiddenOrder) ? qForm._tkHiddenOrder : null;

        tkRestoringHiddenHints = true;

        try {
            if (savedOrder && savedOrder.length === inputs.length) {
                const curOrder = inputs.map     (function (inp)     {return String(inp.value)});
                const mismatch = curOrder.some  (function (v, idx)  {return v !== savedOrder[idx]});

                if (mismatch) {
                    const form          = inputs[0].parentElement;
                    const checkedInput  = inputs.find(function (inp) {return inp.checked});
                    const checkedVal    = checkedInput ? String(checkedInput.value) : null;
                    const groupByVal    = {};
                    const managedNodes  = new Set();

                    for (const inp of inputs) {
                        const lbl   = qForm.querySelector('label[for="' + CSS.escape(inp.id) + '"]');
                        const br    = (lbl && lbl.nextSibling && lbl.nextSibling.nodeType === 1 && lbl.nextSibling.tagName === "BR") ? lbl.nextSibling : null;

                        groupByVal[String(inp.value)] = {inp: inp, lbl: lbl, br: br};
                        managedNodes.add(inp);

                        if (lbl)    managedNodes.add(lbl);
                        if (br)     managedNodes.add(br);
                    }

                    if (form) {
                        const anchor = Array.from(form.childNodes).find(function (n) {return n.nodeType === 1 && !managedNodes.has(n)}) || null;

                        for (const val of savedOrder) {
                            const g = groupByVal[val];
                            if (!g) continue;

                            form.insertBefore(g.inp, anchor);

                            if (g.lbl)  form.insertBefore(g.lbl,    anchor);
                            if (g.br)   form.insertBefore(g.br,     anchor);
                        }

                        if (checkedVal && groupByVal[checkedVal]) groupByVal[checkedVal].inp.checked = true;
                    }
                }
            }

            for (const lbl of labels) {
                const curStyle = (lbl.getAttribute("style") || "").trim();
                if (!curStyle) continue;

                if (savedStyle) {
                    if (curStyle !== savedStyle) lbl.setAttribute("style", savedStyle);
                } else if (lbl.style.backgroundColor && lbl.style.backgroundColor !== "rgba(255, 255, 0, 0.3)") lbl.style.backgroundColor = "rgba(255, 255, 0, 0.3)";
            }

            for (const inp of inputs) {
                const curStyle = (inp.getAttribute("style") || "").trim();
                if (!curStyle) continue;

                if (savedRadioStyle) {
                    if (curStyle !== savedRadioStyle) inp.setAttribute("style", savedRadioStyle);
                } else if (curStyle) inp.removeAttribute("style");
            }
        } finally {tkRestoringHiddenHints = false}
    }

    const bcEl = document.getElementById("benefitcontent");

    if (bcEl) {
        const bcObs = new MutationObserver(function () {decorateBenefitCheckerVars()});
        bcObs.observe(bcEl, {childList: true});
    }

    window.renderVariableChanges            = renderTakafujiVariableChanges;
    window.takafujiSyncHiddenAnswerHints    = syncHiddenAnswerHints;

    syncHiddenAnswerHints();
    if (typeof variableChanges !== "undefined" && variableChanges && variableChanges.enabled) renderTakafujiVariableChanges();
})();