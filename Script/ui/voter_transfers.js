const takafujiTransferState = {
    opening         : null,
    primary         : null,
    elimPks         : [],
    elimWeights     : null,
    runoff          : null,
    hasRunoff       : false,
    endedAtPrimary  : false,
    finalized       : false,
    active          : false,
    selectedSt      : "ALL",
    hiddenNodes     : []
};

function trMakeEmptyCandMap() {return {1001: 0, 1002: 0, 1003: 0, 1004: 0, 1005: 0}}

function trCapturePrecinctSnapshot(useFinalState, overallFallback) {
    const ct        = typeof campaignTrail_temp !== "undefined" ? campaignTrail_temp : null;
    const allCands  = [1001, 1002, 1003, 1004, 1005];
    const byState   = {};
    const total     = trMakeEmptyCandMap();
    let grandTotal  = 0;

    if (!ct) return {byState: byState, total: total, grandTotal: 0};
    let stateRes = null;

    if (useFinalState && Array.isArray(ct.final_state_results) && ct.final_state_results.length) stateRes = ct.final_state_results;
    else if (!useFinalState) {
        const prevFinal = ct.final_overall_results;
        const prevState = ct.final_state_results;

        ct.final_overall_results    = null;
        ct.final_state_results      = null;

        try {if (typeof getCachedA2StateResults === "function") stateRes = getCachedA2StateResults()} catch (e) {}

        ct.final_overall_results    = prevFinal;
        ct.final_state_results      = prevState;
    }

    if (Array.isArray(stateRes) && stateRes.length) {
        for (const st of stateRes) {
            const stPk  = Number(st.state);
            const map   = trMakeEmptyCandMap();
            const rows  = st.result || st.results || [];

            for (const r of rows) {
                const pk = Number(r.candidate);
                if (!allCands.includes(pk)) continue;

                const v     =   Math.max(0, Number(r.votes || r.popular_votes) || 0);
                map[pk]     +=  v;
                total[pk]   +=  v;
                grandTotal  +=  v;
            }

            byState[stPk] = map;
        }
    }

    if (grandTotal <= 0 && Array.isArray(ct.states_json) && ct.states_json.length && typeof computeExactTctEntries === "function") {
        const prevFinal = ct.final_overall_results;
        const prevState = ct.final_state_results;

        if (!useFinalState) {
            ct.final_overall_results    = null;
            ct.final_state_results      = null;
        }

        for (const st of ct.states_json) {
            const stPk  = Number(st.pk);
            const pop   = Math.max(1, Number(st.fields && st.fields.popular_votes) || 1);
            const abbr  = st.fields && st.fields.abbr;
            const map   = trMakeEmptyCandMap();
            let entries = [];

            try {entries = computeExactTctEntries(abbr)} catch (e) {}

            let sumPct = 0;
            for (const e of entries) sumPct += Math.max(0, Number(e.pct) || 0);

            if (sumPct > 0) {
                for (const e of entries) {
                    const pk = Number(e.pk);
                    if (!allCands.includes(pk)) continue;

                    const v     =   pop * (Math.max(0, Number(e.pct) || 0) / sumPct);
                    map[pk]     +=  v;
                    total[pk]   +=  v;
                    grandTotal  +=  v;
                }
            }

            byState[stPk] = map;
        }

        if (!useFinalState) {
            ct.final_overall_results    = prevFinal;
            ct.final_state_results      = prevState;
        }
    }

    if (grandTotal <= 0 && Array.isArray(overallFallback) && overallFallback.length) {
        for (const r of overallFallback) {
            const pk = Number(r.candidate);
            if (!allCands.includes(pk)) continue;

            const v     =   Math.max(0, Number(r.popular_votes) || 0);
            total[pk]   +=  v;
            grandTotal  +=  v;
        }
    }

    return {byState: byState, total: total, grandTotal: grandTotal};
}

function takafujiRecordTransferOpening() {
    if (takafujiTransferState.opening) return takafujiTransferState.opening;
    takafujiTransferState.opening = trCapturePrecinctSnapshot(false, null);

    return takafujiTransferState.opening;
}

function takafujiRecordTransferPrimary(useFinalState, endedAtPrimary) {
    if (takafujiTransferState.primary) {
        if (endedAtPrimary) takafujiTransferState.endedAtPrimary = true;
        return takafujiTransferState.primary;
    }

    takafujiTransferState.primary = trCapturePrecinctSnapshot(Boolean(useFinalState), null);
    if (endedAtPrimary) takafujiTransferState.endedAtPrimary = true;

    return takafujiTransferState.primary;
}

function takafujiFinalizeTransfer(overallResults) {
    if (takafujiTransferState   .finalized) return;
    if (!takafujiTransferState  .opening)   takafujiTransferState.opening = trCapturePrecinctSnapshot(false, overallResults);

    const finalSnap = trCapturePrecinctSnapshot(true, overallResults);

    if (takafujiTransferState.hasRunoff) takafujiTransferState.runoff = finalSnap;
    else {
        if (!takafujiTransferState.primary) takafujiTransferState.primary = finalSnap;
        takafujiTransferState.runoff = null;
    }

    takafujiTransferState.finalized = true;
}

function takafujiTransferEliminatedVoters(eliminatedPks, transferMap, precinctOverrides) {
    if (typeof campaignTrail_temp === "undefined" || !Array.isArray(eliminatedPks) || !eliminatedPks.length) return;
    const ct = campaignTrail_temp;

    const elimList = eliminatedPks.map(Number).filter(function (pk) {return !(typeof takafujiState !== "undefined" && takafujiState && takafujiState.nuked && takafujiState.nuked[pk])});
    if (!elimList.length) return;

    if (!takafujiTransferState.primary) takafujiRecordTransferPrimary(false, false);
    const recordedWeights = {};

    const elimSet       = new Set(elimList);
    const states        = ct.states_json                        || [];
    const stateIssues   = ct.state_issue_score_json             || [];
    const candIssues    = ct.candidate_issue_score_json         || [];
    const rmIssues      = ct.running_mate_issue_score_json      || [];
    const mults         = ct.candidate_state_multiplier_json    || [];
    const ansIss        = ct.answer_score_issue_json            || [];
    const playerAns     = Array.isArray(ct.player_answers) ? ct.player_answers.map(Number) : [];
    const paSet         = new Set(playerAns);
    const playerPk      = Number(ct.candidate_id || (ct.candidate_last_name === "Satsuki" ? 1002 : 1001));
    const diffMult      = Math.max(0.1, Number(ct.difficulty_level_multiplier || 1));
    const rmMap         = {1001: 2001, 1002: 2002, 1003: 2003};

    if (ct.running_mate_id && (playerPk === 1001 || playerPk === 1002)) rmMap[playerPk] = Number(ct.running_mate_id);

    const allCands  = [1001, 1002, 1003, 1004, 1005];
    const nukedMap  = (typeof takafujiState !== "undefined" && takafujiState && takafujiState.nuked) ? takafujiState.nuked : {};
    const gBoost    = {1001: 0, 1002: 0, 1003: 0, 1004: 0, 1005: 0};
    const sBoost    = {};

    for (const sg of ct.answer_score_global_json || []) {
        const f = sg && sg.fields;
        if (f && Number(f.candidate) === playerPk && paSet.has(Number(f.answer))) gBoost[f.affected_candidate] = (gBoost[f.affected_candidate] || 0) + (Number(f.global_multiplier) || 0);
    }

    for (const ss of ct.answer_score_state_json || []) {
        const f = ss && ss.fields;

        if (f && Number(f.candidate) === playerPk && paSet.has(Number(f.answer))) {
            const k     = f.state + "|" + f.affected_candidate;
            sBoost[k]   = (sBoost[k] || 0) + (Number(f.state_multiplier) || 0);
        }
    }

    const cIssMap = {};

    for (const c of allCands) {
        cIssMap[c] = {};
        const rmPk = rmMap[c];

        for (const row of candIssues) {
            if (Number(row.fields.candidate) === c) {
                const iss   = row.fields.issue;
                let num     = 10 * row.fields.issue_score;
                let den     = 10;

                if (rmPk) {
                    const rmRow = rmIssues.find(function (r) {return Number(r.fields.candidate) === rmPk && r.fields.issue === iss});

                    if (rmRow) {
                        num += 3 * rmRow.fields.issue_score;
                        den += 3;
                    }
                }

                if (c === playerPk && playerAns.length) {
                    for (const ansPk of playerAns) {
                        for (const ai of ansIss) {
                            if (Number(ai.fields.answer) === ansPk && ai.fields.issue === iss) {
                                const imp = Number(ai.fields.issue_importance || 0);

                                num += Number(ai.fields.issue_score || 0) * imp;
                                den += imp;
                            }
                        }
                    }
                }

                cIssMap[c][iss] = den > 0 ? num / den : 0;
            }
        }
    }

    const multIndex = new Map();
    for (const m of mults) if (m && m.fields) multIndex.set(m.fields.state + "|" + m.fields.candidate, m);

    const overrides = precinctOverrides || {};

    for (const st of states) {
        const stPk  = st.pk;
        const abbr  = st.fields && st.fields.abbr;
        const sIss  = stateIssues   .filter(function (r)        {return r.fields.state === stPk});
        const wSum  = sIss          .reduce(function (acc, r)   {return acc + (r.fields.weight || 1)}, 0) || 1;
        const align = {};
        const gMult = {};
        const dMult = {};
        const raw   = {};

        for (const c of allCands) {
            if (nukedMap[c]) {
                align[c]    = 1;
                gMult[c]    = 1;
                dMult[c]    = 1;
                raw[c]      = 0;
                continue;
            }

            let dist2 = 0;

            for (const r of sIss) {
                const cSc   =   (cIssMap[c] && cIssMap[c][r.fields.issue] != null) ? cIssMap[c][r.fields.issue] : 0;
                const d     =   r.fields.state_issue_score - cSc;
                dist2       +=  (r.fields.weight || 1) * d * d;
            }

            const al    = Math.exp(-1.125 * (dist2 / wSum));
            const gCum  = gBoost[c] || 0;
            const gm    = Math.max(0.15, (c === playerPk && gCum < -0.4) ? 0.6 : (1 + gCum));
            const dm    = c === playerPk ? diffMult : 1;
            const mRow  = multIndex.get(stPk + "|" + c);
            const baseM = mRow ? Math.max(0, Number(mRow.fields.state_multiplier) || 0) : 0;
            const mVal  = Math.max(0, (baseM * gm + (sBoost[stPk + "|" + c] || 0)) * dm);
            align   [c] = Math.max(0.05, al);
            gMult   [c] = gm;
            dMult   [c] = dm;
            raw     [c] = mVal * al;
        }

        const deltaRaw      = {};
        const stOverride    = overrides[abbr] || overrides[stPk] || overrides[String(stPk)] || null;

        for (const ePk of elimList) {
            const eRaw = raw[ePk] || 0;
            if (eRaw <= 0) continue;

            const rawWeights    = (stOverride && stOverride[ePk]) || (transferMap && transferMap[ePk]) || null;
            const validPairs    = [];
            let wTotal          = 0;

            if (rawWeights) {
                for (const k in rawWeights) {
                    const rPk   = Number(k);
                    const w     = Math.max(0, Number(rawWeights[k]) || 0);

                    if (w > 0 && !elimSet.has(rPk) && !nukedMap[rPk]) {
                        validPairs.push([rPk, w]);
                        wTotal += w;
                    }
                }
            }

            if (wTotal <= 0)                    continue;
            if (!recordedWeights[stPk])         recordedWeights[stPk]       = {};
            if (!recordedWeights[stPk][ePk])    recordedWeights[stPk][ePk]  = {};

            for (const pair of validPairs) {
                const rPk                       = pair[0];
                const share                     = pair[1] / wTotal;
                deltaRaw[rPk]                   = (deltaRaw[rPk] || 0) + eRaw * share;
                recordedWeights[stPk][ePk][rPk] = share;
            }
        }

        for (const k in deltaRaw) {
            const rPk   = Number(k);
            const dRaw  = deltaRaw[k];
            const mRow  = multIndex.get(stPk + "|" + rPk);

            if (!mRow || dRaw <= 0) continue;

            const denom                     = align[rPk] * gMult[rPk] * dMult[rPk];
            const dBaseMult                 = denom > 0 ? (dRaw / denom) : 0;
            mRow.fields.state_multiplier    = Math.max(0.00001, +(Number(mRow.fields.state_multiplier || 0) + dBaseMult).toFixed(4));
        }
    }

    const prevElims = Array.isArray(takafujiTransferState.elimPks) ? takafujiTransferState.elimPks.slice() : [];
    for (const pk of elimList) if (!prevElims.includes(pk)) prevElims.push(pk);

    const prevWeights = (takafujiTransferState.elimWeights && typeof takafujiTransferState.elimWeights === "object") ? takafujiTransferState.elimWeights : {};

    for (const stKey in recordedWeights) {
        if (!Object.prototype.hasOwnProperty.call(recordedWeights, stKey))  continue;
        if (!prevWeights[stKey])                                            prevWeights[stKey] = {};

        for (const eKey in recordedWeights[stKey]) {
            if (!Object.prototype.hasOwnProperty.call(recordedWeights[stKey], eKey)) continue;
            prevWeights[stKey][eKey] = recordedWeights[stKey][eKey];
        }
    }

    takafujiTransferState.elimPks       = prevElims;
    takafujiTransferState.elimWeights   = prevWeights;
    takafujiTransferState.hasRunoff     = true;

    for (const ePk of elimList) {
        if (typeof takafujiState !== "undefined" && takafujiState && takafujiState.nuked) takafujiState.nuked[ePk] = true;
        for (const m of mults) if (m && m.fields && Number(m.fields.candidate) === ePk) m.fields.state_multiplier = 0;

        if (Array.isArray(ct.answer_score_global_json)) {
            for (const sg of ct.answer_score_global_json) {
                if (sg && sg.fields && Number(sg.fields.affected_candidate) === ePk) sg.fields.global_multiplier = 0;
            }
        }

        if (Array.isArray(ct.answer_score_state_json)) {
            for (const ss of ct.answer_score_state_json) {
                if (ss && ss.fields && Number(ss.fields.affected_candidate) === ePk) ss.fields.state_multiplier = 0;
            }
        }
    }

    if (typeof window !== "undefined" && typeof window.takafujiInvalidatePollCache === "function") window.takafujiInvalidatePollCache();
}

if (typeof window !== "undefined") {
    window.takafujiTransferEliminatedVoters = takafujiTransferEliminatedVoters;
    window.takafujiRecordTransferOpening    = takafujiRecordTransferOpening;
    window.takafujiRecordTransferPrimary    = takafujiRecordTransferPrimary;
    window.takafujiFinalizeTransfer         = takafujiFinalizeTransfer;
    window.takafujiGetTransferState         = function () {return takafujiTransferState};
}
