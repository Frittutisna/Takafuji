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
    Clubs               : 0,
    FinAid              : 0,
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
    nextSiPk            : 80000,
    nextSsPk            : 90000
};

const ISSUE_KEY_TO_PK               = {Clubs: 501, FinAid: 502, Gov: 503, Econ: 504, Optics: 505};
const SATSUKI_BASE_MULT             = {1002: 1.52, 1003: 1.06, 1001: 0.68};
const SATSUKI_STATE_VARS            = new Set(["Hazuki", "Yuuki", "Staff", "Poise", "Clubs", "FinAid"]);
const SATSUKI_STAT_CAPS             = {Poise: 6, Staff: 8, Hazuki: 6, Yuuki: 8};
const SATSUKI_HIDDEN_OUTCOME_QIDS   = new Set(["Q10", "Q22"]);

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
                    issue_score         : Math.max(-1, Math.min(1, +(eff.val * 0.25)    .toFixed(3))),
                    issue_importance    : Math.min( 3, +(Math.abs(eff.val) * 0.6)       .toFixed(2))
                }
            });
        }
    }
}

function formatVarChanges(effects) {
    const out = [];

    for (const eff of effects || []) {
        const {var: v, op, val} = eff;

        if (op === "ending")out.push({var: "Ending", change: "= " + val});
        else if (SATSUKI_STATE_VARS.has(v)) {
            if      (op === "set") out.push({var: v, change: "= " + val});
            else if (op === "add") out.push({var: v, change: (val >= 0 ? "+" : "") + val});
        }
    }

    return out;
}

function computeSatsukiAnswerScores(qid, choiceIdx, effects) {
    const globals   = [];
    const states    = [];

    for (const eff of effects || []) {
        const {var: v, op, val} = eff;
        if (op !== "add") continue;

        if (v === "Clubs") {
            states.push({cand: 1002, state: 105, delta: +(val > 0 ? (-0.18 * val) : (-0.14 * val)).toFixed(4)});
            if (val > 0 && !takafujiState.nuked[1001]) globals.push({cand: 1001, mult: +((val * 0.022) / SATSUKI_BASE_MULT[1001]).toFixed(4)});
        } else if (v === "FinAid") {
            states.push({cand: 1002, state: 115, delta: +(val > 0 ? (-0.22 * val) : (-0.16 * val)).toFixed(4)});
            if (val > 0 && !takafujiState.nuked[1001]) globals.push({cand: 1001, mult: +((val * 0.018) / SATSUKI_BASE_MULT[1001]).toFixed(4)});
        } else if (v === "Poll" && val > -50 && !takafujiState.nuked[1002]) {
            const staffClamped  = Math.max(-10, Math.min(10, Number(takafujiState.Staff) || 0));
            const staffMult     = val > 0 ? (1 + staffClamped * 0.03) : (1 - staffClamped * 0.02);
            const delta         = val * (val > 0 ? 0.008 : 0.050) * staffMult;

            globals.push({cand: 1002, mult: +(delta / SATSUKI_BASE_MULT[1002]).toFixed(4)});
        } else if (v === "MoheijiPoll" && val > -50 && !takafujiState.nuked[1003]) {
            const delta = val * (val > 0 ? 0.035 : 0.026);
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
    } else if (qid === "Q18-1-A-3") {
        if (choiceIdx === 1) {
            states.push({cand: 1002, state: 118, delta: -0.15});
            states.push({cand: 1002, state: 119, delta:  0.25});
        } else if (choiceIdx === 2) {
            states.push({cand: 1002, state: 118, delta:  0.10});
            states.push({cand: 1002, state: 119, delta:  0.15});
        } else if (choiceIdx === 3) {
            states.push({cand: 1002, state: 119, delta: -0.25});
        }
    } else if (qid === "Q18-1-A-3-1" && choiceIdx === 2) {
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

    return {
        globals : globals.filter(g => g.mult !== 0 && !takafujiState.nuked[g.cand]),
        states  : states .filter(s => s.delta !== 0 && !takafujiState.nuked[s.cand])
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

    const rmMap     = {1001: 2001, 1002: 2002, 1003: 2003};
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

    let html = end.html;

    if (code === "S2") {
        if (takafujiState.Yuuki < 3) html = html.replace(
            "Even Yuuki stops by the Student Council hallway with a revised club charter, offering a crooked grin before heading downstairs.",
            "Even skeptical club officers stop by the Student Council hallway with revised charters, offering a brief nod before heading downstairs."
        );

        if (takafujiState.Hazuki < 2 && !(takafujiState.flags && takafujiState.flags["hazukiReconciled"])) html = html.replace(
            "<p>Later that evening, someone knocks once at your door. Hazuki steps inside holding a battered thermos of hot tea, her usual barbed tone absent for once. She sets two paper cups beside your ledger and opens the curtain. \"You're going to ruin your eyes reading in this light, Satsuki.\"</p>",
            "<p>Later that evening, the hallway outside your office goes quiet. Hazuki hasn't stopped by since the Primary. Down in the courtyard, the last of the clubroom lights click off one by one.</p>"
        );
    }

    if (code === "S3" && !takafujiState.flags["AmiDismissed"]) {
        html = html.replace(
            "still replaying the live confession and Ami's fallout.",
            "still replaying the live confession and the leaked backstage argument."
        );

        html = html.replace(
            "The coalition didn't crack, and by Monday, the new desk is staffed with people who give straight answers instead of spin.",
            "The coalition didn't crack, and by Monday, Treasury is back to business without missing a beat."
        );
    }

    if (code === "SX" && (takafujiState.Yuuki <= -50 || !!(takafujiState.nuked && takafujiState.nuked[1001]))) {
        html = html.replace(
            "Outside, the hallways buzz as pollsters scramble to model a two-way Runoff between Moheiji and Yuuki.",
            "With Yuuki already out of the race, your withdrawal leaves Moheiji unopposed, handing General Affairs the Presidency by default."
        );

        if (takafujiState.Yuuki <= -50) html = html.replace(
            "Your phone lights up on the desk: one message from Yuuki asking if you're alright, and another from Hazuki.",
            "Your phone lights up on the desk with a single message from Hazuki."
        );
    }

    if (takafujiState.flags["AmiDismissed"]) {
        if (code === "SM") {
            html = html.replace(
                "Beside you, Ami adjusts her glasses, already listing General Affairs' uncosted promises on a yellow pad.",
                "Even after dismissing Ami and rebuilding your inner circle from scratch, your remaining staff falls into step beside you."
            );

            html = html.replace("\"Start with the maintenance bids,\" you tell her.", "\"Start with the maintenance bids,\" you tell your deputy.");
        }

        if (code === "SY") html = html.replace(
            "Back at Treasury HQ, Ami is already drafting an aggressive opposition memo. You take it from her desk and slide it in the bottom drawer. \"Keep the numbers ready,\" you tell her. \"Leave the speeches out of it.\"",
            "With Ami's old guard gone from Treasury HQ, nobody is pushing you to sabotage him out of spite. You open a fresh notebook and start marking the first-month budget items Oojima will need to sign."
        );
    }

    if (code === "SY" && takafujiState.flags["DateRevealed"]) html = html.replace(
        "Ten minutes later, you walk out to the crowd outside the Main Hall, step up to President-elect Oojima, and offer him a clean handshake in front of the cameras. \"The ledgers will be on your desk by eight tomorrow morning,\" you tell him, watching his smile stiffen for half a second. \"Try not to bankrupt the school in your first month.\"",
        "Ten minutes later, you walk out to the crowd outside the Main Hall, step up to President-elect Oojima, and offer him a formal handshake in front of the cameras. You keep your expression strictly businesslike even as he gives your fingers a quick squeeze. \"The ledgers will be on your desk by eight tomorrow morning,\" you tell him, catching the sheepish grin behind his stiffened smile. \"Try not to bankrupt the school in your first month.\""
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

    if (c === "Yuuki >= 3") return takafujiState.Yuuki >= 3;
    if (c === "Yuuki < 3")  return takafujiState.Yuuki <  3;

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

        if (!c)                                                                                     return o;
        if (c === "[Poise >= 2]"            && takafujiState.Poise  >= 2)                           return o;
        if (c === "[Poise < 2]"             && takafujiState.Poise  <  2)                           return o;
        if (c === "[Poise >= 4]"            && takafujiState.Poise  >= 4)                           return o;
        if (c === "[Poise < 4]"             && takafujiState.Poise  <  4)                           return o;
        if (c === "[Poise >= 6, else 50%]"  && (takafujiState.Poise >= 6 || Math.random() < 0.5))   return o;
        if (c === "[Fail]")                                                                         return o;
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

        if (["Hazuki", "Yuuki", "Staff", "Poise", "Clubs", "FinAid"].includes(v)) {
            let nextVal = op === "set" ? val : (takafujiState[v] || 0) + val;
            if (Object.prototype.hasOwnProperty.call(SATSUKI_STAT_CAPS, v)) nextVal = Math.min(SATSUKI_STAT_CAPS[v], nextVal);
            takafujiState[v] = nextVal;
        }

        else if (v === "Poll"           && val <= -50) zeroCandidate(1002);
        else if (v === "MoheijiPoll"    && val <= -50) zeroCandidate(1003);
        else if (v === "YuukiPoll"      && val <= -50) zeroCandidate(1001);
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

    const yuukiOut  = takafujiState.Yuuki <= -50        || !!takafujiState.nuked[1001];
    const F         = takafujiState.flags               || {};
    const AC        = takafujiState.answeredChoices     || {};
    const sLeading  = getCandidatePopularShare(1002)    >= Math.max(getCandidatePopularShare(1001), getCandidatePopularShare(1003));
    let promptText  = q.prompt;

    if (qid === "Q05" && !AC["Q01-3"])  promptText = promptText.replace("You're late to your other meeting. After that's done and you're back at HQ,",  "Once you're back at HQ,");
    if (qid === "Q08" && !sLeading)     promptText = promptText.replace("hurt your current polling lead.",                                              "cost you ground in a tightening race.");
    if (qid === "Q16" && yuukiOut)      promptText = promptText.replace("Oboro, on a legitimately free period,",                                        "someone from Moheiji's ranks, on a legitimately free period,");

    if (qid === "Q17" && !yuukiOut && takafujiState.Yuuki >= 3) promptText = promptText.replace(
        "\"Satsuki... Satsuki... Com'ere.\" Drunk and tired of the hostility, Hazuki calls you at midnight",
        "Not long after you get back from an off-campus evening in Ginji-cho (foreign pastries, Kopiko, and a surprisingly decent date with Yuuki), your phone rings. \"Satsuki... Satsuki... Com'ere.\" Drunk and tired of the hostility, Hazuki calls you at midnight"
    );

    if (qid === "Q18" && !yuukiOut && takafujiState.Yuuki >= 3) promptText = promptText.replace(
        "Who will you target with your first attack?",
        "Across the stage, Moheiji gives you a smug little wave that puts you on edge. Who will you target with your first attack?"
    );

    if (qid === "Q19") {
        if (!sLeading)  promptText = promptText.replace("As the Head Treasurer and front-runner,",                                      "As Head Treasurer,");
        if (yuukiOut)   promptText = promptText.replace("Moheiji's PR people and Yuuki's clubmates are already working the reporters",  "Moheiji's PR people are already working the reporters");
    }

    if      (qid === "Q20" && yuukiOut)     promptText = promptText.replace("since the team was still busy campaigning around campus,", "since the club had already packed up for the night,");
    if      (qid === "Q21" && !yuukiOut)    promptText = promptText.replace("pivots into a new scandal implicating Chisato's father,",  "pivots into Yuuki's push to repeal the 80% Rule and a new scandal implicating Chisato's father,");
    else if (qid === "Q21" && yuukiOut)     promptText = "With campus vendor contracts drawing fresh scrutiny over the 80% Rule, Asougi pivots to a new rumor: anonymous flyers accusing your Treasury of propping up Takos' campus monopoly at the expense of student budgets. With students arguing over whether the store's contract is fair or indispensable, they're looking to you for a clear stance on campus vendors.";

    if (qid === "Q23") {
        const yuukiWithdrawn = takafujiState.Yuuki <= -50;
        const yuukiForfeited = !yuukiWithdrawn && !!takafujiState.nuked[1001];

        if      (yuukiWithdrawn)    promptText = promptText.replace("The moderator hands you the mic, and the hall falls silent.", "The Main Hall is packed for the Final Presidential Address. After Moheiji wraps up his warm, crowd-pleasing remarks, the moderator hands you the mic, and the hall falls silent.");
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
        const rawOut        = isHidden ? {cond: "", feedback: "", effects: []} : resolveOutcome(ch);
        const previewOut    = {cond: rawOut.cond, feedback: rawOut.feedback || "", effects: rawOut.effects || []};
        let chText          = ch.text;

        if (qid === "Q19") {
            if      (yuukiOut           && ch.index === 3) previewOut.feedback = previewOut.feedback.replace("The morning papers all rake you over the coals for it.",      "By morning, Moheiji is all the papers want to talk about.");
            if      (F["DateRevealed"]  && ch.index === 4) previewOut.feedback = previewOut.feedback.replace("You take six questions from her and answer them flawlessly.", "You take six questions from her about your surprise on-stage confession and answer them flawlessly.");
            else if (F["MoheijiRumors"] && ch.index === 4) previewOut.feedback = previewOut.feedback.replace("You take six questions from her and answer them flawlessly.", "You take six questions from her about the rumors Moheiji raised and answer them flawlessly.");
        }

        if (qid === "Q20" && ch.index === 3) {
            if (yuukiOut) {previewOut.feedback = previewOut.feedback.replace(
                "You bring them a small box of chocolates as a polite gesture, only for Yuuki to awkwardly hide it behind his back before Chisato sees it. Your staff grumble about lost hours, though Asougi prints you favorably in the evening runs.",
                "You keep the visit brief, check that nobody's hurt, and tell Mifuyu that Treasury will fast-track their damage claim. Your staff grumble about lost hours, though Asougi prints you favorably in the evening runs."
            )} else if (F["DateRevealed"]) previewOut.feedback = previewOut.feedback.replace("only for Yuuki to awkwardly hide it behind his back before Chisato sees it.", "and Yuuki gives you a sheepish grin as he quickly tucks the box behind his back before Chisato sees what's inside.");
        }

        if (qid === "Q21" && ch.index === 1 && yuukiOut)        previewOut.feedback = previewOut.feedback.replace("Satsuki, Yuuki, and Takos",                  "Satsuki and Takos");
        if (qid === "Q23" && ch.index === 2 && !AC["Q07-1"])    previewOut.feedback = previewOut.feedback.replace("You bring back the 33-slide PowerPoint.",    "You pull out a 33-slide PowerPoint.");

        campaignTrail_temp.answers_json.push({
            model   : "campaign_trail.answer",
            pk      : aPk,
            fields  : {
                question                    : qPk,
                description                 : chText,
                _takafujiChoiceIndex        : ch.index,
                _takafujiHiddenOutcome      : isHidden,
                _takafujiResolvedOutcome    : isHidden ? null   : previewOut,
                _takafujiVarChanges         : isHidden ? []     : formatVarChanges(previewOut.effects)
            }
        });

        if (!isHidden) {
            if ((previewOut.feedback || "").trim()) campaignTrail_temp.answer_feedback_json.push({
                model   : "campaign_trail.answer_feedback",
                pk      : takafujiState.nextFbPk++,
                fields  : {answer: aPk, candidate: 1002, answer_feedback: previewOut.feedback}
            });

            pushSatsukiAnswerScores(aPk, qid, ch.index, previewOut.effects);
        }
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

if (typeof window !== "undefined") window.takafujiSyncCYOA = function () {if (Array.isArray(campaignTrail_temp.player_answers) && campaignTrail_temp.player_answers.length > takafujiState.lastProcessedLen) cyoAdventure()};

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

endingPicker = function (out, totv, aa, quickstats) {
    campaignTrail_temp.takafujiLastOverallResults = aa;

    const code      = resolveSatsukiEndingCode(aa);
    const end       = takafujiEndings[code] || takafujiEndings["XS"];
    const html      = formatSatsukiEndingHtml(code);
    const sorted    = (aa || []).slice().sort((a, b) => (b.popular_votes || 0) - (a.popular_votes || 0));
    const winCand   = sorted[0] ? (campaignTrail_temp.candidate_json || []).find(c => c.pk === sorted[0].candidate) : null;

    unlockSatsukiEndingAchievements(code, aa);

    campaignTrail_temp.image    = (winCand && winCand.fields && winCand.fields.image_url) || campaignTrail_temp.candidate_image_url || "https://raw.githubusercontent.com/Frittutisna/Takafuji/main/Image/Election.png";
    campaignTrail_temp.header   = "<h3>" + end.title + "</h3>";
    campaignTrail_temp.pages    = [html];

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

        const code = resolveSatsukiEndingCode(campaignTrail_temp.final_overall_results || []);

        const end = takafujiEndings[code] || takafujiEndings["XS"];
        if (!end) return;

        unlockSatsukiEndingAchievements(code, campaignTrail_temp.final_overall_results || []);

        if (frd.textContent.trim().length < 20)                     frd.innerHTML = formatSatsukiEndingHtml(code);
        if (typeof window.takafujiApplyWinnerTheme === "function")  window.takafujiApplyWinnerTheme(campaignTrail_temp.final_overall_results || []);

        frd.dataset.takafujiEndingDone = "1";
    };
}

syncCandidateEndingMessages();