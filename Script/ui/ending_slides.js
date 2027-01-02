const takafujiEndingViewsState = {
    wikiHtml        : "",
    relationHtml    : "",
    code            : null,
    activeView      : null,
    hiddenNodes     : []
};

const TAKAFUJI_CAND_FALLBACK = {
    1001: {full: "Oojima Yuuki",        short: "Yuuki",     party: "None",              affiliation: "CRC",         color: "#d4882a", poss: "his",      img: "https://raw.githubusercontent.com/Frittutisna/Takafuji/main/Image/Yuuki.webp"},
    1002: {full: "Shinonome Satsuki",   short: "Satsuki",   party: "Functional Groups", affiliation: "Treasury",    color: "#326496", poss: "her",      img: "https://raw.githubusercontent.com/Frittutisna/Takafuji/main/Image/Satsuki.webp"},
    1003: {full: "Tatsumi Moheiji",     short: "Moheiji",   party: "Populist",          affiliation: "GA",          color: "#c83232", poss: "his",      img: "https://raw.githubusercontent.com/Frittutisna/Takafuji/main/Image/Moheiji.webp"},
    1004: {full: "Shirakawa Ayame",     short: "Ayame",     party: "None",              affiliation: "Katagiri",    color: "#7b4ea3", poss: "her",      img: null},
    1005: {full: "Other Independents",  short: "Others",    party: "None",              affiliation: "Ind.",        color: "#6b7280", poss: "their",    img: null}
};

const TAKAFUJI_PERSONAL_META = {
    "Yuuki/Chisato"             : {name: "Sumiyoshi Chisato",   img: "Chisato.webp"},
    "Yuuki/Isara"               : {name: "Kiba Isara",          img: "Isara.webp"},
    "Yuuki/Michiru"             : {name: "Morishita Michiru",   img: "Michiru.webp"},
    "Yuuki/Mifuyu"              : {name: "Kiba Mifuyu",         img: "Mifuyu.webp"},
    "Yuuki/Satsuki"             : {name: "Shinonome Satsuki",   img: "Satsuki.webp"},
    "Yuuki/Oboro"               : {name: "Yumejima Oboro",      img: "Oboro.webp"},
    "Yuuki/None"                : {name: "After the Campaign",  img: null},
    "Satsuki/Ami"               : {name: "Tomoshita Ami",       img: "Ami.png"},
    "Satsuki/Hazuki"            : {name: "Shinonome Hazuki",    img: "Hazuki.webp"},
    "Satsuki/Yuuki"             : {name: "Oojima Yuuki",        img: "Yuuki.webp"},
    "Satsuki/None"              : {name: "After the Campaign",  img: null}
};

function tkEscHtml(str) {return String(str == null ? "" : str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function tkFmtInt(n)    {return Math.round(Number(n) || 0).toLocaleString("en-US")}
function tkFmtPct(val)  {return (Number(val) || 0).toFixed(2)}

function tkGetCandMeta(pk) {
    const num   = Number(pk);
    const fb    = TAKAFUJI_CAND_FALLBACK[num] || {full: "Candidate " + num, short: "Candidate " + num, party: "None", affiliation: "Independent", color: "#5f9696", poss: "their", img: null};
    const list  = (typeof campaignTrail_temp !== "undefined" && campaignTrail_temp && Array.isArray(campaignTrail_temp.candidate_json)) ? campaignTrail_temp.candidate_json : [];

    const hit = list.find(function (c) {return c && Number(c.pk) === num && c.fields});
    if (!hit) return fb;

    const full      = ((hit.fields.first_name || "") + " " + (hit.fields.last_name || "")).trim() || fb.full;
    const rawImg    = hit.fields.image_url || "";
    const cleanImg  = (rawImg && !/Election\.png$/i.test(rawImg)) ? rawImg : fb.img;

    return {
        full        : full,
        short       : (hit.fields.last_name || "").trim() || fb.short,
        party       : fb.party,
        affiliation : fb.affiliation,
        color       : hit.fields.color_hex  || fb.color,
        poss        : fb.poss               || "their",
        img         : cleanImg
    };
}

function tkComputeWikiStats(overall_results, state_results) {
    const res       = (Array.isArray(overall_results)   && overall_results.length)  ? overall_results : ((typeof campaignTrail_temp !== "undefined" && campaignTrail_temp && Array.isArray(campaignTrail_temp.final_overall_results))   ? campaignTrail_temp.final_overall_results  : []);
    const stRes     = (Array.isArray(state_results)     && state_results.length)    ? state_results :   ((typeof campaignTrail_temp !== "undefined" && campaignTrail_temp && Array.isArray(campaignTrail_temp.final_state_results))     ? campaignTrail_temp.final_state_results    : []);
    const statesMap = {};

    ((typeof campaignTrail_temp !== "undefined" && campaignTrail_temp && Array.isArray(campaignTrail_temp.states_json)) ? campaignTrail_temp.states_json : []).forEach(function (s) {
        if (s && s.fields) statesMap[Number(s.pk)] = s.fields.name || s.fields.abbr || ("Precinct " + s.pk);
    });

    const sorted        = res.slice().sort(function (a, b) {return (Number(b.popular_votes) || 0) - (Number(a.popular_votes) || 0)});
    const totalV        = sorted.reduce(function (acc, r) {return acc + (Number(r.popular_votes) || 0)}, 0);
    const precincts     = {};
    const precinctNames = {};
    let winnerPk        = sorted[0] ? Number(sorted[0].candidate) : 1002;
    let runnerUpPk      = sorted[1] ? Number(sorted[1].candidate) : 1003;
    let topPrecinct     = {name: "Main Hall", pct: 0};
    let runnerTopPrec   = {name: "Main Hall", pct: 0};
    let closestPrecinct = {name: "Main Hall", margin: Infinity};
    let yuukiWonTr      = false;
    let satsukiWonAh    = false;

    stRes.forEach(function (st) {
        if (!st || !Array.isArray(st.result) || !st.result.length) return;

        const stSorted  = st.result.slice().sort(function (a, b) {return (Number(b.votes) || 0) - (Number(a.votes) || 0)});
        const stTotal   = stSorted.reduce(function (acc, r) {return acc + (Number(r.votes) || 0)}, 0);
        const top       = stSorted[0];
        const sec       = stSorted[1];

        if (!top || (Number(top.votes) || 0) <= 0) return;

        const topPk     = Number(top.candidate);
        const stPk      = Number(st.state);
        const stName    = statesMap[stPk] || ("Precinct " + stPk);

        precincts[topPk] = (precincts[topPk] || 0) + 1;
        if (!precinctNames[topPk]) precinctNames[topPk] = [];
        precinctNames[topPk].push(stName);

        if (stPk === 111 && topPk === 1001) yuukiWonTr      = true;
        if (stPk === 105 && topPk === 1002) satsukiWonAh    = true;

        if (stTotal > 0) {
            const winEntry = st.result.find(function (r) {return Number(r.candidate) === winnerPk});

            if (winEntry) {
                const pct = ((Number(winEntry.votes) || 0) / stTotal) * 100;
                if (pct > topPrecinct.pct) topPrecinct = {name: stName, pct: pct};
            }

            const runEntry = st.result.find(function (r) {return Number(r.candidate) === runnerUpPk});

            if (runEntry) {
                const pct = ((Number(runEntry.votes) || 0) / stTotal) * 100;
                if (pct > runnerTopPrec.pct) runnerTopPrec = {name: stName, pct: pct};
            }
        }

        if (sec) {
            const margin = Math.abs((Number(top.votes) || 0) - (Number(sec.votes) || 0));
            if (margin < closestPrecinct.margin) closestPrecinct = {name: stName, margin: margin};
        }
    });

    if (!isFinite(closestPrecinct.margin)) closestPrecinct = {name: "Main Hall", margin: 0};

    const rows = sorted.filter(function (r) {return (Number(r.popular_votes) || 0) > 0}).map(function (r) {
        const pk    = Number(r.candidate);
        const meta  = tkGetCandMeta(pk);
        const votes = Math.round(Number(r.popular_votes) || 0);
        const pct   = totalV > 0 ? (votes / totalV) * 100 : 0;

        return {
            pk              : pk,
            full            : meta.full,
            short           : meta.short,
            party           : meta.party,
            affiliation     : meta.affiliation,
            color           : meta.color,
            poss            : meta.poss || "their",
            img             : meta.img,
            votes           : votes,
            pct             : pct,
            precincts       : precincts[pk] || 0,
            precinctList    : (precinctNames[pk] || []).slice().sort()
        };
    });

    return {
        rows            : rows,
        totalVotes      : Math.round(totalV),
        winner          : rows[0] || {pk: 1002, full: "Shinonome Satsuki",  short: "Satsuki", party: "Functional Groups",   affiliation: "Treasury",    color: "#326496", poss: "her", img: TAKAFUJI_CAND_FALLBACK[1002].img, votes: 0, pct: 0, precincts: 0, precinctList: []},
        runnerUp        : rows[1] || {pk: 1003, full: "Tatsumi Moheiji",    short: "Moheiji", party: "Populist",            affiliation: "GA",          color: "#c83232", poss: "his", img: TAKAFUJI_CAND_FALLBACK[1003].img, votes: 0, pct: 0, precincts: 0, precinctList: []},
        topPrecinct     : topPrecinct,
        runnerTopPrec   : runnerTopPrec,
        closestPrecinct : closestPrecinct,
        yuukiWonTr      : yuukiWonTr,
        satsukiWonAh    : satsukiWonAh
    };
}

function tkRenderWikiTemplate(key, vars) {
    const bank = (typeof TAKAFUJI_WIKI_ENDING !== "undefined" && TAKAFUJI_WIKI_ENDING) ? TAKAFUJI_WIKI_ENDING : {};

    const raw = bank[key] || "";
    if (!raw) return "";

    return raw.replace(/\{\{([a-zA-Z0-9_]+)\}\}/g, function (_, name) {return Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : ""});
}

function tkWikiParagraphsHtml(textList) {return textList.filter(Boolean).map(function (block) {
    return String(block).split(/\n\n+/).map(function (p) {return p.trim()}).filter(Boolean).map(function (p) {return "<p>" + p + "</p>"}).join("");
}).join("");}

function tkBuildWikiSlide(ctx) {
    const code              = ctx.code          || "XY";
    const mode              = ctx.mode          || "yuuki";
    const state             = ctx.state         || {};
    const flags             = state.flags       || {};
    const seenQids          = state.seenQids    || {};
    const stats             = tkComputeWikiStats(ctx.overall_results, ctx.state_results);
    const winner            = stats.winner;
    const runnerUp          = stats.runnerUp;
    const marginV           = Math.max(0, winner.votes - runnerUp.votes);
    const vpName            = ctx.vpDisplay || (mode === "yuuki" ? "CRC" : "Ami");
    const vpSwapped         = mode === "yuuki" && (Number(state.vpSwaps) || 0) > 0;
    const isPrimaryWin      = ["PY", "PS", "PM", "PK"].includes(code);
    const isPrimaryAnomaly  = code === "PX";
    const isYuukiPrimFail   = ["PA", "PB", "PC", "PD"].includes(code);
    const isYuukiForfeit    = ["Z1", "Z2", "Z3", "Z4"].includes(code);
    const isSatsukiWithdraw = code === "SX" || (mode === "satsuki" && Boolean(state.nuked && state.nuked[1002]));
    const hadRunoff         = !(isPrimaryWin || isPrimaryAnomaly || isYuukiPrimFail);
    let upsetNote           = "";

    if      (stats.yuukiWonTr)      upsetNote = " Notably, Oojima carried Treasury HQ.";
    else if (stats.satsukiWonAh)    upsetNote = " Notably, Shinonome carried the Arts and Hobbies Wing.";

    const vars = {
        winner_full             : tkEscHtml(winner.full),
        winner_short            : tkEscHtml(winner.short),
        winner_poss             : tkEscHtml(winner.poss || "their"),
        winner_affiliation      : tkEscHtml(winner.affiliation),
        win_pct                 : tkFmtPct(winner.pct),
        win_votes               : tkFmtInt(winner.votes),
        win_precincts           : String(winner.precincts),
        runner_up_full          : tkEscHtml(runnerUp.full),
        runner_up_short         : tkEscHtml(runnerUp.short),
        runner_up_poss          : tkEscHtml(runnerUp.poss || "their"),
        runner_up_affiliation   : tkEscHtml(runnerUp.affiliation),
        runner_up_votes         : tkFmtInt(runnerUp.votes),
        margin_votes            : tkFmtInt(marginV),
        vp_name                 : tkEscHtml(vpName),
        vp_swap_note            : vpSwapped ? " (following a mid-campaign ticket change)" : "",
        top_precinct            : tkEscHtml(stats.topPrecinct.name),
        top_precinct_pct        : tkFmtPct(stats.topPrecinct.pct),
        runner_up_top_precinct  : tkEscHtml(stats.runnerTopPrec.name),
        runner_up_top_pct       : tkFmtPct(stats.runnerTopPrec.pct),
        closest_precinct        : tkEscHtml(stats.closestPrecinct.name),
        closest_margin                  : tkFmtInt(stats.closestPrecinct.margin),
        upset_note                      : upsetNote,
        player_short                    : mode === "yuuki" ? "Oojima" : "Shinonome",
        runoff_primary_fail_lead_field  : state.ayamePassed ? "the Big Three contenders and Shirakawa Ayame" : "the Big Three contenders",
        runoff_primary_fail_field       : state.ayamePassed ? "to the Big Three contenders and Shirakawa Ayame" : "exclusively to the Big Three contenders",
        forfeit_remaining_cands         : state.ayamePassed ? "Satsuki, Moheiji, and Ayame" : "Satsuki and Moheiji",
        satsuki_withdraw_lead_clause    : stats.rows.length <= 1
            ? ("left " + tkEscHtml(winner.full) + " (" + tkEscHtml(winner.affiliation) + ") unopposed for the presidency, winning with " + tkFmtPct(winner.pct) + "% of the vote (" + tkFmtInt(winner.votes) + " votes across " + String(winner.precincts) + " precincts).")
            : ("left the remaining Runoff contenders to contest the seat, with " + tkEscHtml(winner.full) + " (" + tkEscHtml(winner.affiliation) + ") winning the presidency with " + tkFmtPct(winner.pct) + "% of the vote (" + tkFmtInt(winner.votes) + " votes across " + String(winner.precincts) + " precincts)."),
        satsuki_withdraw_closing_clause : stats.rows.length <= 1
            ? ("left " + tkEscHtml(winner.full) + " unopposed for the presidency.")
            : "left the remaining Runoff candidates to contest the presidency."
    };

    const title = tkRenderWikiTemplate("Title", vars) || "2010 Takafuji Academy Student Council Presidential Election";
    let leadKey = "Lead/Runoff";

    if      (isPrimaryWin)      leadKey = "Lead/PrimaryWin";
    else if (isPrimaryAnomaly)  leadKey = "Lead/PrimaryAnomaly";
    else if (isYuukiPrimFail)   leadKey = "Lead/YuukiPrimaryFail";
    else if (isYuukiForfeit)    leadKey = "Lead/YuukiForfeit";
    else if (isSatsukiWithdraw) leadKey = "Lead/SatsukiWithdraw";

    const leadHtml      = tkWikiParagraphsHtml([tkRenderWikiTemplate(leadKey, vars)]);
    const oosawaParts   = [tkRenderWikiTemplate("Background/Oosawa/Base", vars)];

    if (mode === "yuuki" && state.Route === "D")                oosawaParts.push(tkRenderWikiTemplate("Background/Oosawa/Dossier", vars));
    if (mode === "yuuki" && (Number(state.Eighty) || 0) > 0)    oosawaParts.push(tkRenderWikiTemplate("Background/Oosawa/Eighty", vars));

    const reformModerate    = mode === "satsuki" && ((Number(state.Clubs) || 0) >= 1 || (Number(state.FinAid) || 0) >= 1 || code === "S2" || code === "S3");
    const reformHeading     = tkRenderWikiTemplate("Background/Reform/Heading", vars) || "Club Reform Plan and Budget Deficit";
    const reformBody        = tkRenderWikiTemplate(reformModerate ? "Background/Reform/Moderate" : "Background/Reform/Hardline", vars);
    const fieldHeading      = tkRenderWikiTemplate("Background/Field/Heading", vars) || "Factional Alignment and the Independent Bid";
    let fieldKey            = "Background/Field/Yuuki/B";

    if (mode === "yuuki") {
        const r     = ["A", "B", "C", "D", "E"].includes(state.Route) ? state.Route : "B";
        fieldKey    = "Background/Field/Yuuki/" + r;
    } else {
        const yuukiOut  = (Number(state.Yuuki) || 0) <= -50 || Boolean(state.nuked && state.nuked[1001]) || Boolean(flags["yuukiPrimaryOut"]);
        fieldKey        = yuukiOut ? "Background/Field/Satsuki/YuukiOut" : "Background/Field/Satsuki/Active";
    }

    const fieldBody         = tkRenderWikiTemplate(fieldKey, vars);
    const sysOutcomeKey     = isPrimaryWin ? "ElectoralSystem/Outcome/Primary" : (isPrimaryAnomaly ? "ElectoralSystem/Outcome/Anomaly" : "ElectoralSystem/Outcome/Runoff");
    const sysHtml           = tkWikiParagraphsHtml([tkRenderWikiTemplate("ElectoralSystem/Base", vars), tkRenderWikiTemplate(sysOutcomeKey, vars)]);
    const campSubchapters   = [];
    const primParts         = [];

    if (mode === "yuuki") {
        if      (isPrimaryWin || isPrimaryAnomaly)  primParts.push(tkRenderWikiTemplate("Campaign/Primary/Yuuki/Outright", vars));
        else if (isYuukiPrimFail)                   primParts.push(tkRenderWikiTemplate("Campaign/Primary/Yuuki/Failed", vars));
        else {
            primParts.push(tkRenderWikiTemplate("Campaign/Primary/Yuuki/Passed", vars));
            if (state.Route === "A" || seenQids["Q19A"]) primParts.push(tkRenderWikiTemplate("Campaign/Primary/Yuuki/RouteA", vars));
        }
    } else {
        primParts.push(tkRenderWikiTemplate("Campaign/Primary/Satsuki/Base", vars));
        const yuukiOut = (Number(state.Yuuki) || 0) <= -50 || Boolean(state.nuked && state.nuked[1001]) || Boolean(flags["yuukiPrimaryOut"]);
        primParts.push(tkRenderWikiTemplate(yuukiOut ? "Campaign/Primary/Satsuki/YuukiOut" : "Campaign/Primary/Satsuki/YuukiActive", vars));
    }

    campSubchapters.push({title: "Primary Race and Qualification", html: tkWikiParagraphsHtml(primParts)});

    if (hadRunoff) {
        const isDormForfeit = code === "Z4";

        if (!isDormForfeit) {
            const midParts  = [];
            const poise     = Number(state.Poise) || 0;

            if      (poise >= 3)    midParts.push(tkRenderWikiTemplate("Campaign/Mid/TownHallHigh", vars));
            else if (poise >= 0)    midParts.push(tkRenderWikiTemplate("Campaign/Mid/TownHallMid",  vars));
            else                    midParts.push(tkRenderWikiTemplate("Campaign/Mid/TownHallLow",  vars));

            if (mode === "yuuki") {
                const chisatoLeft = (Number(state.Chisato) || 0) <= -50 && !flags["chisatoReconciled"];

                if      (chisatoLeft)                           midParts.push(tkRenderWikiTemplate("Campaign/Mid/Yuuki/ChisatoLeft",        vars));
                else if (flags["chisatoReconciled"])            midParts.push(tkRenderWikiTemplate("Campaign/Mid/Yuuki/ChisatoReconciled",  vars));
                if      (flags["nonchanLeft"])                  midParts.push(tkRenderWikiTemplate("Campaign/Mid/Yuuki/NonchanLeft",        vars));
                if      (flags["reijiJoined"])                  midParts.push(tkRenderWikiTemplate("Campaign/Mid/Yuuki/ReijiJoined",        vars));
                if      ((Number(state.Mouri)   || 0) <= -50)   midParts.push(tkRenderWikiTemplate("Campaign/Mid/Yuuki/MouriBurned",        vars));
                if      ((Number(state.Moheiji) || 0) <= -50)   midParts.push(tkRenderWikiTemplate("Campaign/Mid/Yuuki/MoheijiHostile",     vars));
            } else {
                midParts.push(tkRenderWikiTemplate("Campaign/Mid/Satsuki/MetroAndFinAid", vars));

                if      (flags["hazukiReconciled"]      || (Number(state.Hazuki) || 0)  >= 2) midParts.push(tkRenderWikiTemplate("Campaign/Mid/Satsuki/HazukiReconciled",   vars));
                else if ((Number(state.Hazuki)          || 0)                           <  0) midParts.push(tkRenderWikiTemplate("Campaign/Mid/Satsuki/HazukiIcy",          vars));
                if      ((Number(state.Conservatives)   || 0)                           <  0) midParts.push(tkRenderWikiTemplate("Campaign/Mid/Satsuki/ConservativesLow",   vars));
            }

            campSubchapters.push({title: "Town Hall and Mid-Campaign Controversies", html: tkWikiParagraphsHtml(midParts)});
        }

        const closeParts = [];

        if (mode === "yuuki") {
            if (seenQids["Q36BCD-Alt"] || (Number(state.Eighty) || 0) > 0)  closeParts.push(tkRenderWikiTemplate("Campaign/Closing/Yuuki/EightyCrisis",         vars));
            if (state.Route === "E")                                        closeParts.push(tkRenderWikiTemplate("Campaign/Closing/Yuuki/RouteE",               vars));
            else if (seenQids["Q38ABCD"])                                   closeParts.push(tkRenderWikiTemplate("Campaign/Closing/Yuuki/MidnightChallenge",    vars));
            if      (isDormForfeit)                                         closeParts.push(tkRenderWikiTemplate("Campaign/Closing/Yuuki/ForfeitDorm",          vars));
            else if (isYuukiForfeit)                                        closeParts.push(tkRenderWikiTemplate("Campaign/Closing/Yuuki/Forfeit",              vars));
            else                                                            closeParts.push(tkRenderWikiTemplate("Campaign/Closing/Standard",                   vars));
        } else {
            if      (flags["DateRevealed"])                 closeParts.push(tkRenderWikiTemplate("Campaign/Closing/Satsuki/DateRevealed",   vars));
            if      (flags["AmiDismissed"])                 closeParts.push(tkRenderWikiTemplate("Campaign/Closing/Satsuki/AmiDismissed",   vars));
            else if (flags["LeakContained"])                closeParts.push(tkRenderWikiTemplate("Campaign/Closing/Satsuki/LeakContained",  vars));
            if      (seenQids["Q20"] || seenQids["Q21"])    closeParts.push(tkRenderWikiTemplate("Campaign/Closing/Satsuki/TakosFire",      vars));
            if      (isSatsukiWithdraw)                     closeParts.push(tkRenderWikiTemplate("Campaign/Closing/Satsuki/Withdraw",       vars));
            else                                            closeParts.push(tkRenderWikiTemplate("Campaign/Closing/Standard",               vars));
        }

        campSubchapters.push({title: "Final Stretch and Closing Crises", html: tkWikiParagraphsHtml(closeParts)});
    }

    if (stats.totalVotes > 0) campSubchapters.push({title: "Precinct Returns", html: tkWikiParagraphsHtml([tkRenderWikiTemplate(stats.rows.length <= 1 ? "Campaign/Precincts/Unopposed" : "Campaign/Precincts/Summary", vars)])});

    const campHtml = campSubchapters.map(function (sub, idx) {return '<h5 id="tk-wiki-sec-camp-' + idx + '" class="tk-wiki-h3">' + tkEscHtml(sub.title) + '</h5>' + sub.html}).join("");
    const boxCands = stats.rows.slice(0, 3);

    if (boxCands.length === 0) {
        for (const fallbackPk of [1002, 1003]) {
            const m = tkGetCandMeta(fallbackPk);
            boxCands.push({pk: fallbackPk, full: m.full, short: m.short, party: m.party, affiliation: m.affiliation, color: m.color, img: m.img, votes: 0, pct: 0, precincts: 0, precinctList: []});
        }
    }

    function vpForCand(c) {
        if (c.pk === 1001 && mode === "yuuki")      return vpName;
        if (c.pk === 1002 && mode === "satsuki")    return vpName;
        if (c.pk === 1001)                          return "Sumiyoshi Chisato";
        if (c.pk === 1002)                          return "Tomoshita Ami";
        if (c.pk === 1003)                          return "Unknown";
        if (c.pk === 1004)                          return "Unknown";

        return "Unknown";
    }

    const portraitCells = boxCands.map(function (c) {
        const initials = (c.full || "").split(/\s+/).map(function (w) {return w[0] || ""}).join("").slice(0, 2).toUpperCase() || "??";

        const mediaHtml = c.img
            ? '<img src="' + tkEscHtml(c.img) + '" alt="' + tkEscHtml(c.full) + '" class="tk-ib-portrait" />'
            : '<div class="tk-ib-portrait tk-ib-initials" style="background:' + tkEscHtml(c.color) + ';">' + tkEscHtml(initials) + '</div>';

        return '<td class="tk-ib-portrait-cell">'
            + '<div class="tk-ib-portrait-wrap" style="border-bottom: 3px solid ' + tkEscHtml(c.color) + ';">'
            + mediaHtml
            + '</div>'
            + '</td>';
    }).join("");

    const nameCells     = boxCands.map(function (c) {return '<td class="tk-ib-cand-name">'  + tkEscHtml(c.full)         + '</td>'})         .join("");
    const partyCells    = boxCands.map(function (c) {return '<td>'                          + tkEscHtml(c.party)        + '</td>'})         .join("");
    const affCells      = boxCands.map(function (c) {return '<td>'                          + tkEscHtml(c.affiliation)  + '</td>'})         .join("");
    const vpCells       = boxCands.map(function (c) {return '<td>'                          + tkEscHtml(vpForCand(c))   + '</td>'})         .join("");
    const voteCells     = boxCands.map(function (c) {return '<td><b>'                       + tkFmtInt(c.votes)         + '</b></td>'})     .join("");
    const pctCells      = boxCands.map(function (c) {return '<td><b>'                       + tkFmtPct(c.pct)           + '%</b></td>'})    .join("");

    const precCells  = boxCands.map(function (c) {
        const listAttr = (c.precinctList && c.precinctList.length) ? c.precinctList.map(tkEscHtml).join("&#10;") : "None";
        return '<td><span class="mytooltip tk-end-tip tk-ib-prec" data-tip="' + listAttr + '">' + String(c.precincts) + '</span></td>';
    }).join("");

    const electedText = isPrimaryAnomaly ? "Runoff Pending"             : tkEscHtml(winner.full);
    const electedSub  = isPrimaryAnomaly ? "Election Committee Review"  : tkEscHtml(winner.affiliation);

    const infoboxHtml = ''
        + '<aside class="tk-wiki-infobox" aria-label="Election summary">'
        +   '<div class="tk-ib-title">2010 Takafuji Student Council Election</div>'
        +   '<table class="tk-ib-table">'
        +     '<tbody>'
        +       '<tr><th class="tk-ib-label">Candidate</th>'    + portraitCells + '</tr>'
        +       '<tr><th class="tk-ib-label">Nominee</th>'      + nameCells     + '</tr>'
        +       '<tr><th class="tk-ib-label">Party</th>'        + partyCells    + '</tr>'
        +       '<tr><th class="tk-ib-label">Affiliation</th>'  + affCells      + '</tr>'
        +       '<tr><th class="tk-ib-label">Running Mate</th>' + vpCells       + '</tr>'
        +       '<tr><th class="tk-ib-label">Popular Vote</th>' + voteCells     + '</tr>'
        +       '<tr><th class="tk-ib-label">Percentage</th>'   + pctCells      + '</tr>'
        +       '<tr><th class="tk-ib-label">Precincts</th>'    + precCells     + '</tr>'
        +     '</tbody>'
        +   '</table>'
        +   '<div class="tk-ib-pres-row">'
        +     '<div class="tk-ib-pres-col">'
        +       '<div class="tk-ib-pres-k">Outgoing President</div>'
        +       '<div class="tk-ib-pres-v">Mouri Yakumo</div>'
        +       '<div class="tk-ib-pres-f">Security</div>'
        +     '</div>'
        +     '<div class="tk-ib-pres-col">'
        +       '<div class="tk-ib-pres-k">Elected President</div>'
        +       '<div class="tk-ib-pres-v">' + electedText  + '</div>'
        +       '<div class="tk-ib-pres-f">' + electedSub   + '</div>'
        +     '</div>'
        +   '</div>'
        + '</aside>';

    const campTocItems = campSubchapters.map(function (sub, idx) {
        return '<li><a href="#tk-wiki-sec-camp-' + idx + '" class="tk-wiki-toc-link" data-target="tk-wiki-sec-camp-' + idx + '">' + tkEscHtml(sub.title) + '</a></li>';
    }).join("");

    const tocHtml = ''
        + '<div class="tk-wiki-toc">'
        +   '<div class="tk-wiki-toc-title">Contents</div>'
        +   '<ol>'
        +     '<li><a href="#tk-wiki-sec-bg" class="tk-wiki-toc-link" data-target="tk-wiki-sec-bg">Background</a>'
        +       '<ol>'
        +         '<li><a href="#tk-wiki-sec-bg-oosawa" class="tk-wiki-toc-link" data-target="tk-wiki-sec-bg-oosawa">Oosawa Scandal</a></li>'
        +         '<li><a href="#tk-wiki-sec-bg-reform" class="tk-wiki-toc-link" data-target="tk-wiki-sec-bg-reform">'  + tkEscHtml(reformHeading)  + '</a></li>'
        +         '<li><a href="#tk-wiki-sec-bg-field" class="tk-wiki-toc-link" data-target="tk-wiki-sec-bg-field">'    + tkEscHtml(fieldHeading)   + '</a></li>'
        +       '</ol>'
        +     '</li>'
        +     '<li><a href="#tk-wiki-sec-sys" class="tk-wiki-toc-link" data-target="tk-wiki-sec-sys">Electoral System</a></li>'
        +     '<li><a href="#tk-wiki-sec-camp" class="tk-wiki-toc-link" data-target="tk-wiki-sec-camp">Campaign</a>'
        +       '<ol>' + campTocItems + '</ol>'
        +     '</li>'
        +   '</ol>'
        + '</div>';

    return ''
        + '<article class="takafuji-wiki-article">'
        +   '<header class="tk-wiki-header">'
        +     '<h3 class="tk-wiki-title">' + tkEscHtml(title) + '</h3>'
        +   '</header>'
        +   '<div class="tk-wiki-body">'
        +     infoboxHtml
        +     '<div class="tk-wiki-lead">' + leadHtml + '</div>'
        +     tocHtml
        +     '<h4 id="tk-wiki-sec-bg" class="tk-wiki-h2">Background</h4>'
        +     '<h5 id="tk-wiki-sec-bg-oosawa" class="tk-wiki-h3">Oosawa Scandal</h5>'
        +     tkWikiParagraphsHtml(oosawaParts)
        +     '<h5 id="tk-wiki-sec-bg-reform" class="tk-wiki-h3">' + tkEscHtml(reformHeading) + '</h5>'
        +     tkWikiParagraphsHtml([reformBody])
        +     '<h5 id="tk-wiki-sec-bg-field" class="tk-wiki-h3">' + tkEscHtml(fieldHeading) + '</h5>'
        +     tkWikiParagraphsHtml([fieldBody])
        +     '<h4 id="tk-wiki-sec-sys" class="tk-wiki-h2">Electoral System</h4>'
        +     sysHtml
        +     '<h4 id="tk-wiki-sec-camp" class="tk-wiki-h2">Campaign</h4>'
        +     campHtml
        +   '</div>'
        + '</article>';
}

function tkBuildPersonalSlide(personalKey) {
    const bank  = (typeof TAKAFUJI_PERSONAL_ENDINGS !== "undefined" && TAKAFUJI_PERSONAL_ENDINGS) ? TAKAFUJI_PERSONAL_ENDINGS : {};
    const entry = bank[personalKey] || bank["Yuuki/None"] || bank["Satsuki/None"] || {title: "Epilogue", html: ""};
    const meta  = TAKAFUJI_PERSONAL_META[personalKey] || {name: "Personal Epilogue", img: null};

    const imgEl = meta.img
        ? '<div class="tk-personal-photo"><img class="tk-personal-portrait" src="https://raw.githubusercontent.com/Frittutisna/Takafuji/main/Image/' + tkEscHtml(meta.img) + '" alt="' + tkEscHtml(meta.name) + '" /></div>'
        : "";

    return ''
        + '<section class="tk-personal-slide">'
        +   '<h3 class="tk-personal-title">' + tkEscHtml(entry.title || meta.name) + '</h3>'
        +   '<div class="tk-personal-body' + (imgEl ? " has-photo" : "") + '">'
        +     imgEl
        +     '<div class="tk-personal-prose">' + (entry.html || "") + '</div>'
        +   '</div>'
        + '</section>';
}

function tkSetEndingViews(views, code) {
    const v = views || {};

    takafujiEndingViewsState.wikiHtml       = v.wikiHtml        || "";
    takafujiEndingViewsState.relationHtml   = v.relationHtml    || "";
    takafujiEndingViewsState.code           = code              || null;
}

function tkHideEndingCustomView() {
    takafujiEndingViewsState.activeView = null;

    const panel = document.getElementById("takafuji_ending_custom_panel");
    if (panel) panel.remove();

    (takafujiEndingViewsState.hiddenNodes || []).forEach(function (item) {if (item && item.el && item.el.isConnected) item.el.style.display = item.prevDisplay || ""});
    takafujiEndingViewsState.hiddenNodes = [];
}

function tkShowEndingCustomView(viewKey, navParent) {
    const gw = document.getElementById("game_window");
    if (!gw || !navParent) return;

    if (typeof window !== "undefined" && typeof window.takafujiHideTimelineView === "function") window.takafujiHideTimelineView();
    if (typeof window !== "undefined" && typeof window.takafujiHideTransferView === "function") window.takafujiHideTransferView();

    const html = viewKey === "wiki" ? takafujiEndingViewsState.wikiHtml : takafujiEndingViewsState.relationHtml;

    if (!html) {
        tkHideEndingCustomView();
        return;
    }

    const wasActive                     = Boolean(takafujiEndingViewsState.activeView);
    takafujiEndingViewsState.activeView = viewKey;
    const navAnchor                     = navParent.parentElement === gw ? navParent : (navParent.closest("#game_window > *") || navParent);

    if (!wasActive) {
        takafujiEndingViewsState.hiddenNodes = [];

        Array.from(gw.children).forEach(function (ch) {
            if (ch === navAnchor || ch.id === "takafuji_ending_custom_panel" || ch.classList.contains("game_header"))   return;
            if (ch.style.display === "none")                                                                            return;

            takafujiEndingViewsState.hiddenNodes.push({el: ch, prevDisplay: ch.style.display});
            ch.style.display = "none";
        });
    }

    let panel = document.getElementById("takafuji_ending_custom_panel");

    if (!panel) {
        panel       = document.createElement("div");
        panel.id    = "takafuji_ending_custom_panel";

        gw.insertBefore(panel, navAnchor);
    }

    panel.className     = "takafuji-ending-custom-panel is-" + viewKey;
    panel.style.display = "";
    panel.innerHTML     = '<div class="takafuji-slide-frame">' + html + '</div>';

    if (viewKey === "relation" && typeof decorateTooltips === "function") decorateTooltips(panel);

    if (viewKey === "wiki") {
        const article = panel.querySelector(".takafuji-wiki-article");

        if (article) article.querySelectorAll(".tk-wiki-toc-link").forEach(function (link) {link.addEventListener("click", function (ev) {
            ev.preventDefault();
            const id = link.getAttribute("data-target");

            const target = id ? article.querySelector("#" + id) : null;
            if (!target) return;

            const top = target.getBoundingClientRect().top - article.getBoundingClientRect().top + article.scrollTop - 10;
            article.scrollTo({top: Math.max(0, top), behavior: "smooth"});
        })});
    }
}

if (typeof window !== "undefined") {
    window.takafujiBuildWikiSlide       = tkBuildWikiSlide;
    window.takafujiBuildPersonalSlide   = tkBuildPersonalSlide;
    window.takafujiSetEndingViews       = tkSetEndingViews;
    window.takafujiHasWikiView          = function ()           {return Boolean(takafujiEndingViewsState.wikiHtml)};
    window.takafujiHasRelationView      = function ()           {return Boolean(takafujiEndingViewsState.relationHtml)};
    window.takafujiShowWikiView         = function (navParent)  {tkShowEndingCustomView("wiki",     navParent)};
    window.takafujiShowRelationView     = function (navParent)  {tkShowEndingCustomView("relation", navParent)};
    window.takafujiHideEndingCustomView = tkHideEndingCustomView;
    window.takafujiIsWikiActive         = function ()           {return takafujiEndingViewsState.activeView === "wiki"};
    window.takafujiIsRelationActive     = function ()           {return takafujiEndingViewsState.activeView === "relation"};
}