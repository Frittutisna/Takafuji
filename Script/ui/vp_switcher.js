function takafujiGetVpCatalog() {return (typeof TAKAFUJI_VP_DATA !== "undefined" && Array.isArray(TAKAFUJI_VP_DATA)) ? TAKAFUJI_VP_DATA : []}

function takafujiQueueVpPick(opts) {
    if (typeof takafujiState === "undefined" || !takafujiState || !opts || !Array.isArray(opts.keys) || !opts.keys.length) return;

    takafujiState.pendingVpPick = {
        keys        : opts.keys.slice(),
        heading     : opts.heading  || "Please select your running mate:",
        subtitle    : opts.subtitle || ""
    };
}

function takafujiHasPendingVpPick() {return Boolean(typeof takafujiState !== "undefined" && takafujiState && takafujiState.pendingVpPick && Array.isArray(takafujiState.pendingVpPick.keys) && takafujiState.pendingVpPick.keys.length)}

function takafujiApplyVpPick(vp) {
    if (!vp || typeof campaignTrail_temp === "undefined") return;

    const ct        = campaignTrail_temp;
    const playerPk  = Number(ct.candidate_id || (typeof TAKAFUJI_MODE !== "undefined" && TAKAFUJI_MODE === "satsuki" ? 1002 : 1001));

    const swapped               = Boolean(typeof takafujiState !== "undefined" && takafujiState && takafujiState.vpPhotosSwapped);
    ct.running_mate_id          = vp.pk;
    ct.running_mate_last_name   = vp.last_name;

    if (swapped)    ct.candidate_image_url      = vp.image_url;
    else            ct.running_mate_image_url   = vp.image_url;

    const candObj = (ct.candidate_json || []).find(function (c) {return Number(c.pk) === Number(vp.pk)});
    if (candObj) ct.selected_running_mate = candObj;

    if (typeof takafujiState !== "undefined" && takafujiState) {
        if (Array.isArray(takafujiState.vpAppliedMults) && takafujiState.vpAppliedMults.length) {
            for (const prev of takafujiState.vpAppliedMults) {
                const row = (ct.candidate_state_multiplier_json || []).find(function (m) {return m && m.fields && Number(m.fields.candidate) === playerPk && Number(m.fields.state) === Number(prev.state)});
                if (row) row.fields.state_multiplier = Math.max(0.01, +(Number(row.fields.state_multiplier) - Number(prev.delta)).toFixed(4));
            }
        }

        const applied = [];
        const multMap = vp.state_mults || {};

        for (const stKey in multMap) {
            if (!Object.prototype.hasOwnProperty.call(multMap, stKey)) continue;
            const stPk = Number(stKey);

            const delta = Number(multMap[stKey]) || 0;
            if (!delta) continue;

            const row = (ct.candidate_state_multiplier_json || []).find(function (m) {return m && m.fields && Number(m.fields.candidate) === playerPk && Number(m.fields.state) === stPk});

            if (row) {
                row.fields.state_multiplier = Math.max(0.01, +(Number(row.fields.state_multiplier) + delta).toFixed(4));
                applied.push({state: stPk, delta: delta});
            }
        }

        takafujiState.vpAppliedMults    = applied;
        const statEffs                  = vp.stat_effects || {};

        for (const statKey in statEffs) {
            if (!Object.prototype.hasOwnProperty.call(statEffs, statKey)) continue;

            const delta = Number(statEffs[statKey]) || 0;
            if (!delta) continue;

            let nextVal = (Number(takafujiState[statKey]) || 0) + delta;

            if (statKey === "Clubs" || statKey === "FinAid")    nextVal = Math.max(-4,  nextVal);
            if (statKey === "Conservatives")                    nextVal = Math.min(6,   nextVal);

            takafujiState[statKey] = nextVal;
        }

        const prevVp = takafujiState.vp;
        if (prevVp && prevVp !== vp.key) takafujiState.vpSwaps = (Number(takafujiState.vpSwaps) || 0) + 1;

        takafujiState.vp            = vp.key;
        takafujiState.vpPk          = vp.pk;
        takafujiState.pendingVpPick = null;
    }

    const rmPic = document.getElementById(swapped ? "candidate_pic" : "running_mate_pic");
    if (rmPic) rmPic.src = vp.image_url;

    const sign = document.getElementById("campaign_sign");
    if (sign && !sign.querySelector("img.takafuji-banner-img")) sign.innerHTML = "<p>" + (ct.candidate_last_name || "") + "</p><p>" + (vp.last_name || "") + "</p>";

    if (typeof window !== "undefined" && typeof window.takafujiInvalidatePollCache  === "function") window.takafujiInvalidatePollCache  ();
    if (typeof window !== "undefined" && typeof window.takafujiOnVpSelected         === "function") window.takafujiOnVpSelected         (vp);
}

function takafujiShowVpSwitcher(onDone) {
    if (typeof document === "undefined" || !takafujiHasPendingVpPick()) {
        if (typeof onDone === "function") onDone();
        return;
    }

    const pending = takafujiState.pendingVpPick;
    const catalog = takafujiGetVpCatalog();
    const choices = pending.keys.map(function (k) {return catalog.find(function (v) {return v.key === k})}).filter(Boolean);

    if (!choices.length) {
        takafujiState.pendingVpPick = null;

        if (typeof onDone === "function") onDone();
        return;
    }

    const gw = document.getElementById("game_window");

    if (!gw) {
        takafujiApplyVpPick(choices[0]);

        if (typeof onDone === "function") onDone();
        return;
    }

    const existing = document.getElementById("takafuji_vp_switcher");
    if (existing) existing.remove();

    gw.innerHTML        = '<div class="game_header">' + (window.corrr || "") + '</div>';
    const vpScreen      = document.createElement("div");
    vpScreen.className  = "inner_window_w_desc";
    vpScreen.id         = "takafuji_vp_switcher";

    const optionsHtml = choices.map(function (vp) {
        const fullName = vp.first_name ? (vp.first_name + " " + vp.last_name) : vp.last_name;
        return '<option value="' + vp.pk + '">' + fullName + '</option>';
    }).join("");

    vpScreen.innerHTML =
        '<h3>' + pending.heading + '</h3>' +
        '<div class="takafuji-inline-controls">' +
            '<select id="takafuji_vp_select">' + optionsHtml + '</select>' +
            '<button type="button" class="person_button" id="takafuji_vp_confirm">Next</button>' +
        '</div>' +
        '<div class="person_description_window" id="takafuji_vp_desc"></div>';

    gw.appendChild(vpScreen);

    const selectEl  = vpScreen.querySelector("#takafuji_vp_select");
    const descEl    = vpScreen.querySelector("#takafuji_vp_desc");
    const confirmEl = vpScreen.querySelector("#takafuji_vp_confirm");

    function renderVp(vp) {
        const fullName      = vp.first_name ? (vp.first_name + " " + vp.last_name)                                                                              : vp.last_name;
        const imgHtml       = vp.image_url  ? '<div class="person_image" id="takafuji_vp_image"><img src="' + vp.image_url + '" alt="' + fullName + '"></div>'  : '';
        descEl.innerHTML    = imgHtml + '<div class="person_summary" id="takafuji_vp_summary">' + '<p>' + (vp.description || "") + '</p>' + '</div>';
    }

    renderVp(choices[0]);

    selectEl.addEventListener("change", function () {
        const chosen = choices.find(function (v) {return Number(v.pk) === Number(selectEl.value)});
        if (chosen) renderVp(chosen);
    });

    function onKeyDown(ev) {
        if (ev.key !== "ArrowRight" && ev.key !== "ArrowUp" && ev.key !== "ArrowDown") return;

        const tgt = ev.target;
        if (tgt && (tgt.tagName === "INPUT" || tgt.tagName === "TEXTAREA" || (tgt.closest && tgt.closest("#takafuji_music_player")))) return;

        if (!document.getElementById("takafuji_vp_switcher")) {
            window.removeEventListener("keydown", onKeyDown, true);
            return;
        }

        if (ev.key === "ArrowUp" || ev.key === "ArrowDown") {
            if (choices.length <= 1) return;

            ev.preventDefault           ();
            ev.stopImmediatePropagation ();

            const delta             = ev.key === "ArrowUp" ? -1 : 1;
            const nextIdx           = (selectEl.selectedIndex + delta + choices.length) % choices.length;
            selectEl.selectedIndex  = nextIdx;

            renderVp(choices[nextIdx]);
            return;
        }

        ev.preventDefault           ();
        ev.stopImmediatePropagation ();
        confirmEl.click             ();
    }

    window.addEventListener("keydown", onKeyDown, true);

    confirmEl.addEventListener("click", function () {
        window.removeEventListener("keydown", onKeyDown, true);

        const chosen = choices.find(function (v) {return Number(v.pk) === Number(selectEl.value)}) || choices[0];
        takafujiApplyVpPick(chosen);
        vpScreen.remove();

        if (typeof onDone === "function") onDone();
    });
}

if (typeof window !== "undefined") {
    window.takafujiQueueVpPick      = takafujiQueueVpPick;
    window.takafujiHasPendingVpPick = takafujiHasPendingVpPick;
    window.takafujiApplyVpPick      = takafujiApplyVpPick;
    window.takafujiShowVpSwitcher   = takafujiShowVpSwitcher;
}