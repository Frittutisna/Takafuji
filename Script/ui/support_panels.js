function skipEmptyAdvisorFeedback(root) {
    const scope = (typeof document !== "undefined" && document.querySelectorAll) ? document : root;
    if (!scope || !scope.querySelectorAll) return;

    scope.querySelectorAll(".overlay_window").forEach(function (ov) {
        if (ov.id === "visit_window" || ov.id === "election_night_window" || ov.id === "new_game_window" || ov.id === "confirm_info" || ov.id === "election_winner_window" || ov.dataset.takafujiAutoSkipped) return;

        const btns = Array.from(ov.querySelectorAll("button"));
        if (!btns.length) return;

        const hasYesNo = btns.some(b => /^(yes|no)$/i.test((b.textContent || "").trim()));
        if (hasYesNo) return;

        const okBtn = ov.querySelector("#ok_button") || btns.find(b => /^(ok|next|continue)$/i.test((b.textContent || "").trim()));
        if (!okBtn) return;

        const h3 = ov.querySelector("h3");

        const title = h3 ? (h3.textContent || "").trim() : "";
        if (title && !/advisor\s+feedback|feedback/i.test(title)) return;

        let isEmpty = false;
        const clone = ov.cloneNode(true);

        clone.querySelectorAll("h1, h2, h3, h4, button, .overlay_buttons, script, style").forEach(function (el) {el.remove()});

        const bodyTxt = (clone.textContent || "").replace(/[\s\u00a0]+/g, "").trim();
        if (!bodyTxt || bodyTxt === "null" || bodyTxt === "undefined") isEmpty = true;

        if (isEmpty) {
            ov.dataset.takafujiAutoSkipped = "1";
            ov.style.setProperty("display", "none", "important");

            if (ov.parentElement && ov.parentElement.classList && ov.parentElement.classList.contains("overlay")) ov.parentElement.style.setProperty("display", "none", "important")
            try {okBtn.click()} catch (e) {}

            setTimeout(function () {if (document.body.contains(okBtn)) okBtn.click()}, 0);
        }
    });
}

function hideNoAdviceButtons(root) {
    if (!root || !root.querySelectorAll) return;

    root.querySelectorAll(".overlay_buttons button").forEach(function (btn) {
        const txt = (btn.textContent || "").toLowerCase();
        if (txt.includes("advice") || btn.id === "no_feedback_button" || btn.id === "no_advisor_button") {btn.style.display = "none"}
    });
}

let takafujiHoveredAbbr = null;
let takafujiStickyAbbr  = null;

if (typeof document !== "undefined" && !document._takafujiStickyClearBound) {
    document._takafujiStickyClearBound = true;

    document.addEventListener("click", function (ev) {
        if (!takafujiStickyAbbr || window.innerWidth > 768) return;
        const t = ev.target;

        if (!t)                                                                                                                                         return;
        if (t.closest && (t.closest("#visit_window") || t.closest("#visit_overlay") || t.closest("#map_container path") || t.closest(".mytooltip")))    return;

        const prevAbbr      = takafujiStickyAbbr;
        takafujiStickyAbbr  = null;
        takafujiHoveredAbbr = null;
        const mapCont       = document.getElementById("map_container");

        if (mapCont && mapCont._takafujiPathMap && mapCont._takafujiPathMap[prevAbbr]) {
            const curCfg    = mapCont._takafujiMapOpts || {};
            const curFill   = (curCfg.stateSpecificStyles && curCfg.stateSpecificStyles[prevAbbr] && curCfg.stateSpecificStyles[prevAbbr].fill) || (curCfg.stateStyles && curCfg.stateStyles.fill) || "#d9dde0";

            if (typeof mapCont._takafujiApplyFill === "function") mapCont._takafujiApplyFill(prevAbbr, curFill);

            mapCont._takafujiPathMap[prevAbbr].setAttribute("stroke",       "#2c3e50");
            mapCont._takafujiPathMap[prevAbbr].setAttribute("stroke-width", "1.75");
        }

        syncHoverStateInfo          ();
        syncEnginePopularVote       (null);
        syncElectionNightBroadcast  ();
    });
}

let takafujiCachedA2Key     = null;
let takafujiCachedA2Res     = null;
let takafujiLastMapSyncKey  = null;

function buildPollCacheKey() {
    if (typeof campaignTrail_temp === "undefined") return "";

    const paLen     = Array.isArray(campaignTrail_temp.player_answers)  ? campaignTrail_temp.player_answers .length : 0;
    const visLen    = Array.isArray(campaignTrail_temp.player_visits)   ? campaignTrail_temp.player_visits  .length : 0;
    const qNum      = campaignTrail_temp.question_number != null        ? campaignTrail_temp.question_number        : paLen;

    const nukedKey = (typeof takafujiState !== "undefined" && takafujiState && takafujiState.nuked)
        ? Object.keys(takafujiState.nuked).filter(function (k) {return Boolean(takafujiState.nuked[k])}).sort().join(",")
        : "";

    return paLen + "|" + visLen + "|" + qNum + "|" + nukedKey;
}

function getCachedA2StateResults() {
    if (typeof campaignTrail_temp === "undefined")                                                              return null;
    if (Array.isArray(campaignTrail_temp.final_state_results) && campaignTrail_temp.final_state_results.length) return campaignTrail_temp.final_state_results;

    const key = buildPollCacheKey();
    if (takafujiCachedA2Key === key && Array.isArray(takafujiCachedA2Res) && takafujiCachedA2Res.length) return takafujiCachedA2Res;

    try {
        if (typeof A === "function") {
            const res = A(2);

            if (Array.isArray(res) && res.length) {
                takafujiCachedA2Key = key;
                takafujiCachedA2Res = res;

                return res;
            }
        }
    } catch (e) {}

    return null;
}

if (typeof window !== "undefined") {
    window.takafujiInvalidatePollCache = function () {
        takafujiCachedA2Key     = null;
        takafujiCachedA2Res     = null;
        takafujiLastMapSyncKey  = null;
        window.rFuncRes         = null;

        try {
            const isReveal  = typeof isElectionNightReveal  === "function" && isElectionNightReveal ();
            const isEnding  = typeof isEndingMapView        === "function" && isEndingMapView       ();

            if (!isReveal && !isEnding && typeof A === "function" && typeof rFunc === "function") {
                const fresh = A(2);

                if (Array.isArray(fresh) && fresh.length) {
                    const key               = buildPollCacheKey();
                    takafujiCachedA2Key     = key;
                    takafujiCachedA2Res     = fresh;
                    window.rFuncRes         = rFunc(fresh, 0);
                    takafujiLastMapSyncKey  = key;

                    const mapEl = document.getElementById("map_container");
                    if (mapEl && typeof $ !== "undefined" && window.rFuncRes && window.rFuncRes.stateSpecificStyles) {
                        $(mapEl).usmap("stateSpecificStyles", window.rFuncRes.stateSpecificStyles);
                    }
                }
            }
        } catch (e) {}
    };
}

function syncCampaignBanner() {
    if (typeof document === "undefined") return;

    const candPic   = document.getElementById   ("candidate_pic");
    const rmPic     = document.getElementById   ("running_mate_pic");
    const signWrap  = document.querySelector    (".inner_window_sign_display");
    const sign      = document.getElementById   ("campaign_sign");

    if (candPic && rmPic && signWrap && !candPic.closest(".takafuji-bottom-strip")) {
        const parent = candPic.parentElement;

        if (parent) {
            const strip     = document.createElement("div");
            strip.className = "takafuji-bottom-strip";

            parent.insertBefore(strip, candPic);

            strip.appendChild(candPic);
            strip.appendChild(signWrap);
            strip.appendChild(rmPic);
        }
    }

    if (typeof campaignTrail_temp !== "undefined") {
        const st = (typeof takafujiState !== "undefined" && takafujiState) ? takafujiState : null;

        const hasFeedback = Boolean(document.getElementById("feedback_window") || Array.from(document.querySelectorAll(".overlay_window")).some(function (ov) {
            if (ov.id === "visit_window" || ov.id === "election_night_window" || ov.id === "new_game_window" || ov.id === "confirm_info" || ov.id === "election_winner_window") return false;
            if (ov.style && ov.style.display === "none")                                                                                                                        return false;

            const h3    = ov.querySelector("h3");
            const title = h3 ? (h3.textContent || "").trim() : "";

            return /advisor\s+feedback|feedback/i.test(title) || Boolean(ov.querySelector("#ok_button"));
        }));

        const activeQid     = st ? (hasFeedback && st.lastAnsweredQid ? st.lastAnsweredQid : st.currentQid) : null;
        const swapVpPhotos  = activeQid === "Q15V" || activeQid === "Q30V";
        const leftUrl       = swapVpPhotos ? campaignTrail_temp.running_mate_image_url  : campaignTrail_temp.candidate_image_url;
        const rightUrl      = swapVpPhotos ? campaignTrail_temp.candidate_image_url     : campaignTrail_temp.running_mate_image_url;

        if (candPic && leftUrl  && candPic  .getAttribute("src") !== leftUrl)   candPic .setAttribute("src", leftUrl);
        if (rmPic   && rightUrl && rmPic    .getAttribute("src") !== rightUrl)  rmPic   .setAttribute("src", rightUrl);
    }

    if (!sign) return;

    const isSatsuki = (typeof campaignTrail_temp !== "undefined" && campaignTrail_temp.candidate_last_name === "Satsuki");
    let bannerUrl   = null;

    if      (isSatsuki)                                                             bannerUrl = "https://raw.githubusercontent.com/Frittutisna/Takafuji/main/Image/Banner-Satsuki.jpeg";
    else if (typeof takafujiState !== "undefined" && !!takafujiState.primaryPassed) bannerUrl = "https://raw.githubusercontent.com/Frittutisna/Takafuji/main/Image/Banner-Yuuki.jpeg";

    if (bannerUrl) {
        if (signWrap) signWrap.classList.remove("tk-banner-hidden");

        sign.classList.remove("tk-banner-hidden");
        if (sign.style.backgroundImage !== "none") sign.style.backgroundImage = "none";

        let img = sign.querySelector("img.takafuji-banner-img");

        if (!img) {
            img             = document.createElement("img");
            img.className   = "takafuji-banner-img";
            img.alt         = "Campaign Banner";

            sign.appendChild(img);
        }

        if (img.getAttribute("src") !== bannerUrl) img.setAttribute("src", bannerUrl);
    } else {
        if (signWrap) signWrap.classList.add("tk-banner-hidden");

        sign.classList.add("tk-banner-hidden");
        if (sign.style.backgroundImage !== "none") sign.style.backgroundImage = "none";
    }
}

function syncHoverStateInfo() {
    if (typeof document === "undefined") return;

    const si = document.getElementById("state_info");
    if (!si) return;

    const wantDisplay = takafujiHoveredAbbr ? "" : "none";
    if (si.style.display !== wantDisplay) si.style.display = wantDisplay;
}

function computeExactTctEntries(abbr) {
    if (typeof campaignTrail_temp === "undefined") return [];

    const candMeta  = campaignTrail_temp.candidate_json || [];
    const states    = campaignTrail_temp.states_json    || [];

    if (!abbr && Array.isArray(campaignTrail_temp.final_overall_results) && campaignTrail_temp.final_overall_results.length) {
        const out = [];

        for (const r of campaignTrail_temp.final_overall_results) {
            const pct = Number(r.popular_vote_percent || 0);
            if (pct <= 0) continue;

            const meta  = candMeta.find(x => x.pk === r.candidate);
            const name  = (meta && meta.fields && meta.fields.last_name) || String(r.candidate);
            const color = (meta && meta.fields && meta.fields.color_hex) || "#888888";

            out.push({pk: r.candidate, name: name, color: color, pct: pct});
        }

        out.sort((a, b) => b.pct - a.pct);
        if (out.length) return out;
    }

    try {
        const stateRes = getCachedA2StateResults();

        if (Array.isArray(stateRes) && stateRes.length) {
            const targetSt  = abbr ? states.find(s => s.fields.abbr === abbr) : null;
            const targetPk  = targetSt ? targetSt.pk : null;
            const totals    = {};
            let grandTotal  = 0;

            for (const st of stateRes) {
                if (targetPk != null && Number(st.state) !== Number(targetPk)) continue;
                const rows = st.result || st.results || [];

                for (const row of rows) {
                    const v                 =   Number(row.votes || row.popular_votes || 0);
                    totals[row.candidate]   =   (totals[row.candidate] || 0) + v;
                    grandTotal              +=  v;
                }
            }

            if (grandTotal > 0) {
                const out = [];

                for (const k in totals) {
                    const pk = Number(k);

                    const pct = (totals[k] / grandTotal) * 100;
                    if (pct <= 0) continue;

                    const meta  = candMeta.find(x => x.pk === pk);
                    const name  = (meta && meta.fields && meta.fields.last_name) || String(pk);
                    const color = (meta && meta.fields && meta.fields.color_hex) || "#888888";

                    out.push({pk: pk, name: name, color: color, pct: pct});
                }

                out.sort((a, b) => b.pct - a.pct);
                if (out.length) return out;
            }
        }
    } catch (e) {}

    const targetStates  = abbr ? states.filter(s => s.fields.abbr === abbr) : states;
    const stateIssues   = campaignTrail_temp.state_issue_score_json             || [];
    const candIssues    = campaignTrail_temp.candidate_issue_score_json         || [];
    const rmIssues      = campaignTrail_temp.running_mate_issue_score_json      || [];
    const mults         = campaignTrail_temp.candidate_state_multiplier_json    || [];
    const ansIss        = campaignTrail_temp.answer_score_issue_json            || [];
    const playerAns     = Array.isArray(campaignTrail_temp.player_answers) ? campaignTrail_temp.player_answers : [];
    const playerPk      = Number(campaignTrail_temp.candidate_id                || (campaignTrail_temp.candidate_last_name === "Satsuki" ? 1002 : 1001));
    const diffMult      = Number(campaignTrail_temp.difficulty_level_multiplier || 1);
    const rmMap         = {1001: 2001, 1002: 2002, 1003: 2003};

    if (campaignTrail_temp.running_mate_id && (playerPk === 1001 || playerPk === 1002)) rmMap[playerPk] = Number(campaignTrail_temp.running_mate_id);

    const cands     = [1001, 1002, 1003, 1004, 1005];
    const cIssMap   = {};

    for (const c of cands) {
        cIssMap[c] = {};
        const rmPk = rmMap[c];

        for (const row of candIssues) {
            if (row.fields.candidate === c) {
                const iss   = row.fields.issue;
                let num     = 10 * row.fields.issue_score;
                let den     = 10;

                if (rmPk) {
                    const rmRow = rmIssues.find(r => r.fields.candidate === rmPk && r.fields.issue === iss);

                    if (rmRow) {
                        num += 3 * rmRow.fields.issue_score;
                        den += 3;
                    }
                }

                if (c === playerPk && playerAns.length) {
                    for (const ansPk of playerAns) {
                        for (const ai of ansIss) {
                            if (Number(ai.fields.answer) === Number(ansPk) && ai.fields.issue === iss) {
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

    const votes     = {1001: 0, 1002: 0, 1003: 0, 1004: 0, 1005: 0};
    let totalVotes  = 0;

    for (const st of targetStates) {
        const stPk  = st.pk;
        const pop   = st.fields.popular_votes || 1;
        const sIss  = stateIssues.filter(r => r.fields.state === stPk);
        const wSum  = sIss.reduce((acc, r) => acc + (r.fields.weight || 1), 0) || 1;
        const raw   = {};
        let rawSum  = 0;

        for (const c of cands) {
            const mRow  = mults.find(m => m.fields.candidate === c && m.fields.state === stPk);
            let mVal    = mRow ? Math.max(0, mRow.fields.state_multiplier) : 0;

            if (mVal <= 0) {
                raw[c] = 0;
                continue;
            }

            if (c === playerPk) mVal *= diffMult;
            let dist2 = 0;

            for (const r of sIss) {
                const cSc   =   (cIssMap[c] && cIssMap[c][r.fields.issue] != null) ? cIssMap[c][r.fields.issue] : 0;
                const d     =   r.fields.state_issue_score - cSc;
                dist2       +=  (r.fields.weight || 1) * d * d;
            }

            const align =   Math.exp(-1.125 * (dist2 / wSum));
            raw[c]      =   mVal * align;
            rawSum      +=  raw[c];
        }

        if (rawSum > 0) {for (const c of cands) votes[c] += pop * (raw[c] / rawSum)}
        totalVotes += pop;
    }

    const out = [];

    for (const c of cands) {
        const pct = totalVotes > 0 ? (votes[c] / totalVotes) * 100 : 0;
        if (pct <= 0) continue;

        const meta  = candMeta.find(x => x.pk === c);
        const name  = (meta && meta.fields && meta.fields.last_name) || String(c);
        const color = (meta && meta.fields && meta.fields.color_hex) || "#888888";

        out.push({pk: c, name: name, color: color, pct: pct});
    }

    out.sort((a, b) => b.pct - a.pct);
    return out;
}

function isElectionNightReveal() {
    if (typeof document === "undefined") return false;
    const gw = document.getElementById("game_window");

    if (!gw)                                                        return false;
    if (gw.querySelector("#question_form, .inner_window_question")) return false;

    return Array.from(gw.querySelectorAll("button")).some(function (b) {
        if (b.style.display === "none") return false;

        const t = (b.textContent || "").trim();
        return /^(Go to Final Results|Go back to questions|Skip)$/i.test(t) || b.id === "final_result_button" || b.id === "overlay_result_button";
    });
}

function syncEnginePopularVote(abbr) {
    if (typeof document === "undefined") return;

    const mainArea = document.getElementById("main_content_area");
    const isReveal = isElectionNightReveal();

    if (mainArea) mainArea.classList.toggle("takafuji-election-night", isReveal);
    if (isReveal) return;

    const mapEl     = document.getElementById("map_container");
    const isEnding  = typeof isEndingMapView === "function" && isEndingMapView();
    const syncKey   = buildPollCacheKey();

    if (mapEl && !isEnding && takafujiLastMapSyncKey !== syncKey && typeof rFunc === "function" && typeof $ !== "undefined") {
        const freshRes = getCachedA2StateResults();

        if (Array.isArray(freshRes) && freshRes.length) {
            takafujiLastMapSyncKey = syncKey;

            try {
                const freshCfg  = rFunc(freshRes, 0);
                window.rFuncRes = freshCfg;

                if (freshCfg && freshCfg.stateSpecificStyles) $(mapEl).usmap("stateSpecificStyles", freshCfg.stateSpecificStyles);
            } catch (e) {}
        }
    }

    const overallRes = document.getElementById("overall_result");
    if (!overallRes) return;

    const targetAbbr = (typeof abbr !== "undefined") ? abbr : takafujiHoveredAbbr;

    const entries = computeExactTctEntries(targetAbbr);
    if (!entries.length) return;

    Array.from(overallRes.children).forEach(function (ch) {
        if (ch.classList && (ch.classList.contains("takafuji-support-list") || ch.classList.contains("takafuji-map-place-name"))) {
            if (ch.style.display === "none") ch.style.display = "";
            return;
        }

        if (ch.tagName === "H3" || ch.tagName === "BUTTON") return;
        if (ch.style.display !== "none")                    ch.style.display = "none";
    });

    let placeEl = overallRes.querySelector("div.takafuji-map-place-name");

    if (!placeEl) {
        placeEl             = document.createElement("div");
        placeEl.className   = "takafuji-map-place-name";

        overallRes.insertBefore(placeEl, overallRes.firstChild);
    }

    let placeName = "Campus-Wide";

    if (targetAbbr && typeof TAKAFUJI_MAP_LABELS !== "undefined") {
        const lbl = TAKAFUJI_MAP_LABELS.find(l => l.abbr === targetAbbr);
        if (lbl && lbl.name) placeName = lbl.name;
    }

    if (placeEl.textContent !== placeName) placeEl.textContent = placeName;
    let list = overallRes.querySelector("ul.takafuji-support-list");

    if (!list) {
        list            = document.createElement("ul");
        list.className  = "takafuji-support-list";

        overallRes.appendChild(list);
    }

    const html = entries.map(function (e) {return (
        '<li><span class="takafuji-swatch" style="display: inline-block; width: 11px; height: 11px; '   +
        'margin-right: 6px; vertical-align: middle; border: 1px solid rgba(255,255,255,0.55); '         +
        'border-radius: 2px; background-color: ' + e.color + ';"></span>'                               +
        '<strong>' + e.name + ':</strong> ' + e.pct.toFixed(2) + '%</li>'
    )}).join("");

    if (list.innerHTML !== html) list.innerHTML = html;
}

function syncInlineQuestionNumber(root) {
    if (!root || !root.querySelector) return;

    const qH3 = root.querySelector(".inner_window_question h3");
    if (!qH3) return;

    let qNum = null;
    const pb = document.getElementById("progress_bar");

    if (pb) {
        const m = (pb.textContent || "").match(/Question\s+(\d+)/i);
        if (m) qNum = m[1];
    }

    if (!qNum && typeof campaignTrail_temp !== "undefined")                                                             qNum = String((Array.isArray(campaignTrail_temp.player_answers) ? campaignTrail_temp.player_answers.length : 0) + 1)
    if (!qNum)                                                                                                          return;
    if (qNum === "1" && typeof window !== "undefined" && typeof window.takafujiEnsureTimelineBaseline === "function")   window.takafujiEnsureTimelineBaseline();

    const prefix    = "Q" + qNum + ": ";
    let tag         = qH3.querySelector("span.takafuji-qnum");

    if (!tag) {
        tag             = document.createElement("span");
        tag.className   = "takafuji-qnum";

        qH3.insertBefore(tag, qH3.firstChild);
    }

    if (tag.textContent !== prefix) tag.textContent = prefix;
}