function getContrastTextColor(color) {
    if (!color) return "#111111";

    let r = 200;
    let g = 200;
    let b = 200;

    const hex = String(color).trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);

    if (hex) {
        const h = hex[1].length === 3 ? hex[1].split("").map(c => c + c).join("") : hex[1];

        r = parseInt(h.slice(0, 2), 16);
        g = parseInt(h.slice(2, 4), 16);
        b = parseInt(h.slice(4, 6), 16);
    } else {
        const rgb = String(color).match(/rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);

        if (rgb) {
            r = parseInt(rgb[1], 10);
            g = parseInt(rgb[2], 10);
            b = parseInt(rgb[3], 10);
        }
    }

    const brightness = (r * 299 + g * 587 + b * 114) / 1000;
    return brightness >= 145 ? "#111111" : "#ffffff";
}

function shadeHexTowardWhite(hex, weight) {
    const clean = String(hex || "").replace(/^#/, "");
    if (clean.length !== 6) return hex || "#C9C9C9";

    const w = Math.max(0, Math.min(1, weight));
    const r = Math.round(255 * (1 - w) + parseInt(clean.slice(0, 2), 16) * w);
    const g = Math.round(255 * (1 - w) + parseInt(clean.slice(2, 4), 16) * w);
    const b = Math.round(255 * (1 - w) + parseInt(clean.slice(4, 6), 16) * w);

    return "#" + [r, g, b].map(function (v) {return v.toString(16).padStart(2, "0")}).join("");
}

function isEndingMapView() {
    if (typeof document === "undefined")                                        return false;
    if (typeof isElectionNightReveal === "function" && isElectionNightReveal()) return false;

    const gw = document.getElementById("game_window");
    if (!gw) return false;

    return Boolean(gw.querySelector("#final_election_map_button, #overall_results_button, #state_results_button, #play_again_button, .takafuji-end-nav"));
}

function buildEndingGradientStyles() {
    const ct = typeof campaignTrail_temp !== "undefined" ? campaignTrail_temp : null;
    if (!ct || !Array.isArray(ct.final_state_results) || !ct.final_state_results.length) return null;

    const candMap = new Map();
    (ct.candidate_json || []).forEach(function (c) {if (c && c.fields) candMap.set(String(c.pk), c.fields)});

    const stateById = new Map();
    (ct.states_json || []).forEach(function (s) {if (s && s.fields) stateById.set(String(s.pk), s.fields.abbr)});

    const styles = {};

    ct.final_state_results.forEach(function (st) {
        const abbr = st.abbr || stateById.get(String(st.state));
        if (!abbr) return;

        const sorted = (st.result || []).slice().sort(function (a, b) {return (Number(b.percent) || Number(b.votes) || 0) - (Number(a.percent) || Number(a.votes) || 0)});
        if (!sorted.length) return;

        const top       = sorted[0];
        const second    = sorted[1] || null;

        const cand = candMap.get(String(top.candidate));
        if (!cand || !cand.color_hex) return;

        let margin = 0;

        if (top.percent != null && (!second || second.percent != null)) margin = Math.max(0, (Number(top.percent) || 0) - (second ? (Number(second.percent) || 0) : 0));
        else {
            const total = sorted.reduce(function (acc, r) {return acc + (Number(r.votes) || 0)}, 0);
            if (total > 0) margin = Math.max(0, ((Number(top.votes) || 0) - (second ? (Number(second.votes) || 0) : 0)) / total);
        }

        const t         = Math.min(1, Math.max(0, margin / 0.20));
        const weight    = 0.22 + 0.78 * Math.pow(t, 0.85);
        styles[abbr]    = {fill: shadeHexTowardWhite(cand.color_hex, weight)};
    });

    return Object.keys(styles).length ? styles : null;
}

function applyEndingGradientIfNeeded(cfg) {
    if (!cfg || !isEndingMapView()) return cfg;

    const grad = buildEndingGradientStyles();
    if (!grad) return cfg;

    cfg.stateSpecificStyles         = Object.assign({}, cfg.stateSpecificStyles         || {}, grad);
    cfg.stateSpecificHoverStyles    = Object.assign({}, cfg.stateSpecificHoverStyles    || {}, grad);

    return cfg;
}

function isVisitBlocked(abbr, cfg) {
    if (!abbr || typeof window === "undefined" || typeof window.takafujiIsVisitBlocked !== "function") return false;

    const isVisitMode = Boolean((cfg && cfg._takafujiVisitMode) || (typeof document !== "undefined" && document.querySelector(".visit_text")));
    if (!isVisitMode) return false;

    return Boolean(window.takafujiIsVisitBlocked(abbr));
}

function renderTakafujiMap(container, opts) {
    if (!container || typeof document === "undefined") return;

    const cfg = applyEndingGradientIfNeeded(Object.assign({
        stateStyles                 : {fill: "#C9C9C9", stroke: "#1f3b3b"},
        stateHoverStyles            : {fill: "#ffe299"},
        stateSpecificStyles         : {},
        stateSpecificHoverStyles    : {}
    }, opts || {}));

    container._takafujiMapOpts  = cfg;
    container.innerHTML         = "";

    const ns    = "http://www.w3.org/2000/svg";
    const svg   = document.createElementNS(ns, "svg");

    svg.setAttribute("viewBox",             "24 24 912 512");
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");

    svg.style.width         = "100%";
    svg.style.height        = "auto";
    svg.style.display       = "block";
    svg.style.userSelect    = "none";

    const pathMap = {};
    const textMap = {};

    function applyTileFill(abbr, fillColor) {
        if (pathMap[abbr]) pathMap[abbr].setAttribute("fill", fillColor);

        if (textMap[abbr]) {
            const txtColor = getContrastTextColor(fillColor);
            for (const t of textMap[abbr]) t.setAttribute("fill", txtColor);
        }
    }

    for (const lbl of TAKAFUJI_MAP_LABELS) {
        const abbr = lbl.abbr;

        const d = TAKAFUJI_STATE_SHAPES[abbr];
        if (!d) continue;

        const baseFill  = (cfg.stateSpecificStyles      [abbr] && cfg.stateSpecificStyles       [abbr].fill) || (cfg.stateStyles        && cfg.stateStyles      .fill) || "#d9dde0";
        const hoverFill = (cfg.stateSpecificHoverStyles [abbr] && cfg.stateSpecificHoverStyles  [abbr].fill) || (cfg.stateHoverStyles   && cfg.stateHoverStyles .fill) || "#ffe299";
        const blocked   = isVisitBlocked(abbr, cfg);
        const initFill  = blocked ? "#000000" : baseFill;
        const path      = document.createElementNS(ns, "path");

        path.setAttribute("id",             abbr);
        path.setAttribute("d",              d);
        path.setAttribute("fill",           initFill);
        path.setAttribute("stroke",         "#2c3e50");
        path.setAttribute("stroke-width",   "1.75");

        path.style.cursor       = blocked ? "not-allowed" : "pointer";
        path.style.transition   = "fill 0.12s ease";

        path.addEventListener("mouseenter", function (ev) {
            const curCfg    = container._takafujiMapOpts || cfg;
            const curBlock  = isVisitBlocked(abbr, curCfg);
            const curHover  = (curCfg.stateSpecificHoverStyles && curCfg.stateSpecificHoverStyles[abbr] && curCfg.stateSpecificHoverStyles[abbr].fill) || (curCfg.stateHoverStyles && curCfg.stateHoverStyles.fill) || hoverFill;

            applyTileFill       (abbr,              curBlock ? "#000000" : curHover);
            path.setAttribute   ("stroke",          "#000000");
            path.setAttribute   ("stroke-width",    "2.75");

            if (typeof curCfg.mouseover === "function") {try {curCfg.mouseover(ev, {name: abbr})} catch (e) {}}
            takafujiHoveredAbbr = abbr;

            syncHoverStateInfo          ();
            syncEnginePopularVote       (abbr);
            syncElectionNightBroadcast  ();
        });

        path.addEventListener("mouseleave", function (ev) {
            if (takafujiStickyAbbr && window.innerWidth <= 768) return;

            const curCfg    = container._takafujiMapOpts || cfg;
            const curBlock  = isVisitBlocked(abbr, curCfg);
            const curFill   = (curCfg.stateSpecificStyles && curCfg.stateSpecificStyles[abbr] && curCfg.stateSpecificStyles[abbr].fill) || (curCfg.stateStyles && curCfg.stateStyles.fill) || baseFill;

            applyTileFill       (abbr,              curBlock ? "#000000" : curFill);
            path.setAttribute   ("stroke",          "#2c3e50");
            path.setAttribute   ("stroke-width",    "1.75");

            if (typeof curCfg.mouseout === "function") {try {curCfg.mouseout(ev, {name: abbr})} catch (e) {}}
            takafujiHoveredAbbr = null;

            syncHoverStateInfo          ();
            syncEnginePopularVote       (null);
            syncElectionNightBroadcast  ();
        });

        path.addEventListener("click", function (ev) {
            const curCfg    = container._takafujiMapOpts || cfg;
            const curBlock  = isVisitBlocked(abbr, curCfg);

            if (window.innerWidth <= 768) {
                if (takafujiStickyAbbr && takafujiStickyAbbr !== abbr && pathMap[takafujiStickyAbbr]) {
                    const prevCfg   = container._takafujiMapOpts || cfg;
                    const prevBlock = isVisitBlocked(takafujiStickyAbbr, prevCfg);
                    const prevFill  = (prevCfg.stateSpecificStyles && prevCfg.stateSpecificStyles[takafujiStickyAbbr] && prevCfg.stateSpecificStyles[takafujiStickyAbbr].fill) || (prevCfg.stateStyles && prevCfg.stateStyles.fill) || "#d9dde0";

                    applyTileFill(takafujiStickyAbbr, prevBlock ? "#000000" : prevFill);

                    pathMap[takafujiStickyAbbr].setAttribute("stroke",          "#2c3e50");
                    pathMap[takafujiStickyAbbr].setAttribute("stroke-width",    "1.75");
                }

                takafujiStickyAbbr  = abbr;
                takafujiHoveredAbbr = abbr;
                const curHover      = (curCfg.stateSpecificHoverStyles && curCfg.stateSpecificHoverStyles[abbr] && curCfg.stateSpecificHoverStyles[abbr].fill) || (curCfg.stateHoverStyles && curCfg.stateHoverStyles.fill) || hoverFill;

                applyTileFill(abbr, curBlock ? "#000000" : curHover);

                path.setAttribute("stroke",         "#000000");
                path.setAttribute("stroke-width",   "2.75");

                if (typeof curCfg.mouseover === "function") {try {curCfg.mouseover(ev, {name: abbr})} catch (e) {}}

                syncHoverStateInfo          ();
                syncEnginePopularVote       (abbr);
                syncElectionNightBroadcast  ();
            }

            if (curBlock) {
                takafujiHoveredAbbr = abbr;

                if (typeof curCfg.mouseover === "function") {try {curCfg.mouseover(ev, {name: abbr})} catch (e) {}}
                syncHoverStateInfo();

                return;
            }

            if (typeof curCfg.click === "function") {try {curCfg.click(ev, {name: abbr})} catch (e) {}}
        });

        svg.appendChild(path);
        pathMap[abbr] = path;

        const gTxt      = document.createElementNS(ns, "g");
        const txtColor  = getContrastTextColor(initFill);

        gTxt.setAttribute("pointer-events", "none");
        const l1 = document.createElementNS(ns, "text");

        l1.setAttribute("class",        "tk-map-label");
        l1.setAttribute("x",            String(lbl.cx));
        l1.setAttribute("y",            String(lbl.cy - 5));
        l1.setAttribute("text-anchor",  "middle");
        l1.setAttribute("font-family",  "sans-serif");
        l1.setAttribute("font-size",    "17");
        l1.setAttribute("font-weight",  "bold");
        l1.setAttribute("fill",         txtColor);

        l1.textContent = abbr;
        gTxt.appendChild(l1);

        const sub = document.createElementNS(ns, "text");

        sub.setAttribute("class",       "tk-map-label");
        sub.setAttribute("x",           String(lbl.cx));
        sub.setAttribute("y",           String(lbl.cy + 16));
        sub.setAttribute("text-anchor", "middle");
        sub.setAttribute("font-family", "sans-serif");
        sub.setAttribute("font-size",   "17");
        sub.setAttribute("font-weight", "bold");
        sub.setAttribute("fill",        txtColor);

        sub.textContent = String(lbl.students);

        gTxt    .appendChild(sub);
        svg     .appendChild(gTxt);

        textMap[abbr] = [l1, sub];
    }

    container._takafujiPathMap      = pathMap;
    container._takafujiTextMap      = textMap;
    container._takafujiApplyFill    = applyTileFill;

    container.appendChild(svg);
}

if (typeof $ !== "undefined" && $.fn) {
    $.fn.usmap = function (arg1, arg2, arg3) {
        return this.each(function () {
            if (typeof arg1 === "string") {
                if (arg1 === "trigger" && this._takafujiMapOpts && typeof this._takafujiMapOpts[arg3] === "function") {try {this._takafujiMapOpts[arg3]({}, {name: arg2})} catch (e) {}}
                else if (arg1 === "stateSpecificStyles" && arg2 && this._takafujiPathMap) {
                    const effectiveStyles                       = isEndingMapView() ? (buildEndingGradientStyles() || arg2) : arg2;
                    this._takafujiMapOpts.stateSpecificStyles   = effectiveStyles;

                    if (isEndingMapView()) this._takafujiMapOpts.stateSpecificHoverStyles = effectiveStyles;

                    for (const abbr in effectiveStyles) {
                        if (this._takafujiPathMap[abbr] && effectiveStyles[abbr].fill) {
                            const blocked   = isVisitBlocked(abbr, this._takafujiMapOpts);
                            const fillColor = blocked ? "#000000" : effectiveStyles[abbr].fill;

                            if (typeof this._takafujiApplyFill === "function")  this._takafujiApplyFill(abbr, fillColor);
                            else                                                this._takafujiPathMap[abbr].setAttribute("fill", fillColor);
                        }
                    }
                }

                return;
            }

            if (arg1 && typeof arg1 === "object" && this._takafujiPathMap && this.querySelector("svg")) {
                const nextCfg = applyEndingGradientIfNeeded(Object.assign({
                    stateStyles                 : {fill: "#C9C9C9", stroke: "#1f3b3b"},
                    stateHoverStyles            : {fill: "#ffe299"},
                    stateSpecificStyles         : {},
                    stateSpecificHoverStyles    : {}
                }, arg1));

                this._takafujiMapOpts = nextCfg;

                for (const abbr in this._takafujiPathMap) {
                    if (!Object.prototype.hasOwnProperty.call(this._takafujiPathMap, abbr)) continue;
                    const isHovered = takafujiHoveredAbbr === abbr;

                    const fill = isHovered
                        ? ((nextCfg.stateSpecificHoverStyles[abbr] && nextCfg.stateSpecificHoverStyles[abbr].fill) || (nextCfg.stateHoverStyles && nextCfg.stateHoverStyles.fill) || (nextCfg.stateSpecificStyles[abbr] && nextCfg.stateSpecificStyles[abbr].fill) || "#ffe299")
                        : ((nextCfg.stateSpecificStyles[abbr] && nextCfg.stateSpecificStyles[abbr].fill) || (nextCfg.stateStyles && nextCfg.stateStyles.fill) || "#d9dde0");

                    if (typeof this._takafujiApplyFill === "function")  this._takafujiApplyFill                     (abbr,      fill);
                    else                                                this._takafujiPathMap[abbr].setAttribute    ("fill",    fill);
                }

                return;
            }

            renderTakafujiMap(this, arg1);
        });
    };

    $.fn.usmap._takafujiPatched = true;
}