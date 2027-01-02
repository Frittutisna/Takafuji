function isPrimaryElectionNight() {return typeof takafujiState !== "undefined" && Boolean(takafujiState && takafujiState.primaryActive)}

function computeTakafujiCallState(ct, isPrimary, reportPct) {
    const finalVotesByCand      = {};
    const countedVotesByCand    = {};
    let finalTotalV             = 0;
    let countedTotalV           = 0;

    if (ct && Array.isArray(ct.final_state_results) && ct.final_state_results.length) {
        ct.final_state_results.forEach(function (st) {
            if (!Array.isArray(st.result)) return;

            st.result.forEach(function (r) {
                const pk    = Number(r.candidate);
                const v     = Number(r.votes) || 0;

                finalVotesByCand[pk]    =   (finalVotesByCand[pk] || 0) + v;
                finalTotalV             +=  v;
            });
        });
    }

    if (finalTotalV <= 0) finalTotalV = 6000;
    const overall = (ct && Array.isArray(ct.final_overall_results)) ? ct.final_overall_results : [];

    overall.forEach(function (r) {
        const pk    = Number(r.candidate);
        const v     = Math.round(Number(r.popular_votes) || 0);

        countedVotesByCand[pk]  =   v;
        countedTotalV           +=  v;
    });

    const remainingV        = Math.max(0, finalTotalV - countedTotalV);
    const finalShareByCand  = {};
    const allPks            = new Set();

    Object.keys(finalVotesByCand)   .forEach(function (k)   {allPks.add(Number(k))});
    Object.keys(countedVotesByCand) .forEach(function (k)   {allPks.add(Number(k))});
    allPks                          .forEach(function (pk)  {finalShareByCand[pk] = ((finalVotesByCand[pk] || 0) / finalTotalV) * 100});

    const nukedMap = (typeof takafujiState !== "undefined" && takafujiState && takafujiState.nuked) ? takafujiState.nuked : {};

    const realFinalSorted = Array.from(allPks).filter(function (pk) {return pk !== 1005 && !nukedMap[pk] && ((finalVotesByCand[pk] || 0) > 0 || (countedVotesByCand[pk] || 0) > 0)}).map(function (pk) {
        return {
            pk              : pk,
            finalVotes      : finalVotesByCand      [pk] || 0,
            finalShare      : finalShareByCand      [pk] || 0,
            countedVotes    : countedVotesByCand    [pk] || 0
        };
    }).sort(function (a, b) {return b.finalVotes - a.finalVotes || a.pk - b.pk});

    const finalWinner       = realFinalSorted[0]            || null;
    const finalRunnerUp     = realFinalSorted[1]            || null;
    const playerPk          = Number(ct && ct.candidate_id) || 1001;
    const passTarget        = finalTotalV * 0.10;
    const majorityTarget    = finalTotalV / 2;

    const state = {
        finalTotalV         : finalTotalV,
        countedTotalV       : countedTotalV,
        remainingV          : remainingV,
        finalVotesByCand    : finalVotesByCand,
        finalShareByCand    : finalShareByCand,
        countedVotesByCand  : countedVotesByCand,
        passTarget          : passTarget,
        majorityTarget      : majorityTarget,
        anyoneFinalMajority : false,
        primaryWinPk        : null,
        passedPks           : {},
        eliminatedPks       : {},
        primaryOutcome      : null,
        winnerCalled        : false,
        calledWinnerPk      : null
    };

    if (isPrimary) {
        const finalMajorityCand     = realFinalSorted.find(function (c) {return c.finalShare > 50}) || null;
        state.anyoneFinalMajority   = Boolean(finalMajorityCand);

        if (finalMajorityCand) {
            const marginOver50  = finalMajorityCand.finalShare - 50;
            const reqPct        = marginOver50 >= 15 ? 10 : Math.max(10, Math.round(94 * Math.pow(1 - Math.min(marginOver50, 15) / 15, 1.7)));
            const mathLock      = finalMajorityCand.countedVotes > majorityTarget || reportPct >= 100;
            const visibleCheck  = finalMajorityCand.countedVotes > 0 && countedTotalV > 0 && (finalMajorityCand.countedVotes / countedTotalV) * 100 > 48;

            if (reportPct >= 10 && (mathLock || (reportPct >= reqPct && visibleCheck))) {
                state.primaryWinPk = finalMajorityCand.pk;

                state.primaryOutcome = {
                    type        : finalMajorityCand.pk === playerPk ? "win_majority" : "lose_majority",
                    winnerPk    : finalMajorityCand.pk
                };
            }
        } else {
            realFinalSorted.forEach(function (c) {
                if (c.finalShare >= 10) {
                    const isBigTwo      = c.pk === 1002 || c.pk === 1003;
                    const excess        = c.finalShare - 10;
                    const baseReqPct    = c.finalShare >= 20 ? 0 : Math.round(95 * Math.pow(1 - Math.min(excess, 10) / 10, 1.8));
                    const reqPct        = isBigTwo ? baseReqPct : Math.max(10, baseReqPct);
                    const mathLock      = (isBigTwo || reportPct >= 10) && (c.countedVotes >= passTarget || reportPct >= 100);
                    const visibleCheck  = (isBigTwo && reqPct === 0) || (c.countedVotes > 0 && countedTotalV > 0 && (c.countedVotes / countedTotalV) * 100 >= 9.5);

                    if (mathLock || (isBigTwo && reqPct === 0) || (reportPct >= reqPct && visibleCheck)) state.passedPks[c.pk] = true;
                } else {
                    const deficit       = 10 - c.finalShare;
                    const reqPct        = Math.max(15, Math.round(95 * Math.pow(1 - Math.min(deficit, 10) / 10, 1.5)));
                    const mathElim      = (c.countedVotes + remainingV < passTarget) || reportPct >= 100;
                    const visibleCheck  = countedTotalV > 0 && (c.countedVotes / countedTotalV) * 100 < 10.5;

                    if (mathElim || (reportPct >= reqPct && visibleCheck)) state.eliminatedPks[c.pk] = true;
                }
            });

            const bigTwoBroken = (finalShareByCand[1002] || 0) < 10 || (finalShareByCand[1003] || 0) < 10;

            if      (state.eliminatedPks[1002] || state.eliminatedPks[1003])    state.primaryOutcome = {type: "broken",         winnerPk: null};
            else if (!bigTwoBroken && state.passedPks[playerPk])                state.primaryOutcome = {type: "pass",           winnerPk: playerPk};
            else if (state.eliminatedPks[playerPk])                             state.primaryOutcome = {type: "lose_threshold", winnerPk: null};
        }
    } else if (finalWinner) {
        const finalMarginPct    = finalRunnerUp ? (finalWinner.finalShare - finalRunnerUp.finalShare) : finalWinner.finalShare;
        const mathLock          = finalWinner.countedVotes > majorityTarget || (finalRunnerUp && (finalWinner.countedVotes - finalRunnerUp.countedVotes) > remainingV) || reportPct >= 100;
        const reqPct            = finalMarginPct >= 20 ? 10 : Math.max(10, Math.round(96 * Math.pow(1 - Math.min(finalMarginPct, 20) / 20, 1.75)));
        const isLeadingNow      = !finalRunnerUp || finalWinner.countedVotes > finalRunnerUp.countedVotes;

        if (reportPct >= 10 && (mathLock || (reportPct >= reqPct && isLeadingNow && finalWinner.countedVotes > 0))) {
            state.winnerCalled      = true;
            state.calledWinnerPk    = finalWinner.pk;
        }
    }

    return state;
}

function getTakafujiCandidateName(ct, pk) {
    const cand = ((ct && ct.candidate_json) || []).find(function (c) {return c && Number(c.pk) === Number(pk)});
    if (!cand || !cand.fields) return "your opponent";

    return ((cand.fields.first_name || "") + " " + (cand.fields.last_name || "")).trim() || cand.fields.last_name || "your opponent";
}

function buildTakafujiOutcomeMessage(ct, isPrimary, callState) {
    const playerPk = Number(ct && ct.candidate_id) || 1001;
    const crcSplit = playerPk === 1001 && typeof takafujiState !== "undefined" && takafujiState && Number(takafujiState.CRC) <= -50;

    if (isPrimary && callState && callState.primaryOutcome) {
        const out = callState.primaryOutcome;

        if (out.type === "pass")            return "Asougi projects that you have cleared the 10% threshold and advanced to the Runoff! You've just become the first Independent to survive the Takafuji Primary since 2003!";
        if (out.type === "win_majority")    return crcSplit
            ? "Asougi has called an outright Primary majority in your favor! No Runoff will even be needed, and you stare at the screen in total disbelief."
            : "Asougi has called an outright Primary majority in your favor! No Runoff will even be needed, and the CRC room is in total disbelief.";

        if (out.type === "lose_majority") {
            const winName = getTakafujiCandidateName(ct, out.winnerPk);
            return crcSplit
                ? "Asougi projects that " + winName + " has won an outright majority in the Primary, ending the race on the first ballot. You watch in silence as the Runoff is called off."
                : "Asougi projects that " + winName + " has won an outright majority in the Primary, ending the race on the first ballot. Inside the CRC room, your team watches in silence as the Runoff is called off.";
        }

        if (out.type === "broken") return crcSplit
            ? "Asougi's decision desk is scrambling in disbelief. With a major ticket projected to miss the 10% cutoff, the Primary math has completely broken down. You stare at the screen, unsure what happens next."
            : "Asougi's decision desk is scrambling in disbelief. With a major ticket projected to miss the 10% cutoff, the Primary math has completely broken down. Nobody in the CRC room quite knows what happens next.";
        
        return crcSplit
            ? "Asougi projects that your campaign will fall short of the 10% Primary threshold. You watch alone as the broadcast shifts its focus to the Runoff contenders."
            : "Asougi projects that your campaign will fall short of the 10% Primary threshold. Your clubmates sink as the broadcast shifts its focus to the Runoff contenders.";
    }

    const calledPk  = callState && callState.calledWinnerPk;
    const winName   = calledPk ? getTakafujiCandidateName(ct, calledPk) : "your opponent";
    const playerWon = Boolean(calledPk && Number(calledPk) === playerPk);
    const playerOut = Boolean(typeof takafujiState !== "undefined" && takafujiState && takafujiState.nuked && takafujiState.nuked[playerPk]);

    if (playerOut) {
        if (playerPk === 1001) return "Asougi has called the election for " + winName + ". With your name off the Runoff ballot, you watch from the sidelines as the remaining returns lock in.";
        if (playerPk === 1002) return "Asougi has called the election for " + winName + ". With your campaign suspended, you watch from the sidelines as the remaining returns lock in.";
    }

    if (playerPk === 1001) return playerWon
        ? "Asougi has called the race: You are the next Student Council President of Takafuji Academy! Cheers erupt across the room as your underdog campaign officially topples the Big Three."
        : (crcSplit
            ? "Asougi has called the election for " + winName + ". You watch in silence as the remaining precincts slip out of reach. You gave Takafuji's entrenched machines a real fight, even if the Presidency wasn't in the cards tonight."
            : "Asougi has called the election for " + winName + ". The CRC room goes silent as the remaining precincts slip out of reach. You gave Takafuji's entrenched machines a real fight, even if the Presidency wasn't in the cards tonight.");

    if (playerPk === 1002) return playerWon
        ? "Asougi has called the election: You are the next Student Council President of Takafuji Academy. Your aides exhale as the returns confirm what they projected all along."
        : "Asougi has called the election for " + winName + ". Silence falls over your HQ as your staff sets down their clipboards. Despite every projection and endorsement, the student body has chosen a different direction.";

    return playerWon
        ? "Asougi has called the race: You are the next Student Council President of Takafuji Academy. Asougi flashes your name across the banner as your supporters cheer in celebration."
        : "Asougi has called the election for " + winName + ". Your campaign HQ falls quiet as the remaining precincts slip out of reach.";
}

function formatTakafujiClock(minsFrom6PM) {
    const totalMins = 18 * 60 + Math.max(0, Math.floor(Number(minsFrom6PM) || 0));
    const h24       = Math.floor(totalMins / 60) % 24;
    const m         = totalMins % 60;
    const ampm      = h24 >= 12 ? "PM" : "AM";
    const h12       = (h24 % 12) || 12;

    return h12 + ":" + (m < 10 ? "0" : "") + m + " " + ampm;
}

function syncElectionNightBroadcast() {
    const finalBtn  = document.getElementById("final_result_button");
    const mainArea  = document.getElementById("main_content_area");
    const mapCont   = document.getElementById("map_container");

    if (!finalBtn || !mainArea || !mapCont)                 return;
    if (document.getElementById("resume_questions_button")) return;

    mainArea.classList.add("takafuji-election-night");
    closeTweetWindow();

    const ct = typeof campaignTrail_temp !== "undefined" ? campaignTrail_temp : null;
    if (!ct) return;

    const isPrimary = isPrimaryElectionNight();

    if (isPrimary) {
        const enP = document.querySelector("#election_night_content p");
        if (enP && /One of many election nights/i.test(enP.textContent || "")) enP.textContent = "Primary polls have closed across Takafuji Academy and the returns are now coming in. Candidates must get 10% of the campus-wide popular vote to advance to the Runoff.";
    }

    let panel = document.getElementById("takafuji_tv_broadcast");

    if (!panel) {
        panel       = document.createElement("div");
        panel.id    = "takafuji_tv_broadcast";

        panel.innerHTML =
            '<div class="tk-tv-head">' +
                '<div class="tk-tv-brand" id="tk_tv_brand">' +
                    '<span class="tk-tv-live"><span class="tk-tv-live-dot"></span><span id="tk_tv_clock_txt">6:00 PM</span></span>' +
                    '<span class="tk-tv-title">Takafuji Decides 2010</span>' +
                '</div>' +
                '<div class="tk-tv-meta" id="tk_tv_meta">' +
                    '<span id="tk_tv_reporting_txt">0%</span>' +
                    '<div class="tk-tv-prog-wrap"><div class="tk-tv-prog-fill" id="tk_tv_prog_fill"></div></div>' +
                    '<span id="tk_tv_counted_txt" class="tk-tv-counted-mobile">0 counted</span>' +
                '</div>' +
            '</div>' +
            '<div class="tk-tv-rows" id="tk_tv_rows"></div>' +
            '<div class="tk-tv-ticker" id="tk_tv_ticker">' +
                '<div class="tk-tv-ticker-track" id="tk_tv_ticker_track">' +
                    '<span id="tk_tv_ticker_msg">Polls close across Takafuji Academy at 6PM JST</span>' +
                    '<span id="tk_tv_ticker_msg_dup" class="tk-tv-ticker-dup" aria-hidden="true">Polls close across Takafuji Academy at 6PM JST</span>' +
                    '<span id="tk_tv_ticker_cnt">0 counted</span>' +
                '</div>' +
            '</div>';

        mainArea.insertBefore(panel, mapCont);
    }

    const clockEl = document.getElementById("tk_tv_clock_txt");

    if (clockEl) {
        const clockStr = formatTakafujiClock(typeof ct._takafujiClockMins === "number" ? ct._takafujiClockMins : 0);
        if (clockEl.textContent !== clockStr) clockEl.textContent = clockStr;
    }

    const titleEl = panel.querySelector(".tk-tv-title");

    if (titleEl) {
        const wantTitle = isPrimary ? "Takafuji Primary 2010" : "Takafuji Decides 2010";
        if (titleEl.textContent !== wantTitle) titleEl.textContent = wantTitle;
    }

    const brandEl = document.getElementById("tk_tv_brand");

    if (brandEl && finalBtn.parentElement !== brandEl) {
        if (/^(Go to Final Results|Go back to questions)$/i.test((finalBtn.textContent || "").trim())) finalBtn.textContent = "Skip";
        brandEl.appendChild(finalBtn);
    }

    const cands = (ct.candidate_json || []).filter(function (c) {return c && c.fields && !c.fields.running_mate});

    const candMap = new Map();
    cands.forEach(function (c) {candMap.set(Number(c.pk), c.fields)});

    const overall   = Array.isArray(ct.final_overall_results) ? ct.final_overall_results : [];
    const totalV    = overall.reduce(function (acc, r) {return acc + (Number(r.popular_votes) || 0)}, 0);
    const ovP       = document.querySelector("#overall_result > p");
    const pctMatch  = ovP           ? (ovP.textContent || "").match(/(\d+)\s*%/)        : null;
    const rawPct    = pctMatch      ? parseInt(pctMatch[1], 10)                         : 0;
    let reportPct   = totalV > 0    ? Math.min(100, Math.round((totalV / 6000) * 100))  : Math.min(100, rawPct * 2);

    if (rawPct >= 100 || totalV >= 5990)                                    reportPct               = 100;
    if (isPrimary && reportPct >= 100 && finalBtn.textContent !== "Next")   finalBtn.textContent    = "Next";

    const repTxt    = document.getElementById("tk_tv_reporting_txt");
    const progFill  = document.getElementById("tk_tv_prog_fill");
    const cntTxt    = document.getElementById("tk_tv_counted_txt");
    const repLabel  = reportPct + "%";
    const cntLabel  = totalV.toLocaleString() + " counted";

    if (repTxt      && repTxt.textContent   !== repLabel) repTxt.textContent    = repLabel;
    if (progFill    && progFill.style.width !== repLabel) progFill.style.width  = repLabel;
    if (cntTxt      && cntTxt.textContent   !== cntLabel) cntTxt.textContent    = cntLabel;

    const rowsWrap  = document.getElementById("tk_tv_rows");
    if (!rowsWrap) return;

    const rowsData = overall.map(function (r) {
        const pk    = Number(r.candidate);
        const f     = candMap.get(pk) || {};
        const name  = ((f.first_name || "") + " " + (f.last_name || "")).trim() || ("Candidate " + pk);
        const votes = Math.round(Number(r.popular_votes) || 0);
        const share = totalV > 0 ? (votes / totalV) * 100 : 0;

        return {
            pk      : pk,
            name    : name,
            party   : f.party       || "",
            color   : f.color_hex   || "#5f9696",
            img     : f.image_url   || "",
            votes   : votes,
            share   : share,
        };
    }).filter(function (d) {
        const isNuked       = typeof takafujiState !== "undefined" && takafujiState && takafujiState.nuked && takafujiState.nuked[d.pk];
        const ayameInRunoff = d.pk === 1004 && typeof takafujiState !== "undefined" && takafujiState && Boolean(takafujiState.ayamePassed);
        return !isNuked && (d.votes > 0 || d.pk === 1001 || d.pk === 1002 || d.pk === 1003 || ayameInRunoff || (isPrimary && (d.pk === 1004 || d.pk === 1005)));
    });

    rowsData.sort(function (a, b) {return b.votes - a.votes || a.pk - b.pk});

    const leader            = rowsData[0] || null;
    const runnerUp          = rowsData[1] || null;
    const maxVotes          = (leader && leader.votes > 0) ? leader.votes : 0;
    const callState         = computeTakafujiCallState(ct, isPrimary, reportPct);
    const winnerCalled      = callState.winnerCalled;
    const calledWinnerRow   = callState.calledWinnerPk ? (rowsData.find(function (d) {return d.pk === callState.calledWinnerPk}) || leader) : null;
    const prevTopByPk       = {};
    const prevRankByPk      = {};

    rowsWrap.querySelectorAll(".tk-tv-row").forEach(function (el) {
        const pk = el.getAttribute("data-cand-pk");
        if (!pk) return;

        prevTopByPk[pk] = el.getBoundingClientRect().top;
        if (el.dataset.tkRank !== undefined) prevRankByPk[pk] = parseInt(el.dataset.tkRank, 10);
    });

    const movedRows = [];

    rowsData.forEach(function (d, idx) {
        let row = rowsWrap.querySelector('.tk-tv-row[data-cand-pk="' + d.pk + '"]');

        if (!row) {
            row             = document.createElement("div");
            row.className   = "tk-tv-row";

            row.setAttribute("data-cand-pk", String(d.pk));
            const initials = d.name.split(/\s+/).map(function (w) {return w[0] || ""}).join("").slice(0, 2).toUpperCase();

            const avatarHtml = d.img
                ? '<div class="tk-tv-avatar" style="border-color:' + d.color + '"><img src="' + d.img   + '" alt=""><span class="tk-tv-delta"></span></div>'
                : '<div class="tk-tv-avatar" style="border-color:' + d.color + ';background:' + d.color + '">' + initials + '<span class="tk-tv-delta"></span></div>';

            row.innerHTML =
                avatarHtml +
                '<div class="tk-tv-name-col">' +
                    '<div class="tk-tv-name-line">' +
                        '<span class="tk-tv-name"></span>' +
                        '<span class="tk-tv-stamp">' + (isPrimary ? 'Pass' : 'Win') + '</span>' +
                    '</div>' +
                    '<span class="tk-tv-party"></span>' +
                '</div>' +
                '<div class="tk-tv-track"><div class="tk-tv-bar"></div></div>' +
                '<div class="tk-tv-stats">' +
                    '<span class="tk-tv-pct">0.00%</span>' +
                    '<span class="tk-tv-votes">0</span>' +
                '</div>';

            row.querySelector(".tk-tv-name")    .textContent        = d.name;
            row.querySelector(".tk-tv-party")   .textContent        = d.party;
            row.querySelector(".tk-tv-bar")     .style.background   = d.color;

            rowsWrap.appendChild(row);
        }

        const pkKey         = String(d.pk);
        const prevRank      = prevRankByPk[pkKey];
        row.style.order     = String(idx);
        row.dataset.tkRank  = String(idx);

        row.classList.toggle("is-leader", idx === 0 && d.votes > 0);
        if (totalV > 0 && typeof prevRank === "number" && !isNaN(prevRank) && prevRank !== idx) movedRows.push({row: row, pkKey: pkKey, delta: prevRank - idx, rank: idx + 1});

        const barEl     = row.querySelector(".tk-tv-bar");
        const pctEl     = row.querySelector(".tk-tv-pct");
        const votesEl   = row.querySelector(".tk-tv-votes");
        const stampEl   = row.querySelector(".tk-tv-stamp");
        const barPct    = maxVotes > 0 ? (d.votes / maxVotes) * 100 : 0;
        const barW      = Math.min(100, barPct).toFixed (2) + "%";
        const pctStr    = d.share.toFixed               (2) + "%";
        const votesStr  = d.votes.toLocaleString        ()  + " votes";

        if (barEl   && barEl    .style.width !== barW)      barEl   .style.width = barW;
        if (pctEl   && pctEl    .textContent !== pctStr)    pctEl   .textContent = pctStr;
        if (votesEl && votesEl  .textContent !== votesStr)  votesEl .textContent = votesStr;

        if (stampEl) {
            if (isPrimary) {
                const primaryWin    = Boolean(callState.primaryWinPk && d.pk === callState.primaryWinPk);
                const primaryPass   = !callState.anyoneFinalMajority && Boolean(callState.passedPks[d.pk]) && !primaryWin;

                if (primaryWin) {
                    if (stampEl.textContent !== "Win") stampEl.textContent = "Win";
                    stampEl.classList.add("is-called");
                } else if (primaryPass) {
                    if (stampEl.textContent !== "Pass") stampEl.textContent = "Pass";
                    stampEl.classList.add("is-called");
                } else stampEl.classList.remove("is-called");
            } else {
                if (stampEl.textContent !== "Win") stampEl.textContent = "Win";
                stampEl.classList.toggle("is-called", Boolean(winnerCalled && callState.calledWinnerPk === d.pk));
            }
        }
    });

    if (movedRows.length) {
        movedRows.forEach(function (item) {
            const row       = item.row;
            const prevTop   = prevTopByPk[item.pkKey];
            const newTop    = row.getBoundingClientRect().top;
            const dy        = typeof prevTop === "number" ? (prevTop - newTop) : 0;

            if (Math.abs(dy) >= 1) {
                row.style.transition    = "none";
                row.style.transform     = "translateY(" + dy.toFixed(1) + "px)";

                void row.offsetHeight;

                row.style.transition    = "transform 0.48s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.25s ease";
                row.style.transform     = "translateY(0)";
            }

            const deltaEl = row.querySelector(".tk-tv-delta");
            row.classList.remove("is-move-up", "is-move-down");
            void row.offsetWidth;
            row.classList.add(item.delta > 0 ? "is-move-up" : "is-move-down");

            if (deltaEl) {
                deltaEl.classList.remove("is-up", "is-down");
                deltaEl.textContent = String(item.rank);
                deltaEl.classList.add(item.delta > 0 ? "is-up" : "is-down");
            }

            if (row._tkDeltaTimer) clearTimeout(row._tkDeltaTimer);

            row._tkDeltaTimer = setTimeout(function () {
                row.classList.remove("is-move-up", "is-move-down");

                row.style.transition    = "";
                row.style.transform     = "";

                if (deltaEl) {
                    deltaEl.classList.remove("is-up", "is-down");
                    deltaEl.textContent = "";
                }
            }, 2000);
        });
    }

    const tickerEl = document.getElementById("tk_tv_ticker");

    if (tickerEl) {
        const setTicker = function (msgHtml, countText) {
            const msgEl = document.getElementById("tk_tv_ticker_msg");
            const dupEl = document.getElementById("tk_tv_ticker_msg_dup");
            const cntEl = document.getElementById("tk_tv_ticker_cnt");

            if (msgEl && msgEl.innerHTML    !== msgHtml)    msgEl.innerHTML     = msgHtml;
            if (dupEl && dupEl.innerHTML    !== msgHtml)    dupEl.innerHTML     = msgHtml;
            if (cntEl && cntEl.textContent  !== countText)  cntEl.textContent   = countText;
        };

        if (takafujiHoveredAbbr && Array.isArray(ct.final_state_results)) {
            const stObj     = (ct.states_json || []).find(function (s) {return s.fields.abbr === takafujiHoveredAbbr});
            const stRes     = stObj ? ct.final_state_results.find(function (r) {return r.state === stObj.pk}) : null;
            const defHex    = ((ct.global_parameter_json && ct.global_parameter_json[0] && ct.global_parameter_json[0].fields && ct.global_parameter_json[0].fields.default_map_color_hex) || "#C9C9C9").toLowerCase();
            const curStyle  = mapCont._takafujiMapOpts && mapCont._takafujiMapOpts.stateSpecificStyles && mapCont._takafujiMapOpts.stateSpecificStyles[takafujiHoveredAbbr];
            const isCalled  = Boolean(curStyle && curStyle.fill && String(curStyle.fill).toLowerCase() !== defHex);
            const frac      = (stRes && typeof stRes._takafujiRevealFrac === "number") ? stRes._takafujiRevealFrac : (isCalled ? 1 : 0);

            if (stObj && frac <= 0) {
                setTicker('<strong>' + stObj.fields.name + '</strong>: Returns not yet available', stObj.fields.popular_votes + ' students');
                return;
            }

            if (stObj && stRes && Array.isArray(stRes.result)) {
                const stTotal = stRes.result.reduce(function (a, b) {return a + (Number(b.votes) || 0)}, 0);

                const revRows = stRes.result.map(function (r) {
                    const rawV = Number(r.votes) || 0;
                    return {candidate: r.candidate, votes: frac >= 1 ? rawV : Math.round(rawV * frac)};
                });

                const stRevTot  = revRows.reduce(function (a, b) {return a + b.votes}, 0);
                const pctIn     = frac >= 1 ? 100 : Math.min(99, Math.max(1, Math.round(frac * 100)));

                const top3 = revRows.filter(function (r) {
                    const isNuked = typeof takafujiState !== "undefined" && takafujiState && takafujiState.nuked && takafujiState.nuked[Number(r.candidate)];
                    return !isNuked && r.votes > 0;
                }).sort(function (a, b) {return b.votes - a.votes}).slice(0, 3).map(function (r) {
                    const cf = candMap.get(Number(r.candidate)) || {};
                    const ln = cf.last_name || ("#" + r.candidate);
                    const sp = stRevTot > 0 ? ((r.votes / stRevTot) * 100).toFixed(2) : "0.00";

                    return ln + " " + sp + "%";
                }).join("  ·  ");

                setTicker('<strong>' + stObj.fields.name + '</strong> (' + pctIn + '% in): ' + top3, stRevTot.toLocaleString() + '/' + stTotal.toLocaleString() + ' counted');
                return;
            }
        }

        const hoverVerb = (typeof window !== "undefined" && window.innerWidth <= 768) ? "tap" : "hover";
        const clockMins = Number(ct._takafujiClockMins) || 0;

        if (totalV <= 0 && clockMins >= 5) setTicker('The Election Committee is currently validating the ballots', '0 counted');
        else if (isPrimary) {
            const majorityWinner    = callState.primaryWinPk        ? (rowsData.find(function (d) {return d.pk === callState.primaryWinPk}) || null) : null;
            const passedCands       = callState.anyoneFinalMajority ? [] : rowsData.filter(function (d) {return Boolean(callState.passedPks[d.pk])});

            if (majorityWinner)                     setTicker('Asougi projects <strong>' + majorityWinner.name + '</strong> wins an outright Primary majority!', totalV.toLocaleString() + ' counted');
            else if (reportPct >= 100) {
                if (passedCands.length)             setTicker('Primary complete. Advancing to the Runoff: <strong>' + passedCands.map(function (c) {return c.name}).join(", ") + '</strong>', totalV.toLocaleString() + ' counted');
                else                                setTicker('Primary complete. No candidate cleared the 10% threshold', totalV.toLocaleString() + ' counted');
            } else if (passedCands.length)          setTicker('Projected to advance: <strong>' + passedCands.map(function (c) {return c.name}).join(", ") + '</strong>; ' + hoverVerb + ' any precinct for detailed returns', totalV.toLocaleString() + ' counted');
            else if (leader && leader.votes > 0)    setTicker('Primary returns coming in: 10% required to advance; ' + hoverVerb + ' any precinct for detailed returns', totalV.toLocaleString() + ' counted');
            else                                    setTicker('Primary polls close across Takafuji Academy at 6PM JST; 10% required to advance', '0 counted');
        } else if (winnerCalled && calledWinnerRow) setTicker('Asougi projects <strong>' + calledWinnerRow.name + '</strong> as the next Takafuji Student Council President', totalV.toLocaleString() + ' counted');
        else if (leader && leader.votes > 0) {
            const margin = runnerUp ? (leader.votes - runnerUp.votes).toLocaleString() : leader.votes.toLocaleString();
            setTicker(leader.name + ' leads by ' + margin + ' votes; ' + hoverVerb + ' any precinct for detailed returns', totalV.toLocaleString() + ' counted');
        } else setTicker('Polls close across Takafuji Academy at 6PM JST', '0 counted');
    }
}

(function initTakafujiElectionNight() {
    if (typeof window === "undefined") return;

    function parseHexRgb(hex) {
        const clean = String(hex || "").trim().replace(/^#/, "");

        if (clean.length === 3) return [
            parseInt(clean[0] + clean[0], 16) || 0,
            parseInt(clean[1] + clean[1], 16) || 0,
            parseInt(clean[2] + clean[2], 16) || 0
        ];

        if (clean.length === 6) return [
            parseInt(clean.slice(0, 2), 16) || 0,
            parseInt(clean.slice(2, 4), 16) || 0,
            parseInt(clean.slice(4, 6), 16) || 0
        ];

        return [201, 201, 201];
    }

    function blendHexColors(hexA, hexB, weightB) {
        const w     = Math.max(0, Math.min(1, Number(weightB) || 0));
        const a     = parseHexRgb(hexA);
        const b     = parseHexRgb(hexB);
        const r     = Math.round(a[0] + (b[0] - a[0]) * w);
        const g     = Math.round(a[1] + (b[1] - a[1]) * w);
        const bl    = Math.round(a[2] + (b[2] - a[2]) * w);

        return "#" + [r, g, bl].map(function (v) {return Math.max(0, Math.min(255, v)).toString(16).padStart(2, "0")}).join("");
    }

    function buildStateLookup(ct) {
        const map = new Map();
        ((ct && ct.states_json) || []).forEach(function (s) {if (s) map.set(String(s.pk), s.fields || {})});

        return map;
    }

    function buildCandLookup(ct) {
        const map = new Map();
        ((ct && ct.candidate_json) || []).forEach(function (c) {if (c) map.set(String(c.pk), c.fields || {})});

        return map;
    }

    function ensurePrecinctDropSchedule(stRes, stateMap, forceReset, firstDropMin, minRawClose) {
        if (!stRes)                                                                             return;
        if (!forceReset && Array.isArray(stRes._takafujiSteps) && stRes._takafujiSteps.length)  return;

        const stFields  = stateMap.get(String(stRes.state))     || {};
        const rawClose  = Number(stFields.poll_closing_time)    || 0;
        const baseDrop  = typeof firstDropMin === "number" ? firstDropMin : 30;
        const baseMin   = typeof minRawClose  === "number" ? minRawClose  : 20;
        const pollClose = baseDrop + Math.max(0, Math.round(((rawClose - baseMin) / 2) / 5) * 5);
        const steps     = [];
        let cum         = 0;

        while (cum < 1) {
            const inc   = 0.05 + Math.random() * 0.05;
            cum         = Math.min(1, cum + inc);

            if (1 - cum < 1e-4) cum = 1;
            steps.push(cum);
        }

        stRes._takafujiPollClose    = pollClose;
        stRes._takafujiSteps        = steps;
        stRes._takafujiRevealFrac   = 0;
        stRes.result_time           = pollClose + Math.max(0, steps.length - 1) * 5;
    }

    function getPrecinctRevealFraction(stRes, time, stateMap) {
        if (!stRes)         return 0;
        if (time >= 500)    return 1;

        ensurePrecinctDropSchedule(stRes, stateMap, false);

        const pollClose = Number(stRes._takafujiPollClose) || 0;
        if (time < pollClose) return 0;

        const idx   = Math.floor((time - pollClose) / 5);
        const steps = stRes._takafujiSteps || [1];

        return idx >= steps.length ? 1 : steps[idx];
    }

    window.handleFinalResults = function (t) {
        const ct = typeof campaignTrail_temp !== "undefined" ? campaignTrail_temp : null;
        if (!ct || !Array.isArray(ct.final_overall_results) || !Array.isArray(ct.final_state_results)) return 0;

        const stateMap  = buildStateLookup(ct);
        let completed   = 0;

        ct.final_overall_results.forEach(function (f) {
            f.popular_votes     = 0;
            f.electoral_votes   = 0;
        });

        ct.final_state_results.forEach(function (stRes) {
            const frac = getPrecinctRevealFraction(stRes, t, stateMap);
            stRes._takafujiRevealFrac = frac;

            if (frac >= 1) completed++;
            if (frac <= 0) return;

            (stRes.result || []).forEach(function (g) {
                const rawV  = Number(g.votes)           || 0;
                const rawEv = Number(g.electoral_votes) || 0;
                const revV  = frac >= 1 ? rawV  : Math.round(rawV   * frac);
                const revEv = frac >= 1 ? rawEv : Math.round(rawEv  * frac);

                ct.final_overall_results.forEach(function (h) {if (h.candidate === g.candidate) {
                    h.popular_votes     += revV;
                    h.electoral_votes   += revEv;
                }});
            });
        });

        ct.final_overall_results.forEach(function (f) {f.electoral_votes += (ct.extraEVs && ct.extraEVs[f.candidate]) ? ct.extraEVs[f.candidate] : 0});

        ct.final_overall_results.sort(function (a, b) {
            if (b.electoral_votes !== a.electoral_votes) return b.electoral_votes - a.electoral_votes;
            return b.popular_votes - a.popular_votes;
        });

        return completed;
    };

    window.mapResultColor = function (time) {
        const ct            = typeof campaignTrail_temp !== "undefined" ? campaignTrail_temp : null;
        const candMap       = buildCandLookup(ct);
        const stateMap      = buildStateLookup(ct);
        const defHex        = (ct && ct.global_parameter_json && ct.global_parameter_json[0] && ct.global_parameter_json[0].fields && ct.global_parameter_json[0].fields.default_map_color_hex) || "#C9C9C9";
        const opacity       = (ct && ct.stateOpacity != null) ? ct.stateOpacity : 1;
        const stateColor    = {};

        ((ct && ct.final_state_results) || []).forEach(function (f) {
            const frac = getPrecinctRevealFraction(f, time, stateMap);
            f._takafujiRevealFrac = frac;

            const sorted    = (f.result || []).slice().sort(function (a, b) {return (Number(b.votes) || 0) - (Number(a.votes) || 0)});
            const top       = sorted[0] || null;
            const second    = sorted[1] || null;
            const leader    = top ? candMap.get(String(top.candidate)) : null;
            const cHex      = (leader && leader.color_hex) || defHex;
            let gradHex     = cHex;

            if (leader && leader.color_hex && top) {
                let margin = 0;

                if (top.percent != null && (!second || second.percent != null)) margin = Math.max(0, (Number(top.percent) || 0) - (second ? (Number(second.percent) || 0) : 0));
                else {
                    const total = sorted.reduce(function (acc, r) {return acc + (Number(r.votes) || 0)}, 0);
                    if (total > 0) margin = Math.max(0, ((Number(top.votes) || 0) - (second ? (Number(second.votes) || 0) : 0)) / total);
                }

                const t         = Math.min(1, Math.max(0, margin / 0.20));
                const weight    = 0.22 + 0.78 * Math.pow(t, 0.85);
                gradHex         = shadeHexTowardWhite(leader.color_hex, weight);
            }

            let fillHex = defHex;

            if      (frac >= 1) fillHex = gradHex;
            else if (frac >  0) fillHex = blendHexColors(defHex, gradHex, 0.35 + 0.65 * frac);

            stateColor[f.abbr] = {fill: fillHex, "fill-opacity": opacity};
        });

        return {
            stateStyles                 : {fill: "transparent"},
            stateHoverStyles            : {fill: "transparent"},
            stateSpecificStyles         : stateColor,
            stateSpecificHoverStyles    : stateColor,

            click: function (i, a) {
                const stateResElement = typeof $ !== "undefined" ? $("#state_result") : null;
                if (!stateResElement || !stateResElement.length || !ct) return;

                const stateResults = (ct.final_state_results || []).find(function (f) {return String(f.abbr) === String(a.name)});
                if (!stateResults) return;

                const frac = getPrecinctRevealFraction(stateResults, time, stateMap);

                if (frac <= 0) {
                    stateResElement.html("<h3>Precinct Results</h3><p>Returns for this precinct are not yet available</p>");
                    return;
                }

                const stateObj = (ct.states_json || []).find(function (f) {return String(f.fields.abbr) === String(a.name)});
                if (!stateObj) return;

                const pctIn = frac >= 1 ? 100 : Math.min(99, Math.max(1, Math.round(frac * 100)));

                const resultHtml = (stateResults.result || [])
                    .slice()    .sort   (function (x, y)    {return (Number(y.votes)    || 0) -         (Number(x.votes) || 0)})
                    .slice(0, 4).filter (function (f)       {return (Number(f.percent)  || 0) > 0 ||    (Number(f.votes) || 0) > 0})
                    .map(function (f) {
                        const candObj = candMap.get(String(f.candidate));
                        if (!candObj) return "";

                        return '<li><span style="color:' + candObj.color_hex + '; background-color:' + candObj.color_hex + '">--</span> ' + candObj.last_name + ': ' + (100 * (Number(f.percent) || 0)).toFixed(1) + '%</li>';
                    }).join("");

                stateResElement.html("<h3>Precinct</h3>" + "<p>" + stateObj.fields.name + " (" + pctIn + "% reporting)</p>" + "<ul>" + resultHtml + "</ul>");
            }
        };
    };

    window.showOutcomePopup = function (election, results, customMessage) {
        const ct = typeof campaignTrail_temp !== "undefined" ? campaignTrail_temp : null;
        if (!ct || typeof $ === "undefined") return;

        const electionObj   = ((ct.election_json || []).find(function (x) {return String(x.pk) === String(election || ct.election_id)}) || {}).fields || {};
        const isPrimary     = isPrimaryElectionNight();
        let message         = customMessage;

        if (!message) {
            const topPk = (Array.isArray(results) && results[0]) ? Number(results[0].candidate) : null;

            const callState = {
                winnerCalled    : true,
                calledWinnerPk  : topPk,
                primaryOutcome  : null
            };

            message = buildTakafujiOutcomeMessage(ct, isPrimary, callState);
        }

        $("#election_night_overlay, #election_night_window").remove();

        $("#game_window").append(
            '<div class="overlay" id="election_night_overlay"></div>' +
            '<div class="overlay_window" id="election_night_window">' +
                '<div class="overlay_window_content" id="election_night_content">' +
                    '<h3>Advisor Feedback</h3>' +
                    '<img src="' + (electionObj.advisor_url || "") + '" width="208" height="128"/>' +
                    '<p>' + message + '</p>' +
                '</div>' +
                '<div class="overlay_buttons" id="winner_buttons">' +
                    '<button id="ok_button">Next</button>' +
                    '<br>' +
                    '<button id="overlay_result_button">Skip</button>' +
                '</div>' +
            '</div>'
        );
    };

    window.electionNight = function (type, timestep, states) {
        const ct = typeof campaignTrail_temp !== "undefined" ? campaignTrail_temp : null;
        if (!ct || typeof $ === "undefined") return;

        clearTimeout(window.results_timeout);

        const isGeneral     = (type || "general") === "general";
        const globalParam   = (ct.global_parameter_json && ct.global_parameter_json[0] && ct.global_parameter_json[0].fields) || {};
        const activeStates  = isGeneral ? (ct.states_json || []) : (states || []);
        const stateMap      = buildStateLookup(ct);
        const sortedCands   = typeof window.getSortedCands === "function" ? window.getSortedCands() : [];
        const ignoreEVs     = Number(ct.game_type_id) === 2 || (ct.states_json || []).every(function (s) {return s.fields.electoral_votes <= 0});

        const listHtml = sortedCands.map(function (f) {
            const hasNoVotes = (ct.final_state_results || []).every(function (st) {return (st.result || []).every(function (c) {return c.candidate !== f.candidate || (c.votes === 0 && c.electoral_votes === 0)})});
            return hasNoVotes ? "" : '<li><span style="color:' + f.color + '; background-color:' + f.color + '">--</span> ' + f.last_name + ': ' + (!ignoreEVs ? '0 / ' : '') + '0.0%</li>';
        }).join("");

        const electionObj   = ((ct.election_json || []).find(function (x) {return String(x.pk) === String(ct.election_id)}) || {}).fields || {};
        const winningEV     = Number(electionObj.winning_electoral_vote_number) || 3001;
        const fmtWinEV      = typeof window.formatNumbers === "function" ? window.formatNumbers(winningEV) : winningEV.toLocaleString();
        const evsToWin      = !ignoreEVs ? "</br>" + fmtWinEV + " " + (ct.winDescriptor || "to win") : "";
        const footerText    = isGeneral ? "Go to Final Results" : "Go back to questions";

        const removeElectionNightWindows = function () {$("#election_night_overlay, #election_night_window").remove()};

        $("#game_window").html(
            '<div class="game_header">' + (window.corrr || "") + '</div>' +
            '<div id="main_content_area">' +
                '<div id="map_container"></div>' +
                '<div id="menu_container">' +
                    '<div id="overall_result_container">' +
                        '<div id="overall_result">' +
                            '<h3>' + (isGeneral ? 'ELECTORAL VOTES' : 'DELEGATES') + '</h3>' +
                            '<ul>' + listHtml + '</ul>' +
                            '<p>0% complete ' + evsToWin + '</p>' +
                        '</div>' +
                    '</div>' +
                    '<div id="state_result_container">' +
                        '<div id="state_result">' +
                            '<h3>Precinct Results</h3>' +
                            '<p>Click on a precinct to view detailed results once returns for that precinct arrive</p>' +
                        '</div>' +
                    '</div>' +
                '</div>' +
            '</div>' +
            '<div id="map_footer">' +
                '<button id="final_result_button">' + footerText + '</button>' +
            '</div>' +
            '<div class="overlay" id="election_night_overlay"></div>' +
            '<div class="overlay_window" id="election_night_window">' +
                '<div class="overlay_window_content" id="election_night_content">' +
                    '<h3>Advisor Feedback</h3>' +
                    '<img src="' + (electionObj.advisor_url || "") + '" width="208" height="128"/>' +
                    '<p>' + (isGeneral ? (ct.ElectionPopup || "Polls have closed across Takafuji Academy. Precinct returns are coming in now.") : "Primary polls have closed and the returns are coming in; you need 10% to make the Runoff.") + '</p>' +
                '</div>' +
                '<div class="overlay_buttons" id="election_night_buttons">' +
                    '<button id="ok_button">Next</button><br>' +
                '</div>' +
            '</div>'
        );

        const defaultStyles = {};

        activeStates.forEach(function (st) {
            if (st && st.fields) {
                defaultStyles[st.fields.abbr] = {
                    fill            : globalParam.default_map_color_hex || "#C9C9C9",
                    "fill-opacity"  : ct.stateOpacity
                };
            }
        });

        const finalResListener = function () {
            clearTimeout                (window.results_timeout);
            removeElectionNightWindows  ();

            $("#map_footer").html("<i>The Election Committee is currently counting the ballots...</i>");

            if (isGeneral) {
                window.handleFinalResults(500);
                if (typeof window.m === "function") window.m();
            } else {
                if (typeof window.takafujiFinalizePrimary === "function") window.takafujiFinalizePrimary();

                ct.question_number++;
                if (typeof window.nextQuestion === "function") window.nextQuestion();

                syncMusicPlayerMode();
            }
        };

        $("#map_container").usmap({
            stateStyles                 : {fill: "transparent"},
            stateHoverStyles            : {fill: "transparent"},
            stateSpecificStyles         : defaultStyles,
            stateSpecificHoverStyles    : defaultStyles
        });

        $("#final_result_button").click(finalResListener);

        ct.final_overall_results = (ct.final_state_results && ct.final_state_results[0] && ct.final_state_results[0].result || []).map(function (f) {return {
            candidate       : f.candidate,
            electoral_votes : 0,
            popular_votes   : 0
        }});

        const overallRes    = ct.final_overall_results;
        const firstDropMin  = 30 + Math.floor(Math.random() * 7) * 5;
        let minRawClose     = Infinity;
        let finalTotalV     = 0;

        (ct.final_state_results || []).forEach(function (f) {
            const stFields = stateMap.get(String(f.state)) || {};

            const rawClose = Number(stFields.poll_closing_time) || 0;
            if (rawClose < minRawClose) minRawClose = rawClose;
        });

        if (!isFinite(minRawClose)) minRawClose = 0;

        (ct.final_state_results || []).forEach(function (f) {
            ensurePrecinctDropSchedule(f, stateMap, true, firstDropMin, minRawClose);
            (f.result || []).forEach(function (r) {finalTotalV += (Number(r.votes) || 0)});
        });

        const step              = 5;
        const speedMode         = (typeof window.takafujiGetSettings === "function" && window.takafujiGetSettings().electionSpeed) || "normal";
        const tickMs            = speedMode === "fast" ? 1000 : (speedMode === "slow" ? 3000 : 2000);
        let outcomeShown        = false;
        ct._takafujiClockMins   = 0;

        syncElectionNightBroadcast();

        $("#ok_button").click(function () {
            removeElectionNightWindows();

            window.results_timeout = setTimeout(function () {
                (function loop(time) {
                    ct._takafujiClockMins   = time;
                    const completedStates   = window.handleFinalResults(time);
                    const totalVotes        = overallRes.reduce(function (sum, f) {return sum + (Number(f.popular_votes) || 0)}, 0);
                    const isDone            = time >= 500 || completedStates >= activeStates.length;
                    const candList          = typeof window.generateCandidateList === "function" ? window.generateCandidateList(sortedCands, overallRes, ct.final_state_results, totalVotes, ignoreEVs) : "";
                    const h                 = isDone ? 100 : (finalTotalV > 0 ? Math.min(99, Math.round((totalVotes / finalTotalV) * 100)) : 0);
                    const p                 = window.mapResultColor(time);

                    if (typeof window.updateUsMapStyles === "function") window.updateUsMapStyles(p);
                    else                                                $("#map_container").usmap(p);

                    $("#overall_result > ul")   .html(candList);
                    $("#overall_result > p")    .html(h + "% complete " + evsToWin);

                    syncElectionNightBroadcast();

                    const callState         = computeTakafujiCallState(ct, !isGeneral, h);
                    const shouldShowOutcome = !outcomeShown && (isGeneral ? callState.winnerCalled : Boolean(callState.primaryOutcome));

                    if (shouldShowOutcome && typeof window.showOutcomePopup === "function") {
                        outcomeShown    = true;
                        const msg       = buildTakafujiOutcomeMessage(ct, !isGeneral, callState);

                        const playCallStinger = isGeneral ? Boolean(callState.winnerCalled) : Boolean(callState.primaryOutcome && (
                            callState.primaryOutcome.type === "pass"            ||
                            callState.primaryOutcome.type === "win_majority"    ||
                            callState.primaryOutcome.type === "lose_majority"
                        ));

                        if (playCallStinger && typeof window.takafujiPlayStinger === "function") window.takafujiPlayStinger();

                        window.showOutcomePopup(ct.election_id, overallRes, msg);

                        $("#ok_button").click(function () {
                            removeElectionNightWindows();
                            if (!isDone) window.results_timeout = setTimeout(function () {loop(time + step)}, tickMs);
                        });

                        $("#overlay_result_button").click(function () {
                            removeElectionNightWindows();

                            if (!isGeneral && typeof window.takafujiFinalizePrimary === "function") window.takafujiFinalizePrimary();
                            finalResListener();
                        });
                    } else if (!isDone) window.results_timeout = setTimeout(function () {loop(time + step)}, tickMs);
                })(step);
            }, tickMs);
        });
    };
})();