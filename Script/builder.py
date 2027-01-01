import json, os, sys

from .campus_map import build_usmap_shapes

from .config import (
    CHARACTER_COLOR_HEX,
    CHIME_SFX_URL,
    ELECTION_MUSIC_URL,
    ENDING_MUSIC_URL,
    IMAGE_BASE_URL,
    MUSIC_PLAYLISTS,
    SATSUKI_DEFAULT_QUESTIONS,
    SCRIPT_DIR,
    STINGER_SFX_URL,
    TEXT_DIR,
    YUUKI_DEFAULT_QUESTIONS,
)

from .cyoa import SATSUKI_CYOA_JS, YUUKI_CYOA_JS

from .data_builders import (
    build_candidate_issue_score_json,
    build_candidate_state_multiplier_json,
    build_initial_slots,
    build_issues_json,
    build_running_mate_issue_score_json,
    build_state_issue_score_json,
    build_states_json,
)

from .parsers import (
    parse_achievements,
    parse_code1_text,
    parse_endings,
    parse_glossary,
    parse_music,
    parse_script,
    parse_social_media,
    sync_code1_achievements,
    sync_code1_credits_tooltip,
    sync_code1_endings,
    sync_code1_text,
)

from .swap_validator    import validate_all_swaps
from .theme             import build_theme_from_hex
from .ui                import SHARED_UI_JS

def write_code2(out_path, mode, bank, default_q_ids, endings, glossary, music_tracks, social_media, cyoa_js):
    player_pk                                           = 1001 if mode == "yuuki" else 1002
    q_json, a_json, fb_json, sg_json, si_json, ss_json  = build_initial_slots(default_q_ids, bank, player_pk)
    usmap_shapes, usmap_labels                          = build_usmap_shapes()
    theme_data                                          = build_theme_from_hex(CHARACTER_COLOR_HEX[mode])
    theme_data      ["header_image_url"]                = f"{IMAGE_BASE_URL}/Header-{mode.capitalize()}.jpeg"
    default_theme                                       = build_theme_from_hex("#006464")
    default_theme   ["coloring_title"]                  = "#005959"
    default_theme   ["coloring_window"]                 = "#004d4d"
    default_theme   ["coloring_container"]              = "#003838"
    default_theme   ["modBoxTheme"]["header_color"]     = "#005959"
    default_theme   ["modBoxTheme"]["main_color"]       = "#004d4d"
    default_theme   ["header_image_url"]                = f"{IMAGE_BASE_URL}/Header.jpeg"

    ending_themes = {
        "1001"    : {**build_theme_from_hex(CHARACTER_COLOR_HEX["yuuki"]), "header_image_url": f"{IMAGE_BASE_URL}/Header-Yuuki.jpeg"},
        "1002"    : {**build_theme_from_hex(CHARACTER_COLOR_HEX["satsuki"]), "header_image_url": f"{IMAGE_BASE_URL}/Header-Satsuki.jpeg"},
        "1003"    : {**build_theme_from_hex("#c83232"), "header_image_url": f"{IMAGE_BASE_URL}/Header-Moheiji.jpeg"},
        "default" : default_theme,
    }

    if mode == "yuuki": ticket_header = [
        'campaignTrail_temp.candidate_image_url     = "https://raw.githubusercontent.com/Frittutisna/Takafuji/main/Image/Yuuki.webp";',
        'campaignTrail_temp.running_mate_image_url  = "https://raw.githubusercontent.com/Frittutisna/Takafuji/main/Image/Logo-Yuuki.png";',
        'campaignTrail_temp.candidate_last_name     = "Yuuki";',
        'campaignTrail_temp.running_mate_last_name  = "CRC";',
        'campaignTrail_temp.ElectionPopup           = "Polls have closed across Takafuji Academy. Precinct returns are coming in now.";',
        'campaignTrail_temp.WinPopup                = "Asougi has called the race: you\'re the next Student Council President! Cheers erupt across the CRC room as your underdog run topples the Big Three.";',
        'campaignTrail_temp.LosePopup               = "Asougi has called the race against you. A heavy hush settles over the CRC room as the last precincts slip away.";',
    ]

    else: ticket_header = [
        'campaignTrail_temp.candidate_image_url     = "https://raw.githubusercontent.com/Frittutisna/Takafuji/main/Image/Satsuki.webp";',
        'campaignTrail_temp.running_mate_image_url  = "https://raw.githubusercontent.com/Frittutisna/Takafuji/main/Image/Logo-Satsuki.png";',
        'campaignTrail_temp.candidate_last_name     = "Satsuki";',
        'campaignTrail_temp.running_mate_last_name  = "Functional Groups";',
        'campaignTrail_temp.ElectionPopup           = "Polls have closed across Takafuji Academy. Precinct returns are coming in now.";',
        'campaignTrail_temp.WinPopup                = "Asougi has called the race: you\'re the next Student Council President. Inside Treasury HQ, your aides exhale in relief as the numbers hold.";',
        'campaignTrail_temp.LosePopup               = "Asougi has called the race against you. Treasury HQ goes dead silent as your staff sets down their clipboards.";',
        'corrr = \'\\n              <h2>Takafuji Campaign Trail</h2><font id="wittyquote" size="4" color="white">"I don\\\'t hate fun. I hate unitemized receipts." - Shinonome Satsuki, holding a red pen</font>\\n            \';',
        'if (typeof document !== "undefined") { const wq = document.querySelector(".game_header #wittyquote"); if (wq) wq.textContent = \'"I don\\\'t hate fun. I hate unitemized receipts." - Shinonome Satsuki, holding a red pen\'; }',
    ]

    chunks = [
        f"// Takafuji Campaign Trail: Code 2 ({mode.capitalize()}), auto-generated by build.py", "", *ticket_header, "",
        f"const TAKAFUJI_THEME = {json                                  .dumps(theme_data,                                                      indent = 4, ensure_ascii = False)};", "",
        f"const TAKAFUJI_ENDING_THEMES = {json                          .dumps(ending_themes,                                                   indent = 4, ensure_ascii = False)};", "",
        f"const TAKAFUJI_STATE_SHAPES = {json                           .dumps(usmap_shapes,                                                    indent = 4, ensure_ascii = False)};", "",
        f"const TAKAFUJI_MAP_LABELS = {json                             .dumps(usmap_labels,                                                    indent = 4, ensure_ascii = False)};", "",
        f"campaignTrail_temp.states_json = {json                        .dumps(build_states_json                        (),                     indent = 4, ensure_ascii = False)};", "",
        f"campaignTrail_temp.issues_json = {json                        .dumps(build_issues_json                        (),                     indent = 4, ensure_ascii = False)};", "",
        f"campaignTrail_temp.state_issue_score_json = {json             .dumps(build_state_issue_score_json             (),                     indent = 4, ensure_ascii = False)};", "",
        f"campaignTrail_temp.candidate_issue_score_json = {json         .dumps(build_candidate_issue_score_json         (),                     indent = 4, ensure_ascii = False)};", "",
        f"campaignTrail_temp.running_mate_issue_score_json = {json      .dumps(build_running_mate_issue_score_json      (),                     indent = 4, ensure_ascii = False)};", "",
        f"campaignTrail_temp.candidate_state_multiplier_json = {json    .dumps(build_candidate_state_multiplier_json    (mode),                 indent = 4, ensure_ascii = False)};", "",
        f"campaignTrail_temp.questions_json = {json                     .dumps(q_json,                                                          indent = 4, ensure_ascii = False)};", "",
        f"campaignTrail_temp.answers_json = {json                       .dumps(a_json,                                                          indent = 4, ensure_ascii = False)};", "",
        f"campaignTrail_temp.answer_feedback_json = {json               .dumps(fb_json,                                                         indent = 4, ensure_ascii = False)};", "",
        f"campaignTrail_temp.answer_score_global_json = {json           .dumps(sg_json,                                                         indent = 4, ensure_ascii = False)};", "",
        f"campaignTrail_temp.answer_score_issue_json = {json            .dumps(si_json,                                                         indent = 4, ensure_ascii = False)};", "",
        f"campaignTrail_temp.answer_score_state_json = {json            .dumps(ss_json,                                                         indent = 4, ensure_ascii = False)};", "",
        f"tooltipList = {json                                           .dumps(glossary,                                                        indent = 4, ensure_ascii = False)};", "",
        f"const takafujiBank = {json                                    .dumps(bank,                                                            indent = 4, ensure_ascii = False)};", "",
        f"const takafujiEndings = {json                                 .dumps(endings,                                                         indent = 4, ensure_ascii = False)};", "",
        f"const TAKAFUJI_MODE = {json                                   .dumps(mode,                                                            indent = 4, ensure_ascii = False)};", "",
        f"const TAKAFUJI_SOCIAL_MEDIA = {json                           .dumps(social_media,                                                    indent = 4, ensure_ascii = False)};", "",
        f"const TAKAFUJI_MUSIC_PLAYLISTS = {json                        .dumps([{'id': p['id'], 'name': p['name']} for p in MUSIC_PLAYLISTS],   indent = 4, ensure_ascii = False)};", "",
        f"const TAKAFUJI_MUSIC_TRACKS = {json                           .dumps(music_tracks,                                                    indent = 4, ensure_ascii = False)};", "",
        f"const TAKAFUJI_ELECTION_MUSIC_URL = {json                     .dumps(ELECTION_MUSIC_URL,                                              indent = 4, ensure_ascii = False)};", "",
        f"const TAKAFUJI_ENDING_MUSIC_URL = {json                       .dumps(ENDING_MUSIC_URL,                                                indent = 4, ensure_ascii = False)};", "",
        f"const TAKAFUJI_CHIME_SFX_URL = {json                          .dumps(CHIME_SFX_URL,                                                   indent = 4, ensure_ascii = False)};", "",
        f"const TAKAFUJI_STINGER_SFX_URL = {json                        .dumps(STINGER_SFX_URL,                                                 indent = 4, ensure_ascii = False)};", "",
        SHARED_UI_JS.strip(), "", cyoa_js.strip()
    ]

    os.makedirs(os.path.dirname(out_path), exist_ok = True)
    with open(out_path, "w", encoding = "utf-8") as f: f.write("\n".join(chunks))

def main():
    glossary        = parse_glossary        (os.path.join(TEXT_DIR, "Glossary.txt"))
    endings         = parse_endings         (os.path.join(TEXT_DIR, "Ending.txt"))
    music_tracks    = parse_music           (os.path.join(TEXT_DIR, "Music.txt"))
    social_media    = parse_social_media    (os.path.join(TEXT_DIR, "SocialMedia.txt"))
    achievements    = parse_achievements    (os.path.join(TEXT_DIR, "Achievement.txt"))
    code1_text      = parse_code1_text      (os.path.join(TEXT_DIR, "Code1.txt"))
    _, y_bank       = parse_script          (os.path.join(TEXT_DIR, "Yuuki.txt"))
    _, s_bank       = parse_script          (os.path.join(TEXT_DIR, "Satsuki.txt"))

    checked_swaps, stale_swaps = validate_all_swaps(endings, y_bank, s_bank, social_media, achievements)

    if stale_swaps:
        print(f"[!] Found {len(stale_swaps)} stale swap(s) out of {checked_swaps} checked. Aborting build (Code/1.js and Code/2-*.js were not modified):", file = sys.stderr)

        for idx, item in enumerate(stale_swaps, 1):
            print(f"{idx}. {item['file']}:{item['line']} [{item['target']}]",   file = sys.stderr)
            print(f"Missing text: {item['needle']!r}",                          file = sys.stderr)

        sys.exit(1)

    sync_code1_achievements     (os.path.join(SCRIPT_DIR, "1.js"), achievements)
    sync_code1_endings          (os.path.join(SCRIPT_DIR, "1.js"), endings)
    sync_code1_credits_tooltip  (os.path.join(SCRIPT_DIR, "1.js"), glossary)
    sync_code1_text             (os.path.join(SCRIPT_DIR, "1.js"), code1_text)

    write_code2(os.path.join(SCRIPT_DIR, "2-Yuuki.js"),     "yuuki",    y_bank, YUUKI_DEFAULT_QUESTIONS,    endings, glossary, music_tracks, social_media, YUUKI_CYOA_JS)
    write_code2(os.path.join(SCRIPT_DIR, "2-Satsuki.js"),   "satsuki",  s_bank, SATSUKI_DEFAULT_QUESTIONS,  endings, glossary, music_tracks, social_media, SATSUKI_CYOA_JS)

    assert "Common:"            not in y_bank["Q18BD"]["prompt"],           "Q18BD still has Common:"
    assert "Lone Independent:"  not in y_bank["Q18BD"]["prompt"],           "Q18BD still has Lone Independent:"
    assert "Two Independents:"  not in y_bank["Q18BD"]["prompt"],           "Q18BD still has Two Independents:"
    assert "Two Independents:"  not in y_bank["Q18BD"]["prompt_two_ind"],   "Q18BD two_ind still has Two Independents:"

    print(f"Verified {checked_swaps} swaps with no stales")
    print(f"Parsed {len(glossary)} glossary entries, {len(endings)} endings, {len(music_tracks)} music tracks, {len(social_media)} tweets, and {len(achievements)} achievements")
    print(f"Yuuki   : {len(y_bank)} questions, Code/2-Yuuki.js")
    print(f"Satsuki : {len(s_bank)} questions, Code/2-Satsuki.js")