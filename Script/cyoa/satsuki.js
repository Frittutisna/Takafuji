campaignTrail_temp.cyoa                                             = true;
campaignTrail_temp.multiple_endings                                 = true;
campaignTrail_temp.primary                                          = false;
campaignTrail_temp.primary_code                                     = null;
campaignTrail_temp.primary_states                                   = null;
campaignTrail_temp.global_parameter_json[0].fields.question_count   = 25;

if (campaignTrail_temp.election_json && campaignTrail_temp.election_json[0] && campaignTrail_temp.election_json[0].fields) {campaignTrail_temp.election_json[0].fields.has_visits = 1}

const takafujiState = {
    Conservatives       : 2,
    Ami                 : 2,
    Hazuki              : -1,
    Yuuki               : 0,
    Mouri               : 0,
    Moheiji             : 0,
    Staff               : 1,
    Poise               : 1,
    Clubs               : 1,
    FinAid              : 1,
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
    vpPhotosSwapped     : false,
    pendingVpPick       : null,
    vpAppliedMults      : [],
    forcedEnding        : null,
    nextAnswerPk        : 50000,
    nextFbPk            : 60000,
    nextSgPk            : 70000,
    nextSiPk            : 80000,
    nextSsPk            : 90000
};

const ISSUE_KEY_TO_PK               = {Clubs: 501, FinAid: 502, Gov: 503, Econ: 504, Optics: 505};
const SATSUKI_BASE_MULT             = {1002: 2.34, 1003: 0.875, 1001: 0.36};
const SATSUKI_STATE_VARS            = new Set(["Conservatives", "Ami", "Hazuki", "Yuuki", "Mouri", "Moheiji", "Staff", "Poise", "Clubs", "FinAid"]);
const SATSUKI_STAT_CAPS             = {Conservatives: 6, Ami: 6, Poise: 6, Staff: 8, Hazuki: 6, Yuuki: 8, Mouri: 6, Moheiji: 6};
const SATSUKI_HIDDEN_OUTCOME_QIDS   = new Set(["Q10", "Q17", "Q22"]);

function pushSatsukiAnswerScores(aPk, qid, choiceIdx, effects) {
    const scores = computeSatsukiAnswerScores(qid, choiceIdx, effects);

    for (const g of scores.globals) {
        campaignTrail_temp.answer_score_global_json.push({
            model   : "campaign_trail.answer_score_global",
            pk      : takafujiState.nextSgPk++,
            fields  : {
                answer              : aPk,
                candidate           : 1002,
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
                candidate           : 1002,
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
                    issue_score         : Math.max(-1, Math.min(1, +(eff.val * 0.25).toFixed(3))),
                    issue_importance    : Math.min(0.25, +(Math.abs(eff.val) * 0.04).toFixed(2))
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
        else if (SATSUKI_STATE_VARS.has(v)) {
            const dispVal = (v === "Clubs" || v === "FinAid") ? (-val || 0) : val;

            if      (op === "set") out.push({var: v, change: "= "                       + dispVal});
            else if (op === "add") out.push({var: v, change: (dispVal >= 0 ? "+" : "")  + dispVal});
        }
    }

    return out;
}

function computeSatsukiAnswerScores(qid, choiceIdx, effects) {
    const globals   = [];
    const states    = [];

    function clampStatDelta (v)                     {return v <= -50 ? -4 : Math.max(-5, Math.min(5, v))}
    function pushGlobal     (cand, rawDelta)        {if (!takafujiState.nuked[cand] && rawDelta)    globals .push({cand: cand, mult: +(rawDelta / SATSUKI_BASE_MULT[cand])  .toFixed(4)})}
    function pushState      (cand, state, delta)    {if (!takafujiState.nuked[cand] && delta)       states  .push({cand: cand, state: state, delta: +delta                  .toFixed(4)})}

    for (const eff of effects || []) {
        const {var: v, op, val} = eff;
        if (op !== "add") continue;

        if (v === "Clubs") {
            const clubMult = takafujiState.vp === "Saki" ? (val > 0 ? 0.85 : 1.15) : 1;

            pushState(1002, 105, (val > 0 ? (-0.18 * val) : (-0.05  * val)) * clubMult);
            pushState(1002, 106, (val > 0 ? (-0.09 * val) : (-0.025 * val)) * clubMult);

            if (val > 0 && !takafujiState.nuked[1001]) globals.push({cand: 1001, mult: +((val * 0.022 * clubMult) / SATSUKI_BASE_MULT[1001]).toFixed(4)});
        } else if (v === "FinAid") {
            const finMult = takafujiState.vp === "Kotone" ? (val > 0 ? 0.85 : 1.15) : 1;
            pushState(1002, 115, (val > 0 ? (-0.22 * val) : (-0.06 * val)) * finMult);
            if (val > 0 && !takafujiState.nuked[1001]) globals.push({cand: 1001, mult: +((val * 0.018 * finMult) / SATSUKI_BASE_MULT[1001]).toFixed(4)});
        } else if (v === "Conservatives") {
            const d        = clampStatDelta(val);
            const consMult = takafujiState.vp === "Temari" ? (d > 0 ? 1.20 : 0.85) : 1;

            pushState(1002, 104, d * 0.03 * consMult);
            pushState(1002, 103, d * 0.03 * consMult);
        } else if (v === "Ami") {
            const d = clampStatDelta(val);

            pushGlobal  (1002, d * 0.0005);
            pushState   (1002, 119, d * 0.006);
        } else if (v === "Hazuki") {
            const d = clampStatDelta(val);
            pushState(1002, 119, d * 0.025);
        } else if (v === "Yuuki") {
            const d = clampStatDelta(val);
            pushState(1002, 118, d * 0.025);
        } else if (v === "Poise") {
            const d = clampStatDelta(val);
            pushGlobal(1002, d * 0.0005);
        } else if (v === "Poll" && val > -50 && !takafujiState.nuked[1002]) {
            const hasRepVp      = Boolean(takafujiState.vp && takafujiState.vp !== "Ami");
            const amiBonus      = (takafujiState.flags && takafujiState.flags["AmiDismissed"]) ? (hasRepVp ? -1 : -2) : ((Number(takafujiState.Ami) || 0) >= 4 ? 1 : ((Number(takafujiState.Ami) || 0) <= -2 ? -1 : 0));
            const staffClamped  = Math.max(-10, Math.min(10, (Number(takafujiState.Staff) || 0) + amiBonus));
            const staffMult     = val > 0 ? (1 + staffClamped * 0.008) : (1 - staffClamped * 0.015);
            const delta         = val * (val > 0 ? 0.0014 : 0.045) * staffMult;

            globals.push({cand: 1002, mult: +(delta / SATSUKI_BASE_MULT[1002]).toFixed(4)});
        } else if (v === "MoheijiPoll" && val > -50 && !takafujiState.nuked[1003]) {
            const delta = val * (val > 0 ? 0.030 : 0.005);
            globals.push({cand: 1003, mult: +(delta / SATSUKI_BASE_MULT[1003]).toFixed(4)});
        } else if (v === "YuukiPoll" && val > -50 && !takafujiState.nuked[1001]) {
            const delta = val * (val > 0 ? 0.055 : 0.015);
            globals.push({cand: 1001, mult: +(delta / SATSUKI_BASE_MULT[1001]).toFixed(4)});
        }
    }

    if (qid === "Q09" && choiceIdx === 1) {
        states.push({cand: 1002, state: 118, delta:  0.35});
        states.push({cand: 1002, state: 119, delta: -0.10});
    } else if (qid === "Q11" && choiceIdx === 1) {
        states.push({cand: 1002, state: 119, delta:  0.18});
    } else if (qid === "Q18-1-A" && choiceIdx === 3) {
        states.push({cand: 1002, state: 118, delta: -0.95});
        states.push({cand: 1003, state: 118, delta:  0.25});
        states.push({cand: 1002, state: 119, delta:  1.80});
    } else if (qid === "Q18-1-A-3" && takafujiState.flags && takafujiState.flags["DateRevealed"]) {
        if (choiceIdx === 1) {
            states.push({cand: 1002, state: 118, delta: -0.15});
            states.push({cand: 1002, state: 119, delta:  0.25});
        } else if (choiceIdx === 2) {
            states.push({cand: 1002, state: 118, delta:  0.10});
            states.push({cand: 1002, state: 119, delta:  0.15});
        } else if (choiceIdx === 3) {
            states.push({cand: 1002, state: 119, delta: -0.25});
        }
    } else if (qid === "Q18-1-A-3-1" && choiceIdx === 2 && takafujiState.flags && takafujiState.flags["DateRevealed"]) {
        states.push({cand: 1002, state: 118, delta:  0.10});
        states.push({cand: 1002, state: 119, delta:  0.30});
    } else if (qid === "Q21") {
        if      (choiceIdx === 1) states.push({cand: 1002, state: 116, delta: -0.55});
        else if (choiceIdx === 2) states.push({cand: 1002, state: 116, delta:  0.35});
        else if (choiceIdx === 3) {
            states.push({cand: 1002, state: 116, delta: -1.25});
            states.push({cand: 1003, state: 116, delta:  0.25});
        }
    }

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
        globals : Array.from(mergedGlobals  .entries()).map(([cand, mult]) => ({cand, mult}))   .filter(g => g.mult     !== 0),
        states  : Array.from(mergedStates   .values())                                          .filter(s => s.delta    !== 0)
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
        if (f && f.candidate === 1002 && paSet.has(Number(f.answer))) gBoost[f.affected_candidate] = (gBoost[f.affected_candidate] || 0) + (Number(f.global_multiplier) || 0);
    }

    for (const ss of campaignTrail_temp.answer_score_state_json || []) {
        const f = ss && ss.fields;

        if (f && f.candidate === 1002 && paSet.has(Number(f.answer))) {
            const k     = f.state + "|" + f.affected_candidate;
            sBoost[k]   = (sBoost[k] || 0) + (Number(f.state_multiplier) || 0);
        }
    }

    const rmMap     = {1001: 2001, 1002: Number(campaignTrail_temp.running_mate_id) || 2002, 1003: 2003};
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
            const gMult = c === 1002 && gCum < -0.4 ? 0.6 : (1 + gCum);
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

function formatSatsukiEndingHtml(code) {
    const end = takafujiEndings[code] || takafujiEndings["XS"];
    if (!end) return "";

    let html        = end.html;
    const yuukiOut  = takafujiState.Yuuki <= -50 || !!(takafujiState.nuked && takafujiState.nuked[1001]);

    if (code === "S2") {
        if (takafujiState.Yuuki < 3 || yuukiOut) html = html.replace(
            "Even Yuuki drops by the Student Council hallway with a revised club charter, flashing a crooked grin before heading back downstairs.",
            "Even skeptical club captains drop by the Student Council hallway with revised charters, giving a quick nod before heading back downstairs."
        );

        if (takafujiState.Hazuki < 2 && !(takafujiState.flags && takafujiState.flags["hazukiReconciled"])) html = html.replace(
            "<p>That night, someone knocks once at your door. Hazuki walks in with a beat-up thermos of hot tea, weirdly quiet for once. She sets two paper cups next to your ledger and pulls the curtain back. \"You're gonna wreck your eyes reading in the dark, Satsuki.\"</p>",
            "<p>That night, the hallway outside your office is dead quiet. Hazuki hasn't stopped by once since the Primary. You turn your desk lamp up and get back to the Q3 ledger.</p>"
        );
    }

    if (code === "S3" && !takafujiState.flags["AmiDismissed"]) {
        html = html.replace(
            "still replaying the live confession and Ami's fallout.",
            takafujiState.flags["LeakContained"]
                ? "still replaying the live confession while Treasury HQ stayed locked down without a single leak."
                : "still replaying the live confession and the leaked backstage argument."
        );

        html = html.replace(
            "The coalition didn't crack, and by Monday, the new desk is staffed with people who give straight answers instead of spin.",
            "The coalition didn't crack, and by Monday, Treasury is back to business without missing a beat."
        );
    }

    if (code === "SX") {
        const hazukiEstranged = takafujiState.Hazuki < 0 && !(takafujiState.flags && takafujiState.flags["hazukiReconciled"]);

        if (yuukiOut) html = html.replace(
            "Outside, the hallways are already buzzing as pollsters scramble to figure out a two-way Runoff between Moheiji and Yuuki.",
            "With Yuuki already out of the race, your withdrawal leaves Moheiji unopposed, handing General Affairs the Presidency by default."
        );

        if (hazukiEstranged) {
            if (yuukiOut || takafujiState.Yuuki < 3) {
                html = html.replace(
                    "Your phone buzzes twice: one text from Yuuki asking if you're okay, then another from Hazuki. \"Dinner tonight? My treat.\" You leave the tea on the counter and grab your coat.",
                    "Your phone stays dark on the desk. You pour the tea, sit down by the window, and let the quiet settle."
                );
            } else {
                html = html.replace(
                    "Your phone buzzes twice: one text from Yuuki asking if you're okay, then another from Hazuki. \"Dinner tonight? My treat.\" You leave the tea on the counter and grab your coat.",
                    "Your phone buzzes once with a text from Yuuki asking if you're okay. You leave the tea on the counter and start typing back."
                );
            }
        } else if (yuukiOut || takafujiState.Yuuki < 3) {
            html = html.replace(
                "Your phone buzzes twice: one text from Yuuki asking if you're okay, then another from Hazuki.",
                "Your phone buzzes once with a text from Hazuki."
            );
        }
    }

    if (code === "SM" && yuukiOut && takafujiState.nuked && takafujiState.nuked[1002]) {
        html = html.replace(
            "The crimson banner locks onto the TV at Treasury HQ. Across the quad, General Affairs is already blasting music loud enough to drown out Asougi's panel.",
            "With Yuuki already out of the race and your own P45 sitting on the Election Committee's desk, the crimson banner locks onto the TV at 100.0% without a single opponent left on the ballot. Across the quad, General Affairs is already blasting music loud enough to drown out Asougi's stunned panel, with Moheiji taking the Presidency by default without even having to break a sweat."
        );

        html = html.replace(
            "From the Treasury window, you watch him wave at students and joke with Hidaka's crew like the deficit doesn't exist. Next to you, Ami pushes her glasses up, already jotting down General Affairs' unfunded promises on a yellow notepad. You pull a red pen out of your pocket. \"Start with the maintenance bids,\" you tell her. \"He'll be nineteen percent over budget by November.\"",
            "From the empty Treasury window, you watch him wave at students and joke with Hidaka's crew like the deficit doesn't exist or like nobody even ran against him. With Ami gone and your own desk already cleared out, there's nobody left beside you to take notes. You pull a red pen out of your pocket anyway and circle the maintenance bids on the morning sheet. \"Nineteen percent over budget by November,\" you mutter to the empty room."
        );
    }

    if (takafujiState.flags["AmiDismissed"]) {
        if (code === "S1") html = html.replace(
            "Direct all scheduling and appeal requests through Chief of Staff Ami.",
            "Direct all scheduling and appeal requests through the Treasury Office."
        );

        if (code === "S2") html = html.replace(
            "Ami puts in a transfer back to Records rather than sit in a softer cabinet, and you sign it that afternoon.",
            "With Ami already gone from Treasury HQ, the remaining staff sign off on the revised blueprint without a word."
        );

        if (code === "SM") {
            html = html.replace(
                "Next to you, Ami pushes her glasses up, already jotting down General Affairs' unfunded promises on a yellow notepad.",
                "Even with Ami gone, your remaining staff are already lined up next to you with their notebooks out."
            );

            html = html.replace("\"Start with the maintenance bids,\" you tell her.", "\"Start with the maintenance bids,\" you tell your deputy.");
        }

        if (code === "SY") html = html.replace(
            "Back at HQ, Ami is already typing up an attack memo for Monday. You pull it off her desk and drop it into the bottom drawer. \"Keep the numbers ready,\" you tell her. \"But skip the speeches.\"",
            "With Ami's old guard gone from Treasury HQ, nobody is pushing you to sabotage him out of spite. You open a fresh notebook and start marking the first-month budget items Oojima will need to sign."
        );
    }

    if (code === "SY" && takafujiState.flags["DateRevealed"]) html = html.replace(
        "A little while later, you walk out to the crowd by Main Hall, go straight up to President-elect Oojima, and shake his hand in front of the cameras. \"The ledgers will be on your desk at eight tomorrow morning,\" you tell him, watching his smile freeze for half a second. \"Try not to bankrupt the school in your first month.\"",
        "A little while later, you walk out to the crowd by Main Hall, go straight up to President-elect Oojima, and shake his hand in front of the cameras. You keep a straight face even when he holds on a second longer than necessary. \"The ledgers will be on your desk at eight tomorrow morning,\" you tell him, watching him blink. \"Try not to bankrupt the school in your first month.\""
    );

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

    const yuukiOut  = takafujiState.Yuuki <= -50 || !!(takafujiState.nuked && takafujiState.nuked[1001]);
    let winCode     = "S1";

    if      (takafujiState.flags["DateRevealed"])                                                                               winCode = "S3";
    else if (takafujiState.Hazuki >= 2 || takafujiState.flags["hazukiReconciled"] || (!yuukiOut && takafujiState.Yuuki >= 3))   winCode = "S2";

    satsuki.fields.electoral_victory_message        = formatSatsukiEndingHtml(winCode);
    satsuki.fields.no_electoral_majority_message    = formatSatsukiEndingHtml("SY");
    satsuki.fields.electoral_loss_message           = formatSatsukiEndingHtml("SM");
}

function choiceAllowed(cond) {
    if (!cond) return true;
    const c = cond.trim();

    if (c === "Yuuki >= 3") return takafujiState.Yuuki >= 3;
    if (c === "Yuuki < 3")  return takafujiState.Yuuki <  3;

    return true;
}

function computeMoheijiHostility() {
    const AC    = takafujiState.answeredChoices || {};
    const F     = takafujiState.flags           || {};
    let score   = 0;

    if (AC["Q03-1"])                                                            score += 1;
    if (AC["Q11-1-2"])                                                          score += 1;
    if (AC["Q14-4"])                                                            score += 1;
    if (AC["Q18-1-1"] || AC["Q18-1-2"])                                         score += 1;
    if (F["MoheijiRumors"])                                                     score += 1;
    if ((Number(takafujiState.Moheiji) || 0) < 0)                               score += Math.abs(Number(takafujiState.Moheiji) || 0);
    if (getCandidatePopularShare(1003) < getCandidatePopularShare(1002) - 5)    score += 1;

    return score;
}

function evalSatsukiStatClause(clause) {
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

function evalSatsukiStatExpr(expr) {
    const orParts   = expr.split(/\s+or\s+/i);
    let sawAny      = false;

    for (const orPart of orParts) {
        const andParts  = orPart.split(/\s+and\s+/i);
        let andOk       = true;

        for (const raw of andParts) {
            const res = evalSatsukiStatClause(raw.trim());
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

        const mGate = c.match(/^\[(.+),\s*else\s*(\d+)%\]$/);

        if (mGate) {
            const expr      = mGate[1];
            const basePct   = parseInt(mGate[2], 10);
            let bestGap     = Infinity;
            const termRe    = /([A-Za-z]+)\s*>=\s*(-?\d+)/g;
            let tm;

            while ((tm = termRe.exec(expr)) !== null) {
                let statVal = Number(takafujiState[tm[1]]) || 0;
                if (qid === "Q22" && tm[1] === "Poise") statVal -= Math.floor(computeMoheijiHostility() / 2);

                const reqVal    = parseInt(tm[2],   10);
                const gap       = Math.max(0,       reqVal - statVal);

                if (gap < bestGap) bestGap = gap;
            }

            let prob;

            if      (qid === "Q17") prob = bestGap <= 0 ? 100 : Math.max(20, basePct - Math.max(0, bestGap - 1) * 10);
            else if (qid === "Q22") prob = bestGap <= 0 ? 100 : Math.max(15, 100 - bestGap * 15);
            else                    prob = bestGap <= 0 ? 100 : Math.max(25, basePct - Math.max(0, bestGap - 1) * 15);

            if (Math.random() * 100 < prob) return o;
            continue;
        }

        const mBracket = c.match(/^\[(.+)\]$/);

        if (mBracket && c !== "[Fail]") {
            const evalRes = evalSatsukiStatExpr(mBracket[1].trim());

            if (evalRes === true)   return o;
            if (evalRes === false)  continue;
        }

        if (c === "[Fail]") return o;
    }

    return outs[outs.length - 1];
}

function applyEffects(effects) {
    for (const eff of effects || []) {
        const {var: v, op, val} = eff;

        if (op === "ending") {
            const yuukiOut = takafujiState.Yuuki <= -50 || !!(takafujiState.nuked && takafujiState.nuked[1001]);
            takafujiState.forcedEnding = (val === "SX" && yuukiOut) ? "SM" : val;

            continue;
        }

        if (["Conservatives", "Ami", "Hazuki", "Yuuki", "Mouri", "Moheiji", "Staff", "Poise", "Clubs", "FinAid"].includes(v)) {
            let nextVal = op === "set" ? val : (takafujiState[v] || 0) + val;

            if (Object.prototype.hasOwnProperty.call(SATSUKI_STAT_CAPS, v)) nextVal = Math.min(SATSUKI_STAT_CAPS[v], nextVal);
            if (v === "Clubs" || v === "FinAid")                            nextVal = Math.max(-4, nextVal);

            takafujiState[v] = nextVal;
        }

        else if (v === "Poll"           && val <= -50) transferSatsukiEliminated    ([1002]);
        else if (v === "MoheijiPoll"    && val <= -50) zeroCandidate                (1003);
        else if (v === "YuukiPoll"      && val <= -50) transferSatsukiEliminated    ([1001]);
    }

    if (takafujiState.Ami <= -50 && takafujiState.flags)    takafujiState.flags["AmiDismissed"] = true;
    if (takafujiState.Yuuki <= -50)                         transferSatsukiEliminated([1001]);

    syncCandidateEndingMessages();
}

function transferSatsukiEliminated(elimPks) {
    const anger         = Math.max(0, (Number(takafujiState.Clubs) || 0) + (Number(takafujiState.FinAid) || 0));
    const satsukiBonus  = Math.max(-0.06, Math.min(0.06, (2 - anger) * 0.015));

    const transferMap = {
        1005: {
            1001: Math.max(0.05, +(0.58 - satsukiBonus * 0.6)   .toFixed(4)),
            1003: Math.max(0.05, +(0.28 - satsukiBonus * 0.4)   .toFixed(4)),
            1002: Math.max(0.05, +(0.14 + satsukiBonus)         .toFixed(4))
        },

        1004: {
            1001: Math.max(0.05, +(0.40 - satsukiBonus * 0.5)   .toFixed(4)),
            1002: Math.max(0.05, +(0.40 + satsukiBonus)         .toFixed(4)),
            1003: Math.max(0.05, +(0.20 - satsukiBonus * 0.5)   .toFixed(4))
        },

        1001: {
            1003: Math.max(0.10, +(0.75 - satsukiBonus)         .toFixed(4)),
            1002: Math.max(0.10, +(0.25 + satsukiBonus)         .toFixed(4))
        },

        1002: {
            1003: Math.max(0.20, +(0.58 - ((Number(takafujiState.Yuuki) || 0) >= 3 ? 0.14 : 0)).toFixed(4)),
            1001: Math.max(0.20, +(0.42 + ((Number(takafujiState.Yuuki) || 0) >= 3 ? 0.14 : 0)).toFixed(4))
        }
    };

    const precinctOverrides = {SC: {1004: {1001: 0.35, 1002: 0.50, 1003: 0.15}}};

    if (typeof window !== "undefined" && typeof window.takafujiTransferEliminatedVoters === "function") window.takafujiTransferEliminatedVoters(elimPks, transferMap, precinctOverrides);
    else                                                                                                for (const pk of elimPks) zeroCandidate(pk);
}

function nextSatsukiQuestionId(curQid, choiceIdx) {
    const F     = takafujiState.flags;
    const seq   = ["Q01","Q02","Q03","Q04","Q05","Q06","Q07","Q08","Q09","Q10"];
    const idx   = seq.indexOf(curQid);

    if (idx >= 0 && idx < seq.length - 1) return seq[idx + 1];

    if (curQid === "Q10")   return F["yuukiPrimaryOut"] ? "Q11-1" : "Q11";
    if (curQid === "Q11")   return choiceIdx === 1      ? "Q11-1" : "Q12";
    if (curQid === "Q11-1") return "Q12";
    if (curQid === "Q12")   return "Q13";
    if (curQid === "Q13")   return "Q14";
    if (curQid === "Q14")   return "Q15V";
    if (curQid === "Q15V")  return "Q15P";
    if (curQid === "Q15P")  return "Q16";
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

    if (curQid === "Q19") {
        if (F["DateRevealed"]) {
            if ((Number(takafujiState.Ami) || 0) >= 1 && (Number(takafujiState.Staff) || 0) >= 2) {
                F["LeakContained"] = true;
                return "Q20";
            }

            return "Q18-1-A-3";
        }

        if ((Number(takafujiState.Ami) || 0) <= -2) {
            F["PolicyLeak"] = true;
            return "Q18-1-A-3";
        }

        return "Q20";
    }

    if (curQid === "Q18-1-A-3") {
        if (choiceIdx === 1) {
            F["AmiDismissed"] = true;
            return "Q18-1-A-3-1";
        }

        return "Q20";
    }

    if (curQid === "Q18-1-A-3-1") {
        if (choiceIdx === 3) {
            takafujiState.forcedEnding = yuukiOut ? "SM" : "SX";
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

    const yuukiOut  = takafujiState.Yuuki <= -50        || !!takafujiState.nuked[1001];
    const F         = takafujiState.flags               || {};
    const AC        = takafujiState.answeredChoices     || {};
    const sLeading  = getCandidatePopularShare(1002)    >= Math.max(getCandidatePopularShare(1001), getCandidatePopularShare(1003));
    let promptText  = q.prompt;

    if (qid === "Q04"   && !AC["Q01-3"])            promptText = promptText.replace("Already late to your other meeting,",                      "Heading back to HQ,");
    if (qid === "Q05"   && !AC["Q01-3"])            promptText = promptText.replace("After your other meeting is done and you're back at HQ,",  "Once you're back at HQ,");
    if (qid === "Q08"   && !sLeading)               promptText = promptText.replace("hurt your current polling lead.",                          "cost you ground in a tightening race.");
    if (qid === "Q10"   && AC["Q06-2"])             promptText = "Your full budget breakdown finally dropped this morning, catching the AHW flat-footed with the actual cut list right as students head to the polls. " + promptText;
    if (qid === "Q11-1" && F["yuukiPrimaryOut"])    promptText = promptText.replace("Now that Yuuki has been disqualified,",                    "Now that Yuuki missed the 10% Primary cutoff,");

    if (qid === "Q16") {
        if (yuukiOut)                                                                           promptText = promptText.replace("Oboro, on a legitimately free period,", "someone from Moheiji's ranks, on a legitimately free period,");
        if ((Number(takafujiState.Staff) || 0) <= -1 || (Number(takafujiState.Ami) || 0) <= -1) promptText = "With HQ stretched thin and nerves fraying, " + promptText;
    }

    if (qid === "Q17" && !yuukiOut && takafujiState.Yuuki >= 3) promptText = promptText.replace(
        "\"Satsuki... Satsuki... Com'ere.\" Drunk and tired of the hostility, Hazuki calls you at midnight",
        "Not long after you get back from an off-campus evening in Ginji-cho (foreign pastries, Kopiko, and a surprisingly decent date with Yuuki), your phone rings. \"Satsuki... Satsuki... Com'ere.\" Drunk and tired of the hostility, Hazuki calls you at midnight"
    );

    if (qid === "Q18" && !yuukiOut && takafujiState.Yuuki >= 3) promptText = promptText.replace(
        "Who will you target with your first attack?",
        "Across the stage, Moheiji gives you a smug little wave that puts you on edge. Who will you target with your first attack?"
    );

    if (qid === "Q18-1" && yuukiOut) promptText = promptText.replace(
        "You turn your focus to Moheiji. What do you press him with?",
        "The Main Hall is buzzing for the two-way Runoff Debate. The moderator turns to you for your opening cross-examination of Moheiji. What do you press him with?"
    );

    if (qid === "Q19") {
        if (!sLeading)  promptText = promptText.replace("As the Head Treasurer and front-runner,",                                      "As Head Treasurer,");
        if (yuukiOut)   promptText = promptText.replace("Moheiji's PR people and Yuuki's clubmates are already working the reporters",  "Moheiji's PR people are already working the reporters");
    }

    if (qid === "Q18-1-A-3" && F["PolicyLeak"] && !F["DateRevealed"]) {
        promptText = "Audio of a heated argument between you and Ami has leaked to Asougi. She's clearly fed up with you abandoning Treasury's playbook, shouting that you're \"trying to catch the wind with a bag.\" With \"Treasury Civil War\" set for the morning papers, how do you respond?";
    }

    if (qid === "Q18-1-A-3-1" && F["PolicyLeak"] && !F["DateRevealed"]) {
        promptText = "Not long after, Asougi runs an exclusive edition claiming you've been cutting secret side deals behind Treasury's back. It's clearly a fabrication from Ami, bitter from her firing. Your remaining staff is in turmoil, pointing fingers at each other. What do you do about this?";
    }

    if (qid === "Q20" && F["LeakContained"]) promptText = "Despite the shock of your live confession, Ami kept Treasury HQ sealed tight without a single leak to the press. " + promptText;

    if (qid === "Q20" && yuukiOut) {
        promptText = promptText.replace("since the team was still busy campaigning around campus,", "since the club had already packed up for the night,");
        promptText = promptText.replace("a half-burned warning note found near the debris",         "a half-burned warning note and anonymous 80% Rule leaflets found near the debris");
    }

    if      (qid === "Q21" && !yuukiOut)    promptText = promptText.replace("runs a new piece implicating Chisato's father,", "runs a new piece on Yuuki's push to repeal the 80% Rule, implicating Chisato's father,");
    else if (qid === "Q21" && yuukiOut)     promptText = "Asougi catches wind of the 80% Rule fight and runs a piece on anonymous flyers accusing Treasury of protecting Takos' campus monopoly at students' expense. With students split on whether the store is ripping them off or keeping lunch affordable, everyone is waiting on the Head Treasurer's take.";

    if (qid === "Q23") {
        const yuukiWithdrawn    = takafujiState.Yuuki <= -50;
        const yuukiPrimaryOut   = !!F["yuukiPrimaryOut"];
        const yuukiForfeited    = !yuukiWithdrawn && !yuukiPrimaryOut && !!takafujiState.nuked[1001];

        if      (yuukiWithdrawn)    promptText = promptText.replace("The moderator hands you the mic, and the hall falls silent.", "The Main Hall is packed for the Final Presidential Address. After Moheiji wraps up his warm, crowd-pleasing remarks, the moderator hands you the mic, and the hall falls silent.");
        else if (yuukiPrimaryOut)   promptText = promptText.replace("The moderator hands you the mic, and the hall falls silent.", "With Oojima eliminated in the Primary and Moheiji wrapping up his remarks, the moderator hands you the mic, and the hall falls silent.");
        else if (yuukiForfeited)    promptText = promptText.replace("The moderator hands you the mic, and the hall falls silent.", "With Oojima formally disqualified under Clause 14-B and Moheiji wrapping up his remarks, the moderator hands you the mic, and the hall falls silent.");
        else                        promptText = promptText.replace("The moderator hands you the mic, and the hall falls silent.", "With the speaking-order swap approved and the moderator calling you to the podium early, the hall falls silent.");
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
    const validChoices              = q.choices.filter(ch => choiceAllowed(ch.cond));
    const isHidden                  = SATSUKI_HIDDEN_OUTCOME_QIDS.has(qid);

    for (const ch of validChoices) {
        const aPk           = takafujiState.nextAnswerPk++;
        const rawOut        = resolveOutcome(ch, qid);
        const previewOut    = {cond: rawOut.cond, feedback: rawOut.feedback || "", effects: (rawOut.effects || []).map(e => ({...e}))};
        let chText          = ch.text;

        if (qid === "Q04" && AC["Q02-1"] && ch.index === 2) {
            previewOut.effects.push({var: "Poise", op: "add", val: -1});
            previewOut.feedback = (previewOut.feedback || "").trim() + " Security takes fifteen minutes to send a single cadet. Mouri clearly remembers your morning quote.";
        }

        if (qid === "Q10" && AC["Q06-2"]) previewOut.effects.push({var: "YuukiPoll", op: "add", val: -1});

        if (qid === "Q11-1") {
            if (ch.index === 1 && (Number(takafujiState.Clubs) || 0) >= 4) {
                previewOut.effects.push({var: "Poll", op: "add", val: -2});

                previewOut.feedback = previewOut.feedback.replace(
                    "At least half the moderate club captains stop giving you death stares, though.",
                    "After your hardline stance on the Club Reform Plan, even moderate club captains wave your olive branch away."
                );
            }

            if (ch.index === 3 && F["yuukiPrimaryOut"]) previewOut.feedback = previewOut.feedback.replace("Post-Disqualification Yuuki Voters", "Post-Primary Yuuki Voters");
        }

        if (qid === "Q13" && (ch.index === 1 || ch.index === 2)) {
            if ((Number(takafujiState.Clubs) || 0) >= 6) {
                previewOut.effects.push({var: "Poll", op: "add", val: -1});
                previewOut.feedback = (previewOut.feedback || "").trim() + " Half the AHW balcony waves protest flyers over the railing as you finish.";
            } else if (AC["Q06-1"]) previewOut.feedback = (previewOut.feedback || "").trim() + " Having had a full week to read your manifesto, the AHW balcony comes armed with loud jeers.";
        }

        if (qid === "Q15P" && ch.index === 1 && (Number(takafujiState.FinAid) || 0) >= 4) {
            previewOut.effects.push({var: "Poll", op: "add", val: -1});

            previewOut.feedback = previewOut.feedback.replace(
                "A low hiss runs through the FinAid section.",
                "A low hiss runs through the FinAid section, and angry flyers go up across the entire left row before you finish speaking."
            );
        }

        if (qid === "Q18-1-A-3" && F["PolicyLeak"] && !F["DateRevealed"]) {
            if      (ch.index === 1) chText     = "Dismiss her immediately and release a statement on campaign discipline";
            else if (ch.index === 2) {
                chText                          = "Reframe the argument as healthy policy debate inside a big-tent campaign";
                previewOut.feedback             = "\"Strong leadership means listening to dissent without being ruled by it.\" It sounds a little robotic, though undecideds buy it.";
            } else if (ch.index === 3) chText   = "Issue a brief reminder that internal staff disagreements stay behind closed doors";
        }

        if (qid === "Q18-1-A-3-1") {
            if (F["PolicyLeak"] && !F["DateRevealed"] && ch.index === 2) {
                chText          = "Hold a press conference with your remaining deputies to debunk the claim and expose the leak";
                const staffOk   = (Number(takafujiState.Staff) || 0) >= 0;

                previewOut.feedback = staffOk
                    ? "Flanked by your senior deputies, you hand reporters the timestamped copy of Ami's P45. Asougi: \"Ex-Treasury aide caught fabricating smear.\""
                    : "Half your deputies are too rattled to stay on message, though the timestamped P45 still blunts the worst of Ami's smear.";

                previewOut.effects = staffOk
                    ? [{var: "Poise", op: "add", val: 2}, {var: "Optics", op: "add", val: -1}, {var: "Poll", op: "add", val: 2}, {var: "Staff", op: "add", val: 2}]
                    : [{var: "Poise", op: "add", val: 1}, {var: "Poll", op: "add", val: 1}];
            }

            if (ch.index === 3 && yuukiOut) previewOut.feedback = previewOut.feedback.replace("leave the Runoff to Moheiji and Yuuki.", "hand the Runoff to Moheiji unopposed.");
        }

        if (qid === "Q19") {
            if (ch.index === 1 && (Number(takafujiState.Staff) || 0) <= -1) {
                previewOut.effects.push({var: "Poll", op: "add", val: -1});
                previewOut.feedback = (previewOut.feedback || "").trim() + " One rattled junior drops a stack of budget sheets right in front of Asougi's camera.";
            }

            if ((ch.index === 2 || ch.index === 3) && (Number(takafujiState.Conservatives) || 0) <= 0) {
                previewOut.feedback = (previewOut.feedback || "").trim() + " Back at HQ, your traditional backers grumble that you've lost your edge.";
            }

            if      (yuukiOut           && ch.index === 3) previewOut.feedback = previewOut.feedback.replace("The morning papers all rake you over the coals for it.",          "By morning, Moheiji is all the papers want to talk about.");
            if      (F["DateRevealed"]  && ch.index === 4) previewOut.feedback = previewOut.feedback.replace("You take six questions from them and answer them flawlessly.",    "You take six questions from them about your surprise on-stage confession and answer them flawlessly.");
            else if (F["MoheijiRumors"] && ch.index === 4) previewOut.feedback = previewOut.feedback.replace("You take six questions from them and answer them flawlessly.",    "You take six questions from them about the rumors Moheiji raised and answer them flawlessly.");
        }

        if (qid === "Q20") {
            if (ch.index === 1 && AC["Q02-1"]) {
                previewOut.effects.push({var: "Poll", op: "add", val: -1});
                previewOut.feedback = (previewOut.feedback || "").trim() + " Mouri's office sends back a frosty one-line memo, clearly still holding a grudge over your resignation call.";
            }

            if (ch.index === 3) {
                if (yuukiOut) {previewOut.feedback = previewOut.feedback.replace(
                    "You bring them a small box of chocolates as a polite gesture, only for Yuuki to awkwardly hide it behind his back before Chisato sees it. Your staff grumble about lost hours, though Asougi prints you favorably in the evening runs.",
                    "You keep the visit brief, check that nobody's hurt, and tell Mifuyu that Treasury will fast-track their damage claim. Your staff grumble about lost hours, though Asougi prints you favorably in the evening runs."
                )} else if ((Number(takafujiState.Clubs) || 0) >= 5 && (Number(takafujiState.Yuuki) || 0) < 2) {
                    previewOut.effects.push({var: "Yuuki", op: "add", val: -3}, {var: "Poll", op: "add", val: -2});

                    previewOut.feedback = previewOut.feedback.replace(
                        "You bring them a small box of chocolates as a polite gesture, only for Yuuki to awkwardly hide it behind his back before Chisato sees it. Your staff grumble about lost hours, though Asougi prints you favorably in the evening runs.",
                        "Chisato blocks the doorway with her arms crossed, barely glancing at the box of chocolates in your hand before telling you to save the photo-op for someone whose clubroom you aren't trying to close."
                    );
                } else if (F["DateRevealed"]) previewOut.feedback = previewOut.feedback.replace("only for Yuuki to awkwardly hide it behind his back before Chisato sees it.", "and Yuuki gives you a sheepish grin as he quickly tucks the box behind his back before Chisato sees what's inside.");
            }
        }

        if (qid === "Q21" && ch.index === 1 && yuukiOut) previewOut.feedback = previewOut.feedback.replace("Satsuki, Yuuki, and Takos", "Satsuki and Takos");

        if (qid === "Q23") {
            if (ch.index === 1 && (Number(takafujiState.Conservatives) || 0) <= -1) {
                previewOut.effects.push({var: "Poll", op: "add", val: -2});

                previewOut.feedback = previewOut.feedback.replace(
                    "Halfway through, the middle rows start clapping before your own Treasury section can.",
                    "Halfway through, the middle rows start clapping while your own Treasury section sits on its hands, still sore over how much you softened the line."
                );
            }

            if (ch.index === 2 && !AC["Q07-1"]) previewOut.feedback = previewOut.feedback.replace("You bring back the 33-slide PowerPoint.", "You pull out a 33-slide PowerPoint.");

            if (ch.index === 3 && (Number(takafujiState.Hazuki) || 0) < 0 && !F["hazukiReconciled"]) {
                previewOut.effects.push({var: "Poise", op: "add", val: -2}, {var: "Poll", op: "add", val: -2});
                previewOut.feedback = (previewOut.feedback || "").trim() + " Your voice catches once on your family's name; reconciliation is still a long way off.";
            }
        }

        if (yuukiOut && (qid === "Q15V" || qid === "Q16" || qid === "Q20" || qid === "Q21")) previewOut.effects = previewOut.effects.filter(e => e.var !== "Yuuki");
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
            fields  : {answer: aPk, candidate: 1002, answer_feedback: previewOut.feedback}
        });

        if (!isHidden) pushSatsukiAnswerScores(aPk, qid, ch.index, previewOut.effects);
    }
}

cyoAdventure = function (a) {
    const pa = Array.isArray(campaignTrail_temp.player_answers) ? campaignTrail_temp.player_answers : [];
    if (pa.length && takafujiState.lastProcessedLen >= pa.length) return;

    const ansPk     = pa.length ? Number(pa[pa.length - 1]) : Number(a);
    const ansObj    = campaignTrail_temp.answers_json.find(x => Number(x.pk) === ansPk);

    const q = takafujiBank[takafujiState.currentQid];
    if (!q || !ansObj) return;

    takafujiState.lastProcessedLen = pa.length || (takafujiState.lastProcessedLen + 1);

    const choiceIdx = ansObj.fields._takafujiChoiceIndex || (q.choices.findIndex(ch => ch.text === ansObj.fields.description) + 1);
    const ch        = q.choices.find(c => c.index === choiceIdx) || q.choices[0];

    const outcome = ansObj.fields._takafujiResolvedOutcome || resolveOutcome(ch, takafujiState.currentQid);

    if (takafujiState.answeredQids)     takafujiState.answeredQids      [takafujiState.currentQid]                      = true;
    if (takafujiState.answeredChoices)  takafujiState.answeredChoices   [takafujiState.currentQid + "-" + choiceIdx]    = true;

    takafujiState.lastAnsweredQid = takafujiState.currentQid;

    if (
        takafujiState.currentQid === "Q20"                              &&
        choiceIdx === 3                                                 &&
        !(takafujiState.Yuuki <= -50 || !!takafujiState.nuked[1001])    &&
        (Number(takafujiState.Clubs) || 0) >= 5                         &&
        (Number(takafujiState.Yuuki) || 0) < 2
    ) takafujiState.flags["Q20Blocked"] = true;

    const q17Reconciled = takafujiState.currentQid === "Q17" && (
        (choiceIdx === 1 && outcome && outcome.cond !== "[Fail]") ||
        (choiceIdx === 3 && outcome && outcome.cond !== "[Hazuki < -3]")
    );

    if (q17Reconciled) takafujiState.flags["hazukiReconciled"] = true;

    const unlockAch = typeof window !== "undefined" && typeof window.takafujiUnlockAchievement === "function" ? window.takafujiUnlockAchievement : null;

    if (unlockAch) {
        if (takafujiState.currentQid === "Q09" && choiceIdx === 1)                                                  unlockAch("Degree in Marketing");
        if (takafujiState.currentQid === "Q11" && choiceIdx === 1)                                                  unlockAch("2AM Intruder");
        if (takafujiState.currentQid === "Q17" && choiceIdx === 3 && outcome && outcome.cond !== "[Hazuki < -3]")   unlockAch("Sponsored by BetterHelp");
    }

    if (ansObj.fields._takafujiHiddenOutcome) {
        pushSatsukiAnswerScores(ansPk, takafujiState.currentQid, choiceIdx, outcome.effects);
        if (typeof window !== "undefined" && typeof window.takafujiInvalidatePollCache === "function") window.takafujiInvalidatePollCache();
    }

    if (unlockAch && takafujiState.currentQid === "Q22" && choiceIdx === 1 && outcome && outcome.cond !== "[Fail]") unlockAch("Fair Fight");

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

    const curQObj   = campaignTrail_temp.questions_json && campaignTrail_temp.questions_json[takafujiState.slot];
    const qPrompt   = (curQObj  && curQObj  .fields     && curQObj  .fields.description) || q.prompt || "";
    const aText     = (ansObj   && ansObj   .fields     && ansObj   .fields.description) || "";
    const qDispNum  = takafujiState.slot + 1;
    const wasQ10    = takafujiState.currentQid === "Q10";

    if (!takafujiState.nuked[1001]) {
        if (typeof window !== "undefined" && typeof window.takafujiEnsureTimelineBaseline === "function") window.takafujiEnsureTimelineBaseline();

        const isPrePrimary  = /^Q0[1-9]$|^Q10$/.test(takafujiState.currentQid);
        const yuukiFactor   = isPrePrimary ? 1.108 : 1.019;

        for (const m of campaignTrail_temp.candidate_state_multiplier_json || []) {
            if (m && m.fields && m.fields.candidate === 1001 && m.fields.state_multiplier > 0) {
                m.fields.state_multiplier = +(m.fields.state_multiplier * yuukiFactor).toFixed(4);
            }
        }

        if (typeof window !== "undefined" && typeof window.takafujiInvalidatePollCache === "function") window.takafujiInvalidatePollCache();
    }

    if (typeof window !== "undefined" && typeof window.takafujiRecordTimelineStep === "function") {
        window.takafujiRecordTimelineStep({qNum: qDispNum, qid: takafujiState.currentQid, questionText: qPrompt, answerText: aText});
    }

    if (wasQ10) {
        const yuukiMissedPrimary = getCandidatePopularShare(1001) < 10;
        if (typeof window !== "undefined" && typeof window.takafujiRecordTransferPrimary === "function") window.takafujiRecordTransferPrimary(false, false);

        if (yuukiMissedPrimary) {
            takafujiState.flags["yuukiPrimaryOut"] = true;
            transferSatsukiEliminated([1001, 1004, 1005]);

            if (typeof window !== "undefined" && typeof window.takafujiRecordTimelineTransfer === "function") window.takafujiRecordTimelineTransfer({
                label   : "Primary → Runoff",
                detail  : "Yuuki, Ayame, and Other Independents missed the 10% cutoff; voters transfer to a 2-way Runoff between Satsuki and Moheiji"
            });
        } else {
            transferSatsukiEliminated([1004, 1005]);

            if (typeof window !== "undefined" && typeof window.takafujiRecordTimelineTransfer === "function") window.takafujiRecordTimelineTransfer({
                label   : "Primary → Runoff",
                detail  : "Ayame and Other Independents eliminated; voters transfer to the 3-way Runoff field"
            });
        }
    }

    const nextQid       =   nextSatsukiQuestionId(takafujiState.currentQid, choiceIdx);
    takafujiState.slot  +=  1;

    if (takafujiState.forcedEnding || !nextQid) {
        if (takafujiState.forcedEnding === "SX" && typeof window !== "undefined" && typeof window.takafujiSimulateRestOfElection === "function") {window.takafujiSimulateRestOfElection({
            mode            : "satsuki",
            playerPk        : 1002,
            remainingTurns  : 4,
            startQNum       : qDispNum,
            exitLabel       : "Withdrew",
            state           : takafujiState
        })}

        syncCandidateEndingMessages();

        campaignTrail_temp.global_parameter_json[0].fields.question_count = takafujiState.slot;
        if (typeof window !== "undefined" && typeof window.takafujiCloseTweetWindow === "function") window.takafujiCloseTweetWindow();

        return;
    }

    if (wasQ10 && typeof window !== "undefined" && typeof window.takafujiQueueVpPick === "function") {
        window.takafujiQueueVpPick({
            keys     : ["Ami"],
            heading : "Now that the Primary is complete, please select your running mate:"
        });
    } else if (takafujiState.vp === "Ami" && (takafujiState.Ami <= -50 || (takafujiState.flags && takafujiState.flags["AmiDismissed"]))) {
        if (typeof window !== "undefined" && typeof window.takafujiQueueVpPick === "function") {
            window.takafujiQueueVpPick({
                keys     : ["Kotone", "Saki", "Temari"],
                heading  : "Now that Ami has been dismissed, please select a replacement running mate:"
            });
        }
    }

    if (takafujiState.slot >= campaignTrail_temp.global_parameter_json[0].fields.question_count) campaignTrail_temp.global_parameter_json[0].fields.question_count = takafujiState.slot + 1;

    takafujiState.currentQid = nextQid;
    if (takafujiState.seenQids) takafujiState.seenQids[nextQid] = true;

    const wantVpSwap = nextQid === "Q15V";

    if (wantVpSwap !== Boolean(takafujiState.vpPhotosSwapped)) {
        const tmpImg                                = campaignTrail_temp.candidate_image_url;
        campaignTrail_temp.candidate_image_url      = campaignTrail_temp.running_mate_image_url;
        campaignTrail_temp.running_mate_image_url   = tmpImg;
        takafujiState.vpPhotosSwapped               = wantVpSwap;
    }

    injectQuestionIntoSlot(takafujiState.slot, nextQid);
    if (typeof window !== "undefined" && typeof window.takafujiRefreshTweetWindow === "function") window.takafujiRefreshTweetWindow();
};

if (typeof window !== "undefined") {
    window.takafujiSyncCYOA = function () {if (Array.isArray(campaignTrail_temp.player_answers) && campaignTrail_temp.player_answers.length > takafujiState.lastProcessedLen) cyoAdventure()};

    window.takafujiOnVpSelected = function () {
        syncCandidateEndingMessages();
        if (typeof window.takafujiRefreshTweetWindow === "function") window.takafujiRefreshTweetWindow();
    };
}

function resolveSatsukiEndingCode(overall_results) {
    if (takafujiState.forcedEnding && takafujiEndings[takafujiState.forcedEnding]) return takafujiState.forcedEnding;

    const sorted    = (overall_results || []).slice().sort((a, b) => (b.popular_votes || 0) - (a.popular_votes || 0));
    const winner    = sorted[0] ? sorted[0].candidate : 1002;
    const yuukiOut  = takafujiState.Yuuki <= -50 || !!(takafujiState.nuked && takafujiState.nuked[1001]);

    if (winner === 1002) {
        if      (takafujiState.flags["DateRevealed"])                                                                               return "S3";
        else if (takafujiState.Hazuki >= 2 || takafujiState.flags["hazukiReconciled"] || (!yuukiOut && takafujiState.Yuuki >= 3))   return "S2";
        else                                                                                                                        return "S1";
    } else if (winner === 1001) return "SY";

    return "SM";
}

function unlockSatsukiEndingAchievements(code, overall_results) {
    if (takafujiState.endingAchUnlocked) return;
    takafujiState.endingAchUnlocked = true;

    const unlock = typeof window !== "undefined" && typeof window.takafujiUnlockAchievement === "function" ? window.takafujiUnlockAchievement : null;
    if (!unlock) return;

    const isVeryEasy = Number(campaignTrail_temp.difficulty_level_id) === 1 || Number(campaignTrail_temp.difficulty_level_multiplier) >= 1.15;
    const isVeryHard = Number(campaignTrail_temp.difficulty_level_id) === 5 || Number(campaignTrail_temp.difficulty_level_multiplier) <= 0.85;

    if (code === "SX") {
        unlock("Cleared Her Desk");
        if (isVeryEasy) unlock("Participation Ribbon");

        return;
    }

    if (code === "SM" && takafujiState.nuked && takafujiState.nuked[1002]) {
        unlock("Cleared Her Desk");
        unlock("Six Dozen Dolphins");

        if (isVeryEasy) unlock("Participation Ribbon");
        return;
    }

    if (takafujiState.forcedEnding) return;
    if (code === "S3")              unlock("Public Disclosure");

    const sorted        = (overall_results || []).slice().sort((a, b) => (b.popular_votes || 0) - (a.popular_votes || 0));
    const totalV        = sorted.reduce((acc, r) => acc + (Number(r.popular_votes) || 0), 0);
    const won           = sorted[0] && Number(sorted[0].candidate) === 1002;
    const winPct        = totalV > 0 && sorted[0] ? ((Number(sorted[0].popular_votes) || 0) / totalV) * 100 : 0;
    const secPct        = totalV > 0 && sorted[1] ? ((Number(sorted[1].popular_votes) || 0) / totalV) * 100 : 0;
    const stateResults  = campaignTrail_temp.final_state_results || [];
    const ahState       = stateResults.find(s => Number(s.state) === 105);
    const ahTop         = ahState && Array.isArray(ahState.result) && ahState.result.length ? ahState.result.slice().sort((a, b) => (Number(b.votes) || 0) - (Number(a.votes) || 0))[0] : null;

    if (ahTop && Number(ahTop.candidate) === 1002 && (Number(ahTop.votes) || 0) > 0) unlock("Voted for the Cuts");

    const trState   = stateResults.find(s => Number(s.state) === 111);
    const trTop     = trState && Array.isArray(trState.result) && trState.result.length ? trState.result.slice().sort((a, b) => (Number(b.votes) || 0) - (Number(a.votes) || 0))[0] : null;

    if (trTop && Number(trTop.candidate) !== 1002 && (Number(trTop.votes) || 0) > 0) unlock("Den of Traitors");

    if (stateResults.length >= 19 && stateResults.every(st => {
        const top = Array.isArray(st.result) && st.result.length ? st.result.slice().sort((a, b) => (Number(b.votes) || 0) - (Number(a.votes) || 0))[0] : null;
        return top && Number(top.candidate) === 1002 && (Number(top.votes) || 0) > 0;
    })) unlock("19 for 19");

    if (won) {
        if (winPct >= (200 / 3))        unlock("Charter Rewrite");
        if ((winPct - secPct) < 0.5)    unlock("Margin of Error");
        if (isVeryHard)                 unlock("Overqualified");
    } else if (isVeryEasy)              unlock("Participation Ribbon");
}

function resolveSatsukiPersonalKey() {
    const F     = takafujiState.flags           || {};
    const yVal  = Number(takafujiState.Yuuki)   || 0;
    const hVal  = Number(takafujiState.Hazuki)  || 0;
    const aVal  = Number(takafujiState.Ami)     || 0;
    let yScore  = 0;

    if      (F["DateRevealed"]) yScore = 6;
    else if (yVal >= 5)         yScore = Math.min(6, yVal);

    let hScore = 0;

    if      (F["hazukiReconciled"]) hScore = 6;
    else if (hVal >= 2)             hScore = Math.min(6, hVal + 2);

    let aScore = 0;

    if (!F["AmiDismissed"] && aVal >= 4) aScore = Math.min(6, aVal);

    const candidates    = [{name: "Yuuki", score: yScore}, {name: "Hazuki", score: hScore}, {name: "Ami", score: aScore}];
    let best            = null;

    for (const c of candidates) if (c.score >= 3 && (!best || c.score > best.score)) best = c;
    if (!best) return "Satsuki/None";

    return "Satsuki/" + best.name;
}

function buildSatsukiEndingViews(code, overall_results) {
    const routeHtml = formatSatsukiEndingHtml(code);
    if (code === "XS") return {routeHtml: routeHtml, wikiHtml: "", relationHtml: ""};

    const vpItem    = (typeof TAKAFUJI_VP_DATA !== "undefined" && Array.isArray(TAKAFUJI_VP_DATA)) ? TAKAFUJI_VP_DATA.find(v => v.key === takafujiState.vp) : null;
    const vpDisplay = vpItem ? ((vpItem.first_name || "") + " " + (vpItem.last_name || "")).trim() : (takafujiState.vp || "Ami");

    const wikiHtml = (typeof window !== "undefined" && typeof window.takafujiBuildWikiSlide === "function") ? window.takafujiBuildWikiSlide({
        code            : code,
        mode            : "satsuki",
        state           : takafujiState,
        overall_results : overall_results,
        state_results   : campaignTrail_temp.final_state_results || [],
        vpDisplay       : vpDisplay
    }) : "";

    const relationHtml = (typeof window !== "undefined" && typeof window.takafujiBuildPersonalSlide === "function") ? window.takafujiBuildPersonalSlide(resolveSatsukiPersonalKey()) : "";
    return {routeHtml: routeHtml, wikiHtml: wikiHtml, relationHtml: relationHtml};
}

endingPicker = function (out, totv, aa, quickstats) {
    campaignTrail_temp.takafujiLastOverallResults = aa;
    if (typeof window !== "undefined" && typeof window.takafujiFinalizeTimeline === "function") window.takafujiFinalizeTimeline(aa);

    const code      = resolveSatsukiEndingCode(aa);
    const end       = takafujiEndings[code] || takafujiEndings["XS"];
    const views     = buildSatsukiEndingViews(code, aa);
    const html      = views.routeHtml || "";
    const sorted    = (aa || []).slice().sort((a, b) => (b.popular_votes || 0) - (a.popular_votes || 0));
    const winCand   = sorted[0] ? (campaignTrail_temp.candidate_json || []).find(c => c.pk === sorted[0].candidate) : null;

    if (typeof window !== "undefined" && typeof window.takafujiUnlockEnding === "function") window.takafujiUnlockEnding(code);
    unlockSatsukiEndingAchievements(code, aa);

    campaignTrail_temp.image    = (winCand && winCand.fields && winCand.fields.image_url) || campaignTrail_temp.candidate_image_url || "https://raw.githubusercontent.com/Frittutisna/Takafuji/main/Image/Election.png";
    campaignTrail_temp.header   = "<h3>" + end.title + "</h3>";
    campaignTrail_temp.pages    = [html];

    if (typeof window !== "undefined" && typeof window.takafujiSetEndingViews === "function") window.takafujiSetEndingViews(views, code);
    return html;
};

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

    window.takafujiIsVisitBlocked = function (abbr) {
        const AC = takafujiState.answeredChoices || {};

        if (abbr === "MD" || abbr === "GA" || abbr === "SC")    return true;
        if (abbr === "AH" && takafujiState.Clubs    >= 4)       return true;
        if (abbr === "FA" && takafujiState.FinAid   >= 3)       return true;
        if (abbr === "TK" && AC["Q21-3"])                       return true;

        return false;
    };

    window.takafujiGetEndingCode = function () {
        const res = (typeof campaignTrail_temp !== "undefined" && (campaignTrail_temp.takafujiLastOverallResults || campaignTrail_temp.final_overall_results)) || [];
        return resolveSatsukiEndingCode(res);
    };

    window.takafujiRenderEndingIfNeeded = function (frd) {
        if (!frd || frd.dataset.takafujiEndingDone) return;

        const res   = campaignTrail_temp.final_overall_results || campaignTrail_temp.takafujiLastOverallResults || [];
        const code  = resolveSatsukiEndingCode(res);

        const end = takafujiEndings[code] || takafujiEndings["XS"];
        if (!end) return;

        if (typeof window !== "undefined" && typeof window.takafujiUnlockEnding === "function") window.takafujiUnlockEnding(code);
        unlockSatsukiEndingAchievements(code, res);

        const views = buildSatsukiEndingViews(code, res);

        if (typeof window.takafujiSetEndingViews    === "function") window.takafujiSetEndingViews(views, code);
        if (frd.textContent.trim().length           <   20)         frd.innerHTML = views.routeHtml || "";
        if (typeof window.takafujiFinalizeTimeline  === "function") window.takafujiFinalizeTimeline(res);
        if (typeof window.takafujiApplyWinnerTheme  === "function") window.takafujiApplyWinnerTheme(res);

        frd.dataset.takafujiEndingDone = "1";
    };
}

syncCandidateEndingMessages();