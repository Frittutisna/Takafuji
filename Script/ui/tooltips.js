function getTooltipPortal() {
    if (typeof document === "undefined" || !document.body) return null;
    let box = document.getElementById("takafuji_floating_tooltip");

    if (!box) {
        box     = document.createElement("div");
        box.id  = "takafuji_floating_tooltip";

        document.body.appendChild(box);
    }

    return box;
}

if (typeof document !== "undefined" && !document._takafujiTooltipBound) {
    document._takafujiTooltipBound  = true;
    let activeTooltipTarget         = null;

    function hideTooltip() {
        activeTooltipTarget = null;

        const box = document.getElementById("takafuji_floating_tooltip");
        if (box) box.style.display = "none";
    }

    function syncTooltipImageHeight(box) {
        const img   = box.querySelector(".tk-tooltip-img");
        const txtEl = box.querySelector(".tk-tooltip-text");

        if (!img || !txtEl || img.style.display === "none") return;

        if (window.innerWidth <= 768) {
            img.style.height    = "";
            img.style.width     = "";

            return;
        }

        const h = txtEl.getBoundingClientRect().height;

        if (h > 0) {
            img.style.height    = h.toFixed(2) + "px";
            img.style.width     = "auto";
        }
    }

    function positionTooltip(target, box) {
        syncTooltipImageHeight(box);

        const rect      = target.getBoundingClientRect();
        const isMobile  = window.innerWidth <= 768 && !box.classList.contains("is-list");
        const bw        = isMobile ? (window.innerWidth - 24) : (box.offsetWidth || 200);
        const bh        = box.offsetHeight || 80;
        let top         = rect.bottom + 8;

        if (top + bh > window.innerHeight - 12 && rect.top - bh - 8 > 12) top = rect.top - bh - 8;
        top = Math.max(8, Math.min(window.innerHeight - bh - 8, top));

        let left        = isMobile ? 12 : Math.max(12, Math.min(window.innerWidth - bw - 12, rect.left + rect.width / 2 - bw / 2));
        box.style.top   = Math.round(top)   + "px";
        box.style.left  = Math.round(left)  + "px";
    }

    function showTooltipFor(target) {
        if (
            !target.classList.contains("tk-credits-tip")            &&
            !target.classList.contains("tk-end-tip")                &&
            !target.classList.contains("tk-stat-tip")               &&
            typeof window                           !== "undefined" &&
            typeof window.takafujiGetSettings       === "function"  &&
            window.takafujiGetSettings().tooltips   === false
        ) {
            hideTooltip();
            return;
        }

        const text      = target.getAttribute("data-tip");
        const title     = target.getAttribute("data-tip-title");
        const imgUrl    = target.getAttribute("data-tip-img");
        const box       = getTooltipPortal();

        if ((!text && !title) || !box) {
            hideTooltip();
            return;
        }

        activeTooltipTarget = target;
        box.textContent     = "";

        box.classList.toggle("has-img", Boolean(imgUrl));
        box.classList.toggle("is-list", Boolean(target.classList.contains("tk-ib-prec") || (text && text.indexOf("\n") !== -1)));

        const bodyEl        = document.createElement("div");
        bodyEl.className    = "tk-tooltip-body";

        if (imgUrl) {
            const img       = document.createElement("img");
            img.className   = "tk-tooltip-img";
            img.alt         = "";
            img.src         = imgUrl;

            img.addEventListener("load", function () {if (activeTooltipTarget === target && box.style.display !== "none") positionTooltip(target, box)});

            img.addEventListener("error", function () {
                img.style.display = "none";
                box.classList.remove("has-img");

                if (activeTooltipTarget === target && box.style.display !== "none") positionTooltip(target, box);
            });

            bodyEl.appendChild(img);
        }

        const txtEl     = document.createElement("div");
        txtEl.className = "tk-tooltip-text";

        if (title) {
            const titleEl       = document.createElement("div");
            titleEl.className   = "tk-tooltip-title";
            titleEl.textContent = title;

            txtEl.appendChild(titleEl);
        }

        if (text) {
            const quoteEl       = document.createElement("div");
            quoteEl.className   = "tk-tooltip-quote";
            quoteEl.textContent = text;

            txtEl.appendChild(quoteEl);
        }

        bodyEl  .appendChild(txtEl);
        box     .appendChild(bodyEl);

        box.style.display = "block";
        positionTooltip(target, box);
    }

    document.addEventListener("mouseover", function (ev) {
        const target = ev.target && ev.target.closest ? ev.target.closest(".mytooltip") : null;

        if (!target) {
            if (activeTooltipTarget) hideTooltip();
            return;
        }

        if (target !== activeTooltipTarget) showTooltipFor(target);
    });

    document.addEventListener("pointermove", function (ev) {
        if (!activeTooltipTarget) return;

        if (!activeTooltipTarget.isConnected) {
            hideTooltip();
            return;
        }

        const target = ev.target && ev.target.closest ? ev.target.closest(".mytooltip") : null;
        if (!target) hideTooltip();
    }, {passive: true});

    document.addEventListener("mouseout", function (ev) {
        if (!activeTooltipTarget) return;

        const next = ev.relatedTarget && ev.relatedTarget.closest ? ev.relatedTarget.closest(".mytooltip") : null;
        if (!next) hideTooltip();
    });

    document.addEventListener("pointerdown", function (ev) {
        const target = ev.target && ev.target.closest ? ev.target.closest(".mytooltip") : null;
        if (!target) hideTooltip();
    }, true);

    document.addEventListener("click", function (ev) {
        const target = ev.target && ev.target.closest ? ev.target.closest(".mytooltip") : null;

        if (target) {
            ev.preventDefault   ();
            ev.stopPropagation  ();

            if (activeTooltipTarget === target) hideTooltip     ();
            else                                showTooltipFor  (target);

            return;
        }

        hideTooltip();
    }, true);

    document    .addEventListener("scroll", hideTooltip, true);
    window      .addEventListener("blur",   hideTooltip);

    if (document.documentElement) document.documentElement.addEventListener("mouseleave", hideTooltip);
}

const rawTerms = new Set();

for (const t of (typeof tooltipList !== "undefined" ? tooltipList : [])) {
    const s = String((t && t.searchString) || "").trim();
    if (!s) continue;

    rawTerms.add(s);
    if (s.length >= 3) rawTerms.add(s.toUpperCase());
}

const escapedTerms  = Array.from(rawTerms).sort((a, b) => b.length - a.length).map(s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
const termLookup    = {};

for (const t of (typeof tooltipList !== "undefined" ? tooltipList : [])) {termLookup[t.searchString.toLowerCase()] = {text: t.explanationText, image: t.imageUrl || ""}}
const termRegex = escapedTerms.length ? new RegExp("\\b(" + escapedTerms.join("|") + ")\\b", "g") : null;

function decorateTooltips(root) {
    if (!termRegex || !root || typeof document === "undefined" || !document.createTreeWalker) return;
    const targets = root.querySelectorAll ? root.querySelectorAll(".inner_window_question h3, #question_form label, .overlay_window_content p, #final_results_description h3, #final_results_description p, #takafuji_ending_custom_panel .tk-personal-slide h3, #takafuji_ending_custom_panel .tk-personal-slide p") : [];

    targets.forEach(function (el) {
        if ((el.dataset && el.dataset.takafujiTipped) || (el.closest && el.closest(".takafuji-wiki-article"))) return;

        const walker    = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null, false);
        const textNodes = [];

        let node;

        while ((node = walker.nextNode())) {
            if (!node.parentElement) continue;
            const tag = node.parentElement.tagName;

            if (tag === "SCRIPT" || tag === "STYLE" || node.parentElement.closest(".mytooltip"))    continue;
            if (termRegex.test(node.nodeValue))                                                     textNodes.push(node);

            termRegex.lastIndex = 0;
        }

        for (const tn of textNodes) {
            const frag          = document.createDocumentFragment();
            let lastIdx         = 0;
            const txt           = tn.nodeValue;
            termRegex.lastIndex = 0;

            let m;

            while ((m = termRegex.exec(txt)) !== null) {
                if (m.index > lastIdx) {frag.appendChild(document.createTextNode(txt.slice(lastIdx, m.index)))}

                const entry         = termLookup[m[0].toLowerCase()] || {text: "", image: ""};
                const span          = document.createElement("span");
                span.className      = "mytooltip";
                span.textContent    = m[0];

                span.setAttribute("data-tip", entry.text || "");
                if (entry.image) span.setAttribute("data-tip-img", entry.image);

                frag.appendChild(span);
                lastIdx = m.index + m[0].length;
            }

            if (lastIdx < txt.length) {frag.appendChild(document.createTextNode(txt.slice(lastIdx)))}
            tn.parentNode.replaceChild(frag, tn);
        }

        if (el.dataset) el.dataset.takafujiTipped = "1";
    });
}