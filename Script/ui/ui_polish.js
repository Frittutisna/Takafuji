function hideStateSummaryEvPv(root) {
    if (!root || !root.querySelectorAll)                                                                return;
    if (isElectionCoverageActive())                                                                     closeTweetWindow();
    if (typeof window !== "undefined" && typeof window.takafujiSyncCheatAvailability === "function")    window.takafujiSyncCheatAvailability();

    root.querySelectorAll("button").forEach(function (btn) {
        const t = (btn.textContent || "").trim();

        if (/^CONTINUE$/i.test(t) && t !== "Next") {
            btn.textContent         = "Next";
            btn.style.textTransform = "none";
            btn.style.fontWeight    = "normal";
        } else if (t === "Next") {
            if (btn.style.fontWeight !== "normal") btn.style.fontWeight = "normal";
        } else if (btn.id === "view_electoral_map" || /^Latest Polls\/Electoral Map$|^View Electoral Map$/i.test(t)) {
            if (t !== "Map") {
                btn.textContent         = "Map";
                btn.style.textTransform = "none";
            }

            const visitsEnabled = !(typeof campaignTrail_temp !== "undefined" && campaignTrail_temp.election_json && campaignTrail_temp.election_json[0] && campaignTrail_temp.election_json[0].fields && campaignTrail_temp.election_json[0].fields.has_visits === 0);
            const wantDisplay   = visitsEnabled ? "" : "none";

            if (btn.style.display !== wantDisplay) btn.style.display = wantDisplay;
            let tweetBtn = document.getElementById("takafuji_tweet_btn");

            if (!tweetBtn && btn.parentNode) {
                tweetBtn                = document.createElement("button");
                tweetBtn.type           = "button";
                tweetBtn.id             = "takafuji_tweet_btn";
                tweetBtn.textContent    = "Feed";

                tweetBtn.setAttribute("aria-pressed", "false");

                tweetBtn.addEventListener("click", function (ev) {
                    ev.preventDefault();
                    toggleTweetWindow();
                });

                btn.insertAdjacentElement("afterend", tweetBtn);
            }

            if (tweetBtn) {
                const hideTweet = isElectionCoverageActive();

                tweetBtn.classList.toggle("tk-tw-btn-hidden", hideTweet);
                if (tweetBtn.style.display !== (hideTweet ? "none" : "")) tweetBtn.style.display = hideTweet ? "none" : "";

                if (hideTweet) {
                    const tw = document.getElementById("takafuji_tweet_window");
                    if (tw) tw.classList.remove("is-open");
                }

                syncTweetButtonPressed();
            }
        } else if (/margin\s+colou?ring\s+gradient/i.test(t)) {
            if (btn.style.display !== "none") btn.style.display = "none";
        } else if (/^Back to the game$/i.test(t)) {
            btn.textContent         = "Back";
            btn.style.textTransform = "none";
        } else if (/^Disable\s+advisor\s+feedback$/i.test(t)) {
            btn.textContent         = "Feedback";
            btn.style.textTransform = "none";
            btn.setAttribute("aria-pressed", "true");
        } else if (/^Enable\s+advisor\s+feedback$/i.test(t)) {
            btn.textContent         = "Feedback";
            btn.style.textTransform = "none";
            btn.setAttribute("aria-pressed", "false");
        } else if (/^YES$/i.test(t) && t !== "Yes") {
            btn.textContent         = "Yes";
            btn.style.textTransform = "none";
        } else if (/^NO$/i.test(t) && t !== "No") {
            btn.textContent         = "No";
            btn.style.textTransform = "none";
        } else if (/^Go to Final Results$/i.test(t)) {
            btn.textContent         = "Skip";
            btn.style.textTransform = "none";
        } else if (/^Final Election Results$/i.test(t)) {
            btn.textContent         = "Results";
            btn.style.textTransform = "none";
        } else if (/^Election Map$/i.test(t)) {
            btn.textContent         = "Map";
            btn.style.textTransform = "none";
        } else if (/^Results by State$/i.test(t)) {
            btn.textContent         = "Breakdown";
            btn.style.textTransform = "none";
        } else if (/^(Overall Results Details|Details|Further Reading|Reference)$/i.test(t)) {
            btn.style.display = "none";
        } else if (/^Play Again!?$/i.test(t) || (btn.id === "play_again_button" && t !== "Replay")) {
            btn.textContent         = "Replay";
            btn.style.textTransform = "none";
        }
    });

    root.querySelectorAll(".overlay_buttons, #visit_buttons").forEach(function (ob) {
        Array.from(ob.childNodes).forEach(function (n) {
            if (n.nodeType === 3 && /^[\s\u00a0]*$/.test(n.nodeValue || "")) ob.removeChild(n);
        });
    });

    const nextBtn = document.getElementById("answer_select_button");

    if (nextBtn && nextBtn.parentElement) {
        const parent = nextBtn.parentElement;
        Array.from(parent.childNodes).forEach(function (n) {if (n.nodeType === 3 && /^[\s\u00a0]*$/.test(n.nodeValue || "")) parent.removeChild(n)});
    }

    root.querySelectorAll("h1, h2, h3, h4").forEach(function (hd) {
        const t = (hd.textContent || "").trim();
        if (/^(ESTIMATED SUPPORT|STATE SUMMARY|PROFILE)$/i.test(t)) {if (hd.style.display !== "none") hd.style.display = "none"}
    });

    const supportBoxes = root.querySelectorAll("#overall_result_container, #state_result_container, #overall_result, #state_result, #state_result_data_summary, #overall_details_container");

    supportBoxes.forEach(function (box) {
        if (typeof document !== "undefined" && document.createTreeWalker) {
            const tw = document.createTreeWalker(box, NodeFilter.SHOW_TEXT, null, false);
            let tn;

            while ((tn = tw.nextNode())) {
                if (tn.parentElement && tn.parentElement.closest(".tooltiptext, .mytooltip")) continue;

                if (tn.nodeValue && /\s+-\s+\d+(?:\.\d+)?%/.test(tn.nodeValue)) {
                    const updated = tn.nodeValue.replace(/\s+-\s+(\d+(?:\.\d+)?%)/g, ": $1");
                    if (tn.nodeValue !== updated) tn.nodeValue = updated;
                }
            }
        }
    });

    syncHoverStateInfo          ();
    syncEnginePopularVote       ();
    syncInlineQuestionNumber    (root);

    const boxes         = root.querySelectorAll("#state_info, #state_result_data_summary");
    const hideMapHintRe = /Click(?:\s*\/\s*hover)?\s+on\s+a\s+state|Hover\s+(?:over|on)\s+a\s+state|Use\s+this\s+map\s+to\s+click|Precise\s+results\s+will\s+be/i;

    boxes.forEach(function (box) {
        box.querySelectorAll("p, li").forEach(function (el) {
            const txt = (el.textContent || "").trim();

            if (/^(Electoral Votes|Popular Votes|Delegates)\s*:/i.test(txt) || hideMapHintRe.test(txt)) {
                if (el.style.display !== "none") el.style.display = "none";
                el.classList.remove("takafuji-keep");
            } else {
                if (typeof document !== "undefined" && document.createTreeWalker) {
                    el.querySelectorAll(".tooltip").forEach(function (tt) {
                        Array.from(tt.childNodes).forEach(function (cn) {
                            if (cn.nodeType === 3 && cn.nodeValue !== cn.nodeValue.trim()) cn.nodeValue = cn.nodeValue.trim();
                        });
                    });

                    const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null, false);
                    let tn;

                    while ((tn = tw.nextNode())) {
                        if (tn.parentElement && tn.parentElement.closest(".tooltiptext, .mytooltip, .tooltip")) continue;

                        if (tn.nodeValue && /^\s*(?:--|—|–|:)\s*/.test(tn.nodeValue)) {
                            const updated = tn.nodeValue.replace(/^\s*(?:--|—|–|:)\s*/, ": ");
                            if (tn.nodeValue !== updated) tn.nodeValue = updated;
                        } else if (tn.nodeValue && /\s*(?:--|—|–)\s*/.test(tn.nodeValue)) {
                            const updated = tn.nodeValue.replace(/\s*(?:--|—|–)\s*/, ": ");
                            if (tn.nodeValue !== updated) tn.nodeValue = updated;
                        }
                    }
                }

                if (el.tagName === "P" && !el.classList.contains("takafuji-keep")) el.classList.add("takafuji-keep");
            }
        });
    });

    root.querySelectorAll("p, span, div, li").forEach(function (el) {
        if (el.children.length > 0 && el.tagName === "DIV") return;

        const txt = (el.textContent || "").trim();
        if (hideMapHintRe.test(txt)) {if (el.style.display !== "none") el.style.display = "none"}
    });

    syncCampaignBanner();
}

function styleResultsTable(tbl, omitPercent) {
    if (!tbl) return;
    tbl.classList.add("takafuji-styled-table");

    const headerRow = tbl.querySelector("tr");
    if (!headerRow) return;

    const headers   = Array.from(headerRow.children);
    const hideCols  = [];
    let pvColIdx    = -1;

    headers.forEach(function (th, idx) {
        const txt = (th.textContent || "").trim();

        if      (/electoral\s*vote|^ev$|^delegates?$/i.test(txt))   hideCols.push(idx);
        else if (omitPercent && /%|percent/i.test(txt))             hideCols.push(idx);

        else if (/^Popular\s+Votes?$/i.test(txt)) {
            if (txt !== "Popular Vote") th.textContent = "Popular Vote";
            pvColIdx = idx;
        }
    });

    const allRows = Array.from(tbl.querySelectorAll("tr"));

    if (pvColIdx !== -1 && allRows.length > 2) {
        const dataRows  = allRows.slice(1);
        const rowParent = dataRows[0].parentNode;

        const decorated = dataRows.map(function (tr, idx) {
            const cell  = tr.children[pvColIdx];
            const raw   = cell ? (cell.textContent || "").replace(/[^0-9.\-]/g, "") : "";
            const num   = parseFloat(raw);

            return {tr: tr, idx: idx, val: Number.isFinite(num) ? num : -Infinity};
        });

        const sorted = decorated.slice().sort(function (a, b) {
            if (b.val !== a.val) return b.val - a.val;
            return a.idx - b.idx;
        });

        let needsReorder = false;

        for (let i = 0; i < sorted.length; i++) {
            if (sorted[i].tr !== dataRows[i]) {
                needsReorder = true;
                break;
            }
        }

        if (needsReorder && rowParent) sorted.forEach(function (item) {rowParent.appendChild(item.tr)});
    }

    tbl.querySelectorAll("tr").forEach(function (tr, rowIdx) {
        hideCols.forEach(function (idx) {if (tr.children[idx] && tr.children[idx].style.display !== "none") tr.children[idx].style.display = "none"});

        if (rowIdx > 0 && tr.children[0]) {
            const firstCell = tr.children[0];

            firstCell.querySelectorAll("span").forEach(function (sp) {
                const bg = sp.style && sp.style.backgroundColor;

                if (bg) {
                    sp.classList.add("takafuji-table-swatch");
                    sp.textContent = "";

                    if (sp.nextSibling && sp.nextSibling.nodeType === 3) {
                        const trimmed = sp.nextSibling.nodeValue.replace(/^[\s\u00a0]+/, "");
                        if (sp.nextSibling.nodeValue !== trimmed) sp.nextSibling.nodeValue = trimmed;
                    }
                }
            });

            if (!firstCell.querySelector(".takafuji-table-swatch") && typeof campaignTrail_temp !== "undefined" && Array.isArray(campaignTrail_temp.candidate_json)) {
                const cellName = (firstCell.textContent || "").trim().toLowerCase();

                const candMatch = campaignTrail_temp.candidate_json.find(function (c) {
                    if (!c || !c.fields || c.fields.running_mate) return false;

                    const full = ((c.fields.first_name || "") + " " + (c.fields.last_name || "")).trim().toLowerCase();
                    const last = (c.fields.last_name || "").trim().toLowerCase();

                    return cellName === full || cellName === last;
                });

                if (candMatch && candMatch.fields.color_hex) {
                    const sw                    = document.createElement("span");
                    sw.className                = "takafuji-table-swatch";
                    sw.style.backgroundColor    = candMatch.fields.color_hex;

                    firstCell.insertBefore(sw, firstCell.firstChild);
                }
            }
        }
    });
}

function patchEndGameScreens(root) {
    if (!root || !root.querySelectorAll) return;
    const endNavLabels = new Set(["Results", "Map", "Breakdown", "Details", "Reference", "Play Again", "Replay"]);

    root.querySelectorAll("button").forEach(function (btn) {
        if (!endNavLabels.has((btn.textContent || "").trim())) return;

        const parent = btn.parentElement;
        if (!parent) return;

        if (!parent.classList.contains("takafuji-end-nav")) {
            const navBtns = Array.from(parent.querySelectorAll(":scope > button")).filter(b => endNavLabels.has((b.textContent || "").trim()));

            if (navBtns.length >= 4) {
                parent.classList.add("takafuji-end-nav");
                Array.from(parent.childNodes).forEach(function (n) {if (n.nodeType === 3 && /^[\s\u00a0]*$/.test(n.nodeValue || "")) parent.removeChild(n)});
            }
        }

        if (parent.classList.contains("takafuji-end-nav")) {
            const resBtn = parent.querySelector("#overall_results_button");
            const mapBtn = parent.querySelector("#final_election_map_button");
            const brkBtn = parent.querySelector("#state_results_button");

            if (resBtn && mapBtn && brkBtn) {
                resBtn.style.display = "none";
                mapBtn.style.display = "none";
                brkBtn.style.display = "none";

                const tlActive      = typeof window !== "undefined" && typeof window.takafujiIsTimelineActive   === "function" && window.takafujiIsTimelineActive   ();
                const trActive      = typeof window !== "undefined" && typeof window.takafujiIsTransferActive   === "function" && window.takafujiIsTransferActive   ();
                const wikiActive    = typeof window !== "undefined" && typeof window.takafujiIsWikiActive       === "function" && window.takafujiIsWikiActive       ();
                const relActive     = typeof window !== "undefined" && typeof window.takafujiIsRelationActive   === "function" && window.takafujiIsRelationActive   ();
                const hasWiki       = typeof window !== "undefined" && typeof window.takafujiHasWikiView        === "function" && window.takafujiHasWikiView        ();
                const hasRelation   = typeof window !== "undefined" && typeof window.takafujiHasRelationView    === "function" && window.takafujiHasRelationView    ();
                const activeVal     = tlActive ? "timeline" : (trActive ? "transfer" : (wikiActive ? "wiki" : (relActive ? "relation" : (resBtn.disabled ? "results" : (mapBtn.disabled ? "map" : (brkBtn.disabled ? "breakdown" : "results"))))));
                let sel             = parent.querySelector("#takafuji_end_view_select");

                if (!sel) {
                    sel             = document.createElement("select");
                    sel.id          = "takafuji_end_view_select";
                    sel.className   = "takafuji-end-view-select";

                    [
                        {val: "breakdown",  label: "Breakdown"},
                        {val: "map",        label: "Map"},
                        {val: "relation",   label: "Relation"},
                        {val: "results",    label: "Results"},
                        {val: "timeline",   label: "Timeline"},
                        {val: "transfer",   label: "Transfer"},
                        {val: "wiki",       label: "Wiki"}
                    ].forEach(function (opt) {
                        const o         = document.createElement("option");
                        o.value         = opt.val;
                        o.textContent   = opt.label;

                        sel.appendChild(o);
                    });

                    sel.addEventListener("change", function () {
                        const v = sel.value;

                        if (v === "timeline") {
                            if (typeof window !== "undefined" && typeof window.takafujiHideTransferView     === "function") window.takafujiHideTransferView     ();
                            if (typeof window !== "undefined" && typeof window.takafujiHideEndingCustomView === "function") window.takafujiHideEndingCustomView ();
                            if (typeof window !== "undefined" && typeof window.takafujiShowTimelineView     === "function") window.takafujiShowTimelineView     (parent);

                            return;
                        }

                        if (v === "transfer") {
                            if (typeof window !== "undefined" && typeof window.takafujiHideTimelineView     === "function") window.takafujiHideTimelineView     ();
                            if (typeof window !== "undefined" && typeof window.takafujiHideEndingCustomView === "function") window.takafujiHideEndingCustomView ();
                            if (typeof window !== "undefined" && typeof window.takafujiShowTransferView     === "function") window.takafujiShowTransferView     (parent);

                            return;
                        }

                        if (v === "wiki") {
                            if (typeof window !== "undefined" && typeof window.takafujiShowWikiView === "function") window.takafujiShowWikiView(parent);
                            return;
                        }

                        if (v === "relation") {
                            if (typeof window !== "undefined" && typeof window.takafujiShowRelationView === "function") window.takafujiShowRelationView(parent);
                            return;
                        }

                        if (typeof window !== "undefined" && typeof window.takafujiHideTimelineView     === "function") window.takafujiHideTimelineView     ();
                        if (typeof window !== "undefined" && typeof window.takafujiHideTransferView     === "function") window.takafujiHideTransferView     ();
                        if (typeof window !== "undefined" && typeof window.takafujiHideEndingCustomView === "function") window.takafujiHideEndingCustomView ();

                        if      (v === "results"    && !resBtn.disabled) resBtn.click();
                        else if (v === "map"        && !mapBtn.disabled) mapBtn.click();
                        else if (v === "breakdown"  && !brkBtn.disabled) brkBtn.click();
                    });

                    const playBtn = parent.querySelector("#play_again_button");

                    if (playBtn)    parent.insertBefore(sel, playBtn);
                    else            parent.insertBefore(sel, parent.firstChild);
                }

                const optWiki   = sel.querySelector('option[value="wiki"]');
                const optRel    = sel.querySelector('option[value="relation"]');

                if (optWiki)                    optWiki .hidden = !hasWiki;
                if (optRel)                     optRel  .hidden = !hasRelation;
                if (sel.value !== activeVal)    sel     .value  = activeVal;
            }
        }
    });

    if (!root.querySelector("#takafuji_end_view_select")) {
        if (typeof window !== "undefined" && typeof window.takafujiIsTimelineActive === "function" && window.takafujiIsTimelineActive()) {
            if (typeof window.takafujiHideTimelineView === "function") window.takafujiHideTimelineView();
        }

        if (typeof window !== "undefined" && typeof window.takafujiIsTransferActive === "function" && window.takafujiIsTransferActive()) {
            if (typeof window.takafujiHideTransferView === "function") window.takafujiHideTransferView();
        }

        if (typeof window !== "undefined" && ((typeof window.takafujiIsWikiActive === "function" && window.takafujiIsWikiActive()) || (typeof window.takafujiIsRelationActive === "function" && window.takafujiIsRelationActive()))) {
            if (typeof window.takafujiHideEndingCustomView === "function") window.takafujiHideEndingCustomView();
        }
    }

    root.querySelectorAll("h1, h2, h3, h4, p, div, span, u, strong").forEach(function (el) {
        if (el.children.length > 0 && (el.tagName === "DIV" || el.tagName === "P") && !/^Difficulty\s+Multiplier/i.test((el.textContent || "").trim())) return;
        const txt = (el.textContent || "").trim();

        if (
            /^Difficulty\s+Multiplier\s*:/i.test(txt)                   ||
            /^Election\s+Results\s+and\s+Data\s+by\s+State$/i.test(txt) ||
            /^Overall\s+Election\s+Details$/i.test(txt)                 ||
            /^Results\s*[-–—]\s*(This\s+Game|Historical)$/i.test(txt)
        ) if (el.style.display !== "none") el.style.display = "none";
    });

    const allTables = Array.from(root.querySelectorAll("table")).filter(t => t.style.display !== "none" && !t.closest("#takafuji_transfer_panel") && !t.closest(".takafuji-wiki-article"));
    allTables.forEach(function (tbl) {styleResultsTable(tbl, true)});

    const sortTab = root.querySelector("#sort_tab");

    if (sortTab && !sortTab.dataset.takafujiSortPatched) {
        sortTab.dataset.takafujiSortPatched = "1";

        const curVal    = sortTab.value;
        const allowed   = new Set(["moheiji", "satsuki", "yuuki"]);
        const kept      = [];

        Array.from(sortTab.options).forEach(function (opt) {
            const txt = (opt.textContent || "").trim();

            if (/^Most\s+Electoral\s+Votes$/i.test(txt)) {
                opt.textContent = "Most Popular Votes";
                kept.push(opt);
            } else if (/^Closest\s+States$/i.test(txt)) {
                opt.textContent = "Closest Precincts";
                kept.push(opt);
            } else if (/^Closest\s+.+\s+Wins$/i.test(txt)) {
                opt.remove();
            } else {
                const hm = txt.match(/^Highest\s+(.+?)\s*(?:%|Share)$/i);

                if (hm) {
                    const name = hm[1].trim();

                    if (allowed.has(name.toLowerCase())) {
                        opt.textContent = "Highest " + name + " Share";
                        kept.push(opt);
                    } else opt.remove();
                } else kept.push(opt);
            }
        });

        kept.sort       (function (a, b)    {return (a.textContent || "").trim().localeCompare((b.textContent || "").trim(), undefined, {sensitivity: "base"})});
        kept.forEach    (function (opt)     {sortTab.appendChild(opt)});

        if (kept.some(function (opt) {return opt.value === curVal})) sortTab.value = curVal;
    }

    const stateSelects = Array.from(root.querySelectorAll("select")).filter(function (s) {
        return s.id !== "election_id" && s.id !== "candidate_id" && s.id !== "running_mate_id" && s.id !== "takafuji_vp_select" && s.id !== "game_type_id" && s.id !== "difficulty_level_id" && s.id !== "takafuji_end_view_select" && s.id !== "takafuji_tr_precinct_select" && s.offsetParent !== null;
    });

    if (stateSelects.length === 2 && !stateSelects[0].closest(".takafuji-state-controls")) {
        const s1 = stateSelects[0];
        const s2 = stateSelects[1];
        const p1 = s1.parentElement;
        const p2 = s2.parentElement;

        const row       = document.createElement("div");
        row.className   = "takafuji-state-controls";
        const anchor    = (p1 && p1.parentElement) ? p1 : s1;

        anchor.parentNode.insertBefore(row, anchor);

        row.appendChild(s1);
        row.appendChild(s2);

        [p1, p2].forEach(function (p) {
            if (!p || p === row) return;

            const txt = (p.textContent || "").trim();
            if (!p.querySelector("select, button, table, input") && (!txt || /^(View\s+States\s+by|Select\s+a\s+state)\s*:?$/i.test(txt))) p.style.display = "none";
        });
    }

    if (stateSelects.length === 2 && typeof document !== "undefined" && document.createTreeWalker) {
        const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false);
        let tn;

        while ((tn = tw.nextNode())) {if (tn.nodeValue && /^(View\s+States\s+by|Select\s+a\s+state)\s*:?$/i.test(tn.nodeValue.trim())) tn.nodeValue = ""}
    }
}

function polishTakafujiUI(root) {
    if (!root || !root.querySelectorAll) return;

    if (typeof document !== "undefined" && document.createTreeWalker) {
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false);
        let node;

        while ((node = walker.nextNode())) {
            if (node.nodeValue && /Question\s+\d+\s+of\s+\d+/i.test(node.nodeValue)) {
                const nextVal = node.nodeValue.replace(/Question\s+(\d+)\s+of\s+\d+/gi, "Question $1");
                if (node.nodeValue !== nextVal) node.nodeValue = nextVal;
            }
        }
    }

    root.querySelectorAll("h1, h2, h3, h4, p, li, div").forEach(function (el) {
        if (el.children.length > 0 && el.tagName === "DIV") return;
        const txt = (el.textContent || "").trim();

        if (/^(Projected\s+|Est\.?\s+|Total\s+)?Electoral\s+Votes?\b/i.test(txt) || /^\d+\s+to\s+win\b/i.test(txt) || /Electoral\s+Votes?\s*:/i.test(txt)) {
            if (el.style.display !== "none") el.style.display = "none";

            if (/^H[1-4]$/.test(el.tagName)) {
                const sib = el.nextElementSibling;

                if (sib && (sib.tagName === "UL" || sib.tagName === "P" || sib.tagName === "DIV") && !/Popular\s+Vote/i.test(sib.textContent || "")) {
                    if (sib.style.display !== "none") sib.style.display = "none";
                }
            }
        }
    });

    root.querySelectorAll("table").forEach(function (tbl) {
        const headerRow = tbl.querySelector("tr");
        if (!headerRow) return;

        const headers   = Array.from(headerRow.children);
        const evCols    = [];

        headers.forEach(function (th, idx) {if (/electoral\s*vote|^ev$/i.test((th.textContent || "").trim())) evCols.push(idx)});
        if (!evCols.length) return;

        tbl.querySelectorAll("tr").forEach(function (tr) {
            evCols.forEach(function (idx) {
                if (tr.children[idx] && tr.children[idx].style.display !== "none") tr.children[idx].style.display = "none";
            });
        });
    });

    root.querySelectorAll(".person_image, #final_results_description img").forEach(function (img) {
        const src = img.getAttribute("src") || "";

        if (!src || src === "undefined" || src === "null" || (img.complete && img.naturalWidth === 0)) {
            const fallback = (typeof campaignTrail_temp !== "undefined" && (campaignTrail_temp.image || campaignTrail_temp.candidate_image_url)) || "https://raw.githubusercontent.com/Frittutisna/Takafuji/main/Image/Election.png";
            if (img.src !== fallback) img.src = fallback;
        }
    });

    syncCampaignBanner();
}

function rewriteVisitConfirmText(root) {
    if (!root || !root.querySelectorAll) return;
    const nodes = root.querySelectorAll(".overlay_window_content p, .overlay_window_content h3, .overlay_window p, #visit_content p, #visit_window p");

    nodes.forEach(function (el) {
        const txt = el.textContent || "";

        if (/You have chosen to visit (?!the ).+?\s*(?:--|—|–)\s*is this correct\?/i.test(txt)) {
            const updated = txt.replace(/You have chosen to visit (?!the )(.+?)\s*(?:--|—|–)\s*is this correct\?/i, "You have chosen to visit the $1; is this correct?");
            if (el.textContent !== updated) el.textContent = updated;
        }
    });
}