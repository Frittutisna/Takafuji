let takafujiActiveThemeKey = null;

function applyTakafujiTheme(theme, key) {
    if (!theme)                                 return;
    if (key && takafujiActiveThemeKey === key)  return;
    if (key)                                    takafujiActiveThemeKey = key;

    if (typeof document !== "undefined" && document.head && theme.vars) {
        let tst = document.getElementById("takafuji_theme_css");

        if (!tst) {
            tst     = document.createElement("style");
            tst.id  = "takafuji_theme_css";

            document.head.appendChild(tst);
        }

        const decls     = Object.keys(theme.vars).map(function (k) {return "    " + k + ": " + theme.vars[k] + ";"}).join("\n");
        tst.textContent = ":root {\n" + decls + "\n}";
    }

    try {if (typeof nct_stuff !== "undefined" && nct_stuff && nct_stuff.themes && nct_stuff.themes[nct_stuff.selectedTheme]) {
        nct_stuff.themes[nct_stuff.selectedTheme].coloring_title        = theme.coloring_title;
        nct_stuff.themes[nct_stuff.selectedTheme].coloring_window       = theme.coloring_window;
        nct_stuff.themes[nct_stuff.selectedTheme].coloring_container    = theme.coloring_container;

        if (theme.header_image_url) nct_stuff.themes[nct_stuff.selectedTheme].banner = theme.header_image_url;
    }} catch (e) {}

    try {if (typeof campaignTrail_temp !== "undefined" && campaignTrail_temp && theme.modBoxTheme) {
        campaignTrail_temp.modBoxTheme = Object.assign({}, campaignTrail_temp.modBoxTheme || {}, theme.modBoxTheme)
    }} catch (e) {}

    if (typeof document !== "undefined") {
        const gameHeaderEl = document.getElementsByClassName("game_header")[0];
        if (gameHeaderEl) gameHeaderEl.style.backgroundColor = theme.coloring_title;

        const gameWindowEl = document.getElementById("game_window");
        if (gameWindowEl) gameWindowEl.style.backgroundColor = theme.coloring_window;

        const containerEl = document.querySelector(".container");
        if (containerEl) containerEl.style.backgroundColor = theme.coloring_container;

        const themeMeta = document.querySelector('meta[name="theme-color"]');
        if (themeMeta) themeMeta.setAttribute("content", theme.coloring_window);

        const headerEl = document.getElementById("header");

        if (headerEl && theme.header_image_url) {
            headerEl.src            = theme.header_image_url;
            headerEl.style.display  = "block";
        }
    }
}

function resolveWinnerThemeKey(overall_results) {
    const arr = (Array.isArray(overall_results) && overall_results.length)
        ? overall_results
        : ((typeof campaignTrail_temp !== "undefined" && campaignTrail_temp && Array.isArray(campaignTrail_temp.final_overall_results) && campaignTrail_temp.final_overall_results.length)
            ? campaignTrail_temp.final_overall_results
            : ((typeof campaignTrail_temp !== "undefined" && campaignTrail_temp && Array.isArray(campaignTrail_temp.takafujiLastOverallResults)) ? campaignTrail_temp.takafujiLastOverallResults : []));

    if (!arr.length) return "default";

    const sorted    = arr.slice().sort(function (a, b) {return (Number(b.popular_votes) || 0) - (Number(a.popular_votes) || 0)});
    const winId     = sorted[0] ? String(Number(sorted[0].candidate)) : "";

    if (winId === "1001" || winId === "1002" || winId === "1003") return winId;
    return "default";
}

function getTakafujiQuoteStore() {
    if (typeof window !== "undefined") {
        if (!window.takafujiQuoteState) window.takafujiQuoteState = {initial: null, campaign: null, ending: null, endingKey: null};
        return window.takafujiQuoteState;
    }

    return {initial: null, campaign: null, ending: null, endingKey: null};
}

function getTakafujiQuotePool(poolKey) {
    const bank = (typeof TAKAFUJI_QUOTES !== "undefined" && TAKAFUJI_QUOTES) ? TAKAFUJI_QUOTES : ((typeof window !== "undefined" && window.takafujiQuotes) ? window.takafujiQuotes : null);

    if (!bank)                                                                                  return [];
    if (poolKey && poolKey !== "all" && Array.isArray(bank[poolKey]) && bank[poolKey].length)   return bank[poolKey];

    return [].concat(bank.yuuki || [], bank.satsuki || [], bank.moheiji || []);
}

function pickTakafujiQuote(poolKey, excludeList) {
    const pool = getTakafujiQuotePool(poolKey);
    if (!pool.length) return "";

    const excluded  = Array.isArray(excludeList) ? excludeList.filter(Boolean) : [];
    const filtered  = pool.filter(function (q) {return excluded.indexOf(q) === -1});
    const choices   = filtered.length ? filtered : pool;

    return choices[Math.floor(Math.random() * choices.length)];
}

function applyTakafujiWittyQuote(quote) {
    if (!quote) return;

    const esc   = String(quote).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const html  = '\n              <h2>Takafuji Campaign Trail</h2><font id="wittyquote" size="4" color="white">' + esc + '</font>\n            ';

    try {corrr = html} catch (e) {}
    if (typeof window !== "undefined") window.corrr = html;

    if (typeof document !== "undefined") {
        const wq = document.querySelector("#game_window .game_header #wittyquote");
        if (wq) wq.textContent = quote;
    }
}

function applyCampaignWittyQuote() {
    const mode      = (typeof TAKAFUJI_MODE !== "undefined" && TAKAFUJI_MODE) ? String(TAKAFUJI_MODE).toLowerCase() : "all";
    const state     = getTakafujiQuoteStore();
    state.ending    = null;
    state.endingKey = null;

    const quote = pickTakafujiQuote(mode, [state.initial, state.campaign]);
    if (!quote) return;

    state.campaign = quote;
    applyTakafujiWittyQuote(quote);
}

function applyWinnerWittyQuote(winnerKey) {
    const state = getTakafujiQuoteStore();

    if (state.endingKey === winnerKey && state.ending) {
        applyTakafujiWittyQuote(state.ending);
        return;
    }

    const poolMap = {"1001": "yuuki", "1002": "satsuki", "1003": "moheiji"};
    const poolKey = poolMap[winnerKey] || "all";

    const quote = pickTakafujiQuote(poolKey, [state.initial, state.campaign]);
    if (!quote) return;

    state.ending    = quote;
    state.endingKey = winnerKey;

    applyTakafujiWittyQuote(quote);
}

function applyWinnerEndingTheme(overall_results) {
    if (typeof TAKAFUJI_ENDING_THEMES === "undefined" || !TAKAFUJI_ENDING_THEMES) return;

    const key   = resolveWinnerThemeKey(overall_results);
    const theme = TAKAFUJI_ENDING_THEMES[key] || TAKAFUJI_ENDING_THEMES["default"];

    applyTakafujiTheme      (theme, "ending:" + key);
    applyWinnerWittyQuote   (key);
}

if (typeof window           !== "undefined")                    window.takafujiApplyWinnerTheme = applyWinnerEndingTheme;
if (typeof TAKAFUJI_THEME   !== "undefined" && TAKAFUJI_THEME)  applyTakafujiTheme(TAKAFUJI_THEME, "campaign");

applyCampaignWittyQuote();