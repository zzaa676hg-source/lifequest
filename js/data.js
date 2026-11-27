/* =========================================================================
   LifeQuest — game data (categories, difficulty, items, achievements)
   Everything here is static configuration; game logic lives in store.js
   ========================================================================= */
window.LQ = window.LQ || {};

LQ.CATEGORIES = {
  study:    { label: "Study",    icon: "book"    },
  health:   { label: "Health",   icon: "apple"   },
  personal: { label: "Personal", icon: "house"   },
  work:     { label: "Work",     icon: "pickaxe" },
  creative: { label: "Creative", icon: "note"    },
  social:   { label: "Social",   icon: "bubble"  }
};

/* Difficulty tiers are named after block materials */
LQ.DIFFICULTIES = {
  easy:   { label: "Wooden",  sub: "Easy",   xp: 10,  color: "#b5834a" },
  medium: { label: "Stone",   sub: "Medium", xp: 25,  color: "#9a9a9a" },
  hard:   { label: "Iron",    sub: "Hard",   xp: 50,  color: "#e3e3e3" },
  epic:   { label: "Diamond", sub: "Epic",   xp: 100, color: "#55e6e0" }
};

LQ.DAILY_BONUS = 10;          // extra XP for a daily quest
LQ.LATE_PENALTY = 0.10;       // XP lost per started hour after the deadline
LQ.LATE_FLOOR = 0.30;         // a late quest always keeps at least 30% of its XP
LQ.MAX_LEVEL_SHOWN = 20;      // length of the reward road

/* XP needed to go from `level` to `level + 1` */
LQ.xpForNext = function (level) { return 40 + 30 * level; };

/* Predefined daily quest pool — 3 are picked per day */
LQ.DAILY_POOL = [
  { id: "d-water",   title: "Drink 8 glasses of water",       category: "health",   difficulty: "easy"   },
  { id: "d-read",    title: "Read 10 pages of a book",         category: "study",    difficulty: "easy"   },
  { id: "d-workout", title: "Do a 30-minute workout",          category: "health",   difficulty: "medium" },
  { id: "d-tidy",    title: "Tidy up your room or desk",       category: "personal", difficulty: "easy"   },
  { id: "d-notes",   title: "Review today's lecture notes",    category: "study",    difficulty: "medium" },
  { id: "d-code",    title: "Practice coding for 1 hour",      category: "study",    difficulty: "hard"   },
  { id: "d-call",    title: "Call a friend or family member",  category: "social",   difficulty: "easy"   },
  { id: "d-walk",    title: "Walk 5,000 steps",                category: "health",   difficulty: "medium" },
  { id: "d-phone",   title: "No phone 1 hour before bed",      category: "personal", difficulty: "medium" },
  { id: "d-plan",    title: "Plan tomorrow in 5 minutes",      category: "work",     difficulty: "easy"   },
  { id: "d-words",   title: "Learn 10 new words",              category: "study",    difficulty: "easy"   },
  { id: "d-cook",    title: "Cook a healthy meal",             category: "health",   difficulty: "medium" },
  { id: "d-med",     title: "Meditate for 10 minutes",         category: "health",   difficulty: "easy"   },
  { id: "d-draw",    title: "Sketch or draw something",        category: "creative", difficulty: "easy"   },
  { id: "d-inbox",   title: "Clear your email inbox",          category: "work",     difficulty: "medium" },
  { id: "d-help",    title: "Help someone with a task",        category: "social",   difficulty: "medium" },
  { id: "d-music",   title: "Practice an instrument 20 min",   category: "creative", difficulty: "medium" }
];

/* -------------------------------------------------------------------------
   Wardrobe items. `unlock` is either {level:n} or {ach:"achievementId"}.
   Items without `unlock` are available from the start.
   ------------------------------------------------------------------------- */
LQ.SLOTS = [
  { id: "bodyType",   tab: "body",    label: "Character"   },
  { id: "skin",       tab: "body",    label: "Skin tone"   },
  { id: "eyes",       tab: "body",    label: "Eye colour"  },
  { id: "hairStyle",  tab: "hair",    label: "Hair style"  },
  { id: "hairColor",  tab: "hair",    label: "Hair colour" },
  { id: "top",        tab: "clothes", label: "Top"         },
  { id: "topColor",   tab: "clothes", label: "Top colour"  },
  { id: "pants",      tab: "clothes", label: "Bottoms"     },
  { id: "pantsColor", tab: "clothes", label: "Bottoms colour" },
  { id: "shoes",      tab: "clothes", label: "Shoes"       },
  { id: "armor",      tab: "armor",   label: "Armor set"   },
  { id: "head",       tab: "gear",    label: "Headwear"    },
  { id: "cape",       tab: "gear",    label: "Cape"        },
  { id: "held",       tab: "gear",    label: "Held item"   },
  { id: "pet",        tab: "pet",     label: "Companion"   }
];

LQ.TABS = [
  { id: "body",    label: "Body",    icon: "heart"  },
  { id: "hair",    label: "Hair",    icon: "star"   },
  { id: "clothes", label: "Clothes", icon: "shirt"  },
  { id: "armor",   label: "Armor",   icon: "shield" },
  { id: "gear",    label: "Gear",    icon: "sword"  },
  { id: "pet",     label: "Pet",     icon: "paw"    }
];

LQ.ITEMS = {
  bodyType: [
    { id: "male",   name: "Male" },
    { id: "female", name: "Female" }
  ],
  skin: [
    { id: "porcelain", name: "Porcelain", color: "#f6d7c3" },
    { id: "peach",     name: "Peach",     color: "#eebf98" },
    { id: "sand",      name: "Sand",      color: "#d9a679" },
    { id: "honey",     name: "Honey",     color: "#c28b5c" },
    { id: "caramel",   name: "Caramel",   color: "#a56c43" },
    { id: "cocoa",     name: "Cocoa",     color: "#7d4d2f" },
    { id: "espresso",  name: "Espresso",  color: "#593522" },
    { id: "zombie",    name: "Moss",      color: "#6fae6a", unlock: { level: 6 } },
    { id: "frost",     name: "Frost",     color: "#a9d8ef", unlock: { level: 11 } }
  ],
  eyes: [
    { id: "brown",  name: "Brown",    color: "#5b3a1e" },
    { id: "blue",   name: "Blue",     color: "#2f6fd6" },
    { id: "green",  name: "Green",    color: "#2f9a4a" },
    { id: "grey",   name: "Grey",     color: "#707a86" },
    { id: "amber",  name: "Amber",    color: "#d48a12", unlock: { level: 3 } },
    { id: "violet", name: "Void",     color: "#9b4dff", unlock: { level: 7 } },
    { id: "ruby",   name: "Redstone", color: "#e0262b", unlock: { level: 12 } }
  ],
  hairStyle: [
    { id: "short",  name: "Short"  },
    { id: "buzz",   name: "Buzz"   },
    { id: "bald",   name: "Bald"   },
    { id: "ponytail", name: "Ponytail" },
    { id: "long",   name: "Long",    unlock: { level: 2 } },
    { id: "bob",    name: "Bob",     unlock: { level: 4 } },
    { id: "mohawk", name: "Mohawk",  unlock: { level: 7 } }
  ],
  hairColor: [
    { id: "black",  name: "Black",   color: "#231a16" },
    { id: "brown",  name: "Brown",   color: "#5c3a1f" },
    { id: "blonde", name: "Blonde",  color: "#d9b25a" },
    { id: "ginger", name: "Ginger",  color: "#b5512a" },
    { id: "white",  name: "Snow",    color: "#e9e9ef", unlock: { level: 3 } },
    { id: "blue",   name: "Ocean",   color: "#2d6ee0", unlock: { level: 5 } },
    { id: "pink",   name: "Bubblegum", color: "#ff6fb5", unlock: { level: 6 } },
    { id: "lime",   name: "Slime",   color: "#6ddb3a", unlock: { level: 8 } },
    { id: "gold",   name: "Gold",    color: "#ffd23a", unlock: { level: 13 } }
  ],
  top: [
    { id: "tee",     name: "T-Shirt" },
    { id: "hoodie",  name: "Hoodie",        unlock: { level: 2 } },
    { id: "striped", name: "Striped Tee",   unlock: { level: 3 } },
    { id: "jacket",  name: "Open Jacket",   unlock: { level: 5 } },
    { id: "heart",   name: "Pixel-Heart Hoodie", unlock: { ach: "quests25" }, fixed: true },
    { id: "tux",     name: "Tuxedo",        unlock: { level: 9 }, fixed: true }
  ],
  topColor: [
    { id: "red",    name: "Red",     color: "#c8342f" },
    { id: "orange", name: "Orange",  color: "#e57a22" },
    { id: "yellow", name: "Yellow",  color: "#e8c23a" },
    { id: "green",  name: "Green",   color: "#3f9b3b" },
    { id: "teal",   name: "Teal",    color: "#1e9c9a" },
    { id: "blue",   name: "Blue",    color: "#3360c4" },
    { id: "purple", name: "Purple",  color: "#7a3fc0" },
    { id: "white",  name: "White",   color: "#e8e8e8" },
    { id: "black",  name: "Charcoal", color: "#2e2e33" },
    { id: "gold",   name: "Gold",    color: "#f2c230", unlock: { level: 10 } }
  ],
  pants: [
    { id: "pants",  name: "Trousers" },
    { id: "shorts", name: "Shorts",  unlock: { level: 3 } }
  ],
  pantsColor: [
    { id: "denim", name: "Denim",  color: "#334f8a" },
    { id: "black", name: "Black",  color: "#25252b" },
    { id: "khaki", name: "Khaki",  color: "#a68e5e" },
    { id: "grey",  name: "Grey",   color: "#6b6b73" },
    { id: "brown", name: "Brown",  color: "#5c3d24" },
    { id: "olive", name: "Olive",  color: "#55602e", unlock: { level: 4 } },
    { id: "white", name: "White",  color: "#dcdcdc", unlock: { level: 8 } }
  ],
  shoes: [
    { id: "grey",  name: "Grey",   color: "#4a4a4f" },
    { id: "white", name: "White",  color: "#e6e6e6" },
    { id: "brown", name: "Brown",  color: "#4b2e18" },
    { id: "red",   name: "Red",    color: "#b8262a" },
    { id: "neon",  name: "Neon",   color: "#3ef06a", unlock: { level: 6 } }
  ],
  armor: [
    { id: "none",     name: "No armor" },
    { id: "leather",  name: "Leather",   unlock: { level: 4 },  color: "#8b5a2b" },
    { id: "chain",    name: "Chainmail", unlock: { level: 6 },  color: "#9aa0a6" },
    { id: "iron",     name: "Iron",      unlock: { level: 8 },  color: "#d9d9d9" },
    { id: "gold",     name: "Gold",      unlock: { level: 10 }, color: "#f4cf3a" },
    { id: "diamond",  name: "Diamond",   unlock: { level: 13 }, color: "#4be0d8" },
    { id: "obsidian", name: "Obsidian",  unlock: { level: 16 }, color: "#3b2a55" }
  ],
  head: [
    { id: "none",     name: "Nothing" },
    { id: "headband", name: "Headband" },
    { id: "beanie",   name: "Beanie",       unlock: { level: 2 } },
    { id: "glasses",  name: "Glasses",      unlock: { level: 3 } },
    { id: "shades",   name: "Shades",       unlock: { level: 6 } },
    { id: "helmet",   name: "Armor Helmet", unlock: { level: 4 } },
    { id: "crown",    name: "Royal Crown",  unlock: { ach: "level10" } },
    { id: "pumpkin",  name: "Pumpkin Head", unlock: { ach: "nightowl" } }
  ],
  cape: [
    { id: "none",   name: "No cape" },
    { id: "red",    name: "Crimson Cape", unlock: { level: 5 } },
    { id: "blue",   name: "Royal Cape",   unlock: { level: 7 } },
    { id: "sunset", name: "Sunset Cape",  unlock: { ach: "streak3" } },
    { id: "void",   name: "Void Cape",    unlock: { ach: "streak7" } },
    { id: "legend", name: "Legend Cape",  unlock: { ach: "quests100" } }
  ],
  held: [
    { id: "none",    name: "Empty hand" },
    { id: "wsword",  name: "Wooden Sword" },
    { id: "torch",   name: "Torch",           unlock: { level: 3 } },
    { id: "spick",   name: "Stone Pickaxe",   unlock: { level: 4 } },
    { id: "book",    name: "Quest Book",      unlock: { ach: "study10" } },
    { id: "isword",  name: "Iron Sword",      unlock: { level: 7 } },
    { id: "dsword",  name: "Diamond Sword",   unlock: { level: 12 } },
    { id: "dpick",   name: "Diamond Pickaxe", unlock: { ach: "epic" } }
  ],
  /* Pets are rare: they need high levels */
  pet: [
    { id: "none",   name: "No pet" },
    { id: "pup",    name: "Pixel Pup",    unlock: { level: 12 } },
    { id: "cat",    name: "Cube Cat",     unlock: { level: 15 } },
    { id: "fox",    name: "Ember Fox",    unlock: { level: 18 } },
    { id: "dragon", name: "Baby Dragon",  unlock: { level: 20 } }
  ]
};

LQ.DEFAULT_LOOK = {
  bodyType: "male", pet: "none", skin: "peach", eyes: "brown", hairStyle: "short", hairColor: "brown",
  top: "tee", topColor: "red", pants: "pants", pantsColor: "denim",
  shoes: "grey", armor: "none", head: "none", cape: "none", held: "wsword"
};

/* World themes (also unlockable) */
LQ.THEMES = [
  { id: "meadow", name: "Meadow",     desc: "Sunny grass and dirt",      tex: "tex-dirt.png" },
  { id: "cave",   name: "Deep Cave",  desc: "Dark slate and torchlight", tex: "tex-deepslate.png", unlock: { level: 2 } },
  { id: "lava",   name: "Lava Lands", desc: "Hot rock and glowing ember", tex: "tex-lavarock.png", unlock: { level: 5 } },
  { id: "void",   name: "Void Isles", desc: "Starry purple stone",        tex: "tex-void.png", unlock: { level: 9 } }
];

/* -------------------------------------------------------------------------
   Achievements. `metric` names a function in LQ.metrics (store.js)
   ------------------------------------------------------------------------- */
LQ.ACHIEVEMENTS = [
  { id: "first",     name: "First Step",      desc: "Complete your very first quest.",            icon: "check",    metric: "completed", goal: 1   },
  { id: "quests5",   name: "Warming Up",      desc: "Complete 5 quests.",                          icon: "sword",    metric: "completed", goal: 5   },
  { id: "quests25",  name: "Quest Hunter",    desc: "Complete 25 quests.",                         icon: "trophy",   metric: "completed", goal: 25  },
  { id: "quests100", name: "Living Legend",   desc: "Complete 100 quests.",                        icon: "crown",    metric: "completed", goal: 100 },
  { id: "planner",   name: "Master Planner",  desc: "Create 10 quests of your own.",               icon: "calendar", metric: "created",   goal: 10  },
  { id: "daily3",    name: "Daily Grinder",   desc: "Finish all 3 daily quests in one day.",       icon: "scroll",   metric: "dailyAll",  goal: 1   },
  { id: "streak3",   name: "On Fire",         desc: "Keep a 3-day completion streak.",             icon: "fire",     metric: "bestStreak", goal: 3  },
  { id: "streak7",   name: "Unstoppable",     desc: "Keep a 7-day completion streak.",             icon: "fire",     metric: "bestStreak", goal: 7  },
  { id: "study10",   name: "Bookworm",        desc: "Complete 10 Study quests.",                   icon: "book",     metric: "cat_study",  goal: 10 },
  { id: "health10",  name: "Healthy Hearts",  desc: "Complete 10 Health quests.",                  icon: "apple",    metric: "cat_health", goal: 10 },
  { id: "ontime",    name: "Right on Time",   desc: "Finish 5 quests before their deadline.",     icon: "clock",    metric: "onTime",    goal: 5   },
  { id: "epic",      name: "Diamond Hands",   desc: "Complete a Diamond (epic) quest.",            icon: "gem",      metric: "epic",      goal: 1   },
  { id: "nightowl",  name: "Night Owl",       desc: "Complete a quest between 10 PM and 4 AM.",    icon: "moon",     metric: "night",     goal: 1   },
  { id: "stylist",   name: "Stylist",         desc: "Change your character's look 10 times.",      icon: "shirt",    metric: "lookChanges", goal: 10 },
  { id: "xp1000",    name: "Orb Collector",   desc: "Earn 1,000 XP in total.",                     icon: "orb",      metric: "xp",        goal: 1000 },
  { id: "level5",    name: "Iron Will",       desc: "Reach level 5.",                              icon: "star",     metric: "level",     goal: 5   },
  { id: "level10",   name: "Crowned",         desc: "Reach level 10.",                             icon: "crown",    metric: "level",     goal: 10  },
  { id: "level15",   name: "Obsidian Mind",   desc: "Reach level 15.",                             icon: "gem",      metric: "level",     goal: 15  }
];

/* Motivational tips shown on the dashboard */
LQ.TIPS = [
  "Break a big quest into smaller Wooden quests — every block counts.",
  "Diamond quests give 10x the XP of Wooden ones. Pick one hard thing today!",
  "Complete a quest every day to keep your streak flame burning.",
  "New gear unlocks as you level up. Check the Wardrobe after each level!",
  "Finish all three daily quests to earn the Daily Grinder achievement.",
  "Give a quest a deadline time — finishing late costs 10% XP for every hour.",
  "Pets join you from level 12. The Baby Dragon waits at level 20!",
  "Quests done after 10 PM count for the Night Owl achievement… but sleep matters too!"
];
