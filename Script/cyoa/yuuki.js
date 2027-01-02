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
    Moheiji             : 0,
    CRC                 : 1,
    Chisato             : 1,
    Isara               : 0,
    Michiru             : 0,
    Mifuyu              : 1,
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
    lastAnsweredQid     : null,
    slot                : 0,
    vp                  : null,
    vpPk                : null,
    vpSwaps             : 0,
    vpPhotosSwapped     : false,
    pendingVpPick       : null,
    vpAppliedMults      : [],
    primaryActive       : false,
    primaryResolved     : false,
    primaryPassed       : false,
    ayamePassed         : false,
    forcedEnding        : null,
    nextAnswerPk        : 50000,
    nextFbPk            : 60000,
    nextSgPk            : 70000,
    nextSiPk            : 80000,
    nextSsPk            : 90000
};

const ISSUE_KEY_TO_PK           = {Clubs: 501, FinAid: 502, Gov: 503, Econ: 504, Optics: 505};
const YUUKI_BASE_MULT           = {1001: 0.155, 1002: 2.26, 1003: 0.77};
const YUUKI_STATE_VARS          = new Set(["Route", "Eighty", "Mouri", "Moheiji", "CRC", "Chisato", "Isara", "Michiru", "Mifuyu", "Budget", "Poise", "Satsuki"]);
const YUUKI_STAT_CAPS           = {Poise: 6, Budget: 4, CRC: 8, Mouri: 6, Moheiji: 6, Chisato: 8, Isara: 6, Michiru: 6, Mifuyu: 6, Satsuki: 6};
const YUUKI_HIDDEN_OUTCOME_QIDS = new Set(["Q22-3", "Q33-1BCD", "Q39AD", "Q39(BC/E-Alt)", "Q39BC-Alt"]);

function pushYuukiAnswerScores(aPk, qid, choiceIdx, effects) {
    const scores = computeYuukiAnswerScores(qid, choiceIdx, effects);

    for (const g of scores.globals) {
        campaignTrail_temp.answer_score_global_json.push({
            model   : "campaign_trail.answer_score_global",
            pk      : takafujiState.nextSgPk++,
            fields  : {
                answer              : aPk,
                candidate           : 1001,
                affected_candidate  : g.cand,
                global_multiplier   : g.mult
            }
        });
    }

    for (const s of scores.states) {
        campaignTrail_temp.answer_score_state_json.push({
            model   : "campaign_trail.answer_score_state",
            pk      : takafujiState.nextSsPk++,
            fields  : {
                answer              : aPk,
                state               : s.state,
                candidate           : 1001,
                affected_candidate  : s.cand,
                state_multiplier    : s.delta
            }
        });
    }

    for (const eff of effects || []) {
        if (eff.op === "add" && ISSUE_KEY_TO_PK[eff.var]) {
            campaignTrail_temp.answer_score_issue_json.push({
                model   : "campaign_trail.answer_score_issue",
                pk      : takafujiState.nextSiPk++,
                fields  : {
                    answer              : aPk,
                    issue               : ISSUE_KEY_TO_PK[eff.var],
                    issue_score         : Math.max(-1,  Math.min(1, +(eff.val * 0.25)   .toFixed(3))),
                    issue_importance    : Math.min(2.0, +(Math.abs(eff.val) * 0.40)     .toFixed(2))
                }
            });
        }
    }
}

function mergeEffects(effects) {
    const out = [];
    const idx = new Map();

    for (const raw of effects || []) {
        if (!raw) continue;

        if (raw.op === "add" && raw.val > -50 && idx.has(raw.var)) {
            const slot  =   out[idx.get(raw.var)];
            slot.val    +=  raw.val;
        } else {
            const copy = {...raw};
            if (copy.op === "add" && copy.val > -50) idx.set(copy.var, out.length);
            out.push(copy);
        }
    }

    return out.filter(e => !(e.op === "add" && e.val === 0));
}

function formatVarChanges(effects) {
    const out = [];

    for (const eff of effects || []) {
        const {var: v, op, val} = eff;

        if (op === "ending") out.push({var: "Ending", change: "= " + val});
        else if (YUUKI_STATE_VARS.has(v)) {
            if      (op === "set") out.push({var: v, change: "= " + val});
            else if (op === "add") out.push({var: v, change: (val >= 0 ? "+" : "") + val});
        }
    }

    return out;
}

function computeYuukiAnswerScores(qid, choiceIdx, effects) {
    const globals           = [];
    const states            = [];
    const F                 = takafujiState.flags || {};
    let simRoute            = takafujiState.Route;
    let simMouri            = takafujiState.Mouri;
    let simBudget           = takafujiState.Budget;
    let simEighty           = takafujiState.Eighty;
    const prevRoute         = simRoute;
    const prevEighty        = simEighty;
    const hadMouriBefore    = simRoute === "A" || simRoute === "B" || (simRoute === "D" && !F["mouriRejected"]);

    function clampStatDelta (v)                     {return v <= -50 ? -4 : Math.max(-5, Math.min(5, v))}
    function pushGlobal     (cand, rawDelta)        {if (!takafujiState.nuked[cand] && rawDelta)    globals .push({cand: cand, mult: +(rawDelta / YUUKI_BASE_MULT[cand])    .toFixed(4)})}
    function pushState      (cand, state, delta)    {if (!takafujiState.nuked[cand] && delta)       states  .push({cand: cand, state: state, delta: +delta                  .toFixed(4)})}

    for (const eff of effects || []) {
        const {var: v, op, val} = eff;

        if      (v === "Route") simRoute = val;
        else if (v === "Mouri") {
            simMouri = Math.min(YUUKI_STAT_CAPS.Mouri, op === "set" ? val : (simMouri || 0) + val);

            if (op === "add") {
                const d = clampStatDelta(val);

                pushState(1001, 113, d * 0.09);
                pushState(1001, 118, d * 0.015);
            }
        } else if (v === "Moheiji" && op === "add") {
            const d = clampStatDelta(val);

            pushState(1001, 112, d * 0.09);
            pushState(1001, 118, d * 0.015);
        } else if (v === "Chisato" && op === "add") {
            const d = clampStatDelta(val);

            pushGlobal  (1001, d * 0.0035);
            pushState   (1001, 119, d * 0.02);
        } else if (v === "Isara" && op === "add") {
            const d = clampStatDelta(val);

            pushState(1001, 115, d * 0.10);
            pushState(1001, 119, d * 0.02);
        } else if (v === "Michiru" && op === "add") {
            const d = clampStatDelta(val);

            pushState(1001, 113, d * 0.045);
            pushState(1001, 101, d * 0.06);
            pushState(1001, 119, d * 0.02);
        } else if (v === "Mifuyu" && op === "add") {
            const d = clampStatDelta(val);
            pushGlobal(1001, d * 0.002);

            pushState(1001, 114, d * 0.09);
            pushState(1001, 104, d * 0.09);
            pushState(1001, 119, d * 0.02);
        } else if (v === "Satsuki" && op === "add") {
            const d = clampStatDelta(val);

            pushState(1001, 111, d * 0.09);
            pushState(1001, 119, d * 0.02);
        } else if (v === "Poise" && op === "add") {
            const d = clampStatDelta(val);
            pushGlobal(1001, d * 0.0025);
        } else if (v === "CRC" && op === "add") {
            const d = clampStatDelta(val);
            pushState(1001, 105, d * 0.03);
        } else if   (v === "Budget") simBudget = op === "set" ? val : (simBudget || 0) + val;
        else if     (v === "Eighty") simEighty = op === "set" ? val : (simEighty || 0) + val;

        else if (v === "Poll" && val > -50 && !takafujiState.nuked[1001]) {
            const R = simRoute;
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
                    const routeGain = R === "A" ? 1.05 : (R === "B" ? 1.00 : (R === "D" ? 0.95 : (R === "C" ? 0.95 : 2.00)));
                    step            = val * 0.0155 * routeGain;
                } else step         = val * 0.038;
            }

            const b             = Math.max(0,   Math.min(4, Number(simBudget)           || 0));
            const budgetMult    = val > 0 ? (1 + (b - 1)    * 0.12)     : (1 - (b - 1)      * 0.06);
            const crcClamped    = Math.max(-8,  Math.min(8, Number(takafujiState.CRC)   || 0));
            const crcMult       = val > 0 ? (1 + crcClamped * 0.015)    : (1 - crcClamped   * 0.015);
            const delta         = step * budgetMult * crcMult;

            globals.push({cand: 1001, mult: +(delta / YUUKI_BASE_MULT[1001]).toFixed(4)});
        } else if (v === "MoheijiPoll" && val > -50 && !takafujiState.nuked[1003]) {
            const delta = val * 0.035;
            globals.push({cand: 1003, mult: +(delta / YUUKI_BASE_MULT[1003]).toFixed(4)});
        } else if (v === "SatsukiPoll" && val > -50 && !takafujiState.nuked[1002]) {
            const delta = val * 0.050;
            globals.push({cand: 1002, mult: +(delta / YUUKI_BASE_MULT[1002]).toFixed(4)});
        }
    }

    let mouriDropped = false;

    if ((simRoute === "A" || simRoute === "B" || (simRoute === "D" && !F["mouriRejected"])) && simMouri <= -4) {
        simRoute        = "C";
        mouriDropped    = true;
    }

    if (qid === "Q08") {
        if      (choiceIdx === 1) states.push({cand: 1001, state: 113, delta:  0.55});
        else if (choiceIdx === 2) states.push({cand: 1001, state: 113, delta:  0.28});
        else if (choiceIdx === 3) states.push({cand: 1001, state: 113, delta: -0.25});
    }

    if      (qid        === "Q14BCD"    && choiceIdx    === 4   && simRoute === "A")                                                states.push({cand: 1001, state: 113, delta:  0.30});
    if      (qid        === "Q19BD"     && choiceIdx    === 2   && (effects || []).some(e => e.var === "Budget" && e.val === 4))    states.push({cand: 1001, state: 113, delta: 0.25});
    if      (hadMouriBefore             && (simRoute    === "C" || mouriDropped))                                                   states.push({cand: 1001, state: 113, delta: -0.60});
    if      (qid        === "Q33-3BCD"  && choiceIdx    === 3)                                                                      states.push({cand: 1001, state: 113, delta: -0.35});
    if      (prevRoute  !== "E"         && simRoute     === "E")                                                                    states.push({cand: 1001, state: 112, delta:  1.25});
    if      (qid        === "Q30-1"     && choiceIdx    === 3)                                                                      states.push({cand: 1001, state: 112, delta: -0.15});
    if      ((qid       === "Q37E"      && choiceIdx    === 3)  || (qid === "Q40E" && choiceIdx === 2))                             states.push({cand: 1001, state: 112, delta: -1.50});
    if      (simEighty  >   prevEighty)                                                                                             states.push({cand: 1001, state: 116, delta: prevEighty === 0 ? -0.65 : -0.30});
    else if (prevEighty > 0 && simEighty === 0)                                                                                     states.push({cand: 1001, state: 116, delta:  0.25});

    const mergedGlobals = new Map();

    for (const g of globals) {
        if (!g.mult || takafujiState.nuked[g.cand]) continue;
        mergedGlobals.set(g.cand, +((mergedGlobals.get(g.cand) || 0) + g.mult).toFixed(4));
    }

    const mergedStates = new Map();

    for (const s of states) {
        if (!s.delta || takafujiState.nuked[s.cand]) continue;

        const k = s.cand + "|" + s.state;
        mergedStates.set(k, {cand: s.cand, state: s.state, delta: +(((mergedStates.get(k) && mergedStates.get(k).delta) || 0) + s.delta).toFixed(4)});
    }

    return {
        globals : Array.from(mergedGlobals.entries()).map(([cand, mult]) => ({cand, mult})) .filter(g => g.mult     !== 0),
        states  : Array.from(mergedStates.values())                                         .filter(s => s.delta    !== 0)
    };
}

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
    const paSet         = new Set((campaignTrail_temp.player_answers || []).map(Number));
    const gBoost        = {1001: 0, 1002: 0, 1003: 0, 1004: 0, 1005: 0};
    const sBoost        = {};

    for (const sg of campaignTrail_temp.answer_score_global_json || []) {
        const f = sg && sg.fields;
        if (f && f.candidate === 1001 && paSet.has(Number(f.answer))) gBoost[f.affected_candidate] = (gBoost[f.affected_candidate] || 0) + (Number(f.global_multiplier) || 0);
    }

    for (const ss of campaignTrail_temp.answer_score_state_json || []) {
        const f = ss && ss.fields;

        if (f && f.candidate === 1001 && paSet.has(Number(f.answer))) {
            const k     = f.state + "|" + f.affected_candidate;
            sBoost[k]   = (sBoost[k] || 0) + (Number(f.state_multiplier) || 0);
        }
    }

    const rmMap     = {1001: Number(campaignTrail_temp.running_mate_id) || 2001, 1002: 2002, 1003: 2003};
    const cands     = [1001, 1002, 1003, 1004, 1005];
    const cIssMap   = {};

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
            const gCum  = gBoost[c] || 0;
            const gMult = c === 1001 && gCum < -0.4 ? 0.6 : (1 + gCum);
            const baseM = mRow ? Math.max(0, mRow.fields.state_multiplier) : 0;
            const mVal  = Math.max(0, baseM * gMult + (sBoost[stPk + "|" + c] || 0));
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

    if (Array.isArray(campaignTrail_temp.answer_score_state_json)) {
        for (const ss of campaignTrail_temp.answer_score_state_json) {
            if (ss.fields && ss.fields.affected_candidate === candPk) ss.fields.state_multiplier = 0;
        }
    }

    if (typeof window !== "undefined" && typeof window.takafujiInvalidatePollCache === "function") window.takafujiInvalidatePollCache();
}

function formatYuukiEndingHtml(code, overall_results) {
    const end = takafujiEndings[code] || takafujiEndings["XY"];
    if (!end) return "";

    let html            = end.html;
    const F             = takafujiState.flags || {};
    const chisatoLeft   = takafujiState.Chisato <= -50      && !F                               ["chisatoReconciled"];
    const sawDReveal    = !!(takafujiState.seenQids         && takafujiState.seenQids           ["Q33-3BCD"]);
    const sawQ13A       = !!(takafujiState.seenQids         && takafujiState.seenQids           ["Q13A"]);
    const q13aBackend   = !!(takafujiState.answeredChoices  && takafujiState.answeredChoices    ["Q13A-2"]);
    const res           = Array.isArray(overall_results)    && overall_results.length ? overall_results : (campaignTrail_temp.final_overall_results || []);
    const sorted        = res.slice().sort((a, b) => (b.popular_votes || 0) - (a.popular_votes || 0));
    const winnerPk      = sorted[0] ? Number(sorted[0].candidate) : 1002;
    const winMoheiji    = winnerPk === 1003;
    const winAyame      = winnerPk === 1004;

    if (winMoheiji || winAyame) {
        const wName = winMoheiji ? "Moheiji"            : "Ayame";
        const wDept = winMoheiji ? "General Affairs"    : "Ayame's camp";
        const wPron = winMoheiji ? "his"                : "her";

        if (code === "A2") {
            html = html.replace("Second place, right behind Satsuki.",                  "Second place, right behind " + wName + ".");
            html = html.replace("at least Treasury can't just steamroll us tomorrow.",  "at least " + wDept + " can't just steamroll us tomorrow.");

            if (winMoheiji) {
                html = html.replace(
                    "Upstairs, Mouri is kicked back in his office chair, tapping a pen against the General Affairs column on his precinct printout. He looks weirdly pleased for a guy whose horse came in second.",
                    "Upstairs, Mouri is kicked back in his office chair, tapping a pen against the Treasury column on his precinct printout. He looks annoyed that Moheiji still slipped through, though not enough to drop his smirk."
                );
            }
        } else if (code === "A3") {
            html = html.replace("Third place means Satsuki takes the office next week,", "Third place means " + wName + " takes the office next week,");
        } else if (code === "B2") {
            html = html.replace("Close enough to sting, still second to Satsuki.", "Close enough to sting, still second to " + wName + ".");

            html = html.replace(
                "It's Ami from Satsuki's camp, already here to hash out a deal before homeroom tomorrow.",
                winMoheiji
                    ? "It's one of Moheiji's aides, grinning like he's known you for years, already here to hash out a deal before homeroom tomorrow."
                    : "It's a Katagiri representative, already here to hash out a deal before homeroom tomorrow."
            );
        } else if (code === "B3") {
            html = html.replace("Satsuki takes the Presidency tomorrow, and third place doesn't buy the CRC a seat at her table.", wName + " takes the Presidency tomorrow, and third place doesn't buy the CRC a seat at " + wPron + " table.");
        } else if (code === "C2") {
            html = html.replace("WE LOST TO SATSUKI BY NINETY EIGHT VOTES.",        "WE LOST TO "   + wName.toUpperCase()   + " BY NINETY EIGHT VOTES.");
            html = html.replace("Two of Satsuki's aides just left the clubroom.",   "Two of "       + wName                 + "'s aides just left the clubroom.");
        } else if (code === "C3") {
            html = html.replace("Tomorrow Satsuki takes the chair,", "Tomorrow " + wName + " takes the chair,");
        } else if (code === "D2") {
            html = html.replace("Close second behind Satsuki.", "Close second behind "  +   wName + ".");
            html = html.replace("Mouri and Ami walk in.",       "Mouri and one of "     +   wName + "'s senior aides walk in.");
            html = html.replace("Ami gives a stiff nod.",                                   wName + "'s aide gives a stiff nod.");
        } else if (code === "D3") {
            html = html.replace("Satsuki takes the office tomorrow, and the CRC is stuck hoping her new council goes easy on you.", wName + " takes the office tomorrow, and the CRC is stuck hoping " + wPron + " new council goes easy on you.");
        } else if (code === "E2") {
            if (winMoheiji) {
                html = html.replace(
                    "In the General Affairs HQ, aides scramble over precinct sheets as Satsuki's victory banner flashes on the wall monitor. Moheiji stands by the board with his mask dead-level, the tally beneath his name sitting in third. \"Well, how about that,\" he says, completely flat. \"I drew up checkdowns, kid, and you went slinging hero balls, right past my own sideline.\"",
                    "General Affairs HQ erupts as Moheiji's crimson banner hits the wall monitor, Satsuki sitting stunned in third. Moheiji taps the second-place line beside your name with a dry chuckle. \"Well, how about that,\" he says. \"I drew up checkdowns, kid, and you went slinging hero balls, almost ran right past my own sideline. Good thing I still own the stadium.\""
                );

                html = html.replace(
                    "Finishing second behind Satsuki still buys enough leverage to keep the CRC safe next term.",
                    "Finishing second behind Moheiji keeps the CRC safe next term, mostly because he doesn't want to pick a fight with his runner-up on day one."
                );
            } else {
                html = html.replace("as Satsuki's victory banner flashes on the wall monitor.",                                     "as "                       + wName + "'s victory banner flashes on the wall monitor.");
                html = html.replace("Finishing second behind Satsuki still buys enough leverage to keep the CRC safe next term.",   "Finishing second behind "  + wName + " still buys enough leverage to keep the CRC safe next term.");
            }
        }
    }

    if (code === "PA" || code === "A3") {
        if (!sawQ13A) {
            if (code === "PA") html = html.replace("4x Folding Tables (Collected from booth by uniformed Security aides)", "4x Folding Tables (Emergency last-minute loan, collected from clubroom)");
            else html = html.replace(
                "They're the same uniformed aides who stood around your booth all week, boxing up the printers so fast they must've been waiting in the hall since eight.",
                "You've barely said two words to them all week, and they box up Security's borrowed printers so fast they must've been waiting in the hall since eight."
            );
        } else if (q13aBackend) {
            if (code === "PA")  html = html.replace("4x Folding Tables (Collected from booth by uniformed Security aides)", "4x Folding Tables (Collected from back-room Security crates)");
            else                html = html.replace("the same uniformed aides who stood around your booth all week,", "the same aides who hauled Security's crates into the back room all week,");
        }
    }

    if (code === "PD" && F["mouriRejected"]) html = html.replace(
        "Missed 10% by a hair. The last precinct posts, and the gap stays right where it is.",
        "Missed 10% by a hair. Running without a department behind you only stretched so far."
    );

    if (!F["mouriRejected"]) {
        if (code === "PC") {
            html = html.replace("Under 10%. Nobody in the room looks surprised after you turned Mouri down.", "Under 10%. A rough landing after your brief partnership with Mouri blew up before Primary Day.");
        } else if (code === "C1") {
            html = html.replace(
                "\"We did that on twelve thousand yen!\" Oboro shouts at nobody in particular, waving a pack of Yaoi Sticks.",
                "\"We broke with Security and STILL won!\" Oboro shouts at nobody in particular, waving a pack of Yaoi Sticks."
            );
        } else if (code === "C2") {
            html = html.replace(
                "[21:43] Non-chan: So we survived.",
                "[21:43] Non-chan: Even after breaking with Security mid-race, we survived."
            );
        } else if (code === "C3") html = html.replace(
            "Still the first Independent to hit the Runoff since 2003.",
            "Even after breaking with Security mid-race, you're still the first Independent to hit the Runoff since 2003."
        );
    }

    if (code === "D1" && !sawDReveal) html = html.replace(
        "You got more mileage out of those files than I expected.<br> Just don't think winning the vote makes us even.",
        "You knew Security was hovering around your campaign and decided not to poke at it.<br> Smart. Most people don't want to know how this school actually runs until they're sitting in that chair."
    );

    if (code === "D2" && !sawDReveal) html = html.replace(
        "\"Keep quiet about Katagiri and Kana, and nobody touches your club's budget.\"",
        "\"You stayed out of Security's business, and nobody touches your club's budget.\""
    );

    if (code === "D3" && !sawDReveal) {
        html = html.replace(
            "Mouri didn't even have to go after you in public. His office just sat on your permits until your whole ground game ran out of steam.",
            "Ever since you caught Michiru outside Takos, you knew Security was hovering over the race. Without digging in or pushing back, your ground game just ran out of gas."
        );

        html = html.replace(
            "Before the TV broadcast finishes, two Security guys drop by to grab the open files. Three minutes later, the desk is cleared out. Mouri never shows up himself; Michiru's phone just buzzes once to tell her the whole thing is wrapped up.",
            "Mouri never shows up himself; Michiru's phone just buzzes once to tell her the monitoring detail is wrapped up."
        );
    } else if (code === "D3" && sawDReveal) {
        if (F["Q33-3BCD-3"]) {
            html = html.replace(
                "Michiru stands by the corner with her hands jammed in her pockets",
                "Michiru stands by the corner, looking steadier than usual"
            );

            html = html.replace(
                "Before the TV broadcast finishes, two Security guys drop by to grab the open files. Three minutes later, the desk is cleared out. Mouri never shows up himself; Michiru's phone just buzzes once to tell her the whole thing is wrapped up.",
                "Mouri never shows up himself; Michiru's phone just buzzes once to tell her the monitoring detail is wrapped up, followed by the hospital room number she's been looking for. She pulls her harmonica out of her pocket and turns it over once."
            );
        } else html = html.replace(
            "Mouri didn't even have to go after you in public. His office just sat on your permits until your whole ground game ran out of steam.",
            "Playing along with Mouri got you dirt on General Affairs, though keeping secrets from your own club wrecked the mood in HQ."
        );
    }

    if (code === "D1" && F["Q33-3BCD-3"]) {
        html = html.replace(
            "You got more mileage out of those files than I expected.<br> Just don't think winning the vote makes us even.",
            "You went behind my back to tell Michiru everything, and you still pulled off the upset.<br> Just don't think winning the vote makes us even."
        );

        html = html.replace("\"Are we actually going to open that?\"", "\"Michiru just sent a photo from Kana's hospital room.\"");
    }
    if (code === "D2" && F["Q33-3BCD-3"]) html = html.replace("\"I'm going to go wash my face,\" she says, and heads straight back out.",   "\"At least Michiru finally got to see Kana,\" she says, and heads straight back out.");

    if (code === "E1" && F["Q37E-3"]) {
        html = html.replace(
            "\"I throw you a lifeline, and next thing I know you're taking MY chair. Good for you, Oojima. Really.\"",
            "\"I gut your clubroom, pull your permits, and lock the doors, and next thing I know you're taking MY chair. Good for you, Oojima. Really.\""
        );

        if (!chisatoLeft) html = html.replace(
            "and Chisato sits near the window with her coat already on. \"Congrats,\" she says, without getting up.",
            "and Chisato grabs your sleeve the second you walk in, laughing a little too loud. \"You actually beat him,\" she says."
        );
    }

    if (code === "E2" && F["Q37E-3"]) {
        if (winMoheiji) html = html.replace(
            "\"I drew up checkdowns, kid, and you went slinging hero balls, almost ran right past my own sideline. Good thing I still own the stadium.\"",
            "\"I lock your clubroom, pull your permits, and you still run Satsuki off the field for second. Good thing I still own the stadium.\""
        );

        else html = html.replace(
            "\"I drew up checkdowns, kid, and you went slinging hero balls, right past my own sideline.\"",
            "\"I lock your clubroom, pull your permits, and you still finish ahead of me?\""
        );
    }

    if (code === "E1" && F["Q37E-2"] && !chisatoLeft) {
        const e1ChisatoLine = F["Q38E-1"]
            ? "and Chisato punches your shoulder the second you walk in. \"Next time you blow up Moheiji's trap on live TV, warn me first.\""
            : "and Chisato finally cracks a small smile from across the table. \"At least you didn't let him buy you.\"";

        html = html.replace("and Chisato sits near the window with her coat already on. \"Congrats,\" she says, without getting up.", e1ChisatoLine);
    }

    if (code === "E3" && F["Q37E-1"]) html = html.replace(
        "The Asougi anchor gives your third-place total about two seconds before cutting straight to Moheiji's numbers.",
        "After your withdrawal on stage, the Asougi anchor barely mentions your name before cutting straight to Moheiji soaking up your spillover."
    );

    if (code === "E3" && (F["Q37E-2"] || F["Q37E-3"])) {
        const moheijiRep = F["Q37E-2"]
            ? "Over at General Affairs HQ, Moheiji isn't smiling anymore. Your live double-cross bruised his pride, though his machine still had enough margin to outlast you."
            : "Over at General Affairs HQ, Moheiji doesn't spare you a second glance. Pulling your permits and locking your clubroom did its job.";

        html = html.replace(
            "Over at General Affairs HQ, Moheiji barely looks up from his crowd as the call comes in. He throws you a lazy wave and a \"Thanks for the help, kid!\" before going right back to his guys.",
            moheijiRep
        );

        html = html.replace("Chisato is sitting at her desk with the draft withdrawal speech she found in your folder.", "Chisato is sitting at her desk staring at the empty chairs around her.");
    }

    if (!F["reijiJoined"]) {
        if      (code === "E1") html = html.replace("Non-chan quit when you made the deal, Reiji and Ariake walked away,",              "Non-chan quit when you made the deal, the rest of the club drifted away,");
        else if (code === "E3") html = html.replace("Non-chan quit weeks ago; Reiji and Ariake folded the Supporters' Association.",    "Non-chan quit weeks ago; the rest of your volunteers drifted away.");
    }

    if (chisatoLeft) {
        const swaps = {
            A1: [["You look over at Chisato and the rest of the club. Chisato leans in, squinting at the first page. \"Wait a second,\" she says. \"Who the hell is Tanaka?\"", "You look over at the rest of the club, and the empty chairs where Chisato and Mifuyu used to sit. Oboro leans in, squinting at the first page. \"Wait a second,\" he says. \"Who the hell is Tanaka?\""]],
            A2: [["Chisato flops onto the radiator and kicks her shoes off. \"Well,\" she sighs,", "Oboro flops onto the radiator and kicks his shoes off. \"Well,\" he sighs,"]],
            A3: [["Chisato sits on a half-taped box, staring at the bare power strip. \"Wait, was that extension cord ours?\" she asks.", "Oboro sits on a half-taped box, staring at the bare power strip. \"Wait, was that extension cord ours?\" he asks."]],
            B1: [
                ["Chisato grabs you in a headlock, laughing so hard she almost chokes, while Mifuyu, Non-chan, and Hazuki pile around the table.", "Oboro, Non-chan, and Hazuki pile around the table, though Chisato and Mifuyu's empty chairs sit right next to the whiteboard."],
                ["Once the door shuts, Chisato snaps a chocolate bar in half and shoves the bigger piece into your hand, squinting back at the hallway. \"Hey... Did he forget to give us the keys?\"", "Once the door shuts, Oboro squints back at the hallway. \"Hey... Did he forget to give us the keys?\""]
            ],
            B2: [["Chisato starts dumping leftover flyers into the recycling bin. \"Somebody grab the Oojima Rolls before Non-chan finishes the whole tray.\"", "Oboro starts dumping leftover flyers into the recycling bin, glancing once at Chisato and Mifuyu's empty desks. \"Somebody grab the Oojima Rolls before Non-chan finishes the whole tray.\""]],
            B3: [
                ["Mifuyu walks over and hits the power button on the TV", "Oboro walks over and hits the power button on the TV"],
                ["Chisato sits at her desk with a stack of unused flyers you never got to hand out.", "You sit next to Chisato and Mifuyu's empty desks with a stack of unused flyers you never got to hand out."],
                ["\"Budget hearing's on Tuesday,\" Mifuyu says, packing the club receipt book into her bag.", "\"Budget hearing's on Tuesday,\" Non-chan says, packing the club receipt book into her bag."]
            ],
            C1: [
                ["Chisato bursts into tears and grabs you by the collar as the rest of the club cheer themselves hoarse.", "The rest of the club cheer themselves hoarse, though Chisato and Mifuyu's empty chairs sit right by the door."],
                ["Chisato hands you the presidential seal and tears open a chocolate bar with her teeth. \"Okay,\" she says around a mouthful. \"Now what?\"", "Oboro hands you the presidential seal and grins. \"Okay,\" he says. \"Now what?\""]
            ],
            C2: [
                ["[21:42] Mifuyu: Ninety-seven, actually.", "[21:42] " + (F["nonchanLeft"] ? "Hazuki" : "Non-chan") + ": Ninety-seven, actually."],
                ["[21:42] Mifuyu: Two of ", "[21:42] " + (F["nonchanLeft"] ? "Hazuki" : "Non-chan") + ": Two of "],
                ["[21:42] Mifuyu: No dissolutions for now,", "[21:42] " + (F["nonchanLeft"] ? "Hazuki" : "Non-chan") + ": No dissolutions for now,"],
                ["[21:43] Chisato: Barely.<br> [21:43] Chisato: My eyes are swollen shut and my throat feels like gravel.<br> ", ""],
                ["[21:44] Mifuyu: No.", "[21:44] " + (F["nonchanLeft"] ? "Hazuki" : "Non-chan") + ": No."],
                ["[21:45] Mifuyu: Also no.", "[21:45] " + (F["nonchanLeft"] ? "Hazuki" : "Non-chan") + ": Also no."],
                ["[21:45] Chisato: Yuuki's paying. He's the one who made us hand out flyers in the rain.", "[21:45] " + (F["nonchanLeft"] ? "Hazuki" : "Non-chan") + ": Yuuki's paying. He's the one who made us hand out flyers in the rain."]
            ],
            D1: [
                ["\"He's gone, Yuuki.\"<br> \"Yeah, I heard the door, Chisato.\"<br> \"Are we actually going to open that?\"", "\"He's gone, Yuuki.\"<br> \"Yeah, I heard the door, Oboro.\"<br> \"Are we actually going to open that?\""],
                ["\"He's gone, Yuuki.\"<br> \"Yeah, I heard the door, Chisato.\"<br> \"Michiru just sent a photo from Kana's hospital room.\"", "\"He's gone, Yuuki.\"<br> \"Yeah, I heard the door, Oboro.\"<br> \"Michiru just sent a photo from Kana's hospital room.\""]
            ],
            D2: [["Once the door clicks shut, Chisato pulls out a chair and sits down hard. \"I'm going to go wash my face,\" she says, and heads straight back out.", "Once the door clicks shut, you look across at Chisato and Mifuyu's empty desks in the corner."], ["Once the door clicks shut, Chisato pulls out a chair and sits down hard. \"At least Michiru finally got to see Kana,\" she says, and heads straight back out.", "Once the door clicks shut, you look across at Chisato and Mifuyu's empty desks. At least Michiru finally got to see Kana."]],
            D3: [["while Chisato folds up leftover banners.", "while Oboro folds up leftover banners."]],
            E1: [["and Chisato sits near the window with her coat already on. \"Congrats,\" she says, without getting up.", "and Chisato's chair sits empty by the window."]],
            E3: [
                ["Chisato is sitting at her desk with the draft withdrawal speech she found in your folder.", "Chisato's empty desk sits near the window."],
                ["Chisato is sitting at her desk staring at the empty chairs around her.", "Chisato's empty desk sits near the window."],
                ["\"Was it worth it?\" she asks, not even looking up. You start to answer, then realize you don't have one.", "Out in the corridor, a janitor's cart rattles past the door."]
            ],
            Z1: [
                ["You shove open the back doors of Main Hall, both of you wheezing from sprinting across campus.", "You shove open the back doors of Main Hall, wheezing from sprinting across campus after getting Chisato to safety."],
                ["He doesn't even ask where you were or why Chisato is still gasping for air.", "He doesn't even ask where you were or why you're still gasping for air."],
                ["Chisato drops into an empty chair and puts her head in her hands. Up on stage, a stagehand unplugs the last mic and asks if you two want the lights left on.", "You drop into an empty chair. Up on stage, a stagehand unplugs the last mic and asks if you want the lights left on."]
            ],
            Z2: [["\"I'm sorry...\" Chisato whispers, voice cracking. \"You went through all that for me... and we lost everything...\"", "\"I'm sorry...\" Chisato whispers, voice cracking. Even after walking away from the campaign, she can't look away from the cast on your arm. \"You still came for me... and you lost everything...\""]],
            Z3: [
                ["Chisato: \"Show me where Clause 38-C is in the handbook.\"<br> General Affairs Marshal: \"I'm just following the lobby check-in sheet, miss. Please wait while I confirm Candidate Oojima's badge number.\"<br> Chisato: \"His name is literally on the Runoff poster behind your head!\"", "You: \"Show me where Clause 38-C is in the handbook.\"<br> General Affairs Marshal: \"I'm just following the lobby check-in sheet, sir. Please wait while I confirm Candidate Oojima's badge number.\"<br> You: \"My name is literally on the Runoff poster behind your head!\""],
                ["Chisato drops her weight into an empty chair in the front row.", "You drop your weight into an empty chair in the front row."]
            ]
        };

        for (const [from, to] of (swaps[code] || [])) html = html.replace(from, to);
    }

    if (F["nonchanLeft"]) {
        if (code === "B1") {
            html = html.replace("while Mifuyu, Non-chan, and Hazuki pile around the table.", "while Mifuyu and Hazuki pile around the table. Non-chan's seat stays empty.");
            html = html.replace("Oboro, Non-chan, and Hazuki pile around the table,", "Oboro and Hazuki pile around the table,");
        } else if (code === "B2") {
            html = html.replace("before Non-chan finishes the whole tray.", "before the Monkeys finish the whole tray.");
        } else if (code === "B3") {
            html = html.replace("\"Budget hearing's on Tuesday,\" Non-chan says, packing the club receipt book into her bag.", "\"Budget hearing's on Tuesday,\" Oboro says, packing the club receipt book into his bag.");
        } else if (code === "C1") {
            html = html.replace(
                "as the rest of the club cheer themselves hoarse.",
                "as the rest of the club cheer themselves hoarse. Non-chan never came back after your talk with Moheiji."
            );

            html = html.replace(
                "though Chisato and Mifuyu's empty chairs sit right by the door.",
                "though Chisato and Mifuyu's empty chairs sit right by the door, and Non-chan never came back after your talk with Moheiji."
            );
        } else if (code === "C2") {
            html = html.replace("[21:43] Non-chan:", "[21:43] Oboro:");
            html = html.replace("[21:45] Non-chan:", "[21:45] Oboro:");
        } else if (code === "C3") {
            html = html.replace(
                "In the corner, Non-chan is already wiping off the left side of the board to write next week's menu.",
                "In the corner, Oboro is already wiping off the left side of the board to write next week's menu."
            );
        }
    }

    if (takafujiState.Isara <= -50 && code === "C1") html = html.replace(
        "Out on the balcony, club members and FinAid students are yelling up from the courtyard, Isara grinning near the front.",
        "Out on the balcony, club members and FinAid students are yelling up from the courtyard."
    );

    if (takafujiState.Michiru <= -50 && code === "D3") {
        html = html.replace(
            "In the CRC room, Michiru stands by the corner with her hands jammed in her pockets while Chisato folds up leftover banners.",
            "In the CRC room, Chisato folds up leftover banners in dead silence."
        );

        html = html.replace(
            "In the CRC room, Michiru stands by the corner with her hands jammed in her pockets while Oboro folds up leftover banners.",
            "In the CRC room, Oboro folds up leftover banners in dead silence."
        );

        html = html.replace("Mouri never shows up himself; Michiru's phone just buzzes once to tell her the whole thing is wrapped up.",        "Mouri never shows up himself.");
        html = html.replace("Mouri never shows up himself; Michiru's phone just buzzes once to tell her the monitoring detail is wrapped up.",  "Mouri never shows up himself.");
        html = html.replace("Walking to the station, Michiru stays three paces behind you the whole way.",                                      "You walk back to the station alone.");
    }

    if (takafujiState.Satsuki >= 4) {
        if (code === "A3") {
            html = html.replace(
                "and the CRC has zero leverage left.",
                "so you figured the CRC was done for. A week later, a short Treasury memo signed by Shinonome Satsuki clears the club on a probation waiver anyway."
            );
        } else if (code === "B3") {
            html = html.replace(
                "\"We should probably start counting.\"",
                "\"We should probably start counting.\" A week later, a crisp Treasury memo from Shinonome Satsuki clears the club through next year's audits anyway."
            );
        } else if (code === "D3") {
            html = html.replace(
                "and the CRC is stuck hoping " + (winMoheiji ? "his" : "her") + " new council goes easy on you.",
                "and you figured your leverage was gone. A week later, an unexpected audit exemption stamped with Shinonome Satsuki's seal lands in the CRC mailbox anyway."
            );
        } else if (["C3", "E3", "Z1", "Z2", "Z3"].includes(code)) {
            html += "<p>A week later, an unexpected notice from Treasury lands in the CRC mailbox with Shinonome Satsuki's seal on the bottom: citing club standing, the CRC's charter and budget are cleared through next year's audits.</p>";
        } else if (["A2", "B2", "C2", "D2", "E2"].includes(code)) html += "<p>A follow-up memo from Shinonome Satsuki's desk confirms Treasury won't stall the paperwork either, clearing the CRC for next year's audits.</p>";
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
        if (txt.includes("Mifuyu")  && takafujiState.Mifuyu  <= -50)                            return false;
        if (txt.includes("Isara")   && takafujiState.Isara   <= -50)                            return false;
        if (txt.includes("Michiru") && takafujiState.Michiru <= -50)                            return false;

        return true;
    }

    if (c === "Q37E-1") return !!takafujiState.flags["Q37E-1"];
    if (c === "Q37E-2") return !!takafujiState.flags["Q37E-2"];
    if (c === "Q37E-3") return !!takafujiState.flags["Q37E-3"];

    return true;
}

function evalYuukiStatClause(clause) {
    const mRange = clause.match(/^([A-Za-z]+)\s+(-?\d+)\.\.(-?\d+)$/);

    if (mRange) {
        const v = Number(takafujiState[mRange[1]]) || 0;
        return v >= parseInt(mRange[2], 10) && v <= parseInt(mRange[3], 10);
    }

    const mCmp = clause.match(/^([A-Za-z]+)\s*(>=|<=|>|<|==)\s*(-?\d+)$/);
    if (!mCmp) return null;

    const v     = Number(takafujiState[mCmp[1]]) || 0;
    const op    = mCmp[2];
    const rhs   = parseInt(mCmp[3], 10);

    if (op === ">=")    return v >=  rhs;
    if (op === "<=")    return v <=  rhs;
    if (op === ">")     return v >   rhs;
    if (op === "<")     return v <   rhs;
    if (op === "==")    return v === rhs;

    return null;
}

function evalYuukiStatExpr(expr) {
    const orParts   = expr.split(/\s+or\s+/i);
    let sawAny      = false;

    for (const orPart of orParts) {
        const andParts  = orPart.split(/\s+and\s+/i);
        let andOk       = true;

        for (const raw of andParts) {
            const res = evalYuukiStatClause(raw.trim());
            if (res === null) return null;

            sawAny = true;
            if (!res) andOk = false;
        }

        if (andOk) return true;
    }

    return sawAny ? false : null;
}

function resolveOutcome(choice, qid) {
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

        if (c === "(Route = B)"     && takafujiState.Route === "B")     return o;
        if (c === "(Route = C)"     && takafujiState.Route === "C")     return o;
        if (c === "(Route = D)"     && takafujiState.Route === "D")     return o;
        if (c === "(Q30-1)"         && takafujiState.flags["Q30-1"])    return o;
        if (c === "Q14BCD-3"        && takafujiState.flags["Q14BCD-3"]) return o;
        if (c === "Q14A-3"          && takafujiState.flags["Q14A-3"])   return o;
        if (c === "Q38E-1"          && takafujiState.flags["Q38E-1"])   return o;
        if (c === "Q38E-2"          && takafujiState.flags["Q38E-2"])   return o;

        const mGate = c.match(/^\[(.+),\s*else\s*(\d+)%\]$/);

        if (mGate) {
            const expr      = mGate[1];
            const basePct   = parseInt(mGate[2], 10);
            let bestGap     = Infinity;
            const termRe    = /([A-Za-z]+)\s*>=\s*(-?\d+)/g;
            let tm;

            while ((tm = termRe.exec(expr)) !== null) {
                let statVal     = Number(takafujiState[tm[1]]) || 0;

                if (tm[1] === "Chisato") {
                    if (statVal <= -50 && takafujiState.flags && takafujiState.flags["chisatoReconciled"]) statVal = 4;
                    const mifuyu = Number(takafujiState.Mifuyu) || 0;

                    if      (mifuyu >=  4) statVal += 1;
                    else if (mifuyu <= -2) statVal -= 1;
                }

                if (qid === "Q39AD" && (tm[1] === "Poise" || tm[1] === "CRC") && (Number(takafujiState.Michiru) || 0) >= 4) statVal += 1;

                if (qid === "Q39(BC/E-Alt)" && (tm[1] === "Poise" || tm[1] === "Chisato")) {
                    const moh = Number(takafujiState.Moheiji) || 0;

                    if      (moh >=   2) statVal += 2;
                    else if (moh <= -50) statVal -= 2;
                    else if (moh <=  -2) statVal -= 1;
                }

                const reqVal    = parseInt(tm[2], 10);
                const gap       = Math.max(0, reqVal - statVal);

                if (gap < bestGap) bestGap = gap;
            }

            let prob;

            if (qid === "Q22-3")    prob = bestGap <= 0 ? 100 : (bestGap === 1      ? basePct : Math.max(10, basePct - 35));
            else                    prob = bestGap <= 0 ? 100 : (isFinite(bestGap)  ? Math.max(35, 100 - bestGap * 10) : basePct);

            if (Math.random() * 100 < prob) return o;
            continue;
        }

        const mBracket = c.match(/^\[(.+)\]$/);

        if (mBracket && c !== "[Fail]") {
            const evalRes = evalYuukiStatExpr(mBracket[1].trim());

            if (evalRes === true)   return o;
            if (evalRes === false)  continue;
        }

        const mPct = c.match(/^(\d+)%$/);

        if (mPct && Math.random() * 100 < parseInt(mPct[1], 10))    return o;
        if (c === "Else" || c === "[Fail]")                         return o;
    }

    return outs[outs.length - 1];
}

function applyEffects(effects) {
    const effList           = effects || [];
    const hasChisatoEff     = effList.some(e => e.var === "Chisato");
    const chisatoWasActive  = (Number(takafujiState.Chisato) || 0) > -50;
    let mifuyuDelta         = 0;
    let chisatoDelta        = 0;

    for (const eff of effList) {
        const {var: v, op, val} = eff;

        if (op === "ending") {
            if (["Z1", "Z2", "Z3", "Z4"].includes(val)) {
                takafujiState.forcedEnding = val;
                transferYuukiEliminated([1001]);
            }

            continue;
        }

        if (v === "Route") takafujiState.Route = val;

        else if (["Eighty", "Mouri", "Moheiji", "CRC", "Chisato", "Isara", "Michiru", "Mifuyu", "Budget", "Poise", "Satsuki"].includes(v)) {
            let effVal = val;

            if (v === "Chisato" && op === "add" && effVal <= -2 && effVal > -50 && chisatoWasActive && (Number(takafujiState.Mifuyu) || 0) >= 3)    effVal          += 1;
            if (v === "Mifuyu"  && op === "add")                                                                                                    mifuyuDelta     += effVal;
            if (v === "Chisato" && op === "add" && effVal > -50)                                                                                    chisatoDelta    += effVal;

            let nextVal = op === "set" ? effVal : (takafujiState[v] || 0) + effVal;
            if (Object.prototype.hasOwnProperty.call(YUUKI_STAT_CAPS, v)) nextVal = Math.min(YUUKI_STAT_CAPS[v], nextVal);
            takafujiState[v] = nextVal;
        }

        else if (v === "Poll"           && val <= -50) transferYuukiEliminated([1001]);
        else if (v === "MoheijiPoll"    && val <= -50) zeroCandidate(1003);
        else if (v === "SatsukiPoll"    && val <= -50) zeroCandidate(1002);
    }

    if (chisatoWasActive && (Number(takafujiState.Chisato) || 0) <= -50) takafujiState.Mifuyu = -100;
    else {
        if      (chisatoDelta >=  2) takafujiState.Mifuyu = Math.min(YUUKI_STAT_CAPS.Mifuyu, (takafujiState.Mifuyu || 0) + 1);
        else if (chisatoDelta <= -2) takafujiState.Mifuyu = (takafujiState.Mifuyu || 0) - 1;

        if (!hasChisatoEff && chisatoWasActive && mifuyuDelta <= -2) takafujiState.Chisato = (takafujiState.Chisato || 0) - 1;
    }

    let mouriDropped = false;

    if (takafujiState.Mouri <= -4) {
        if (takafujiState.Route === "A" || takafujiState.Route === "B" || (takafujiState.Route === "D" && !(takafujiState.flags && takafujiState.flags["mouriRejected"]))) {
            takafujiState.Route     = "C";
            takafujiState.Budget    = Math.min(takafujiState.Budget, 1);
            mouriDropped            = true;

            if (typeof window !== "undefined" && typeof window.takafujiUnlockAchievement === "function") window.takafujiUnlockAchievement("Off the Leash");
        }

        takafujiState.Mouri = -100;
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

    function unlockYuukiVisits() {if (campaignTrail_temp.election_json && campaignTrail_temp.election_json[0] && campaignTrail_temp.election_json[0].fields) campaignTrail_temp.election_json[0].fields.has_visits = 1}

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

    function disqualifyAyameInRunoff() {
        if (takafujiState.ayamePassed && !takafujiState.nuked[1004])    transferYuukiEliminated([1004]);
        else                                                            zeroCandidate(1004);
    }

    function rollRouteCAyameDisqualification() {
        if (!takafujiState.ayamePassed || F["ayameCRolled"]) return false;
        F["ayameCRolled"] = true;

        if (Math.random() < 0.25) {
            F["ayameDisqualifiedC"] = true;
            disqualifyAyameInRunoff();
            return true;
        }

        return false;
    }

    if (curQid === "Q18A") {
        if (R !== "C")  disqualifyAyameInRunoff         ();
        else            rollRouteCAyameDisqualification ();

        return R !== "C" ? "Q19A" : "Q19C";
    }

    if (curQid === "Q18BD") {
        if (R === "C") {
            rollRouteCAyameDisqualification();
            return "Q19C";
        }

        return "Q19BD";
    }

    if (curQid === "Q18C") {
        rollRouteCAyameDisqualification();
        return "Q19C";
    }

    if (curQid === "Q19A" || curQid === "Q19BD") {
        if (R !== "C")  disqualifyAyameInRunoff         ();
        else            rollRouteCAyameDisqualification ();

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
    if (curQid === "Q29")   return "Q30V";
    if (curQid === "Q30V")  return "Q30P";

    if (curQid === "Q30P") {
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
        if (choiceIdx === 3 && R === "D" && takafujiState.Michiru > -50)    return "Q33-3BCD";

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
            "Two Security officers enter the CRC room carrying heavy equipment crates. They inform you that per Mouri's directive,",
            "Two Security officers knock outside the CRC door, leaving the heavy equipment crates in the hallway just like you asked. They inform you that per Mouri's directive,"
        );
    }

    if (qid === "Q18BD" && takafujiState.Route === "D" && F["mouriRejected"]) promptText = promptText.replace(
        "Mouri texts Chisato asking for a late-night strategy check-in.",
        "Mouri texts Chisato out of the blue asking for a late-night word."
    );

    if (qid === "Q19A" && !takafujiState.ayamePassed) promptText = promptText.replace(
        'Asougi: Ayame disqualified on "procedural violations." They clearly suspect something is off about the disqualification,',
        "Asougi: Security disciplines Katagiri officers tied to Ayame. They clearly suspect something is off about the quiet crackdown,"
    );

    if (qid === "Q19C"  && F["ayameDisqualifiedC"])                                                                 promptText = "Overnight, word spreads that Security disqualified Ayame over procedural violations, leaving a clean three-way race. " + promptText;
    if (qid === "Q20"   && F["ayameDisqualifiedC"] && !(takafujiState.seenQids && takafujiState.seenQids["Q19C"]))  promptText = "Overnight, word spreads that Security disqualified Ayame over procedural violations, leaving a clean three-way race. " + promptText;

    if (qid === "Q21" && (Number(takafujiState.Isara) || 0) < 0) promptText = promptText.replace(
        "Before you can even say sorry, however, she hands you two a small paper bag of surprisingly good homemade cookies she made at home using pancake mix and cheap margarine from the 100-yen store as thanks for letting her leave early.",
        "Before you can even say sorry, however, she keeps two paces back and hugs her bag tighter, either to warm herself up on a cold night, or to shield herself from you."
    );

    if (qid === "Q23" && takafujiState.Route === "D") promptText = "Earlier that afternoon, you catch Michiru sitting alone by the dorm wall playing the same short melody on her worn harmonica. She flinches when a passing senior shouts, then goes right back to her usual blank stare. Back in HQ, " + promptText.charAt(0).toLowerCase() + promptText.slice(1);

    if (qid === "Q26" && takafujiState.Budget >= 3) promptText = promptText.replace(
        "Your team wheels out Non-chan's soapbox (now upgraded with a wider wooden deck, salvaged floodlights, and dual battery packs) to the park near the Metro Station to catch spillover traffic from Satsuki and Moheiji's rallies.",
        "Your team wheels out Non-chan's soapbox (now upgraded with a proper rented stage deck, salvaged floodlights, and dual battery packs) to the park near the Metro Station to go toe-to-toe with Satsuki and Moheiji's rallies."
    );

    if (qid === "Q30V" && takafujiState.vp && takafujiState.vp !== "Chisato") {
        if (takafujiState.vp === "Non-chan") {
            promptText = "Hidaka now has the mic, turning first to your running mate, Non-chan. \"Edagawa-san, a month ago the CRC was a snack club fighting to keep its room. What qualifies you and this ticket to help run a 6,000-student Council budget?\"";
        } else if (takafujiState.vp === "Oboro") {
            promptText = "Hidaka now has the mic, turning first to your running mate, Oboro. \"Yumeshima-san, you're a first-year from a snack club that barely existed on paper a month ago. Are students really supposed to trust this ticket with a 6,000-student Council budget?\"";
        } else if (takafujiState.vp === "Mifuyu") {
            promptText = "Hidaka now has the mic, turning first to your running mate, Mifuyu. \"Kiba-san, a month ago the CRC was a snack club fighting to keep its room. What qualifies you and this ticket to help run a 6,000-student Council budget?\"";
        }
    }

    if (qid === "Q30-1" && (Number(takafujiState.Moheiji) || 0) <= -1) promptText = promptText.replace(
        "\"Sometimes it just doesn't work out, huh? I've been there before, fella. Say, care for a little chat inside?\"",
        "\"Didn't think I'd be bailing out my favorite critic, you know? Care for a little chat inside, or do you want to keep digging?\""
    );

    if (qid === "Q32" && takafujiState.Route === "E") promptText = promptText.replace(
        "Oboro had the period before lunch off, so you asked him to camp the Metro Station exit and catch the biggest traffic flow. Unfortunately, Satsuki's camp also had the same idea and sent a FinAid worker to claim the spot before Oboro could.",
        "With most of your volunteers gone after your deal with Moheiji, you head out during your free period to camp the Metro Station exit and catch the biggest traffic flow yourself. Unfortunately, Satsuki's camp also had the same idea and sent a FinAid worker to claim the spot before you could."
    );

    if (qid === "Q35" && takafujiState.Route === "E") promptText = promptText.replace("What about you?", "With your team gone, you're on your own to make sure your performance gets fair play. What do you do?");

    if (qid === "Q36ABCD") {
        const yShare    = getCandidatePopularShare(1001);
        const topOther  = Math.max(getCandidatePopularShare(1002), getCandidatePopularShare(1003));

        if      (yShare >= topOther + 3) promptText = promptText.replace("putting you within shouting distance of the lead.", "putting you in a surprising lead heading into the final stretch.");
        else if (yShare <  topOther - 8) promptText = promptText.replace("putting you within shouting distance of the lead.", "showing you still face an uphill climb heading into the final stretch.");
    }

    if (qid === "Q37ABCD" && takafujiState.seenQids && takafujiState.seenQids["Q36BCD-Alt"]) promptText = promptText.replace("Inside the CRC room,", "Inside the smoke-scented, patched-up CRC room,");

    if (qid === "Q38ABCD" && takafujiState.Route === "D" && takafujiState.Eighty > 0 && !F["Q36BCD-Alt-4"] && !F["Q37BCD-Alt-4"]) {
        promptText = "Earlier that afternoon, Security brings the Takos shopkeeper in for questioning over the firework incident, putting the vendor threat to rest. " + promptText;
    }

    if (qid === "Q38E" && takafujiState.Chisato <= -50) {
        promptText = promptText.replace(
            "That is, except for Chisato's, as you find her sitting there, her head on the table.",
            "That is, except for Chisato's. Even after quitting as your campaign manager, she still stopped by the empty clubroom, sitting there with her head on the table."
        );
    }

    if (qid === "Q38E-Alt" && takafujiState.Chisato <= -50) {
        promptText = promptText.replace(
            "as you find Chisato sitting in the corner, folding herself as small as she can just so that the world hurts her less.",
            "as you find Chisato coming back to salvage whatever's left, sitting in the corner, folding herself as small as she can just so that the world hurts her less."
        );
    }

    if (qid === "Q33-1BCD" && (Number(takafujiState.Chisato) || 0) < 0) promptText = promptText.replace(
        "\"FIVE MINUTES!\" she says, rushing to change her clothes. As you two have a fun day out in Ginji-cho,",
        "She's still stiff from the other night, walking a half-step ahead without saying much. As you two head through Ginji-cho,"
    );

    if (qid === "Q39AD" && (Number(takafujiState.Michiru) || 0) >= 4) promptText = promptText.replace(
        "on the other end of the line.",
        "on the other end of the line. Right as you pick up, your phone buzzes with a one-line text from Michiru off Security's radio: \"Oosawa's car is parked by the River Lock Gate. Don't let her stall you.\""
    );

    if (qid === "Q39AD" && takafujiState.Chisato <= -50) {
        promptText = promptText.replace(
            "Chisato is surprisingly late for your Final Presidential Address, that is until you hear the worst possible news:",
            "Right before your Final Presidential Address, your phone rings with the worst possible news:"
        );

        promptText = promptText.replace(
            "Oosawa called to let you know that she has been kidnapped.",
            "Oosawa called to let you know that Chisato has been kidnapped."
        );
    }

    if (qid === "Q39BC-Alt" && takafujiState.Chisato <= -50) promptText = promptText.replace(
        "Chisato is surprisingly late for your Final Presidential Address, that is until you hear the worst possible news:",
        "Right before your Final Presidential Address, your phone rings with the worst possible news:"
    );

    if (qid === "Q39E" && F["Q37E-2"]) promptText = promptText.replace(
        "General Affairs officers happily escort you in, waiting for your endorsement of Tatsumi Moheiji",
        "Still thinking you're playing along with the deal, General Affairs officers happily escort you in, waiting for your endorsement of Tatsumi Moheiji"
    );

    if (qid === "Q40ABCD" && takafujiState.seenQids && takafujiState.seenQids["Q39(BC/E-Alt)"]) promptText = promptText.replace(
        "Thanks to the Election Committee delaying your slot for ten agonizing minutes, you made it back in time with seconds to spare, drawing shocked gasps from the Main Hall audience. You're still catching your breath and your clothes have seen better days,",
        "After getting past General Affairs' lobby stall with seconds left, you make it onto the stage right before the moderator calls forfeiture. You're still catching your breath as the whole hall turns to look,"
    );

    if (qid === "Q40E" && F["Q37E-3"]) promptText = promptText.replace(
        "Moheiji's script is in your hands: Do you read it?",
        "Moheiji watches from the wings as his mask tilts after his marshals failed to keep you off the stage. You step up to the mic with nothing but your own voice."
    );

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
    const isHidden                  = YUUKI_HIDDEN_OUTCOME_QIDS.has(qid);

    for (const ch of validChoices) {
        const aPk           = takafujiState.nextAnswerPk++;
        const rawOut        = resolveOutcome(ch, qid);
        const previewOut    = {cond: rawOut.cond, feedback: rawOut.feedback || "", effects: (rawOut.effects || []).map(e => ({...e}))};
        let chText          = ch.text;

        if (qid === "Q18A" && !takafujiState.ayamePassed && ch.index === 1) previewOut.feedback = previewOut.feedback.replace("Ayame's name is off the board", "Security disciplines the rogue Katagiri officers");
        if (qid === "Q19A" && !takafujiState.ayamePassed && ch.index === 3) chText              = "Express sympathy for the students caught in the power struggle";

        if (qid === "Q18BD" && takafujiState.Route === "D" && F["mouriRejected"]) {
            if (ch.index === 1) chText = "Let her go. We can't just ignore what Mouri knows";
            if (ch.index === 2) chText = chText.replace("text Mouri that strategy can wait until morning", "text Mouri that whatever he wants can wait until morning");
        }

        if (qid === "Q19BD") {
            const q19DropMouri = ch.index === 2 && previewOut.cond === "[Mouri < 1]" && !F["mouriRejected"] && ((Number(takafujiState.Mouri) || 0) - 2 <= -4);

            if (!takafujiState  .ayamePassed && ch.index === 1)                     previewOut.feedback = previewOut.feedback.replace("Within hours, Security moves to sideline Ayame.", "Within hours, Security disciplines the Katagiri officers.");
            if (takafujiState   .ayamePassed && ch.index === 2 && !q19DropMouri)    previewOut.feedback = (previewOut.feedback || "").trim() + " Overnight, Security disqualifies Ayame on procedural grounds anyway, leaving a clean three-way Runoff.";
            if (q19DropMouri)                                                       previewOut.feedback = previewOut.feedback.replace("leaves your team on a tighter leash.", "calls it off on the spot.");

            if (takafujiState.Route === "D" && F["mouriRejected"]) {
                if (ch.index === 2) {
                    chText              = chText                .replace("demand full control",                     "demand access to Security's resources without strings");
                    previewOut.feedback = previewOut.feedback   .replace("signed over full control and unlocked",   "unlocked");
                    previewOut.feedback = previewOut.feedback   .replace("leaves your team on a tighter leash.",    "shows you the door.");
                }

                if (ch.index === 3) {
                    chText              = "Make it clear that we want nothing to do with him";
                    previewOut.effects  = previewOut.effects.filter(e => e.var !== "Budget");
                    previewOut.feedback = previewOut.feedback.replace("Losing Security's backing leaves your team", "Turning him away again keeps your team");

                    if ((Number(takafujiState.Budget) || 0) >= 2) previewOut.feedback = previewOut.feedback.replace("grinding out the Runoff on chump change.", "grinding out the Runoff on your own.");
                }
            }
        }

        if (qid === "Q30V" && takafujiState.vp && takafujiState.vp !== "Chisato") {
            if (takafujiState.vp === "Non-chan") {
                if (ch.index === 1) {
                    chText              = "I ran the CRC before Yuuki ever touched a ballot! We fix campus problems from the ground up instead of hiding behind committees";
                    previewOut.feedback = "Non-chan leans on the mic with an easy grin, rattling off club turnaround numbers and practical fixes before Hidaka can cut in. Even the third-year rows sit up and listen.";
                    previewOut.effects  = [{var: "CRC", op: "add", val: 2}, {var: "Clubs", op: "add", val: -2}, {var: "Gov", op: "add", val: -2}, {var: "Poll", op: "add", val: 2}];
                } else if (ch.index === 2) {
                    chText              = "Strip away the slogans and a budget is just engineering: open every line item, cut departmental bloat, and let students check the math";
                    previewOut.feedback = "Non-chan breaks down the Council's line items like an engineer debugging a circuit. Asahara scribbles in lightning speed from the front row.";
                    previewOut.effects  = [{var: "Poise", op: "add", val: 2}, {var: "Econ", op: "add", val: 1}, {var: "Optics", op: "add", val: 1}, {var: "Poll", op: "add", val: 2}];
                } else if (ch.index === 3) {
                    chText              = "Remind me which \"qualified\" department needed an emergency caretaker after last term's Oosawa Scandal?";
                    previewOut.feedback = "Non-chan delivers the line with a sweet smile. Mouri's jaw tightens as the back rows whistle.";
                    previewOut.effects  = [{var: "Gov", op: "add", val: -3}, {var: "Poise", op: "add", val: 1}, {var: "Poll", op: "add", val: 2}, {var: "Mouri", op: "add", val: -1}, {var: "Satsuki", op: "add", val: -1}, {var: "Optics", op: "add", val: -1}];
                }
            } else if (takafujiState.vp === "Oboro") {
                if (ch.index === 1) {
                    chText              = "Maybe I'm just a first-year, but I'm out in the hallways listening to regular students every day. That's more than the Big Three can say!";
                    previewOut.feedback = "Oboro beams into the mic. The first-year section cheers while upperclassmen trade amused looks.";
                    previewOut.effects  = [{var: "CRC", op: "add", val: 2}, {var: "Clubs", op: "add", val: -2}, {var: "Optics", op: "add", val: -2}, {var: "Poll", op: "add", val: 2}];
                } else if (ch.index === 2) {
                    chText              = "We've got our whole oversight plan and budget timetable right here! Every single yen accounted for, and most importantly, no secret deals";
                    previewOut.feedback = "Oboro clutches his cue card with both hands and gets through every bullet point without a single joke. It's a little stiff, though nobody can say he wasn't prepared.";
                    previewOut.effects  = [{var: "Poise", op: "add", val: 1}, {var: "Econ", op: "add", val: 1}, {var: "Optics", op: "add", val: 1}, {var: "Poll", op: "add", val: 1}];
                } else if (ch.index === 3) {
                    chText              = "Hey, at least our club never got put on probation over a scandal like the \"qualified\" departments did!";
                    previewOut.feedback = "Oboro says it so cheerfully that half the auditorium bursts out laughing while Satsuki's pen freezes.";
                    previewOut.effects  = [{var: "Gov", op: "add", val: -3}, {var: "Poise", op: "add", val: 1}, {var: "Poll", op: "add", val: 2}, {var: "Mouri", op: "add", val: -1}, {var: "Satsuki", op: "add", val: -1}, {var: "Optics", op: "add", val: -1}];
                }
            } else if (takafujiState.vp === "Mifuyu") {
                if (ch.index === 1) {
                    chText              = "Every yen of our campaign is logged to the decimal in this binder. I'd be happy to trade notes with Miss Satsuki if she wishes to";
                    previewOut.feedback = "Mifuyu holds up her color-coded binder and walks through every receipt without flinching. Even Satsuki's aides blink in reluctant respect.";
                    previewOut.effects  = [{var: "CRC", op: "add", val: 2}, {var: "Mifuyu", op: "add", val: 2}, {var: "Econ", op: "add", val: 1}, {var: "Optics", op: "add", val: 2}, {var: "Poll", op: "add", val: 2}];
                } else if (ch.index === 2) {
                    chText              = "We're proposing transparent line-item budgets and an independent oversight panel so no department can bury its mistakes";
                    previewOut.feedback = "Mifuyu delivers a calm, measured policy answer that sounds right at home on the Main Hall stage. Asahara nods once from the press row.";
                    previewOut.effects  = [{var: "Poise", op: "add", val: 2}, {var: "Econ", op: "add", val: 1}, {var: "Optics", op: "add", val: 1}, {var: "Poll", op: "add", val: 2}];
                } else if (ch.index === 3) {
                    chText              = "Experience only counts if you don't abuse it. After the Oosawa Scandal, students deserve a ticket with clean hands";
                    previewOut.feedback = "Mifuyu keeps her voice quiet and level, which makes the jab land twice as hard.";
                    previewOut.effects  = [{var: "Gov", op: "add", val: -3}, {var: "Poise", op: "add", val: 1}, {var: "Poll", op: "add", val: 2}, {var: "Mouri", op: "add", val: -1}, {var: "Satsuki", op: "add", val: -1}];
                }
            }
        }

        if (qid === "Q26"   && takafujiState.Chisato <= -50 && ch.index === 2) previewOut.feedback = previewOut.feedback.replace("Chisato says.",                                                                                   "Oboro says.");
        if (qid === "Q28"   && takafujiState.Chisato <= -50 && ch.index === 3) previewOut.feedback = previewOut.feedback.replace(" and Chisato shifts uneasily, remembering her father's bitter falling out with Takos' founder",   "");
        if (qid === "Q30P"  && takafujiState.Mifuyu  <= -50 && ch.index === 3) previewOut.feedback = previewOut.feedback.replace("Mifuyu asks:",                                                                                    "Oboro asks:");

        if (qid === "Q31BCD") {
            if (!F["reijiJoined"] && ch.index === 2) chText = chText.replace("Meet with Reiji, Ariake, and the other volunteer leaders privately", "Meet with your remaining allies privately");

            if (takafujiState.Eighty > 0 && ch.index === 3) {
                chText = chText.replace(
                    "Counter his pitch by promising to abolish the 80% Rule so clubs can spend their budgets off-campus freely",
                    "Double down on your Town Hall pledge to abolish the 80% Rule"
                );

                previewOut.feedback = previewOut.feedback.replace("Creative clubs love the idea of open-market shopping.", "Creative clubs rally behind your doubled-down pledge.");
            }

            if ((takafujiState.Route === "C" || (takafujiState.Route === "D" && F["mouriRejected"])) && ch.index === 3) {
                const noMouriLine = F["mouriRejected"]
                    ? "Without Security's backing to hold over you, Mouri can't do a thing about it."
                    : "With Security already out of the picture, Mouri can't do a thing about it.";

                previewOut.feedback = previewOut.feedback.replace(
                    'Mouri is the opposite of "creative clubs," though. By evening, he pulls his people out and leaves you running solo.',
                    noMouriLine
                );

                previewOut.feedback = previewOut.feedback.replace(
                    'Mouri calls you into his office looking ready to snap a pen in half, though he stops short of pulling his team. "One more stunt like that and you\'re on your own, Oojima."',
                    noMouriLine
                );

                previewOut.effects = previewOut.effects.filter(e => e.var !== "Route" && e.var !== "Budget" && e.var !== "Mouri" && e.var !== "Poise");
            }
        }

        if (qid === "Q33A" && !(takafujiState.seenQids && takafujiState.seenQids["Q10A"]) && ch.index === 2) previewOut.feedback = "You drag Michiru to a family restaurant in town. She stares at the menu for five minutes, orders apple pie, and mumbles \"Thanks.\"";

        if (qid === "Q32" && takafujiState.Route === "E") {
            if (ch.index === 2) previewOut.feedback = previewOut.feedback.replace("Oboro gets the corner,", "You get the corner,");
            if (ch.index === 4) previewOut.feedback = "You pack up and haul the table down the walkway yourself. [Sometime later] \"Ami, is this our speaker?\"";
        }

        if (qid === "Q33BCD" && takafujiState.answeredChoices && takafujiState.answeredChoices["Q30-1-3"] && ch.index === 4) {
            previewOut.feedback = "You and Isara spend all day knocking on doors and eating crow across campus. Half your crew is still grumpy about the HR mess, but by sunset the whole team is back at HQ.";
        }

        if (qid === "Q33BCD" && takafujiState.Route !== "D" && ch.index === 3 && previewOut.cond !== "[Michiru < 0]") {
            previewOut.feedback = previewOut.feedback.replace(
                "As you two walk back under the sunset, she finally confesses something to you...",
                "As you two walk back under the sunset, she gives you a quick wave and heads off before you can ask what's on her mind."
            );

            previewOut.effects = [{var: "CRC", op: "add", val: 1}, {var: "Poise", op: "add", val: 1}, {var: "Michiru", op: "add", val: 2}];
        }

        if (qid === "Q33-3BCD" && F["mouriRejected"] && ch.index === 1) previewOut.effects = previewOut.effects.filter(e => e.var !== "Budget");

        if (qid === "Q34ABCD" && takafujiState.Mifuyu <= -50) {
            if (ch.index === 1) previewOut.feedback = previewOut.feedback.replace("Mifuyu says,",                                           "Oboro says,");
            if (ch.index === 2) previewOut.feedback = previewOut.feedback.replace("Mifuyu warns, sliding over her General Affairs folder.", "Oboro warns, sliding over his General Affairs folder.");
            if (ch.index === 3) previewOut.feedback = previewOut.feedback.replace("Mifuyu stresses,",                                       "Oboro stresses,");
        }

        if (qid === "Q34-2ABCD" && !(takafujiState.seenQids && (takafujiState.seenQids["Q31A"] || takafujiState.seenQids["Q31BCD"])) && ch.index === 1) chText = chText.replace(
            "dangles inflated budgets to poach club volunteers behind closed doors?",
            "dangles inflated budgets to buy club support behind closed doors?"
        );

        if (qid === "Q35" && takafujiState.Route !== "E" && takafujiState.Mifuyu <= -50 && ch.index === 3) previewOut.feedback = previewOut.feedback.replace(
            "Mifuyu says, mustering as much power as she can",
            "Oboro says, mustering as much power as he can"
        );

        if (qid === "Q35" && takafujiState.Route === "E") {
            if (ch.index === 3) {
                chText              = chText.replace("so let's pack up and head home", "so I'm packing up and heading home");
                previewOut.feedback = "You slip out the back exit alone. Tomorrow's front page acts like you barely showed up.";
            }

            if (ch.index === 4) chText = chText.replace("Why send surrogates?", "No surrogates left? Fine.");
        }

        if (qid === "Q36ABCD"       && F["nonchanLeft"]             && ch.index === 3)                                  previewOut.feedback = "A line of students vents about the Council through your borrowed megaphone until the bell rings.";
        if (qid === "Q36BCD-Alt"    && takafujiState.Chisato <= -50 && takafujiState.Route === "C" && ch.index === 2)   previewOut.feedback = previewOut.feedback.replace("Chisato whispers.", "Oboro whispers.");

        if (qid === "Q37BCD-Alt" && takafujiState.Chisato <= -50 && ch.index === 2) previewOut.feedback = previewOut.feedback.replace(
            "Chisato squeezes your arm when you hand out the fact sheets.",
            "From across the quad, Chisato spots the fact sheets and gives you one small nod."
        );

        if (qid === "Q38E" && F["Q37E-2"] && ch.index === 1) chText = "Keep her in the dark and play the sellout: tell her principles don't save club budgets, leverage does";

        if (qid === "Q40ABCD" && takafujiState.seenQids && takafujiState.seenQids["Q39(BC/E-Alt)"] && ch.index === 1) previewOut.feedback = previewOut.feedback.replace(
            "what just happened by the River Lock Gate.",
            "how General Affairs' marshals just tried to lock you out of the hall."
        );

        if (qid === "Q40E"  && F["Q37E-3"]                                  && ch.index === 3) chText = "Step up to the mic and say my piece before the polls open";
        if (qid === "Q30-1" && (Number(takafujiState.Moheiji) || 0) <= -1   && ch.index === 1) previewOut.effects.push({var: "Poise", op: "add", val: -1});

        if (qid === "Q32" && takafujiState.Satsuki <= -50 && (ch.index === 3 || ch.index === 4)) {
            previewOut.effects  = previewOut.effects.filter(e => e.var !== "Satsuki");
            if (ch.index === 3) previewOut.feedback = (previewOut.feedback || "").trim() + " Across the plaza, Satsuki's aides don't even bother nodding back.";
        }

        if (qid === "Q33BCD" && F["Q30-1"] && (Number(takafujiState.Isara) || 0) >= 3 && ch.index === 4) previewOut.effects.push({var: "Poll", op: "add", val: 1});

        if (qid === "Q34(-1ABCD/E)") {
            if (takafujiState.Satsuki <= -50 && (ch.index === 2 || ch.index === 3)) {
                previewOut.effects.push({var: "Poll", op: "add", val: -1});
                previewOut.feedback = (previewOut.feedback || "").trim() + " Her tone is noticeably icier than usual, drawing sharp murmurs from the front rows.";
            } else if ((Number(takafujiState.Satsuki) || 0) >= 3 && ch.index === 1) {
                previewOut.effects.push({var: "Poll", op: "add", val: 1});
                previewOut.feedback = (previewOut.feedback || "").trim() + " For half a second, Satsuki hesitates before answering, and the hall notices.";
            }
        }

        if (qid === "Q33-1BCD" && (Number(takafujiState.Chisato) || 0) < 0 && ch.index === 1) {
            previewOut.feedback = previewOut.feedback.replace("\"YAAAAY! Of course, Aunt. Let's go!\"", "\"...Fine. For Aunt Nonomi, okay?\"");
            previewOut.feedback = previewOut.feedback.replace("Chisato frames a copy anyway.",          "Chisato folds a copy into her bag without saying a word.");
        }

        if (qid === "Q37E") {
            const moh = Number(takafujiState.Moheiji) || 0;

            if (moh >= 3) {
                if (ch.index === 1) {
                    previewOut.effects.push({var: "CRC", op: "add", val: 2});
                    previewOut.feedback = (previewOut.feedback || "").trim() + " He even promises a quiet liaison seat to keep the CRC's charter safe.";
                } else if (ch.index === 2) previewOut.effects.push({var: "Poise", op: "add", val: 1});
            } else if (moh < 0 && ch.index === 1) {
                previewOut.effects.push({var: "CRC", op: "add", val: -2});
                previewOut.feedback = (previewOut.feedback || "").trim() + " His mask stays dead-level. You can tell he's only keeping the CRC off the chopping block on a short leash.";
            }
        }

        if (qid === "Q38ABCD" && (ch.index === 3 || ch.index === 4)) {
            const moh = Number(takafujiState.Moheiji) || 0;

            if (moh >= 2) {
                previewOut.effects.push({var: "Poise", op: "add", val: 1});
                previewOut.feedback = (previewOut.feedback || "").trim() + " General Affairs' own clerks seemed oddly slow to press the paperwork, giving you extra breathing room.";
            } else if (moh <= -2) {
                previewOut.effects.push({var: "Poll", op: "add", val: -1});

                previewOut.feedback = (previewOut.feedback || "").trim() + (ch.index === 3
                    ? " General Affairs still leaks a cropped clip of the filing to Asougi before homeroom to muddy the waters."
                    : " General Affairs stacked the docket with extra nuisance filings to bleed your morning dry.");
            }
        }

        if (qid === "Q40ABCD" && ch.index === 3 && takafujiState.Satsuki <= -50) {
            previewOut.effects  = previewOut.effects.filter(e => e.var !== "Satsuki");
            previewOut.feedback = previewOut.feedback.replace("Satsuki gives you one small nod from the front row.", "Satsuki keeps her eyes locked straight ahead from the front row.");
        }

        if (qid === "Q38E-Alt" && takafujiState.Chisato <= -50) {
            if (ch.index === 2) previewOut.feedback = previewOut.feedback.replace("\"No, just... don't. Let's just... save it for tomorrow, okay?\"",   "\"Save it for tomorrow,\" Chisato says flatly from the doorway.");
            if (ch.index === 3) previewOut.feedback = previewOut.feedback.replace("Chisato sits beside you, sharing warmth on a cold, cold day.",       "Chisato just stands by the doorway, life deserted from her eyes.");
        }

        const allowChisatoReconcile = qid === "Q38E" || qid === "Q38E-Alt" || qid === "Q40E";

        previewOut.effects = previewOut.effects.filter(e => {
            if (e.op !== "add")                                                                                             return true;
            if (e.var === "Satsuki" && takafujiState.Satsuki <= -50)                                                        return false;
            if (e.var === "Isara"   && takafujiState.Isara   <= -50)                                                        return false;
            if (e.var === "Michiru" && takafujiState.Michiru <= -50)                                                        return false;
            if (e.var === "Mifuyu"  && takafujiState.Mifuyu  <= -50)                                                        return false;
            if (e.var === "Chisato" && takafujiState.Chisato <= -50 && !F["chisatoReconciled"] && !allowChisatoReconcile)   return false;

            return true;
        });

        previewOut.effects = mergeEffects(previewOut.effects);

        campaignTrail_temp.answers_json.push({
            model   : "campaign_trail.answer",
            pk      : aPk,
            fields  : {
                question                    : qPk,
                description                 : chText,
                _takafujiChoiceIndex        : ch.index,
                _takafujiHiddenOutcome      : isHidden,
                _takafujiResolvedOutcome    : previewOut,
                _takafujiVarChanges         : isHidden ? [] : formatVarChanges(previewOut.effects)
            }
        });

        if ((previewOut.feedback || "").trim()) campaignTrail_temp.answer_feedback_json.push({
            model   : "campaign_trail.answer_feedback",
            pk      : takafujiState.nextFbPk++,
            fields  : {answer: aPk, candidate: 1001, answer_feedback: previewOut.feedback}
        });

        if (!isHidden) pushYuukiAnswerScores(aPk, qid, ch.index, previewOut.effects);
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

function transferYuukiEliminated(elimPks) {
    const R = takafujiState.Route;
    const F = takafujiState.flags || {};

    const hasMouri          = R === "A" || R === "B" || (R === "D" && !F["mouriRejected"]);
    const indSplit          = R === "A" ? {1001: 0.44, 1003: 0.28, 1002: 0.12, 1004: 0.16} : (R === "C" ? {1001: 0.54, 1003: 0.20, 1002: 0.08, 1004: 0.18} : {1001: 0.48, 1003: 0.22, 1002: 0.10, 1004: 0.20});
    const ayameSplit        = R === "A" ? {1001: 0.55, 1002: 0.30, 1003: 0.15} : (R === "E" ? {1001: 0.25, 1002: 0.45, 1003: 0.30} : (hasMouri ? {1001: 0.45, 1002: 0.35, 1003: 0.20} : {1001: 0.34, 1002: 0.44, 1003: 0.22}));
    const yuukiSplit        = R === "E" ? {1003: 0.65, 1002: 0.25, 1004: 0.10} : ((Number(takafujiState.Satsuki) || 0) >= 2 ? {1003: 0.45, 1002: 0.45, 1004: 0.10} : {1003: 0.60, 1002: 0.30, 1004: 0.10});
    const precinctOverrides = {SC: {1004: hasMouri ? {1001: 0.65, 1002: 0.25, 1003: 0.10} : {1001: 0.25, 1002: 0.55, 1003: 0.20}}};

    if (typeof window !== "undefined" && typeof window.takafujiTransferEliminatedVoters === "function") window.takafujiTransferEliminatedVoters(elimPks, {1005: indSplit, 1004: ayameSplit, 1001: yuukiSplit}, precinctOverrides);
    else                                                                                                for (const pk of elimPks) zeroCandidate(pk);
}

function finalizeTakafujiPrimary() {
    if (!takafujiState.primaryActive || takafujiState.primaryResolved) return;

    takafujiState.primaryResolved                   = true;
    takafujiState.primaryActive                     = false;
    const {votesByCand, totalVotes, shareByCand}    = computePrimaryVoteTotals();

    const R             = takafujiState.Route;
    const majorityMap   = [[1002, "PS"], [1003, "PM"], [1001, "PY"], [1004, "PK"]];
    let majorityEnding  = null;

    for (const [pk, code] of majorityMap) {
        if (totalVotes > 0 && (votesByCand[pk] || 0) > totalVotes / 2) {
            majorityEnding = code;
            break;
        }
    }

    const satsukiPassed = (shareByCand[1002]        || 0) >= 10;
    const moheijiPassed = (shareByCand[1003]        || 0) >= 10;
    const yuukiPassed   = (shareByCand[1001]        || 0) >= 10;
    const ayamePassed   = (shareByCand[1004]        || 0) >= 10;
    const endsAtPrimary = Boolean(majorityEnding    || !satsukiPassed || !moheijiPassed);

    if (typeof window !== "undefined" && typeof window.takafujiRecordTransferPrimary === "function") window.takafujiRecordTransferPrimary(true, endsAtPrimary);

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
        takafujiState.ayamePassed                   = ayamePassed;
        campaignTrail_temp.primary                  = false;
        campaignTrail_temp.primary_code             = null;
        campaignTrail_temp.primary_states           = null;
        campaignTrail_temp.final_state_results      = null;
        campaignTrail_temp.final_overall_results    = null;

        if (typeof window !== "undefined") window.primary_breaks = null;

        const elimPks = takafujiState.ayamePassed ? [1001, 1005] : [1001, 1004, 1005];
        transferYuukiEliminated(elimPks);

        if (typeof window !== "undefined" && typeof window.takafujiRecordTimelineTransfer === "function") {
            const transferDetail = takafujiState.ayamePassed
                ? "Yuuki and Other Independents eliminated; voters transfer to the 3-way Runoff field"
                : "Yuuki, Ayame, and Other Independents eliminated; voters transfer to the 2-way Runoff field";

            window.takafujiRecordTimelineTransfer({
                label           : "Primary → Runoff",
                detail          : transferDetail,
                beforeShares    : shareByCand
            });
        }

        if (typeof window !== "undefined" && typeof window.takafujiSimulateRestOfElection === "function") {window.takafujiSimulateRestOfElection({
            mode            : "yuuki",
            playerPk        : 1001,
            remainingTurns  : Math.max(1, 40 - takafujiState.slot),
            startQNum       : takafujiState.slot,
            exitLabel       : null,
            state           : takafujiState,
            populateFinal   : true
        })}

        takafujiState.forcedEnding = "P" + (["A", "B", "C", "D"].includes(R) ? R : "C");

        syncCandidateEndingMessages();
        campaignTrail_temp.global_parameter_json[0].fields.question_count = takafujiState.slot;

        return;
    }

    takafujiState.primaryPassed = true;
    if (typeof window !== "undefined" && typeof window.takafujiUnlockAchievement === "function") window.takafujiUnlockAchievement("First Since '03");

    takafujiState.ayamePassed                   = ayamePassed;
    campaignTrail_temp.primary                  = false;
    campaignTrail_temp.primary_code             = null;
    campaignTrail_temp.primary_states           = null;
    campaignTrail_temp.final_state_results      = null;
    campaignTrail_temp.final_overall_results    = null;

    if (typeof window !== "undefined") window.primary_breaks = null;

    const elimPks = takafujiState.ayamePassed ? [1005] : [1004, 1005];
    transferYuukiEliminated(elimPks);

    if (typeof window !== "undefined" && typeof window.takafujiRecordTimelineTransfer === "function") {
        const transferDetail = takafujiState.ayamePassed
            ? "Other Independents eliminated; voters transfer to the 4-way Runoff field"
            : "Ayame and Other Independents eliminated; voters transfer to the 3-way Runoff field";

        window.takafujiRecordTimelineTransfer({
            label           : "Primary → Runoff",
            detail          : transferDetail,
            beforeShares    : shareByCand
        });
    }

    const nextQid = R === "A" ? "Q18A" : (R === "C" ? "Q18C" : "Q18BD");
    if (takafujiState.slot >= campaignTrail_temp.global_parameter_json[0].fields.question_count) campaignTrail_temp.global_parameter_json[0].fields.question_count = takafujiState.slot + 1;

    takafujiState.currentQid = nextQid;

    if (takafujiState.seenQids) takafujiState.seenQids[nextQid] = true;
    injectQuestionIntoSlot(takafujiState.slot, nextQid);

    if (typeof window !== "undefined" && typeof window.takafujiQueueVpPick === "function") window.takafujiQueueVpPick({
        keys    : ["Chisato"],
        heading : "Now that you have cleared the Primary, please select your running mate:"
    });

    syncCandidateEndingMessages();
}

function isYuukiVpAvailable(vpKey) {
    const F = takafujiState.flags || {};

    if (vpKey === "Chisato")    return (Number(takafujiState.Chisato)   || 0) > -50 && !F["chisatoVpDropped"];
    if (vpKey === "Mifuyu")     return (Number(takafujiState.Mifuyu)    || 0) > -50 && takafujiState.Route !== "E";
    if (vpKey === "Non-chan")   return !F["nonchanLeft"];
    if (vpKey === "Oboro")      return true;

    return false;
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

    takafujiState.lastAnsweredQid = takafujiState.currentQid;

    if (takafujiState.currentQid    === "Q08"       && choiceIdx    === 3)                                                                                  takafujiState.flags["mouriRejected"]    = true;
    if (takafujiState.currentQid    === "Q09A"      && choiceIdx    === 3)                                                                                  takafujiState.flags["Q09A-3"]           = true;
    if ((takafujiState.currentQid   === "Q13BCD"    && (choiceIdx   === 1 || choiceIdx === 2)) || (takafujiState.currentQid === "Q13A" && choiceIdx === 3)) takafujiState.flags["reijiJoined"]      = true;
    if (takafujiState.currentQid    === "Q14A"      && choiceIdx    === 3)                                                                                  takafujiState.flags["Q14A-3"]           = true;
    if (takafujiState.currentQid    === "Q14BCD"    && choiceIdx    === 3)                                                                                  takafujiState.flags["Q14BCD-3"]         = true;

    const hadMouriBefore = takafujiState.Route === "A" || takafujiState.Route === "B" || (takafujiState.Route === "D" && !takafujiState.flags["mouriRejected"]);

    const outcome = ansObj.fields._takafujiResolvedOutcome || resolveOutcome(ch, takafujiState.currentQid);

    if (takafujiState.currentQid === "Q19BD"        && choiceIdx === 2 && outcome && outcome.cond === "[Mouri >= 1]")   takafujiState.flags["mouriRejected"]        = false;
    if (takafujiState.currentQid === "Q25"          && choiceIdx === 3)                                                 takafujiState.flags["chisatoVpDropped"]     = true;
    if (takafujiState.currentQid === "Q30-1"        && (choiceIdx === 1 || choiceIdx === 2))                            takafujiState.flags["nonchanLeft"]          = true;
    if (takafujiState.currentQid === "Q33-3BCD"     && choiceIdx === 3)                                                 takafujiState.flags["Q33-3BCD-3"]           = true;
    if (takafujiState.currentQid === "Q37BCD-Alt"   && choiceIdx === 4)                                                 takafujiState.flags["Q37BCD-Alt-4"]         = true;
    if (takafujiState.currentQid === "Q37E")                                                                            takafujiState.flags["Q37E-" + choiceIdx]    = true;
    if (takafujiState.currentQid === "Q38E")                                                                            takafujiState.flags["Q38E-" + choiceIdx]    = true;

    if ((takafujiState.Chisato <= -50 || takafujiState.CRC <= -50) && (
        (takafujiState.currentQid === "Q38E"        && choiceIdx === 2 && outcome && outcome.cond === "[Chisato >= 0]") ||
        (takafujiState.currentQid === "Q38E-Alt"    && choiceIdx === 1) ||
        (takafujiState.currentQid === "Q40E"        && choiceIdx === 2)
    )) takafujiState.flags["chisatoReconciled"] = true;

    const prevRoute = takafujiState.Route;
    const unlockAch = typeof window !== "undefined" && typeof window.takafujiUnlockAchievement === "function" ? window.takafujiUnlockAchievement : null;

    if (unlockAch) {
        if ((takafujiState.currentQid   === "Q13A"      && choiceIdx === 3) || (takafujiState.currentQid === "Q13BCD" && (choiceIdx === 1 || choiceIdx === 2))) unlockAch("Hentai and Gundam");
        if (takafujiState.currentQid    === "Q15"       && choiceIdx === 2)                                                                                     unlockAch("Record Book");
        if (takafujiState.currentQid    === "Q23"       && choiceIdx === 4)                                                                                     unlockAch("Hope and Change");
        if (takafujiState.currentQid    === "Q29"       && choiceIdx === 2)                                                                                     unlockAch("Long-Form Audit");
        if (takafujiState.currentQid    === "Q33-1BCD"  && choiceIdx === 1)                                                                                     unlockAch("Save the Date");
    }

    if (ansObj.fields._takafujiHiddenOutcome) {
        pushYuukiAnswerScores(ansPk, takafujiState.currentQid, choiceIdx, outcome.effects);
        if (typeof window !== "undefined" && typeof window.takafujiInvalidatePollCache === "function") window.takafujiInvalidatePollCache();
    }

    if (unlockAch && takafujiState.currentQid === "Q15" && choiceIdx === 3 && outcome && outcome.cond === "[Poise < 0]") unlockAch("The Weave");

    const mouriDropped = applyEffects(outcome.effects);

    if (mouriDropped) {
        const dropNote      = "Mouri's had enough. Security pulls its people and cuts off your extra funds, leaving you on your own.";
        outcome.feedback    = (outcome.feedback || "").trim() ? (outcome.feedback.trim() + " " + dropNote) : dropNote;
    }

    if (unlockAch && takafujiState.currentQid !== "Q08" && hadMouriBefore && takafujiState.Route === "C")                                                                       unlockAch("Off the Leash");
    if (unlockAch && takafujiState.currentQid !== "Q08" && (prevRoute === "B" || (prevRoute === "D" && !takafujiState.flags["mouriRejected"])) && takafujiState.Route === "A")  unlockAch("Company Man");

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

    const curQObj   = campaignTrail_temp.questions_json && campaignTrail_temp.questions_json[takafujiState.slot];
    const qPrompt   = (curQObj && curQObj.fields && curQObj.fields.description) || q.prompt || "";
    const aText     = (ansObj && ansObj.fields && ansObj.fields.description) || "";
    const qDispNum  = takafujiState.slot + 1;

    if (takafujiState.currentQid === "Q17") {
        if (typeof window !== "undefined" && typeof window.takafujiRecordTimelineStep === "function") {
            window.takafujiRecordTimelineStep({qNum: qDispNum, qid: takafujiState.currentQid, questionText: qPrompt, answerText: aText});
        }

        const q17Slot               = takafujiState.slot;
        takafujiState.primaryActive = true;

        if (typeof window !== "undefined" && typeof window.takafujiCloseTweetWindow === "function") window.takafujiCloseTweetWindow();

        takafujiState.primaryResolved   =   false;
        takafujiState.slot              +=  1;
        campaignTrail_temp.primary      =   true;
        campaignTrail_temp.primary_code =   [{breakQ: q17Slot, states: (campaignTrail_temp.states_json || []).map(s => s.pk)}];

        return;
    }

    const nextQid       =   nextYuukiQuestionId(takafujiState.currentQid, choiceIdx);

    if (typeof window !== "undefined" && typeof window.takafujiRecordTimelineStep === "function") {
        window.takafujiRecordTimelineStep({qNum: qDispNum, qid: takafujiState.currentQid, questionText: qPrompt, answerText: aText});
    }

    takafujiState.slot  +=  1;

    if (takafujiState.forcedEnding || !nextQid) {
        if (["Z1", "Z2", "Z3", "Z4"].includes(takafujiState.forcedEnding) && typeof window !== "undefined" && typeof window.takafujiSimulateRestOfElection === "function") {
            const remTurns = takafujiState.forcedEnding === "Z4" ? Math.max(1, 40 - qDispNum) : 1;

            window.takafujiSimulateRestOfElection({
                mode            : "yuuki",
                playerPk        : 1001,
                remainingTurns  : remTurns,
                startQNum       : qDispNum,
                exitLabel       : "Forfeited",
                state           : takafujiState
            });
        }

        syncCandidateEndingMessages();

        campaignTrail_temp.global_parameter_json[0].fields.question_count = takafujiState.slot;
        if (typeof window !== "undefined" && typeof window.takafujiCloseTweetWindow === "function") window.takafujiCloseTweetWindow();

        return;
    }

    if (takafujiState.slot >= campaignTrail_temp.global_parameter_json[0].fields.question_count) campaignTrail_temp.global_parameter_json[0].fields.question_count = takafujiState.slot + 1

    takafujiState.currentQid = nextQid;
    if (takafujiState.seenQids) takafujiState.seenQids[nextQid] = true;

    const wantVpSwap = nextQid === "Q30V";

    if (wantVpSwap !== Boolean(takafujiState.vpPhotosSwapped)) {
        const tmpImg                                = campaignTrail_temp.candidate_image_url;
        campaignTrail_temp.candidate_image_url      = campaignTrail_temp.running_mate_image_url;
        campaignTrail_temp.running_mate_image_url   = tmpImg;
        takafujiState.vpPhotosSwapped               = wantVpSwap;
    }

    if (takafujiState.primaryPassed && takafujiState.vp && !isYuukiVpAvailable(takafujiState.vp)) {
        const droppedVp = takafujiState.vp;
        const remaining = ["Mifuyu", "Non-chan", "Oboro"].filter(isYuukiVpAvailable);

        if (remaining.length && typeof window !== "undefined" && typeof window.takafujiQueueVpPick === "function") window.takafujiQueueVpPick({
            keys    : remaining,
            heading : "Now that " + droppedVp + " has left the ticket, please select a replacement running mate:"
        });
    }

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

    window.takafujiIsVisitBlocked = function (abbr) {
        const F = takafujiState.flags || {};
        const R = takafujiState.Route;

        if (abbr === "WD" || abbr === "TR") return true;

        if (abbr === "GA") return !(R === "E" && !F["Q37E-3"]);
        if (abbr === "SC") return !(R === "A" || R === "B" || (R === "D" && !F["mouriRejected"] && !F["Q33-3BCD-3"]));
        if (abbr === "TK") return takafujiState.Eighty > 0;

        return false;
    };

    window.takafujiSyncCYOA = function () {if (Array.isArray(campaignTrail_temp.player_answers) && campaignTrail_temp.player_answers.length > takafujiState.lastProcessedLen) cyoAdventure()};

    window.takafujiOnVpSelected = function () {
        if ((Number(takafujiState.vpSwaps) || 0) >= 2 && typeof window.takafujiUnlockAchievement === "function")    window.takafujiUnlockAchievement("Snip-Snap Snip-Snap");
        if (takafujiState.currentQid === "Q30V")                                                                    injectQuestionIntoSlot(takafujiState.slot, "Q30V");

        syncCandidateEndingMessages();
        if (typeof window.takafujiRefreshTweetWindow === "function") window.takafujiRefreshTweetWindow();
    };
}

function resolveYuukiEndingCode(overall_results) {
    if (takafujiState.forcedEnding && takafujiEndings[takafujiState.forcedEnding]) return takafujiState.forcedEnding;

    const sorted    = (overall_results || []).slice().sort((a, b) => (b.popular_votes || 0) - (a.popular_votes || 0));
    const rank      = sorted.findIndex(r => r.candidate === 1001) + 1;
    const place     = rank === 1 ? "1" : (rank === 2 ? "2" : "3");

    return takafujiState.Route + place;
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
        if (["PA", "PB", "PC", "PD", "Z1", "Z2", "Z3", "Z4"].includes(code) && isVeryEasy) unlock("Participation Ribbon");
        return;
    }

    const F = takafujiState.flags || {};

    if (code === "C1" && F["mouriRejected"])    unlock("Twelve Thousand Yen");
    if (code === "D1")                          unlock("Dirty Laundry");
    if (code === "E1" && !F["Q37E-3"])          unlock("Et Tu, Oojima?");
    if (code === "E2" && !F["Q37E-3"])          unlock("Offensive Coordinator");

    const sorted        = (overall_results || []).slice().sort((a, b) => (b.popular_votes || 0) - (a.popular_votes || 0));
    const totalV        = sorted.reduce((acc, r) => acc + (Number(r.popular_votes) || 0), 0);
    const won           = sorted[0] && Number(sorted[0].candidate) === 1001;
    const winPct        = totalV > 0 && sorted[0] ? ((Number(sorted[0].popular_votes) || 0) / totalV) * 100 : 0;
    const secPct        = totalV > 0 && sorted[1] ? ((Number(sorted[1].popular_votes) || 0) / totalV) * 100 : 0;
    const stateResults  = campaignTrail_temp.final_state_results || [];
    const trState       = stateResults.find(s => Number(s.state) === 111);
    const trTop         = trState && Array.isArray(trState.result) && trState.result.length ? trState.result.slice().sort((a, b) => (Number(b.votes) || 0) - (Number(a.votes) || 0))[0] : null;

    if (trTop && Number(trTop.candidate) === 1001 && (Number(trTop.votes) || 0) > 0) unlock("Audit the Auditors");

    if (stateResults.length >= 19 && stateResults.every(st => {
        const top = Array.isArray(st.result) && st.result.length ? st.result.slice().sort((a, b) => (Number(b.votes) || 0) - (Number(a.votes) || 0))[0] : null;
        return top && Number(top.candidate) === 1001 && (Number(top.votes) || 0) > 0;
    })) unlock("19 for 19");

    if (won) {
        if (winPct >= (200 / 3))                                                                                                                                                        unlock("Charter Rewrite");
        if ((winPct - secPct) < 0.5)                                                                                                                                                    unlock("Margin of Error");
        if (takafujiState.seenQids && takafujiState.seenQids["Q36BCD-Alt"] && takafujiState.Eighty > 0 && !takafujiState.flags["Q36BCD-Alt-4"] && !takafujiState.flags["Q37BCD-Alt-4"]) unlock("80% Off");
        if (isVeryHard)                                                                                                                                                                 unlock("Overqualified");
    } else if (isVeryEasy) unlock("Participation Ribbon");
}

function resolveYuukiPersonalKey() {
    const F = takafujiState.flags || {};

    const heroines = [
        {key: "Chisato",    val: Number(takafujiState.Chisato)  || 0, eligible: (Number(takafujiState.Chisato)  || 0) > -50 || Boolean(F["chisatoReconciled"])},
        {key: "Mifuyu",     val: Number(takafujiState.Mifuyu)   || 0, eligible: (Number(takafujiState.Mifuyu)   || 0) > -50},
        {key: "Satsuki",    val: Number(takafujiState.Satsuki)  || 0, eligible: (Number(takafujiState.Satsuki)  || 0) > -50},
        {key: "Isara",      val: Number(takafujiState.Isara)    || 0, eligible: (Number(takafujiState.Isara)    || 0) > -50},
        {key: "Michiru",    val: Number(takafujiState.Michiru)  || 0, eligible: (Number(takafujiState.Michiru)  || 0) > -50}
    ];

    let bestKey     = null;
    let bestScore   = -1;

    for (const h of heroines) {
        if (!h.eligible) continue;
        const clamped = Math.min(6, h.val);

        if (clamped >= 5 && clamped > bestScore) {
            bestScore   = clamped;
            bestKey     = h.key;
        }
    }

    if (bestKey) return "Yuuki/" + bestKey;

    const crc = Number(takafujiState.CRC) || 0;
    if (crc > -50 && crc >= 5) return "Yuuki/Oboro";

    return "Yuuki/None";
}

function buildYuukiEndingViews(code, overall_results) {
    const routeHtml = formatYuukiEndingHtml(code, overall_results);
    if (code === "XY") return {routeHtml: routeHtml, wikiHtml: "", relationHtml: ""};

    const vpItem    = (typeof TAKAFUJI_VP_DATA !== "undefined" && Array.isArray(TAKAFUJI_VP_DATA)) ? TAKAFUJI_VP_DATA.find(v => v.key === takafujiState.vp) : null;
    const vpDisplay = vpItem ? ((vpItem.first_name || "") + " " + (vpItem.last_name || "")).trim() : (takafujiState.vp || "CRC");

    const wikiHtml = (typeof window !== "undefined" && typeof window.takafujiBuildWikiSlide === "function") ? window.takafujiBuildWikiSlide({
        code            : code,
        mode            : "yuuki",
        state           : takafujiState,
        overall_results : overall_results,
        state_results   : campaignTrail_temp.final_state_results || [],
        vpDisplay       : vpDisplay
    }) : "";

    const relationHtml = (typeof window !== "undefined" && typeof window.takafujiBuildPersonalSlide === "function") ? window.takafujiBuildPersonalSlide(resolveYuukiPersonalKey()) : "";
    return {routeHtml: routeHtml, wikiHtml: wikiHtml, relationHtml: relationHtml};
}

endingPicker = function (out, totv, aa, quickstats) {
    const effOverall = (takafujiState.simulatedFinalOverall && takafujiState.simulatedFinalOverall.length) ? takafujiState.simulatedFinalOverall : aa;

    if (takafujiState.simulatedFinalState   && takafujiState.simulatedFinalState.length)    campaignTrail_temp.final_state_results      = takafujiState.simulatedFinalState;
    if (effOverall                          && effOverall.length)                           campaignTrail_temp.final_overall_results    = effOverall;

    campaignTrail_temp.takafujiLastOverallResults = effOverall;
    if (typeof window !== "undefined" && typeof window.takafujiFinalizeTimeline === "function") window.takafujiFinalizeTimeline(effOverall);

    const code      = resolveYuukiEndingCode(effOverall);
    const end       = takafujiEndings[code] || takafujiEndings["XY"];
    const views     = buildYuukiEndingViews(code, effOverall);
    const html      = views.routeHtml || "";
    const sorted    = (effOverall || []).slice().sort((a, b) => (b.popular_votes || 0) - (a.popular_votes || 0));
    const winCand   = sorted[0] ? (campaignTrail_temp.candidate_json || []).find(c => c.pk === sorted[0].candidate) : null;

    if (typeof window !== "undefined" && typeof window.takafujiUnlockEnding === "function") window.takafujiUnlockEnding(code);
    unlockYuukiEndingAchievements(code, effOverall);

    campaignTrail_temp.image    = (winCand && winCand.fields && winCand.fields.image_url) || campaignTrail_temp.candidate_image_url || "https://raw.githubusercontent.com/Frittutisna/Takafuji/main/Image/Election.png";
    campaignTrail_temp.header   = "<h3>" + end.title + "</h3>";
    campaignTrail_temp.pages    = [html];

    if (typeof window !== "undefined" && typeof window.takafujiSetEndingViews === "function") window.takafujiSetEndingViews(views, code);
    return html;
};

if (typeof window !== "undefined") {
    window.takafujiGetEndingCode = function () {
        const res = (typeof campaignTrail_temp !== "undefined" && (campaignTrail_temp.takafujiLastOverallResults || campaignTrail_temp.final_overall_results)) || [];
        return resolveYuukiEndingCode(res);
    };

    window.takafujiRenderEndingIfNeeded = function (frd) {
    if (!frd || frd.dataset.takafujiEndingDone) return;

    if (takafujiState.simulatedFinalState   && takafujiState.simulatedFinalState.length)    campaignTrail_temp.final_state_results      = takafujiState.simulatedFinalState;
    if (takafujiState.simulatedFinalOverall && takafujiState.simulatedFinalOverall.length)  campaignTrail_temp.final_overall_results    = takafujiState.simulatedFinalOverall;

    const res   = (takafujiState.simulatedFinalOverall && takafujiState.simulatedFinalOverall.length) ? takafujiState.simulatedFinalOverall : (campaignTrail_temp.final_overall_results || campaignTrail_temp.takafujiLastOverallResults || []);
    const code  = resolveYuukiEndingCode(res);
    const end   = takafujiEndings[code] || takafujiEndings["XY"];

    if (!end)                                                                               return;
    if (typeof window !== "undefined" && typeof window.takafujiUnlockEnding === "function") window.takafujiUnlockEnding(code);

    unlockYuukiEndingAchievements(code, res);
    const views = buildYuukiEndingViews(code, res);

    if (typeof window.takafujiSetEndingViews    === "function") window.takafujiSetEndingViews(views, code);
    if (frd.textContent.trim().length           <   20)         frd.innerHTML = views.routeHtml || "";
    if (typeof window.takafujiFinalizeTimeline  === "function") window.takafujiFinalizeTimeline(res);
    if (typeof window.takafujiApplyWinnerTheme  === "function") window.takafujiApplyWinnerTheme(res);

    frd.dataset.takafujiEndingDone = "1";
}}

syncCandidateEndingMessages();