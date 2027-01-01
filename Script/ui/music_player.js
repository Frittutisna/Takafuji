let syncMusicPlayerMode = function () {};

(function initTakafujiMusicPlayer() {
    if (typeof document === "undefined" || typeof window === "undefined")                                                       return;
    if (typeof TAKAFUJI_MUSIC_TRACKS === "undefined" || !Array.isArray(TAKAFUJI_MUSIC_TRACKS) || !TAKAFUJI_MUSIC_TRACKS.length) return;
    if (typeof window._takafujiMusicCleanup === "function")                                                                     try {window._takafujiMusicCleanup()} catch (e) {}

    const STORAGE_KEY       = "takafuji_music_state_v2";
    const ELECTION_BG_URL   = (typeof TAKAFUJI_ELECTION_MUSIC_URL   !== "undefined" && TAKAFUJI_ELECTION_MUSIC_URL) ? TAKAFUJI_ELECTION_MUSIC_URL   : "https://raw.githubusercontent.com/Frittutisna/Takafuji/main/Music/21.mp3";
    const ENDING_BG_URL     = (typeof TAKAFUJI_ENDING_MUSIC_URL     !== "undefined" && TAKAFUJI_ENDING_MUSIC_URL)   ? TAKAFUJI_ENDING_MUSIC_URL     : "https://raw.githubusercontent.com/Frittutisna/Takafuji/main/Music/22.mp3";
    const CHIME_URL         = (typeof TAKAFUJI_CHIME_SFX_URL        !== "undefined" && TAKAFUJI_CHIME_SFX_URL)      ? TAKAFUJI_CHIME_SFX_URL        : "https://raw.githubusercontent.com/Frittutisna/Takafuji/main/Music/Effect/Chime.mp3";
    const MUSIC_BASE_DIR    = ENDING_BG_URL.replace(/\/[^/]+$/, "");

    const SVG = {
        play        : '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.14v14l11-7-11-7z"/></svg>',
        pause       : '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>',
        prev        : '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 6h2v12H6zm3.5 6 8.5 6V6l-8.5 6z"/></svg>',
        next        : '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16 6h2v12h-2zM6 18l8.5-6L6 6v12z"/></svg>',
        shuffle     : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg>',
        repeat      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>',
        repeatOne   : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/><path d="M12.3 9.2v5.6M10.8 10.4L12.3 9.2" stroke-width="1.8"/></svg>',
        heart       : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
        volHigh     : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
        volMute     : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>'
    };

    function loadSaved() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            return raw ? JSON.parse(raw) : {};
        } catch (e) {return {}}
    }

    function saveState(patch) {
        try {
            const next = Object.assign(loadSaved(), patch);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch (e) {}
    }

    function shuffleCopy(arr) {
        const out = arr.slice();

        for (let i = out.length - 1; i > 0; i--) {
            const j     = Math.floor(Math.random() * (i + 1));
            const tmp   = out[i];
            out[i]      = out[j];
            out[j]      = tmp;
        }

        return out;
    }

    function fmtTime(sec) {
        if (!isFinite(sec) || sec < 0) return "--:--";
        const total = Math.floor(sec);

        const m = Math.floor(total / 60);
        const s = total % 60;

        return m + ":" + (s < 10 ? "0" + s : s);
    }

    const saved         = loadSaved();
    const playlistDefs  = (typeof TAKAFUJI_MUSIC_PLAYLISTS !== "undefined" && Array.isArray(TAKAFUJI_MUSIC_PLAYLISTS) && TAKAFUJI_MUSIC_PLAYLISTS.length) ? TAKAFUJI_MUSIC_PLAYLISTS : [{id: "all", name: "All"}];

    const playlists = playlistDefs.map(function (pl) {
        const tracks = pl.id === "all" ? TAKAFUJI_MUSIC_TRACKS.slice() : TAKAFUJI_MUSIC_TRACKS.filter(function (t) {return t.playlist === pl.id});
        return {id: pl.id, name: pl.name, tracks: tracks};
    }).filter(function (pl) {return pl.tracks.length > 0});

    if (!playlists.length) playlists.push({id: "all", name: "All", tracks: TAKAFUJI_MUSIC_TRACKS.slice()});
    function findPlaylist(id) {return playlists.find(function (pl) {return pl.id === id}) || playlists[0]}

    const DEFAULT_TRACK_ID  = "48";
    let activePlaylist      = playlists.find(function (pl) {return pl.tracks.some(function (t) {return t.id === DEFAULT_TRACK_ID})}) || playlists[0];
    let baseTracks          = activePlaylist.tracks.slice();
    let isShuffle           = Boolean(saved.shuffle);
    let repeatMode          = ["all", "one", "none"].includes(saved.repeatMode) ? saved.repeatMode : "all";
    let volume              = (typeof saved.volume === "number" && saved.volume >= 0 && saved.volume <= 1) ? saved.volume : 0.1;
    const initSettings      = (typeof window.takafujiGetSettings === "function") ? window.takafujiGetSettings() : null;
    let isMuted             = (initSettings && typeof initSettings.music === "boolean") ? !initSettings.music : Boolean(saved.muted);
    let lastNonZeroVol      = volume > 0 ? volume : 0.1;
    let likedIds            = new Set(Array.isArray(saved.favorites) ? saved.favorites : []);
    let order               = isShuffle ? shuffleCopy(baseTracks) : baseTracks.slice();
    let currentIndex        = 0;
    const startIdx          = order.findIndex(function (t) {return t.id === DEFAULT_TRACK_ID});

    if (startIdx >= 0) {
        if (isShuffle && startIdx > 0) {
            const tmp       = order[0];
            order[0]        = order[startIdx];
            order[startIdx] = tmp;
            currentIndex    = 0;
        } else currentIndex = startIdx;
    }

    const mainAudio         = new Audio();
    mainAudio.preload       = "auto";
    const bgAudio           = new Audio();
    bgAudio.preload         = "auto";
    bgAudio.loop            = true;
    const preloadAudio      = new Audio();
    preloadAudio.preload    = "auto";
    const chimeAudio        = new Audio();
    chimeAudio.preload      = "auto";
    const blobCache         = new Map();
    const inFlightDownloads = new Map();
    let isDestroyed         = false;
    let loadSeq             = 0;
    let isLoadingTrack      = false;
    let pendingAutoPlay     = false;
    let pendingEaseIn       = false;
    let chimeIntroActive    = false;
    let chimeHandedOff      = false;
    let mainFadeFactor      = 1;
    let fadeRafId           = 0;
    let downloadPct         = 0;
    let bgLoadSeq           = 0;
    let activeBgTargetUrl   = "";
    let isSeeking           = false;
    let rafId               = 0;
    let barWidth            = 0;
    let currentMode         = "normal";
    let userPaused          = Boolean(isMuted);
    let resumeAfterBg       = false;
    let pendingBgRetry      = false;
    let pendingMainRetry    = false;

    bgAudio.addEventListener("play", function () {
        if (currentMode === "normal") {
            bgAudio.pause();
            bgAudio.currentTime = 0;
        }
    });

    const oldEl = document.getElementById("takafuji_music_player");
    if (oldEl) oldEl.remove();

    const root      = document.createElement("div");
    root.id         = "takafuji_music_player";
    root.tabIndex   = 0;

    root.setAttribute("role",       "region");
    root.setAttribute("aria-label", "Soundtrack Player");

    const playlistOptsHtml = playlists.map(function (pl) {return '<option value="' + pl.id + '"' + (pl.id === activePlaylist.id ? ' selected' : '') + '>' + pl.name + '</option>'}).join("");

    root.innerHTML =
        '<div class="tk-mp-top">' +
            '<div class="tk-mp-meta">' +
                '<div class="tk-mp-badge">' +
                    '<span class="tk-mp-eq" aria-hidden="true"><span></span><span></span><span></span></span>' +
                    '<span class="tk-mp-idx">01/' + String(order.length).padStart(2, "0") + '</span>' +
                '</div>' +
                '<div class="tk-mp-track-text" role="status" aria-live="polite"></div>' +
            '</div>' +
            '<div class="tk-mp-modes">' +
                '<select class="tk-mp-playlist" title="Playlist" aria-label="Playlist">' + playlistOptsHtml + '</select>' +
                '<button type="button" class="tk-mp-btn tk-mp-fav" title="Favorite" aria-label="Favorite" aria-pressed="false">' + SVG.heart + '</button>' +
                '<button type="button" class="tk-mp-btn tk-mp-shuffle" title="Shuffle" aria-label="Shuffle" aria-pressed="false">' + SVG.shuffle + '</button>' +
                '<button type="button" class="tk-mp-btn tk-mp-repeat" title="Repeat" aria-label="Repeat">' + SVG.repeat + '</button>' +
            '</div>' +
        '</div>' +
        '<div class="tk-mp-deck">' +
            '<div class="tk-mp-transport">' +
                '<button type="button" class="tk-mp-btn tk-mp-prev" title="Previous" aria-label="Previous">' + SVG.prev + '</button>' +
                '<button type="button" class="tk-mp-btn tk-mp-play" title="Play" aria-label="Play">' + SVG.play + '</button>' +
                '<button type="button" class="tk-mp-btn tk-mp-next" title="Next" aria-label="Next">' + SVG.next + '</button>' +
            '</div>' +
            '<div class="tk-mp-scrub">' +
                '<span class="tk-mp-time tk-mp-cur">0:00</span>' +
                '<div class="tk-mp-bar-wrap">' +
                    '<div class="tk-mp-bar-track">' +
                        '<div class="tk-mp-bar-buf"></div>' +
                        '<div class="tk-mp-bar-fill"></div>' +
                    '</div>' +
                    '<div class="tk-mp-bar-thumb"></div>' +
                    '<input type="range" class="tk-mp-seeker" min="0" max="100" step="0.1" value="0" aria-label="Seek">' +
                '</div>' +
                '<span class="tk-mp-time tk-mp-dur">--:--</span>' +
            '</div>' +
            '<div class="tk-mp-vol">' +
                '<button type="button" class="tk-mp-btn tk-mp-mute" title="Mute" aria-label="Mute">' + SVG.volHigh + '</button>' +
                '<div class="tk-mp-vol-wrap">' +
                    '<div class="tk-mp-vol-track"><div class="tk-mp-vol-fill"></div></div>' +
                    '<div class="tk-mp-vol-thumb"></div>' +
                    '<input type="range" class="tk-mp-vol-slider" min="0" max="1" step="0.01" value="' + volume + '" aria-label="Volume">' +
                '</div>' +
                '<span class="tk-mp-vol-pct">' + Math.round(volume * 100) + '%</span>' +
            '</div>' +
        '</div>';

    const gw = document.getElementById("game_window");

    if      (gw && gw.parentNode)   gw.parentNode.insertBefore(root, gw.nextSibling);
    else if (document.body)         document.body.appendChild(root);

    const idxEl         = root.querySelector(".tk-mp-idx");
    const trackTextEl   = root.querySelector(".tk-mp-track-text");
    const playlistSel   = root.querySelector(".tk-mp-playlist");
    const favBtn        = root.querySelector(".tk-mp-fav");
    const shufBtn       = root.querySelector(".tk-mp-shuffle");
    const repBtn        = root.querySelector(".tk-mp-repeat");
    const prevBtn       = root.querySelector(".tk-mp-prev");
    const playBtn       = root.querySelector(".tk-mp-play");
    const nextBtn       = root.querySelector(".tk-mp-next");
    const curEl         = root.querySelector(".tk-mp-cur");
    const durEl         = root.querySelector(".tk-mp-dur");
    const barWrap       = root.querySelector(".tk-mp-bar-wrap");
    const barBuf        = root.querySelector(".tk-mp-bar-buf");
    const barFill       = root.querySelector(".tk-mp-bar-fill");
    const barThumb      = root.querySelector(".tk-mp-bar-thumb");
    const seeker        = root.querySelector(".tk-mp-seeker");
    const muteBtn       = root.querySelector(".tk-mp-mute");
    const volFill       = root.querySelector(".tk-mp-vol-fill");
    const volThumb      = root.querySelector(".tk-mp-vol-thumb");
    const volSlider     = root.querySelector(".tk-mp-vol-slider");
    const volPctEl      = root.querySelector(".tk-mp-vol-pct");

    function currentTrack() {return order[currentIndex] || order[0]}

    function applyVolume() {
        const effVol                = isMuted ? 0 : volume;
        const pct                   = Math.round(effVol * 100);
        mainAudio.volume            = Math.max(0, Math.min(1, effVol * mainFadeFactor));
        mainAudio.muted             = isMuted;
        bgAudio.volume              = effVol;
        bgAudio.muted               = isMuted;
        volSlider.value             = String(effVol);
        volFill.style.transform     = "scaleX(" + effVol.toFixed(4) + ")";
        volThumb.style.left         = pct + "%";
        volPctEl.textContent        = pct + "%";
        muteBtn.innerHTML           = (isMuted || effVol === 0) ? SVG.volMute : SVG.volHigh;
        muteBtn.title               = (isMuted || effVol === 0) ? "Unmute" : "Mute";

        muteBtn.setAttribute("aria-label", muteBtn.title);
    }

    function stopMainFade() {
        if (fadeRafId) {
            cancelAnimationFrame(fadeRafId);
            fadeRafId = 0;
        }

        mainFadeFactor = 1;
    }

    function easeInMainAudio(durationMs) {
        stopMainFade();
        if (isDestroyed || userPaused || currentMode !== "normal") return;

        const dur       = durationMs || 1800;
        mainFadeFactor  = 0;

        applyVolume();

        const startTs   = performance.now();
        const p         = mainAudio.play();

        if (p && typeof p.catch === "function") p.catch(function () {
            stopMainFade    ();
            applyVolume     ();
            syncPlayStateUI ();
        });

        function step(now) {
            if (isDestroyed || mainAudio.paused || currentMode !== "normal") {
                fadeRafId       = 0;
                mainFadeFactor  = 1;

                applyVolume();
                return;
            }

            const t         = Math.min(1, Math.max(0, (now - startTs) / dur));
            mainFadeFactor  = t * t * (3 - 2 * t);

            applyVolume();

            if (t < 1)  fadeRafId = requestAnimationFrame(step);
            else        fadeRafId = 0;
        }

        fadeRafId = requestAnimationFrame(step);
    }

    function cancelChimeIntro() {
        if (!chimeIntroActive && !pendingEaseIn) return;

        chimeIntroActive    = false;
        chimeHandedOff      = true;
        pendingEaseIn       = false;

        stopMainFade();
        try {chimeAudio.pause(); chimeAudio.currentTime = 0} catch (e) {}
        applyVolume();
    }

    function updateProgressUI(pct, bufPct) {
        const ratio     = Math.max(0, Math.min(1, pct       / 100));
        const bufRatio  = Math.max(0, Math.min(1, bufPct    / 100));
        const w         = barWidth || barWrap.clientWidth || 0;

        barFill     .style.transform = "scaleX("        + ratio         .toFixed(4) + ")";
        barBuf      .style.transform = "scaleX("        + bufRatio      .toFixed(4) + ")";
        barThumb    .style.transform = "translate3d("   + (w * ratio)   .toFixed(2) + "px, 0, 0)";
    }

    function getBufferedPct() {
        if (isLoadingTrack) return downloadPct;
        const tr = currentTrack();

        if (tr && tr.url && blobCache.has(tr.url))                                      return 100;
        if (!mainAudio.duration || !mainAudio.buffered || !mainAudio.buffered.length)   return 0;

        try {
            const end = mainAudio.buffered.end(mainAudio.buffered.length - 1);
            return (end / mainAudio.duration) * 100;
        } catch (e) {return 0}
    }

    function isWantingPlay() {return (!mainAudio.paused && !mainAudio.ended) || (isLoadingTrack && pendingAutoPlay && !userPaused)}

    function syncPlayStateUI() {
        const playing = (!mainAudio.paused && !mainAudio.ended) || (isLoadingTrack && pendingAutoPlay && !userPaused && currentMode === "normal");
        root.classList.toggle("is-playing", playing);

        playBtn.innerHTML   = playing ? SVG.pause   : SVG.play;
        playBtn.title       = playing ? "Pause"     : "Play";

        playBtn.setAttribute("aria-label", playBtn.title);
    }

    function syncModesUI() {
        const tr    = currentTrack();
        const liked = Boolean(tr && likedIds.has(tr.id));

        favBtn.classList.toggle("is-active", liked);
        favBtn.setAttribute("aria-pressed", String(liked));
        favBtn.title = liked ? "Unfavorite" : "Favorite";

        shufBtn.classList.toggle("is-active", isShuffle);
        shufBtn.setAttribute("aria-pressed", String(isShuffle));
        shufBtn.title = isShuffle ? "Shuffle: On" : "Shuffle: Off";

        repBtn.classList.toggle("is-active", repeatMode !== "none");

        repBtn.innerHTML    = repeatMode === "one" ? SVG.repeatOne : SVG.repeat;
        repBtn.title        = repeatMode === "one" ? "Repeat: One" : (repeatMode === "all" ? "Repeat: All" : "Repeat: Off");

        repBtn.setAttribute("aria-label", repBtn.title);
    }

    function syncTitleMarquee() {
        const titleEl   = trackTextEl   ? trackTextEl   .querySelector(".tk-mp-track-title")                    : null;
        const innerEl   = titleEl       ? titleEl       .querySelector(".tk-mp-track-title-inner")              : null;
        const segEl     = innerEl       ? innerEl       .querySelector(".tk-mp-track-title-seg:not(.is-dup)")   : null;

        if (!titleEl || !innerEl || !segEl) return;

        titleEl.classList.remove("is-overflow");
        innerEl.style.animationDuration = "";

        const boxW = titleEl.clientWidth;
        const txtW = segEl.scrollWidth;

        if (boxW > 0 && txtW > boxW + 2) {
            const dur = Math.max(4.5, Math.min(11, (txtW + 40) / 55)).toFixed(2) + "s";

            innerEl.style.animationDuration = dur;
            titleEl.classList.add("is-overflow");
        }
    }

    function syncTrackInfoUI() {
        const tr = currentTrack();
        if (!tr) return;

        const fullLabel         = tr.artist ? (tr.title + " — " + tr.artist) : tr.title;
        idxEl.textContent       = String(currentIndex + 1).padStart(2, "0") + "/" + String(order.length).padStart(2, "0");
        trackTextEl.title       = fullLabel;
        trackTextEl.innerHTML   = "";
        const titleEl           = document.createElement("div");
        titleEl.className       = "tk-mp-track-title";
        const innerEl           = document.createElement("span");
        innerEl.className       = "tk-mp-track-title-inner";
        const seg1              = document.createElement("span");
        seg1.className          = "tk-mp-track-title-seg";
        seg1.textContent        = tr.title || "";
        const seg2              = document.createElement("span");
        seg2.className          = "tk-mp-track-title-seg is-dup";
        seg2.textContent        = tr.title || "";

        seg2.setAttribute("aria-hidden", "true");

        innerEl     .appendChild(seg1);
        innerEl     .appendChild(seg2);
        titleEl     .appendChild(innerEl);
        trackTextEl .appendChild(titleEl);

        if (tr.artist) {
            const artistEl          = document.createElement("span");
            artistEl.className      = "tk-mp-track-artist";
            artistEl.textContent    = tr.artist;

            trackTextEl.appendChild(artistEl);
        }

        requestAnimationFrame   (syncTitleMarquee);
        syncModesUI             ();
    }

    function stopRaf() {if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
    }}

    function tickProgress() {
        if (mainAudio.paused || mainAudio.ended || currentMode !== "normal") {
            rafId = 0;
            return;
        }

        if (!isSeeking && isFinite(mainAudio.duration) && mainAudio.duration > 0) {
            const pct           = (mainAudio.currentTime / mainAudio.duration) * 100;
            seeker.value        = pct.toFixed(2);
            curEl.textContent   = fmtTime(mainAudio.currentTime);

            updateProgressUI(pct, getBufferedPct());
        }

        rafId = requestAnimationFrame(tickProgress);
    }

    function startRaf() {if (!rafId && !mainAudio.paused && currentMode === "normal") rafId = requestAnimationFrame(tickProgress)}

    function downloadTrack(url, onProgress) {
        if (!url) return Promise.resolve({objectUrl: null, fallback: true, notFound: false});

        if (blobCache.has(url)) {
            if (typeof onProgress === "function") onProgress(100);
            return Promise.resolve({objectUrl: blobCache.get(url), fallback: false, notFound: false});
        }

        const existing = inFlightDownloads.get(url);

        if (existing) {
            if (typeof onProgress === "function") {
                existing.listeners.add(onProgress);
                onProgress(existing.progress);
            }

            return existing.promise;
        }

        if (typeof fetch !== "function" || typeof URL === "undefined" || typeof URL.createObjectURL !== "function") return Promise.resolve({objectUrl: null, fallback: true, notFound: false});

        const entry = {listeners: new Set(), progress: 0, promise: null};
        if (typeof onProgress === "function") entry.listeners.add(onProgress);

        function notify(pct) {
            entry.progress = pct;
            entry.listeners.forEach(function (fn) {try {fn(pct)} catch (e) {}});
        }

        entry.promise = fetch(url).then(function (res) {
            if (res.status === 404) return {objectUrl: null, fallback: false, notFound: true};
            if (!res.ok)            throw new Error("HTTP " + res.status);

            const total = parseInt(res.headers.get("content-length") || "0", 10);
            const mime  = res.headers.get("content-type") || "audio/mpeg";

            if (res.body && typeof res.body.getReader === "function" && total > 0) {
                const reader    = res.body.getReader();
                const chunks    = [];
                let loaded      = 0;

                function pump() {
                    return reader.read().then(function (step) {
                        if (step.done) return new Blob(chunks, {type: mime});

                        if (step.value) {
                            chunks.push(step.value);
                            loaded += step.value.byteLength;
                            notify(Math.min(99, (loaded / total) * 100));
                        }

                        return pump();
                    });
                }

                return pump().then(function (blob) {return {blob: blob}});
            }

            return res.blob().then(function (blob) {return {blob: blob}});
        }).then(function (res) {
            if (!res || !res.blob)  return res;
            if (isDestroyed)        return {objectUrl: null, fallback: true, notFound: false};

            const objectUrl = URL.createObjectURL(res.blob);
            blobCache.set(url, objectUrl);
            notify(100);

            return {objectUrl: objectUrl, fallback: false, notFound: false};
        }).catch(function () {return {objectUrl: null, fallback: true, notFound: false}}).finally(function () {inFlightDownloads.delete(url)});

        inFlightDownloads.set(url, entry);
        return entry.promise;
    }

    function getNextTrack() {
        if (order.length <= 1 || repeatMode === "one")  return null;
        if (currentIndex < order.length - 1)            return order[currentIndex + 1];
        if (repeatMode === "all" && !isShuffle)         return order[0];

        return null;
    }

    function preloadNextTrack() {
        if (isDestroyed) return;
        const nextTr = getNextTrack();

        if (!nextTr || !nextTr.url)                                         return;
        if (blobCache.has(nextTr.url) || inFlightDownloads.has(nextTr.url)) return;

        downloadTrack(nextTr.url, null).then(function (res) {
            if (isDestroyed) return;

            if (res && res.fallback && preloadAudio.getAttribute("src") !== nextTr.url) {
                preloadAudio.src = nextTr.url;
                preloadAudio.load();
            }
        });
    }

    function loadTrack(idx, autoPlay) {
        if (!order.length) return;

        const mySeq     = ++loadSeq;
        currentIndex    = ((idx % order.length) + order.length) % order.length;
        const tr        = currentTrack();

        stopRaf         ();
        mainAudio.pause ();

        isLoadingTrack  = true;
        pendingAutoPlay = Boolean(autoPlay);
        downloadPct     = 0;

        seeker.value        = "0";
        curEl.textContent   = "0:00";
        durEl.textContent   = "--:--";

        updateProgressUI    (0, 0);
        syncTrackInfoUI     ();
        syncPlayStateUI     ();

        downloadTrack(tr.url, function (pct) {
            if (mySeq !== loadSeq || isDestroyed) return;

            downloadPct = pct;
            if (!isSeeking) updateProgressUI(0, pct);
        }).then(function (res) {
            if (mySeq !== loadSeq || isDestroyed) return;

            if (res && !res.fallback && res.objectUrl) {
                isLoadingTrack  = false;
                downloadPct     = 100;

                mainAudio.src = res.objectUrl;
                mainAudio.load();

                updateProgressUI(0, 100);
                preloadNextTrack();

                if (pendingAutoPlay && !userPaused && currentMode === "normal") {
                    if (pendingEaseIn) {
                        pendingEaseIn = false;
                        easeInMainAudio(1800);
                    } else {
                        const p = mainAudio.play();
                        if (p && typeof p.catch === "function") p.catch(function () {syncPlayStateUI()});
                    }
                }

                syncPlayStateUI();
                return;
            }

            mainAudio.src = tr.url;
            mainAudio.load();

            function onReady() {
                mainAudio.removeEventListener("canplaythrough", onReady);
                mainAudio.removeEventListener("error",          onFail);

                if (mySeq !== loadSeq || isDestroyed) return;

                isLoadingTrack  = false;
                downloadPct     = 100;

                preloadNextTrack();

                if (pendingAutoPlay && !userPaused && currentMode === "normal") {
                    if (pendingEaseIn) {
                        pendingEaseIn = false;
                        easeInMainAudio(1800);
                    } else {
                        const p = mainAudio.play();
                        if (p && typeof p.catch === "function") p.catch(function () {syncPlayStateUI()});
                    }
                }

                syncPlayStateUI();
            }

            function onFail() {
                mainAudio.removeEventListener("canplaythrough", onReady);
                mainAudio.removeEventListener("error",          onFail);

                if (mySeq !== loadSeq || isDestroyed) return;

                isLoadingTrack = false;
                syncPlayStateUI();
            }

            if (mainAudio.readyState >= 4) onReady();
            else {
                mainAudio.addEventListener("canplaythrough",    onReady);
                mainAudio.addEventListener("error",             onFail);
            }
        });
    }

    function togglePlay() {
        if (currentMode !== "normal") return;
        cancelChimeIntro();

        if (isLoadingTrack) {
            if (pendingAutoPlay && !userPaused) {
                pendingAutoPlay = false;
                userPaused      = true;
            } else {
                pendingAutoPlay = true;
                userPaused      = false;
            }

            syncPlayStateUI();
            return;
        }

        if (mainAudio.paused || mainAudio.ended) {
            userPaused  = false;
            const p     = mainAudio.play();

            if (p && typeof p.catch === "function") p.catch(function () {syncPlayStateUI()});
        } else {
            userPaused = true;
            mainAudio.pause();
        }
    }

    function playNext(forcePlay) {
        cancelChimeIntro();

        const shouldPlay = typeof forcePlay === "boolean" ? forcePlay : isWantingPlay();
        loadTrack(currentIndex + 1, shouldPlay);
    }

    function playPrev() {
        cancelChimeIntro();

        if (!isLoadingTrack && mainAudio.currentTime > 3) {
            mainAudio.currentTime   = 0;
            curEl.textContent       = "0:00";

            updateProgressUI(0, getBufferedPct());
            return;
        }

        loadTrack(currentIndex - 1, isWantingPlay());
    }

    function selectPlaylist(id, autoPlay) {
        cancelChimeIntro();

        const nextPl = findPlaylist(id);
        if (!nextPl || nextPl.id === activePlaylist.id) return;

        activePlaylist  = nextPl;
        baseTracks      = activePlaylist.tracks.slice();
        order           = isShuffle ? shuffleCopy(baseTracks) : baseTracks.slice();
        currentIndex    = 0;

        if (playlistSel && playlistSel.value !== activePlaylist.id) playlistSel.value = activePlaylist.id;
        loadTrack(0, autoPlay);
    }

    if (playlistSel) playlistSel.addEventListener("change", function () {selectPlaylist(playlistSel.value, isWantingPlay())});

    playBtn.addEventListener("click", togglePlay);
    nextBtn.addEventListener("click", function () {playNext(isWantingPlay())});
    prevBtn.addEventListener("click", playPrev);

    favBtn.addEventListener("click", function () {
        const tr = currentTrack();
        if (!tr) return;

        if (likedIds.has(tr.id))    likedIds.delete (tr.id);
        else                        likedIds.add    (tr.id);

        saveState   ({favorites: Array.from(likedIds)});
        syncModesUI ();
    });

    shufBtn.addEventListener("click", function () {
        const tr    = currentTrack();
        isShuffle   = !isShuffle;
        order       = isShuffle ? shuffleCopy(baseTracks) : baseTracks.slice();

        if (tr) {
            const nextIdx   = order.findIndex(function (x) {return x.id === tr.id});
            currentIndex    = nextIdx >= 0 ? nextIdx : 0;
        }

        saveState       ({shuffle: isShuffle});
        syncTrackInfoUI ();

        if (!isLoadingTrack) preloadNextTrack();
    });

    repBtn.addEventListener("click", function () {
        const modes = ["all", "one", "none"];
        repeatMode  = modes[(modes.indexOf(repeatMode) + 1) % modes.length];

        saveState   ({repeatMode: repeatMode});
        syncModesUI ();

        if (!isLoadingTrack) preloadNextTrack();
    });

    muteBtn.addEventListener("click", function () {
        if (isMuted || volume === 0) {
            isMuted = false;
            if (volume === 0) volume = lastNonZeroVol || 0.1;
        } else {
            lastNonZeroVol  = volume;
            isMuted         = true;
        }

        applyVolume ();
        saveState   ({volume: volume, muted: isMuted});

        if (typeof window.takafujiSetSetting === "function") window.takafujiSetSetting("music", !isMuted);
    });

    volSlider.addEventListener("input", function () {
        const v = parseFloat(volSlider.value);
        if (!isFinite(v)) return;

        volume  = Math.max(0, Math.min(1, v));
        isMuted = volume === 0;

        if (volume > 0) lastNonZeroVol = volume;

        applyVolume ();
        saveState   ({volume: volume, muted: isMuted});

        if (typeof window.takafujiSetSetting === "function") window.takafujiSetSetting("music", !isMuted);
    });

    seeker.addEventListener("pointerdown", function () {isSeeking = true});

    seeker.addEventListener("input", function () {
        isSeeking = true;
        const pct = parseFloat(seeker.value) || 0;

        updateProgressUI(pct, getBufferedPct());
        if (isFinite(mainAudio.duration) && mainAudio.duration > 0) curEl.textContent = fmtTime((pct / 100) * mainAudio.duration);
    });

    function commitSeek() {
        if (!isSeeking) return;

        isSeeking = false;
        const pct = parseFloat(seeker.value) || 0;

        if (isFinite(mainAudio.duration) && mainAudio.duration > 0) {
            mainAudio.currentTime   = (pct / 100) * mainAudio.duration;
            curEl.textContent       = fmtTime(mainAudio.currentTime);
        }

        updateProgressUI(pct, getBufferedPct());
    }

    seeker.addEventListener("change",       commitSeek);
    seeker.addEventListener("pointerup",    commitSeek);

    mainAudio.addEventListener("loadedmetadata", function () {
        durEl.textContent = fmtTime(mainAudio.duration);
        updateProgressUI(0, getBufferedPct());
    });

    mainAudio.addEventListener("progress", function () {
        if (isSeeking) return;

        const pct = (isFinite(mainAudio.duration) && mainAudio.duration > 0) ? (mainAudio.currentTime / mainAudio.duration) * 100 : 0;
        updateProgressUI(pct, getBufferedPct());
    });

    mainAudio.addEventListener("play", function () {
        syncPlayStateUI ();
        startRaf        ();
    });

    mainAudio.addEventListener("pause", function () {
        syncPlayStateUI ();
        stopRaf         ();
    });

    mainAudio.addEventListener("ended", function () {
        stopRaf();
        if (currentMode !== "normal") return;

        if (repeatMode === "one") {
            mainAudio.currentTime = 0;

            const p = mainAudio.play();
            if (p && typeof p.catch === "function") p.catch(function () {});

            return;
        }

        if (repeatMode === "all") {
            if (isShuffle && currentIndex >= order.length - 1 && baseTracks.length > 1) {
                const lastId    = currentTrack() ? currentTrack().id : "";
                order           = shuffleCopy(baseTracks);

                if (order[0] && order[0].id === lastId) {
                    const swapIdx   = 1 + Math.floor(Math.random() * (order.length - 1));
                    const tmp       = order[0];
                    order[0]        = order[swapIdx];
                    order[swapIdx]  = tmp;
                }

                loadTrack(0, true);
            } else loadTrack(currentIndex + 1, true);
        } else if (currentIndex < order.length - 1) {
            loadTrack(currentIndex + 1, true);
        } else {
            updateProgressUI    (100, 100);
            syncPlayStateUI     ();
        }
    });

    mainAudio.addEventListener("error", function () {
        stopRaf         ();
        syncPlayStateUI ();
    });

    root.addEventListener("keydown", function (ev) {
        const tag = (document.activeElement && document.activeElement.tagName || "").toLowerCase();
        if (tag === "input" || tag === "textarea" || tag === "select") return;

        if      (ev.key === " " || ev.key === "k" || ev.key === "K")    {ev.preventDefault(); togglePlay    ()}
        else if (ev.key === "m" || ev.key === "M")                      {ev.preventDefault(); muteBtn.click ()}
        else if (ev.key === "s" || ev.key === "S")                      {ev.preventDefault(); shufBtn.click ()}
        else if (ev.key === "r" || ev.key === "R")                      {ev.preventDefault(); repBtn.click  ()}
        else if (ev.key === "n" || ev.key === "N")                      {ev.preventDefault(); playNext      (isWantingPlay())}
        else if (ev.key === "p" || ev.key === "P")                      {ev.preventDefault(); playPrev      ()}
    });

    let ro = null;

    if (typeof ResizeObserver !== "undefined") {
        ro = new ResizeObserver(function (entries) {
            for (let i = 0; i < entries.length; i++) {
                barWidth = entries[i].contentRect.width;
                updateProgressUI(parseFloat(seeker.value) || 0, getBufferedPct());
            }

            syncTitleMarquee();
        });

        ro.observe(barWrap);
    }

    function isEndingScreen() {
        const gw = document.getElementById("game_window");
        if (!gw) return false;

        return Boolean(gw.querySelector("#results_container, #final_results_description, #play_again_button, .final_menu_button, .takafuji-end-nav"));
    }

    function tryStartBgAudio() {
        if (currentMode === "normal") return;
        const p = bgAudio.play();

        if (p && typeof p.catch === "function") {
            p.catch(function () {
                if (pendingBgRetry) return;
                pendingBgRetry = true;

                const retry = function () {
                    pendingBgRetry = false;

                    if (currentMode !== "normal" && bgAudio.paused) {
                        const r = bgAudio.play();
                        if (r && typeof r.catch === "function") r.catch(function () {});
                    }
                };

                document.addEventListener("pointerdown",    retry, {once: true});
                document.addEventListener("keydown",        retry, {once: true});
            });
        }
    }

    function tryResumeMainAudio() {
        if (currentMode !== "normal" || userPaused) return;

        if (isLoadingTrack) {
            pendingAutoPlay = true;
            syncPlayStateUI();
            return;
        }

        const p = mainAudio.play();

        if (p && typeof p.catch === "function") {
            p.catch(function () {
                syncPlayStateUI();

                if (pendingMainRetry) return;
                pendingMainRetry = true;

                const retry = function () {
                    pendingMainRetry = false;

                    if (currentMode === "normal" && !userPaused && !isLoadingTrack && mainAudio.paused) {
                        const r = mainAudio.play();
                        if (r && typeof r.catch === "function") r.catch(function () {syncPlayStateUI()});
                    }
                };

                document.addEventListener("pointerdown",    retry, {once: true});
                document.addEventListener("keydown",        retry, {once: true});
            });
        }
    }

    const missingEndingTracks   = {};
    let activeEndingCode        = null;

    function resolveEndingMusic() {
        let code = null;
        if (typeof window !== "undefined" && typeof window.takafujiGetEndingCode === "function") try {code = window.takafujiGetEndingCode()} catch (e) {code = null}

        const cleanCode = code ? String(code).trim() : "";
        if (cleanCode && !missingEndingTracks[cleanCode]) return {code: cleanCode, url: MUSIC_BASE_DIR + "/" + encodeURIComponent(cleanCode) + ".mp3"};

        return {code: cleanCode || null, url: ENDING_BG_URL};
    }

    function loadBgTrack(targetUrl) {
        const mySeq         = ++bgLoadSeq;
        activeBgTargetUrl   = targetUrl;

        bgAudio.pause();

        downloadTrack(targetUrl, null).then(function (res) {
            if (mySeq !== bgLoadSeq || isDestroyed || currentMode === "normal") return;

            if (res && res.notFound) {
                if (currentMode === "ending" && targetUrl !== ENDING_BG_URL) {
                    if (activeEndingCode) missingEndingTracks[activeEndingCode] = true;
                    loadBgTrack(ENDING_BG_URL);
                }

                return;
            }

            if (res && !res.fallback && res.objectUrl) {
                bgAudio.src = res.objectUrl;
                bgAudio.load();
                bgAudio.currentTime = 0;

                applyVolume     ();
                tryStartBgAudio ();

                return;
            }

            bgAudio.src = targetUrl;
            bgAudio.load();

            function onBgReady() {
                bgAudio.removeEventListener("canplaythrough", onBgReady);
                if (mySeq !== bgLoadSeq || isDestroyed || currentMode === "normal") return;

                bgAudio.currentTime = 0;

                applyVolume     ();
                tryStartBgAudio ();
            }

            if (bgAudio.readyState >= 4)    onBgReady();
            else                            bgAudio.addEventListener("canplaythrough", onBgReady);
        });
    }

    bgAudio.addEventListener("error", function () {
        if (currentMode !== "ending")               return;
        if (activeBgTargetUrl === ENDING_BG_URL)    return;
        if (activeEndingCode)                       missingEndingTracks[activeEndingCode] = true;

        loadBgTrack(ENDING_BG_URL);
    });

    syncMusicPlayerMode = function () {
        const nextMode = isElectionNightReveal() ? "election" : (isEndingScreen() ? "ending" : "normal");

        if      (nextMode === "ending")                                                                                                                 applyWinnerEndingTheme  ();
        else if (takafujiActiveThemeKey && takafujiActiveThemeKey.indexOf("ending:") === 0 && typeof TAKAFUJI_THEME !== "undefined" && TAKAFUJI_THEME)  applyTakafujiTheme      (TAKAFUJI_THEME, "campaign");

        let targetUrl = ELECTION_BG_URL;

        if (nextMode === "ending") {
            const resolved      = resolveEndingMusic();
            activeEndingCode    = resolved.code;
            targetUrl           = resolved.url;
        } else activeEndingCode = null;

        if (nextMode === currentMode) {
            if (nextMode === "normal" && !bgAudio.paused) {
                bgAudio.pause();
                bgAudio.currentTime = 0;
            } else if (nextMode === "ending" && activeBgTargetUrl !== targetUrl) loadBgTrack(targetUrl);

            return;
        }

        const prevMode  = currentMode;
        currentMode     = nextMode;

        if (nextMode === "normal") {
            bgLoadSeq++;

            bgAudio.pause();
            bgAudio.currentTime = 0;

            root.classList.remove("tk-mp-hidden");
            if (resumeAfterBg && !userPaused) tryResumeMainAudio();
            syncPlayStateUI();

            return;
        }

        if (prevMode === "normal") {
            resumeAfterBg = !userPaused;

            mainAudio.pause ();
            stopRaf         ();
        }

        root.classList.add("tk-mp-hidden");
        bgAudio.pause();

        if (activeBgTargetUrl !== targetUrl || !bgAudio.getAttribute("src")) {
            loadBgTrack(targetUrl);
            return;
        }

        bgAudio.currentTime = 0;

        applyVolume     ();
        tryStartBgAudio ();
    };

    function cleanupMusicPlayer() {
        isDestroyed = true;

        loadSeq     ++;
        bgLoadSeq   ++;

        stopRaf         ();
        stopMainFade    ();

        if (ro) {try {ro.disconnect()} catch (e) {} ro = null;}

        try {mainAudio      .pause(); mainAudio     .src = ""} catch (e) {}
        try {bgAudio        .pause(); bgAudio       .src = ""} catch (e) {}
        try {preloadAudio   .pause(); preloadAudio  .src = ""} catch (e) {}
        try {chimeAudio     .pause(); chimeAudio    .src = ""} catch (e) {}

        blobCache.forEach(function (objUrl) {try {URL.revokeObjectURL(objUrl)} catch (e) {}});

        blobCache           .clear();
        inFlightDownloads   .clear();

        if (root && root.parentNode) root.parentNode.removeChild(root);
    }

    window._takafujiMusicCleanup = cleanupMusicPlayer;
    window.addEventListener("beforeunload", cleanupMusicPlayer);

    function startCampaignAudio() {
        const cfg       = (typeof window.takafujiGetSettings === "function") ? window.takafujiGetSettings() : {sfx: true, music: true};
        const wantMusic = Boolean(cfg.music) && !isMuted && !userPaused;
        const wantChime = Boolean(cfg.sfx) && currentMode === "normal";

        if (!wantChime) {
            loadTrack(currentIndex, wantMusic);
            return;
        }

        chimeIntroActive    = true;
        chimeHandedOff      = false;

        loadTrack(currentIndex, false);

        function handoffToFirstTrack() {
            if (chimeHandedOff || isDestroyed) return;

            chimeHandedOff      = true;
            chimeIntroActive    = false;

            if (userPaused || isMuted || !wantMusic || currentMode !== "normal") return;

            if (isLoadingTrack) {
                pendingAutoPlay = true;
                pendingEaseIn   = true;

                syncPlayStateUI();
            } else easeInMainAudio(1800);
        }

        chimeAudio.addEventListener("timeupdate", function () {
            if (!chimeIntroActive || chimeHandedOff) return;
            if (isFinite(chimeAudio.duration) && chimeAudio.duration > 1.5 && chimeAudio.currentTime >= chimeAudio.duration - 1.1) handoffToFirstTrack();
        });

        chimeAudio.addEventListener("ended", handoffToFirstTrack);
        chimeAudio.addEventListener("error", handoffToFirstTrack);

        downloadTrack(CHIME_URL, null).then(function (res) {
            if (isDestroyed || !chimeIntroActive) return;

            chimeAudio.src      = (res && !res.fallback && res.objectUrl) ? res.objectUrl : CHIME_URL;
            chimeAudio.volume   = Math.min(1, Math.max(0.22, volume * 1.5));

            chimeAudio.load();
            const p = chimeAudio.play();

            if (p && typeof p.catch === "function") p.catch(function () {
                const retryChime = function () {
                    if (!chimeIntroActive || isDestroyed) return;

                    const r = chimeAudio.play();
                    if (r && typeof r.catch === "function") r.catch(handoffToFirstTrack);
                };

                document.addEventListener("pointerdown",    retryChime, {once: true});
                document.addEventListener("keydown",        retryChime, {once: true});
            });
        });
    }

    applyVolume         ();
    syncMusicPlayerMode ();
    startCampaignAudio  ();
})();