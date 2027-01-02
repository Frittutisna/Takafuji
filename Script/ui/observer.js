if (typeof MutationObserver !== "undefined" && typeof document !== "undefined") {
    if (typeof window !== "undefined" && window._takafujiObserver) try {window._takafujiObserver.disconnect()} catch (e) {}

    let ticking     = false;
    const target    = document.getElementById("game_window") || document.body;

    function runDomPatches() {
        const gw = document.getElementById("game_window") || document.body;
        if (!gw) return;

        obs.disconnect();

        try {
            skipEmptyAdvisorFeedback    (gw);
            hideStateSummaryEvPv        (gw);
            hideNoAdviceButtons         (gw);
            polishTakafujiUI            (gw);
            patchEndGameScreens         (gw);
            syncElectionNightBroadcast  ();
            syncMusicPlayerMode         ();
            rewriteVisitConfirmText     (gw);

            if (typeof window !== "undefined" && typeof window.takafujiSyncHiddenAnswerHints === "function") window.takafujiSyncHiddenAnswerHints();

            const frd = document.getElementById("final_results_description");
            if (frd && typeof window !== "undefined" && typeof window.takafujiRenderEndingIfNeeded === "function") {window.takafujiRenderEndingIfNeeded(frd)}

            decorateTooltips(gw);
        } finally {if (target && target.nodeType === 1) obs.observe(target, {childList: true, subtree: true})}
    }

    const obs = new MutationObserver(function () {
        const gw = document.getElementById("game_window") || document.body;

        if (gw) {
            obs.disconnect();

            try {
                skipEmptyAdvisorFeedback    (gw);
                hideStateSummaryEvPv        (gw);
                patchEndGameScreens         (gw);
                syncElectionNightBroadcast  ();
                syncMusicPlayerMode         ();

                if (typeof window !== "undefined" && typeof window.takafujiSyncHiddenAnswerHints === "function") window.takafujiSyncHiddenAnswerHints();
            } finally {if (target && target.nodeType === 1) obs.observe(target, {childList: true, subtree: true})}
        }

        if (typeof window !== "undefined" && typeof window.takafujiSyncCYOA === "function") {window.takafujiSyncCYOA()}

        if (ticking) return;
        ticking = true;

        setTimeout(function () {
            ticking = false;
            runDomPatches();
        }, 30);
    });

    if (target && target.nodeType === 1) {
        obs.observe(target, {childList: true, subtree: true});
        if (typeof window !== "undefined") window._takafujiObserver = obs;
    }
}