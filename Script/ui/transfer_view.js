const TAKAFUJI_TR_CANDS = [1001, 1002, 1003, 1004, 1005];

function trEscapeHtml(str) {return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function trGetCandidateMeta() {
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
            color       : c.fields.color_hex || "#888888"
        };
    }

    return map;
}

function trGetPrecinctList() {
    const ct     = typeof campaignTrail_temp !== "undefined" ? campaignTrail_temp : null;
    const states = (ct && Array.isArray(ct.states_json)) ? ct.states_json : [];

    return states.map(function (st) {return {
        pk      : Number(st.pk),
        abbr    : (st.fields && st.fields.abbr) || String(st.pk),
        name    : (st.fields && st.fields.name) || String(st.pk)
    }}).sort(function (a, b) {return a.name.localeCompare(b.name, undefined, {sensitivity: "base"})});
}

function trComputeUnitFlow(fromRaw, toRaw, unitElimWeights, elimSet) {
    const fSum  = TAKAFUJI_TR_CANDS.reduce(function (acc, pk) {return acc + Math.max(0, Number(fromRaw && fromRaw[pk]) || 0)}, 0);
    const tSum  = TAKAFUJI_TR_CANDS.reduce(function (acc, pk) {return acc + Math.max(0, Number(toRaw   && toRaw  [pk]) || 0)}, 0);
    const V     = tSum > 0 ? tSum : fSum;
    const flow  = {};
    const f     = {};
    const t     = {};

    TAKAFUJI_TR_CANDS.forEach(function (pk) {
        flow[pk] = {};
        TAKAFUJI_TR_CANDS.forEach(function (pk2) {flow[pk][pk2] = 0});

        f[pk] = fSum > 0 ? (Math.max(0, Number(fromRaw  && fromRaw  [pk]) || 0) / fSum) * V : 0;
        t[pk] = tSum > 0 ? (Math.max(0, Number(toRaw    && toRaw    [pk]) || 0) / tSum) * V : 0;
    });

    if (V <= 0) return {flow: flow, from: f, to: t, total: 0};

    const mid           = {};
    const elimOut       = {};
    const hasElimStep   = elimSet && elimSet.size > 0 && unitElimWeights;

    TAKAFUJI_TR_CANDS.forEach(function (pk) {mid[pk] = 0});

    if (hasElimStep) TAKAFUJI_TR_CANDS.forEach(function (pk) {
        if (elimSet.has(pk) && unitElimWeights[pk] && f[pk] > 0) {
            const wMap  = unitElimWeights[pk];
            let wSum    = 0;

            for (const k in wMap) {
                const rPk = Number(k);

                const w = Math.max(0, Number(wMap[k]) || 0);
                if (w > 0 && !elimSet.has(rPk)) wSum += w;
            }

            if (wSum > 0) {
                elimOut[pk] = {};

                for (const k in wMap) {
                    const rPk   = Number(k);
                    const w     = Math.max(0, Number(wMap[k]) || 0);

                    if (w > 0 && !elimSet.has(rPk)) {
                        const amt           =   f[pk] * (w / wSum);
                        elimOut[pk][rPk]    =   amt;
                        mid[rPk]            +=  amt;
                    }
                }

                return;
            }
        }

        mid[pk] += f[pk];
    });

    else TAKAFUJI_TR_CANDS.forEach(function (pk) {mid[pk] = f[pk]});

    const stay  = {};
    const loss  = {};
    const gain  = {};
    let totLoss = 0;

    TAKAFUJI_TR_CANDS.forEach(function (pk) {
        stay[pk] = Math.min(mid[pk],    t   [pk]);
        loss[pk] = Math.max(0,          mid [pk] - t    [pk]);
        gain[pk] = Math.max(0,          t   [pk] - mid  [pk]);

        totLoss += loss[pk];
    });

    const stepB = {};

    TAKAFUJI_TR_CANDS.forEach(function (a) {
        stepB[a] = {};

        TAKAFUJI_TR_CANDS.forEach(function (b) {
            let v = (a === b) ? stay[a] : 0;
            if (totLoss > 1e-9 && loss[a] > 0 && gain[b] > 0) v += loss[a] * (gain[b] / totLoss);
            stepB[a][b] = v;
        });
    });

    if (hasElimStep) TAKAFUJI_TR_CANDS.forEach(function (src) {
        if (elimOut[src]) for (const rKey in elimOut[src]) {
            const rPk = Number(rKey);
            const amt = elimOut[src][rPk];

            if (amt > 0 && mid[rPk] > 1e-9) TAKAFUJI_TR_CANDS.forEach(function (dst) {flow[src][dst] += amt * (stepB[rPk][dst] / mid[rPk])});
        }

        else if (f[src] > 0 && mid[src] > 1e-9) TAKAFUJI_TR_CANDS.forEach(function (dst) {flow[src][dst] += f[src] * (stepB[src][dst] / mid[src])});
    });

    else TAKAFUJI_TR_CANDS.forEach(function (a) {TAKAFUJI_TR_CANDS.forEach(function (b) {flow[a][b] = stepB[a][b]})})
    return {flow: flow, from: f, to: t, total: V};
}

function trComputeStageFlow(fromSnap, toSnap, selectedSt, elimWeights, elimPks) {
    const elimSet = new Set(Array.isArray(elimPks) ? elimPks.map(Number) : []);

    if (selectedSt !== "ALL") {
        const stPk      = Number(selectedSt);
        const fMap      = (fromSnap     && fromSnap .byState && fromSnap    .byState[stPk]) || {};
        const tMap      = (toSnap       && toSnap   .byState && toSnap      .byState[stPk]) || {};
        const stWeights = (elimWeights  && elimWeights[stPk])                               || null;

        return trComputeUnitFlow(fMap, tMap, stWeights, elimSet);
    }

    const stateKeys = new Set();

    if (fromSnap    && fromSnap .byState)   Object.keys(fromSnap    .byState).forEach(function (k) {stateKeys.add(Number(k))});
    if (toSnap      && toSnap   .byState)   Object.keys(toSnap      .byState).forEach(function (k) {stateKeys.add(Number(k))});
    if (!stateKeys.size)                    return trComputeUnitFlow((fromSnap && fromSnap.total) || {}, (toSnap && toSnap.total) || {}, null, elimSet);

    const aggFlow   = {};
    const aggFrom   = {};
    const aggTo     = {};
    let aggTotal    = 0;

    TAKAFUJI_TR_CANDS.forEach(function (pk) {
        aggFlow[pk] = {};
        aggFrom[pk] = 0;
        aggTo  [pk] = 0;

        TAKAFUJI_TR_CANDS.forEach(function (pk2) {aggFlow[pk][pk2] = 0});
    });

    stateKeys.forEach(function (stPk) {
        const fMap      = (fromSnap     && fromSnap .byState && fromSnap    .byState[stPk]) || {};
        const tMap      = (toSnap       && toSnap   .byState && toSnap      .byState[stPk]) || {};
        const stWeights = (elimWeights  && elimWeights[stPk])                               || null;
        const unit      = trComputeUnitFlow(fMap, tMap, stWeights, elimSet);

        aggTotal += unit.total;

        TAKAFUJI_TR_CANDS.forEach(function (a) {
            aggFrom [a] += unit.from    [a];
            aggTo   [a] += unit.to      [a];

            TAKAFUJI_TR_CANDS.forEach(function (b) {aggFlow[a][b] += unit.flow[a][b]});
        });
    });

    return {flow: aggFlow, from: aggFrom, to: aggTo, total: aggTotal};
}

function trEnsureTooltipEl() {
    let tip = document.getElementById("takafuji_tr_tooltip");

    if (!tip && document.body) {
        tip     = document.createElement("div");
        tip.id  = "takafuji_tr_tooltip";

        document.body.appendChild(tip);
    }

    return tip;
}

function trHideTooltip() {
    const tip = document.getElementById("takafuji_tr_tooltip");
    if (tip) tip.classList.remove("is-visible");
}

function trPositionTooltip(tip, clientX, clientY) {
    if (!tip) return;

    const pad   = 12;
    const vw    = window.innerWidth     || 1024;
    const vh    = window.innerHeight    || 768;

    tip.style.left  = "0px";
    tip.style.top   = "0px";

    tip.classList.add("is-visible");
    const rect = tip.getBoundingClientRect();

    let x = clientX + 16;
    let y = clientY - rect.height / 2;

    if (x + rect.width  + pad > vw) x = clientX - rect.width - 16;
    if (x < pad)                    x = pad;
    if (y + rect.height + pad > vh) y = vh - rect.height - pad;
    if (y < pad)                    y = pad;

    tip.style.left  = Math.round(x) + "px";
    tip.style.top   = Math.round(y) + "px";
}

function trBuildModel(selectedSt) {
    const st = typeof takafujiTransferState !== "undefined" ? takafujiTransferState : null;
    if (!st) return null;

    const ct = typeof campaignTrail_temp !== "undefined" ? campaignTrail_temp : null;
    if (!st.finalized && typeof window !== "undefined" && typeof window.takafujiFinalizeTransfer === "function") window.takafujiFinalizeTransfer((ct && ct.final_overall_results) || []);

    const opening   = st.opening || {byState: {}, total: trMakeEmptyCandMap(), grandTotal: 0};
    const primary   = st.primary || opening;
    const hasRunoff = Boolean(st.hasRunoff && st.runoff && st.runoff.grandTotal > 0);
    const runoff    = hasRunoff ? st.runoff : null;
    const flowOP    = trComputeStageFlow(opening, primary, selectedSt, null, null);

    if (hasRunoff) {
        const flowPR = trComputeStageFlow(primary, runoff, selectedSt, st.elimWeights, st.elimPks);

        return {
            stages: [
                {key: "opening",    label: "Opening",   votes: flowOP.from, total: flowOP.total},
                {key: "primary",    label: "Primary",   votes: flowOP.to,   total: flowOP.total},
                {key: "runoff",     label: "Runoff",    votes: flowPR.to,   total: flowPR.total}
            ],

            links: [
                {fromIdx: 0, toIdx: 1, fromLabel: "Opening", toLabel: "Primary",    flow: flowOP.flow, total: flowOP.total},
                {fromIdx: 1, toIdx: 2, fromLabel: "Primary", toLabel: "Runoff",     flow: flowPR.flow, total: flowPR.total}
            ],

            elimSet: new Set(Array.isArray(st.elimPks) ? st.elimPks.map(Number) : [])
        };
    }

    const secondLabel = st.endedAtPrimary ? "Primary" : "Final";

    return {
        stages  : [
            {key: "opening", label: "Opening",      votes: flowOP.from, total: flowOP.total},
            {key: "primary", label: secondLabel,    votes: flowOP.to,   total: flowOP.total}
        ],

        links   : [{fromIdx: 0, toIdx: 1, fromLabel: "Opening", toLabel: secondLabel, flow: flowOP.flow, total: flowOP.total}],
        elimSet : new Set()
    };
}

function trPossessive(name) {
    const s = String(name || "").trim();
    return /s$/i.test(s) ? (s + "'") : (s + "'s");
}

function trBuildRibbonTooltipHtml(rb, model, candMeta) {
    const srcMeta   = candMeta[rb.srcPk] || {name: String(rb.srcPk), color: "#888888"};
    const dstMeta   = candMeta[rb.dstPk] || {name: String(rb.dstPk), color: "#888888"};
    const srcTot    = (model.stages[rb.fromIdx] .votes[rb.srcPk]) || 0;
    const dstTot    = (model.stages[rb.toIdx]   .votes[rb.dstPk]) || 0;
    const grandTot  = rb.stageTotal || 1;
    const pctCampus = (rb.votes / grandTot) * 100;
    const pctOfSrc  = srcTot > 0 ? (rb.votes / srcTot) * 100 : 0;
    const pctOfDst  = dstTot > 0 ? (rb.votes / dstTot) * 100 : 0;
    const isRetain  = rb.srcPk === rb.dstPk;

    const headHtml = isRetain
        ? '<div class="tk-tr-tt-head is-centered">' +
              '<div class="tk-tr-tt-stage">' + trEscapeHtml(rb.fromLabel) + ' ▶ ' + trEscapeHtml(rb.toLabel) + '</div>' +
          '</div>'
        : '<div class="tk-tr-tt-head is-centered">' +
              '<div class="tk-tr-tt-stage">' + trEscapeHtml(rb.fromLabel) + ' ▶ ' + trEscapeHtml(rb.toLabel) + '</div>' +
              '<div class="tk-tr-tt-title">' +
                  '<span class="tk-tr-tt-swatch" style="background:' + srcMeta.color + '"></span>' +
                  '<span class="tk-tr-tt-cand">' + trEscapeHtml(srcMeta.name) + '</span>' +
                  '<span class="tk-tr-tt-arrow">▶</span>' +
                  '<span class="tk-tr-tt-swatch" style="background:' + dstMeta.color + '"></span>' +
                  '<span class="tk-tr-tt-cand">' + trEscapeHtml(dstMeta.name) + '</span>' +
              '</div>' +
          '</div>';

    const srcShareLbl = isRetain
        ? ('Share of ' + trEscapeHtml(rb.fromLabel))
        : ('Share of ' + trEscapeHtml(trPossessive(srcMeta.name)) + ' ' + trEscapeHtml(rb.fromLabel));

    const dstShareLbl = isRetain
        ? ('Share of ' + trEscapeHtml(rb.toLabel))
        : ('Share of ' + trEscapeHtml(trPossessive(dstMeta.name)) + ' ' + trEscapeHtml(rb.toLabel));

    return (headHtml +
    '<div class="tk-tr-tt-rows">' +
        '<div class="tk-tr-tt-stat"><span>Voters</span><span class="tk-tr-tt-val">' + Math.round(rb.votes).toLocaleString() + ' <span class="tk-tr-tt-muted">(' + pctCampus.toFixed(2) + '%)</span></span></div>' +
        '<div class="tk-tr-tt-stat"><span>' + srcShareLbl + '</span><span class="tk-tr-tt-val">' + pctOfSrc.toFixed(2) + '%</span></div>' +
        '<div class="tk-tr-tt-stat"><span>' + dstShareLbl + '</span><span class="tk-tr-tt-val">' + pctOfDst.toFixed(2) + '%</span></div>' +
    '</div>');
}

function trBuildNodeTooltipHtml(stageIdx, pk, model, candMeta) {
    const stage     = model.stages[stageIdx];
    const meta      = candMeta[pk] || {name: String(pk), color: "#888888"};
    const votes     = (stage.votes && stage.votes[pk]) || 0;
    const pct       = stage.total > 0 ? (votes / stage.total) * 100 : 0;
    const sections  = [];
    const inLink    = model.links.find(function (l) {return l.toIdx === stageIdx});

    if (inLink && votes > 0) {
        const items = TAKAFUJI_TR_CANDS.map(function (srcPk) {
            return {pk: srcPk, votes: (inLink.flow[srcPk] && inLink.flow[srcPk][pk]) || 0};
        }).filter(function (x) {return x.votes >= 0.5}).sort(function (a, b) {return b.votes - a.votes});

        if (items.length) {
            const rows = items.map(function (it) {
                const m = candMeta[it.pk] || {name: String(it.pk), color: "#888888"};
                const p = (it.votes / votes) * 100;

                return ('<div class="tk-tr-tt-row">' +
                    '<span class="tk-tr-tt-swatch" style="background:' + m.color + '"></span>' +
                    '<span class="tk-tr-tt-name">'  + trEscapeHtml(m.name) + '</span>' +
                    '<span class="tk-tr-tt-val">'   + Math.round(it.votes).toLocaleString() + ' <span class="tk-tr-tt-muted">(' + p.toFixed(2) + '%)</span></span>' +
                '</div>');
            }).join("");

            sections.push('<div class="tk-tr-tt-sec"><div class="tk-tr-tt-sec-lbl">From ' + trEscapeHtml(inLink.fromLabel) + '</div>' + rows + '</div>');
        }
    }

    const outLink = model.links.find(function (l) {return l.fromIdx === stageIdx});

    if (outLink && votes > 0) {
        const items = TAKAFUJI_TR_CANDS.map(function (dstPk) {
            return {pk: dstPk, votes: (outLink.flow[pk] && outLink.flow[pk][dstPk]) || 0};
        }).filter(function (x) {return x.votes >= 0.5}).sort(function (a, b) {return b.votes - a.votes});

        if (items.length) {
            const rows = items.map(function (it) {
                const m = candMeta[it.pk] || {name: String(it.pk), color: "#888888"};
                const p = (it.votes / votes) * 100;

                return ('<div class="tk-tr-tt-row">' +
                    '<span class="tk-tr-tt-swatch" style="background:' + m.color + '"></span>' +
                    '<span class="tk-tr-tt-name">' + trEscapeHtml(m.name) + '</span>' +
                    '<span class="tk-tr-tt-val">' + Math.round(it.votes).toLocaleString() + ' <span class="tk-tr-tt-muted">(' + p.toFixed(2) + '%)</span></span>' +
                '</div>');
            }).join("");

            sections.push('<div class="tk-tr-tt-sec"><div class="tk-tr-tt-sec-lbl">To ' + trEscapeHtml(outLink.toLabel) + '</div>' + rows + '</div>');
        }
    }

    return ('<div class="tk-tr-tt-head">' +
        '<div class="tk-tr-tt-stage">' + trEscapeHtml(stage.label) + '</div>' +
        '<div class="tk-tr-tt-title">' +
            '<span class="tk-tr-tt-swatch" style="background:' + meta.color + '"></span>' +
            '<span class="tk-tr-tt-cand">' + trEscapeHtml(meta.name) + '</span>' +
            '<span class="tk-tr-tt-head-val">' + Math.round(votes).toLocaleString() + ' <span class="tk-tr-tt-muted">(' + pct.toFixed(2) + '%)</span></span>' +
        '</div>' +
    '</div>' + sections.join(""));
}

function renderTakafujiTransferPanel(panel) {
    if (!panel) return;

    const st            = typeof takafujiTransferState !== "undefined" ? takafujiTransferState : {selectedSt: "ALL"};
    const selectedSt    = st.selectedSt || "ALL";
    const candMeta      = trGetCandidateMeta();
    const precincts     = trGetPrecinctList();
    const model         = trBuildModel(selectedSt);

    if (!model || !model.stages.length) {
        panel.innerHTML = '<div class="tk-tr-card"><div class="tk-tr-empty">No voter transfer data available.</div></div>';
        return;
    }

    const numStages = model.stages.length;
    const isMobile  = typeof window !== "undefined" && window.innerWidth <= 768;
    const availW    = Math.max(240, (panel.clientWidth || 720) - (isMobile ? 24 : 70));
    const svgW      = isMobile ? Math.max(availW, numStages === 3 ? 560 : 380) : Math.max(480, availW);
    const barW      = 14;
    const padL      = isMobile ? 64 : 78;
    const padR      = isMobile ? 64 : 78;
    const padT      = 30;
    const padB      = 14;
    const nodeGap   = 12;
    const chartH    = 380;
    const svgH      = padT + chartH + padB;
    const innerW    = Math.max(120, svgW - padL - padR - barW);
    const colX      = [];

    for (let s = 0; s < numStages; s++) colX.push(numStages === 1 ? padL : padL + (s / (numStages - 1)) * innerW);

    const stageNodes = model.stages.map(function (stage, sIdx) {
        const active = TAKAFUJI_TR_CANDS.map(function (pk) {
            const v = (stage.votes && stage.votes[pk]) || 0;
            const p = stage.total > 0 ? (v / stage.total) * 100 : 0;

            return {pk: pk, votes: v, pct: p};
        }).filter(function (c) {return c.pct > 0.01}).sort(function (a, b) {return b.votes - a.votes || a.pk - b.pk});

        const n         = active.length;
        const usableH   = Math.max(60, chartH - Math.max(0, n - 1) * nodeGap);
        const minH      = 4;
        const sumV      = active.reduce(function (acc, c) {return acc + c.votes}, 0) || 1;
        const rawHs     = active.map(function (c) {return Math.max(minH, (c.votes / sumV) * usableH)});
        const rawSumH   = rawHs.reduce(function (acc, h) {return acc + h}, 0) || 1;
        const scaleH    = usableH / rawSumH;
        let curY        = padT;
        const byPk      = {};
        const list      = [];

        active.forEach(function (c, idx) {
            const h = rawHs[idx] * scaleH;

            const node = {
                stageIdx    : sIdx,
                pk          : c.pk,
                votes       : c.votes,
                pct         : c.pct,
                x           : colX[sIdx],
                y           : curY,
                h           : h,
                outY        : curY,
                inY         : curY
            };

            byPk[c.pk] = node;
            list.push(node);
            curY += h + nodeGap;
        });

        return {list: list, byPk: byPk};
    });

    const defsParts     = [];
    const ribbonParts   = [];
    const nodeParts     = [];
    const labelParts    = [];
    const ribbons       = [];

    model.links.forEach(function (link, lIdx) {
        const fromNodes = stageNodes[link.fromIdx];
        const toNodes   = stageNodes[link.toIdx];

        fromNodes   .list.forEach(function (sNode) {sNode.outY  = sNode.y});
        toNodes     .list.forEach(function (tNode) {tNode.inY   = tNode.y});

        const pairs = [];

        fromNodes.list.forEach(function (sNode, sOrd) {toNodes.list.forEach(function (tNode, tOrd) {
            const v = (link.flow[sNode.pk] && link.flow[sNode.pk][tNode.pk]) || 0;
            if (v < 0.5) return;

            pairs.push({
                sNode   : sNode,
                tNode   : tNode,
                sOrd    : sOrd,
                tOrd    : tOrd,
                votes   : v
            });
        })});

        const outOrder  = pairs.slice().sort(function (a, b) {return a.sOrd - b.sOrd || a.tOrd - b.tOrd});
        const inOrder   = pairs.slice().sort(function (a, b) {return a.tOrd - b.tOrd || a.sOrd - b.sOrd});
        const outGeom   = new Map();
        const inGeom    = new Map();

        outOrder.forEach(function (p) {
            const h = p.sNode.votes > 0 ? (p.votes / p.sNode.votes) * p.sNode.h : 0;
            outGeom.set(p, {y0: p.sNode.outY, y1: p.sNode.outY + h});
            p.sNode.outY += h;
        });

        inOrder.forEach(function (p) {
            const h = p.tNode.votes > 0 ? (p.votes / p.tNode.votes) * p.tNode.h : 0;
            inGeom.set(p, {y0: p.tNode.inY, y1: p.tNode.inY + h});
            p.tNode.inY += h;
        });

        pairs.sort(function (a, b) {
            const aRet = a.sNode.pk === a.tNode.pk ? 0 : 1;
            const bRet = b.sNode.pk === b.tNode.pk ? 0 : 1;

            if (aRet !== bRet) return aRet - bRet;
            return b.votes - a.votes;
        });

        pairs.forEach(function (p) {
            const og = outGeom.get(p);
            const ig = inGeom .get(p);
            const x0 = p.sNode.x + barW;
            const x1 = p.tNode.x;
            const mx = (x0 + x1) / 2;

            const srcMeta   = candMeta[p.sNode.pk] || {color: "#888888"};
            const dstMeta   = candMeta[p.tNode.pk] || {color: "#888888"};
            const isRetain  = p.sNode.pk === p.tNode.pk;
            const rId       = ribbons.length;
            let fillAttr    = srcMeta.color;

            if (!isRetain) {
                const gId = "tk_tr_grad_" + lIdx + "_" + p.sNode.pk + "_" + p.tNode.pk;

                defsParts.push('<linearGradient id="'   + gId + '" gradientUnits="userSpaceOnUse" x1="' + x0.toFixed(1) + '" y1="0" x2="' + x1.toFixed(1) + '" y2="0">' +
                    '<stop offset="0%" stop-color="'    + srcMeta.color + '"/>' +
                    '<stop offset="100%" stop-color="'  + dstMeta.color + '"/>' +
                '</linearGradient>');

                fillAttr = "url(#" + gId + ")";
            }

            const dPath =
                "M "    + x0.toFixed(1) + "," + og.y0.toFixed(1) +
                " C "   + mx.toFixed(1) + "," + og.y0.toFixed(1) + " " + mx.toFixed(1) + "," + ig.y0.toFixed(1) + " " + x1.toFixed(1) + "," + ig.y0.toFixed(1) +
                " L "   + x1.toFixed(1) + "," + ig.y1.toFixed(1) +
                " C "   + mx.toFixed(1) + "," + ig.y1.toFixed(1) + " " + mx.toFixed(1) + "," + og.y1.toFixed(1) + " " + x0.toFixed(1) + "," + og.y1.toFixed(1) +
                " Z";

            ribbons.push({
                id          : rId,
                fromIdx     : link.fromIdx,
                toIdx       : link.toIdx,
                fromLabel   : link.fromLabel,
                toLabel     : link.toLabel,
                srcPk       : p.sNode.pk,
                dstPk       : p.tNode.pk,
                votes       : p.votes,
                stageTotal  : link.total
            });

            ribbonParts.push('<path class="tk-tr-ribbon ' + (isRetain ? 'is-retain' : 'is-transfer') + '"' +
                ' data-rb-id="'     + rId           + '"' +
                ' data-from-s="'    + link.fromIdx  + '"' +
                ' data-from-pk="'   + p.sNode.pk    + '"' +
                ' data-to-s="'      + link.toIdx    + '"' +
                ' data-to-pk="'     + p.tNode.pk    + '"' +
                ' d="'              + dPath         + '"' +
                ' fill="'           + fillAttr      + '"/>'
            );
        });
    });

    model.stages.forEach(function (stage, sIdx) {
        const cx = colX[sIdx] + barW / 2;
        labelParts.push('<text x="' + cx.toFixed(1) + '" y="16" text-anchor="middle" class="tk-tr-col-head">' + trEscapeHtml(stage.label) + '</text>');

        stageNodes[sIdx].list.forEach(function (node) {
            const meta = candMeta[node.pk] || {name: String(node.pk), color: "#888888"};
            const midY = node.y + node.h / 2;

            nodeParts.push('<rect class="tk-tr-node"'               +
                ' data-stage="' + sIdx                              + '"' +
                ' data-pk="'    + node.pk                           + '"' +
                ' x="'          + node.x.toFixed(1)                 + '"' +
                ' y="'          + node.y.toFixed(1)                 + '"' +
                ' width="'      + barW                              + '"' +
                ' height="'     + Math.max(2, node.h).toFixed(1)    + '"' +
                ' rx="2.5"'     +
                ' fill="'       + meta.color                        + '"/>'
            );

            if (node.pct >= 5) {
                if (sIdx === 0) {labelParts.push(
                    '<text x="' + (node.x - 8).toFixed(1) + '" y="' + (midY - 2)    .toFixed(1) + '" text-anchor="end" class="tk-tr-lbl-name">' + trEscapeHtml(meta.name)   + '</text>' +
                    '<text x="' + (node.x - 8).toFixed(1) + '" y="' + (midY + 11)   .toFixed(1) + '" text-anchor="end" class="tk-tr-lbl-pct">'  + node.pct.toFixed(2)       + '%</text>'
                )} else if (sIdx === numStages - 1) {labelParts.push(
                    '<text x="' + (node.x + barW + 8).toFixed(1) + '" y="' + (midY - 2)     .toFixed(1) + '" text-anchor="start" class="tk-tr-lbl-name">'   + trEscapeHtml(meta.name)   + '</text>' +
                    '<text x="' + (node.x + barW + 8).toFixed(1) + '" y="' + (midY + 11)    .toFixed(1) + '" text-anchor="start" class="tk-tr-lbl-pct">'    + node.pct.toFixed(2)       + '%</text>'
                )} else if (node.h >= 16) {
                    const pctTxt    = node.pct.toFixed(2) + "%";
                    const maxChars  = Math.max(meta.name.length, pctTxt.length);
                    const pillW     = Math.max(40, maxChars * 5.8 + 8);
                    const pillH     = 26;
                    const px        = cx - pillW / 2;
                    const py        = midY - pillH / 2;

                    labelParts.push('<g class="tk-tr-mid-pill">' +
                        '<rect x="' + px.toFixed(1) + '" y="' + py              .toFixed(1) + '" width="' + pillW.toFixed(1) + '" height="' + pillH + '" rx="4" fill="rgba(4, 20, 24, 0.84)" stroke="' + meta.color + '" stroke-opacity="0.65" stroke-width="1"/>' +
                        '<text x="' + cx.toFixed(1) + '" y="' + (midY - 2)      .toFixed(1) + '" text-anchor="middle" class="tk-tr-lbl-mid">'       + trEscapeHtml(meta.name)   + '</text>' +
                        '<text x="' + cx.toFixed(1) + '" y="' + (midY + 9.5)    .toFixed(1) + '" text-anchor="middle" class="tk-tr-lbl-mid-pct">'   + trEscapeHtml(pctTxt)      + '</text>' +
                    '</g>');
                }
            }
        });
    });

    const precinctOptsHtml = '<option value="ALL"' + (selectedSt === "ALL" ? ' selected' : '') + '>Campus-Wide</option>' + precincts.map(function (p) {
        const selAttr = String(selectedSt) === String(p.pk) ? ' selected' : '';
        return '<option value="' + p.pk + '"' + selAttr + '>' + trEscapeHtml(p.name) + '</option>';
    }).join("");

    panel.innerHTML =
        '<div class="tk-tr-card">' +
            '<div class="tk-tr-head">' +
                '<select id="takafuji_tr_precinct_select" class="tk-tr-select" aria-label="Select Precinct">' + precinctOptsHtml + '</select>' +
            '</div>' +
            '<div class="tk-tr-chart-scroll">' +
                '<svg class="tk-tr-svg" width="' + svgW + '" height="' + svgH + '" viewBox="0 0 ' + svgW + ' ' + svgH + '">' +
                    '<defs>' + defsParts.join("") + '</defs>' +
                    '<g class="tk-tr-ribbons">' + ribbonParts.join("") + '</g>' +
                    '<g class="tk-tr-nodes">'   + nodeParts.join("")   + '</g>' +
                    '<g class="tk-tr-labels">'  + labelParts.join("")  + '</g>' +
                '</svg>' +
            '</div>' +
        '</div>';

    const selEl = panel.querySelector("#takafuji_tr_precinct_select");

    if (selEl) selEl.addEventListener("change", function () {
        if (typeof takafujiTransferState !== "undefined") takafujiTransferState.selectedSt = selEl.value;

        trHideTooltip               ();
        renderTakafujiTransferPanel (panel);
    });

    const svgEl     = panel.querySelector("svg.tk-tr-svg");
    const ribbonEls = Array.from(panel.querySelectorAll(".tk-tr-ribbon"));
    const nodeEls   = Array.from(panel.querySelectorAll(".tk-tr-node"));

    function clearHighlight() {
        ribbonEls   .forEach(function (el) {el.classList.remove("is-dimmed", "is-active")});
        nodeEls     .forEach(function (el) {el.classList.remove("is-dimmed", "is-active")});

        trHideTooltip();
    }

    function highlightRibbon(rId, clientX, clientY) {
        const rb = ribbons[rId];
        if (!rb) return;

        ribbonEls.forEach(function (el) {
            const match = Number(el.getAttribute("data-rb-id")) === rId;

            el.classList.toggle("is-active",    match);
            el.classList.toggle("is-dimmed",    !match);
        });

        nodeEls.forEach(function (el) {
            const s     = Number(el.getAttribute("data-stage"));
            const pk    = Number(el.getAttribute("data-pk"));
            const match = (s === rb.fromIdx && pk === rb.srcPk) || (s === rb.toIdx && pk === rb.dstPk);

            el.classList.toggle("is-active",    match);
            el.classList.toggle("is-dimmed",    !match);
        });

        const tip = trEnsureTooltipEl();

        if (tip) {
            tip.innerHTML = trBuildRibbonTooltipHtml(rb, model, candMeta);
            trPositionTooltip(tip, clientX, clientY);
        }
    }

    function highlightNode(stageIdx, pk, clientX, clientY) {
        const linkedNodes = new Set([stageIdx + ":" + pk]);

        ribbonEls.forEach(function (el) {
            const fs    = Number(el.getAttribute("data-from-s"));
            const fpk   = Number(el.getAttribute("data-from-pk"));
            const ts    = Number(el.getAttribute("data-to-s"));
            const tpk   = Number(el.getAttribute("data-to-pk"));
            const match = (fs === stageIdx && fpk === pk) || (ts === stageIdx && tpk === pk);

            el.classList.toggle("is-active",    match);
            el.classList.toggle("is-dimmed",    !match);

            if (match) {
                linkedNodes.add(fs + ":" + fpk);
                linkedNodes.add(ts + ":" + tpk);
            }
        });

        nodeEls.forEach(function (el) {
            const key   = el.getAttribute("data-stage") + ":" + el.getAttribute("data-pk");
            const match = linkedNodes.has(key);

            el.classList.toggle("is-active", match);
            el.classList.toggle("is-dimmed", !match);
        });

        const tip = trEnsureTooltipEl();

        if (tip) {
            tip.innerHTML = trBuildNodeTooltipHtml(stageIdx, pk, model, candMeta);
            trPositionTooltip(tip, clientX, clientY);
        }
    }

    ribbonEls.forEach(function (el) {
        const rId = Number(el.getAttribute("data-rb-id"));

        el.addEventListener("mousemove",    function (ev) {highlightRibbon(rId, ev.clientX, ev.clientY)});
        el.addEventListener("click",        function (ev) {highlightRibbon(rId, ev.clientX, ev.clientY)});
        el.addEventListener("mouseleave",   clearHighlight);
    });

    nodeEls.forEach(function (el) {
        const sIdx  = Number(el.getAttribute("data-stage"));
        const pk    = Number(el.getAttribute("data-pk"));

        el.addEventListener("mousemove",    function (ev) {highlightNode(sIdx, pk, ev.clientX, ev.clientY)});
        el.addEventListener("click",        function (ev) {highlightNode(sIdx, pk, ev.clientX, ev.clientY)});
        el.addEventListener("mouseleave",   clearHighlight);
    });

    if (svgEl) svgEl.addEventListener("mouseleave", clearHighlight);

    const scrollEl = panel.querySelector(".tk-tr-chart-scroll");
    if (scrollEl) scrollEl.addEventListener("scroll", clearHighlight, {passive: true});
}

let takafujiTrResizeTimer = null;

if (typeof window !== "undefined" && !window._takafujiTrResizeBound) {
    window._takafujiTrResizeBound = true;

    window.addEventListener("resize", function () {
        if (typeof takafujiTransferState === "undefined" || !takafujiTransferState.active) return;
        clearTimeout(takafujiTrResizeTimer);

        takafujiTrResizeTimer = setTimeout(function () {
            const panel = document.getElementById("takafuji_transfer_panel");
            if (panel && takafujiTransferState.active) renderTakafujiTransferPanel(panel);
        }, 120);
    });
}

function showTakafujiTransferView(navParent) {
    const gw = document.getElementById("game_window");
    if (!gw || !navParent) return;

    if (typeof window !== "undefined" && typeof window.takafujiHideTimelineView === "function") window.takafujiHideTimelineView();

    takafujiTransferState.active        = true;
    const navAnchor                     = navParent.parentElement === gw ? navParent : (navParent.closest("#game_window > *") || navParent);
    takafujiTransferState.hiddenNodes   = [];

    Array.from(gw.children).forEach(function (ch) {
        if (ch === navAnchor || ch.id === "takafuji_transfer_panel" || ch.classList.contains("game_header"))    return;
        if (ch.style.display === "none")                                                                        return;

        takafujiTransferState.hiddenNodes.push({el: ch, prevDisplay: ch.style.display});
        ch.style.display = "none";
    });

    let panel = document.getElementById("takafuji_transfer_panel");

    if (!panel) {
        panel       = document.createElement("div");
        panel.id    = "takafuji_transfer_panel";

        gw.insertBefore(panel, navAnchor);
    }

    panel.style.display = "";
    renderTakafujiTransferPanel(panel);
}

function hideTakafujiTransferView() {
    if (typeof takafujiTransferState !== "undefined") takafujiTransferState.active = false;
    trHideTooltip();

    const panel = document.getElementById("takafuji_transfer_panel");
    if (panel) panel.remove();

    if (typeof takafujiTransferState !== "undefined") {
        (takafujiTransferState.hiddenNodes || []).forEach(function (item) {if (item && item.el && item.el.isConnected) item.el.style.display = item.prevDisplay || ""});
        takafujiTransferState.hiddenNodes = [];
    }
}

if (typeof window !== "undefined") {
    window.takafujiShowTransferView = showTakafujiTransferView;
    window.takafujiHideTransferView = hideTakafujiTransferView;
    window.takafujiIsTransferActive = function () {return typeof takafujiTransferState !== "undefined" && Boolean(takafujiTransferState.active)};
}