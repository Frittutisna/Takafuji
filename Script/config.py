import os

ROOT        = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TEXT_DIR    = os.path.join(ROOT, "Text")
SCRIPT_DIR  = os.path.join(ROOT, "Code")

ISSUES = [
    {
        "pk"            : 501,
        "key"           : "Clubs",
        "name"          : "Clubs",
        "description"   : "Preserve and expand all student clubs or enforce strict ROI-based audits and dissolutions",
        "stances"       : ["Expand Budgets", "Protect Clubs", "Moderate Protection", "Balanced Oversight", "Targeted Audits", "Strict Reform", "Full Purge"],
    }, {
        "pk"            : 502,
        "key"           : "FinAid",
        "name"          : "FinAid",
        "description"   : "Dismantle institutional classism and protect FinAid grants or convert non-performing grants into interest-bearing loans",
        "stances"       : ["Full Reform", "Strong Reform", "Protect Grants", "Pragmatic Oversight", "Conditional Waivers", "Partial Conversion", "Full Conversion"],
    }, {
        "pk"            : 503,
        "key"           : "Gov",
        "name"          : "Governance",
        "description"   : "Grassroots Independent reform challenging the Big Three vs. Institutional order from the Big Three",
        "stances"       : ["Full Grassroots", "Independent Outsider", "Cautious Reformer", "Pragmatic Balance", "Institutional Cooperation", "Status Quo", "Unchecked Authority"],
    }, {
        "pk"            : 504,
        "key"           : "Econ",
        "name"          : "Economy",
        "description"   : "Repealing the 80% Rule and opening vendor contracts to competitive bidding versus maintaining regulated vendor orthodoxy and strict ledgers",
        "stances"       : ["Full Reform", "Open Bidding", "Flexible Purchasing", "Balanced Realism", "Fiscal Prudence", "Preserve Contracts", "Strict Control"],
    }, {
        "pk"            : 505,
        "key"           : "Optics",
        "name"          : "Optics",
        "description"   : "Warm, personal grassroots sincerity vs. polished, data-driven technocratic professionalism",
        "stances"       : ["Raw Heart", "Personal Appeal", "Warm Sincerity", "Balanced Statesmanship", "Disciplined Professionalism", "Formal Poise", "Cold Precision"],
    },
]

ISSUE_KEY_TO_PK = {i["key"]: i["pk"] for i in ISSUES}

# PK, Abbreviation, Name, Students, Clubs, FinAid, Gov, Econ, Optics, Weights, Poll Closing Time, (Label Col, Label Row)
PRECINCTS = [
    (101, "Y1", "1st-Year Wing",            463, -0.2, -0.1, -0.2,  0.0, -0.2, (1.0, 0.9, 1.0, 0.8, 1.3),  30, (13.5,  8.5)),
    (102, "Y2", "2nd-Year Wing",            447, -0.3,  0.0, -0.1,  0.0, -0.2, (1.1, 0.9, 1.0, 0.9, 1.1),  40, ( 9.0, 11.5)),
    (103, "Y3", "3rd-Year Wing",            438,  0.3,  0.2,  0.4,  0.3,  0.4, (1.0, 0.8, 1.1, 1.1, 1.2),  50, (16.2, 11.4)),
    (104, "LB", "Library",                  342,  0.6,  0.2,  0.4,  0.6,  0.7, (1.1, 0.8, 1.0, 1.3, 1.4),  60, ( 9.5,  6.5)),
    (105, "AH", "Arts and Hobbies Wing",    359, -0.9, -0.3, -0.7, -0.6, -0.6, (1.6, 1.0, 1.3, 1.2, 1.1),  20, ( 1.5,  2.5)),
    (106, "CA", "Cultural Annex",           314, -0.5, -0.2, -0.2, -0.3, -0.1, (1.4, 0.9, 1.0, 1.0, 1.0),  70, ( 5.5,  2.5)),
    (107, "MH", "Main Hall",                412, -0.1,  0.0,  0.0,  0.0,  0.0, (1.1, 1.1, 1.1, 1.0, 1.3), 100, (16.5,  5.5)),
    (108, "CN", "Main Canteen",             389, -0.2, -0.1, -0.2, -0.1, -0.3, (1.1, 1.0, 1.0, 1.2, 1.1),  80, (18.0,  8.5)),
    (109, "AF", "Athletic Field",           364,  0.2,  0.5,  0.2, -0.1,  0.1, (1.4, 1.2, 0.9, 1.0, 0.9),  90, (10.0,  2.0)),
    (110, "GY", "Gymnasium",                287,  0.4,  0.4,  0.5,  0.2,  0.4, (1.3, 1.1, 1.1, 0.9, 1.0), 110, (17.5,  1.5)),
    (111, "TR", "Treasury HQ",              243,  0.9,  0.6,  0.9,  0.9,  0.9, (1.3, 1.0, 1.4, 1.5, 1.3), 120, (22.5, 10.5)),
    (112, "GA", "General Affairs HQ",       261, -0.5,  0.3,  0.5, -0.4, -0.2, (1.2, 1.1, 1.4, 1.2, 0.9), 130, (19.0, 14.6)),
    (113, "SC", "Security HQ",              194,  0.2,  0.3,  0.9,  0.6,  0.6, (0.9, 1.0, 1.6, 1.2, 1.1), 140, ( 6.5,  8.5)),
    (114, "AS", "Asougi Office",            146,  0.0, -0.2, -0.3,  0.0,  0.2, (0.9, 1.0, 1.2, 0.9, 1.6),  70, ( 3.5,  7.5)),
    (115, "FA", "FinAid Office",            291, -0.3, -1.0, -0.6, -0.4, -0.4, (1.0, 1.8, 1.3, 1.1, 0.9), 150, ( 9.0, 15.0)),
    (116, "TK", "Takos",                    308, -0.2,  0.0,  0.1,  0.7,  0.0, (1.0, 0.8, 0.9, 1.7, 0.9), 100, ( 3.5, 13.5)),
    (117, "MS", "Metro Station",            436, -0.1, -0.1, -0.1, -0.1, -0.2, (1.1, 1.1, 1.1, 1.1, 1.1), 160, ( 1.0,  9.0)),
    (118, "MD", "Men's Dormitory",          154,  0.0, -0.1,  0.1,  0.1,  0.1, (1.0, 1.0, 1.0, 0.9, 1.3), 130, (22.5,  2.0)),
    (119, "WD", "Women's Dormitory",        152, -0.3, -0.3, -0.1, -0.1, -0.3, (1.1, 1.2, 1.0, 0.9, 1.3), 135, (22.0,  5.5)),
]

# 24-by-16 interlocking campus partition
CAMPUS_GRID = [
    "AH AH AH CA CA CA CA AF AF AF AF AF AF AF AF AF GY GY GY GY GY MD MD MD".split(),
    "AH AH AH CA CA CA CA AF AF AF AF AF AF AF AF AF GY GY GY GY GY MD MD MD".split(),
    "AH AH AH CA CA CA CA AF AF AF AF AF AF AF AF AF GY GY GY GY GY MD MD MD".split(),
    "AH AH AH AH CA CA CA AF AF AF AF AF AF AF AF AF GY GY GY MH MD MD MD MD".split(),
    "AH AH AH AH CA CA CA AF AF AF AF AF AF MH MH MH MH MH MH MH WD WD WD WD".split(),
    "MS MS AH AH AH LB LB LB LB LB LB LB LB MH MH MH MH MH MH MH WD WD WD WD".split(),
    "MS MS AS AS AS LB LB LB LB LB LB LB LB MH MH MH MH MH MH MH WD WD WD WD".split(),
    "MS MS AS AS AS SC SC SC LB LB LB Y1 Y1 Y1 Y1 Y1 CN CN CN CN CN TR TR TR".split(),
    "MS MS AS AS AS SC SC SC Y1 Y1 Y1 Y1 Y1 Y1 Y1 Y1 CN CN CN CN CN TR TR TR".split(),
    "MS MS SC SC SC SC SC SC Y1 Y1 Y1 Y1 Y1 Y1 Y1 Y1 CN CN CN CN TR TR TR TR".split(),
    "MS MS SC SC SC Y2 Y2 Y2 Y2 Y2 Y2 Y2 Y2 Y3 Y3 Y3 Y3 Y3 Y3 Y3 TR TR TR TR".split(),
    "MS MS TK TK TK Y2 Y2 Y2 Y2 Y2 Y2 Y2 Y2 Y3 Y3 Y3 Y3 Y3 Y3 Y3 TR TR TR TR".split(),
    "MS MS TK TK TK Y2 Y2 Y2 Y2 Y2 Y2 Y2 Y2 Y3 Y3 Y3 Y3 Y3 Y3 GA GA TR TR TR".split(),
    "TK TK TK TK TK FA FA Y2 Y2 Y2 Y2 FA FA Y3 Y3 Y3 GA GA GA GA GA GA GA GA".split(),
    "TK TK TK TK TK FA FA FA FA FA FA FA FA GA GA GA GA GA GA GA GA GA GA GA".split(),
    "TK TK TK TK TK FA FA FA FA FA FA FA FA GA GA GA GA GA GA GA GA GA GA GA".split(),
]

assert sum(p[3] for p in PRECINCTS) == 6000, "[!] Precinct students must sum to 6,000"

CANDIDATE_ISSUES = {
    1001: (-0.75, -0.30, -0.60, -0.30, -0.70), # Yuuki
    1002: ( 0.85,  0.80,  0.75,  0.85,  0.85), # Satsuki
    1003: (-0.60,  0.25,  0.40, -0.45, -0.20), # Moheiji
    1004: (-0.20, -0.10, -0.50,  0.10,  0.20), # Ayame
    1005: (-0.40, -0.10, -0.70, -0.20, -0.50), # Other Independents
}

RUNNING_MATE_ISSUES = {
    2001: (-0.90, -0.30, -0.70, -0.30, -0.80), # CRC
    2002: ( 0.90,  0.80,  0.85,  0.90,  0.90), # Functional Groups
    2003: (-0.50,  0.40,  0.60, -0.50, -0.10), # General Affairs
    2011: (-0.95, -0.35, -0.75, -0.35, -0.85), # Yuuki / Chisato
    2012: (-0.65, -0.30, -0.35,  0.25,  0.45), # Yuuki / Mifuyu
    2013: (-0.80, -0.40, -0.85, -0.45, -0.30), # Yuuki / Non-chan
    2014: (-0.85, -0.25, -0.55, -0.20, -0.75), # Yuuki / Oboro
    2021: ( 0.95,  0.85,  0.90,  0.95,  0.90), # Satsuki / Ami
    2022: ( 0.35, -0.85,  0.30,  0.15, -0.55), # Satsuki / Kotone
    2023: (-0.80,  0.35,  0.40,  0.30, -0.40), # Satsuki / Saki
    2024: ( 0.85,  0.70,  0.85,  0.90,  0.75), # Satsuki / Temari
}

VP_ROSTER = {
    "yuuki": [
        {
            "pk"            : 2011,
            "key"           : "Chisato",
            "first_name"    : "Sumiyoshi",
            "last_name"     : "Chisato",
            "party"         : "Independent",
            "state"         : "CRC",
            "image_file"    : "Chisato.webp",
            "has_portrait"  : True,
            "state_mults"   : {105: 0.08, 106: 0.05, 119: 0.04},
            "stat_effects"  : {},
        }, {
            "pk"            : 2012,
            "key"           : "Mifuyu",
            "first_name"    : "Kiba",
            "last_name"     : "Mifuyu",
            "party"         : "Independent",
            "state"         : "CRC",
            "image_file"    : "Mifuyu.webp",
            "has_portrait"  : True,
            "state_mults"   : {104: 0.08, 114: 0.06, 103: 0.04},
            "stat_effects"  : {},
        }, {
            "pk"            : 2013,
            "key"           : "Non-chan",
            "first_name"    : "Edagawa",
            "last_name"     : "Nozomi",
            "party"         : "Independent",
            "state"         : "CRC",
            "image_file"    : "Non-chan.webp",
            "has_portrait"  : True,
            "state_mults"   : {103: 0.08, 106: 0.06, 105: 0.05},
            "stat_effects"  : {},
        }, {
            "pk"            : 2014,
            "key"           : "Oboro",
            "first_name"    : "Yumeshima",
            "last_name"     : "Oboro",
            "party"         : "Independent",
            "state"         : "CRC",
            "image_file"    : "Oboro.webp",
            "has_portrait"  : True,
            "state_mults"   : {101: 0.08, 108: 0.05, 117: 0.04},
            "stat_effects"  : {},
        },
    ],

    "satsuki": [
        {
            "pk"            : 2021,
            "key"           : "Ami",
            "first_name"    : "Tomoshita",
            "last_name"     : "Ami",
            "party"         : "Functional Groups",
            "state"         : "Treasury",
            "image_file"    : "Ami.png",
            "has_portrait"  : True,
            "state_mults"   : {111: 0.03, 104: 0.02, 105: -0.04},
            "stat_effects"  : {},
        }, {
            "pk"            : 2022,
            "key"           : "Kotone",
            "first_name"    : "Fujita",
            "last_name"     : "Kotone",
            "party"         : "Functional Groups",
            "state"         : "FinAid",
            "image_file"    : "Kotone.png",
            "has_portrait"  : True,
            "state_mults"   : {115: 0.14, 119: 0.06, 117: 0.04},
            "stat_effects"  : {"FinAid": -2},
        }, {
            "pk"            : 2023,
            "key"           : "Saki",
            "first_name"    : "Hanami",
            "last_name"     : "Saki",
            "party"         : "Functional Groups",
            "state"         : "Athletic Field",
            "image_file"    : "Saki.png",
            "has_portrait"  : True,
            "state_mults"   : {105: 0.12, 106: 0.08, 109: 0.08, 110: 0.06},
            "stat_effects"  : {"Clubs": -2},
        }, {
            "pk"            : 2024,
            "key"           : "Temari",
            "first_name"    : "Tsukimura",
            "last_name"     : "Temari",
            "party"         : "Functional Groups",
            "state"         : "Treasury",
            "image_file"    : "Temari.png",
            "has_portrait"  : True,
            "state_mults"   : {111: 0.10, 104: 0.07, 103: 0.06, 118: 0.04},
            "stat_effects"  : {"Conservatives": 2},
        },
    ],
}

IMAGE_BASE_URL  = "https://raw.githubusercontent.com/Frittutisna/Takafuji/main/Image"
IMAGE_DIR       = os.path.join(ROOT, "Image")

GLOSSARY_IMAGE_TERMS = {
    "Ai",
    "Ami",
    "Ariake",
    "Chisato",
    "Hazuki",
    "Hidaka",
    "Isara",
    "Kii",
    "Kotone",
    "Michiru",
    "Mifuyu",
    "Moheiji",
    "Mouri",
    "Non-chan",
    "Oboro",
    "Reiji",
    "Saki",
    "Satsuki",
    "Temari",
    "Yuuki"
}

STAT_BOARD_LAYOUT = {
    "yuuki": {
        "left"  : ["Poise", "Budget", "CRC", "Mouri", "Moheiji"],
        "right" : ["Chisato", "Isara", "Michiru", "Mifuyu", "Satsuki"],
    },

    "satsuki": {
        "left"  : ["Poise", "Conservatives", "Clubs", "FinAid", "Staff"],
        "right" : ["Ami", "Hazuki", "Yuuki", "Mouri", "Moheiji"],
    },
}

CHARACTER_COLOR_HEX = {"yuuki": "#d4882a", "satsuki": "#326496"}
MUSIC_BASE_URL      = "https://raw.githubusercontent.com/Frittutisna/Takafuji/main/Music"
ELECTION_MUSIC_URL  = f"{MUSIC_BASE_URL}/21.mp3"
ENDING_MUSIC_URL    = f"{MUSIC_BASE_URL}/22.mp3"
EFFECT_BASE_URL     = f"{MUSIC_BASE_URL}/Effect"
CHIME_SFX_URL       = f"{EFFECT_BASE_URL}/Chime.mp3"
STINGER_SFX_URL     = f"{EFFECT_BASE_URL}/Stinger.mp3"

MUSIC_PLAYLISTS = [
    {"id": "flashback", "name": "Flashback",    "min": 1,   "max": 20},
    {"id": "koichoco",  "name": "KoiChoco",     "min": 23,  "max": 51},
    {"id": "artist",    "name": "Artist",       "min": 52,  "max": 69},
]

YUUKI_DEFAULT_QUESTIONS = [
    "Q01",
    "Q02",
    "Q03",
    "Q04",
    "Q05",
    "Q06",
    "Q07",
    "Q08",
    "Q09B",
    "Q09-2B",
    "Q10BC",
    "Q11",
    "Q12",
    "Q13BCD",
    "Q14BCD",
    "Q15",
    "Q16",
    "Q17",
    "Q18BD",
    "Q19BD",
    "Q20",
    "Q21",
    "Q22",
    "Q23",
    "Q24",
    "Q25",
    "Q26",
    "Q27",
    "Q28",
    "Q29",
    "Q30V",
    "Q30P",
    "Q31BCD",
    "Q32",
    "Q33BCD",
    "Q34ABCD",
    "Q34(-1ABCD/E)",
    "Q35",
    "Q36ABCD",
    "Q37ABCD",
    "Q38ABCD",
]

SATSUKI_DEFAULT_QUESTIONS = [
    "Q01",
    "Q02",
    "Q03",
    "Q04",
    "Q05",
    "Q06",
    "Q07",
    "Q08",
    "Q09",
    "Q10",
    "Q11",
    "Q12",
    "Q13",
    "Q14",
    "Q15V",
    "Q15P",
    "Q16",
    "Q17",
    "Q18",
    "Q18-1",
    "Q19",
    "Q20",
    "Q21",
    "Q22",
    "Q23",
]