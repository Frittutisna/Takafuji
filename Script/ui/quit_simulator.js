function takafujiSimulateRestOfElection(opts) {
    if (!opts || typeof campaignTrail_temp === "undefined") return;

    const ct        = campaignTrail_temp;
    const mults     = Array.isArray(ct.candidate_state_multiplier_json)     ? ct.candidate_state_multiplier_json    : [];
    const states    = Array.isArray(ct.states_json)                         ? ct.states_json                        : [];
    const playerPk  = Number(opts.playerPk) || 0;
    const st        = opts.state || (typeof takafujiState !== "undefined"   ? takafujiState                         : null);
    const nuked     = (st && st.nuked)                                      ? st.nuked                              : {};
    const turns     = Math.max(0, Math.round(Number(opts.remainingTurns) || 0));

    if (turns <= 0 || !mults.length) return;

    const survivors = [1001, 1002, 1003, 1004, 1005].filter(function (pk) {
        if (pk === playerPk || nuked[pk]) return false;
        return mults.some(function (m) {return m && m.fields && Number(m.fields.candidate) === pk && Number(m.fields.state_multiplier) > 0.0001});
    });

    if (survivors.length <= 1) return;

    const statePks = states.map(function (s) {return Number(s.pk)}).filter(function (pk) {return isFinite(pk)});
    const momentum = {};

    survivors.forEach(function (pk) {
        let bias = (Math.random() - 0.5) * 0.014;

        if (opts.mode === "satsuki" && st) {
            const anger = (Number(st.Clubs) || 0) + (Number(st.FinAid) || 0);

            if (pk === 1001) bias += Math.max(-0.006, Math.min(0.008, anger                         * 0.0012));
            if (pk === 1003) bias += Math.max(-0.006, Math.min(0.008, -(Number(st.Moheiji) || 0)    * 0.001));
        } else if (opts.mode === "yuuki" && st) {
            if (pk === 1003 && st.Route === "E")                    bias += 0.004;
            if (pk === 1002 && (Number(st.Satsuki) || 0) <= -50)    bias += 0.002;
        }

        momentum[pk] = bias;
    });

    const startQNum = Math.max(1, Number(opts.startQNum) || 1);

    if (typeof window !== "undefined" && typeof window.takafujiMarkTimelineExit === "function" && opts.exitLabel) window.takafujiMarkTimelineExit(opts.exitLabel);

    for (let step = 1; step <= turns; step++) {
        const isFinal = step === turns;

        survivors.forEach(function (pk) {
            momentum[pk]        = Math.max(-0.032, Math.min(0.032, momentum[pk] * 0.72 + (Math.random() - 0.5) * 0.022));
            const globalFactor  = Math.max(0.955, Math.min(1.045, 1 + momentum[pk] + (Math.random() - 0.5) * 0.026));
            const focusPks      = new Set();

            if (statePks.length) {
                const focusCount = Math.min(2, statePks.length);
                for (let f = 0; f < focusCount; f++) focusPks.add(statePks[Math.floor(Math.random() * statePks.length)]);
            }

            for (const m of mults) {
                if (!m || !m.fields || Number(m.fields.candidate) !== pk) continue;

                const cur = Number(m.fields.state_multiplier) || 0;
                if (cur <= 0) continue;

                const localFactor           = focusPks.has(Number(m.fields.state)) ? (1 + (Math.random() - 0.5) * 0.05) : 1;
                m.fields.state_multiplier   = Math.max(0.01, +(cur * globalFactor * localFactor).toFixed(4));
            }
        });

        if (typeof window !== "undefined" && typeof window.takafujiInvalidatePollCache === "function") window.takafujiInvalidatePollCache();

        if (typeof window !== "undefined" && typeof window.takafujiRecordTimelineStep === "function") {window.takafujiRecordTimelineStep({
            kind            : "simulated",
            qNum            : startQNum + step,
            qid             : "SIM_" + step,
            questionText    : "",
            answerText      : ""
        })}
    }

    if (opts.populateFinal) {
        if (typeof window !== "undefined" && typeof window.takafujiInvalidatePollCache === "function") window.takafujiInvalidatePollCache();
        let simStateRes = null;

        try {
            if      (typeof A                       === "function") simStateRes = A(2);
            else if (typeof getCachedA2StateResults === "function") simStateRes = getCachedA2StateResults();
        } catch (e) {}

        if (Array.isArray(simStateRes) && simStateRes.length) {
            const votesByCand   = {};
            const evByCand      = {};
            let totalVotes      = 0;

            for (const stRow of simStateRes) {for (const r of (stRow.result || [])) {
                const pk        =   Number(r.candidate);
                const v         =   Math.max(0, Math.round(Number(r.votes)  || 0));
                const ev        =   Math.max(0, Number(r.electoral_votes)   || 0);
                votesByCand[pk] =   (votesByCand[pk]    || 0) + v;
                evByCand[pk]    =   (evByCand[pk]       || 0) + ev;
                totalVotes      +=  v;
            }}

            const simOverall = Object.keys(votesByCand).map(function (k) {
                const pk    = Number(k);
                const v = votesByCand[pk] || 0;

                return {
                    candidate               : pk,
                    electoral_votes         : evByCand[pk] || 0,
                    popular_votes           : v,
                    popular_vote_percent    : totalVotes > 0 ? (v / totalVotes) * 100 : 0
                };
            }).sort(function (a, b) {return b.popular_votes - a.popular_votes});

            ct.final_state_results          = simStateRes;
            ct.final_overall_results        = simOverall;
            ct.takafujiLastOverallResults   = simOverall;

            if (st) {
                st.simulatedFinalState      = simStateRes;
                st.simulatedFinalOverall    = simOverall;
            }
        }
    }
}

if (typeof window !== "undefined") window.takafujiSimulateRestOfElection = takafujiSimulateRestOfElection;