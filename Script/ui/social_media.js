let takafujiTweetSavedPos       = null;
let takafujiTweetSeen           = {};
let takafujiTweetRead           = {};
let takafujiTweetLastRendered   = {};
let takafujiTweetSeq            = 0;
let takafujiFeedTab             = "tweet";

const TW_ICON_LIKE      = '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M8 13.8s-5.5-3.3-5.5-7A3.2 3.2 0 0 1 8 4.6a3.2 3.2 0 0 1 5.5 2.2c0 3.7-5.5 7-5.5 7z"/></svg>';
const TW_ICON_COMMENT   = '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M2.6 3h10.8A1.6 1.6 0 0 1 15 4.6v6a1.6 1.6 0 0 1-1.6 1.6H6.3L3.1 14.5a.45.45 0 0 1-.7-.37V12.2A1.6 1.6 0 0 1 1 10.6v-6A1.6 1.6 0 0 1 2.6 3z"/></svg>';
const TW_ICON_REPOST    = '<svg viewBox="0 0 16 16" fill="none"><path d="M2.5 8V6.3A1.8 1.8 0 0 1 4.3 4.5h8.2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M11.2 2 14.5 4.5 11.2 7V2z" fill="currentColor"/><path d="M13.5 8v1.7a1.8 1.8 0 0 1-1.8 1.8H3.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M4.8 14 1.5 11.5 4.8 9v5z" fill="currentColor"/></svg>';
const TW_ICON_BOOKMARK  = '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M4 2.2A1.2 1.2 0 0 1 5.2 1h5.6A1.2 1.2 0 0 1 12 2.2v12.2a.45.45 0 0 1-.73.35L8 12.15l-3.27 2.6a.45.45 0 0 1-.73-.35V2.2z"/></svg>';

function escapeTweetHtml(str) {return String(str == null ? "" : str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")}

function formatTweetBodyHtml(text) {
    const escaped = escapeTweetHtml(text);

    return escaped.replace(/(https?:\/\/[^\s<>"'()]+|www\.[^\s<>"'()]+)|(^|[\s(])([#@][A-Za-z0-9_]+)/g, function (_m, url, pre, tag) {
        if (url) {
            const trail = url.match(/[.,!?:]+$/);
            const clean = trail ? url.slice(0, -trail[0].length) : url;

            return '<span class="tk-tw-link">' + clean + '</span>' + (trail ? trail[0] : '');
        }

        return pre + '<span class="tk-tw-tag">' + tag + '</span>';
    });
}

function getTweetInitials(name) {
    const parts = String(name || "?").trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();

    return String(name || "?").slice(0, 2).toUpperCase();
}

function getCurrentTweetSlot() {
    if (typeof takafujiState !== "undefined" && takafujiState && typeof takafujiState.slot === "number") return takafujiState.slot;
    return Array.isArray(campaignTrail_temp && campaignTrail_temp.player_answers) ? campaignTrail_temp.player_answers.length : 0;
}

function getTweetProgressPct() {
    const slot  = getCurrentTweetSlot();
    const total = (typeof campaignTrail_temp !== "undefined" && campaignTrail_temp.global_parameter_json && campaignTrail_temp.global_parameter_json[0] && campaignTrail_temp.global_parameter_json[0].fields && campaignTrail_temp.global_parameter_json[0].fields.question_count) || (typeof TAKAFUJI_MODE !== "undefined" && TAKAFUJI_MODE === "satsuki" ? 24 : 40);

    return Math.max(0, Math.min(100, Math.round((slot / Math.max(1, total - 1)) * 100)));
}

function hasQidNum(mapObj, trgNum) {
    if (!mapObj) return false;

    const re = new RegExp("^Q0*" + trgNum + "(?:$|[^0-9])", "i");
    for (const k in mapObj) if (mapObj[k] && re.test(k)) return true;

    return false;
}

function evalTweetAtom(rawAtom, st, mode) {
    const atom = String(rawAtom || "").trim();
    if (!atom) return true;

    const pctMatch = atom.match(/^(\d+(?:\.\d+)?)%$/);
    if (pctMatch) return getTweetProgressPct() >= parseFloat(pctMatch[1]);

    const qTrig = atom.match(/^([BA])([YS])(Q\d+(?:[A-Za-z0-9\-()/]+)?)$/i);

    if (qTrig) {
        const when      = qTrig[1].toUpperCase();
        const trgMode   = qTrig[2].toUpperCase() === "Y" ? "yuuki" : "satsuki";
        const qid       = qTrig[3];

        if (trgMode !== mode) return false;
        const isBare = /^Q\d+$/i.test(qid);

        if (!isBare) {
            if (when === "A") return Boolean(st.answeredQids && st.answeredQids[qid]);
            return st.currentQid === qid || Boolean(st.seenQids && st.seenQids[qid]) || Boolean(st.answeredQids && st.answeredQids[qid]);
        }

        const trgNum    = parseInt(qid.slice(1), 10);
        const curM      = String(st.currentQid || "").match(/^Q(\d+)/i);
        const curNum    = curM ? parseInt(curM[1], 10) : 0;

        if (when === "A") return curNum > trgNum || hasQidNum(st.answeredQids, trgNum);
        return curNum >= trgNum || hasQidNum(st.seenQids, trgNum) || hasQidNum(st.answeredQids, trgNum);
    }

    const chGate = atom.match(/^([YS])?(Q[0-9A-Za-z\-()/]+)-(\d+|\[[0-9]+\])$/i);

    if (chGate) {
        const chMode = chGate[1] ? (chGate[1].toUpperCase() === "Y" ? "yuuki" : "satsuki") : mode;
        if (chMode !== mode) return false;

        const qid       = chGate[2];
        const idxSpec   = chGate[3];
        const ansMap    = st.answeredChoices || {};

        if (idxSpec.startsWith("[")) {
            const digits = idxSpec.slice(1, -1);
            for (let i = 0; i < digits.length; i++) if (ansMap[qid + "-" + digits[i]]) return true;

            return false;
        }

        return Boolean(ansMap[qid + "-" + idxSpec]);
    }

    if (/^Q\d/i.test(atom)) {
        if (st.currentQid === atom)             return true;
        if (st.seenQids && st.seenQids[atom])   return true;

        const curM = String(st.currentQid || "").match(/^Q(\d+)/i);
        const trgM = atom.match(/^Q(\d+)$/i);

        if (curM && trgM && parseInt(curM[1], 10) >= parseInt(trgM[1], 10)) return true;
        return false;
    }

    if (atom === "PrimaryPassed")   return Boolean(st.primaryPassed);
    if (atom === "AyamePassed")     return Boolean(st.ayamePassed);
    if (atom === "DateRevealed")    return Boolean(st.flags && st.flags["DateRevealed"]);
    if (atom === "AmiDismissed")    return Boolean(st.flags && st.flags["AmiDismissed"]);
    if (atom === "MoheijiRumors")   return Boolean(st.flags && st.flags["MoheijiRumors"]);
    if (atom === "YuukiOut")        return Boolean((Number(st.Yuuki) || 0) <= -50 || (st.nuked && st.nuked[1001]));

    const routeMatch = atom.match(/^Route\s*(=|==|!=)\s*([A-E](?:\s*,\s*[A-E])*)$/i);

    if (routeMatch) {
        const op        = routeMatch[1];
        const targets   = routeMatch[2].toUpperCase().split(",").map(s => s.trim());
        const curR      = String(st.Route || "").toUpperCase();
        const hit       = targets.includes(curR);

        return op === "!=" ? !hit : hit;
    }

    const cmpMatch = atom.match(/^([A-Za-z]+)\s*(>=|<=|!=|==|=|>|<)\s*(-?\d+)$/);

    if (cmpMatch) {
        const curVal    = Number(st[cmpMatch[1]]) || 0;
        const op        = cmpMatch[2];
        const rhs       = parseInt(cmpMatch[3], 10);

        if (op === ">")     return curVal >   rhs;
        if (op === ">=")    return curVal >=  rhs;
        if (op === "<")     return curVal <   rhs;
        if (op === "<=")    return curVal <=  rhs;
        if (op === "!=")    return curVal !== rhs;

        return curVal === rhs;
    }

    if (st.flags && Object.prototype.hasOwnProperty.call(st.flags, atom)) return Boolean(st.flags[atom]);
    return false;
}

function evalTweetExpr(rawExpr, st, mode) {
    const expr = String(rawExpr || "").trim();
    if (!expr) return true;

    if (expr.includes("/") && !/^[BA][YS]Q\d+\([^)]*\/[^)]*\)$/i.test(expr)) {
        const parts = expr.split("/").map(s => s.trim()).filter(Boolean);

        for (let i = 0; i < parts.length; i++) {
            const pm = parts[i].match(/^([YS])\s*:\s*(.+)$/i);

            if (pm) {
                const pMode = pm[1].toUpperCase() === "Y" ? "yuuki" : "satsuki";
                if (pMode === mode) return evalTweetExpr(pm[2], st, mode);
            } else if (evalTweetExpr(parts[i], st, mode)) return true;
        }

        return false;
    }

    const tokens    = [];
    let i           = 0;

    while (i < expr.length) {
        if (/\s/.test(expr[i])) {
            i++;
            continue;
        }

        if (expr[i] === "(" || expr[i] === ")" || expr[i] === "!") {
            if (expr[i] === "!" && expr[i + 1] === "=") {}
            else {
                tokens.push(expr[i]);
                i++;

                continue;
            }
        }

        if (expr.slice(i, i + 2) === "&&") {
            tokens.push("AND");
            i += 2;

            continue;
        }

        if (expr.slice(i, i + 2) === "||") {
            tokens.push("OR");
            i += 2;

            continue;
        }

        const kw = expr.slice(i).match(/^(and|or)\b/i);

        if (kw && (tokens.length > 0)) {
            tokens.push(kw[1].toUpperCase());
            i += kw[1].length;

            continue;
        }

        let start = i;

        while (i < expr.length) {
            if (expr[i] === "(" || expr[i] === ")")                             break;
            if (expr.slice(i, i + 2) === "&&" || expr.slice(i, i + 2) === "||") break;
            if (/\s/.test(expr[i]) && /^\s+(?:and|or)\b/i.test(expr.slice(i)))  break;

            i++;
        }

        const chunk = expr.slice(start, i).trim();
        if (chunk) tokens.push(chunk);
    }

    let pos = 0;

    function parseOr() {
        let val = parseAnd();

        while (pos < tokens.length && tokens[pos] === "OR") {
            pos++;
            const rhs = parseAnd();
            val = val || rhs;
        }

        return val;
    }

    function parseAnd() {
        let val = parseNot();

        while (pos < tokens.length && tokens[pos] === "AND") {
            pos++;
            const rhs = parseNot();
            val = val && rhs;
        }

        return val;
    }

    function parseNot() {
        if (pos < tokens.length && tokens[pos] === "!") {
            pos++;
            return !parseNot();
        }

        if (pos < tokens.length && tokens[pos] === "(") {
            pos++;

            const val = parseOr();
            if (pos < tokens.length && tokens[pos] === ")") pos++;

            return val;
        }

        if (pos < tokens.length) return evalTweetAtom(tokens[pos++], st, mode);
        return false;
    }

    return parseOr();
}

function isTweetUnlocked(post) {
    if (!post) return false;

    const mode = typeof TAKAFUJI_MODE !== "undefined" ? TAKAFUJI_MODE : "yuuki";
    if (post.scope && post.scope !== "all" && post.scope !== mode) return false;

    const st    = typeof takafujiState !== "undefined" && takafujiState ? takafujiState : {};
    const trig  = String(post.trigger || "0%").trim();
    const gate  = String(post.gate || "").trim();

    if (!evalTweetExpr(trig, st, mode))         return false;
    if (gate && !evalTweetExpr(gate, st, mode)) return false;

    return true;
}

function computeDokkeiModelSnapshot(isFinalModel) {
    if (typeof computeExactTctEntries !== "function") return null;

    const entries = computeExactTctEntries(null);
    if (!entries || entries.length < 2) return null;

    const first     = entries[0];
    const second    = entries[1];
    const margin    = Math.max(0.1, Number((first.pct - second.pct).toFixed(1)));
    const topTwoSum = first.pct + second.pct;
    const restPct   = Math.max(0, Number((100 - topTwoSum).toFixed(1)));
    let closestName = "Library";

    if (isFinalModel && typeof TAKAFUJI_MAP_LABELS !== "undefined" && Array.isArray(TAKAFUJI_MAP_LABELS)) {
        let bestMargin = Infinity;

        for (let i = 0; i < TAKAFUJI_MAP_LABELS.length; i++) {
            const lbl   = TAKAFUJI_MAP_LABELS[i];
            const stEnt = computeExactTctEntries(lbl.abbr);

            if (stEnt && stEnt.length >= 2) {
                const diff = Math.abs(stEnt[0].pct - stEnt[1].pct);

                if (diff < bestMargin) {
                    bestMargin  = diff;
                    closestName = lbl.name || lbl.abbr;
                }
            }
        }
    }

    return {
        isFinal     : Boolean(isFinalModel),
        firstName   : first.name,
        secondName  : second.name,
        firstPct    : Number(first.pct.toFixed(1)),
        secondPct   : Number(second.pct.toFixed(1)),
        margin      : margin,
        restPct     : restPct,
        closestName : closestName
    };
}

function getDynamicTweetText(post, meta) {
    const snap = meta && meta.modelSnap;
    if (!snap) return post.text;

    if (!snap.isFinal) {
        return "Early #Takafuji2010 tracking: " + snap.firstName + " +" + snap.margin.toFixed(1) + "% over " + snap.secondName +
            " (" + snap.firstPct.toFixed(1) + "%–" + snap.secondPct.toFixed(1) + "%)";
    }

    return "Final Runoff projection: " + snap.firstName + " +" + snap.margin.toFixed(1) + "% (" +
        snap.firstPct.toFixed(1) + "% to " + snap.secondName + "'s " + snap.secondPct.toFixed(1) + "%, MoE ±2.8%). " +
        snap.closestName + " turnout decisive #Takafuji2010";
}

function getDynamicReplyText(reply, meta) {
    const snap = meta && meta.modelSnap;
    if (!snap) return reply.text;

    const h = String(reply.handle || "").toLowerCase();

    if (!snap.isFinal) {
        if (h === "@shohei_track") {
            if (snap.firstName === "Satsuki") return "+" + snap.margin.toFixed(1) + "% already? pack it up, treasury wins again";
            return snap.firstName + " up +" + snap.margin.toFixed(1) + "%? wait till real ballots drop, treasury still takes it";
        }

        if (h === "@asahara_256") {
            if (snap.margin <= 6)   return snap.restPct.toFixed(1) + "% minor tickets and undecideds, mostly 1st-Years and AHW. +" + snap.margin.toFixed(1) + "% is within margin of error";
            if (snap.margin <= 12)  return snap.restPct.toFixed(1) + "% minor tickets and undecideds, mostly 1st-Years and AHW. +" + snap.margin.toFixed(1) + "% is a measurable margin, though early figures remain volatile";
                                    return snap.restPct.toFixed(1) + "% minor tickets and undecideds, mostly 1st-Years and AHW. +" + snap.margin.toFixed(1) + "% is a wide early lead, subject to turnout variance";
        }
    } else {
        if (h === "@asahara_256" && snap.margin > 2.8) return "Models still assume normal turnout. Please vote";

        if (h === "@shota_2a") {
            if (snap.margin <= 2.8) return "+" + snap.margin.toFixed(1) + "% with a 2.8 margin is basically a coin flip";
            if (snap.margin <= 8)   return "+" + snap.margin.toFixed(1) + "%? watch " + snap.firstName + " still sweat it out tomorrow";

            return "+" + snap.margin.toFixed(1) + "%? yeah nobody's sweating tomorrow's count";
        }
    }

    return reply.text;
}

function getDokkeiModelKind(post) {
    if (!post || String(post.handle || "").toLowerCase() !== "@dokkei256") return null;
    const txt = post.text || "";

    if (/^(?:Early|Preliminary)\s+#Takafuji2010\s+(?:tracking|model):/i.test(txt))  return "early";
    if (/^Final\s+Runoff\s+(?:projection|model):/i.test(txt))                       return "final";

    return null;
}

function syncTweetSeen() {
    const allPosts  = (typeof TAKAFUJI_SOCIAL_MEDIA !== "undefined" && Array.isArray(TAKAFUJI_SOCIAL_MEDIA)) ? TAKAFUJI_SOCIAL_MEDIA : [];
    const curSlot   = getCurrentTweetSlot();

    for (let i = 0; i < allPosts.length; i++) {
        const p         = allPosts[i];
        const modelKind = getDokkeiModelKind(p);

        if (!takafujiTweetSeen[p.id] && isTweetUnlocked(p)) {
            const modelSnap = modelKind ? computeDokkeiModelSnapshot(modelKind === "final") : null;
            takafujiTweetSeen[p.id] = {firstSlot: curSlot, seq: ++takafujiTweetSeq, modelSnap: modelSnap};
        } else if (takafujiTweetSeen[p.id] && modelKind && !takafujiTweetSeen[p.id].modelSnap) {
            takafujiTweetSeen[p.id].modelSnap = computeDokkeiModelSnapshot(modelKind === "final");
        }
    }
}

function tweetHash(str) {
    let h = 2166136261;

    for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }

    return h >>> 0;
}

function computeTweetCounters(post, age, visibleRepliesCount) {
    const clampedAge    = Math.max(0, Math.min(5, age));
    const cumScale      = [1.00, 1.48, 1.75, 1.90, 1.98, 2.02][clampedAge];
    const seed          = tweetHash(String(post.id) + "|" + String(post.handle || ""));
    const isMedia       = /@(asougi_news|dokkei256|kitsunews_tk|hidaka_asougi|kirsche_kn)/i.test(post.handle || "");
    const replyBoost    = (post.replies && post.replies.length >= 4) ? 2.1 : ((post.replies && post.replies.length > 0) ? 1.35 : 1.0);
    const tierMult      = (isMedia ? 2.4 : 1.0) * replyBoost;
    const subMult       = 0.55 * tierMult + 0.45;
    const baseFav       = Math.round((14    + (seed     %   38))        * tierMult);
    const baseRepost    = Math.round((1     + ((seed    >>> 6)  % 6))   * subMult);
    const baseComment   = Math.round((1     + ((seed    >>> 12) % 4))   * subMult);
    const baseBookmark  = Math.round((1     + ((seed    >>> 18) % 5))   * subMult);

    return {
        comments    : Math.round(baseComment    * cumScale) + visibleRepliesCount,
        reposts     : Math.round(baseRepost     * cumScale),
        favorites   : Math.round(baseFav        * cumScale),
        bookmarks   : Math.round(baseBookmark   * cumScale),
    };
}

const TAKAFUJI_STAT_CAPS_DISPLAY = {
    yuuki   : {Poise: 6, Budget: 4, CRC: 8, Mouri: 6, Moheiji: 6, Chisato: 8, Isara: 6, Michiru: 6, Mifuyu: 6, Satsuki: 6},
    satsuki : {Poise: 6, Staff: 8, Conservatives: 6, Clubs: 4, FinAid: 4, Ami: 6, Hazuki: 6, Yuuki: 8, Mouri: 6, Moheiji: 6}
};

function getStatDisplayValue(key, st, mode) {
    if (mode === "satsuki" && (key === "Clubs" || key === "FinAid")) return -(Number(st[key]) || 0);
    return Number(st[key]) || 0;
}

function evalStatTierCond(rawCond, val, ctx, key) {
    let c = String(rawCond || "").trim().replace(/\s+/g, " ");
    if (!c || c === "else") return {matched: true, sentinel: false, hideNum: false};

    if (c === "state:unmet")                                                return {matched: key === "Isara" ? ctx.isaraUnmet : (key === "Michiru" ? ctx.michiruUnmet : false), sentinel: false, hideNum: true};
    if (c === "state:split")                                                return {matched: val <= -50, sentinel: true, hideNum: true};
    if (c === "state:burned")                                               return {matched: val <= -50, sentinel: true, hideNum: true};
    if (c === "state:hostile")                                              return {matched: val <= -50, sentinel: true, hideNum: true};
    if (c === "state:out"           || c === "sentinel:chisatoLeft")        return {matched: key === "Mifuyu" ? ctx.mifuyuLeft : (key === "Isara" ? ctx.isaraLeft : (key === "Michiru" ? ctx.michiruLeft : ctx.chisatoLeft)), sentinel: true, hideNum: true};
    if (c === "state:reconciled"    || c === "flag:chisatoReconciled")      return {matched: key === "Hazuki" ? ctx.hazukiReconciled : ctx.chisatoReconciled, sentinel: false,    hideNum: true};
    if (c === "state:dismissed"     || c === "sentinel:amiDismissed")       return {matched: ctx.amiDismissed,      sentinel: true,     hideNum: true};
    if (c === "state:withdrawn"     || c === "sentinel:yuukiWithdrawn")     return {matched: ctx.yuukiWithdrawn,    sentinel: true,     hideNum: true};
    if (c === "state:eliminated"    || c === "sentinel:yuukiPrimaryOut")    return {matched: ctx.yuukiPrimaryOut,   sentinel: true,     hideNum: true};
    if (c === "state:forfeited"     || c === "sentinel:yuukiForfeited")     return {matched: ctx.yuukiForfeited,    sentinel: true,     hideNum: true};

    const pm = c.match(/^(pre|primary|runoff)\s*,\s*(.+)$/i);

    if (pm) {
        if (pm[1].toLowerCase() !== ctx.crcPhase) return {matched: false, sentinel: false, hideNum: false};
        c = pm[2].trim();
    }

    const m = c.match(/^(>=|<=|!=|==|=|>|<)\s*(-?\d+)$/);

    if (m) {
        const op    = m[1];
        const rhs   = parseInt(m[2], 10);
        let hit     = false;

        if      (op === ">=")   hit = val >=  rhs;
        else if (op === "<=")   hit = val <=  rhs;
        else if (op === ">")    hit = val >   rhs;
        else if (op === "<")    hit = val <   rhs;
        else if (op === "!=")   hit = val !== rhs;
        else                    hit = val === rhs;

        const isSent = op === "<=" && rhs <= -50;
        return {matched: hit, sentinel: isSent, hideNum: isSent};
    }

    return {matched: false, sentinel: false, hideNum: false};
}

function buildStatItems() {
    const mode              = typeof TAKAFUJI_MODE      !== "undefined" ?   TAKAFUJI_MODE : "yuuki";
    const st                = typeof takafujiState      !== "undefined" &&  takafujiState ? takafujiState : {};
    const defs              = (typeof TAKAFUJI_STATS    !== "undefined" &&  Array.isArray(TAKAFUJI_STATS)) ? TAKAFUJI_STATS : [];
    const caps              = TAKAFUJI_STAT_CAPS_DISPLAY[mode] || {};
    const crcSplit          = (Number(st.CRC)       || 0) <= -50;
    const chisatoReconciled = Boolean(st.flags      && st.flags["chisatoReconciled"]);
    const hazukiReconciled  = Boolean(st.flags      && st.flags["hazukiReconciled"]);
    const chisatoLeft       = ((Number(st.Chisato)  || 0) <= -50 || crcSplit)   && !chisatoReconciled;
    const mifuyuLeft        = (Number(st.Mifuyu)    || 0) <= -50 || crcSplit    || chisatoLeft;
    const isaraLeft         = (Number(st.Isara)     || 0) <= -50 || crcSplit;
    const michiruLeft       = (Number(st.Michiru)   || 0) <= -50 || crcSplit;
    const isaraUnmet        = !Boolean(st.answeredQids && st.answeredQids["Q04"])   && (Number(st.Isara) || 0) === 0;
    const michiruUnmet      = !Boolean(st.answeredQids && (st.answeredQids["Q10A"]  || st.answeredQids["Q10BC"])) && (Number(st.Michiru) || 0) === 0;
    const amiDismissed      = Boolean(st.flags      && st.flags["AmiDismissed"]) || (Number(st.Ami) || 0) <= -50;
    const yuukiWithdrawn    = (Number(st.Yuuki)     || 0) <= -50;
    const yuukiPrimaryOut   = Boolean(st.flags      && st.flags["yuukiPrimaryOut"]);
    const yuukiForfeited    = !yuukiWithdrawn       && !yuukiPrimaryOut && Boolean(st.nuked && st.nuked[1001]);
    const crcPhase          = st.primaryPassed ? "runoff" : ((st.answeredQids && st.answeredQids["Q06"]) ? "primary" : "pre");

    const ctx = {
        crcSplit            : crcSplit,
        crcPhase            : crcPhase,
        chisatoReconciled   : chisatoReconciled,
        hazukiReconciled    : hazukiReconciled,
        chisatoLeft         : chisatoLeft,
        mifuyuLeft          : mifuyuLeft,
        isaraLeft           : isaraLeft,
        michiruLeft         : michiruLeft,
        isaraUnmet          : isaraUnmet,
        michiruUnmet        : michiruUnmet,
        amiDismissed        : amiDismissed,
        yuukiWithdrawn      : yuukiWithdrawn,
        yuukiPrimaryOut     : yuukiPrimaryOut,
        yuukiForfeited      : yuukiForfeited
    };

    return defs.map(function (def) {
        const val   = getStatDisplayValue(def.key, st, mode);
        const tiers = Array.isArray(def.tiers) ? def.tiers : [];
        let chosen  = tiers[tiers.length - 1] || {word: String(val), quote: ""};
        let isSent  = false;
        let hideNum = false;

        for (let i = 0; i < tiers.length; i++) {
            const res = evalStatTierCond(tiers[i].cond, val, ctx, def.key);

            if (res.matched) {
                chosen  = tiers[i];
                isSent  = res.sentinel;
                hideNum = res.hideNum;

                break;
            }
        }

        const cap       = caps[def.key];
        const isMaxed   = !isSent && !hideNum && typeof cap === "number" && val >= cap;
        const text      = hideNum ? chosen.word : (chosen.word + " (" + val + ")");

        return {
            key         : def.key,
            label       : def.label || def.key,
            col         : def.col === "right" ? "right" : "left",
            image       : def.image || "",
            text        : text,
            quote       : chosen.quote || "",
            maxed       : isMaxed,
            sentinel    : isSent
        };
    });
}

function getStatsTabLabel() {
    const mode = typeof TAKAFUJI_MODE !== "undefined" ? TAKAFUJI_MODE : "yuuki";
    return mode === "satsuki" ? "Ledger" : "Whiteboard";
}

function syncFeedTabsUI(win) {
    if (!win) return;

    const tabTweet = win.querySelector('.tk-feed-tab[data-tab="tweet"]');
    const tabStats = win.querySelector('.tk-feed-tab[data-tab="stats"]');

    if (tabTweet) {
        tabTweet.classList.toggle("is-active", takafujiFeedTab === "tweet");

        const showDot   = takafujiFeedTab !== "tweet" && hasUnreadTweetItems();
        let dot         = tabTweet.querySelector(".tk-feed-tab-dot");

        if (showDot && !dot) {
            dot             = document.createElement("span");
            dot.className   = "tk-feed-tab-dot";

            tabTweet.appendChild(dot);
        } else if (!showDot && dot) dot.remove();
    }

    if (tabStats) {
        tabStats.textContent = getStatsTabLabel();
        tabStats.classList.toggle("is-active", takafujiFeedTab === "stats");
    }
}

function renderStatsBoard(body) {
    const items         = buildStatItems();
    const leftItems     = items.filter(function (it) {return it.col === "left"});
    const rightItems    = items.filter(function (it) {return it.col === "right"});
    const board         = document.createElement("div");
    board.className     = "tk-stat-board";

    function buildCol(list) {
        const col       = document.createElement("div");
        col.className   = "tk-stat-col";

        list.forEach(function (item) {
            const card      = document.createElement("div");
            card.className  = "tk-stat-card mytooltip tk-stat-tip" + (item.image ? " has-img" : "") + (item.sentinel ? " is-sentinel" : (item.maxed ? " is-maxed" : ""));

            card.setAttribute("data-tip", item.quote);

            if (item.image) {
                const av        = document.createElement("div");
                av.className    = "tk-stat-avatar";
                const img       = document.createElement("img");
                img.src         = item.image;
                img.alt         = item.label;
                img.loading     = "lazy";

                img.onerror = function () {
                    av.innerHTML    = "";
                    av.textContent  = getTweetInitials(item.label);
                };

                av      .appendChild(img);
                card    .appendChild(av);
            }

            const info          = document.createElement("div");
            info.className      = "tk-stat-info";
            const nameEl        = document.createElement("div");
            nameEl.className    = "tk-stat-name";
            nameEl.textContent  = item.label;
            const valEl         = document.createElement("div");
            valEl.className     = "tk-stat-status";
            valEl.textContent   = item.text;

            info    .appendChild(nameEl);
            info    .appendChild(valEl);
            card    .appendChild(info);
            col     .appendChild(card);
        });

        return col;
    }

    board   .appendChild(buildCol(leftItems));
    board   .appendChild(buildCol(rightItems));
    body    .appendChild(board);
}

function isElectionCoverageActive() {
    if (typeof takafujiState    !== "undefined" && takafujiState && takafujiState.primaryActive)                                                                                                                                            return true;
    if (typeof document         !== "undefined" && document.querySelector("#takafuji_tv_broadcast, #election_night_window, #election_night_buttons, #final_result_button, #main_content_area.takafuji-election-night, #results_container")) return true;

    return false;
}

function hasUnreadTweetItems() {
    syncTweetSeen();

    const allPosts  = (typeof TAKAFUJI_SOCIAL_MEDIA !== "undefined" && Array.isArray(TAKAFUJI_SOCIAL_MEDIA)) ? TAKAFUJI_SOCIAL_MEDIA : [];
    const curSlot   = getCurrentTweetSlot();

    for (let i = 0; i < allPosts.length; i++) {
        const p = allPosts[i];

        const meta = takafujiTweetSeen[p.id];
        if (!meta) continue;

        const rd = takafujiTweetRead[p.id];
        if (!rd || !rd.seen) return true;

        const age = Math.max(0, curSlot - meta.firstSlot);

        const visCount = (p.replies || []).filter(function (r) {return (Number(r.delay) || 0) <= age}).length;
        if (visCount > (rd.replies || 0)) return true;
    }

    return false;
}

function markRenderedTweetsRead() {
    for (const pid in takafujiTweetLastRendered) {
        if (!Object.prototype.hasOwnProperty.call(takafujiTweetLastRendered, pid)) continue;

        const snap = takafujiTweetLastRendered[pid];
        const prev = takafujiTweetRead[pid];

        takafujiTweetRead[pid] = {
            seen    : true,
            replies : Math.max(prev ? (prev.replies || 0) : 0, snap.replies || 0)
        };
    }
}

function markAllTweetsRead() {
    const allPosts  = (typeof TAKAFUJI_SOCIAL_MEDIA !== "undefined" && Array.isArray(TAKAFUJI_SOCIAL_MEDIA)) ? TAKAFUJI_SOCIAL_MEDIA : [];
    const curSlot   = getCurrentTweetSlot();

    for (let i = 0; i < allPosts.length; i++) {
        const p = allPosts[i];

        const meta = takafujiTweetSeen[p.id];
        if (!meta) continue;

        const age = Math.max(0, curSlot - meta.firstSlot);

        const visCount = (p.replies || []).filter(function (r) {return (Number(r.delay) || 0) <= age}).length;
        takafujiTweetRead[p.id] = {seen: true, replies: visCount};
    }
}

function closeTweetWindow() {
    const win = document.getElementById("takafuji_tweet_window");

    if (win && win.classList.contains("is-open")) {
        if (takafujiFeedTab === "tweet") markAllTweetsRead();
        win.classList.remove("is-open");
    }

    syncTweetButtonPressed();
}

function renderTweetWindowContent() {
    const win = document.getElementById("takafuji_tweet_window");
    if (!win) return;

    const body = win.querySelector(".tk-tw-body");
    if (!body) return;

    syncTweetSeen   ();
    syncFeedTabsUI  (win);

    body.innerHTML = "";
    body.classList.toggle("is-stats-tab", takafujiFeedTab === "stats");

    if (takafujiFeedTab === "stats") {
        renderStatsBoard    (body);
        syncTweetMoreBelow  ();

        return;
    }

    const curSlot   = getCurrentTweetSlot();
    const allPosts  = (typeof TAKAFUJI_SOCIAL_MEDIA !== "undefined" && Array.isArray(TAKAFUJI_SOCIAL_MEDIA)) ? TAKAFUJI_SOCIAL_MEDIA : [];
    const visible   = allPosts.filter(function (p) {return Boolean(takafujiTweetSeen[p.id])}).sort(function (a, b) {return takafujiTweetSeen[b.id].seq - takafujiTweetSeen[a.id].seq});

    if (!visible.length) {
        const empty         = document.createElement("div");
        empty.className     = "tk-tw-empty";
        empty.textContent   = "No tweets yet; check again later";

        body.appendChild(empty);
        return;
    }

    const feedEl            = document.createElement("div");
    feedEl.className        = "tk-tw-feed";
    const renderedSnapshot  = {};

    visible.forEach(function (post) {
        const meta      = takafujiTweetSeen[post.id] || {firstSlot: curSlot, seq: 0};
        const age       = Math.max(0, curSlot - meta.firstSlot);
        const replies   = (post.replies || []).filter(function (r) {return (Number(r.delay) || 0) <= age});

        renderedSnapshot[post.id] = {seen: true, replies: replies.length};

        const counts    = computeTweetCounters(post, age, replies.length);
        const readInfo  = takafujiTweetRead[post.id];
        const isUnread  = !readInfo || !readInfo.seen;
        const readReps  = readInfo ? (readInfo.replies || 0) : 0;
        const card      = document.createElement("div");
        card.className  = "tk-tw-card";
        const main      = document.createElement("div");
        main.className  = "tk-tw-main";
        const av        = document.createElement("div");
        av.className    = "tk-tw-avatar";

        if (post.avatar) {
            const img   = document.createElement("img");
            img.src     = post.avatar;
            img.alt     = post.author;
            img.loading = "lazy";

            img.onerror = function () {
                av.innerHTML = "";
                av.textContent = getTweetInitials(post.author);
            };

            av.appendChild(img);
        } else av.textContent = getTweetInitials(post.author);

        const content       = document.createElement("div");
        content.className   = "tk-tw-content";

        content.innerHTML =
            '<div class="tk-tw-meta">' +
                '<span class="tk-tw-author">' + escapeTweetHtml(post.author) + '</span>' +
                '<span class="tk-tw-handle">' + escapeTweetHtml(post.handle) + '</span>' +
                (isUnread ? '<span class="tk-tw-unread-dot" title="New"></span>' : '') +
            '</div>' +
            '<div class="tk-tw-text">' + formatTweetBodyHtml(getDynamicTweetText(post, meta)) + '</div>' +
            '<div class="tk-tw-actions">' +
                '<span class="tk-tw-act tk-tw-act-like" title="Favorites">'      + TW_ICON_LIKE      + '<span>' + counts.favorites   + '</span></span>' +
                '<span class="tk-tw-act tk-tw-act-comment" title="Replies">'    + TW_ICON_COMMENT   + '<span>' + counts.comments    + '</span></span>' +
                '<span class="tk-tw-act tk-tw-act-repost" title="Retweets">'    + TW_ICON_REPOST    + '<span>' + counts.reposts     + '</span></span>' +
                '<span class="tk-tw-act tk-tw-act-bookmark" title="Bookmarks">' + TW_ICON_BOOKMARK  + '<span>' + counts.bookmarks   + '</span></span>' +
            '</div>';

        main.appendChild(av);
        main.appendChild(content);
        card.appendChild(main);

        if (replies.length) {
            const thread        = document.createElement("div");
            thread.className    = "tk-tw-thread";

            replies.forEach(function (r, idx) {
                const depth     = Math.max(1, Math.min(4, Number(r.depth) || 1));
                const rUnread   = idx >= readReps;
                const rEl       = document.createElement("div");

                rEl.className           = "tk-tw-reply-item";
                rEl.style.marginLeft    = ((depth - 1) * 14) + "px";

                rEl.innerHTML =
                    '<div class="tk-tw-reply-meta">' +
                        '<span class="tk-tw-reply-author">' + escapeTweetHtml(r.author) + '</span>' +
                        '<span class="tk-tw-reply-handle">' + escapeTweetHtml(r.handle) + '</span>' +
                        (rUnread ? '<span class="tk-tw-unread-dot" title="New"></span>' : '') +
                    '</div>' +
                    '<div class="tk-tw-reply-text">' + formatTweetBodyHtml(getDynamicReplyText(r, meta)) + '</div>';
                thread.appendChild(rEl);
            });

            card.appendChild(thread);
        }

        feedEl.appendChild(card);
    });

    body.appendChild(feedEl);
    takafujiTweetLastRendered = renderedSnapshot;
}

function syncTweetButtonPressed() {
    const btn = document.getElementById("takafuji_tweet_btn");
    const win = document.getElementById("takafuji_tweet_window");

    if (!btn) return;

    const isOpen = Boolean(win && win.classList.contains("is-open"));
    btn.setAttribute("aria-pressed", String(isOpen));

    const showDot   = !isOpen && !isElectionCoverageActive() && hasUnreadTweetItems();
    let dot         = btn.querySelector(".tk-tw-btn-dot");

    if (showDot && !dot) {
        dot             = document.createElement("span");
        dot.className   = "tk-tw-btn-dot";

        btn.appendChild(dot);
    } else if (!showDot && dot) dot.remove();
}

function clampTweetWindowPos(win, left, top) {
    const w = win.offsetWidth  || 430;
    const h = win.offsetHeight || 480;

    const maxL = Math.max(8, window.innerWidth  - w - 8);
    const maxT = Math.max(8, window.innerHeight - Math.min(h, window.innerHeight - 16) - 8);

    return {
        left    : Math.max(8, Math.min(maxL, Math.round(left))),
        top     : Math.max(8, Math.min(maxT, Math.round(top))),
    };
}

function syncTweetMoreBelow() {
    const win = document.getElementById("takafuji_tweet_window");
    if (!win) return;

    const body = win.querySelector(".tk-tw-body");

    const pill = win.querySelector(".tk-tw-more-below");
    if (!body || !pill) return;

    if (!win.classList.contains("is-open") || takafujiFeedTab !== "tweet") {
        pill.classList.remove("is-visible");
        return;
    }

    const bodyRect  = body.getBoundingClientRect();
    const dots      = body.querySelectorAll(".tk-tw-unread-dot");
    let hasBelow    = false;

    for (let i = 0; i < dots.length; i++) {
        const r = dots[i].getBoundingClientRect();

        if (r.top > bodyRect.bottom - 2) {
            hasBelow = true;
            break;
        }
    }

    pill.classList.toggle("is-visible", hasBelow);
}

function ensureTweetWindow() {
    let win = document.getElementById("takafuji_tweet_window");
    if (win) return win;

    win     = document.createElement("div");
    win.id  = "takafuji_tweet_window";

    win.innerHTML =
        '<div id="takafuji_tweet_header">' +
            '<button type="button" id="takafuji_tweet_close" aria-label="Close">✕</button>' +
            '<span>Feed</span>' +
        '</div>' +
        '<div class="tk-feed-tabs">' +
            '<button type="button" class="tk-feed-tab is-active" data-tab="tweet">Tweet</button>' +
            '<button type="button" class="tk-feed-tab" data-tab="stats">' + escapeTweetHtml(getStatsTabLabel()) + '</button>' +
        '</div>' +
        '<div class="tk-tw-body"></div>' +
        '<button type="button" class="tk-tw-more-below">More Below ↓</button>';

    document.body.appendChild(win);

    win.querySelectorAll(".tk-feed-tab").forEach(function (tabBtn) {
        tabBtn.addEventListener("click", function () {
            const nextTab = tabBtn.getAttribute("data-tab") || "tweet";
            if (nextTab === takafujiFeedTab) return;

            if (takafujiFeedTab === "tweet") markRenderedTweetsRead();
            takafujiFeedTab = nextTab;

            renderTweetWindowContent    ();
            requestAnimationFrame       (syncTweetMoreBelow);
            syncTweetButtonPressed      ();
        });
    });

    const bodyEl    = win.querySelector(".tk-tw-body");
    const morePill  = win.querySelector(".tk-tw-more-below");

    if (bodyEl) bodyEl.addEventListener("scroll", syncTweetMoreBelow, {passive: true});

    if (morePill && bodyEl) morePill.addEventListener("click", function () {
        const bodyRect  = bodyEl.getBoundingClientRect();
        const dots      = bodyEl.querySelectorAll(".tk-tw-unread-dot");

        for (let i = 0; i < dots.length; i++) {
            const r = dots[i].getBoundingClientRect();

            if (r.top > bodyRect.bottom - 2) {
                const target = dots[i].closest(".tk-tw-reply-item, .tk-tw-card") || dots[i];
                target.scrollIntoView({behavior: "smooth", block: "nearest"});

                break;
            }
        }
    });

    const closeBtn = win.querySelector("#takafuji_tweet_close");

    if (closeBtn) closeBtn.addEventListener("click", function (ev) {
        ev.stopPropagation  ();
        closeTweetWindow    ();
    });

    const header = win.querySelector("#takafuji_tweet_header");

    if (header) {
        header.addEventListener("mousedown", function (ev) {
            if (ev.target && ev.target.closest("#takafuji_tweet_close")) return;
            ev.preventDefault();

            const rect = win.getBoundingClientRect();
            const offX = ev.clientX - rect.left;
            const offY = ev.clientY - rect.top;

            function onMove(e) {
                const pos               = clampTweetWindowPos(win, e.clientX - offX, e.clientY - offY);
                win.style.left          = pos.left + "px";
                win.style.top           = pos.top  + "px";
                takafujiTweetSavedPos   = pos;
            }

            function onUp() {
                document.removeEventListener("mousemove",   onMove);
                document.removeEventListener("mouseup",     onUp);
            }

            document.addEventListener("mousemove",  onMove);
            document.addEventListener("mouseup",    onUp);
        });
    }

    if (!window._takafujiTweetResizeBound) {
        window._takafujiTweetResizeBound = true;

        window.addEventListener("resize", function () {
            const wEl = document.getElementById("takafuji_tweet_window");
            if (!wEl || !wEl.classList.contains("is-open")) return;

            const rect  = wEl.getBoundingClientRect();
            const pos   = clampTweetWindowPos(wEl, rect.left, rect.top);

            wEl.style.left  = pos.left  + "px";
            wEl.style.top   = pos.top   + "px";

            takafujiTweetSavedPos = pos;
        });
    }

    return win;
}

function toggleTweetWindow() {
    if (isElectionCoverageActive()) {
        closeTweetWindow();
        return;
    }

    const win       = ensureTweetWindow();
    const willOpen  = !win.classList.contains("is-open");

    if (willOpen) {
        renderTweetWindowContent();
        win.classList.add("is-open");

        requestAnimationFrame(function () {
            if (takafujiTweetSavedPos) {
                const pos       = clampTweetWindowPos(win, takafujiTweetSavedPos.left, takafujiTweetSavedPos.top);
                win.style.left  = pos.left + "px";
                win.style.top   = pos.top  + "px";
            } else {
                const w     = win.offsetWidth  || 430;
                const h     = win.offsetHeight || 480;
                const pos   = clampTweetWindowPos(win, (window.innerWidth - w) / 2, (window.innerHeight - h) / 2);

                win.style.left          = pos.left + "px";
                win.style.top           = pos.top  + "px";
                takafujiTweetSavedPos   = pos;
            }

            syncTweetMoreBelow();
        });
    } else {
        if (takafujiFeedTab === "tweet") markAllTweetsRead();
        win.classList.remove("is-open");
    }

    syncTweetButtonPressed();
}

if (typeof window !== "undefined") {
    window.takafujiCloseTweetWindow = closeTweetWindow;

    window.takafujiRefreshTweetWindow = function () {
        if (isElectionCoverageActive()) {
            closeTweetWindow();
            return;
        }

        const win = document.getElementById("takafuji_tweet_window");

        const isOpen = Boolean(win && win.classList.contains("is-open"));
        if (isOpen && takafujiFeedTab === "tweet") markRenderedTweetsRead();

        syncTweetSeen();

        if (isOpen) {
            renderTweetWindowContent    ();
            requestAnimationFrame       (syncTweetMoreBelow);
        }

        syncTweetButtonPressed();
    };
}