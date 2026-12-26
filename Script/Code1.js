campaignTrail_temp.global_parameter_json = [{
    "model"     : "campaign_trail.global_parameter",
    "pk"        : 1,
    "fields"    : {
        "vote_variable"             : 1.125,
        "max_swing"                 : 0.12,
        "start_point"               : 0.94,
        "candidate_issue_weight"    : 10,
        "running_mate_issue_weight" : 3,
        "issue_stance_1_max"        : -0.71,
        "issue_stance_2_max"        : -0.3,
        "issue_stance_3_max"        : -0.125,
        "issue_stance_4_max"        : 0.125,
        "issue_stance_5_max"        : 0.3,
        "issue_stance_6_max"        : 0.71,
        "global_variance"           : 0.01,
        "state_variance"            : 0.005,
        "question_count"            : 40,
        "default_map_color_hex"     : "#C9C9C9",
        "no_state_map_color_hex"    : "#999999"
    }
}]

campaignTrail_temp.election_json = [{
    "model"     : "campaign_trail.election",
    "pk"        : 20,
    "fields"    : {
        "year"                          : 2016,
        "display_year"                  : "2010TK",
        "site_description"              : "<div style=\"text-align: justify; line-height: 1.5; padding: 2px 4px;\"><p style=\"margin: 0 0 8px 0;\"><span style=\"float: left; font-weight: 700; font-size: 3.3em; line-height: 0.78; margin: 2px 6px 0 0; color: #006464;\">T</span><b>akafuji Academy</b> is no ordinary high school. Six thousand students move through its sprawling wings, dormitories, and Metro Station every morning—governed not by faculty memos, but by a Student Council that commands real departmental budgets, vendor contracts, club charters, and financial aid. For years, that machinery has been divided among the Big Three: General Affairs, Treasury, and Security.</p><p style=\"margin: 0 0 8px 0;\">Now, in the autumn of 2010, the Oosawa Scandal has shattered Security's grip on the presidency and blown the election wide open. From Treasury HQ, <b>Shinonome Satsuki</b> steps forward with cold ledgers and a sweeping Club Reform Plan designed to audit—and dissolve—every non-performing club on campus. Across the quad, masked populist <b>Tatsumi Moheiji</b> rallies General Affairs' vast ground game to defend student traditions and claim the top seat for himself.</p><p style=\"margin: 0;\">Caught in the crossfire is the humble Culinary Research Club—and an ordinary second-year student named <b>Oojima Yuuki</b>, pushed into a chaotic Primary where surviving the 10% threshold alone would make campus history. Whether you seek to protect what you love or bring ironclad order to Takafuji, the campaign starts now.</p></div>",
        "summary"                       : "The 2010 Takafuji Academy Student Council Presidential Election pits entrenched political machines against administrative overhauls and grassroots revolts.\nThe winner holds executive authority over departmental allocations, club permits, vendor contracts, and student welfare policies for 6,000 students.\nWith the incumbent Security-led administration heavily compromised in the wake of the Oosawa Scandal, the race has blown wide open:\n<ul>\n<li><strong>Oojima Yuuki</strong> must clear the 10% Primary threshold if he wants a chance to save the CRC while surviving the fierce oligopoly of the Big Three.</li>\n<li><strong>Shinonome Satsuki</strong> must maintain fiscal authority while carefully softening her cold, technocratic image to avoid alienating moderate voters.</li>\n<li><strong>Tatsumi Moheiji</strong> must leverage General Affairs' sprawling ground game and populist appeal to rally students against club reforms and close the polling gap to Satsuki.</li>\n</ul>",
        "image_url"                     : "https://file.garden/agPr6wzKlhVH5W33/TCT/Image/Election.png",
        "winning_electoral_vote_number" : 3001,
        "advisor_url"                   : "https://file.garden/agPr6wzKlhVH5W33/TCT/Image/Advisor.jpg",
        "recommended_reading"           : "<p><a href=\"https://vndb.org/v4028\" target=\"_blank\" rel=\"noopener noreferrer\">Koi to Senkyo to Chocolate (Love, Election, and Chocolate) — Visual Novel</a></p>",
        "has_visits"                    : 1,
        "no_electoral_majority_image"   : "https://file.garden/agPr6wzKlhVH5W33/TCT/Image/Election.png"
    }
}]

campaignTrail_temp.temp_election_list = [{
    "id"            : 20,
    "year"          : 2016,
    "is_premium"    : 0,
    "display_year"  : "2010TK"
}]

campaignTrail_temp.credits              = "@Frittutisna with coding/English assistance by Gemini"
campaignTrail_temp.recommended_reading  = "<p><a href=\"https://vndb.org/v4028\" target=\"_blank\" rel=\"noopener noreferrer\">Koi to Senkyo to Chocolate (Love, Election, and Chocolate) — Visual Novel</a></p>"

campaignTrail_temp.difficulty_level_json = [{
    "model"     : "campaign_trail.difficulty_level",
    "pk"        : 1,
    "fields"    : {
        "name"          : "Very Easy",
        "multiplier"    : 1.2
    }
}, {
    "model"     : "campaign_trail.difficulty_level",
    "pk"        : 2,
    "fields"    : {
        "name"          : "Easy",
        "multiplier"    : 1.1
    }
}, {
    "model"     : "campaign_trail.difficulty_level",
    "pk"        : 3,
    "fields"    : {
        "name"          : "Medium",
        "multiplier"    : 1
    }
}, {
    "model"     : "campaign_trail.difficulty_level",
    "pk"        : 4,
    "fields"    : {
        "name"          : "Hard",
        "multiplier"    : 0.9
    }
}, {
    "model"     : "campaign_trail.difficulty_level",
    "pk"        : 5,
    "fields"    : {
        "name"          : "Very Hard",
        "multiplier"    : 0.8
}}]

campaignTrail_temp.candidate_json = [{
    "model"     : "campaign_trail.candidate",
    "pk"        : 1001,
    "fields"    : {
        "first_name"                    : "Oojima",
        "last_name"                     : "Yuuki",
        "election"                      : 20,
        "party"                         : "Independent",
        "state"                         : "CRC",
        "priority"                      : 1,
        "description"                   : "An ordinary second-year student and member of the Culinary Research Club, Yuuki initially had no interest in campus politics—preferring to spend his after-school hours tasting gourmet snacks and baking his signature Oojima Rolls alongside his closest friends. His peaceful life is completely shattered when Satsuki’s Club Reform Plan places the humble CRC at the top of the administrative chopping block. Thrust into the spotlight by his fiercely protective campaign manager, Chisato, Yuuki mounts a potentially-historic Independent run for Student Council President to save his club's home on campus. As an Independent candidate, his campaign may range from a desperate, single-issue defense of club life to a sweeping grassroots movement that challenges the academy's entrenched political machines. Grounded by his sincerity and unyielding integrity, Yuuki’s campaign may force the entire political establishment to answer to regular students. Before all of that, however, he must survive the chaotic free-for-all that is the Primary. If he manages to do so, he'll be the first since 2003.",
        "color_hex"                     : "#d4882a",
        "secondary_color_hex"           : null,
        "is_active"                     : 1,
        "image_url"                     : "https://file.garden/agPr6wzKlhVH5W33/TCT/Image/Yuuki.webp",
        "electoral_victory_message"     : "",
        "electoral_loss_message"        : "",
        "no_electoral_majority_message" : "",
        "description_as_running_mate"   : null,
        "candidate_score"               : 1,
        "running_mate"                  : false
    }
}, {
    "model"     : "campaign_trail.candidate",
    "pk"        : 1002,
    "fields"    : {
        "first_name"                    : "Shinonome",
        "last_name"                     : "Satsuki",
        "election"                      : 20,
        "party"                         : "Functional Groups",
        "state"                         : "Treasury",
        "priority"                      : 1,
        "description"                   : "The immaculate Head Treasurer and consensus front-runner in this election, Satsuki is widely respected for her brilliant mind, unwavering composure, and strict adherence to administrative law. She governs the student body through cold numerical data and fiscal discipline, making her flagship Club Reform Plan the central pillar of her presidential manifesto. Driven by a desire to guarantee long-term institutional stability, Satsuki’s platform seeks to enforce rigorous financial audits that will defund or outright dissolve non-performing, bloated, or non-essential student organizations. Her uncompromising technocracy expands into social policy with a controversial proposal to convert non-performing FinAid grants into interest-bearing student loans to eliminate budget leaks and enforce personal accountability. Beneath her formidable public exterior as the Queen of the Treasury, Satsuki must constantly navigate relentless press scrutiny from Asougi reporters, internal campaign friction, and deep personal turmoil surrounding her strained relationship with her half-sister, Hazuki.",
        "color_hex"                     : "#326496",
        "secondary_color_hex"           : null,
        "is_active"                     : 1,
        "image_url"                     : "https://file.garden/agPr6wzKlhVH5W33/TCT/Image/Satsuki.webp",
        "electoral_victory_message"     : "",
        "electoral_loss_message"        : "",
        "no_electoral_majority_message" : "",
        "description_as_running_mate"   : null,
        "candidate_score"               : 1,
        "running_mate"                  : false
    }
}, {
    "model"     : "campaign_trail.candidate",
    "pk"        : 1003,
    "fields"    : {
        "first_name"                    : "Tatsumi",
        "last_name"                     : "Moheiji",
        "election"                      : 20,
        "party"                         : "Populist",
        "state"                         : "General Affairs",
        "priority"                      : 1,
        "description"                   : "Head of General Affairs and instantly recognizable across campus by the eccentric, unmoving mask he wears at all times, Tatsumi Moheiji—derisively dubbed \"That Guy\" by critics—is a master of populist appeal and political strategy. Positioning himself as a warm, approachable champion of the average student, Moheiji presents a lively, accessible counterweight to Satsuki's cold corporate austerity and her controversial Club Reform Plan. Commanding General Affairs' sprawling organizational apparatus across campus logistics, maintenance oversight, and student work programs, he enters the race with a formidable ground game and deep institutional reach among Takafuji's 6,000 students. With Security unable to publicly field a candidate in the wake of the Oosawa Scandal, Moheiji stands as the clear challenger against Treasury's dominance—promising to defend student life and club traditions while shrewdly maneuvering behind his colorful facade to claim the Student Council Presidency. He trails Satsuki in the polling by some margin, so he has his work cut out for him.",
        "color_hex"                     : "#c83232",
        "secondary_color_hex"           : null,
        "is_active"                     : 1,
        "image_url"                     : "https://file.garden/agPr6wzKlhVH5W33/TCT/Image/Moheiji.webp",
        "electoral_victory_message"     : "",
        "electoral_loss_message"        : "",
        "no_electoral_majority_message" : "",
        "description_as_running_mate"   : null,
        "candidate_score"               : 1,
        "running_mate"                  : false
    }
}, {
    "model"     : "campaign_trail.candidate",
    "pk"        : 1004,
    "fields"    : {
        "first_name"                    : "Shirakawa",
        "last_name"                     : "Ayame",
        "election"                      : 20,
        "party"                         : "Independent",
        "state"                         : "Katagiri Faction",
        "priority"                      : 1,
        "description"                   : "",
        "color_hex"                     : "#4a3b5c",
        "secondary_color_hex"           : null,
        "is_active"                     : 0,
        "image_url"                     : "",
        "electoral_victory_message"     : "",
        "electoral_loss_message"        : "",
        "no_electoral_majority_message" : "",
        "description_as_running_mate"   : null,
        "candidate_score"               : 1,
        "running_mate"                  : false
    }
}, {
    "model"     : "campaign_trail.candidate",
    "pk"        : 1005,
    "fields"    : {
        "first_name"                    : "Other",
        "last_name"                     : "Independents",
        "election"                      : 20,
        "party"                         : "Independent",
        "state"                         : "Various",
        "priority"                      : 1,
        "description"                   : "",
        "color_hex"                     : "#808080",
        "secondary_color_hex"           : null,
        "is_active"                     : 0,
        "image_url"                     : "",
        "electoral_victory_message"     : "",
        "electoral_loss_message"        : "",
        "no_electoral_majority_message" : "",
        "description_as_running_mate"   : null,
        "candidate_score"               : 1,
        "running_mate"                  : false
    }
}, {
    "model"     : "campaign_trail.candidate",
    "pk"        : 2001,
    "fields"    : {
        "first_name"                    : "",
        "last_name"                     : "CRC",
        "election"                      : 20,
        "party"                         : "Independent",
        "state"                         : "CRC",
        "priority"                      : 1,
        "description"                   : "",
        "color_hex"                     : "#d4882a",
        "secondary_color_hex"           : null,
        "is_active"                     : 0,
        "image_url"                     : "https://file.garden/agPr6wzKlhVH5W33/TCT/Image/Logo-Yuuki.png",
        "electoral_victory_message"     : "",
        "electoral_loss_message"        : "",
        "no_electoral_majority_message" : "",
        "description_as_running_mate"   : "Yuuki's devoted childhood friend, fiery manager of the CRC, and Campaign Manager for the Oojima ticket. Driven by a fierce, protective love for her club, Chisato acts as the emotional anchor and tireless organizer of the grassroots campaign—though her intense passion can also make her a target for rival political sabotage.",
        "candidate_score"               : 1,
        "running_mate"                  : true
    }
}, {
    "model"     : "campaign_trail.candidate",
    "pk"        : 2002,
    "fields"    : {
        "first_name"                    : "",
        "last_name"                     : "Functional Groups",
        "election"                      : 20,
        "party"                         : "Functional Groups",
        "state"                         : "Treasury",
        "priority"                      : 1,
        "description"                   : "",
        "color_hex"                     : "#326496",
        "secondary_color_hex"           : null,
        "is_active"                     : 0,
        "image_url"                     : "https://file.garden/agPr6wzKlhVH5W33/TCT/Image/Logo-Satsuki.png",
        "electoral_victory_message"     : "",
        "electoral_loss_message"        : "",
        "no_electoral_majority_message" : "",
        "description_as_running_mate"   : "Satsuki's disciplined cadre of senior Treasury auditors, policy analysts, and campaign strategists. Armed with ironclad ledgers and formidable institutional reach, they keep the Shinonome machine running like clockwork—though their rigid traditionalism can clash sharply with Satsuki's personal life.",
        "candidate_score"               : 1,
        "running_mate"                  : true
    }
}, {
    "model"     : "campaign_trail.candidate",
    "pk"        : 2003,
    "fields"    : {
        "first_name"                    : "General Affairs",
        "last_name"                     : "Lieutenants",
        "election"                      : 20,
        "party"                         : "Populist",
        "state"                         : "General Affairs",
        "priority"                      : 1,
        "description"                   : "",
        "color_hex"                     : "#c83232",
        "secondary_color_hex"           : null,
        "is_active"                     : 0,
        "image_url"                     : "",
        "electoral_victory_message"     : "",
        "electoral_loss_message"        : "",
        "no_electoral_majority_message" : "",
        "description_as_running_mate"   : "Moheiji's well-oiled political machine of marshals, PR spinners, and backroom fixers.",
        "candidate_score"               : 1,
        "running_mate"                  : true
    }
}]

campaignTrail_temp.running_mate_json = [{
    "model"     : "campaign_trail.running_mate",
    "pk"        : 1,
    "fields"    : {
        "candidate"     : 1001,
        "running_mate"  : 2001
    }
}, {
    "model"     : "campaign_trail.running_mate",
    "pk"        : 2,
    "fields"    : {
        "candidate"     : 1002,
        "running_mate"  : 2002
    }
}, {
    "model"     : "campaign_trail.running_mate",
    "pk"        : 3,
    "fields"    : {
        "candidate"     : 1003,
        "running_mate"  : 2003
    }
}]

campaignTrail_temp.opponents_default_json = [{
    "election"      : 20,
    "candidates"    : [1001, 1002, 1003, 1004, 1005]
}]

campaignTrail_temp.opponents_weighted_json = [{
    "election"      : 20,
    "candidates"    : [1001, 1002, 1003, 1004, 1005]
}]

campaignTrail_temp.modBoxTheme = {
    "header_color"                  : "#005959",
    "header_text_color"             : "#ffffff",
    "description_text_color"        : "#142828",
    "description_background_color"  : "#f2f8f8",
    "main_color"                    : "#004d4d",
    "secondary_color"               : "#006464",
    "secondary_hover_color"         : "#007777",
    "ui_text_color"                 : "#ffffff",
    "image_border"                  : "2px solid #006464",
    "scrollbar_color"               : "#5f9696 #003e3e",
    "scrollbar_width"               : "thin"
};

campaignTrail_temp.achievements = {
    "2AM Intruder": {
        "image": "https://file.garden/agPr6wzKlhVH5W33/TCT/Image/Satsuki.webp",
        "description": "Hand Yuuki to the dorm monitors"
    },
    "Amendment Powers": {
        "image": "https://file.garden/agPr6wzKlhVH5W33/TCT/Image/Election.png",
        "description": "Win with at least two-thirds of the popular vote"
    },
    "Behind Enemy Lines": {
        "image": "https://file.garden/agPr6wzKlhVH5W33/TCT/Image/Yuuki.webp",
        "description": "Carry the Treasury HQ"
    },
    "Biting the Hand": {
        "image": "https://file.garden/agPr6wzKlhVH5W33/TCT/Image/Yuuki.webp",
        "description": "Burn the bridge with Mouri"
    },
    "Clean Sweep": {
        "image": "https://file.garden/agPr6wzKlhVH5W33/TCT/Image/Election.png",
        "description": "Carry all 18 precincts"
    },
    "Degree in Marketing": {
        "image": "https://file.garden/agPr6wzKlhVH5W33/TCT/Image/Satsuki.webp",
        "description": "Approve the gratuitous cover"
    },
    "Den of Traitors": {
        "image": "https://file.garden/agPr6wzKlhVH5W33/TCT/Image/Satsuki.webp",
        "description": "Lose the Treasury HQ"
    },
    "Election Newbie": {
        "image": "https://file.garden/agPr6wzKlhVH5W33/TCT/Image/Election.png",
        "description": "Lose on Very Easy difficulty"
    },
    "Four-Fifths Clause": {
        "image": "https://file.garden/agPr6wzKlhVH5W33/TCT/Image/Yuuki.webp",
        "description": "Don't back down from the 80% Rule repeal and win the Presidency"
    },
    "Frenzy MAX": {
        "image": "https://file.garden/agPr6wzKlhVH5W33/TCT/Image/Election.png",
        "description": "Break the Primary so hard that the Runoff refuses to load"
    },
    "Heart of the Hobbyists": {
        "image": "https://file.garden/agPr6wzKlhVH5W33/TCT/Image/Satsuki.webp",
        "description": "Carry the Arts and Hobbies Wing"
    },
    "Hope and Change": {
        "image": "https://file.garden/agPr6wzKlhVH5W33/TCT/Image/Yuuki.webp",
        "description": "Mimic Obama on the campaign trail"
    },
    "Hostile Takeover": {
        "image": "https://file.garden/agPr6wzKlhVH5W33/TCT/Image/Yuuki.webp",
        "description": "Double-cross Moheiji and win the Presidency"
    },
    "Kenkou Hoken": {
        "image": "https://file.garden/agPr6wzKlhVH5W33/TCT/Image/Yuuki.webp",
        "description": "Get slashed"
    },
    "Locked Down": {
        "image": "https://file.garden/agPr6wzKlhVH5W33/TCT/Image/Yuuki.webp",
        "description": "Get pulled deeper into Mouri's machine than you intended"
    },
    "Long-Form Audit": {
        "image": "https://file.garden/agPr6wzKlhVH5W33/TCT/Image/Election.png",
        "description": "Roast the birther conspiracy with an audit joke"
    },
    "Offensive Coordinator": {
        "image": "https://file.garden/agPr6wzKlhVH5W33/TCT/Image/Yuuki.webp",
        "description": "Make Moheiji talk like one"
    },
    "Past the Line": {
        "image": "https://file.garden/agPr6wzKlhVH5W33/TCT/Image/Yuuki.webp",
        "description": "Clear the Primary threshold"
    },
    "Queen of Hearts": {
        "image": "https://file.garden/agPr6wzKlhVH5W33/TCT/Image/Satsuki.webp",
        "description": "Admit your relationship with Yuuki on stage and win the Presidency"
    },
    "Recount Margins": {
        "image": "https://file.garden/agPr6wzKlhVH5W33/TCT/Image/Election.png",
        "description": "Win by less than 0.5%"
    },
    "Shadow Minister": {
        "image": "https://file.garden/agPr6wzKlhVH5W33/TCT/Image/Yuuki.webp",
        "description": "Unearth Takafuji's darkest secrets and win the Presidency"
    },
    "Sponsored by BetterHelp": {
        "image": "https://file.garden/agPr6wzKlhVH5W33/TCT/Image/Satsuki.webp",
        "description": "Stop Hazuki from drinking away her woes"
    },
    "Takafuji Legend": {
        "image": "https://file.garden/agPr6wzKlhVH5W33/TCT/Image/Election.png",
        "description": "Win on Very Hard difficulty"
    },
    "Twelve Thousand Yen": {
        "image": "https://file.garden/agPr6wzKlhVH5W33/TCT/Image/Yuuki.webp",
        "description": "Win on a pure grassroots campaign"
    },
    "Voluntary Audit": {
        "image": "https://file.garden/agPr6wzKlhVH5W33/TCT/Image/Satsuki.webp",
        "description": "Drop out of the race"
    },
    "Wedding Bells": {
        "image": "https://file.garden/agPr6wzKlhVH5W33/TCT/Image/Yuuki.webp",
        "description": "Get married"
    }
};

jet_data = {
    "headerColor"           : "#006464",
    "windowColor"           : "#006464",
    "containerColor"        : "#003838",
    "innerWindowColor"      : "#ffffff",
    "bannerImageUrl"        : "https://file.garden/agPr6wzKlhVH5W33/TCT/Image/Header.jpeg",
    "backgroundImageUrl"    : "https://file.garden/agPr6wzKlhVH5W33/TCT/Image/Background.png",
    "endingTextColor"       : "#FFFFFF",
    "customQuote"           : "\"It's Oo-JI-ma, not Ooshima!\"—Ooshima Yuuki, whenever people mispronounce his name",
    "gameTitle"             : "Takafuji Campaign Trail"
}

//#startcode

corrr = '\n              <h2>Takafuji Campaign Trail</h2><font id="wittyquote" size="4" color="white">"It\'s Oo-JI-ma, not Ooshima!"—Ooshima Yuuki, whenever people mispronounce his name</font>\n            ';

nct_stuff.themes[nct_stuff.selectedTheme].coloring_title        = "#005959";
nct_stuff.themes[nct_stuff.selectedTheme].coloring_window       = "#004d4d";
nct_stuff.themes[nct_stuff.selectedTheme].coloring_container    = "#003838";
nct_stuff.themes[nct_stuff.selectedTheme].banner                = jet_data.bannerImageUrl;
nct_stuff.themes[nct_stuff.selectedTheme].background            = jet_data.backgroundImageUrl;

const takafujiGameHeaderEl = document.getElementsByClassName("game_header")[0];
if (takafujiGameHeaderEl) takafujiGameHeaderEl.style.backgroundColor = nct_stuff.themes[nct_stuff.selectedTheme].coloring_title;

const takafujiGameWindowEl = document.getElementById("game_window");
if (takafujiGameWindowEl) takafujiGameWindowEl.style.backgroundColor = nct_stuff.themes[nct_stuff.selectedTheme].coloring_window;

const takafujiContainerEl = document.querySelector(".container");
if (takafujiContainerEl) takafujiContainerEl.style.backgroundColor = "#003838";

const takafujiThemeMeta = document.querySelector('meta[name="theme-color"]');
if (takafujiThemeMeta) takafujiThemeMeta.setAttribute("content", "#004d4d");

const takafujiHeaderEl = document.getElementById("header");

if (takafujiHeaderEl) {
    takafujiHeaderEl.src            = jet_data.bannerImageUrl;
    takafujiHeaderEl.style.display  = "block";
}

document.body.background = jet_data.backgroundImageUrl;

(function injectTakafujiBaseCSS() {
    if (typeof document === "undefined" || !document.head) return;
    let st = document.getElementById("takafuji_code1_css");

    if (!st) {
        st      = document.createElement("style");
        st.id   = "takafuji_code1_css";

        document.head.appendChild(st);
    }

    st.textContent = `
:root {
    --tk-deepest                : #002e2e;
    --tk-container-solid        : #003838;
    --tk-dark                   : #003e3e;
    --tk-container-top          : #004747;
    --tk-window-solid           : #004d4d;
    --tk-header-bot             : #004141;
    --tk-header-mid             : #005757;
    --tk-header-solid           : #005959;
    --tk-window-top             : #005b5b;
    --tk-modal-head-bot         : #005555;
    --tk-modal-head-top         : #007373;
    --tk-base                   : #006464;
    --tk-bright                 : #007777;
    --tk-header-top             : #007777;
    --tk-active-hover-top       : #008888;
    --tk-active-hover-bot       : #006464;
    --tk-active-hover-border    : #004747;
    --tk-scrollbar-thumb        : #4a8a8a;
    --tk-border                 : #5f9696;
    --tk-border-soft            : #a9cfcf;
    --tk-border-subtle          : #b8d6d6;
    --tk-border-dashed          : #c7dddd;
    --tk-border-row             : #dceaea;
    --tk-surface-top            : #ffffff;
    --tk-surface-bot            : #f2f8f8;
    --tk-surface-alt            : #f5fbfb;
    --tk-surface-overlay        : #f3f9f9;
    --tk-head-top               : #e6f4f4;
    --tk-head-bot               : #d2eaea;
    --tk-ach-label              : #d5ebeb;
    --tk-btn-bot                : #f4fafa;
    --tk-btn-hover              : #d9eded;
    --tk-btn-active-top         : #dcecec;
    --tk-btn-active-bot         : #edf6f6;
    --tk-hover-bg               : #eef7f7;
    --tk-checked-bg             : #dff0f0;
    --tk-select-bg              : #f4fafa;
    --tk-select-bot             : #e8f4f4;
    --tk-select-hover-bot       : #d9eded;
    --tk-select-opt-hover       : #cde9e9;
    --tk-input-focus-bg         : #f7fcfc;
    --tk-saved-item-bg          : #eaf5f5;
    --tk-ink                    : #142828;
    --tk-ink-strong             : #0b3a3a;
    --tk-ink-btn                : #0d2b2b;
    --tk-ink-checked            : #062b2b;
    --tk-ink-muted              : #3f5d5d;
    --tk-tooltip-link           : #004d4d;
    --tk-ink-light              : #d7f2f2;
    --tk-ink-light-dim          : #b4dede;
    --tk-ink-light-bright       : #e4f5f5;
    --tk-witty-quote            : #dcf4f4;
    --tk-link-hover-dark        : #b8f2f2;
    --tk-tooltip-bg             : #122828;
    --tk-tooltip-fg             : #f4fafa;
    --tk-tooltip-border         : #4aa3a3;
    --tk-map-tooltip-underline  : #8ad8d8;
    --tk-glass-bg               : rgba(0, 34, 34, 0.92);
    --tk-glass-footer           : rgba(0, 46, 46, 0.72);
    --tk-glass-track            : rgba(0, 34, 34, 0.6);
    --tk-ref-box-bg             : rgba(0, 38, 38, 0.5);
    --tk-card-border-alpha      : rgba(0, 100, 100, 0.32);
    --tk-focus-ring             : rgba(0, 100, 100, 0.22);
    --tk-btn-hover-shadow       : rgba(0, 64, 64, 0.24);
    --tk-btn-active-shadow      : rgba(0, 64, 64, 0.18);
    --tk-select-shadow          : rgba(0, 64, 64, 0.14);
    --tk-desc-inset             : rgba(0, 60, 60, 0.06);
    --tk-credits-underline      : rgba(215, 242, 242, 0.45);
    --tk-select-arrow           : url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='none' stroke='%23005555' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round' d='M2.5 4.5L6 8l3.5-3.5'/%3E%3C/svg%3E");
    --tk-select-arrow-hover     : url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='none' stroke='%23003d3d' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round' d='M2.5 4.5L6 8l3.5-3.5'/%3E%3C/svg%3E");
    --tk-tv-bg-top              : rgba(0, 32, 36, 0.96);
    --tk-tv-bg-bot              : rgba(0, 20, 24, 0.98);
    --tk-tv-border              : rgba(110, 195, 195, 0.36);
    --tk-tv-head-1              : #004e52;
    --tk-tv-head-2              : #00353a;
    --tk-tv-head-3              : #00272b;
    --tk-tv-text                : #f2fafa;
    --tk-tv-meta                : #cbe8e8;
    --tk-tv-sub                 : #9cc6c6;
    --tk-tv-avatar-bg           : #0c2628;
    --tk-tv-ticker-bg           : rgba(0, 14, 18, 0.72);
    --tk-tv-ticker-fg           : #c6e6e6;
    --tk-mp-bg-top              : rgba(0, 44, 46, 0.96);
    --tk-mp-bg-bot              : rgba(0, 26, 28, 0.98);
    --tk-mp-top-1               : rgba(0, 87, 87, 0.55);
    --tk-mp-top-2               : rgba(0, 52, 54, 0.35);
    --tk-mp-badge-bg            : rgba(0, 20, 22, 0.55);
    --tk-mp-badge-border        : rgba(110, 195, 195, 0.3);
    --tk-mp-badge-fg            : #a9dede;
    --tk-mp-eq                  : #6fd3d3;
    --tk-mp-sep                 : rgba(169, 222, 222, 0.5);
    --tk-mp-artist              : #a6d4d4;
    --tk-mp-btn-fg              : #cdeaea;
    --tk-mp-btn-hover-border    : rgba(140, 215, 215, 0.28);
    --tk-mp-btn-focus-border    : #7ee0e0;
    --tk-mp-btn-focus-ring      : rgba(126, 224, 224, 0.3);
    --tk-mp-btn-active-bg       : rgba(0, 128, 128, 0.45);
    --tk-mp-btn-active-border   : rgba(111, 211, 211, 0.55);
    --tk-mp-play-top            : #008282;
    --tk-mp-play-bot            : #005b5b;
    --tk-mp-play-border         : rgba(152, 232, 232, 0.52);
    --tk-mp-play-hover-top      : #009494;
    --tk-mp-play-hover-bot      : #006a6a;
    --tk-mp-play-hover-border   : rgba(190, 245, 245, 0.78);
    --tk-mp-time                : #a4d1d1;
    --tk-mp-buf                 : rgba(154, 224, 224, 0.26);
    --tk-mp-fill                : #4dc8c8;
    --tk-mp-thumb-bg            : #eafafa;
    --tk-font                   : "Segoe UI", "Helvetica Neue", Helvetica, Arial, sans-serif;
}

body {
    background-color        : var(--tk-deepest)                                                     !important;
    background-image        : url("https://file.garden/agPr6wzKlhVH5W33/TCT/Image/Background.png")  !important;
    background-position     : center                                                                !important;
    background-size         : cover                                                                 !important;
    background-attachment   : fixed                                                                 !important;
    font-family             : var(--tk-font)                                                        !important;
    scrollbar-color         : var(--tk-scrollbar-thumb) var(--tk-deepest);
}

body, p, div, span, a, label, td, td span, th, li, li span, h1, h2, h3, h4, button, select, input, textarea {font-family: var(--tk-font)}

.terminal-body, .terminal-input, .terminal-ghost-hint, .cts-transfer-textarea, .custom_theme_menu .hex-input,
.custom_theme_menu input[type="text"], #modloaddiv textarea, #customModEditModal textarea, #question_form .vs-inline {font-family: Consolas, Menlo, "DejaVu Sans Mono", monospace !important}

.container {
    background      : var(--tk-container-solid) !important;
    border          : 2px solid rgba(255, 255, 255, 0.22) !important;
    border-radius   : 6px !important;
    box-shadow      : none !important;
    margin          : auto !important;
    padding         : 0 !important;
    max-width       : 100% !important;
    box-sizing      : border-box !important;
}

.menu_bar_login, .container > br, .content_single > br {display: none !important}

#header {
    display         : block !important;
    width           : 100% !important;
    max-width       : 100% !important;
    height          : auto !important;
    object-fit      : cover !important;
    border-bottom   : 2px solid rgba(255, 255, 255, 0.25) !important;
    border-radius   : 4px 4px 0 0 !important;
}

.content_box {
    margin  : 0 !important;
    padding : 0 !important;
}

.content_single {
    border      : none                  !important;
    padding     : 0.55em 0.75em 0.45em  !important;
    box-sizing  : border-box            !important;
}

#announcement {
    background      : var(--tk-surface-bot)     !important;
    border-bottom   : 2px solid var(--tk-base)  !important;
    color           : var(--tk-ink)             !important;
    font-size       : 13.5px                    !important;
    padding         : 9px 14px                  !important;
}

#announcement span  {color: var(--tk-base)          !important}
#announcement a     {color: var(--tk-header-mid)    !important}

#cheatIndicator {
    font-family     : var(--tk-font)                !important;
    font-size       : 13px                          !important;
    font-weight     : 600                           !important;
    color           : var(--tk-ink-strong)          !important;
    border          : 1.5px solid var(--tk-base)    !important;
    border-left     : none                          !important;
    border-radius   : 0 6px 6px 0                   !important;
    box-shadow      : none                          !important;
    padding         : 7px 12px                      !important;
}

#game_window {
    background      : var(--tk-window-solid) !important;
    border          : 1px solid rgba(255, 255, 255, 0.28) !important;
    border-radius   : 6px !important;
    box-shadow      : none !important;
    margin          : 0.5em auto 0.35em !important;
    height          : auto !important;
    min-height      : 0 !important;
    padding-bottom  : 16px !important;
    overflow        : visible !important;
}

#game_window::after {
    content : "";
    display : table;
    clear   : both;
}

.game_header {
    background      : var(--tk-header-solid) !important;
    border          : none !important;
    border-bottom   : 1px solid rgba(255, 255, 255, 0.28) !important;
    border-radius   : 5px 5px 0 0 !important;
    box-shadow      : none !important;
    box-sizing      : border-box !important;
    width           : 100% !important;
    padding         : 3px 12px 4px !important;
    margin          : 0 !important;
}

.game_header h2, .game_header em, #wittyquote, #wittyquote em {font-style: normal !important}

.game_header h2 {
    color           : #ffffff !important;
    letter-spacing  : 0.3px;
    text-shadow     : none !important;
    line-height     : 1.15 !important;
    padding         : 0 !important;
    margin          : 0 0 1px !important;
}

#wittyquote {
    display     : block                 !important;
    color       : var(--tk-witty-quote) !important;
    font-size   : 13.5px                !important;
    line-height : 1.25                  !important;
    margin      : 0                     !important;
    padding     : 0                     !important;
    opacity     : 0.92;
}

#inner_window_1, #inner_window_2, #inner_window_3, #inner_window_4, .inner_window_w_desc {
    background      : var(--tk-surface-bot)                 !important;
    border          : 1px solid var(--tk-card-border-alpha) !important;
    border-radius   : 6px                                   !important;
    box-shadow      : none                                  !important;
    color           : var(--tk-ink)                         !important;
    height          : auto                                  !important;
    min-height      : 0                                     !important;
    padding-top     : 0                                     !important;
    margin          : 16px 16px 0 16px                      !important;
}

#inner_window_1                 {padding-bottom : 12px      !important}
#inner_window_1 > p:last-child  {margin         : 4px 0 0 0 !important}

#inner_window_2 > div:first-child, #inner_window_3 > div:first-child, #inner_window_4 > div:first-child,
#inner_window_2 > form:first-child, #inner_window_3 > form:first-child, #inner_window_4 > form:first-child,
.inner_window_w_desc > div:first-child, .inner_window_w_desc > form:first-child {
    margin-top  : 0 !important;
    padding-top : 0 !important;
}

#inner_window_1 .takafuji-prologue {
    padding     : 10px 22px 0   !important;
    text-align  : justify       !important;
    line-height : 1.56          !important;
    font-size   : 14.5px        !important;
    color       : var(--tk-ink) !important;
}

#inner_window_1 .takafuji-prologue p {
    margin      : 0 0 10px 0    !important;
    text-align  : justify       !important;
}

#inner_window_1 .takafuji-prologue p:last-child {margin-bottom: 6px !important}

#inner_window_1 .takafuji-prologue p:first-of-type::first-letter {
    float       : left;
    font-weight : 700;
    font-size   : 3.3em;
    line-height : 0.78;
    margin      : 3px 8px 0 0;
    color       : var(--tk-base);
}

.inner_window_w_desc h3, #inner_window_1 h3, #inner_window_2 h3, #inner_window_3 h3, #inner_window_4 h3 {
    background      : var(--tk-head-bot)                !important;
    color           : var(--tk-ink-strong)              !important;
    border-bottom   : 1px solid var(--tk-border-soft)   !important;
    border-radius   : 5px 5px 0 0                       !important;
    padding         : 9px 14px                          !important;
    margin          : 0                                 !important;
    line-height     : 1.3                               !important;
    box-sizing      : border-box                        !important;
    text-transform  : none                              !important;
}

#election_description_window, .person_description_window, .description_window_small {
    border          : 1px solid var(--tk-border-subtle) !important;
    border-radius   : 6px !important;
    background      : #ffffff !important;
    box-shadow      : none !important;
}

#election_description_window {
    display     : flex          !important;
    align-items : center        !important;
    height      : auto          !important;
    padding     : 10px 12px     !important;
    margin      : 0 14px 0 14px !important;
    gap         : 14px          !important;
}

#election_image {
    display         : flex      !important;
    flex-flow       : column    !important;
    justify-content : center    !important;
    margin          : 0         !important;
    flex            : 0 0 auto  !important;
}

#election_image img {
    border          : 2px solid var(--tk-base)  !important;
    border-radius   : 5px                       !important;
    box-shadow      : none                      !important;
    object-fit      : cover                     !important;
}

#election_summary {
    display     : flex      !important;
    flex-flow   : column    !important;
    margin      : 0         !important;
    padding     : 4px 6px   !important;
    text-align  : justify   !important;
    line-height : 1.48      !important;
}

#election_summary ul {
    margin  : 6px 0 0 18px  !important;
    padding : 0             !important;
}

#election_summary li {margin-bottom: 4px !important}

.campaign_trail_start_emphasis {
    background  : transparent   !important;
    border      : none          !important;
    box-shadow  : none          !important;
    padding     : 0             !important;
    margin      : 4px auto 0    !important;
}

#credits {
    margin      : 0         !important;
    padding     : 18px 0    !important;
    font-size   : 13px      !important;
}

#credits, #credits p, #credits a, #credits span {
    color       : var(--tk-ink) !important;
    text-shadow : none          !important;
    font-weight : normal        !important;
}

#credits p {
    margin  : 0 !important;
    padding : 0 !important;
}

#election_year_form, #candidate_form, #running_mate_form, #game_options, #difficulty_level,
form[name="election_year"], form[name="candidate"], form[name="running mate"], form[name="game_type_selection"] {
    padding : 0 !important;
    margin  : 0 !important;
}

#election_year_form p,      #candidate_form p,
#inner_window_2     > form, #inner_window_3 > form,
#inner_window_2     > p,    #inner_window_3 > p {
    margin  : 0 !important;
    padding : 0 !important;
}

#election_year_form br, #candidate_form br {display: none !important}

.takafuji-inline-controls {
    display         : flex              !important;
    justify-content : center            !important;
    align-items     : center            !important;
    gap             : 8px               !important;
    margin          : 10px auto 10px    !important;
    padding         : 0                 !important;
}

#candidate_description_window, .person_description_window {
    height      : auto              !important;
    min-height  : 0                 !important;
    display     : flex              !important;
    align-items : flex-start        !important;
    gap         : 14px              !important;
    padding     : 12px 14px         !important;
    margin      : 0 14px 14px 14px  !important;
}

#candidate_image, #running_mate_image {
    flex        : 0 0 auto      !important;
    width       : 205px         !important;
    height      : auto          !important;
    margin      : 0             !important;
    padding     : 0             !important;
    border      : none          !important;
    background  : transparent   !important;
}

#candidate_summary {
    flex        : 1 1 auto  !important;
    height      : auto      !important;
    margin      : 0         !important;
    padding     : 0         !important;
    text-align  : justify   !important;
    line-height : 1.48      !important;
}

#inner_window_4 {padding-bottom: 12px !important}

#opponent_selection_id_button_p, #inner_window_4 p:has(#opponent_selection_id_button), #inner_window_4 p:has(#opponent_selection_id_back) {
    margin-top      : 8px       !important;
    margin-bottom   : 4px       !important;
    display         : flex      !important;
    justify-content : center    !important;
    align-items     : center    !important;
    gap             : 10px      !important;
}

#opponent_selection_id_button_p:empty {
    display : none  !important;
    margin  : 0     !important;
}

#candidate_image img, #running_mate_image img {
    width           : 100%                      !important;
    height          : 100%                      !important;
    object-fit      : contain                   !important;
    object-position : center                    !important;
    border          : 2px solid var(--tk-base)  !important;
    border-radius   : 5px                       !important;
    box-shadow      : none                      !important;
    box-sizing      : border-box                !important;
}

.person_image {
    object-fit      : contain   !important;
    border-radius   : 5px       !important;
}

#candidate_summary ul {display: none !important}

#opponent_selection_description_window {
    height      : auto          !important;
    min-height  : 0             !important;
    padding     : 10px 14px     !important;
    margin      : 0 14px 0 14px !important;
    line-height : 1.5           !important;
}

#opponent_selection_description_window p {margin: 0 !important}

#game_window button, .overlay_window button, #map_footer button, .footer button, #site_credits button,
#achwindow button:not(#achclose):not(.pin-button), #benefitwindow button:not(#benefitclose),
.custom_theme_menu button, #ctsTransferModal button, #customAlertModal button, #customConfirmModal button, #customModEditModal button {
    background      : var(--tk-btn-bot)                                     !important;
    border          : 1.5px solid var(--tk-border)                          !important;
    border-radius   : 5px                                                   !important;
    color           : var(--tk-ink-btn)                                     !important;
    cursor          : pointer                                               !important;
    font-weight     : normal                                                !important;
    font-size       : 13.5px                                                !important;
    height          : 30px                                                  !important;
    line-height     : 26px                                                  !important;
    padding         : 0 14px                                                !important;
    margin          : 0                                                     !important;
    box-sizing      : border-box                                            !important;
    box-shadow      : none                                                  !important;
    transition      : background-color 0.14s ease, border-color 0.14s ease  !important;
    text-transform  : none                                                  !important;
    vertical-align  : middle                                                !important;
    flex-grow       : 0                                                     !important;
    outline         : none                                                  !important;
}

#game_window button strong, .overlay_window button strong, .footer button strong, #site_credits button strong,
#answer_select_button, #answer_select_button strong {font-weight: normal !important}

#game_window button:hover, .overlay_window button:hover, #map_footer button:hover, .footer button:hover, #site_credits button:hover,
#achwindow button:not(#achclose):not(.pin-button):hover, #benefitwindow button:not(#benefitclose):hover,
.custom_theme_menu button:hover, #ctsTransferModal button:hover, #customAlertModal button:hover, #customConfirmModal button:hover, #customModEditModal button:hover {
    background      : var(--tk-btn-hover)   !important;
    border-color    : var(--tk-base)        !important;
    box-shadow      : none                  !important;
}

#game_window button:active, .overlay_window button:active, #map_footer button:active, .footer button:active, #site_credits button:active,
#achwindow button:not(#achclose):not(.pin-button):active, #benefitwindow button:not(#benefitclose):active,
.custom_theme_menu button:active, #ctsTransferModal button:active, #customAlertModal button:active, #customConfirmModal button:active, #customModEditModal button:active {
    background  : var(--tk-btn-active-top)  !important;
    transform   : none                      !important;
    box-shadow  : none                      !important;
}

#game_window button:disabled, .footer button:disabled, #site_credits button:disabled, #achwindow button:disabled, #ctsTransferModal button:disabled {
    opacity     : 0.5           !important;
    cursor      : not-allowed   !important;
    box-shadow  : none          !important;
}

.ach-controls button.active,
.custom_theme_menu .button-primary,
.custom_theme_menu .load-btn,
#cts-import-apply-btn:not(:disabled),
#customAlertOkBtn, #customConfirmOkBtn, #saveEditModBtn,
#achButton[aria-pressed="true"],
#variableChangesButton[aria-pressed="true"],
#takafujiCheatToggle[aria-pressed="true"],
#takafujiBenefitBtn[aria-pressed="true"],
#takafujiConsoleBtn[aria-pressed="true"],
#mobileModeButton[aria-pressed="true"],
.footer button[aria-pressed="true"],
#game_window button[aria-pressed="true"] {
    background      : var(--tk-header-mid) !important;
    border-color    : var(--tk-dark) !important;
    color           : #ffffff !important;
}

.ach-controls button.active:hover,
.custom_theme_menu .button-primary:hover,
.custom_theme_menu .load-btn:hover,
#cts-import-apply-btn:not(:disabled):hover,
#customAlertOkBtn:hover, #customConfirmOkBtn:hover, #saveEditModBtn:hover,
#achButton[aria-pressed="true"]:hover,
#variableChangesButton[aria-pressed="true"]:hover,
#takafujiCheatToggle[aria-pressed="true"]:hover,
#takafujiBenefitBtn[aria-pressed="true"]:hover,
#takafujiConsoleBtn[aria-pressed="true"]:hover,
#mobileModeButton[aria-pressed="true"]:hover,
.footer button[aria-pressed="true"]:hover,
#game_window button[aria-pressed="true"]:hover {
    background      : var(--tk-active-hover-top) !important;
    border-color    : var(--tk-active-hover-border) !important;
    color           : #ffffff !important;
}

._answer_container ._answer_container_tooltip {display: none !important}

.custom_theme_menu .delete-btn {
    background      : #f7d9d9 !important;
    border-color    : #c06868 !important;
    color           : #6b1a1a !important;
}

.custom_theme_menu .delete-btn:hover {
    background      : #f2c4c4 !important;
    border-color    : #a34040 !important;
}

#game_window select, .footer select, #themePicker,
#election_id, #candidate_id, #running_mate_id, #game_type_id, #difficulty_level_id,
#sort_tab, #state_tab, #modSorting, #creator-filter-select {
    appearance          : none                          !important;
    -webkit-appearance  : none                          !important;
    -moz-appearance     : none                          !important;
    background-color    : var(--tk-select-bg)           !important;
    background-image    : var(--tk-select-arrow)        !important;
    background-repeat   : no-repeat                     !important;
    background-position : right 10px center             !important;
    background-size     : 12px 12px                     !important;
    border              : 1.5px solid var(--tk-border)  !important;
    border-radius       : 5px                           !important;
    color               : var(--tk-ink-btn)             !important;
    font-size           : 13.5px                        !important;
    font-weight         : 500                           !important;
    height              : 30px                          !important;
    line-height         : 26px                          !important;
    padding             : 0 32px 0 10px                 !important;
    margin              : 0                             !important;
    box-sizing          : border-box                    !important;
    box-shadow          : none                          !important;
    cursor              : pointer                       !important;
    outline             : none                          !important;
    vertical-align      : middle                        !important;
}

#game_window select:hover, .footer select:hover, #themePicker:hover, #election_id:hover, #candidate_id:hover,
#game_type_id:hover, #difficulty_level_id:hover, #sort_tab:hover, #state_tab:hover {
    border-color        : var(--tk-base)                !important;
    background-color    : var(--tk-select-hover-bot)    !important;
    background-image    : var(--tk-select-arrow-hover)  !important;
}

#game_window select:focus,
.footer select:focus,
#themePicker:focus,
#election_id:focus,
#candidate_id:focus,
#game_type_id:focus,
#difficulty_level_id:focus,
#sort_tab:focus,
#state_tab:focus {
    border-color    : var(--tk-base)    !important;
    box-shadow      : none              !important;
}

#game_window select option, .footer select option, #themePicker option {
    background-color    : #ffffff !important;
    color               : var(--tk-ink-btn) !important;
    padding             : 6px 10px !important;
    font-size           : 13.5px !important;
}

#game_window select option:nth-child(even), .footer select option:nth-child(even), #themePicker option:nth-child(even) {background-color: var(--tk-hover-bg) !important}

#game_window    select  option:hover, #game_window  select  option:focus,
.footer         select  option:hover, .footer       select  option:focus,
#themePicker            option:hover, #themePicker          option:focus {
    background-color    : var(--tk-select-opt-hover)    !important;
    color               : var(--tk-ink-checked)         !important;
}

#game_window select option:checked, .footer select option:checked, #themePicker option:checked {
    background-color    : var(--tk-base) !important;
    color               : #ffffff !important;
}

input[type="checkbox"], input[type="radio"], input[type="range"] {accent-color: var(--tk-base) !important}

#cheatMenu          input[type="number"],   #autoplayMenu       textarea,
#modloaddiv         input[type="text"],     #modloaddiv         textarea,
.ach-search-input, .custom_theme_menu input[type="text"], .custom_theme_menu .hex-input, .cts-transfer-textarea,
#customModEditModal input[type="text"],     #customModEditModal textarea {
    border          : 1.5px solid var(--tk-border) !important;
    border-radius   : 5px !important;
    background      : #ffffff !important;
    color           : var(--tk-ink-btn) !important;
    font-size       : 13.5px !important;
    font-weight     : normal !important;
    box-sizing      : border-box !important;
    outline         : none !important;
    transition      : border-color 0.14s ease !important;
}

#cheatMenu input[type="number"]:focus, #autoplayMenu textarea:focus,
#modloaddiv input[type="text"]:focus, #modloaddiv textarea:focus,
.ach-search-input:focus,
.custom_theme_menu input[type="text"]:focus, .custom_theme_menu .hex-input:focus,
.cts-transfer-textarea:focus,
#customModEditModal input[type="text"]:focus, #customModEditModal textarea:focus {
    border-color    : var(--tk-base)            !important;
    background      : var(--tk-input-focus-bg)  !important;
    box-shadow      : none                      !important;
}

.footer {
    border          : none          !important;
    margin          : 4px 0 0 0     !important;
    padding         : 4px 12px 2px  !important;
    font-size       : 13.5px        !important;
    text-align      : center        !important;
    display         : flex          !important;
    flex-wrap       : wrap          !important;
    justify-content : center        !important;
    align-items     : center        !important;
    gap             : 8px 10px      !important;
    clear           : both          !important;
}

.footer > br, .footer > h4, #theme_picker, #custom_theme_button_container, #showBenefitCheckButton, #cheatMenu, #site_credits, #dataTransferButton {display: none !important}

#takafujiCheatBar {
    flex            : 0 1 auto  !important;
    display         : none;
    flex-wrap       : wrap      !important;
    justify-content : center    !important;
    align-items     : center    !important;
    gap             : 8px 10px  !important;
    margin          : 0         !important;
    padding         : 0         !important;
}

#takafujiCheatBar.is-open   {display    : inline-flex   !important}
#copyLinkButton             {margin     : 0             !important}

#music_player:not([style*="display: none"]):not([style*="display:none"]) {
    display     : inline-flex   !important;
    align-items : center        !important;
    gap         : 6px           !important;
}

#bonus_menu_area:empty {display: none !important}

#bonus_menu_area:not(:empty) {
    flex            : 0 0 100%;
    display         : flex;
    flex-wrap       : wrap;
    justify-content : center;
    align-items     : center;
    gap             : 8px;
    margin-top      : 4px;
}

.footer > hr {
    flex        : 0 0 auto !important;
    width       : 0 !important;
    height      : 22px !important;
    border      : none !important;
    border-left : 1px solid rgba(255, 255, 255, 0.22) !important;
    margin      : 0 2px !important;
    display     : none !important;
}

.footer > hr.is-open {display: inline-block !important}

#cheatMenu, #autoplayMenu {
    flex            : 0 0 100%                      !important;
    background      : var(--tk-surface-bot)         !important;
    border          : 1.5px solid var(--tk-border)  !important;
    border-radius   : 6px                           !important;
    box-shadow      : none                          !important;
    color           : var(--tk-ink)                 !important;
    padding         : 12px 14px                     !important;
    margin          : 0 auto 6px                    !important;
    box-sizing      : border-box                    !important;
    text-align      : center                        !important;
}

#cheatMenu      {max-width: 780px !important}
#autoplayMenu   {max-width: 520px !important}

#cheatMenu .slidecontainer {
    background      : var(--tk-head-bot)                !important;
    border          : 1px solid var(--tk-border-soft)   !important;
    border-radius   : 5px                               !important;
    padding         : 8px 12px                          !important;
    display         : flex                              !important;
    align-items     : center                            !important;
    justify-content : center                            !important;
    gap             : 10px                              !important;
    flex-wrap       : wrap                              !important;
    color           : var(--tk-ink-strong)              !important;
}

#cheatMenu > div:not(.slidecontainer) {
    display         : flex      !important;
    flex-wrap       : wrap      !important;
    justify-content : center    !important;
    align-items     : center    !important;
    gap             : 8px       !important;
    margin-top      : 8px       !important;
}

#difficultyValue {
    height  : 30px  !important;
    width   : 82px  !important;
    padding : 0 8px !important;
}

#skipQuestionValue {
    height  : 30px      !important;
    width   : 195px     !important;
    padding : 0 10px    !important;
}

#autoplayMenu label {color: var(--tk-ink-strong) !important}

#autoplayMenu textarea {
    width       : 100%      !important;
    max-width   : 440px     !important;
    padding     : 8px 10px  !important;
    margin      : 4px 0 8px !important;
}

#modloaddiv {
    flex        : 0 0 100%      !important;
    box-sizing  : border-box    !important;
    text-align  : center        !important;
}

#modloaddiv .custom-mod-label,  #modloaddiv .custom-mod-note    {color      : var(--tk-ink-light)   !important}
#modloaddiv textarea,           #modloaddiv input[type="text"]  {padding    : 8px 10px              !important}

#site_credits {
    padding     : 8px 12px 10px             !important;
    font-size   : 12.5px                    !important;
    line-height : 1.65                      !important;
    color       : var(--tk-ink-light-dim)   !important;
    text-align  : center                    !important;
}

.container #site_credits p, .container #site_credits a {
    color       : var(--tk-ink-light)   !important;
    text-shadow : none                  !important;
}

.container #site_credits a {
    text-decoration : none                                      !important;
    border-bottom   : 1px dotted var(--tk-credits-underline)    !important;
    transition      : color 0.14s ease, border-color 0.14s ease !important;
}

.container #site_credits a:hover {
    color               : #ffffff !important;
    border-bottom-color : rgba(255, 255, 255, 0.85) !important;
}

.container #site_credits p {
    color       : var(--tk-ink-light-dim)   !important;
    margin      : 6px 0 8px                 !important;
    font-size   : 12px                      !important;
}

#site_credits > div > div {
    display         : inline-flex   !important;
    flex-wrap       : wrap          !important;
    justify-content : center        !important;
    align-items     : center        !important;
    gap             : 8px           !important;
    margin-top      : 6px           !important;
}

@keyframes takafujiFadeIn {
    0% {
        opacity     : 0;
        transform   : scale(0.95);
    }

    100% {
        opacity     : 1;
        transform   : scale(1);
    }
}

.overlay {border-radius: 6px !important}

.overlay_window, #visit_window, #feedback_window, #election_night_window, #new_game_window, #confirm_info, #election_winner_window {
    animation       : takafujiFadeIn 0.2s ease-out forwards;
    background      : var(--tk-surface-overlay) !important;
    border          : 2px solid var(--tk-base)  !important;
    border-radius   : 7px                       !important;
    box-shadow      : none                      !important;
    height          : auto                      !important;
    min-height      : 0                         !important;
    max-height      : 84vh                      !important;
    overflow-y      : auto                      !important;
    overflow-x      : hidden                    !important;
    padding         : 0 0 10px 0                !important;
    justify-content : flex-start                !important;
    color           : var(--tk-ink)             !important;
}

#feedback_window {
    width           : fit-content       !important;
    min-width       : 260px             !important;
    max-width       : min(560px, 90%)   !important;
    left            : 0                 !important;
    right           : 0                 !important;
    margin-left     : auto              !important;
    margin-right    : auto              !important;
}

.overlay_window h3, #visit_window h3, #feedback_window h3, #election_night_window h3, #new_game_window h3, #confirm_info h3, #election_winner_window h3 {
    background      : var(--tk-modal-head-bot) !important;
    color           : #ffffff !important;
    border          : none !important;
    border-bottom   : 1px solid var(--tk-dark) !important;
    border-radius   : 5px 5px 0 0 !important;
    width           : 100% !important;
    box-sizing      : border-box !important;
    padding         : 4px !important;
    margin          : 0 0 8px 0 !important;
    font-size       : 16px !important;
    line-height     : 1.25 !important;
    font-weight     : 600 !important;
    text-transform  : none !important;
}

.overlay_window img {
    display         : block                     !important;
    border          : 2px solid var(--tk-base)  !important;
    border-radius   : 5px                       !important;
    box-shadow      : none                      !important;
    margin          : 0 auto 4px auto           !important;
}

.overlay_window_content {
    height      : auto          !important;
    min-height  : 0             !important;
    max-height  : none          !important;
    overflow    : visible       !important;
    flex        : 0 0 auto      !important;
    margin      : 0             !important;
    padding     : 0             !important;
    line-height : 1.48          !important;
    color       : var(--tk-ink) !important;
    width       : 100%          !important;
    box-sizing  : border-box    !important;
}

.overlay_window_content p, .overlay_window_content p strong, #visit_window p, #visit_window p strong {
    padding     : 0 18px    !important;
    margin      : 2px 0     !important;
    font-weight : normal    !important;
}

#feedback_content p                                         {text-align     : justify   !important}
#feedback_content p:first-of-type                           {margin-top     : 0         !important}
.overlay_window_content p strong, #visit_window p strong    {padding        : 0         !important}
.overlay_window_content p:last-child                        {margin-bottom  : 0         !important}

.overlay_window_content::after {
    content : "";
    display : table;
    clear   : both;
}

.overlay_buttons, #visit_buttons {
    position        : static    !important;
    top             : auto      !important;
    bottom          : auto      !important;
    clear           : both      !important;
    flex            : 0 0 auto  !important;
    height          : auto      !important;
    min-height      : 0         !important;
    margin-top      : 6px       !important;
    padding-top     : 0         !important;
    display         : flex      !important;
    justify-content : center    !important;
    align-items     : center    !important;
    gap             : 8px       !important;
}

#feedback_window #visit_buttons, #feedback_window .overlay_buttons              {margin-top : 5px   !important}
.overlay_buttons br, #visit_buttons br, .overlay_buttons #no_feedback_button    {display    : none  !important}

#benefitwindow, #achwindow {
    background      : var(--tk-glass-bg) !important;
    backdrop-filter : none !important;
    border          : 2px solid var(--tk-base) !important;
    border-radius   : 7px !important;
    box-shadow      : none !important;
    color           : #ffffff !important;
    z-index         : 1000 !important;
    overflow        : hidden !important;
    height          : auto !important;
}

#benefitwindow {max-height: 86vh !important}

#achwindow {
    width       : min(680px, 92vw)  !important;
    max-height  : 82vh              !important;
    padding     : 0                 !important;
    text-align  : left              !important;
}

#benefitwindowheader, #achwindowheader {
    position        : relative !important;
    display         : block !important;
    text-align      : center !important;
    background      : var(--tk-modal-head-bot) !important;
    color           : #ffffff !important;
    border-bottom   : 1px solid var(--tk-dark) !important;
    font-size       : 15.5px !important;
    font-weight     : 600 !important;
    padding         : 9px 38px !important;
    text-shadow     : none !important;
    cursor          : move !important;
}

#benefitclose, #achclose, .terminal-close {
    position        : absolute !important;
    top             : 50% !important;
    bottom          : auto !important;
    left            : 8px !important;
    transform       : translateY(-50%) !important;
    width           : 26px !important;
    height          : 26px !important;
    padding         : 0 !important;
    margin          : 0 !important;
    background      : transparent !important;
    border          : none !important;
    outline         : none !important;
    border-radius   : 4px !important;
    color           : #ffffff !important;
    font-size       : 14px !important;
    font-weight     : 400 !important;
    line-height     : 26px !important;
    cursor          : pointer !important;
    box-shadow      : none !important;
}

#benefitclose:hover, #achclose:hover, .terminal-close:hover {
    background      : rgba(255, 255, 255, 0.18) !important;
    border          : none !important;
    outline         : none !important;
}

#benefitcontent {
    margin          : 0 !important;
    padding         : 10px 12px !important;
    height          : auto !important;
    max-height      : calc(86vh - 44px) !important;
    overflow-y      : auto !important;
    box-sizing      : border-box !important;
    text-align      : left !important;
    font-size       : 13px !important;
    line-height     : 1.48 !important;
    color           : #ffffff !important;
    scrollbar-width : thin;
    scrollbar-color : var(--tk-border) var(--tk-glass-track);
}

#benefitcontent p {
    background      : rgba(255, 255, 255, 0.06) !important;
    border          : 1px solid rgba(255, 255, 255, 0.16) !important;
    border-radius   : 5px !important;
    padding         : 8px 10px !important;
    margin          : 0 0 8px 0 !important;
    color           : #ffffff !important;
}

#benefitcontent p:last-child {margin-bottom: 0 !important}

#benefitcontent b, #benefitcontent em {
    font-style  : normal !important;
    font-weight : 700 !important;
    font-size   : inherit !important;
    color       : #ffffff !important;
}

#benefitcontent > br {display: none !important}

#achcontent {
    display         : block !important;
    margin          : 0 !important;
    padding         : 10px 12px !important;
    width           : 100% !important;
    height          : auto !important;
    max-height      : 350px !important;
    overflow-y      : auto !important;
    overflow-x      : hidden !important;
    box-sizing      : border-box !important;
    text-align      : left !important;
    color           : #ffffff !important;
    scrollbar-width : thin;
    scrollbar-color : var(--tk-border) var(--tk-glass-track);
}

.ach-search-container, .ach-controls, .ach-pagination, #legacyViewCheckbox {display: none !important}

.tk-ach-grid {
    display                 : grid;
    grid-template-columns   : repeat(2, minmax(0, 1fr));
    gap                     : 7px;
    width                   : 100%;
    box-sizing              : border-box;
}

.tk-ach-card {
    display         : flex;
    align-items     : center;
    gap             : 9px;
    padding         : 5px 9px;
    border-radius   : 5px;
    background      : rgba(255, 255, 255, 0.06);
    border          : 1px solid rgba(255, 255, 255, 0.16);
    box-sizing      : border-box;
    text-align      : left;
    transition      : background-color 0.15s ease, border-color 0.15s ease;
}

.tk-ach-card.is-unlocked {
    background      : rgba(255, 255, 255, 0.11);
    border-color    : var(--tk-mp-btn-active-border);
}

.tk-ach-card.is-locked {opacity: 0.72}

.tk-ach-icon {
    width           : 46px;
    height          : 46px;
    flex            : 0 0 46px;
    border-radius   : 5px;
    overflow        : hidden;
    background      : var(--tk-tv-avatar-bg);
    border          : 1.5px solid rgba(255, 255, 255, 0.22);
    display         : flex;
    align-items     : center;
    justify-content : center;
    box-sizing      : border-box;
}

.tk-ach-card.is-unlocked .tk-ach-icon {border-color: var(--tk-border)}

.tk-ach-icon img {
    width       : 100%;
    height      : 100%;
    object-fit  : cover;
    display     : block;
}

.tk-ach-card.is-locked .tk-ach-icon img {filter: grayscale(85%) brightness(0.75)}

.tk-ach-icon-fallback {
    font-size   : 18px;
    line-height : 1;
    color       : var(--tk-tv-sub);
    user-select : none;
}

.tk-ach-card.is-unlocked .tk-ach-icon-fallback {color: var(--tk-mp-eq)}

.tk-ach-body {
    min-width       : 0;
    flex            : 1 1 auto;
    display         : flex;
    flex-direction  : column;
    gap             : 2px;
}

.tk-ach-title {
    font-size   : 13px;
    font-weight : 600;
    color       : #ffffff;
    line-height : 1.22;
    word-break  : break-word;
}

.tk-ach-desc {
    font-size   : 12px;
    line-height : 1.36;
    color       : var(--tk-tv-meta);
    word-break  : break-word;
}

.tk-ach-empty {
    background      : rgba(255, 255, 255, 0.06);
    border          : 1px solid rgba(255, 255, 255, 0.16);
    border-radius   : 5px;
    padding         : 16px 14px;
    text-align      : center;
    color           : var(--tk-tv-meta);
    font-size       : 13px;
    line-height     : 1.5;
}

.tk-ach-toast-stack {
    position        : fixed;
    right           : 16px;
    bottom          : 16px;
    z-index         : 10050;
    display         : flex;
    flex-direction  : column;
    gap             : 8px;
    pointer-events  : none;
    max-width       : min(360px, calc(100vw - 32px));
}

.tk-ach-toast {
    display         : flex;
    align-items     : center;
    gap             : 11px;
    padding         : 10px 12px;
    border-radius   : 7px;
    background      : var(--tk-glass-bg);
    border          : 2px solid var(--tk-base);
    color           : #ffffff;
    box-sizing      : border-box;
    pointer-events  : auto;
    opacity         : 0;
    transform       : translateY(10px);
    transition      : opacity 0.22s ease, transform 0.22s ease;
}

.tk-ach-toast.is-visible {
    opacity     : 1;
    transform   : translateY(0);
}

.tk-ach-toast-kicker {
    font-size       : 10.5px;
    font-weight     : 600;
    letter-spacing  : 0.4px;
    color           : var(--tk-mp-eq);
    line-height     : 1.2;
}

.custom_theme_menu {
    background      : var(--tk-surface-overlay) !important;
    border          : 2px solid var(--tk-base)  !important;
    border-radius   : 7px                       !important;
    box-shadow      : none                      !important;
    color           : var(--tk-ink)             !important;
    font-family     : var(--tk-font)            !important;
}

.custom_theme_menu h3 {
    background      : var(--tk-modal-head-bot) !important;
    color           : #ffffff !important;
    border-bottom   : 1px solid var(--tk-dark) !important;
    border-radius   : 5px 5px 0 0 !important;
    font-size       : 16px !important;
    font-weight     : 600 !important;
    padding         : 11px 16px !important;
}

.custom_theme_menu .form-group label {
    color       : var(--tk-ink-strong)  !important;
    font-weight : 600                   !important;
}

.custom_theme_menu .color-picker {
    border          : 1.5px solid var(--tk-border)  !important;
    border-radius   : 5px                           !important;
}

.custom_theme_menu .form-buttons {
    border-bottom   : 1px solid var(--tk-border-soft)   !important;
    padding-bottom  : 14px                              !important;
}

.custom_theme_menu .form-buttons button {flex: 1 1 0 !important}

.custom_theme_menu .saved_themes_section h4 {
    color               : var(--tk-ink-strong)  !important;
    border-bottom-color : var(--tk-border-soft) !important;
}

.custom_theme_menu .saved_theme_item {
    background      : var(--tk-saved-item-bg)           !important;
    border          : 1px solid var(--tk-border-subtle) !important;
    border-radius   : 5px                               !important;
}

.custom_theme_menu .saved_theme_name {color: var(--tk-ink) !important}

#ctsTransferModal   > div,
#customAlertModal   > div,
#customConfirmModal > div,
#customModEditModal > div {
    background      : var(--tk-surface-overlay) !important;
    border          : 2px solid var(--tk-base)  !important;
    border-radius   : 7px                       !important;
    box-shadow      : none                      !important;
    font-family     : var(--tk-font)            !important;
    color           : var(--tk-ink)             !important;
}

#ctsTransferTitle,
#customAlertModal   > div > div:first-child,
#customConfirmModal > div > div:first-child,
#customModEditModal > div > div:first-child {
    background      : var(--tk-modal-head-bot) !important;
    color           : #ffffff !important;
    border-bottom   : 1px solid var(--tk-dark) !important;
    font-weight     : 600 !important;
    font-size       : 16px !important;
    padding         : 10px 16px !important;
}

.cts-transfer-section-title, #customModEditModal label  {color: var(--tk-ink-strong)    !important}
.cts-transfer-hint                                      {color: var(--tk-ink-muted)     !important}
.cts-transfer-checks                                    {color: var(--tk-ink)           !important}

.cts-transfer-summary, .cts-transfer-conflict {
    background      : #ffffff !important;
    border          : 1.5px solid var(--tk-border-soft) !important;
    border-radius   : 6px !important;
    color           : var(--tk-ink) !important;
}

.cts-transfer-conflict {border-color: #d4882a !important}

#cts-drop-zone {
    border          : 2px dashed var(--tk-border)   !important;
    border-radius   : 6px                           !important;
    background      : var(--tk-hover-bg)            !important;
}

#cts-drop-text {color: var(--tk-ink-strong) !important}

.terminal-container {
    background-color    : var(--tk-glass-bg)        !important;
    border              : 2px solid var(--tk-base)  !important;
    border-radius       : 7px                       !important;
    box-shadow          : none                      !important;
    height              : auto                      !important;
    max-height          : 360px                     !important;
}

.terminal-body {
    flex-grow   : 0     !important;
    max-height  : 260px !important;
    overflow-y  : auto  !important;
}

.terminal-header {
    position        : relative !important;
    display         : block !important;
    text-align      : center !important;
    background      : var(--tk-modal-head-bot) !important;
    color           : #ffffff !important;
    border-bottom   : 1px solid var(--tk-dark) !important;
    font-size       : 15.5px !important;
    font-weight     : 600 !important;
    padding         : 9px 38px !important;
    text-shadow     : none !important;
    cursor          : move !important;
}

.terminal-footer {
    border-top          : 1px solid rgba(255, 255, 255, 0.18) !important;
    background-color    : var(--tk-glass-footer) !important;
}

.terminal-footer .submit-button {
    font-size       : 13px          !important;
    display         : inline-flex   !important;
    align-items     : center        !important;
    justify-content : center        !important;
}

#question_form input[type="radio"], #question_form input[type="radio"].cheat-hint-applied {
    appearance          : none !important;
    -webkit-appearance  : none !important;
    width               : 16px !important;
    height              : 16px !important;
    min-width           : 16px !important;
    min-height          : 16px !important;
    border-radius       : 50% !important;
    background-color    : #ffffff !important;
    border              : 2px solid var(--tk-border, #5f9696) !important;
    box-shadow          : none !important;
    margin              : 5px 6px 0 2px !important;
    padding             : 0 !important;
    display             : inline-flex !important;
    align-items         : center !important;
    justify-content     : center !important;
    cursor              : pointer !important;
    box-sizing          : border-box !important;
    transition          : border-color 0.14s ease, box-shadow 0.14s ease, background-color 0.14s ease !important;
}

#question_form input[type="radio"]::before, #question_form input[type="radio"].cheat-hint-applied::before {
    content             : ""                                                !important;
    width               : 8px                                               !important;
    height              : 8px                                               !important;
    border-radius       : 50%                                               !important;
    background-color    : transparent                                       !important;
    transition          : background-color 0.14s ease, transform 0.14s ease !important;
}

#question_form input[type="radio"]:hover, #question_form input[type="radio"].cheat-hint-applied:hover {
    border-color        : var(--tk-base,        #006464) !important;
    background-color    : var(--tk-hover-bg,    #eef7f7) !important;
}

#question_form input[type="radio"]:checked, #question_form input[type="radio"].cheat-hint-applied:checked {
    border-color        : var(--tk-base, #006464) !important;
    background-color    : #ffffff !important;
}

#question_form input[type="radio"]:checked::before,
#question_form input[type="radio"].cheat-hint-applied:checked::before {background-color: var(--tk-base, #006464) !important}

#question_form input[type="radio"].takafuji-answer-hint {
    border-color        : var(--tk-hint-color)  !important;
    background-color    : var(--tk-hint-bg)     !important;
    box-shadow          : none                  !important;
}

#question_form input[type="radio"].takafuji-answer-hint:hover {
    border-color        : var(--tk-hint-color)      !important;
    background-color    : var(--tk-hint-bg-hover)   !important;
}

#question_form input[type="radio"].takafuji-answer-hint:checked {
    border-color        : var(--tk-hint-color) !important;
    background-color    : #ffffff !important;
    box-shadow          : none !important;
}

#question_form input[type="radio"].takafuji-answer-hint:checked::before {background-color: var(--tk-hint-color) !important}

#question_form label.takafuji-answer-hint {
    background-color    : var(--tk-hint-bg)     !important;
    border-bottom-color : var(--tk-hint-ring)   !important;
}

#question_form label.takafuji-answer-hint:hover                         {background-color: var(--tk-hint-bg-hover)  !important}
#question_form input[type="radio"]:checked + label.takafuji-answer-hint {background-color: var(--tk-hint-bg-active) !important}

#question_form .vs-inline {
    background      : var(--tk-head-top)                !important;
    color           : var(--tk-ink-strong)              !important;
    border          : 1px solid var(--tk-border-soft)   !important;
    border-radius   : 4px                               !important;
    padding         : 1px 6px                           !important;
    font-weight     : 600                               !important;
}

#results_container, #final_results_description, #final_results_description h3, #final_results_description p {color: #ffffff !important}

#game_window:has(#running_mate_id_button) .inner_window_w_desc,
#game_window:has(#running_mate_id_button) #running_mate_form,
#game_window:has(#running_mate_id_button) #running_mate_description_window,
#running_mate_id_button, #running_mate_id_back {
    visibility  : hidden    !important;
    opacity     : 0         !important;
}

#mobileModeButton {display: none !important}

@media only screen and (max-width: 768px) {
    .container {
        width           : 100% !important;
        border-left     : none !important;
        border-right    : none !important;
    }

    .content_single {
        display         : flex      !important;
        flex-direction  : column    !important;
    }

    #game_window {
        order           : 0             !important;
        width           : 100%          !important;
        max-width       : 100%          !important;
        margin-top      : 0             !important;
        margin-bottom   : 4px           !important;
        padding-bottom  : 10px          !important;
        box-sizing      : border-box    !important;
        overflow        : visible       !important;
    }

    .footer {
        order       : 1             !important;
        margin-top  : 0             !important;
        padding     : 4px 8px 6px   !important;
        gap         : 6px 8px       !important;
    }

    #takafujiCheatBar {
        flex        : 0 0 100%  !important;
        margin      : 2px 0 0 0 !important;
    }

    #takafujiCheatBar.is-open {display: flex !important}

    .footer > hr {
        flex        : 0 0 100% !important;
        width       : 100% !important;
        height      : 0 !important;
        border-left : none !important;
        border-top  : 1px solid rgba(255, 255, 255, 0.16) !important;
        margin      : 2px 0 0 0 !important;
    }

    .footer > hr.is-open                                                                        {display    : block             !important}
    .game_header, #credits                                                                      {display    : none              !important}
    #inner_window_1, #inner_window_2, #inner_window_3, #inner_window_4, .inner_window_w_desc    {margin     : 10px 8px 0 8px    !important}

    #election_description_window, #candidate_description_window, .person_description_window {
        flex-direction  : column            !important;
        align-items     : stretch           !important;
        padding         : 10px              !important;
        margin          : 0 10px 10px 10px  !important;
        gap             : 10px              !important;
        box-sizing      : border-box        !important;
    }

    #election_image, #candidate_image, #running_mate_image {
        width       : 100%          !important;
        max-width   : 100%          !important;
        height      : auto          !important;
        margin      : 0             !important;
        padding     : 0             !important;
        box-sizing  : border-box    !important;
    }

    #election_image img, #candidate_image img, #running_mate_image img {
        display     : block         !important;
        width       : 100%          !important;
        max-width   : 100%          !important;
        height      : auto          !important;
        object-fit  : cover         !important;
        box-sizing  : border-box    !important;
    }

    .overlay_window, #visit_window, #feedback_window, #election_night_window, #new_game_window, #confirm_info, #election_winner_window {
        width           : 92vw          !important;
        min-width       : 92vw          !important;
        max-width       : 92vw          !important;
        top             : 10px          !important;
        bottom          : auto          !important;
        left            : 0             !important;
        right           : 0             !important;
        margin-left     : auto          !important;
        margin-right    : auto          !important;
        z-index         : 9999          !important;
        box-sizing      : border-box    !important;
    }

    .overlay_window img {
        width       : calc(100% - 28px) !important;
        max-width   : calc(100% - 28px) !important;
        height      : auto              !important;
        object-fit  : cover             !important;
    }

    #benefitwindow, .terminal-container {
        width       : min(680px, 92vw)  !important;
        max-width   : 92vw              !important;
        max-height  : 86vh              !important;
        height      : auto              !important;
        left        : 4vw               !important;
        right       : 4vw               !important;
        box-sizing  : border-box        !important;
    }

    #benefitcontent {max-height: min(350px, calc(86vh - 44px)) !important}

    #theme_picker {
        padding-right   : 0     !important;
        border-right    : none  !important;
    }

    #achwindow {
        max-height  : 86vh !important;
        height      : auto !important;
    }

    #achcontent     {max-height             : min(350px, calc(86vh - 44px)) !important}
    .tk-ach-grid    {grid-template-columns  : 1fr}
}
`;
})();

var takafujiRmDir = "fwd";

$(document).off("click.takafujiSkipRM").on("click.takafujiSkipRM", "#candidate_id_button", function (ev) {
    const sel = document.getElementById("candidate_id");

    if (sel && String(sel.value) === "1003") {
        ev.preventDefault();
        ev.stopImmediatePropagation();
        return false;
    }

    takafujiRmDir = "fwd";
    setTimeout(function () {const b = document.getElementById("running_mate_id_button"); if (b) b.click()}, 0);
});

$(document).off("click.takafujiBackRM").on("click.takafujiBackRM", "#opponent_selection_id_back", function () {
    takafujiRmDir = "back";
    setTimeout(function () {const b = document.getElementById("running_mate_id_back"); if (b) b.click()}, 0);
});

(function initTakafujiGameMode() {
    function syncMoheijiContinue() {
        const candSel = document.getElementById("candidate_id");
        const candBtn = document.getElementById("candidate_id_button");

        if (!candSel || !candBtn) return;

        if (!candSel.dataset.takafujiMoheijiBound) {
            candSel.dataset.takafujiMoheijiBound = "1";
            candSel.addEventListener("change", syncMoheijiContinue);
        }

        const isMoheiji         = String(candSel.value) === "1003";
        candBtn.style.display   = isMoheiji ? "none" : "";
        candBtn.disabled        = isMoheiji;
    }

    function patchIntroScreen() {
        const inner = document.getElementById("inner_window_1");

        if (inner && !inner.dataset.takafujiIntroPatched) {
            inner.dataset.takafujiIntroPatched = "1";

            const headingEl = inner.querySelector("h3");
            if (headingEl) headingEl.textContent = "October 5th, 2010";

            const gameStart = document.getElementById("game_start");

            if (gameStart) {
                gameStart.textContent           = "Start";
                gameStart.style.fontWeight      = "normal";
                gameStart.style.textTransform   = "none";
            }

            const contentEl = inner.children.length >= 2 ? inner.children[1] : null;

            const prologueHtml =
                "<p><b>Takafuji Academy</b> is no ordinary high school. Six thousand students move through its sprawling wings, dormitories, and Metro Station every morning—governed not by faculty memos, but by a Student Council that commands real departmental budgets, vendor contracts, club charters, and financial aid. For years, that machinery has been divided among the Big Three: General Affairs, Treasury, and Security.</p>" +
                "<p>Now, in the autumn of 2010, the Oosawa Scandal has shattered Security's grip on the presidency and blown the election wide open. From Treasury HQ, <b>Shinonome Satsuki</b> steps forward with cold ledgers and a sweeping Club Reform Plan designed to audit—and dissolve—every non-performing club on campus. Across the quad, masked populist <b>Tatsumi Moheiji</b> rallies General Affairs' vast ground game to defend student traditions and claim the top seat for himself.</p>" +
                "<p>Caught in the crossfire is the humble Culinary Research Club—and an ordinary second-year student named <b>Oojima Yuuki</b>, pushed into a chaotic Primary where surviving the 10% threshold alone would make campus history. Whether you seek to protect what you love or bring ironclad order to Takafuji, the campaign starts now.</p>";

            if (contentEl && contentEl !== gameStart && !contentEl.contains(gameStart)) {
                if (contentEl.tagName === "P") {
                    const wrap      = document.createElement("div");
                    wrap.className  = "takafuji-prologue";
                    wrap.innerHTML  = prologueHtml;

                    contentEl.replaceWith(wrap);
                } else {
                    contentEl.classList.add("takafuji-prologue");
                    contentEl.innerHTML = prologueHtml;
                }
            }
        }

        const startBtn = document.getElementById("game_start");

        if (startBtn && (startBtn.textContent || "").trim() !== "Start") {
            startBtn.textContent        = "Start";
            startBtn.style.fontWeight   = "normal";
        }
    }

    function patchSetupScreens() {
        patchIntroScreen();
        const rmBtn = document.getElementById(takafujiRmDir === "back" ? "running_mate_id_back" : "running_mate_id_button");

        if (rmBtn && !rmBtn.dataset.takafujiClicked) {
            rmBtn.dataset.takafujiClicked = "1";
            rmBtn.click();
            return;
        }

        syncMoheijiContinue();

        document.querySelectorAll("#game_window button").forEach(function (btn) {
            if (/^CONTINUE$/i.test((btn.textContent || "").trim()) && btn.textContent.trim() !== "Next") {
                btn.textContent         = "Next";
                btn.style.textTransform = "none";
                btn.style.fontWeight    = "normal";
            } else if ((btn.textContent || "").trim() === "Next" && btn.style.fontWeight !== "normal") btn.style.fontWeight = "normal";
        });

        ["inner_window_2", "inner_window_3", "inner_window_4"].forEach(function (id) {
            const win = document.getElementById(id);
            if (!win) return;

            win.querySelectorAll("h3").forEach(function (h3) {
                let prev = h3.previousElementSibling;

                while (prev && (prev.tagName === "BR" || (prev.tagName === "P" && !prev.textContent.trim() && !prev.querySelector("select, button, input")))) {
                    const toRemove  = prev;
                    prev            = prev.previousElementSibling;

                    toRemove.remove();
                }
            });
        });

        const elecSel   = document.getElementById("election_id");
        const elecNext  = document.getElementById("election_id_button");

        if (elecSel && elecNext && !elecSel.dataset.takafujiInlineRow) {
            elecSel.dataset.takafujiInlineRow = "1";

            const row       = document.createElement("div");
            row.className   = "takafuji-inline-controls";
            const oldParent = elecNext.parentElement;

            elecSel.parentNode.insertBefore(row, elecSel);

            row.appendChild(elecSel);
            row.appendChild(elecNext);

            if (oldParent && oldParent !== row && !oldParent.textContent.trim() && !oldParent.querySelector("button, select, input")) oldParent.style.display = "none";
            const win2 = document.getElementById("inner_window_2");

            if (win2) Array.from(win2.querySelectorAll("p, br")).forEach(function (el) {
                if      (el.tagName === "BR")                                                                                                       el.style.display = "none";
                else if (!el.textContent.trim() && !el.querySelector("button, select, input, img") && !el.closest("#election_description_window"))  el.style.display = "none";
            });
        }

        const creditsEl = document.getElementById("credits");

        if (creditsEl && /This scenario was made by\s+@Frittutisna/i.test(creditsEl.textContent || "")) {
            const tw = document.createTreeWalker(creditsEl, NodeFilter.SHOW_TEXT, null, false);
            let tn;

            while ((tn = tw.nextNode())) {
                if (tn.nodeValue && /This scenario was made by\s+@Frittutisna/i.test(tn.nodeValue)) {
                    tn.nodeValue = tn.nodeValue.replace(/This scenario was made by\s+@Frittutisna[^.]*\.?/i, "Made by @Frittutisna with coding and English assistance by Gemini");
                }
            }
        }

        const candSel   = document.getElementById("candidate_id");
        const candBack  = document.getElementById("candidate_id_back");
        const candNext  = document.getElementById("candidate_id_button");

        if (candSel && (candBack || candNext) && !candSel.dataset.takafujiInlineRow) {
            candSel.dataset.takafujiInlineRow   = "1";
            const row                           = document.createElement("div");
            row.className                       = "takafuji-inline-controls";
            const oldParent                     = (candNext && candNext.parentElement) || (candBack && candBack.parentElement);

            candSel.parentNode.insertBefore(row, candSel);
            row.appendChild(candSel);

            if (candBack) row.appendChild(candBack);
            if (candNext) row.appendChild(candNext);

            if (oldParent && oldParent !== row && !oldParent.textContent.trim() && !oldParent.querySelector("button, select, input")) oldParent.style.display = "none";
            const win3 = document.getElementById("inner_window_3");

            if (win3) Array.from(win3.querySelectorAll("p, br")).forEach(function (el) {
                if      (el.tagName === "BR")                                                                                                                                   el.style.display = "none";
                else if (!el.textContent.trim() && !el.querySelector("button, select, input, img") && !el.closest("#candidate_description_window, .person_description_window")) el.style.display = "none";
            });
        }

        const candSum = document.getElementById("candidate_summary");

        if (candSum) candSum.querySelectorAll("li, p").forEach(function (el) {
            const txt = (el.textContent || "").trim();
            if (/^(Name|Party|Home State)\s*:/i.test(txt)) el.style.display = "none";
        });

        const win4      = document.getElementById("inner_window_4");
        const sel       = document.getElementById("game_type_id");
        const diffSel   = document.getElementById("difficulty_level_id");

        if (sel && !sel.dataset.takafujiPatched) {
            sel.innerHTML               = '<option value="2" selected>Two-Round Runoff</option>';
            sel.value                   = "2";
            sel.dataset.takafujiPatched = "1";
        }

        if (diffSel && !diffSel.dataset.takafujiPatched) {
            diffSel.dataset.takafujiPatched = "1";
            const medOpt = Array.from(diffSel.options).find(function (o) {return o.textContent.trim().toLowerCase() === "medium" || o.value === "3"});

            if (medOpt) {
                diffSel.value = medOpt.value;
                diffSel.dispatchEvent(new Event("change", {bubbles: true}));
            }
        }

        if (win4 && !win4.dataset.takafujiModeReordered) {
            win4.dataset.takafujiModeReordered = "1";
            win4.querySelectorAll("h3").forEach(function (h3) {if (/select your game mode/i.test((h3.textContent || "").trim())) h3.style.display = "none"});

            if (sel) {
                const selForm = sel.closest("#game_options, form");

                if (selForm)    selForm .style.display = "none";
                else            sel     .style.display = "none";
            }

            const descBox = document.getElementById("opponent_selection_description_window");
            const oppBack = document.getElementById("opponent_selection_id_back");
            const oppNext = document.getElementById("opponent_selection_id_button");

            if (descBox) descBox.innerHTML =
                "The Takafuji Student Council Presidential Election is contested across two rounds:<br>"                                                                                    +
                "<strong>Primary:</strong> Over 100 candidates compete during the campus festival. Candidates must clear the <strong>10%</strong> popular vote threshold to advance<br>"    +
                "<strong>Runoff:</strong> Advancing contenders face off in the Runoff, with the Presidency decided by the FPTP winner of the popular vote";

            const diffH3 = Array.from(win4.querySelectorAll("h3")).find(function (h3) {return /difficulty/i.test((h3.textContent || "").trim())});

            if (diffSel) {
                const topWrap           = document.createElement("div");
                topWrap.style.margin    = "0";
                topWrap.style.padding   = "0";

                if (diffH3) topWrap.appendChild(diffH3);

                const row           = document.createElement("div");
                row.className       = "takafuji-inline-controls";
                const oldBtnParent  = (oppNext && oppNext.parentElement) || (oppBack && oppBack.parentElement);

                row.appendChild(diffSel);

                if (oppBack) row.appendChild(oppBack);
                if (oppNext) row.appendChild(oppNext);

                topWrap.appendChild(row);

                if (oldBtnParent && oldBtnParent !== row && !oldBtnParent.textContent.trim() && !oldBtnParent.querySelector("button, select, input")) {
                    oldBtnParent.innerHTML = "";
                    oldBtnParent.style.setProperty("display", "none", "important");
                }

                const diffForm = document.getElementById("difficulty_level");
                if (diffForm && !diffForm.querySelector("select, input, button")) diffForm.style.display = "none";

                win4.insertBefore(topWrap, win4.firstChild);

                Array.from(win4.children).forEach(function (ch) {
                    if (ch === topWrap || ch === descBox)   return;
                    if (descBox && ch.contains(descBox))    return;

                    if (ch.querySelector && ch.querySelector("#game_type_id")) {
                        ch.style.display = "none";
                        return;
                    }

                    if (!ch.textContent.trim() && !ch.querySelector("button, select, input")) ch.style.display = "none";
                });
            }
        }

        const diffRadios    = document.querySelectorAll('input[name="difficulty_level_id"], #difficulty_level input[type="radio"]');
        const diffWrap      = diffRadios.length ? (diffRadios[0].closest("#difficulty_level, form") || diffRadios[0].parentElement) : null;

        if (diffWrap && !diffWrap.dataset.takafujiDiffRadioPatched) {
            const medRadio = Array.from(diffRadios).find(function (r) {return r.value === "3" || (r.nextSibling && /medium/i.test(r.nextSibling.textContent || ""))});

            if (medRadio) {
                diffWrap.dataset.takafujiDiffRadioPatched   = "1";
                medRadio.checked                            = true;

                medRadio.dispatchEvent(new Event("change", {bubbles: true}));
            }
        }
    }

    if (typeof MutationObserver !== "undefined") {
        const obs   = new MutationObserver(patchSetupScreens);
        const gw    = document.getElementById("game_window") || document.body;

        if (gw && gw.nodeType === 1) obs.observe(gw, {childList: true, subtree: true});
    }

    patchSetupScreens();
})();

(function initTakafujiShellUI() {
    if (typeof document === "undefined") return;

    function centerFloatingWindowOnce(el, fallbackW, fallbackH) {
        if (!el || el.dataset.takafujiCentered) return;
        el.dataset.takafujiCentered = "1";

        requestAnimationFrame(function () {
            const w = el.offsetWidth    || fallbackW || 420;
            const h = el.offsetHeight   || fallbackH || 280;

            el.style.left   = Math.max(12, Math.round(window.scrollX + (window.innerWidth   - w) / 2)) + "px";
            el.style.top    = Math.max(12, Math.round(window.scrollY + (window.innerHeight  - h) / 2)) + "px";
        });
    }

    function syncMobileModeLabel(enabled) {
        const mobileBtn = document.getElementById("mobileModeButton");
        if (!mobileBtn) return;

        const isEnabled         = typeof enabled === "boolean" ? enabled : (localStorage.getItem("mobileMode") === "true");
        mobileBtn.textContent   = "Mobile Mode";

        mobileBtn.setAttribute("aria-pressed", String(isEnabled));
    }

    function syncBenefitButton() {
        const btn = document.getElementById("takafujiBenefitBtn");
        if (!btn) return;

        const bw        = document.getElementById("benefitwindow");
        const isOpen    = Boolean(bw && bw.style.display !== "none" && getComputedStyle(bw).display !== "none");

        btn.setAttribute("aria-pressed", String(isOpen));
    }

    function syncConsoleButton() {
        const btn = document.getElementById("takafujiConsoleBtn");
        if (!btn) return;

        const term      = document.querySelector(".terminal-container");
        const isOpen    = Boolean(term && term.style.display !== "none" && getComputedStyle(term).display !== "none");

        btn.setAttribute("aria-pressed", String(isOpen));
    }

    function syncAchButton() {
        const btn = document.getElementById("achButton");
        if (!btn) return;

        const aw        = document.getElementById("achwindow");
        const isOpen    = Boolean(aw && aw.style.display !== "none" && getComputedStyle(aw).display !== "none");

        btn.setAttribute("aria-pressed", String(isOpen));
    }

    function getTakafujiAchievements() {
        if (typeof campaignTrail_temp !== "undefined" && campaignTrail_temp && campaignTrail_temp.achievements && Object.keys(campaignTrail_temp.achievements).length > 0) {
            return campaignTrail_temp.achievements;
        }

        const modName = (typeof getCurrentModName === "function" && getCurrentModName()) || window.modBeingPlayed;
        if (modName && typeof allAch === "object" && allAch && allAch[modName]) return allAch[modName];

        return {};
    }

    function isTakafujiAchUnlocked(achName, achData) {
        const modName = (typeof getCurrentModName === "function" && getCurrentModName()) || window.modBeingPlayed || "2010TK";
        if (typeof isAchievementUnlocked === "function") try {if (isAchievementUnlocked(modName, achName, achData)) return true} catch (e) {}

        try {
            const raw = localStorage.getItem("unlockedAch");

            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && (parsed[modName + ":" + achName] != null || parsed[achName] != null)) return true;
            }
        } catch (e) {}

        return false;
    }

    function renderTakafujiAchievements() {
        const contentEl = document.getElementById("achcontent");
        if (!contentEl) return;

        const achMap        = getTakafujiAchievements();
        const entries       = Object.entries(achMap).sort(function (a, b) {return a[0].localeCompare(b[0])});
        contentEl.innerHTML = "";

        if (entries.length === 0) {
            const empty         = document.createElement("div");
            empty.className     = "tk-ach-empty";
            empty.textContent   = "No achievements have been configured for this mod yet";

            contentEl.appendChild(empty);
            return;
        }

        const grid      = document.createElement("div");
        grid.className  = "tk-ach-grid";

        entries.forEach(function (pair) {
            const name          = pair[0];
            const data          = pair[1] || {};
            const unlocked      = isTakafujiAchUnlocked(name, data);
            const card          = document.createElement("div");
            card.className      = "tk-ach-card " + (unlocked ? "is-unlocked" : "is-locked");
            const iconWrap      = document.createElement("div");
            iconWrap.className  = "tk-ach-icon";

            function mountFallbackIcon() {
                iconWrap.innerHTML  = "";
                const glyph         = document.createElement("span");
                glyph.className     = "tk-ach-icon-fallback";
                glyph.textContent   = unlocked ? "★" : "✦";

                iconWrap.appendChild(glyph);
            }

            if (data.image) {
                const img   = document.createElement("img");
                img.src     = data.image;
                img.alt     = name;
                img.loading = "lazy";
                img.onerror = mountFallbackIcon;

                iconWrap.appendChild(img);
            } else mountFallbackIcon();

            const body          = document.createElement("div");
            body.className      = "tk-ach-body";
            const title         = document.createElement("div");
            title.className     = "tk-ach-title";
            title.textContent   = name;
            const desc          = document.createElement("div");
            desc.className      = "tk-ach-desc";
            desc.textContent    = data.description || "";

            body.appendChild(title);
            body.appendChild(desc);
            card.appendChild(iconWrap);
            card.appendChild(body);
            grid.appendChild(card);
        });

        contentEl.appendChild(grid);

        requestAnimationFrame(function () {
            const cards = grid.querySelectorAll(".tk-ach-card");
            const cols  = window.innerWidth <= 768 ? 1 : 2;

            const rows = Math.min(5, Math.ceil(cards.length / cols));
            if (rows <= 0) return;

            const endIdx = Math.min(cards.length, rows * cols) - 1;

            const lastCard = cards[endIdx];
            if (!lastCard) return;

            const bottom = lastCard.offsetTop + lastCard.offsetHeight;
            if (bottom > 0) contentEl.style.setProperty("max-height", (bottom + 10) + "px", "important");
        });
    }

    function patchAchievementsWindow() {
        const aw = document.getElementById("achwindow");

        if (aw && !aw.dataset.takafujiAchVisObserved && typeof MutationObserver !== "undefined") {
            aw.dataset.takafujiAchVisObserved = "1";
            new MutationObserver(syncAchButton).observe(aw, {attributes: true, attributeFilter: ["style", "class"]});
        }

        const closeBtn = document.getElementById("achclose");
        if (closeBtn && closeBtn.textContent.trim() !== "✕") closeBtn.textContent = "✕";

        syncAchButton();
    }

    function openTakafujiAchievements() {
        const aw = document.getElementById("achwindow");
        if (!aw) return;

        patchAchievementsWindow     ();
        renderTakafujiAchievements  ();

        aw.style.display = "block";

        centerFloatingWindowOnce    (aw, 680, 420);
        syncAchButton               ();
    }

    function closeTakafujiAchievements() {
        const aw = document.getElementById("achwindow");
        if (aw) aw.style.display = "none";

        syncAchButton();
    }

    function toggleAchievementsWindow() {
        const aw        = document.getElementById("achwindow");
        const isOpen    = Boolean(aw && aw.style.display !== "none" && getComputedStyle(aw).display !== "none");

        if (isOpen) closeTakafujiAchievements   ();
        else        openTakafujiAchievements    ();
    }

    function showTakafujiAchToast(achName, achData) {
        if (typeof document === "undefined" || !document.body) return;
        let stack = document.getElementById("tk-ach-toast-stack");

        if (!stack) {
            stack           = document.createElement("div");
            stack.id        = "tk-ach-toast-stack";
            stack.className = "tk-ach-toast-stack";

            document.body.appendChild(stack);
        }

        const toast         = document.createElement("div");
        toast.className     = "tk-ach-toast";
        const iconWrap      = document.createElement("div");
        iconWrap.className  = "tk-ach-icon";

        function mountFallback() {
            iconWrap.innerHTML  = "";
            const glyph         = document.createElement("span");
            glyph.className     = "tk-ach-icon-fallback";
            glyph.textContent   = "★";

            iconWrap.appendChild(glyph);
        }

        if (achData && achData.image) {
            const img   = document.createElement("img");
            img.src     = achData.image;
            img.alt     = achName;
            img.onerror = mountFallback;

            iconWrap.appendChild(img);
        } else mountFallback();

        const body          = document.createElement("div");
        body.className      = "tk-ach-body";
        const kicker        = document.createElement("div");
        kicker.className    = "tk-ach-toast-kicker";
        kicker.textContent  = "Achievement Unlocked";
        const title         = document.createElement("div");
        title.className     = "tk-ach-title";
        title.textContent   = achName;
        const desc          = document.createElement("div");
        desc.className      = "tk-ach-desc";
        desc.textContent    = (achData && achData.description) || "";

        body    .appendChild(kicker);
        body    .appendChild(title);
        body    .appendChild(desc);
        toast   .appendChild(iconWrap);
        toast   .appendChild(body);
        stack   .appendChild(toast);

        requestAnimationFrame(function () {toast.classList.add("is-visible")});

        setTimeout(function () {
            toast.classList.remove("is-visible");
            setTimeout(function () {toast.remove()}, 260);
        }, 4800);
    }

    function unlockTakafujiAchievement(achName) {
        const achMap    = getTakafujiAchievements();
        const achData   = achMap[achName];

        if (!achData)                                   return;
        if (isTakafujiAchUnlocked(achName, achData))    return;

        const modName   = (typeof getCurrentModName === "function" && getCurrentModName()) || window.modBeingPlayed || "2010TK";
        const key       = modName + ":" + achName;
        const record    = Object.assign({}, achData, {modName: modName, achName: achName});

        try {
            const raw       = localStorage.getItem("unlockedAch");
            const stored    = raw ? JSON.parse(raw) : {};
            stored[key]     = record;

            localStorage.setItem("unlockedAch", JSON.stringify(stored));
        } catch (e) {}

        try {if (typeof window.unlockedAch === "object" && window.unlockedAch !== null) window.unlockedAch[key] = record} catch (e) {}

        renderTakafujiAchievements  ();
        showTakafujiAchToast        (achName, achData);
    }

    if (typeof window !== "undefined") {
        window.openAchievements             = openTakafujiAchievements;
        window.closeAchievements            = closeTakafujiAchievements;
        window.addAllAchievements           = renderTakafujiAchievements;
        window.takafujiUnlockAchievement    = unlockTakafujiAchievement;
        window.unlockAchievement            = unlockTakafujiAchievement;
    }

    if (typeof window !== "undefined") {
        window.updateMobileModeButtonText = function (enabled) {syncMobileModeLabel(Boolean(enabled))};

        window.syncVariableChangesButton = function () {
            const button = document.getElementById("variableChangesButton");
            if (!button) return;

            const isEnabled = typeof variableChanges !== "undefined" && Boolean(variableChanges.enabled);
            button.setAttribute("aria-pressed", String(isEnabled));
            button.textContent = "Variables";
        };
    }

    window.addEventListener("keydown", function (ev) {
        if (ev.key !== "ArrowLeft" && ev.key !== "ArrowRight") return;

        const tgt = ev.target;
        if (tgt && (tgt.tagName === "INPUT" || tgt.tagName === "TEXTAREA" || (tgt.closest && tgt.closest("#takafuji_music_player")))) return;

        if (ev.key === "ArrowLeft" && document.querySelector("#question_form")) {
            ev.stopImmediatePropagation ();
            ev.stopPropagation          ();

            return;
        }

        if (document.querySelector(".final_menu_button, #results_container, #final_results_description")) {
            ev.stopImmediatePropagation ();
            ev.stopPropagation          ();
        }
    }, true);

    function patchBenefitCheckerWindow() {
        const bw = document.getElementById("benefitwindow");

        if (bw && !bw.dataset.takafujiBenefitVisObserved && typeof MutationObserver !== "undefined") {
            bw.dataset.takafujiBenefitVisObserved = "1";
            new MutationObserver(syncBenefitButton).observe(bw, {attributes: true, attributeFilter: ["style", "class"]});
        }

        syncBenefitButton();

        const closeBtn = document.getElementById("benefitclose");
        if (closeBtn && closeBtn.textContent.trim() !== "✕") closeBtn.textContent = "✕";

        const headerEl = document.getElementById("benefitwindowheader");

        if (headerEl) {
            Array.from(headerEl.childNodes).forEach(function (node) {
                if (node.nodeType === 3 && /Benefit/i.test(node.nodeValue || "")) {
                    if (node.nodeValue.trim() !== "Benefits") node.nodeValue = " Benefits";
                }
            });
        }

        const contentEl = document.getElementById("benefitcontent");
        if (!contentEl) return;

        let patchingBenefit = false;

        function formatBenefitContent() {
            if (patchingBenefit) return;
            patchingBenefit = true;

            try {
                Array.from(contentEl.childNodes).forEach(function (node) {
                    if      (node.nodeType === 3 && /Benefit Checker code/i.test(node.nodeValue || "")) node.remove();
                    else if (node.nodeType === 1 && node.tagName === "BR")                              node.remove();
                });

                contentEl.querySelectorAll("p").forEach(function (p) {
                    let html = p.innerHTML;

                    html = html.replace(/(<b>Answer:\s*<\/b>)'([\s\S]*?)'(?=<br\s*\/?>|$)/i, "$1$2");
                    html = html.replace(/Feedback:\s*<b>([\s\S]*?)<\/b>/gi, "<b>Feedback: </b>$1");
                    html = html.replace(/(^|<br\s*\/?>)\s*Feedback:\s*(?=<br\s*\/?>|$)/gi, "$1<b>Feedback: </b>");
                    html = html.replace(/(<br\s*\/?>\s*){2,}/gi, "<br>");
                    html = html.replace(/(<br\s*\/?>\s*)+$/gi, "");

                    if (p.innerHTML !== html) p.innerHTML = html;
                });
            } finally {patchingBenefit = false}
        }

        if (!contentEl.dataset.takafujiBenefitObserved && typeof MutationObserver !== "undefined") {
            contentEl.dataset.takafujiBenefitObserved = "1";
            new MutationObserver(formatBenefitContent).observe(contentEl, {childList: true, subtree: true, characterData: true});
        }

        formatBenefitContent();
    }

    function patchConsoleWindow(container) {
        if (!container) return;

        container.classList.remove("minimized");
        const header = container.querySelector(".terminal-header");

        if (header && !header.dataset.takafujiPatched) {
            header.dataset.takafujiPatched  = "1";
            header.innerHTML                = "";

            const closeBtn          = document.createElement("button");
            closeBtn.type           = "button";
            closeBtn.className      = "terminal-close";
            closeBtn.textContent    = "✕";

            closeBtn.addEventListener("click", function (ev) {
                ev.stopPropagation();

                container.style.display = "none";
                syncConsoleButton();
            });

            header.appendChild(closeBtn);
            header.appendChild(document.createTextNode("Console"));
        }

        const submitBtn = container.querySelector(".terminal-footer .submit-button");
        if (submitBtn && submitBtn.textContent.trim() !== "▶") submitBtn.textContent = "▶";

        const body = container.querySelector(".terminal-body");

        if (body && !body.dataset.takafujiTextPatched) {
            body.dataset.takafujiTextPatched = "1";

            const helpLines = [
                "global Oojima Yuuki; 0.05 # Boosts Yuuki globally by 0.05",
                "precinct Satsuki; TR; 0.02 # Boosts Satsuki in the Treasury HQ by 0.02",
                "optrng on # Toggles optimal RNG rolls",
                "answerhints on # Toggles color-coded answer hints",
                "sortanswers on # Sorts answers from best to worst",
                "reset # Resets all cheats",
            ];

            body.innerHTML = "";

            helpLines.forEach(function (text) {
                const line              = document.createElement("div");
                line.textContent        = text;
                line.style.color        = "#aaa";
                line.style.whiteSpace   = "pre-wrap";

                body.appendChild(line);
            });
        }

        if (body && !body.dataset.takafujiBodyObserved && typeof MutationObserver !== "undefined") {
            body.dataset.takafujiBodyObserved = "1";

            new MutationObserver(function (mutations) {
                let touched = false;

                for (let i = 0; i < mutations.length; i++) {
                    const added = mutations[i].addedNodes;

                    for (let j = 0; j < added.length; j++) {
                        const node = added[j];
                        if (!node || node.nodeType !== 1) continue;

                        const raw = node.textContent || "";

                        if (raw.startsWith("> ")) {
                            node.textContent        = "▶ " + raw.slice(2);
                            node.style.marginTop    = "1em";
                            touched                 = true;

                            const cmd   = raw.slice(2).trim();
                            const mh    = cmd.match(/^answerhints\s+(on|off)\b/i);
                            const ms    = cmd.match(/^sortanswers\s+(on|off)\b/i);

                            if (mh) {
                                takafujiAnswerHintsEnabled = mh[1].toLowerCase() === "on";
                                applyTakafujiQuestionCheats();
                            } else if (ms) {
                                takafujiSortAnswersEnabled = ms[1].toLowerCase() === "on";
                                applyTakafujiQuestionCheats();
                            } else if (/^reset\b/i.test(cmd)) {
                                takafujiAnswerHintsEnabled = false;
                                takafujiSortAnswersEnabled = false;

                                applyTakafujiQuestionCheats();
                            }
                        } else if (/Turned answer hints on/i.test(raw)) {
                            takafujiAnswerHintsEnabled = true;
                            applyTakafujiQuestionCheats();
                        } else if (/Turned answer hints off/i.test(raw)) {
                            takafujiAnswerHintsEnabled = false;
                            applyTakafujiQuestionCheats();
                        } else if (/Turned on answer sorting/i.test(raw)) {
                            takafujiSortAnswersEnabled = true;
                            applyTakafujiQuestionCheats();
                        } else if (/Turned off answer sorting/i.test(raw)) {
                            takafujiSortAnswersEnabled = false;
                            applyTakafujiQuestionCheats();
                        }
                    }
                }

                if (touched) body.scrollTop = body.scrollHeight;
            }).observe(body, {childList: true});
        }

        if (body && !body.dataset.takafujiHeightLocked) {
            requestAnimationFrame(function () {
                if (body.dataset.takafujiHeightLocked) return;
                const h = body.scrollHeight;

                if (h > 0) {
                    body.dataset.takafujiHeightLocked = "1";

                    body.style.setProperty("height",        h + "px", "important");
                    body.style.setProperty("max-height",    h + "px", "important");
                }
            });
        }

        if (!container.dataset.takafujiTermVisObserved && typeof MutationObserver !== "undefined") {
            container.dataset.takafujiTermVisObserved = "1";
            new MutationObserver(syncConsoleButton).observe(container, {attributes: true, attributeFilter: ["style", "class"]});
        }

        syncConsoleButton           ();
        centerFloatingWindowOnce    (container, 520, 320);

        window.toggleCampaignTerminal = function () {
            const isHidden          = container.style.display === "none";
            container.style.display = isHidden ? "flex" : "none";

            container.classList.remove("minimized");
            if (isHidden) centerFloatingWindowOnce(container, 520, 320);
            syncConsoleButton();

            return isHidden;
        };
    }

    let takafujiAnswerHintsEnabled      = false;
    let takafujiSortAnswersEnabled      = false;
    let takafujiCheatsMutating          = false;
    let takafujiReachedFirstQuestion    = false;

    function syncCheatAvailability() {
        const cheatToggleBtn = document.getElementById("takafujiCheatToggle");
        if (!cheatToggleBtn) return;

        const isEndingScreen = Boolean(document.querySelector("#results_container, #final_results_description, #play_again_button, .final_menu_button, .takafuji-end-nav"));

        if      (isEndingScreen)                                                                                takafujiReachedFirstQuestion = false;
        else if (document.querySelector("#question_form"))                                                      takafujiReachedFirstQuestion = true;
        else if (document.querySelector("#inner_window_1, #inner_window_2, #inner_window_3, #inner_window_4"))  takafujiReachedFirstQuestion = false;

        if (!takafujiReachedFirstQuestion && cheatToggleBtn.getAttribute("aria-pressed") === "true") {
            cheatToggleBtn.setAttribute("aria-pressed", "false");

            const footer    = document.querySelector(".footer");
            const hr        = footer ? footer.querySelector(":scope > hr") : null;
            const cheatBar  = document.getElementById("takafujiCheatBar");

            if (hr)         hr          .classList.remove("is-open");
            if (cheatBar)   cheatBar    .classList.remove("is-open");
        }

        cheatToggleBtn.disabled = !takafujiReachedFirstQuestion;
    }

    function lerpHintRgb(n) {
        const clamped = Math.max(0, Math.min(1, n));
        let r, g, b;

        if (clamped < 0.5) {
            const t = clamped * 2;

            r = Math.round(192 + (201 - 192) * t);
            g = Math.round(68  + (138 - 68)  * t);
            b = Math.round(68  + (28  - 68)  * t);
        } else {
            const t = (clamped - 0.5) * 2;

            r = Math.round(201 + (42  - 201) * t);
            g = Math.round(138 + (148 - 138) * t);
            b = Math.round(28  + (88  - 28)  * t);
        }

        return [r, g, b];
    }

    function scoreAnswerLive(aPk) {
        const ct = typeof campaignTrail_temp !== "undefined" ? campaignTrail_temp : null;
        if (!ct) return 0;

        const candId    = ct.candidate_id;
        const states    = ct.states_json || [];
        const statePop  = new Map();
        let totalPop    = 0;

        for (let i = 0; i < states.length; i++) {
            const pop = Number(states[i].fields.popular_votes) || 1;
            statePop.set(states[i].pk, pop);
            totalPop += pop;
        }

        const candIssues = new Map();
        (ct.candidate_issue_score_json || []).forEach(function (item) {if (item.fields.candidate == candId) candIssues.set(item.fields.issue, Number(item.fields.issue_score) || 0)});

        let score = 0;

        (ct.answer_score_issue_json || []).forEach(function (item) {
            if (Number(item.fields.answer) !== aPk) return;

            const issId     = item.fields.issue;
            const ansScore  = Number(item.fields.issue_score)       || 0;
            const imp       = Number(item.fields.issue_importance)  || 1;
            const baseScore = candIssues.has(issId) ? candIssues.get(issId) : 0;

            (ct.state_issue_score_json || []).forEach(function (sis) {
                if (sis.fields.issue !== issId) return;

                const stScore   = Number(sis.fields.state_issue_score)  || 0;
                const w         = Number(sis.fields.weight)             || 1;
                const pop       = statePop.get(sis.fields.state)        || 1;

                score += pop * w * imp * (Math.abs(stScore - baseScore) - Math.abs(stScore - ansScore));
            });
        });

        (ct.answer_score_global_json || []).forEach(function (item) {
            if (Number(item.fields.answer) !== aPk)                                 return;
            if (item.fields.candidate != null && item.fields.candidate != candId)   return;

            const mult  =   Number(item.fields.global_multiplier) || 0;
            score       +=  (item.fields.affected_candidate == candId ? 1 : -0.5) * mult * totalPop * 10;
        });

        (ct.answer_score_state_json || []).forEach(function (item) {
            if (Number(item.fields.answer) !== aPk)                                 return;
            if (item.fields.candidate != null && item.fields.candidate != candId)   return;

            const mult  =   Number(item.fields.state_multiplier)    || 0;
            const pop   =   statePop.get(item.fields.state)         || 1;
            score       +=  (item.fields.affected_candidate == candId ? 1 : -0.5) * mult * pop * 10;
        });

        return score;
    }

    function getAnswerLabel(inp) {
        if (inp.nextElementSibling && inp.nextElementSibling.tagName === "LABEL") return inp.nextElementSibling;
        return inp.id ? document.querySelector('#question_form label[for="' + CSS.escape(inp.id) + '"]') : null;
    }

    function applyTakafujiQuestionCheats() {
        const form = document.querySelector("#question_form form");
        if (!form) return;

        const inputs = Array.from(form.querySelectorAll("input[name='game_answers']"));
        if (!inputs.length) return;

        takafujiCheatsMutating = true;

        try {
            const items = inputs.map(function (inp, idx) {
                if (inp.dataset.takafujiOrigIdx === undefined) inp.dataset.takafujiOrigIdx = String(idx);

                const label = getAnswerLabel(inp);
                const br    = label && label.nextElementSibling && label.nextElementSibling.tagName === "BR" ? label.nextElementSibling : null;
                const aPk   = Number(inp.value);

                return {
                    inp     : inp,
                    label   : label,
                    br      : br,
                    aPk     : aPk,
                    origIdx : Number(inp.dataset.takafujiOrigIdx),
                    score   : scoreAnswerLive(aPk),
                };
            });

            if (takafujiSortAnswersEnabled) {
                const sorted = items.slice().sort(function (a, b) {
                    if (Math.abs(b.score - a.score) > 1e-6) return b.score - a.score;
                    return a.origIdx - b.origIdx;
                });

                let needsReorder = false;

                for (let i = 0; i < sorted.length; i++) {
                    if (sorted[i].inp !== inputs[i]) {
                        needsReorder = true;
                        break;
                    }
                }

                if (needsReorder) {
                    const checkedInp = form.querySelector("input[name='game_answers']:checked");

                    sorted.forEach(function (it) {
                        form.appendChild(it.inp);

                        if (it.label)   form.appendChild(it.label);
                        if (it.br)      form.appendChild(it.br);
                    });

                    if (checkedInp) checkedInp.checked = true;
                }
            } else {
                const restored = items.slice().sort(function (a, b) {return a.origIdx - b.origIdx});
                let needsRestore = false;

                for (let i = 0; i < restored.length; i++) {
                    if (restored[i].inp !== inputs[i]) {
                        needsRestore = true;
                        break;
                    }
                }

                if (needsRestore) {
                    const checkedInp = form.querySelector("input[name='game_answers']:checked");

                    restored.forEach(function (it) {
                        form.appendChild(it.inp);

                        if (it.label)   form.appendChild(it.label);
                        if (it.br)      form.appendChild(it.br);
                    });

                    if (checkedInp) checkedInp.checked = true;
                }
            }

            if (!takafujiAnswerHintsEnabled) {
                items.forEach(function (it) {
                    [it.inp, it.label].forEach(function (el) {
                        if (!el) return;
                        el.classList.remove("takafuji-answer-hint");

                        el.style.removeProperty("--tk-hint-color");
                        el.style.removeProperty("--tk-hint-ring");
                        el.style.removeProperty("--tk-hint-bg");
                        el.style.removeProperty("--tk-hint-bg-hover");
                        el.style.removeProperty("--tk-hint-bg-active");
                    });

                    if (it.inp)     it.inp      .removeAttribute("title");
                    if (it.label)   it.label    .removeAttribute("title");
                });

                return;
            }

            let minScore = Infinity;
            let maxScore = -Infinity;

            items.forEach(function (it) {
                if (it.score < minScore) minScore = it.score;
                if (it.score > maxScore) maxScore = it.score;
            });

            const range = maxScore - minScore;

            items.forEach(function (it) {
                const norm      = range > 1e-6 ? (it.score - minScore) / range : 0.5;
                const rgb       = lerpHintRgb(norm);
                const rgbStr    = rgb[0] + ", " + rgb[1] + ", " + rgb[2];
                const solid     = "rgb(" + rgbStr + ")";
                const ring      = "rgba(" + rgbStr + ", 0.24)";
                const bg        = "rgba(" + rgbStr + ", 0.11)";
                const bgHover   = "rgba(" + rgbStr + ", 0.18)";
                const bgActive  = "rgba(" + rgbStr + ", 0.24)";

                [it.inp, it.label].forEach(function (el) {
                    if (!el) return;
                    el.classList.add("takafuji-answer-hint");

                    el.style.setProperty("--tk-hint-color",     solid);
                    el.style.setProperty("--tk-hint-ring",      ring);
                    el.style.setProperty("--tk-hint-bg",        bg);
                    el.style.setProperty("--tk-hint-bg-hover",  bgHover);
                    el.style.setProperty("--tk-hint-bg-active", bgActive);

                    el.removeAttribute("title");
                });
            });
        } finally {takafujiCheatsMutating = false}
    }

    if (typeof MutationObserver !== "undefined") {
        const gw = document.getElementById("game_window");

        if (gw) {
            let cheatRaf = false;

            new MutationObserver(function () {
                syncCheatAvailability();

                if (takafujiCheatsMutating || (!takafujiAnswerHintsEnabled && !takafujiSortAnswersEnabled) || cheatRaf) return;
                cheatRaf = true;

                requestAnimationFrame(function () {
                    cheatRaf = false;
                    applyTakafujiQuestionCheats();
                });
            }).observe(gw, {childList: true, subtree: true, attributes: true, attributeFilter: ["title"]});
        }
    }

    function toggleConsoleWindow() {
        let term = document.querySelector(".terminal-container");

        if (!term) {
            if (typeof useConsoleCheats === "function") useConsoleCheats();
            term = document.querySelector(".terminal-container");

            if (term) {
                term.style.display = "flex";
                patchConsoleWindow(term);
            }

            syncConsoleButton();
            return;
        }

        const isHidden      = term.style.display === "none";
        term.style.display  = isHidden ? "flex" : "none";

        patchConsoleWindow  (term);
        syncConsoleButton   ();
    }

    function patchFooterAndCredits() {
        const footer = document.querySelector(".footer");

        if (footer && !footer.dataset.takafujiFooterPatched) {
            footer.dataset.takafujiFooterPatched = "1";
            footer.querySelectorAll(":scope > h4").forEach(function (h4) {if (/theme picker/i.test((h4.textContent || "").trim())) h4.remove()});

            const themePicker = document.getElementById("theme_picker");
            if (themePicker) themePicker.remove();

            const customThemeBtn = document.getElementById("custom_theme_button_container");
            if (customThemeBtn) customThemeBtn.remove();

            const goBackBtn = document.getElementById("goBackButton");
            if (goBackBtn) goBackBtn.textContent = "Exit";

            let hr = footer.querySelector(":scope > hr");

            if (!hr) {
                hr = document.createElement("hr");
                footer.appendChild(hr);
            }

            const cheatBar  = document.createElement("div");
            cheatBar.id     = "takafujiCheatBar";

            const benefitBtn        = document.createElement("button");
            benefitBtn.type         = "button";
            benefitBtn.id           = "takafujiBenefitBtn";
            benefitBtn.textContent  = "Benefits";

            benefitBtn.setAttribute("aria-pressed", "false");

            benefitBtn.addEventListener("click", function () {
                const bw = document.getElementById("benefitwindow");

                if (bw && bw.style.display !== "none") {
                    if (typeof hideBenefitChecker === "function")   hideBenefitChecker();
                    else                                            bw.style.display = "none";
                } else {
                    if      (typeof activateBenefitCheck === "function")    activateBenefitCheck();
                    else if (bw)                                            bw.style.display = "block";

                    patchBenefitCheckerWindow   ();
                    centerFloatingWindowOnce    (bw, 360, 260);
                }

                syncBenefitButton();
            });

            const consoleBtn        = document.createElement("button");
            consoleBtn.type         = "button";
            consoleBtn.id           = "takafujiConsoleBtn";
            consoleBtn.textContent  = "Console";

            consoleBtn.setAttribute     ("aria-pressed",    "false");
            consoleBtn.addEventListener ("click",           toggleConsoleWindow);

            cheatBar.appendChild(benefitBtn);
            cheatBar.appendChild(consoleBtn);

            let varBtn = document.getElementById("variableChangesButton");

            if (varBtn) {
                varBtn.removeAttribute("style");
                varBtn.textContent = "Variables";
                cheatBar.appendChild(varBtn);
            } else {
                varBtn              = document.createElement("button");
                varBtn.type         = "button";
                varBtn.id           = "variableChangesButton";
                varBtn.textContent  = "Variables";

                varBtn.setAttribute     ("aria-pressed", "false");
                varBtn.addEventListener ("click", function () {if (typeof toggleVariableChanges === "function") toggleVariableChanges()});
                cheatBar.appendChild    (varBtn);
            }

            if (varBtn && !varBtn.dataset.takafujiVarObserved && typeof MutationObserver !== "undefined") {
                varBtn.dataset.takafujiVarObserved = "1";

                new MutationObserver(function () {
                    if (varBtn.textContent.trim() !== "Variables") varBtn.textContent = "Variables";
                }).observe(varBtn, {childList: true, characterData: true, subtree: true});
            }

            hr.insertAdjacentElement("afterend", cheatBar);

            const cheatToggleBtn        = document.createElement("button");
            cheatToggleBtn.type         = "button";
            cheatToggleBtn.id           = "takafujiCheatToggle";
            cheatToggleBtn.textContent  = "Cheat";

            cheatToggleBtn.setAttribute("aria-pressed", "false");

            cheatToggleBtn.addEventListener("click", function () {
                if (cheatToggleBtn.disabled) return;

                const cheatOn = cheatToggleBtn.getAttribute("aria-pressed") !== "true";
                cheatToggleBtn.setAttribute("aria-pressed", String(cheatOn));

                hr          .classList.toggle("is-open", cheatOn);
                cheatBar    .classList.toggle("is-open", cheatOn);
            });

            const siteCredits   = document.getElementById("site_credits");
            const achBtnInit    = document.getElementById("achButton");

            if (achBtnInit) footer.insertBefore(achBtnInit, hr);

            footer.insertBefore(cheatToggleBtn, hr);
            if (goBackBtn) footer.insertBefore(goBackBtn, hr);

            if (siteCredits) {
                const mobileBtn     = document.getElementById("mobileModeButton");
                const transferBtn   = document.getElementById("dataTransferButton");

                if (mobileBtn)      mobileBtn   .remove();
                if (transferBtn)    transferBtn .remove();

                siteCredits.innerHTML       = "";
                siteCredits.style.display   = "none";
            }
        }

        const achBtn = document.getElementById("achButton");

        if (achBtn && !achBtn.dataset.takafujiAchBound) {
            achBtn.dataset.takafujiAchBound = "1";

            achBtn.removeAttribute  ("onclick");
            achBtn.setAttribute     ("aria-pressed", "false");
            achBtn.addEventListener ("click", toggleAchievementsWindow);
        }

        const strayTransferBtn = document.getElementById("dataTransferButton");
        if (strayTransferBtn) strayTransferBtn.remove();

        const goBackBtn = document.getElementById("goBackButton");
        if (goBackBtn && goBackBtn.textContent.trim() !== "Exit") goBackBtn.textContent = "Exit";

        if (goBackBtn && !goBackBtn.dataset.takafujiExitBound) {
            goBackBtn.dataset.takafujiExitBound = "1";
            goBackBtn.removeAttribute("onclick");

            goBackBtn.addEventListener("click", function (ev) {
                ev.preventDefault   ();
                ev.stopPropagation  ();

                const gw = document.getElementById("game_window") || document.body;

                if (!gw) {
                    window.location.href = "index.html";
                    return;
                }

                const oldOv     = document.getElementById("exit_mod_overlay");
                const oldWin    = document.getElementById("exit_mod_window");

                if (oldOv)  oldOv   .remove();
                if (oldWin) oldWin  .remove();

                const ct            = typeof campaignTrail_temp !== "undefined" ? campaignTrail_temp : null;
                const advisorUrl    = (ct && ct.election_json && ct.election_json[0] && ct.election_json[0].fields && ct.election_json[0].fields.advisor_url) || "https://file.garden/agPr6wzKlhVH5W33/TCT/Image/Advisor.jpg";
                const ov            = document.createElement("div");
                ov.className        = "overlay";
                ov.id               = "exit_mod_overlay";
                const win           = document.createElement("div");
                win.className       = "overlay_window";
                win.id              = "exit_mod_window";

                win.innerHTML =
                    '<div class="overlay_window_content" id="election_night_content">' +
                        '<h3>Advisor Feedback</h3>' +
                        '<img src="' + advisorUrl + '" width="208" height="128"/>' +
                        '<p>Are you sure you want to exit Takafuji Campaign Trail and return to the mod loader?</p>' +
                    '</div>' +
                    '<div class="overlay_buttons" id="exit_mod_buttons">' +
                        '<button id="confirm_exit_mod_button">Yes</button>' +
                        '<button id="cancel_exit_mod_button">No</button>' +
                    '</div>';

                gw.appendChild(ov);
                gw.appendChild(win);

                const yesBtn    = document.getElementById("confirm_exit_mod_button");
                const noBtn     = document.getElementById("cancel_exit_mod_button");

                if (yesBtn) yesBtn.addEventListener("click", function () {
                    if (typeof window._takafujiMusicCleanup === "function") try {window._takafujiMusicCleanup()} catch (e) {}
                    window.location.href = "index.html";
                });

                if (noBtn)  noBtn.addEventListener("click", function () {
                    ov  .remove();
                    win .remove();
                });
            });
        }

        syncMobileModeLabel     ();
        syncBenefitButton       ();
        syncConsoleButton       ();
        syncAchButton           ();
        syncCheatAvailability   ();

        if (typeof window.syncVariableChangesButton === "function") window.syncVariableChangesButton();

        patchBenefitCheckerWindow   ();
        patchAchievementsWindow     ();

        const term = document.querySelector(".terminal-container");
        if (term) patchConsoleWindow(term);
    }

    if (typeof MutationObserver !== "undefined" && document.body) {
        new MutationObserver(function (mutations) {
            for (let i = 0; i < mutations.length; i++) {
                const added = mutations[i].addedNodes;

                for (let j = 0; j < added.length; j++) {
                    const node = added[j];
                    if (node && node.nodeType === 1 && node.classList && node.classList.contains("terminal-container")) patchConsoleWindow(node);
                }
            }
        }).observe(document.body, {childList: true});
    }

    patchFooterAndCredits();
})();

//#endcode