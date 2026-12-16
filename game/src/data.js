// SUNLIT ATLAS data tables: 18 worlds, 121 object families, 14 modes.
// Every count claimed in the README is computed from these tables at runtime.

// Each world: bright sky gradient, layered backdrop style, ground, a hero
// landmark family, and the object drawers that populate its scenes.
export const WORLDS = [
  { name:"Coral Beach",      sky:["#7fe3ff","#e8fbff"], hill:"#ffd98a", ground:"#ffe9b0", accent:"#ff5d73", back:"waves",   hero:"Lighthouse",   pool:["palm","boat","umbrella","fish","bird","flower","rock","kite"] },
  { name:"Sunny Market",     sky:["#ffd76e","#fff6d8"], hill:"#ffb36b", ground:"#ffdf9e", accent:"#e63946", back:"skyline", hero:"Clock Tower",  pool:["house","tent","lantern","flag","flower","cart","bird","bush"] },
  { name:"Alpine Snow",      sky:["#aee7ff","#ffffff"], hill:"#cfeeff", ground:"#ffffff", accent:"#ff5964", back:"peaks",   hero:"Igloo",        pool:["pine","snowman","house","rock","bird","lantern","animal","flag"] },
  { name:"Desert Oasis",     sky:["#ffb35c","#fff1cf"], hill:"#f4a259", ground:"#ffd9a0", accent:"#2a9d8f", back:"dunes",   hero:"Palm Oasis",   pool:["cactus","palm","tent","rock","bird","flower","animal","flag"] },
  { name:"Sakura Town",      sky:["#ffc7dd","#fff5f8"], hill:"#ffb3c6", ground:"#ffe5ec", accent:"#c9184a", back:"hills",   hero:"Pagoda",       pool:["tree","house","lantern","bird","flower","bridge","kite","bush"] },
  { name:"Jungle Falls",     sky:["#8ff5c8","#f2fff7"], hill:"#38b000", ground:"#b7ef8a", accent:"#ff8500", back:"forest",  hero:"Waterfall",    pool:["palm","tree","mushroom","flower","animal","bird","rock","bush"] },
  { name:"Harbor Lights",    sky:["#90e0ef","#fefae0"], hill:"#48cae4", ground:"#caf0f8", accent:"#fb8500", back:"waves",   hero:"Tall Ship",    pool:["boat","lighthouse","bird","fish","flag","house","lantern","kite"] },
  { name:"Candy Village",    sky:["#ffc8dd","#fff0f6"], hill:"#ffafcc", ground:"#ffe5f1", accent:"#8338ec", back:"hills",   hero:"Candy Castle", pool:["house","mushroom","flower","tree","balloon","lantern","bush","kite"] },
  { name:"Autumn Farm",      sky:["#ffcf87","#fff7e6"], hill:"#e07a5f", ground:"#f2cc8f", accent:"#bc4749", back:"hills",   hero:"Red Barn",     pool:["tree","house","pumpkin","animal","fence","flower","cart","bird"] },
  { name:"Aurora Arctic",    sky:["#7bf1d3","#eafff8"], hill:"#90e0c0", ground:"#ffffff", accent:"#7209b7", back:"peaks",   hero:"Crystal Igloo",pool:["pine","snowman","animal","lantern","star","rock","house","flag"] },
  { name:"Golden Savanna",   sky:["#ffd166","#fff8e1"], hill:"#e9c46a", ground:"#f4d58d", accent:"#d62828", back:"dunes",   hero:"Acacia Tree",  pool:["tree","animal","rock","bush","bird","flower","tent","flag"] },
  { name:"Balloon Valley",   sky:["#a2d2ff","#ffffff"], hill:"#bde0fe", ground:"#d8f3dc", accent:"#ff006e", back:"hills",   hero:"Grand Balloon",pool:["balloon","house","tree","kite","cloud","flower","bird","bush"] },
  { name:"Mushroom Hollow",  sky:["#caffbf","#fdfff5"], hill:"#70d6a5", ground:"#d9f99d", accent:"#ef476f", back:"forest",  hero:"Giant Toadstool",pool:["mushroom","tree","flower","lantern","animal","bush","rock","bird"] },
  { name:"Citrus Grove",     sky:["#fefae0","#ffffff"], hill:"#ccd5ae", ground:"#e9edc9", accent:"#fb8500", back:"hills",   hero:"Orange Tree",  pool:["tree","house","flower","bird","cart","bush","kite","fence"] },
  { name:"Rainbow Canyon",   sky:["#ffd6a5","#fffaf0"], hill:"#ca7c5c", ground:"#eec9a3", accent:"#4361ee", back:"arches",  hero:"Rainbow Arch", pool:["cactus","rock","animal","bird","tent","flower","flag","bush"] },
  { name:"Pirate Cove",      sky:["#8ecae6","#fef9ef"], hill:"#219ebc", ground:"#ffe5b4", accent:"#d90429", back:"waves",   hero:"Pirate Ship",  pool:["boat","palm","flag","fish","bird","rock","tent","lantern"] },
  { name:"Winter Fair",      sky:["#caf0f8","#ffffff"], hill:"#ade8f4", ground:"#ffffff", accent:"#e63946", back:"skyline", hero:"Ferris Wheel", pool:["house","pine","snowman","lantern","tent","flag","animal","balloon"] },
  { name:"Cloud Kingdom",    sky:["#bdb2ff","#ffffff"], hill:"#ffc6ff", ground:"#fdffb6", accent:"#ff006e", back:"clouds",  hero:"Sky Castle",   pool:["cloud","balloon","kite","star","bird","tower","rainbow","flower"] },
];

// Object families: [name, drawer, main colour, accent colour].
// One parametric drawer per shape; each row is its own family with its own
// palette and detail, so the atlas honestly holds 121 distinct families.
const F = (name, drawer, c, a) => ({ name, drawer, c, a });
export const FAMILIES = [
  F("Oak Tree","tree","#2d9d4e","#8a5a2b"), F("Apple Tree","tree","#38b000","#e63946"),
  F("Cherry Tree","tree","#ff8fab","#7f4f24"), F("Maple Tree","tree","#f4842c","#9c6644"),
  F("Birch Tree","tree","#74c69d","#f1fa8c"), F("Willow Tree","tree","#95d5b2","#52796f"),
  F("Orange Tree","tree","#40916c","#fb8500"), F("Acacia Tree","tree","#588157","#bc6c25"),
  F("Pine Tree","pine","#1b7a43","#7f4f24"), F("Snow Pine","pine","#2a9d8f","#ffffff"),
  F("Blue Spruce","pine","#277da1","#90e0ef"), F("Golden Pine","pine","#e9c46a","#bc6c25"),
  F("Coconut Palm","palm","#2d9d4e","#8a5a2b"), F("Banana Palm","palm","#70e000","#ffd60a"),
  F("Palm Oasis","palm","#38b000","#48cae4"), F("Sunset Palm","palm","#588157","#ff8500"),
  F("Saguaro Cactus","cactus","#2a9d5f","#ff8fab"), F("Barrel Cactus","cactus","#40916c","#ffd60a"),
  F("Prickly Pear","cactus","#74c69d","#e63946"), F("Tall Cactus","cactus","#1b7a43","#ffffff"),
  F("Red Toadstool","mushroom","#e63946","#ffffff"), F("Blue Cap Shroom","mushroom","#4361ee","#caf0f8"),
  F("Giant Toadstool","mushroom","#ef476f","#fff3b0"), F("Golden Shroom","mushroom","#ffb703","#ffffff"),
  F("Purple Shroom","mushroom","#8338ec","#ffc8dd"),
  F("Sunflower","flower","#ffb703","#7f4f24"), F("Tulip","flower","#ef476f","#2d9d4e"),
  F("Daisy","flower","#ffffff","#ffd60a"), F("Rose Bush Bloom","flower","#e63946","#2d9d4e"),
  F("Lavender","flower","#9d4edd","#70e000"), F("Poppy","flower","#ff5400","#370617"),
  F("Lotus","flower","#ff8fab","#ffd60a"), F("Bluebell","flower","#4361ee","#74c69d"),
  F("Round Bush","bush","#40916c","#ff8fab"), F("Berry Bush","bush","#2d9d4e","#4361ee"),
  F("Hedge Ball","bush","#74c69d","#ffffff"), F("Fern Clump","bush","#38b000","#caffbf"),
  F("Grey Boulder","rock","#adb5bd","#6c757d"), F("Crystal Rock","rock","#90e0ef","#ffffff"),
  F("Mossy Stone","rock","#95a5a6","#70e000"), F("Amber Rock","rock","#f4a259","#bc6c25"),
  F("Cottage","house","#fff3b0","#e63946"), F("Red Barn","house","#d62828","#ffffff"),
  F("Blue Cottage","house","#caf0f8","#4361ee"), F("Gingerbread House","house","#bc6c25","#ffffff"),
  F("Candy House","house","#ffc8dd","#8338ec"), F("Beach Hut","house","#ffe5b4","#00b4d8"),
  F("Pagoda","tower","#e63946","#ffd60a"), F("Clock Tower","tower","#f4a261","#264653"),
  F("Sky Castle","tower","#e0aaff","#ff006e"), F("Candy Castle","tower","#ffafcc","#8338ec"),
  F("Stone Tower","tower","#ced4da","#e63946"), F("Wizard Tower","tower","#bdb2ff","#4361ee"),
  F("Lighthouse","lighthouse","#ffffff","#e63946"), F("Striped Beacon","lighthouse","#ffffff","#4361ee"),
  F("Camp Tent","tent","#fb8500","#023047"), F("Circus Tent","tent","#ffffff","#e63946"),
  F("Market Stall","tent","#ffd60a","#e63946"), F("Beach Tent","tent","#48cae4","#ffffff"),
  F("Sailboat","boat","#ffffff","#e63946"), F("Tall Ship","boat","#bc6c25","#ffffff"),
  F("Pirate Ship","boat","#6f4e37","#111111"), F("Fishing Boat","boat","#00b4d8","#ffd60a"),
  F("Canoe","boat","#e07a5f","#264653"),
  F("Grand Balloon","balloon","#ef476f","#ffd60a"), F("Sky Balloon","balloon","#4361ee","#ffffff"),
  F("Rainbow Balloon","balloon","#ff006e","#00f5d4"), F("Mint Balloon","balloon","#06d6a0","#ffffff"),
  F("Diamond Kite","kite","#ff006e","#ffd60a"), F("Dragon Kite","kite","#06d6a0","#ef476f"),
  F("Star Kite","kite","#ffd60a","#4361ee"), F("Rainbow Kite","kite","#8338ec","#00f5d4"),
  F("Puffy Cloud","cloud","#ffffff","#caf0f8"), F("Rain Cloud","cloud","#ced4da","#48cae4"),
  F("Sunset Cloud","cloud","#ffc8dd","#ff8fab"), F("Storm Cloud","cloud","#adb5bd","#ffd60a"),
  F("Seagull","bird","#ffffff","#ffb703"), F("Parrot","bird","#06d6a0","#ef476f"),
  F("Owl","bird","#bc6c25","#ffd60a"), F("Flamingo","bird","#ff8fab","#e63946"),
  F("Penguin","bird","#264653","#ffffff"), F("Bluebird","bird","#4361ee","#ffd60a"),
  F("Tropical Fish","fish","#fb8500","#ffffff"), F("Blue Tang","fish","#4361ee","#ffd60a"),
  F("Goldfish","fish","#ffb703","#ff5400"), F("Puffer Fish","fish","#ffe66d","#2a9d8f"),
  F("Cat","animal","#f4a261","#264653"), F("Dog","animal","#bc6c25","#ffffff"),
  F("Fox","animal","#f4842c","#ffffff"), F("Turtle","animal","#40916c","#ffd60a"),
  F("Frog","animal","#70e000","#ffffff"), F("Elephant","animal","#adb5bd","#ff8fab"),
  F("Giraffe","animal","#ffd60a","#bc6c25"), F("Panda","animal","#ffffff","#111111"),
  F("Paper Lantern","lantern","#ef476f","#ffd60a"), F("Gold Lantern","lantern","#ffb703","#e63946"),
  F("Teal Lantern","lantern","#06d6a0","#ffffff"), F("Violet Lantern","lantern","#8338ec","#ffc8dd"),
  F("Beach Umbrella","umbrella","#ef476f","#ffffff"), F("Striped Umbrella","umbrella","#4361ee","#ffffff"),
  F("Sun Umbrella","umbrella","#ffd60a","#fb8500"),
  F("Red Flag","flag","#e63946","#ffffff"), F("Pirate Flag","flag","#111111","#ffffff"),
  F("Rainbow Flag","flag","#ff006e","#ffd60a"), F("Bunting Flag","flag","#06d6a0","#ffffff"),
  F("Market Cart","cart","#bc6c25","#e63946"), F("Flower Cart","cart","#f4a261","#ef476f"),
  F("Fruit Cart","cart","#8a5a2b","#fb8500"),
  F("Snowman","snowman","#ffffff","#e63946"), F("Igloo","igloo","#eaf6ff","#90e0ef"),
  F("Crystal Igloo","igloo","#caf0f8","#7209b7"),
  F("Pumpkin","pumpkin","#fb8500","#2d9d4e"), F("Giant Pumpkin","pumpkin","#ff5400","#38b000"),
  F("Arched Bridge","bridge","#e07a5f","#ffffff"), F("Waterfall","waterfall","#48cae4","#ffffff"),
  F("Rainbow Arch","rainbow","#ef476f","#ffd60a"), F("Ferris Wheel","ferris","#ffffff","#e63946"),
  F("Wooden Fence","fence","#bc6c25","#ffffff"), F("Sun","sun","#ffd60a","#fb8500"),
  F("Moon","moon","#fff3b0","#ffb703"), F("Star","star","#ffd60a","#ffffff"),
];
export const familyByName = Object.fromEntries(FAMILIES.map(f => [f.name, f]));

// 14 modes: each changes diff count, timer, mistakes, hint cost or panel rule.
export const MODES = [
  { id:"classic",  name:"Classic",    diffs:7,  time:0,   mistakes:5, hints:3, note:"7 differences, relaxed" },
  { id:"rush",     name:"Timed Rush", diffs:7,  time:90,  mistakes:5, hints:2, note:"90 seconds on the clock" },
  { id:"zen",      name:"Zen",        diffs:6,  time:0,   mistakes:99,hints:9, note:"No timer, no fail" },
  { id:"hardcore", name:"Hardcore",   diffs:8,  time:120, mistakes:1, hints:0, note:"One mistake ends it" },
  { id:"mirror",   name:"Mirror",     diffs:7,  time:0,   mistakes:5, hints:3, note:"Right picture is flipped", mirror:true },
  { id:"lantern",  name:"Lantern",    diffs:7,  time:0,   mistakes:5, hints:3, note:"Search by lantern light", lantern:true },
  { id:"tiny",     name:"Tiny Hunt",  diffs:10, time:0,   mistakes:6, hints:3, note:"10 small differences", small:true },
  { id:"giant",    name:"Giant",      diffs:5,  time:0,   mistakes:5, hints:2, note:"5 huge differences", big:true },
  { id:"patterns", name:"Patterns",   diffs:7,  time:0,   mistakes:5, hints:3, note:"Shape changes only", patterns:true },
  { id:"daily",    name:"Daily Seed", diffs:7,  time:180, mistakes:5, hints:2, note:"Same scene for everyone today", daily:true },
  { id:"marathon", name:"Marathon",   diffs:12, time:240, mistakes:8, hints:4, note:"12 differences, long hunt" },
  { id:"kids",     name:"Kids Big",   diffs:5,  time:0,   mistakes:99,hints:9, note:"Big objects, gentle", big:true },
  { id:"expert",   name:"Expert 12",  diffs:12, time:150, mistakes:3, hints:1, note:"12 differences, 3 mistakes" },
  { id:"tour",     name:"Postcard Tour",diffs:7,time:0,   mistakes:5, hints:3, note:"Collect all 18 postcards", tour:true },
];

export const SCENES_PER_WORLD = 18; // 18 worlds x 18 = 324 procedural scenes
export const TOTAL_SCENES = WORLDS.length * SCENES_PER_WORLD;
export const DIFF_KINDS = ["recolor","vanish","appear","grow","flip","stripe","shift","swap"];
