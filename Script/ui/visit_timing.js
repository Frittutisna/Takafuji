(function initTakafujiVisitTiming() {
    if (typeof window === "undefined") return;

    window.nextQuestion = function () {
        const ct = typeof campaignTrail_temp !== "undefined" ? campaignTrail_temp : null;
        if (!ct || typeof $ === "undefined") return false;

        if (Number(ct.game_type_id) === 3 && typeof window.A === "function" && typeof window.shining_cal === "function") window.shining_cal(window.A(2));

        const t         = typeof window.A === "function" ? window.A(2) : null;
        const prevQid   = (typeof takafujiState !== "undefined" && takafujiState) ? takafujiState.currentQid : null;

        if (ct.cyoa && typeof cyoAdventure === "function") {
            if (ct.collect_results && typeof window.A === "function" && typeof window.getLatestRes === "function") {
                const a = window.A(2);
                ct.current_results = [window.getLatestRes(a)[0], a];
            }

            cyoAdventure(ct.questions_json[ct.question_number]);
        }

        let primaryTriggered = false;

        if (ct.primary && Array.isArray(ct.primary_code) && typeof window.primaryFunction === "function") {
            window.primary_breaks   = ct.primary_code.map(function (f) {return f.breakQ});
            primaryTriggered        = window.primaryFunction(window.primary_breaks.includes(ct.question_number), window.primary_breaks);

            if (primaryTriggered) {
                ct.corQuestion = true;
                return false;
            }
        }

        const qCount = Number((ct.global_parameter_json && ct.global_parameter_json[0] && ct.global_parameter_json[0].fields && ct.global_parameter_json[0].fields.question_count) || 0);

        if (ct.corQuestion) ct.corQuestion = false;
        else                ct.question_number++;

        if (Array.isArray(ct.player_answers) && ct.player_answers.length < ct.question_number) while (ct.player_answers.length !== ct.question_number) ct.player_answers.push(null);

        if (ct.question_number === qCount) {
            if (typeof takafujiState !== "undefined" && takafujiState && takafujiState.simulatedFinalState && takafujiState.simulatedFinalState.length) ct.final_state_results = takafujiState.simulatedFinalState;
            else if (typeof window.A === "function") ct.final_state_results = window.A(1);
            if (typeof window.electionNight === "function") window.electionNight();

            if (ct.primary) {
                if (typeof window.handleFinalResults    === "function") window.handleFinalResults(500);
                if (typeof window.m                     === "function") window.m();
            }
        } else {
            const electionObj   = ((ct.election_json || []).find(function (x) {return String(x.pk) === String(ct.election_id)}) || {}).fields || {};
            const nextQid       = (typeof takafujiState !== "undefined" && takafujiState) ? takafujiState.currentQid : null;
            const shouldVisit   = Boolean(electionObj.has_visits) && (typeof window.takafujiShouldVisitBefore === "function" ? window.takafujiShouldVisitBefore(nextQid, prevQid) : (ct.question_number % 2 === 0));

            function proceedAfterVp(pollData) {
                if (shouldVisit && typeof window.rFunc === "function") {
                    $("#game_window").html(
                        '<div class="game_header">' + (window.corrr || "") + '</div>' +
                        '<div id="main_content_area">' +
                            '<div id="map_container"></div>' +
                            '<div id="menu_container">' +
                                '<div id="overall_result_container">' +
                                    '<div id="overall_result">' +
                                        '<h3>ESTIMATED SUPPORT</h3>' +
                                        '<p>Click on a precinct to view more info.</p>' +
                                    '</div>' +
                                '</div>' +
                                '<div id="state_result_container">' +
                                    '<div id="state_info">' +
                                        '<h3>PRECINCT SUMMARY</h3>' +
                                        '<p>Click/hover on a precinct to view more info.</p>' +
                                        '<p>Precise results will be available on election night.</p>' +
                                    '</div>' +
                                '</div>' +
                            '</div>' +
                        '</div>' +
                        '<p class="visit_text">' +
                            '<font size="2">Use this map to click on the next precinct you wish to visit. Choose wisely and focus your efforts where they will have the most impact.</font>' +
                        '</p>'
                    );

                    const visitMap = window.rFunc(pollData, 1);
                    if (visitMap && typeof visitMap === "object") visitMap._takafujiVisitMode = true;
                    $("#map_container").usmap(visitMap);
                } else {
                    if (ct.question_number < qCount - 1 && typeof window.mapCache === "function")   setTimeout(function () {window.mapCache(false)}, 0);
                    if (typeof window.questionHTML === "function")                                  window.questionHTML(pollData);
                }
            }

            if (typeof window.takafujiHasPendingVpPick === "function" && window.takafujiHasPendingVpPick() && typeof window.takafujiShowVpSwitcher === "function") {
                window.takafujiShowVpSwitcher(function () {
                    const tAfter = typeof window.A === "function" ? window.A(2) : t;
                    proceedAfterVp(tAfter);
                });
            } else proceedAfterVp(t);
        }

        const imp = $("#importfile")[0];
        if (imp && imp.value !== "" && typeof window.importgame === "function") window.importgame(ct.dagakotowaru);

        return true;
    };
})();