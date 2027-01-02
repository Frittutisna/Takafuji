const takafujiTimelineState = {
    baselineShares  : null,
    lastShares      : null,
    points          : [],
    active          : false,
    finalized       : false,
    hiddenNodes     : []
};

function tlStripHtml(html) {
    if (!html) return "";

    return String(html)
        .replace(/<br\s*\/?>/gi, " ")
        .replace(/<[^>]+>/g, "")
        .replace(/&nbsp;/gi, " ")
        .replace(/&amp;/gi, "&")
        .replace(/&lt;/gi, "<")
        .replace(/&gt;/gi, ">")
        .replace(/&quot;/gi, '"')
        .replace(/&#39;/gi, "'")
        .replace(/\s+/g, " ")
        .trim();
}

function tlEscapeHtml(str) {return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function tlNormalizeShares(rawMap) {
    const out = {1001: 0, 1002: 0, 1003: 0, 1004: 0, 1005: 0};
    let total = 0;

    for (const pk of [1001, 1002, 1003, 1004, 1005]) {
        const v =   Math.max(0, Number(rawMap && rawMap[pk]) || 0);
        out[pk] =   v;
        total   +=  v;
    }

    if (total > 0) for (const pk of [1001, 1002, 1003, 1004, 1005]) out[pk] = (out[pk] / total) * 100;
    return out;
}

function tlCaptureCurrentShares(useFinalOverall) {
    const ct = typeof campaignTrail_temp !== "undefined" ? campaignTrail_temp : null;
    if (!ct) return {1001: 0, 1002: 0, 1003: 0, 1004: 0, 1005: 0};

    if (useFinalOverall && Array.isArray(ct.final_overall_results) && ct.final_overall_results.length) {
        const raw   = {};
        let sumV    = 0;

        for (const r of ct.final_overall_results) {
            const pk    =   Number(r.candidate);
            const v     =   Math.max(0, Number(r.popular_votes) || 0);
            raw[pk]     =   (raw[pk] || 0) + v;
            sumV        +=  v;
        }

        if (sumV > 0) return tlNormalizeShares(raw);
    }

    const prevFinal = ct.final_overall_results;
    const prevState = ct.final_state_results;

    if (!useFinalOverall) {
        ct.final_overall_results    = null;
        ct.final_state_results      = null;
    }

    let entries = [];
    try {if (typeof computeExactTctEntries === "function") entries = computeExactTctEntries(null)} catch (e) {}

    if (!useFinalOverall) {
        ct.final_overall_results    = prevFinal;
        ct.final_state_results      = prevState;
    }

    const raw = {};
    for (const e of entries) raw[Number(e.pk)] = Number(e.pct) || 0;

    return tlNormalizeShares(raw);
}

function tlEnsureBaseline() {
    if (takafujiTimelineState.baselineShares) return takafujiTimelineState.baselineShares;

    const ct        = typeof campaignTrail_temp !== "undefined" ? campaignTrail_temp        : null;
    const prevPa    = ct && Array.isArray(ct.player_answers)    ? ct.player_answers.slice() : null;

    if (ct && prevPa && prevPa.length > 0 && takafujiTimelineState.points.length === 0) {
        ct.player_answers = [];
        if (typeof window !== "undefined" && typeof window.takafujiInvalidatePollCache === "function") window.takafujiInvalidatePollCache();
    }

    const shares = tlCaptureCurrentShares(false);
    if (typeof window !== "undefined" && typeof window.takafujiRecordTransferOpening === "function") window.takafujiRecordTransferOpening();

    if (ct && prevPa && prevPa.length > 0 && takafujiTimelineState.points.length === 0) {
        ct.player_answers = prevPa;
        if (typeof window !== "undefined" && typeof window.takafujiInvalidatePollCache === "function") window.takafujiInvalidatePollCache();
    }

    takafujiTimelineState.baselineShares    = shares;
    takafujiTimelineState.lastShares        = shares;

    return shares;
}

function takafujiRecordTimelineStep(info) {
    if (!info) return;

    const beforeShares = takafujiTimelineState.lastShares ? Object.assign({}, takafujiTimelineState.lastShares) : Object.assign({}, tlEnsureBaseline());
    if (typeof window !== "undefined" && typeof window.takafujiInvalidatePollCache === "function") window.takafujiInvalidatePollCache();

    const afterShares = tlCaptureCurrentShares(false);

    takafujiTimelineState.points.push({
        kind            : info.kind || "question",
        qNum            : Number(info.qNum) || (takafujiTimelineState.points.length + 1),
        qid             : info.qid || "",
        label           : String(Number(info.qNum) || (takafujiTimelineState.points.length + 1)),
        questionText    : tlStripHtml(info.questionText || ""),
        answerText      : tlStripHtml(info.answerText   || ""),
        before          : beforeShares,
        after           : afterShares
    });

    takafujiTimelineState.lastShares = afterShares;
}

function takafujiMarkTimelineExit(label) {
    const pts = takafujiTimelineState.points;
    if (!pts.length) return;

    pts[pts.length - 1].exitLabel = String(label || "Withdrew");
}

function takafujiRecordTimelineTransfer(info) {
    const beforeShares = (info && info.beforeShares)
        ? tlNormalizeShares(info.beforeShares)
        : (takafujiTimelineState.lastShares ? Object.assign({}, takafujiTimelineState.lastShares) : Object.assign({}, tlEnsureBaseline()));

    if (typeof window !== "undefined" && typeof window.takafujiInvalidatePollCache === "function") window.takafujiInvalidatePollCache();
    const afterShares = tlCaptureCurrentShares(false);

    takafujiTimelineState.points.push({
        kind            : "transfer",
        qNum            : null,
        qid             : "PRIMARY_TRANSFER",
        label           : "Primary",
        questionText    : "Primary",
        answerText      : "",
        before          : beforeShares,
        after           : afterShares
    });

    takafujiTimelineState.lastShares = afterShares;
}

function takafujiFinalizeTimeline(overallResults) {
    if (takafujiTimelineState.finalized) return;

    const raw   = {};
    let sumV    = 0;

    if (Array.isArray(overallResults) && overallResults.length) {
        for (const r of overallResults) {
            const pk    =   Number(r.candidate);
            const v     =   Math.max(0, Number(r.popular_votes) || 0);
            raw[pk]     =   (raw[pk] || 0) + v;
            sumV        +=  v;
        }
    }

    if (sumV > 0 && takafujiTimelineState.points.length > 0) {
        const finalShares = tlNormalizeShares(raw);

        takafujiTimelineState.points[takafujiTimelineState.points.length - 1].after = finalShares;
        takafujiTimelineState.lastShares = finalShares;
    }

    takafujiTimelineState.finalized = true;
    if (typeof window !== "undefined" && typeof window.takafujiFinalizeTransfer === "function") window.takafujiFinalizeTransfer(overallResults);
}

function tlGetCandidateMeta() {
    const ct        = typeof campaignTrail_temp !== "undefined" ? campaignTrail_temp : null;
    const candJson  = (ct && Array.isArray(ct.candidate_json)) ? ct.candidate_json : [];
    const map       = {};

    for (const c of candJson) {
        if (!c || !c.fields || c.fields.running_mate) continue;

        const pk        = Number(c.pk);
        const rawLast   = (c.fields.last_name || "").trim() || ("Candidate " + pk);
        const dispName  = (pk === 1005 || /^independents$/i.test(rawLast)) ? "Others" : rawLast;

        map[pk] = {
            pk          : pk,
            name        : dispName,
            fullName    : ((c.fields.first_name || "") + " " + rawLast).trim() || ("Candidate " + pk),
            color       : c.fields.color_hex    || "#888888"
        };
    }

    return map;
}

function tlBuildTooltipHtml(pt, candMeta) {
    if (!pt) return "";

    let headerHtml = "";

    if      (pt.kind === "start")       headerHtml = '<div class="tk-tl-tt-head is-centered"><span class="tk-tl-tt-qnum">Opening</span></div>';
    else if (pt.kind === "transfer")    headerHtml = '<div class="tk-tl-tt-head is-centered"><span class="tk-tl-tt-qnum">Primary</span></div>';

    else if (pt.kind === "simulated") headerHtml =
        '<div class="tk-tl-tt-head is-centered">' +
            '<span class="tk-tl-tt-qnum">Q' + pt.qNum + ' (Simulated)</span>' +
            (pt.questionText ? '<div class="tk-tl-tt-ans">' + tlEscapeHtml(pt.questionText) + '</div>' : '') +
        '</div>';

    else headerHtml =
        '<div class="tk-tl-tt-head">' +
            '<div class="tk-tl-tt-q"><span class="tk-tl-tt-qnum">Q' + pt.qNum + ':</span> ' + tlEscapeHtml(pt.questionText) + '</div>' +
            (pt.answerText ? '<div class="tk-tl-tt-ans">' + tlEscapeHtml(pt.answerText) + '</div>' : '') +
        '</div>';

    const activePks = [1001, 1002, 1003, 1004, 1005].filter(function (pk) {return ((pt.before && pt.before[pk]) || 0) > 0.005 || ((pt.after && pt.after[pk]) || 0) > 0.005});

    const beforeRankOrder = activePks.slice().sort(function (a, b) {
        const diff = ((pt.before && pt.before[b]) || 0) - ((pt.before && pt.before[a]) || 0);
        if (Math.abs(diff) > 1e-6) return diff;

        return a - b;
    });

    const afterRankOrder = activePks.slice().sort(function (a, b) {
        const diff = ((pt.after && pt.after[b]) || 0) - ((pt.after && pt.after[a]) || 0);
        if (Math.abs(diff) > 1e-6) return diff;

        return a - b;
    });

    const rankBefore = {};
    const rankAfter  = {};

    beforeRankOrder .forEach(function (pk, idx) {rankBefore [pk] = idx + 1});
    afterRankOrder  .forEach(function (pk, idx) {rankAfter  [pk] = idx + 1});

    const rowsHtml = afterRankOrder.map(function (pk) {
        const meta      = candMeta[pk] || {name: String(pk), color: "#888888"};
        const bVal      = (pt.before && pt.before   [pk]) || 0;
        const aVal      = (pt.after  && pt.after    [pk]) || 0;
        const rDelta    = rankBefore[pk] - rankAfter[pk];

        let rankBadge = "";

        if      (rDelta > 0) rankBadge = ' <span class="tk-tl-tt-rank is-up">▲ '    + rDelta            + '</span>';
        else if (rDelta < 0) rankBadge = ' <span class="tk-tl-tt-rank is-down">▼ '  + Math.abs(rDelta)  + '</span>';

        if (pt.kind === "start") return (
            '<div class="tk-tl-tt-row is-start">' +
                '<span class="tk-tl-tt-swatch" style="background:' + meta.color + '"></span>' +
                '<span class="tk-tl-tt-name-wrap"><span class="tk-tl-tt-name">' + tlEscapeHtml(meta.name) + '</span></span>' +
                '<span class="tk-tl-tt-val">' + aVal.toFixed(2) + '%</span>' +
            '</div>'
        );

        return (
            '<div class="tk-tl-tt-row">' +
                '<span class="tk-tl-tt-swatch" style="background:' + meta.color + '"></span>' +
                '<span class="tk-tl-tt-name-wrap"><span class="tk-tl-tt-name">' + tlEscapeHtml(meta.name) + '</span>' + rankBadge + '</span>' +
                '<span class="tk-tl-tt-nums">' +
                    '<span class="tk-tl-tt-before">' + bVal.toFixed(2) + '%</span>' +
                    '<span class="tk-tl-tt-arrow">▶</span>' +
                    '<span class="tk-tl-tt-after">' + aVal.toFixed(2) + '%</span>' +
                '</span>' +
            '</div>'
        );
    }).join("");

    return headerHtml + '<div class="tk-tl-tt-rows">' + rowsHtml + '</div>';
}

function tlEnsureTooltipEl() {
    let tip = document.getElementById("takafuji_tl_tooltip");

    if (!tip && document.body) {
        tip     = document.createElement("div");
        tip.id  = "takafuji_tl_tooltip";

        document.body.appendChild(tip);
    }

    return tip;
}

function tlHideTooltip() {
    const tip = document.getElementById("takafuji_tl_tooltip");
    if (tip) tip.classList.remove("is-visible");
}

function tlPositionTooltip(tip, clientX, clientY) {
    if (!tip) return;

    const pad   = 12;
    const vw    = window.innerWidth || 1024;
    const vh    = window.innerHeight || 768;

    tip.style.left  = "0px";
    tip.style.top   = "0px";

    tip.classList.add("is-visible");

    const rect  = tip.getBoundingClientRect();
    let x       = clientX + 16;
    let y       = clientY - rect.height / 2;

    if (x + rect.width + pad > vw)  x = clientX - rect.width - 16;
    if (x < pad)                    x = pad;
    if (y + rect.height + pad > vh) y = vh - rect.height - pad;
    if (y < pad)                    y = pad;

    tip.style.left  = Math.round(x) + "px";
    tip.style.top   = Math.round(y) + "px";
}

function renderTakafujiTimelinePanel(panel) {
    if (!panel) return;

    const candMeta      = tlGetCandidateMeta();
    const rawPts        = takafujiTimelineState.points;
    const baseShares    = takafujiTimelineState.baselineShares || (rawPts[0] && rawPts[0].before) || tlCaptureCurrentShares(true);

    const seriesPts = [{
        kind            : "start",
        label           : "Opening",
        questionText    : "Opening",
        answerText      : "",
        before          : baseShares,
        after           : baseShares
    }].concat(rawPts);

    const allPks        = [1001, 1002, 1003, 1004, 1005];
    const presentCands  = allPks.filter(function (pk) {return seriesPts.some(function (pt) {return ((pt.after && pt.after[pk]) || 0) > 0.005})});
    const lastPt        = seriesPts[seriesPts.length - 1];
    const finalCands    = presentCands.filter(function (pk) {return ((lastPt.after && lastPt.after[pk]) || 0) > 0.005});
    const isMobile      = typeof window !== "undefined" && window.innerWidth <= 768;
    const yAxisW        = 50;
    const padL          = 8;
    const padR          = 16;
    const padT          = 24;
    const padB          = 26;
    const n             = seriesPts.length;
    const xSlots        = [];
    const slotGroups    = [];

    for (let i = 0; i < n; i++) {
        if (i === 0) {
            xSlots      .push(0);
            slotGroups  .push([0]);
        } else if (seriesPts[i].kind === "transfer") {
            const sameSlot = xSlots[i - 1];

            xSlots                  .push(sameSlot);
            slotGroups[sameSlot]    .push(i);
        } else {
            const nextSlot = xSlots[i - 1] + 1;

            xSlots      .push(nextSlot);
            slotGroups  .push([i]);
        }
    }

    const maxSlot   = slotGroups.length - 1;
    const availW    = Math.max(240, (panel.clientWidth || 720) - (isMobile ? 34 : 66) - yAxisW);
    const plotSvgW  = isMobile ? Math.max(availW, Math.round(maxSlot * 18 + padL + padR)) : Math.max(540, availW);
    const plotW     = plotSvgW - padL - padR;

    function xFor(i) {return maxSlot <= 0 ? (padL + plotW / 2) : (padL + (xSlots[i] / maxSlot) * plotW)}
    let peak = 0;

    seriesPts.forEach(function (pt) {presentCands.forEach(function (pk) {
        const v = (pt.after && pt.after[pk]) || 0;
        if (v > peak) peak = v;
    })});

    const yMax      = Math.min(100, Math.max(10, Math.ceil(peak / 10) * 10));
    const pxPerTen  = 60;
    const plotH     = (yMax / 10) * pxPerTen;
    const H         = padT + plotH + padB;
    const yTicks    = [];

    for (let v = 0; v <= yMax; v += 10) yTicks.push(v);
    function yFor(pct) {return padT + plotH * (1 - Math.max(0, Math.min(yMax, pct)) / yMax)}

    const yAxisParts    = [];
    const plotParts     = [];

    yTicks.forEach(function (val) {
        const y         = yFor(val);
        const isCheck   = val === 10 || val === 50;
        const lblText   = (isCheck ? "▶ " : "") + val + "%";

        yAxisParts  .push('<text x="'   + (yAxisW - 7)  + '" y="'   + (y + 3.5) .toFixed(1) + '" text-anchor="end" class="tk-tl-axis-lbl">' + lblText + '</text>');
        plotParts   .push('<line x1="'  + padL          + '" y1="'  + y         .toFixed(1) + '" x2="' + (plotSvgW - padR) + '" y2="' + y.toFixed(1) + '" class="tk-tl-grid"/>');
    });

    seriesPts.forEach(function (pt, i) {
        if (pt.kind === "transfer") {
            const x = xFor(i);

            plotParts.push(
                '<line x1="'    + x.toFixed(1) + '" y1="'   + padT          + '" x2="' + x.toFixed(1) + '" y2="' + (H - padB) + '" class="tk-tl-grid"/>' +
                '<text x="'     + x.toFixed(1) + '" y="'    + (padT - 7)    + '" text-anchor="middle" class="tk-tl-axis-lbl">Primary</text>'
            );
        } else if (pt.exitLabel) {
            const x = xFor(i);

            plotParts.push(
                '<line x1="'    + x.toFixed(1) + '" y1="'   + padT          + '" x2="' + x.toFixed(1) + '" y2="' + (H - padB) + '" class="tk-tl-grid"/>' +
                '<text x="'     + x.toFixed(1) + '" y="'    + (padT - 7)    + '" text-anchor="middle" class="tk-tl-axis-lbl">' + tlEscapeHtml(pt.exitLabel) + '</text>'
            );
        }
    });

    const pointCoordsByCand = {};

    presentCands.forEach(function (pk) {
        const meta      = candMeta[pk] || {color: "#888888"};
        const dots      = [];
        const segments  = [];
        let curSeg      = [];

        for (let i = 0; i < n; i++) {
            const pt    = seriesPts[i];
            const x     = xFor(i);
            const val   = (pt.after && pt.after[pk]) || 0;
            const y     = yFor(val);

            dots.push({x: x, y: y, val: val});

            if (val > 0.005) {
                if (pt.kind === "transfer" && curSeg.length) {
                    segments.push(curSeg);
                    curSeg = [];
                }

                curSeg.push(x.toFixed(1) + "," + y.toFixed(1));
            } else {
                if (((pt.before && pt.before[pk]) || 0) > 0.005 && curSeg.length) {
                    const dropY = pt.kind === "transfer" ? yFor(pt.before[pk]) : y;
                    curSeg.push(x.toFixed(1) + "," + dropY.toFixed(1));
                }

                if (curSeg.length) {
                    segments.push(curSeg);
                    curSeg = [];
                }
            }
        }

        if (curSeg.length) segments.push(curSeg);
        pointCoordsByCand[pk] = dots;

        segments.forEach(function (seg) {
            if      (seg.length >=  2) plotParts.push('<polyline fill="none" stroke="' + meta.color + '" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" points="' + seg.join(" ") + '"/>');
            else if (seg.length === 1) {
                const xy = seg[0].split(",");
                plotParts.push('<circle cx="' + xy[0] + '" cy="' + xy[1] + '" r="2.5" fill="' + meta.color + '"/>');
            }
        });
    });

    let lastQIdx = -1;
    let lastQNum = 0;

    for (let i = n - 1; i >= 0; i--) if (seriesPts[i].kind === "question" || seriesPts[i].kind === "simulated") {
        lastQIdx = i;
        lastQNum = seriesPts[i].qNum;

        break;
    }

    const omitFiveBeforeLast = lastQNum > 0 ? Math.floor((lastQNum - 1) / 5) * 5 : 0;

    for (let i = 1; i < n; i++) {
        const pt = seriesPts[i];
        if (pt.kind !== "question" && pt.kind !== "simulated") continue;

        const isLast = i === lastQIdx;
        const isFive = pt.qNum % 5 === 0;

        if (!isLast && (!isFive || (lastQNum % 5 !== 0 && pt.qNum === omitFiveBeforeLast))) continue;

        const x = xFor(i);
        plotParts.push('<text x="' + x.toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle" class="tk-tl-axis-lbl">' + pt.qNum + '</text>');
    }

    plotParts.push('<line id="tk_tl_crosshair" x1="0" y1="' + padT + '" x2="0" y2="' + (H - padB) + '" class="tk-tl-crosshair" style="display:none"/>');

    presentCands.forEach(function (pk) {
        const meta = candMeta[pk] || {color: "#888888"};
        plotParts.push('<circle class="tk-tl-dot" data-cand-pk="' + pk + '" cx="0" cy="0" r="4.5" fill="' + meta.color + '" stroke="#ffffff" stroke-width="1.6" style="display:none"/>');
    });

    plotParts.push('<rect id="tk_tl_hitarea" x="' + padL + '" y="' + padT + '" width="' + plotW + '" height="' + plotH + '" fill="transparent" style="cursor:crosshair"/>');
    const legendOrder = finalCands.slice().sort(function (a, b) {return (((lastPt.after && lastPt.after[b]) || 0) - ((lastPt.after && lastPt.after[a]) || 0)) || (a - b)});

    const legendItemsHtml = legendOrder.map(function (pk) {
        const meta  = candMeta[pk] || {name: String(pk), color: "#888888"};
        const final = (lastPt.after && lastPt.after[pk]) || 0;

        return (
            '<span class="tk-tl-leg-item">' +
                '<span class="tk-tl-leg-swatch" style="background:' + meta.color + '"></span>' +
                '<span class="tk-tl-leg-name">' + tlEscapeHtml(meta.name) + '</span>' +
                '<span class="tk-tl-leg-val">' + final.toFixed(2) + '%</span>' +
            '</span>'
        );
    }).join("");

    panel.innerHTML =
        '<div class="tk-tl-card">' +
            '<div class="tk-tl-legend">' +
                '<div class="tk-tl-legend-track">' +
                    '<div class="tk-tl-legend-group">' + legendItemsHtml + '</div>' +
                    '<div class="tk-tl-legend-group tk-tl-legend-dup" aria-hidden="true">' + legendItemsHtml + '</div>' +
                '</div>' +
            '</div>' +
            '<div class="tk-tl-chart-wrap">' +
                '<svg class="tk-tl-yaxis-svg" width="' + yAxisW + '" height="' + H + '" viewBox="0 0 ' + yAxisW + ' ' + H + '">' +
                    yAxisParts.join("") +
                '</svg>' +
                '<div class="tk-tl-plot-scroll">' +
                    '<svg class="tk-tl-plot-svg" width="' + plotSvgW + '" height="' + H + '" viewBox="0 0 ' + plotSvgW + ' ' + H + '">' +
                        plotParts.join("") +
                    '</svg>' +
                '</div>' +
            '</div>' +
        '</div>';

    const legendEl = panel.querySelector(".tk-tl-legend");
    const firstGrp = panel.querySelector(".tk-tl-legend-group");

    if (legendEl && firstGrp) {
        legendEl.classList.remove("is-rolling");
        if (isMobile && firstGrp.scrollWidth > legendEl.clientWidth + 1) legendEl.classList.add("is-rolling");
    }

    const svgEl     = panel.querySelector("svg.tk-tl-plot-svg");
    const hitEl     = panel.querySelector("#tk_tl_hitarea");
    const crossEl   = panel.querySelector("#tk_tl_crosshair");

    if (!svgEl || !hitEl || !crossEl) return;

    function updateHoverAtClientPos(clientX, clientY) {
        const rect = svgEl.getBoundingClientRect();
        if (!rect || rect.width <= 0) return;

        const svgX  = ((clientX - rect.left) / rect.width) * plotSvgW;
        const frac  = Math.max(0, Math.min(1, (svgX - padL) / plotW));
        const slot  = maxSlot <= 0 ? 0 : Math.round(frac * maxSlot);
        const idxs  = slotGroups[slot] || [0];
        const idx   = idxs[idxs.length - 1];
        const pt    = seriesPts[idx];
        const cx    = xFor(idx);

        crossEl.setAttribute("x1", cx.toFixed(1));
        crossEl.setAttribute("x2", cx.toFixed(1));

        crossEl.style.display = "";

        panel.querySelectorAll(".tk-tl-dot").forEach(function (dot) {
            const pk        = Number(dot.getAttribute("data-cand-pk"));
            const arr       = pointCoordsByCand[pk];
            const coord     = arr && arr[idx];
            const dropped   = pt && pt.kind !== "transfer" && ((pt.before && pt.before[pk]) || 0) > 0.005 && ((pt.after && pt.after[pk]) || 0) <= 0.005;

            if (coord && (coord.val > 0.005 || dropped)) {
                dot.setAttribute("cx", coord.x.toFixed(1));
                dot.setAttribute("cy", coord.y.toFixed(1));

                dot.style.display = "";
            } else dot.style.display = "none";
        });

        const tip = tlEnsureTooltipEl();

        if (tip) {
            tip.innerHTML = idxs.map(function (ptIdx) {return tlBuildTooltipHtml(seriesPts[ptIdx], candMeta)}).join('<div class="tk-tl-tt-sep"></div>');
            tlPositionTooltip(tip, clientX, clientY);
        }
    }

    function clearHover() {
        crossEl.style.display = "none";
        panel.querySelectorAll(".tk-tl-dot").forEach(function (dot) {dot.style.display = "none"});
        tlHideTooltip();
    }

    hitEl.addEventListener("mousemove",     function (ev) {updateHoverAtClientPos(ev.clientX, ev.clientY)});
    hitEl.addEventListener("mouseleave",    clearHover);
    hitEl.addEventListener("click",         function (ev) {updateHoverAtClientPos(ev.clientX, ev.clientY)});

    const scrollEl = panel.querySelector(".tk-tl-plot-scroll");
    if (scrollEl) scrollEl.addEventListener("scroll", clearHover, {passive: true});
}

let takafujiTlResizeTimer = null;

if (typeof window !== "undefined" && !window._takafujiTlResizeBound) {
    window._takafujiTlResizeBound = true;

    window.addEventListener("resize", function () {
        if (!takafujiTimelineState.active) return;
        clearTimeout(takafujiTlResizeTimer);

        takafujiTlResizeTimer = setTimeout(function () {
            const panel = document.getElementById("takafuji_timeline_panel");
            if (panel && takafujiTimelineState.active) renderTakafujiTimelinePanel(panel);
        }, 120);
    });
}

function showTakafujiTimelineView(navParent) {
    const gw = document.getElementById("game_window");
    if (!gw || !navParent) return;

    if (typeof window !== "undefined" && typeof window.takafujiHideTransferView === "function") window.takafujiHideTransferView();

    takafujiTimelineState.active        = true;
    const navAnchor                     = navParent.parentElement === gw ? navParent : (navParent.closest("#game_window > *") || navParent);
    takafujiTimelineState.hiddenNodes   = [];

    Array.from(gw.children).forEach(function (ch) {
        if (ch === navAnchor || ch.id === "takafuji_timeline_panel" || ch.classList.contains("game_header"))    return;
        if (ch.style.display === "none")                                                                        return;

        takafujiTimelineState.hiddenNodes.push({el: ch, prevDisplay: ch.style.display});
        ch.style.display = "none";
    });

    let panel = document.getElementById("takafuji_timeline_panel");

    if (!panel) {
        panel       = document.createElement("div");
        panel.id    = "takafuji_timeline_panel";

        gw.insertBefore(panel, navAnchor);
    }

    panel.style.display = "";
    renderTakafujiTimelinePanel(panel);
}

function hideTakafujiTimelineView() {
    takafujiTimelineState.active = false;
    tlHideTooltip();

    const panel = document.getElementById("takafuji_timeline_panel");
    if (panel) panel.remove();

    (takafujiTimelineState.hiddenNodes || []).forEach(function (item) {if (item && item.el && item.el.isConnected) item.el.style.display = item.prevDisplay || ""});
    takafujiTimelineState.hiddenNodes = [];
}

if (typeof window !== "undefined") {
    window.takafujiEnsureTimelineBaseline   = tlEnsureBaseline;
    window.takafujiRecordTimelineStep       = takafujiRecordTimelineStep;
    window.takafujiMarkTimelineExit         = takafujiMarkTimelineExit;
    window.takafujiRecordTimelineTransfer   = takafujiRecordTimelineTransfer;
    window.takafujiFinalizeTimeline         = takafujiFinalizeTimeline;
    window.takafujiShowTimelineView         = showTakafujiTimelineView;
    window.takafujiHideTimelineView         = hideTakafujiTimelineView;
    window.takafujiIsTimelineActive         = function () {return Boolean(takafujiTimelineState.active)};
    window.takafujiGetTimelineState         = function () {return takafujiTimelineState};
}
