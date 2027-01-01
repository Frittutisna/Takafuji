function takafujiTransferEliminatedVoters(eliminatedPks, transferMap, precinctOverrides) {
    if (typeof campaignTrail_temp === "undefined" || !Array.isArray(eliminatedPks) || !eliminatedPks.length) return;
    const ct = campaignTrail_temp;

    const elimList = eliminatedPks.map(Number).filter(function (pk) {return !(typeof takafujiState !== "undefined" && takafujiState && takafujiState.nuked && takafujiState.nuked[pk])});
    if (!elimList.length) return;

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
    const allCands      = [1001, 1002, 1003, 1004, 1005];
    const nukedMap      = (typeof takafujiState !== "undefined" && takafujiState && takafujiState.nuked) ? takafujiState.nuked : {};
    const gBoost        = {1001: 0, 1002: 0, 1003: 0, 1004: 0, 1005: 0};
    const sBoost        = {};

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

            if (wTotal <= 0) continue;

            for (const pair of validPairs) {
                const rPk       = pair[0];
                const share     = pair[1] / wTotal;
                deltaRaw[rPk]   = (deltaRaw[rPk] || 0) + eRaw * share;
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

if (typeof window !== "undefined") window.takafujiTransferEliminatedVoters = takafujiTransferEliminatedVoters;
