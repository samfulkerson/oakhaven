// Oakhaven scavenging server (a Cloudflare Worker with one KV namespace bound as SCAV).
//
// Followers playing as a survivor on surviveoakhaven.com can search spots around town and carry what they find back to
// the laundromat. This worker decides what each search turns up, and keeps the day's tally so it can't unbalance the game:
//   - each survivor gets RUNS_PER_SURVIVOR counted runs per game day
//   - every counted run banks everything it carries home (Scavenging v2, Day 43). The stockpile takes up to CAMP_CAP of each
//     item a day straight from runs; anything past that goes to the Cache, a stash outside the fence that the nightly uses to
//     top the stockpile up on slower days (so the camp still grows at a steady pace however many people play)
//   - buildings get picked over: every banked search at a spot makes the next one there likelier to turn up nothing, until
//     it's picked clean (PICK_CLEAN searches); it all refills when the day turns over
// The nightly script reads GET /totals?day=N when it closes day N: totals go to the stockpile, cache to the Cache.
//
// A run in progress lives in a signed token the browser holds (nothing is written until the haul is dropped off), so the
// free KV write allowance only gets one write per finished run. The signing key is made by the worker itself on first use
// and kept in KV: nobody ever has to copy or paste it.
//
// Personal links: Sam DMs each survivor their own link (surviveoakhaven.com/?k=...). Once a survivor's link has been handed
// out, only that link makes counted runs as them; a survivor with no link yet is explore-only. Sam gets the links from /admin.html with his own private admin key
// (KV "admin-key"). "New link" bumps the survivor's version (KV "lv:<name>"), which kills the old link.

// ---- the knobs: change these numbers to rebalance (then Save and deploy in the Cloudflare dashboard)
const RUNS_PER_SURVIVOR = 3;
const PICK_CLEAN = 10;                // banked searches at one spot in a day before it's picked clean (each one before that adds a tenth to the chance of nothing)
const CAMP_CAP = { Food: 15, Water: 10, Ammo: 20, Medicine: 3, Scrap: 10 };
const SEARCHES_PER_RUN = 8;           // buildings one trip can search (the game also sends you home once your arms, or your pack, are full: 3 finds, up to 6 with a rucksack)
const SEARCH_GAP_MS = 2500;           // a search takes a couple of seconds; faster than this isn't a person playing
const MIN_RUN_MS = 20000;             // out the gate, somewhere, and back
const RUN_TTL_MS = 3 * 60 * 60 * 1000;    // an abandoned run expires
// what a search turns up, by kind of spot: [item, min, max, weight]; 'none' = nothing there
const LOOT = {
  crate: [['none', 0, 0, 20], ['Food', 1, 2, 25], ['Water', 1, 2, 20], ['Scrap', 1, 2, 20], ['Ammo', 2, 4, 15]],
  shelf: [['none', 0, 0, 15], ['Food', 1, 3, 40], ['Water', 1, 2, 30], ['Medicine', 1, 1, 10], ['Scrap', 1, 1, 5]],
  hosp:  [['none', 0, 0, 15], ['Medicine', 1, 2, 50], ['Water', 1, 2, 20], ['Food', 1, 1, 10], ['Scrap', 1, 1, 5]],   // Mercy Hospital, since the lights came on (Day 47): the best place for medicine
  cop:   [['none', 0, 0, 20], ['Ammo', 2, 5, 45], ['Scrap', 1, 2, 15], ['Food', 1, 1, 10], ['Water', 1, 1, 10]],   // the police station: the best place for ammo
  bags:  [['none', 0, 0, 15], ['Food', 1, 2, 28], ['Water', 1, 2, 22], ['Scrap', 1, 2, 20], ['Medicine', 1, 1, 15]],   // the airport terminal: what people packed
  med:   [['none', 0, 0, 25], ['Medicine', 1, 1, 35], ['Water', 1, 1, 25], ['Food', 1, 1, 15]],
  // Millbrook, across the bay (Day 55 or so): fewer hands have been through it, so the good places are better than anything left in Oakhaven
  mb_food:  [['none', 0, 0, 12], ['Food', 2, 4, 58], ['Water', 1, 3, 30]],
  mb_med:   [['none', 0, 0, 15], ['Medicine', 1, 2, 55], ['Water', 1, 2, 15], ['Food', 1, 2, 15]],
  mb_ammo:  [['none', 0, 0, 15], ['Ammo', 3, 6, 60], ['Scrap', 1, 2, 15], ['Medicine', 1, 1, 10]],
  mb_scrap: [['none', 0, 0, 12], ['Scrap', 2, 4, 62], ['Water', 1, 2, 13], ['Food', 1, 2, 13]],
  // inside a building, one cabinet at a time (INSIDE below)
  in_scrap: [['none', 0, 0, 20], ['Scrap', 1, 2, 60], ['Water', 1, 1, 10], ['Ammo', 1, 3, 10]],
  in_vault: [['none', 0, 0, 4], ['Medicine', 2, 3, 80], ['Water', 1, 2, 16]],
  in_guard: [['none', 0, 0, 4], ['Medicine', 1, 3, 56], ['Ammo', 3, 6, 40]],
  in_armory: [['none', 0, 0, 4], ['Ammo', 4, 8, 80], ['Scrap', 1, 2, 16]],
  in_riot: [['none', 0, 0, 4], ['Ammo', 3, 6, 66], ['Scrap', 1, 2, 30]],
  in_lost: [['none', 0, 0, 4], ['Food', 1, 3, 32], ['Water', 1, 3, 26], ['Medicine', 1, 2, 24], ['Scrap', 2, 3, 14]],
  in_pantry: [['none', 0, 0, 4], ['Food', 2, 3, 76], ['Water', 1, 2, 20]],
  in_stock: [['none', 0, 0, 4], ['Scrap', 2, 4, 80], ['Water', 1, 2, 16]],
  in_cooler: [['none', 0, 0, 10], ['Water', 1, 3, 90]],
  in_evidence: [['none', 0, 0, 25], ['Food', 1, 2, 30], ['Scrap', 1, 2, 25], ['Ammo', 1, 3, 10], ['Medicine', 1, 1, 10]],
  // fishing off the piers and at the pond: what's on the line once it's hooked (the boot, the weeds and the odd tackle box included)
  fish_bay:  [['none', 0, 0, 15], ['Food', 1, 1, 40], ['Food', 2, 2, 30], ['Food', 3, 3, 12], ['Ammo', 2, 4, 3]],
  fish_pond: [['none', 0, 0, 8], ['Food', 1, 1, 45], ['Food', 2, 2, 33], ['Food', 3, 3, 14]],
  // Millbrook's own three waters, the same odds as this side of the bay
  fish_mlake: [['none', 0, 0, 8], ['Food', 1, 1, 45], ['Food', 2, 2, 33], ['Food', 3, 3, 14]],
  fish_mriver: [['none', 0, 0, 8], ['Food', 1, 1, 45], ['Food', 2, 2, 33], ['Food', 3, 3, 14]],
  fish_mharbor: [['none', 0, 0, 15], ['Food', 1, 1, 40], ['Food', 2, 2, 30], ['Food', 3, 3, 12], ['Ammo', 2, 4, 3]],
};
// Millbrook's doors, and what each turns up. They only count once the tugboat runs and data.json "millbrook" is open; the ones marked 1 need clearing first (millbrook.cleared)
const MILL = { clinic: ['mb_med', 1], fire: ['med'], sheriff: ['mb_ammo', 1], pawn: ['cop'], market: ['mb_food'], cannery: ['mb_food', 1], hardware: ['mb_scrap'], lumber: ['mb_scrap'], boatshop: ['mb_scrap'], truckstop: ['shelf'], depot: ['bags'], motel: ['bags'], high: ['mb_med', 1], lodge: ['mb_food'], brewery: ['shelf'], lindas: ['bags'], cabin1: ['bags'], cabin2: ['mb_scrap'], roxy: ['shelf'] };
// buildings you walk through (INDOOR on the page): every cabinet, locker and shelf in them, and what each turns up. The spot is "i:<building>:<thing>".
// The ones marked 1 are behind the locked door: this trip has to have the keycard off the 'card' spot first
const INSIDE = {
  millroxy: {'card': ['bags'], 'coat': ['bags'], 'under': ['bags'], 'usher': ['crate'], 'till': ['bags'], 'coats': ['bags'], 'candy': ['shelf'], 'popcorn': ['shelf'], 'soda': ['shelf'], 'lk1': ['in_pantry', 1], 'lk2': ['in_cooler', 1]},
  church: { pew: ['bags'], poor: ['bags'], food: ['shelf'] },
  milllumber: {'card': ['crate'], 'stack': ['mb_scrap'], 'offcuts': ['crate'], 'bench': ['in_scrap'], 'files': ['in_scrap'], 'table': ['shelf'], 'icebox': ['shelf'], 'desk': ['bags'], 'lockers': ['bags'], 'lk1': ['in_stock', 1], 'lk2': ['in_stock', 1]},
  millboatshop: {'card': ['crate'], 'motors': ['mb_scrap'], 'chandlery': ['in_scrap'], 'paint': ['in_scrap'], 'bench': ['crate'], 'counter': ['bags'], 'desk': ['bags'], 'files': ['crate'], 'lk1': ['in_stock', 1], 'lk2': ['in_stock', 1]},
  milltruckstop: {'card': ['bags'], 'pie': ['shelf'], 'cooler': ['in_cooler'], 'aisle1': ['shelf'], 'aisle2': ['shelf'], 'aisle3': ['shelf'], 'till': ['bags'], 'logs': ['bags'], 'lockers': ['bags'], 'lk1': ['in_pantry', 1], 'lk2': ['in_pantry', 1]},
  milldepot: {'card': ['bags'], 'till': ['bags'], 'vend': ['shelf'], 'table': ['shelf'], 'bags1': ['bags'], 'bags2': ['bags'], 'shelf': ['bags'], 'cart': ['bags'], 'lk1': ['in_lost', 1], 'lk2': ['in_lost', 1]},
  millmotel: {'card': ['bags'], 'case3': ['bags'], 'bags2': ['bags'], 'letter': ['bags'], 'dresser': ['bags'], 'wash': ['crate'], 'linen': ['bags'], 'desk': ['bags'], 'vend': ['in_cooler'], 'lk1': ['in_pantry', 1], 'lk2': ['in_cooler', 1]},
  milllodge: {'card': ['bags'], 'chair': ['bags'], 'coffee': ['shelf'], 'supper': ['mb_food'], 'wood': ['shelf'], 'fridge': ['mb_food'], 'pantry': ['shelf'], 'lockers': ['bags'], 'skis': ['crate'], 'lk1': ['in_pantry', 1], 'lk2': ['in_pantry', 1]},
  millbrewery: {'card': ['crate'], 'kettle': ['in_scrap'], 'tank': ['in_cooler'], 'malt': ['shelf'], 'line': ['crate'], 'crates': ['in_cooler'], 'empties': ['shelf'], 'bar': ['shelf'], 'table': ['bags'], 'lk1': ['in_cooler', 1], 'lk2': ['in_pantry', 1]},
  milllindas: {'card': ['bags'], 'armchair': ['bags'], 'coffee': ['bags'], 'books': ['bags'], 'drawer': ['bags'], 'trunk': ['bags'], 'fridge': ['shelf'], 'cups': ['shelf'], 'potting': ['crate'], 'lk1': ['in_pantry', 1], 'lk2': ['in_pantry', 1]},
  millcannery: {'card': ['shelf'], 'dock': ['mb_food'], 'dock2': ['bags'], 'fork': ['in_scrap'], 'desk': ['bags'], 'lockers': ['bags'], 'line': ['mb_scrap'], 'knives': ['crate'], 'valve': ['mb_scrap'], 'lk1': ['in_pantry', 1], 'lk2': ['in_pantry', 1]},
  millhigh: {'card': ['med'], 'cots': ['bags'], 'bags': ['bags'], 'aid': ['med'], 'lockers': ['bags'], 'lockers2': ['bags'], 'teacher': ['bags'], 'kitchen': ['shelf'], 'lk1': ['mb_med', 1], 'lk2': ['in_guard', 1]},
  millsheriff: {'card': ['cop'], 'cell2': ['bags'], 'cell3': ['bags'], 'evid': ['bags'], 'evid2': ['med'], 'frontd': ['bags'], 'vend': ['shelf'], 'desk': ['cop'], 'lockers': ['mb_ammo'], 'lk1': ['in_armory', 1], 'lk2': ['in_riot', 1]},
  millclinic: {'card': ['med'], 'exam': ['mb_med'], 'lab': ['in_scrap'], 'cold': ['med'], 'cots': ['bags'], 'waste': ['mb_med'], 'desk': ['bags'], 'lockers': ['bags'], 'lk1': ['mb_med', 1], 'lk2': ['in_vault', 1]},
  millhardware: {'card': ['shelf'], 'paint': ['shelf'], 'mix': ['mb_scrap'], 'lumber': ['crate'], 'saw': ['in_scrap'], 'nails': ['mb_scrap'], 'tools': ['crate'], 'plumb': ['in_scrap'], 'till': ['bags'], 'lk1': ['in_stock', 1], 'lk2': ['in_stock', 1]},
  millfire: {'card': ['shelf'], 'gear': ['bags'], 'fridge': ['mb_food'], 'cupboard': ['shelf'], 'comp': ['in_scrap'], 'pump': ['mb_scrap'], 'tools': ['crate'], 'bunk': ['bags'], 'lockers': ['bags'], 'lk1': ['mb_med', 1], 'lk2': ['in_vault', 1]},
  millpawn: {'card': ['bags'], 'boxes': ['shelf'], 'bench': ['mb_scrap'], 'rings': ['bags'], 'watches': ['bags'], 'window': ['bags'], 'pawned': ['crate'], 'tools': ['in_scrap'], 'lockers': ['bags'], 'lk1': ['mb_ammo', 1], 'lk2': ['in_vault', 1]},
  millmarket: {'card': ['shelf'], 'case': ['mb_food'], 'stock': ['mb_food'], 'cans': ['shelf'], 'dry': ['shelf'], 'jars': ['shelf'], 'soda': ['shelf'], 'produce': ['crate'], 'till': ['bags'], 'lk1': ['in_pantry', 1], 'lk2': ['in_pantry', 1]},
  freight: {'tuna': ['shelf'], 'pallet': ['crate'], 'crates': ['crate'], 'lk1': ['in_pantry', 1], 'lk2': ['in_cooler', 1], 'desk': ['bags'], 'lockers': ['bags'], 'fridge': ['in_cooler'], 'scale': ['bags'], 'parcels': ['bags'], 'card': ['bags'], 'bench': ['in_scrap'], 'coal': ['in_scrap']},
  fair: {'prizes': ['crate'], 'top': ['bags'], 'candy': ['shelf'], 'cooler': ['in_cooler'], 'lk1': ['in_riot', 1], 'lk2': ['in_vault', 1], 'till': ['bags'], 'spool': ['bags'], 'card': ['bags'], 'lost': ['bags'], 'aid': ['med'], 'costumes': ['bags']},
  greenhouse: {'seeds': ['shelf'], 'trays': ['shelf'], 'bench': ['in_scrap'], 'tools': ['in_scrap'], 'lk1': ['in_stock', 1], 'lk2': ['in_vault', 1], 'bed1': ['shelf'], 'bed2': ['shelf'], 'card': ['bags'], 'pump': ['in_cooler'], 'crate': ['in_scrap']},
  hangar: {'card': ['bags'], 'drums': ['in_scrap'], 'parts': ['in_scrap'], 'chest': ['in_scrap'], 'lk1': ['in_vault', 1], 'lk2': ['in_riot', 1], 'table': ['shelf'], 'cooler': ['in_cooler'], 'locker': ['bags'], 'bench': ['in_scrap'], 'spares': ['crate']},
  radio: {'desk': ['in_scrap'], 'tapes': ['crate'], 'records': ['bags'], 'sleeves': ['bags'], 'lk1': ['in_lost', 1], 'lk2': ['in_stock', 1], 'card': ['bags'], 'fridge': ['in_cooler'], 'cupboard': ['shelf'], 'rack': ['in_scrap'], 'radio': ['in_scrap']},
  maple: {'toys': ['bags'], 'medicine': ['med'], 'lk1': ['in_pantry', 1], 'lk2': ['in_pantry', 1], 'fridge': ['in_cooler'], 'cupboards': ['shelf'], 'couch': ['bags'], 'card': ['bags'], 'bench': ['in_scrap'], 'car': ['bags']},
  farm: {'jars': ['shelf'], 'dry': ['shelf'], 'settee': ['bags'], 'lk1': ['in_armory', 1], 'lk2': ['in_vault', 1], 'range': ['shelf'], 'icebox': ['in_cooler'], 'card': ['bags'], 'boots': ['bags'], 'swing': ['bags'], 'potting': ['in_scrap']},
  storage: {'sofa': ['bags'], 'dresser': ['bags'], 'amps': ['in_scrap'], 'kit': ['crate'], 'tubs': ['shelf'], 'cartons': ['crate'], 'lk1': ['in_riot', 1], 'lk2': ['in_cooler', 1], 'vend': ['shelf'], 'desk': ['bags'], 'card': ['bags'], 'trolley': ['crate']},
  funhouse: {'card': ['bags'], 'popper': ['shelf'], 'counter': ['shelf'], 'booth': ['crate'], 'toolbox': ['in_scrap'], 'bench': ['in_scrap'], 'costumes': ['bags'], 'bulbs': ['crate'], 'lk1': ['in_pantry', 1], 'lk2': ['in_pantry', 1]},
  arcade: {'card': ['bags'], 'cab': ['in_scrap'], 'change': ['crate'], 'skee': ['crate'], 'prize': ['shelf'], 'lost': ['bags'], 'soda': ['in_cooler'], 'snack': ['shelf'], 'bench': ['in_scrap'], 'lk1': ['in_lost', 1], 'lk2': ['in_stock', 1]},
  showbarn: {'card': ['bags'], 'stand': ['bags'], 'stall': ['crate'], 'tack': ['crate'], 'bales': ['crate'], 'barrow': ['in_scrap'], 'wash': ['shelf'], 'desk': ['bags'], 'vet': ['med'], 'lk1': ['in_pantry', 1], 'lk2': ['in_lost', 1]},
  airfreight: {'card': ['bags'], 'meals': ['shelf'], 'water': ['in_cooler'], 'uld': ['bags'], 'belt': ['crate'], 'radio': ['in_scrap'], 'desk': ['bags'], 'vend': ['shelf'], 'locker': ['bags'], 'lk1': ['in_vault', 1], 'lk2': ['in_pantry', 1]},
  checkpoint: {'card': ['bags'], 'ammocan': ['cop'], 'table': ['bags'], 'luggage': ['bags'], 'aid': ['med'], 'cot': ['cop'], 'foot': ['crate'], 'mre': ['shelf'], 'radio': ['in_scrap'], 'lk1': ['in_armory', 1], 'lk2': ['in_guard', 1]},
  hunter: {'cupboard': ['shelf'], 'trunk': ['bags'], 'shelf': ['crate'], 'bunk': ['bags'], 'meat': ['shelf'], 'card': ['bags'], 'bench': ['in_scrap'], 'barrel': ['in_cooler'], 'lk1': ['in_pantry', 1], 'lk2': ['in_riot', 1]},
  ranger: {'desk': ['bags'], 'brochures': ['crate'], 'bench': ['bags'], 'card': ['bags'], 'foot': ['bags'], 'radio': ['in_scrap'], 'aid': ['med'], 'packs': ['bags'], 'pantry': ['shelf'], 'lk1': ['in_armory', 1], 'lk2': ['in_guard', 1]},
  cold: {'scale': ['bags'], 'crates': ['shelf'], 'lockers': ['bags'], 'barrels': ['shelf'], 'salt': ['shelf'], 'hooks': ['shelf'], 'ice': ['in_cooler'], 'tools': ['in_scrap'], 'card': ['bags'], 'lk1': ['in_pantry', 1], 'lk2': ['in_pantry', 1]},
  harbor: {'charts': ['crate'], 'card': ['bags'], 'radio': ['in_scrap'], 'aid': ['med'], 'desk': ['bags'], 'bench': ['bags'], 'lockers': ['bags'], 'log': ['bags'], 'drawer': ['crate'], 'shelf': ['crate'], 'slicker': ['bags'], 'cot': ['bags'], 'lk1': ['in_riot', 1], 'lk2': ['in_guard', 1]},
  port: {'shoes': ['bags'], 'rations': ['shelf'], 'bench': ['in_scrap'], 'racks': ['crate'], 'desk': ['bags'], 'files': ['crate'], 'lockers': ['bags'], 'vend': ['shelf'], 'card': ['bags'], 'lk1': ['in_pantry', 1], 'lk2': ['in_stock', 1]},
  fort: { t1: ['bags'], t2: ['bags'], t3: ['bags'], red: ['med'], mess: ['in_pantry'], water: ['in_cooler'], supply: ['in_stock'], wreck: ['in_scrap'], cot1: ['bags'], cot2: ['bags'], cot3: ['bags'], cot4: ['bags'], bleach: ['crate'], card: ['bags'],
  nurse: ['med'], sheet: ['bags'], lock: ['in_lost'], lk1: ['in_armory', 1], lk2: ['in_armory', 1], lk3: ['in_guard', 1], heli: ['med'], flight: ['bags'], hum1: ['in_scrap'], hum2: ['in_guard'], gen: ['in_scrap'], fuel: ['crate'] },
  ship: { c1: ['crate'], c2: ['crate'], c3: ['crate'], bosun: ['in_scrap'], raft: ['med'], paint: ['in_scrap'], lk1: ['in_armory', 1], lk2: ['in_stock', 1], seabag: ['bags'], sick: ['med'], fridge: ['in_cooler'],
  dry: ['in_pantry'], vend: ['shelf'], chart: ['bags'], flags: ['crate'], flare: ['cop'], tools: ['in_scrap'], bench: ['in_scrap'], tank: ['in_scrap'], card: ['bags'], cr1: ['crate'], cr2: ['crate'], cr3: ['crate'], drum: ['in_cooler'] },
  prison: { desk: ['bags'], bins: ['in_scrap'], cell2: ['bags'], cell5: ['bags'], cell8: ['bags'], cell10: ['bags'], vend: ['shelf'], booth: ['crate'], weights: ['in_scrap'], line: ['bags'], glock: ['cop'],
  serve: ['shelf'], pantry: ['in_cooler'], stores: ['shelf'], card: ['bags'], box: ['bags'], lk1: ['in_armory', 1], lk2: ['in_riot', 1] },
  firestation: { gear1: ['bags'], gear2: ['bags'], comp: ['med'], pump: ['in_scrap'], bench: ['in_scrap'], air: ['in_scrap'], watch: ['bags'], lk1: ['in_vault', 1], lk2: ['in_lost', 1],
  bunk1: ['bags'], bunk2: ['bags'], bunk3: ['bags'], fridge: ['shelf'], pantry: ['shelf'], card: ['bags'], files: ['crate'], rx: ['med'] },
  pharmacy: {'card': ['bags'], 'vend': ['shelf'], 'lk1': ['in_vault', 1], 'lk2': ['in_vault', 1], 'aisle1': ['shelf'], 'aisle2': ['shelf'], 'rx1': ['med'], 'rx2': ['hosp']},
  diner: {'card': ['bags'], 'pantry': ['shelf'], 'lk1': ['in_pantry', 1], 'lk2': ['in_pantry', 1], 'bar': ['shelf'], 'booth1': ['bags'], 'booth2': ['bags'], 'cool': ['in_cooler']},
  gas: {'card': ['bags'], 'rest': ['med'], 'lk1': ['in_lost', 1], 'lk2': ['in_stock', 1], 'snack1': ['shelf'], 'snack2': ['shelf'], 'cooler': ['in_cooler'], 'cooler2': ['in_cooler'], 'till': ['crate']},
  market: {'card': ['bags'], 'pallet': ['shelf'], 'lk1': ['in_pantry', 1], 'lk2': ['in_pantry', 1], 'aisle1': ['shelf'], 'aisle2': ['shelf'], 'aisle3': ['shelf'], 'aisle4': ['shelf'], 'reg': ['bags'], 'drinks': ['in_cooler']},
  hardware: {'card': ['crate'], 'bench': ['in_scrap'], 'lk1': ['in_stock', 1], 'lk2': ['in_stock', 1], 'nails': ['in_scrap'], 'paint': ['in_scrap'], 'tools': ['in_scrap'], 'lumber': ['crate'], 'till': ['crate']},
  gunshop: {'card': ['bags'], 'pawn1': ['bags'], 'pawn2': ['bags'], 'lk1': ['in_armory', 1], 'lk2': ['in_riot', 1], 'case1': ['cop'], 'case2': ['cop'], 'ammo': ['cop'], 'jewel': ['bags'], 'stuff': ['crate'], 'till': ['crate']},
  surplus: {'card': ['bags'], 'bench': ['bags'], 'lk1': ['in_riot', 1], 'lk2': ['in_lost', 1], 'canteen': ['in_cooler'], 'mre': ['shelf'], 'coats': ['bags'], 'coats2': ['bags'], 'foot': ['cop'], 'till': ['crate']},
  mall: { elec1: ['in_scrap'], elec2: ['in_scrap'], stall1: ['shelf'], stall2: ['shelf'], freez: ['shelf'], cot1: ['bags'], cot2: ['bags'], xmas1: ['crate'], xmas2: ['crate'], lk1: ['in_riot', 1], lk2: ['in_lost', 1],
    seats1: ['shelf'], seats2: ['shelf'], card: ['bags'], lockr: ['cop'], cloth1: ['bags'], cloth2: ['bags'], dress: ['bags'], vend: ['shelf'],
    book: ['bags'], rx: ['med'], shoe: ['bags'], toys: ['in_scrap'], arc: ['in_scrap'], salon: ['med'], pet: ['shelf'], candy: ['shelf'],
    bake: ['shelf'], tools: ['in_scrap'], music: ['bags'], camp: ['crate'], jewel: ['bags'], gym: ['in_cooler'], photo: ['bags'], office: ['bags'] }, hospital: { desk: ['bags'], vend: ['shelf'], crash: ['hosp'], er: ['hosp'], pharm1: ['hosp'], pharm2: ['hosp'], fridge: ['med'], lock: ['cop'], serve: ['shelf'], cool: ['shelf'], xray: ['in_scrap'],
  bed1: ['bags'], bed2: ['bags'], bed3: ['bags'], card: ['bags'], surg: ['hosp'], p201: ['bags'], p202: ['bags'], linen: ['in_scrap'], vault1: ['in_vault', 1], vault2: ['in_guard', 1],
  boil: ['in_scrap'], bench: ['in_scrap'], tools: ['in_scrap'], lab: ['hosp'], wash: ['bags'], store: ['shelf'] },
  police: { frontd: ['cop'], cool: ['in_cooler'], desk1: ['cop'], desk2: ['cop'], card: ['bags'], files: ['in_scrap'], cell1: ['bags'], cell3: ['bags'], disp: ['cop'], lk1: ['cop'], lk2: ['cop'],
  ev1: ['in_evidence'], ev2: ['in_evidence'], ev3: ['in_evidence'], prop1: ['in_scrap'], prop2: ['in_scrap'], range: ['cop'], arm1: ['in_armory', 1], arm2: ['in_riot', 1] },
  terminal: { chk1: ['bags'], chk2: ['bags'], belt1: ['bags'], belt2: ['bags'], xray: ['in_scrap'], tray: ['in_scrap'], cafe: ['shelf'], vend: ['shelf'], lost1: ['in_lost', 1], lost2: ['in_lost', 1],
  card: ['bags'], seat1: ['bags'], seat2: ['bags'], duty1: ['shelf'], duty2: ['shelf'], crew: ['bags'], cart: ['in_cooler'] } };
// a key found today opens that building's locked door for that person until the nightly, on any trip
const keysOf = async (env, day, who) => { try { return JSON.parse(await env.SCAV.get(`keys:${day}:${who}`)) || []; } catch (e) { return []; } };
const SHUT = ['prison', 'ship', 'fort'];      // inside these, nothing can be searched until the story opens them (game.open, the same rule as the page's SEARCHED_PLACES)
const PICK_INSIDE = 5;                // a cabinet is a lot smaller than a building: picked clean sooner
const placeOf = spot => spot.replace(/^p:/, '').replace(/^i:([a-z]+):.*/, '$1');      // the building a spot is in, for challenges, notes, parts and infestations
// rare finds: a real piece of gear that goes on the finder's card at the nightly (a couple a day across the whole camp)
// a pack found today only goes on their back at the nightly, but it counts from the moment it's home: nobody finds the same rucksack twice in a day
const packToday = (t, who) => Math.max(0, ...(t.log || []).filter(l => l.who === who).flatMap(l => l.gear || []).filter(g => g.kind === 'pack').map(g => g.carry || PACK_CARRY[g.name] || 0));
const RARE_P = 0.025, RARE_PER_DAY = 2;
// backpacks: their own, more common kind of find (a few a day across the camp). A bigger pack carries more finds per trip;
// you only ever find one bigger than the one you've got, so nobody walks home with a pack they can't use
const PACKS = [[{ kind: 'pack', name: 'Daypack', icon: 'pack', carry: 4 }, 60], [{ kind: 'pack', name: 'Hiking pack', icon: 'pack', carry: 5 }, 30],
               [{ kind: 'pack', name: 'Military rucksack', icon: 'pack', carry: 6 }, 10]];
const PACK_P = 0.04, PACK_PER_DAY = 4, PACK_AT = { 'p:terminal': 3, 'i:terminal': 3 };      // PACK_AT: luckier places (abandoned luggage). The camp's daily limit still holds
const PACK_CARRY = Object.fromEntries(PACKS.map(([g]) => [g.name, g.carry]));
// footlockers and swaps: spare gear lives in a footlocker on the survivor's card; players trade it between themselves.
// Deals agreed during a day go through at that night's nightly (it reads GET /swaps), so every trade is part of the story.
const LOCKER = 3, DEALS_PER_DAY = 1, POST_DAYS = 7;
const FISH_CASTS = 15, STRINGER = 5;              // casts per run, and fish a stringer holds
// every fish gets a weight: most are ordinary, now and then a trophy. [species, lightest, heaviest] by how much food it is
// each food level has a few kinds, [species, lightest, heaviest, how often]; the big rare ones turn up less
const FISH_SPECIES = {
  fish_bay: [null, [['mackerel', .5, 2.6, 3], ['scup', .4, 3, 2]],
                   [['sea bass', 1, 6.5, 3], ['summer flounder', 1, 14, 2], ['bluefish', 2, 20, 2]],
                   [['striper', 5, 42, 3], ['black drum', 5, 90, 1]]],
  fish_pond: [null, [['bluegill', .2, 1.4, 3], ['yellow perch', .2, 2, 2]],
                    [['largemouth bass', 1, 9.5, 3], ['crappie', .3, 4, 2]],
                    [['catfish', 2, 31, 3], ['common carp', 3, 45, 1]]],
  fish_mlake: [null, [["brook trout", 0.3, 5, 1]], [["smallmouth bass", 1, 9, 1]], [["lake trout", 4, 38, 3], ["northern pike", 4, 32, 2]]],
  fish_mriver: [null, [["brook trout", 0.3, 5, 1]], [["brown trout", 1, 16, 3], ["smallmouth bass", 1, 9, 1]], [["salmon", 5, 34, 1]]],
  fish_mharbor: [null, [["herring", 0.3, 1.6, 1]], [["haddock", 1.5, 15, 1]], [["cod", 5, 62, 3], ["halibut", 15, 280, 1]]] };
const SHINY_P = 1 / 300, SHINY_FOOD = 6;          // one fish in three hundred comes up shiny: a different colour, huge, and worth more
function fishPick(list) { let x = Math.random() * list.reduce((a, k) => a + k[3], 0); for (const k of list) if ((x -= k[3]) < 0) return k; return list[0]; }
function fishWeight([, lo, hi]) {
  const r = Math.random(), k = Math.random() < .03 ? Math.pow(r, .4) : Math.pow(r, 2.2);      // a trophy about one cast in thirty
  return Math.round((lo + (hi - lo) * k) * 10) / 10;
}
// hunting in the west woods: read a set of tracks and the server decides what made them. [species, food, lightest, heaviest, weight]
const GAME_SP = [['rabbit', 1, 2, 4.5, 30], ['squirrel', 1, .8, 1.6, 22], ['turkey', 2, 10, 24, 20], ['deer', 4, 90, 220, 15], ['boar', 3, 80, 260, 7]];
const GAME_COLD = 12, HUNT_READS = 6, HUNT_BAG = 3;      // the trail goes cold about one time in nine; six reads and three animals a trip
// Millbrook's animals, by the ground the tracks are on (the page's HUNT_MILL): [species, food, lightest, heaviest, weight]. One moose in 25 is the white one
const GAME_MILL = {
  woods: [['snowshoe hare', 1, 2.5, 5, 34], ['deer', 4, 90, 220, 12], ['black bear', 5, 150, 480, 9], ['moose', 6, 600, 1350, 6], ['turkey', 2, 10, 24, 8]],
  fields: [['pheasant', 2, 2, 4, 40], ['snowshoe hare', 1, 2.5, 5, 16], ['deer', 4, 90, 220, 14], ['goose', 2, 7, 15, 10]],
  water: [['goose', 2, 7, 15, 34], ['beaver', 2, 30, 65, 30], ['moose', 6, 600, 1350, 7]],
  hills: [['snowshoe hare', 1, 2.5, 5, 26], ['deer', 4, 90, 220, 14], ['black bear', 5, 150, 480, 13], ['moose', 6, 600, 1350, 11]],
};
const WMOOSE_P = 1 / 25, WMOOSE_FOOD = 10;
const STAG_P = 1 / 150, STAG_FOOD = 8;                   // one deer in 150 is the white stag
// Hand weapons: the harder one hits, the fewer places have it. dmg is the page's HANDW number, and a weapon is kept in 1000 / dmg squared places (at least one):
// 10 damage, ten places. 20, three. 35, one. Wherever it is kept, every search has the same HAND_P chance of it.
const HAND_P = 1 / 107, handPlaces = dmg => Math.max(1, Math.round(1000 / (dmg * dmg)));
const HAND = [
  { name: 'Crowbar', icon: 'club', dmg: 10, at: ['hardware', 'storage', 'freight', 'airfreight', 'harbor', 'port', 'hangar', 'maple', 'gas', 'mall'] },
  { name: 'Boat hook', icon: 'hook', dmg: 10, at: ['harbor', 'port', 'cold', 'freight', 'ranger', 'market', 'diner', 'hangar', 'fair', 'terminal'] },
  { name: 'Padlock chain', icon: 'chain', dmg: 10, at: ['storage', 'police', 'gunshop', 'checkpoint', 'arcade', 'funhouse', 'freight', 'airfreight', 'surplus', 'cold'] },
  { name: 'Sickle', icon: 'sickle', dmg: 10, at: ['farm', 'greenhouse', 'showbarn', 'hunter', 'ranger', 'fair', 'maple', 'market', 'funhouse', 'diner'] },
  { name: 'Machete', icon: 'blade', dmg: 12, at: ['hunter', 'surplus', 'gunshop', 'farm', 'checkpoint', 'port', 'police'] },
  { name: 'Nail bat', icon: 'nailbat', dmg: 15, at: ['arcade', 'maple', 'mall', 'pharmacy'] },
  { name: 'Fire axe', icon: 'axe', dmg: 20, at: ['firestation', 'hospital', 'terminal'] },
  { name: 'Stop sign', icon: 'sign', dmg: 20, at: ['checkpoint', 'gas', 'pharmacy'] },
  { name: 'Sledgehammer', icon: 'sledge', dmg: 35, at: ['hardware'] },
];
const OTHER_GEAR = [[{ kind: 'armor', name: 'Kevlar vest', icon: 'vest' }, 10], [{ kind: 'weapon', name: 'Revolver', icon: 'pistol' }, 10], [{ kind: 'weapon', name: 'Hunting rifle', icon: 'rifle' }, 5]], OTHER_P = .00625;      // guns and vests: anywhere
const handItem = w => ({ kind: 'weapon', name: w.name, icon: w.icon });
const GEAR = [...HAND.map(w => [handItem(w), handPlaces(w.dmg) * 75 / HAND.reduce((a, q) => a + handPlaces(q.dmg), 0)]), ...OTHER_GEAR];      // no building to go by (a supply crate, across the bay): the same balance
const gearPick = list => ({ ...roll(list.map(([g, w]) => [g, 0, 0, w]))[0] });
function gearAt(place, r = Math.random()) {      // what this search turned up, or null
  if (!HAND.some(w => w.at.includes(place))) return r < RARE_P ? gearPick(GEAR) : null;
  for (const w of HAND) if (w.at.includes(place) && (r -= HAND_P) < 0) return handItem(w);
  return r < OTHER_P ? gearPick(OTHER_GEAR) : null;
}
// ---- the Weaponsmith (Day 44, Hudson's idea): parts turn up in searches, go in a survivor's parts pouch, trade on the board,
// and Hudson builds weapon upgrades from them at the yard workbench overnight (the nightly reads GET /crafts).
const PART_P = 1 / 10, PARTS_PER_DAY = 20, PARTS_PER_RUN = 2;
const PARTS = ['Duct tape', 'Insulated wire', 'Batteries', 'Springs', 'Oil filter', 'Small fuel canister', 'Leather', 'Steel pipe', 'Nails', 'Binoculars', 'Whetstone', 'Scythe blade', 'Empty bottle'];
const PART_BASE = { 'Duct tape': 40, 'Insulated wire': 15, 'Batteries': 15, 'Springs': 10, 'Oil filter': 10, 'Small fuel canister': 10, 'Leather': 15, 'Steel pipe': 15, 'Nails': 15, 'Binoculars': 8, 'Whetstone': 2, 'Scythe blade': 2 };
const PART_AT = {                                   // where each part is likelier: a building id gets these on top of the base odds
  'Insulated wire': ['hardware', 'hangar', 'freight', 'storage', 'radio', 'maple', 'airfreight', 'fair', 'funhouse', 'arcade', 'terminal'],
  'Small fuel canister': ['gas', 'hunter', 'farm', 'ranger', 'hangar', 'harbor', 'showbarn'],
  'Oil filter': ['gas', 'freight', 'hangar', 'storage', 'airfreight', 'checkpoint'],
  'Springs': ['hardware', 'gunshop', 'surplus', 'storage', 'police', 'mall', 'bank'],
  'Batteries': ['pharmacy', 'market', 'police', 'mall', 'firestation', 'hospital', 'checkpoint', 'surplus', 'terminal'],
  'Leather': ['mall', 'maple', 'farm', 'showbarn', 'hunter', 'fair', 'surplus', 'diner'],
  'Steel pipe': ['harbor', 'port', 'freight', 'storage', 'hardware', 'cold', 'firestation', 'hangar', 'airfreight'],
  'Nails': ['hardware', 'storage', 'farm', 'greenhouse', 'showbarn', 'maple', 'harbor', 'port', 'fair'],
  'Binoculars': ['ranger', 'hunter', 'gunshop', 'surplus', 'checkpoint', 'police', 'terminal', 'harbor'],
};
const PART_SPOT = { 'Scythe blade': [14, ['farm', 'greenhouse', 'showbarn']] };      // a rare one with a few places it belongs: about 1 part in 20 there, 1 in 80 anywhere else
function partPick(dest) {
  const w = Object.entries(PART_BASE).map(([p, b]) => [p, b + ((PART_AT[p] || []).includes(dest) ? 45 : 0) + (PART_SPOT[p] && PART_SPOT[p][1].includes(dest) ? PART_SPOT[p][0] : 0)]);
  let x = Math.random() * w.reduce((a, [, v]) => a + v, 0); for (const [p, v] of w) if ((x -= v) < 0) return p; return w[0][0];
}
const MODS = {                                      // what Hudson can build, and from what (the game and the nightly use the same list)
  suppressor: { name: 'Makeshift suppressor', parts: { 'Oil filter': 1, 'Duct tape': 1 }, on: 'gun' },
  rounds:     { name: 'Extra rounds',         parts: { 'Springs': 2 }, on: 'gun' },
  light:      { name: 'Weapon light',         parts: { 'Insulated wire': 1, 'Batteries': 1 }, on: 'any' },
  grip:       { name: 'Wrapped grip',         parts: { 'Duct tape': 1, 'Insulated wire': 1 }, on: 'hand' },
  edge:       { name: 'Sharpened edge',       parts: { 'Small fuel canister': 1, 'Duct tape': 1 }, on: 'hand' },
  bow:        { name: 'Hunting bow',          parts: { 'Springs': 1, 'Insulated wire': 1, 'Duct tape': 1 }, on: 'build', item: { kind: 'bow', name: 'Hunting bow', icon: 'bow' } },   // a new piece, not an upgrade
  scope: { name: 'Rifle scope', parts: { 'Binoculars': 1, 'Springs': 1 }, on: 'gun' },
  action: { name: 'Smooth action', parts: { 'Springs': 1, 'Oil filter': 1 }, on: 'gun' },
  handle: { name: 'Long handle', parts: { 'Steel pipe': 1, 'Leather': 1 }, on: 'hand' },
  weight: { name: 'Weighted head', parts: { 'Steel pipe': 1, 'Oil filter': 1 }, on: 'hand' },
  studs: { name: 'Nail studs', parts: { 'Nails': 1, 'Leather': 1 }, on: 'hand' },
  fire: { name: 'Fire wrap', parts: { 'Small fuel canister': 1, 'Leather': 1 }, on: 'hand' },
  serrated: { name: 'Serrated edge', parts: { 'Whetstone': 1 }, on: 'hand', icons: ['blade', 'sickle'] },
  scythe: { name: 'Scythe head', parts: { 'Scythe blade': 1 }, on: 'hand', icons: ['sickle'], needs: 'handle', free: 1 },      // a rebuild: doesn't use one of the four slots
  baton: { name: 'Shock baton', parts: { 'Steel pipe': 1, 'Batteries': 1, 'Insulated wire': 1 }, on: 'build', item: { kind: 'weapon', name: 'Shock baton', icon: 'baton' } },
  scrapgun: { name: 'Scrap rifle', parts: { 'Steel pipe': 2, 'Springs': 1, 'Nails': 1 }, on: 'build', item: { kind: 'weapon', name: 'Scrap rifle', icon: 'rifle' } },
  jacket: { name: 'Leather jacket', parts: { 'Leather': 2, 'Nails': 1 }, on: 'build', item: { kind: 'armor', name: 'Leather jacket', icon: 'jacket' } },
};
const CRAFTS_PER_DAY = 2;
// ---- Molotovs (Day 50, Sam's idea): empty bottles turn up where people ate and drank. At the workbench a bottle and 2 L of the camp's fuel make one for the
// shared crate, and on horde night the camp throws them all (nightly: +2 defense each). data.json "molotovs": { from_day, n, by }. They don't count as Hudson's orders.
const MODS_MAX = 4;                                 // upgrades one weapon can hold (nightly.py and the page have the same number)
MODS.molotov = { name: 'Molotov', parts: { 'Empty bottle': 1 }, on: 'crate' };
const MOLO_MAX = 15, MOLO_FUEL = 2, MOLO_KEEP = 20, MOLO_PER_DAY = 3;      // the crate, liters each, liters the generators always keep, and how many each survivor can fill a day
const BOTTLE_P = 1 / 8, BOTTLES_PER_DAY = 6, BOTTLE_AT = ['diner', 'market', 'mall', 'maple', 'fair', 'funhouse', 'gas', 'harbor'];
const moloOpen = game => !!(game.molo && game.day >= (game.molo.from_day || 0));
// ---- the boat to Millbrook (Day 49, Sam's idea): the red tugboat at Seaview pier needs parts and scrap before she'll run. What she needs is data.json's
// "boat" list, so Sam can change it without touching this. While she's being fixed, boat parts turn up in searches (mostly where the list says to look).
// They take a slot in your arms. Carry them, and any scrap, to the pier and load them aboard; parts that go home with you are walked down there for you.
const BOAT_P = 1 / 7, BOAT_ELSE = 1 / 45, BOAT_PER_DAY = 7, BOAT_PER_RUN = 2;      // the chance at a place on the list, and anywhere else; boat parts a day for the whole camp, and a run
const boatOf = game => game.boat && game.boat.status === 'open' && game.day >= (game.boat.from_day || 0) ? game.boat : null;
async function boatLoad(env) { return { have: {}, by: {}, log: [], runs: {}, ...((await env.SCAV.get('boat', 'json')) || {}) }; }
const boatLeft = (B, st, name) => { const q = B.needs.find(x => x.name === name); return q ? Math.max(0, q.n - (st.have[name] || 0)) : 0; };
const boatDone = (B, st) => B.needs.every(q => (st.have[q.name] || 0) >= q.n);
const boatToday = (st, day) => st.found && st.found.day === day ? st.found.n : 0;
function boatPublic(game, st) { const B = game.boat; if (!B) return { boat: null };
  return { boat: { status: B.status === 'done' || boatDone(B, st) ? 'done' : boatOf(game) ? 'open' : 'soon', needs: B.needs.map(q => ({ name: q.name, n: q.n, have: Math.min(q.n, st.have[q.name] || 0), at: q.at || [] })), by: st.by, log: st.log.slice(-12), done: st.done || null, day: game.day } }; }
// put parts (names) and scrap aboard. Returns what went on, and the parts she already had enough of
function boatPut(B, st, who, day, parts, scrap) {
  const on = {}, spare = [];
  for (const p of parts) if (boatLeft(B, st, p) > 0) { st.have[p] = (st.have[p] || 0) + 1; on[p] = (on[p] || 0) + 1; } else spare.push(p);
  const sc = Math.min(scrap, boatLeft(B, st, 'Scrap')); if (sc) { st.have.Scrap = (st.have.Scrap || 0) + sc; on.Scrap = sc; }
  const n = Object.values(on).reduce((a, v) => a + v, 0);
  if (n) { const b = st.by[who] || (st.by[who] = {}); for (const [k, v] of Object.entries(on)) b[k] = (b[k] || 0) + v;
    st.log.push({ day, who, on, at: Date.now() }); if (st.log.length > 400) st.log.shift();
    const np = parts.length - spare.length; if (np) st.found = { day, n: boatToday(st, day) + np };
    if (!st.done && boatDone(B, st)) st.done = { day, by: who, at: Date.now() }; }
  return { on, spare, scrap: sc };
}
// the townspeople's notes in the places only scavengers search (data.json notes with scav: true): one a day, camp-wide
const NOTE_P = 0.35, NOTES_PER_DAY = 1;
const SERVER_V = 111;                    // bump with a change to the Room: GET /health shows which version each room is really running
const SITE = 'https://surviveoakhaven.com';
const ORIGINS = [SITE, 'https://www.surviveoakhaven.com', 'https://samfulkerson.github.io'];

// ---- the camp's books: today's hauls, trades, Hudson's orders, looks and infestations. Cloudflare's KV can show an old copy for
// up to a minute, so two people handing something in close together could wipe each other out. These live in one Room (named 'book')
// that always has the latest, and anything that changes them goes through it one at a time. KV keeps a spare copy.
const BOOK = /^(day:|swaps$|crafts$|looks$|lookday:|infest$|infest-runs:|candles$|boat$|catch$|bunks$|cargo$|odell$|album:)/, BOOK_POST = /^\/(finish|boat|craft|look|candle|wear|swap\/[a-z]+|handout|bunk|cargo|odell|album)$/;
const bookRoom = env => env.ROOM.get(env.ROOM.idFromName('book'));
function booked(env) {
  const ask = async o => { const r = await bookRoom(env).fetch('https://room/book', { method: 'POST', headers: { 'X-Book': 'kv' }, body: JSON.stringify(o) }); if (r.status !== 200) throw new Error('book'); return r.json(); };
  return { ...env, BOOKED: 1, ROOM: env.ROOM, SCAV: {
    async get(k, t) { if (!BOOK.test(k)) return env.SCAV.get(k, t); let v; try { v = (await ask({ get: k })).v; } catch (err) { return env.SCAV.get(k, t); } return v == null ? null : t === 'json' ? JSON.parse(v) : v; },
    async put(k, v, o) { if (!BOOK.test(k)) return env.SCAV.put(k, v, o); await ask({ put: k, v, o }); },
    delete: k => env.SCAV.delete(k) } };
}

const worker = {
  async fetch(req, env) {
    if (!env.BOOKED) env = booked(env);
    const origin = req.headers.get('Origin') || '';
    const cors = {
      'Access-Control-Allow-Origin': ORIGINS.includes(origin) || /^http:\/\/localhost(:\d+)?$/.test(origin) ? origin : SITE,
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Vary': 'Origin',
    };
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
    try {
      const url = new URL(req.url), path = url.pathname.replace(/\/+$/, '') || '/';
      if (req.method === 'POST' && BOOK_POST.test(path) && env.BOOKED !== 2) {      // changes the books: done inside the book, in turn
        const r = await bookRoom(env).fetch('https://room' + path, { method: 'POST', headers: { 'X-Book': 'run', 'Content-Type': 'application/json' }, body: await req.text() });
        if (r.status === 101 || !r.headers.get('X-Booked')) return json({ error: 'busy, try again' }, 503);
        return new Response(await r.text(), { status: r.status, headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
      }
      const game = await gameData(env);
      if (req.method === 'GET' && path === '/totals') {          // for the nightly script
        const day = +url.searchParams.get('day') || game.day;
        const t = await tally(env, day);
        // the nightly passes the places the camp's runs went that night (once per day); a run into an infestation clears it
        const st = await infest(env, game), sent = (url.searchParams.get('runs') || '').split(',').filter(Boolean);
        const foundToday = infestPublic(st).found.filter(x => x.day === day);
        let hit = [];
        if (sent.length && !(await env.SCAV.get('infest-runs:' + day))) {
          await env.SCAV.put('infest-runs:' + day, '1', { expirationTtl: 86400 * 14 });
          hit = st.sites.filter(x => sent.includes(x.p)).map(x => ({ p: x.p, found: !!x.found }));
          if (hit.length) { st.sites = st.sites.filter(x => !sent.includes(x.p)); st.lastClear = game.day; await env.SCAV.put('infest', JSON.stringify(st)); }
        }
        const pub = infestPublic(st);
        return json({ day, totals: t.camp, cache: t.cache || {}, cap: capOf(game), runs: t.log, infest: { cleared: hit, found: foundToday, known: pub.found.map(x => x.p), hidden: st.sites.filter(x => !x.found).length } });
      }
      if (req.method === 'GET' && path === '/status') {
        const who = url.searchParams.get('s') || '', [t, inf0, gops, daily] = await Promise.all([tally(env, game.day), infest(env, game), usesToday(env, game), dayTry(env, 'public', { day: game.day, tz: game.tz, who: game.names.has(who) ? who : '' })]);      // all at once: each is a trip to another room
        const inf = infestPublic(inf0), cap = capOf(game), uses = gops.filter(x => x.kind === 'use').map(x => ({ a: x.a, ag: x.ag })), ops = opsPublic(gops, game.day);
        const fresh = partsToday(game, t.log, gops, (daily && daily.rw) || []); if (daily) delete daily.rw;
        return json({ uses, ops, parts: fresh, infest: inf, day: game.day, runsLeft: runsLeft(t, who), runsPerDay: RUNS_PER_SURVIVOR, camp: t.camp, cache: t.cache || {}, cap, open: cap, full: false,
          picked: pickedPublic(t), pickClean: PICK_CLEAN, v: 2, daily });
      }
      if (req.method === 'GET' && path === '/health') {
        const rooms = {}; for (const n of ['town', 'kills', 'today', 'book', 'cards']) rooms[n] = await env.ROOM.get(env.ROOM.idFromName(n)).fetch('https://room/ver', { headers: { 'X-Ver': '1' } }).then(r => r.json()).then(r => r.v).catch(() => 'old');
        return json({ worker: SERVER_V, rooms, ok: Object.values(rooms).every(v => v === SERVER_V) });
      }
      if (req.method === 'GET' && path === '/daily') return json(await dayAsk(env, url.searchParams.get('settle') ? 'settle' : 'public', { day: +url.searchParams.get('day') || game.day, tz: game.tz, who: '' }));
      if (req.method === 'GET' && path === '/kills') return json(await killsGet(env, +url.searchParams.get('day') || game.day));
      if (req.method === 'GET' && path === '/live') return live(req, url, env);   // the town, live: who's on and where (see Room below)
      if (req.method === 'GET' && path === '/crafts') return json(await craftsGet(env, await todays(env, game)));
      if (req.method === 'GET' && path === '/swaps') { const g = await todays(env, game); return json(await swapsPublic(env, await swapsLoad(env, g), g)); }
      if (req.method === 'GET' && path === '/air') { const day = +url.searchParams.get('day') || game.day; return json({ day, ...await (await env.ROOM.get(env.ROOM.idFromName('town')).fetch('https://room/air', { headers: { 'X-Air': String(day) } })).json() }); }      // the radio tower: the nightly reads this
      if (req.method === 'GET' && path === '/looks') return json({ day: game.day, looks: JSON.parse(await env.SCAV.get('looks') || '{}') });   // the camp mirror: what everyone chose (the page and the nightly read this)
      if (req.method === 'GET' && path === '/boat') return json(boatPublic(game, await boatLoad(env)));   // how far along the tugboat is (the page and the nightly read this)
      if (req.method === 'GET' && path === '/mill') return json(await millAsk(env, 'get', { mode: millMode(game), day: +url.searchParams.get('day') || game.day }));   // how clearing Millbrook's going (the nightly reads this too)
      if (req.method === 'GET' && path === '/cargo') return json(cargoOn(game) ? cargoPublic(await cargoLoad(env, game), game) : { sail: 0 });      // what's aboard for the next trip (the page and the nightly read this)
      if (req.method === 'GET' && path === '/book') return json(await catchGet(env, game));      // everything each survivor has ever landed or brought down, and how they keep their bunk
      if (req.method === 'GET' && path === '/candles') return json({ candles: JSON.parse(await env.SCAV.get('candles') || '{}') });   // who lit one, at whose grave
      if (req.method !== 'POST') return json({ error: 'not found' }, 404);
      const body = await req.json().catch(() => ({})), key = await signingKey(env);
      if (path === '/link' || path.startsWith('/admin/')) return json(...await links(path, body, env, key, game));
      if (path.startsWith('/swap/')) return json(...await swapAct(path.slice(6), body, env, key, await todays(env, game)));
      if (path === '/mill') return json(...await millAct(body, env, key, game));
      if (path === '/candle') return json(...await candleLight(body, env, key, game));
      if (path === '/wear') return json(...await wearSave(body, env, key, game));
      if (path === '/look') return json(...await lookSave(body, env, key, game));
      if (path === '/kills') return json(...await killsAdd(body, env, key, game));
      if (path.startsWith('/cards/')) {                              // the card table in the yard: blackjack for chips
        const who = await ownLink(body, env, key, game); if (!who) return json({ error: 'Sign in with your own link to sit down at the table.' }, 403);
        const op = path.slice(7); if (!['sit', 'look', 'leave', 'bet', 'hit', 'stand', 'double', 'cash', 'purse', 'buy'].includes(op)) return json({ error: 'not found' }, 404);
        const r = await cardsAsk(env, op, { day: game.day, who, bet: +body.bet || 0, n: Math.round(+body.n) || 0, id: String(body.id || ''), x2: x2Days(game) });
        if (r.cast) { try { await env.ROOM.get(env.ROOM.idFromName('town')).fetch('https://room/cast', { method: 'POST', headers: { 'X-Cast': '1' }, body: JSON.stringify({ t: 'cards', b: r.cast }) }); } catch (err) {} delete r.cast; }      // everybody at the table sees it at once
        return json(r);
      }
      if (path === '/checkin' || path === '/drop') {               // the day's login reward; the supply crate (first one there)
        const who = await ownLink(body, env, key, game); if (!who) return json({ error: 'You need your own link for that.' }, 403);
        let at = null;
        if (path === '/drop') { const w = await (await env.ROOM.get(env.ROOM.idFromName('town')).fetch('https://room/where', { headers: { 'X-Where': encodeURIComponent(who) } })).json(); at = w.at; }   // where the live map has them
        const r = await dayAsk(env, path.slice(1), { day: game.day, tz: game.tz, who, at }); return json(r.ok ? { ...r, ...await handNow(env, who) } : r);
      }
      if (path === '/spook') {                           // the Courier's seen them
        const who = await ownLink(body, env, key, game); if (!who) return json({ error: 'You need your own link for that.' }, 403);
        const w = await (await env.ROOM.get(env.ROOM.idFromName('town')).fetch('https://room/where', { headers: { 'X-Where': encodeURIComponent(who) } })).json();
        return json(await dayAsk(env, 'spook', { day: game.day, tz: game.tz, who, at: w.at, hit: !!body.hit, spd: +body.spd || 1 }));
      }
      if (path === '/box' || path === '/courier' || path === '/envelope') {      // surprises (Day 54): a locked box, the Courier's pack, the morning letter
        const who = await ownLink(body, env, key, game); if (!who) return json({ error: 'You need your own link for that.' }, 403);
        const q = { day: game.day, tz: game.tz, who };
        if (path === '/courier' || path === '/box') { const w = await (await env.ROOM.get(env.ROOM.idFromName('town')).fetch('https://room/where', { headers: { 'X-Where': encodeURIComponent(who) } })).json(); q.at = w.at; }
        const r = await dayAsk(env, path.slice(1), q); return json(r.ok && r.paid ? { ...r, ...await handNow(env, who) } : r);
      }
      if (path === '/aid') {                                         // bandages
        const who = await ownLink(body, env, key, game); if (!who) return json({ error: 'You need your own link for that.' }, 403);
        const act = ['take', 'use'].includes(body.act) ? body.act : ''; return json(await dayAsk(env, 'aid', { day: game.day, tz: game.tz, who, act, med: game.med || 0 }));
      }
      if (path === '/gift') {                                       // a present under the tree (data.json gifts): opened once each, on its day
        const who = await ownLink(body, env, key, game); if (!who) return json({ error: 'You need your own link for that.' }, 403);
        const g = (game.gifts || []).find(x => x.day === game.day && x.part); if (!g) return json({ error: 'There\u2019s nothing under the tree today.' }, 400);
        const r = await dayAsk(env, 'gift', { day: game.day, tz: game.tz, who, g }); if (!r.ok) return json(r);
        if (r.got.tok) { let paid = null; for (let i = 0; i < 3 && !paid; i++) { try { paid = await cardsAsk(env, 'gift', { day: game.day, who, n: r.got.tok, x2: x2Days(game) }); } catch (err) {} } if (!paid) return json({ error: 'Couldn\u2019t reach the camp. Tap it once more.' }, 503); r.tok = paid.tok; }
        return json({ ...r, ...await handNow(env, who) });
      }
      if (path === '/cargo') return json(...await cargoAct(body, env, key, game));
      if (path === '/odell') return json(...await odAct(body, env, key, game));
      if (path === '/album') return json(...await albumAct(body, env, key, game));
      if (path === '/bunk') return json(...await bunkSet(body, env, key, game));
      if (path === '/handout') return json({ ok: true, ...await handAll(env, game, game.names.has(String(body.who)) ? String(body.who) : '') });      // the worker asks itself, after a crate or a present
      if (path === '/craft') return json(...await craftAct(body, env, key, await todays(env, game)));
      if (path === '/start') {
        const who = String(body.survivor || '');
        if (!game.names.has(who)) return json({ error: 'unknown survivor' }, 400);
        const lv = await env.SCAV.get('lv:' + who);       // only a survivor's own link makes runs that count; anyone can still explore
        if (lv == null) return json({ counted: false, why: 'nolink' });
        { const l = await verify(key, body.key); if (!l || l.k !== 'l' || l.n !== who || l.v !== +lv) return json({ counted: false, why: 'owned' }); }
        const t = await tally(env, game.day);
        if (!runsLeft(t, who)) return json({ counted: false, why: 'runs', runsLeft: 0, day: game.day, keys: await keysOf(env, game.day, who),      // out of counted runs: they can still explore, and it still counts toward today's challenges (x: nothing gets banked)
          token: await sign(key, { w: who, d: game.day, t0: Date.now(), last: 0, s: [], f: [], x: 1, id: crypto.randomUUID().slice(0, 8) }) });
        const keys = await keysOf(env, game.day, who), run = { w: who, d: game.day, t0: Date.now(), last: 0, s: [], f: [], id: crypto.randomUUID().slice(0, 8) };
        const open = openRuns(t, who).pop(); if (open) await runAgain(env, run, open);      // they handed something over and never made it home with anything: it's still that same run
        return json({ counted: true, token: await sign(key, run), runsLeft: runsLeft(t, who), full: false, keys, day: game.day });
      }
      const run = await verify(key, body.token);
      if (!run || Date.now() - run.t0 > RUN_TTL_MS) return json({ error: 'run expired' }, 400);
      if (path === '/search') {
        if (body.kind === 'hunt') {                             // reading tracks in the woods: what made them (the kill is only yours once you /land it)
          const spot = String(body.spot || '').slice(0, 40);
          if (!/^h:/.test(spot)) return json({ error: 'bad spot' }, 400);
          const mz = /^h:\d+:m:(\w+):\d+$/.exec(spot), GS = mz ? Object.hasOwn(GAME_MILL, mz[1]) && GAME_MILL[mz[1]] : GAME_SP; if (!GS) return json({ error: 'bad spot' }, 400);
          if (mz) { const M = game.mill, tester = !!M && (M.testers || []).includes(run.w); if (!M || !(M.open || tester) || !tester && game.boat && game.boat.status !== 'done' && !(await boatLoad(env)).done) return json({ error: 'closed' }, 400); }
          if ((run.hc || 0) >= HUNT_READS || (run.hk || 0) >= HUNT_BAG) return json({ full: true, why: (run.hk || 0) >= HUNT_BAG ? 'bag' : 'reads', token: body.token });
          if (Date.now() - run.last < SEARCH_GAP_MS) return json({ error: 'too fast' }, 429);
          run.hc = (run.hc || 0) + 1; run.last = Date.now();
          let x = Math.random() * (GAME_COLD + GS.reduce((a, k) => a + k[4], 0)), sp = null;
          if ((x -= GAME_COLD) >= 0) for (const k of GS) if ((x -= k[4]) < 0) { sp = k; break; }
          if (!sp) { run.ph = null; return json({ game: null, token: await sign(key, run) }); }
          const g = { species: sp[0], lb: fishWeight([0, sp[2], sp[3]]), food: sp[1] };
          if (sp[0] === 'moose' && Math.random() < WMOOSE_P) { g.shiny = 1; g.species = 'white moose'; g.lb = Math.round((1100 + Math.random() * 400) * 10) / 10; g.food = WMOOSE_FOOD; }
          if (sp[0] === 'deer' && Math.random() < STAG_P) { g.shiny = 1; g.species = 'white stag'; g.lb = Math.round((240 + Math.random() * 80) * 10) / 10; g.food = STAG_FOOD; }
          run.ph = ['Food', g.food, g.species, g.lb, g.shiny ? 1 : 0];
          return json({ game: g, token: await sign(key, run) });
        }
        const spot = String(body.spot || '').slice(0, 40), mill = /^m:/.test(spot) ? MILL[spot.slice(2)] : null, inq = /^i:([a-z]+):([a-z0-9]+)$/.exec(spot), inside = inq && Object.hasOwn(INSIDE, inq[1]) && Object.hasOwn(INSIDE[inq[1]], inq[2]) ? INSIDE[inq[1]][inq[2]] : null, kind = mill ? mill[0] : inside ? inside[0] : LOOT[body.kind] && !/^(mb|in)_/.test(body.kind) ? body.kind : 'crate';
        if (/^i:/.test(spot) && !inside) return json({ error: 'bad spot' }, 400); if (inside && SHUT.includes(inq[1]) && !(game.open || []).includes(inq[1])) return json({ error: 'closed' }, 400); if (inside && inside[1] && !(run.kc || []).includes(inq[1]) && (await keysOf(env, game.day, run.w)).includes(inq[1])) (run.kc = run.kc || []).push(inq[1]); if (inside && inside[1] && !(run.kc || []).includes(inq[1])) return json({ error: 'locked' }, 400);
        const msite = /^m:/.test(spot) ? spot.slice(2) : inside && inq[1].startsWith('mill') ? inq[1].slice(4) : null;      // Millbrook, at the door or inside
        if (msite !== null) { const M = game.mill, tester = !!M && (M.testers || []).includes(run.w), rule = MILL[msite]; if (!rule || !M || !(M.open || tester) || (rule[1] && !(await millCleared(env, game)).includes(msite))) return json({ error: 'closed' }, 400); if (!tester && game.boat && game.boat.status !== 'done' && !(await boatLoad(env)).done) return json({ error: 'closed' }, 400); }
        if (kind.startsWith('fish_m')) { const M = game.mill, tester = !!M && (M.testers || []).includes(run.w); if (!M || !(M.open || tester) || !tester && game.boat && game.boat.status !== 'done' && !(await boatLoad(env)).done) return json({ error: 'closed' }, 400); }
        const fish = kind.startsWith('fish_');               // fishing: cast as often as you like, and the catch goes on a stringer
        if (!fish && run.s.includes(spot)) return json({ error: 'already searched' }, 400);
        const more = !fish && !!body.more && run.s.length === SEARCHES_PER_RUN;      // the one extra search of a trip: better odds, and everything hears it
        if (!fish && run.s.length >= SEARCHES_PER_RUN && !more) return json({ full: true, token: body.token });
        const strung = (run.fw || []).length;               // fish on the stringer right now: selling or handing one over takes it off
        if (fish && ((run.fc || 0) >= FISH_CASTS || strung >= STRINGER)) return json({ full: true, why: strung >= STRINGER ? 'stringer' : 'casts', token: body.token });
        if (Date.now() - run.last < SEARCH_GAP_MS) return json({ error: 'too fast' }, 429);
        if (fish) run.fc = (run.fc || 0) + 1; else run.s.push(spot);
        const card = inside && inq[2] === 'card' ? 1 : 0; if (card) { if (!(run.kc || []).includes(inq[1])) (run.kc = run.kc || []).push(inq[1]); const had = await keysOf(env, game.day, run.w); if (!had.includes(inq[1])) await env.SCAV.put(`keys:${game.day}:${run.w}`, JSON.stringify([...had, inq[1]]), { expirationTtl: 60 * 60 * 48 }); }
        run.last = Date.now(); run.g = run.g || []; const t = await tally(env, game.day);
        const dl = fish ? null : await dayTry(env, 'event', { day: game.day, tz: game.tz, who: run.w, rid: run.id + (run.e || '') + ':' + spot, pr: 1, ev: { at: [placeOf(spot)] } });   // today's challenges: a search counts the moment it's done
        const picked = fish || more ? 0 : Math.min(1, ((t.picked || {})[spot] || 0) / (inside ? PICK_INSIDE : PICK_CLEAN));   // how picked over this spot is today
        const [item, lo, hi] = Math.random() < picked ? ['none', 0, 0] : roll(LOOT[kind]); let amt = item === 'none' ? 0 : more ? hi + 1 : lo + Math.floor(Math.random() * (hi - lo + 1));
        let catchOf = null;
        if (amt && fish) {                                      // a fish is only yours once it's landed: it waits on the line until /land
          const list = item === 'Food' ? (FISH_SPECIES[kind] || [])[amt] : null, sp = list ? fishPick(list) : null;
          catchOf = sp ? { species: sp[0], lb: fishWeight(sp) } : null;
          if (catchOf && !run.x && Math.random() < SHINY_P) { catchOf.shiny = 1; catchOf.lb = Math.round(sp[2] * (1.3 + Math.random() * .5) * 10) / 10; amt = SHINY_FOOD; }
          run.pf = [item, amt, catchOf ? catchOf.species : null, catchOf ? catchOf.lb : null, catchOf && catchOf.shiny ? 1 : 0];
        } else if (amt) run.f.push([item, amt]);
        if (run.x) return json({ item: amt ? item : null, amt, gear: null, note: null, part: null, fish: catchOf, infest: null, daily: dl, card, picked: Math.round(picked * 100), token: await sign(key, run), left: SEARCHES_PER_RUN - run.s.length });
        let gear = null, note = null;
        const got = !run.g.length && (t.gear || 0) < RARE_PER_DAY ? gearAt(fish ? '' : placeOf(spot), Math.random() / (more ? MORE_X : 1)) : null;
        if (got) { gear = { ...got, at: placeOf(spot) }; run.g.push(gear); }
        else if (!run.g.length && !fish && (t.packs || 0) < PACK_PER_DAY && Math.random() < PACK_P * (PACK_AT[spot] || PACK_AT[spot.replace(/^(i:[a-z]+):.*/, '$1')] || 1)) {
          const have = Math.max(geared(game, await usesToday(env, game)).packs[run.w] || 3, packToday(t, run.w)), bigger = PACKS.filter(([g]) => g.carry > have);
          if (bigger.length) { gear = { ...roll(bigger.map(([g, w]) => [g, 0, 0, w]))[0], at: placeOf(spot) }; run.g.push(gear); }
        }
        const dest = placeOf(spot), nid = game.notes[dest];
        let part = null;                                        // a part for Hudson's workbench: takes a slot in your arms like any find
        if (!fish && (run.pt || []).length < PARTS_PER_RUN && (t.parts || 0) < PARTS_PER_DAY && Math.random() < PART_P * (more ? MORE_X : 1) * (inside && inside[0] === 'in_scrap' ? 1.5 : 1)) { part = partPick(dest); (run.pt = run.pt || []).push(part); }
        if (!fish && !part && moloOpen(game) && BOTTLE_AT.includes(dest) && !(run.pt || []).includes('Empty bottle') && (run.pt || []).length < PARTS_PER_RUN && (t.bottles || 0) < BOTTLES_PER_DAY && Math.random() < BOTTLE_P) { part = 'Empty bottle'; (run.pt = run.pt || []).push(part); }
        let bpart = null;                                       // something for the tugboat: only what she still needs, counting what's in your arms
        if (!fish && !part && boatOf(game) && (run.bp || []).length < BOAT_PER_RUN) {
          const B = boatOf(game), st = await boatLoad(env);
          if (boatToday(st, game.day) < BOAT_PER_DAY) {
            const want = B.needs.filter(q => q.name !== 'Scrap' && boatLeft(B, st, q.name) > (run.bp || []).filter(x => x === q.name).length), here = want.filter(q => (q.at || []).includes(dest));
            const pool = here.length && Math.random() < BOAT_P ? here : want.length && Math.random() < BOAT_ELSE ? want : null;
            if (pool) { let x = Math.random() * pool.reduce((a, q) => a + boatLeft(B, st, q.name), 0), q = pool[0]; for (q of pool) if ((x -= boatLeft(B, st, q.name)) < 0) break; bpart = q.name; (run.bp = run.bp || []).push(bpart); }
          }
        }
        let inf = null;
        if (!fish) {                                            // walked into an infestation: the pile they've been guarding pays double, if you get it home
          const st = await infest(env, game), site = inside && run.s.slice(0, -1).some(x => placeOf(x) === dest) ? null : st.sites.find(x => x.p === dest);      // indoors, only the first thing you open
          if (site) {
            inf = site.found ? 'known' : 'found';
            if (!site.found) { site.found = { by: run.w, day: game.day }; await env.SCAV.put('infest', JSON.stringify(st)); }
            if (amt) run.f[run.f.length - 1][1] = amt * 2;
          }
        }
        if (nid && !run.n && !(t.notes || []).includes(nid) && (t.notes || []).length < NOTES_PER_DAY && Math.random() < NOTE_P) { run.n = nid; note = { what: game.noteWhat[dest] }; }
        let box = null; if (!fish && !run.bx && (t.boxes || 0) < BOX_PER_DAY && Math.random() < BOX_P * (more ? MORE_X : 1)) { run.bx = 1; box = 1; }      // a locked box: it only opens at home
        let aid = 0; if (!fish && !run.ad && AID_KINDS.includes(kind) && Math.random() < AID_P) { const q = await dayTry(env, 'aid', { day: game.day, tz: game.tz, who: run.w, act: 'find' }); if (q && q.got) { run.ad = 1; aid = q.aid; } }      // a bandage: yours to use right there
        let find = null; if (!fish && !run.pc) { try { find = await cardFind(env, game, run.w); } catch (err) {} if (find) run.pc = 1; }      // a card: a bonus on top, never instead
        return json({ find, aid, item: amt ? item : null, amt: inf && amt ? amt * 2 : amt, box, gear, note, part, bpart, fish: catchOf, infest: inf, daily: dl, card, picked: Math.round(picked * 100), token: await sign(key, run), left: Math.max(0, SEARCHES_PER_RUN - run.s.length) });
      }
      if (path === '/putdown') {                                 // a full pack: something stays behind. Asking twice does no harm
        if (body.part) { for (const l of [run.pt, run.bp]) { const i = (l || []).indexOf(String(body.part)); if (i >= 0) { l.splice(i, 1); break; } } }
        else { const i = run.f.findLastIndex(x => x[0] === body.item && x[1] === +body.amt); if (i >= 0) run.f.splice(i, 1); }
        return json({ ok: true, token: await sign(key, run) });
      }
      if (path === '/land' && body.hunt) {                       // the animal is down and dressed: it comes home with you
        if (!run.ph || (run.hk || 0) >= HUNT_BAG) return json({ token: body.token });
        const [item, amt, species, lb, shiny] = run.ph; run.ph = null;
        run.f.push([item, amt]); run.hk = (run.hk || 0) + 1;
        (run.gw = run.gw || []).push(shiny ? [species, lb, 1] : [species, lb]); (run.gv = run.gv || []).push(amt);
        return json({ landed: true, token: await sign(key, run) });
      }
      if (path === '/land') {                                    // the fish on the line made it onto the stringer
        if (!run.pf) return json({ token: body.token });
        const [item, amt, species, lb, shiny] = run.pf; run.pf = null;
        run.f.push([item, amt]); if (item === 'Food') { run.fk = (run.fk || 0) + 1; if (nightNow(game.tz)) run.nf = (run.nf || 0) + 1; }   // only fish go on the stringer: a tackle box's shells go in your arms
        if (species) { (run.fw = run.fw || []).push(shiny ? [species, lb, 1] : [species, lb]); (run.fv = run.fv || [])[run.fw.length - 1] = amt; }
        const dl = species ? await dayTry(env, 'event', { day: game.day, tz: game.tz, who: run.w, rid: run.id + (run.e || '') + ':fish' + (run.fw.length + (run.fs || []).length), pr: 1, ev: { fish: [[species, lb]], nfish: nightNow(game.tz) ? 1 : 0 } }) : null;
        return json({ daily: dl, landed: true, token: await sign(key, run) });
      }
      if (path === '/boat') {                                    // on the pier, loading her up: boat parts, and as much of your scrap as she still needs
        if (run.x) return json({ error: "This trip isn't one of your counted runs, so it can't go aboard." }, 400);
        const B = boatOf(game), st = await boatLoad(env); if (!B || st.done) return json({ error: 'She has everything she needs.', ...boatPublic(game, st) }, 400);
        if ((run.dn || 0) !== (st.runs[run.id] || 0)) return json({ error: 'already loaded' }, 400);      // each copy of the haul goes aboard once
        const scrap = run.f.filter(x => x[0] === 'Scrap').reduce((a, x) => a + x[1], 0); if (!(run.bp || []).length && !scrap) return json({ error: "You're not carrying anything she needs." }, 400);
        const t = await tally(env, game.day); t.charged = t.charged || [];
        if (!t.charged.includes(run.id)) {                      // going aboard with something counts as one of the day's runs, whether or not you make it home
          if (runsUsed(t, run.w) >= RUNS_PER_SURVIVOR) return json({ error: 'No counted runs left today.' }, 400);
          chargeTo(t, run); await env.SCAV.put('day:' + game.day, JSON.stringify(t), { expirationTtl: 60 * 60 * 24 * 21 });
        }
        const r = boatPut(B, st, run.w, game.day, run.bp || [], scrap);
        run.f = run.f.filter(x => x[0] !== 'Scrap'); if (scrap > r.scrap) run.f.push(['Scrap', scrap - r.scrap]);
        run.bp = []; run.dn = (run.dn || 0) + 1; st.runs[run.id] = run.dn; const ids = Object.keys(st.runs); if (ids.length > 300) delete st.runs[ids[0]];
        await env.SCAV.put('boat', JSON.stringify(st));
        return json({ loaded: r.on, spare: r.spare, scrapLeft: scrap - r.scrap, token: await sign(key, run), runsLeft: runsLeft(t, run.w), ...boatPublic(game, st) });
      }
      if (path === '/finish') {
        if (Date.now() - run.t0 < MIN_RUN_MS) return json({ error: 'too quick' }, 400);
        if (run.x || body.only) {                               // explored after the day's runs were used up, or came home empty-handed: nothing to bank, but the places and the fish count for the challenges
          const dl = await dayTry(env, 'event', { day: game.day, tz: game.tz, who: run.w, rid: run.id, pr: 1, ev: {} });   // searches and fish were counted as they happened
          return json({ counted: false, why: 'explore', daily: dl, credited: {} });
        }
        const day = game.day, t = await tally(env, day);
        if (t.done.includes(run.id)) return json({ error: 'already counted' }, 400);
        const charged = (t.charged || []).includes(run.id), Bo = boatOf(game), bst = Bo || charged ? await boatLoad(env) : null; let aboard = null;
        if (bst && (run.dn || 0) !== (bst.runs[run.id] || 0)) { run.f = run.f.filter(x => x[0] !== 'Scrap'); run.bp = []; }      // an old copy of a haul that's already on the boat
        if (charged) handedOver(run, { runs: {}, ...((await env.SCAV.get('cargo', 'json')) || {}) }, { runs: {}, ...((await env.SCAV.get('odell', 'json')) || {}) });
        const fish = [...(run.fw || []), ...(run.fs || [])], hunted = [...(run.gw || []), ...(run.gs || [])];
        if (!charged && runsUsed(t, run.w) >= RUNS_PER_SURVIVOR) return json({ counted: false, why: 'runs', credited: {} });
        const credited = {}, cached = {}, cap = capOf(game);
        t.cache = t.cache || {};
        for (const [item, amt] of run.f) {                    // everything counts: the stockpile takes the day's amount, the rest goes to the Cache
          const room = Math.max(0, (cap[item] || 0) - (t.camp[item] || 0)), got = Math.min(room, amt), over = amt - got;
          if (got) { t.camp[item] = (t.camp[item] || 0) + got; credited[item] = (credited[item] || 0) + got; }
          if (over) { t.cache[item] = (t.cache[item] || 0) + over; cached[item] = (cached[item] || 0) + over; }
        }
        t.picked = t.picked || {};
        for (const sp of run.s) t.picked[sp] = (t.picked[sp] || 0) + 1;     // the spots this run searched are that much more picked over
        t.t0 = t.t0 || Date.now();
        t.done.push(run.id); if (t.done.length > 400) t.done.splice(0, 200);
        const gear = (run.g || []).filter(g => g.kind === 'pack' ? (t.packs || 0) < PACK_PER_DAY + 1 : (t.gear || 0) < RARE_PER_DAY + 1);
        for (const g of gear) if (g.kind === 'pack') t.packs = (t.packs || 0) + 1; else t.gear = (t.gear || 0) + 1;
        const btl = (run.pt || []).filter(p => p === 'Empty bottle'), parts = [...(run.pt || []).filter(p => p !== 'Empty bottle').slice(0, Math.max(0, PARTS_PER_DAY + 2 - (t.parts || 0))), ...btl]; t.parts = (t.parts || 0) + parts.length - btl.length; if (btl.length) t.bottles = (t.bottles || 0) + btl.length;
        if (Bo && !bst.done && (run.bp || []).length) { aboard = boatPut(Bo, bst, run.w, day, run.bp, 0).on; await env.SCAV.put('boat', JSON.stringify(bst)); }      // brought home: somebody walks them down to the pier
        const note = run.n && !(t.notes || []).includes(run.n) ? run.n : null;
        if (note) (t.notes = t.notes || []).push(note);
        const got = { ...credited }; for (const [k, v] of Object.entries(cached)) got[k] = (got[k] || 0) + v;
        t.log.push({ who: run.w, got, at: Date.now(), ...(Object.keys(cached).length ? { cached } : {}), ...(gear.length ? { gear } : {}), ...(note ? { note } : {}), ...(parts.length ? { parts } : {}), ...(fish.length ? { fish } : {}), ...(hunted.length ? { game: hunted } : {}) }); if (t.log.length > 300) t.log.shift();
        if (run.bx) t.boxes = (t.boxes || 0) + 1;
        await env.SCAV.put('day:' + day, JSON.stringify(t), { expirationTtl: 60 * 60 * 24 * 21 });
        try { await env.ROOM.get(env.ROOM.idFromName('town')).fetch('https://room/cast', { method: 'POST', headers: { 'X-Cast': '1' }, body: JSON.stringify({ t: 'haul', day, n: t.log.length, r: t.log[t.log.length - 1], camp: t.camp }) }); } catch (err) {}      // it goes up on everybody's board as it's dropped off
        const dl = await dayTry(env, 'event', { day, tz: game.tz, who: run.w, rid: run.id, ev: { runs: 1, box: run.bx ? 1 : 0, at: run.s.map(placeOf), fish, nfish: run.nf || 0, game: hunted, food: got.Food || 0, gear: gear.map(g => g.name) } });
        let home = {}; try { home = await handAll(env, game, run.w); } catch (err) {}      // what they found is theirs now (if this fails, the nightly still hands it over)
        return json({ ...home, daily: dl, got: dl && dl.got || null, counted: true, credited, cached, bonus: 0, gear, note, parts, aboard, camp: t.camp, cache: t.cache, cap, open: cap, full: false, runsLeft: runsLeft(t, run.w) });
      }
      return json({ error: 'not found' }, 404);
    } catch (e) {
      return json({ error: 'server', detail: String(e && e.message || e).slice(0, 200) }, 500);
    }
  },
};
export default worker;

// picked-over levels for the map's door markers: only the named buildings (p:...), as a percent
const pickedPublic = t => Object.fromEntries(Object.entries(t.picked || {}).filter(([k]) => k.startsWith('p:')).map(([k, n]) => [k.slice(2), Math.min(100, Math.round(n / PICK_CLEAN * 100))]));
// the scavengers' board (150-follower milestone) lets the camp take in half as much again each day
const capOf = game => game.board ? Object.fromEntries(Object.entries(CAMP_CAP).map(([k, v]) => [k, Math.round(v * 1.5)])) : CAMP_CAP;
function roll(table) {
  let r = Math.random() * table.reduce((s, x) => s + x[3], 0);
  for (const row of table) if ((r -= row[3]) < 0) return row;
  return table[0];
}
// ---- infestations: the twins quietly lead the dead into one building at night and leave them there.
// Nobody is told where. The area around it gets thick with them (the site's "heat", a rough circle, not the door),
// and the first survivor who searches it finds out the hard way; from then on it's marked for everyone.
// Left alone for INFEST_SPREAD days it spreads to the nearest building. A camp run sent there by the vote clears it.
const INFEST_FROM = 38, INFEST_GAP = 2, INFEST_SPREAD = 4, INFEST_MAX = 3;
const INFEST_SITES = { pharmacy: [409, 392], diner: [554, 380], gas: [584, 484], market: [554, 600], hardware: [264, 600], gunshop: [685, 392],
  firestation: [282, 848], storage: [722, 830], maple: [592, 964], mall: [624, 1126], freight: [830, 1096], surplus: [1246, 360],
  checkpoint: [1244, 290], funhouse: [1350, 634], arcade: [1341, 850], showbarn: [1494, 870], harbor: [822, 488], cold: [816, 646], bank: [556, 736] };
const hashN = str => { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296; };
async function infest(env, game) {
  const st = (await env.SCAV.get('infest', 'json')) || { sites: [], lastClear: 0, day: 0 };
  if (game.day < INFEST_FROM || st.day === game.day) return st;
  st.day = game.day;
  const taken = new Set(st.sites.map(x => x.p));
  for (const x of [...st.sites]) if (!x.spread && game.day - x.since >= INFEST_SPREAD && st.sites.length < INFEST_MAX) {
    const [ax, ay] = INFEST_SITES[x.p] || [0, 0];
    const next = Object.keys(INFEST_SITES).filter(k => !taken.has(k)).sort((a, b) => Math.hypot(INFEST_SITES[a][0] - ax, INFEST_SITES[a][1] - ay) - Math.hypot(INFEST_SITES[b][0] - ax, INFEST_SITES[b][1] - ay))[0];
    x.spread = true;
    if (next) { st.sites.push({ p: next, since: game.day, from: x.p }); taken.add(next); }
  }
  if (!st.sites.length && game.day - (st.lastClear || 0) >= INFEST_GAP) {
    const keys = Object.keys(INFEST_SITES), p = keys[Math.floor(Math.random() * keys.length)];
    st.sites.push({ p, since: game.day });
  }
  await env.SCAV.put('infest', JSON.stringify(st));
  return st;
}
function infestPublic(st) {                      // what anyone may see: found sites exactly, hidden ones only as a rough circle
  return {
    found: st.sites.filter(x => x.found).map(x => ({ p: x.p, at: INFEST_SITES[x.p], by: x.found.by, day: x.found.day })),
    heat: st.sites.filter(x => !x.found).map(x => { const [dx, dy] = INFEST_SITES[x.p] || [0, 0], a = hashN(x.p + x.since) * 6.283, r = 40 + hashN(x.since + x.p) * 60;
      return [Math.round(dx + Math.cos(a) * r), Math.round(dy + Math.sin(a) * r), 170]; }),
  };
}
async function tally(env, day) {
  const t = await env.SCAV.get('day:' + day, 'json');
  return { camp: {}, per: {}, done: [], log: [], ...(t || {}) };
}
// the current game day and who's alive, read from the site itself (cached for a minute)
let GAME = null;
// ---- survivor cards (Sam's idea): Victoria prints them and hides them for people to find. A collection is its own thing:
// no pack space, nothing to carry home, nothing lost if you go down. Who has art is listed in player-cards/index.json.
const CARD_P = .06, CARD_PER_DAY = 3, CARD_FOIL_P = .1;
const albumOf = async (env, who) => (await env.SCAV.get('album:' + who, 'json')) || { c: {}, day: 0, n: 0, gift: 0 };
async function cardFind(env, game, who) {
  if (!game.cards.length || Math.random() >= CARD_P) return null;
  const a = await albumOf(env, who); if (a.day !== game.day) { a.day = game.day; a.n = 0; } if (a.n >= CARD_PER_DAY) return null;
  const id = game.cards[Math.random() * game.cards.length | 0] + '|' + (Math.random() < CARD_FOIL_P ? 'f' : 'n'), first = !Object.keys(a.c).length;
  a.n++; a.c[id] = (a.c[id] || 0) + 1; await env.SCAV.put('album:' + who, JSON.stringify(a));
  return { id, first, count: a.c[id] };
}
async function albumAct(body, env, key, game) {                   // your own collection; the first visit to the printer, Victoria gives you yours
  const who = await ownLink(body, env, key, game); if (!who) return [{ error: 'You need your own link for that.' }, 403];
  const a = await albumOf(env, who); let gift = null;
  if (body.gift && !a.gift && game.cards.includes(who)) { gift = who + '|n'; a.gift = game.day; a.c[gift] = (a.c[gift] || 0) + 1; await env.SCAV.put('album:' + who, JSON.stringify(a)); }
  return [{ cards: a.c, gift, total: game.cards.length * 2 }];
}
async function gameData(env) {
  if (GAME && Date.now() - GAME.at < 60000) return GAME;
  const r = await fetch(SITE + '/data.json', { cf: { cacheTtl: 60 } });
  const d = await r.json();
  let cards = []; try { cards = (await (await fetch(SITE + '/player-cards/index.json', { cf: { cacheTtl: 60 } })).json()).cards || []; } catch (err) {}
  const names = new Set((d.survivors || []).filter(s => s.status !== 'dead' && s.status !== 'away' && (s.joined || 1) <= d.day).map(s => s.name));
  const notes = {}, noteWhat = {};
  for (const n of d.notes || []) if (n.scav && !n.found_day && n.dest) { notes[n.dest] = n.id; noteWhat[n.dest] = n.what; }
  const packs = {};                                         // the biggest pack each survivor already carries (3 = arms only)
  for (const s of d.survivors || []) for (const g of s.gear || []) if (g.kind === 'pack') packs[s.name] = Math.max(packs[s.name] || 3, PACK_CARRY[g.name] || 4);
  const lockers = {};                                       // spare gear, by survivor: [{kind, name, icon}]
  for (const s of d.survivors || []) if ((s.locker || []).length) lockers[s.name] = s.locker.map(g => ({ kind: g.kind, name: g.name, icon: g.icon, mods: g.mods || [], ...(g.keep ? { keep: 1 } : {}) }));
  const gear = {}; for (const s of d.survivors || []) gear[s.name] = (s.gear || []).map(g => ({ kind: g.kind, name: g.name, icon: g.icon, mods: g.mods || [], ...(g.keep ? { keep: 1 } : {}) }));   // what they carry, as of last night
  const parts = {}, arms = {};                              // parts pouches (they trade like footlocker items) and carried weapons
  for (const s of d.survivors || []) {
    if (s.parts && Object.keys(s.parts).length) { parts[s.name] = s.parts; for (const [p, n] of Object.entries(s.parts)) for (let i = 0; i < n; i++) (lockers[s.name] = lockers[s.name] || []).push({ kind: 'part', name: p, icon: 'part' }); }
    arms[s.name] = (s.gear || []).filter(g => g.kind === 'weapon').map(g => ({ name: g.name, icon: g.icon, mods: g.mods || [] }));
  }
  const own = Object.fromEntries((d.survivors || []).map(s => [s.name, new Set([...(s.gear || []), ...(s.locker || [])].map(g => g.name))])), bows = new Set((d.survivors || []).filter(s => [...(s.gear || []), ...(s.locker || [])].some(g => g.kind === 'bow')).map(s => s.name));
  GAME = { day: d.day, tz: d.timezone, own, open: [...(d.runs || []).filter(r => r && r.done_day).map(r => r.dest), ...(d.missions || []).filter(m => m.status === 'done' && m.search).map(m => m.poi)], names, graves: new Set((d.survivors || []).filter(s => s.status === 'dead').map(s => s.name)), notes, noteWhat, packs, lockers, gear, parts, arms, bows,
    roster: (d.survivors || []).filter(s => s.status !== 'dead').map(s => ({ name: s.name, ig: s.ig || '', joined: s.joined || 1, away: s.status === 'away' })), board: (d.features || []).some(f => f.id === 'board'), boat: d.boat && (d.boat.needs || []).length ? d.boat : null, mill: d.millbrook || null, cargo: d.cargo || null, gifts: d.gifts || [], armory: armoryIds(d.surplus || []), armOn: d.armory && d.day >= (d.armory.from_day || 0), molo: d.molotovs || null, fuel: ((d.stock || []).find(r => r[0] === 'Fuel') || [0, 0])[1], med: ((d.stock || []).find(r => r[0] === 'Medicine') || [0, 0])[1], at: Date.now() };
  GAME.cards = cards; GAME.air = d.tower_defense || null; GAME.horde = d.horde || null;
  return GAME;
}
// ---- carrying something out of your footlocker counts right away: a 'use' in today's list moves it on everything the server checks (and on
// every page); the nightly then writes it into the data the same way, in the same order.
const gearSlot = g => g.kind === 'pack' || g.kind === 'armor' || g.kind === 'bow' ? g.kind : g.kind === 'weapon' ? (g.icon === 'rifle' || g.icon === 'pistol' ? 'gun' : 'hand') : null;
// Four things move gear the moment you ask, always in this order: taken out of the armory (claim), carried instead of what you had (use),
// then broken down at the bench (break) or put in the armory for somebody else (store). The nightly does the same, in the same order.
// A fifth goes ahead of them all: something brought home today, handed over as you come through the gate (find, see handOut).
// And two at Millbrook: bought off Odell's shelf (buy, with the finds), and gone for good, to him or onto the boat (sent, with the breaking down).
const GEAR_OPS = ['find', 'buy', 'claim', 'use', 'break', 'store', 'sent'];
const slim = g => ({ kind: g.kind, name: g.name, icon: g.icon, mods: g.mods || [] });
function claimed(game, deals) {                             // last night's lockers, plus today's finds and what's been taken out of the armory
  const c = [...deals.filter(x => x.kind === 'find' && x.day === game.day), ...deals.filter(x => x.kind === 'buy' && x.it && x.day === game.day), ...deals.filter(x => x.kind === 'claim' && x.day === game.day)]; if (!c.length || game.claimed) return game;
  const lockers = { ...game.lockers }; for (const x of c) lockers[x.a] = [...(lockers[x.a] || []), x.it];
  return { ...game, claimed: 1, lockers };
}
function geared(game, deals) {
  const ops = deals.filter(x => GEAR_OPS.includes(x.kind) && x.day === game.day); if (!ops.length || game.worn) return game;
  const base = claimed(game, deals), g = { ...base, worn: 1, miss: [], lockers: { ...base.lockers }, gear: { ...base.gear }, arms: { ...base.arms }, packs: { ...base.packs } };
  for (const u of ops.filter(x => x.kind === 'use')) {
    const l = [...(g.lockers[u.a] || [])], i = l.findIndex(x => x.kind !== 'part' && x.name === u.ag); if (i < 0) { g.miss.push(u.a); continue; }
    const it = l.splice(i, 1)[0], sl = gearSlot(it), c = g.gear[u.a] || [], off = sl ? c.filter(x => gearSlot(x) === sl) : [];
    g.lockers[u.a] = [...l, ...off]; g.gear[u.a] = [...c.filter(x => !off.includes(x)), it];
    g.arms[u.a] = g.gear[u.a].filter(x => x.kind === 'weapon');
    delete g.packs[u.a]; for (const x of g.gear[u.a]) if (x.kind === 'pack') g.packs[u.a] = Math.max(g.packs[u.a] || 3, PACK_CARRY[x.name] || 4);
  }
  for (const u of ops.filter(x => x.kind === 'break' || x.kind === 'store' || x.kind === 'sent')) {
    const l = [...(g.lockers[u.a] || [])], i = l.findIndex(x => x.kind !== 'part' && x.name === u.ag); if (i < 0) { g.miss.push(u.a); continue; }
    l.splice(i, 1); g.lockers[u.a] = l;
  }
  return g;
}
const opsPublic = (deals, day) => deals.filter(x => GEAR_OPS.includes(x.kind) && x.day === day).map(x => ({ k: x.kind, a: x.a, ag: x.ag, ...(x.it ? { it: x.it } : {}) }));
const usesToday = async (env, game) => { try { return (((await env.SCAV.get('swaps', 'json')) || {}).deals || []).filter(x => (GEAR_OPS.includes(x.kind) || x.kind === 'fbreak') && x.day === game.day); } catch (err) { return []; } };
// ---- the camp armory (Day 51): finds that didn't fit in a footlocker used to vanish into the "surplus crate". Now it's on the board: anyone takes
// one a day, and whoever found a thing gets first pick of it for three days (hold). An id stays the same until the nightly changes the list.
const ARM_PER_DAY = 1, BREAK_PER_DAY = 2;
function armoryIds(list) { const n = {}; return list.map(x => { const k = [x.from || '', x.name, x.day || 0].join('|'); n[k] = (n[k] || 0) + 1; return { id: k + '|' + n[k], ...slim(x), from: x.from || '', day: x.day || 0, hold: x.hold || 0 }; }); }
// ---- breaking gear down at Hudson's workbench: a little scrap for the camp, and sometimes a part for your pouch. [scrap, chance of a part, which parts]
// Anything not on this list (somebody's own axe, the greataxe, a bow) can't be broken down. Kept low on purpose: runs are where parts come from.
const BREAK = {
  'Sledgehammer': [5, .25, ['Duct tape']], 'Nail bat': [2, .25, ['Duct tape']], 'Stop sign': [4, .2, ['Duct tape']], 'Padlock chain': [4, .2, ['Duct tape']], 'Sickle': [2, .2, ['Duct tape']],
  'Crowbar': [3, .2, ['Duct tape']], 'Boat hook': [3, .2, ['Duct tape']], 'Machete': [3, .25, ['Duct tape']], 'Fire axe': [3, .25, ['Duct tape']], 'Hatchet': [2, .2, ['Duct tape']], 'Pawn shop hatchet': [2, .2, ['Duct tape']], 'Pitchfork': [2, .2, ['Duct tape']],
  'Revolver': [4, .5, ['Springs']], 'Hunting rifle': [5, .7, ['Springs']], 'Pump shotgun': [5, .7, ['Springs']], 'Kevlar vest': [2, .35, ['Duct tape', 'Insulated wire']], 'Riot vest': [3, .35, ['Duct tape', 'Insulated wire']], 'Plate carrier': [4, .35, ['Duct tape', 'Insulated wire']], 'Hockey shin guards': [1, .2, ['Duct tape']],
  'Daypack': [1, .3, ['Duct tape']], 'Hiking pack': [1, .35, ['Duct tape']], 'Military rucksack': [2, .4, ['Duct tape', 'Insulated wire']],
  'Shock baton': [2, .3, ['Steel pipe', 'Batteries']], 'Scrap rifle': [3, .4, ['Steel pipe', 'Springs']], 'Leather jacket': [1, .4, ['Leather']] };
const breakRoll = name => { const [scrap, p, parts] = BREAK[name], hit = Math.random() < p; return { scrap, ...(hit ? { part: parts[Math.floor(Math.random() * parts.length)] } : {}) }; };
// ---- today's finds, yours the moment you're home. Parts and bottles: the pouch as it'll be tonight, counted in the order the nightly puts them in
// (rewards and the supply crate, what came off a broken-down spare, then the runs). Past a full pouch the nightly bins them, so those don't count;
// empty bottles never fill it (part_in in nightly.py). Gear: a 'find' next to the armory's claims, which the nightly writes down the same way.
const POUCH = 20;
async function rewardsToday(env, game) { const d = await dayTry(env, 'public', { day: game.day, tz: game.tz, who: '' }); return (d && d.rw) || []; }
function partsToday(game, log, deals, rw) {
  const out = {}, n = {}, add = (w, p) => { if (!PARTS.includes(p)) return;
    if (p !== 'Empty bottle') { if (n[w] == null) n[w] = Object.entries(game.parts[w] || {}).reduce((a, [k, v]) => a + (k === 'Empty bottle' ? 0 : v), 0); if (n[w] >= POUCH) return; n[w]++; }
    const o = out[w] || (out[w] = {}); o[p] = (o[p] || 0) + 1; };
  for (const x of rw) if (x.part) add(x.who, x.part);
  for (const x of deals) if ((x.kind === 'break' || x.kind === 'fbreak' || x.kind === 'buy') && x.part && x.day === game.day) add(x.a, x.part);
  for (const l of log) for (const p of l.parts || []) add(l.who, p);
  return out;
}
function withParts(game, fresh) {                             // the same camp, with today's parts in the pouches
  const parts = { ...game.parts }, lockers = { ...game.lockers };
  for (const [w, o] of Object.entries(fresh)) { parts[w] = { ...(parts[w] || {}) }; lockers[w] = [...(lockers[w] || [])]; for (const [p, k] of Object.entries(o)) { parts[w][p] = (parts[w][p] || 0) + k; for (let i = 0; i < k; i++) lockers[w].push({ kind: 'part', name: p, icon: 'part' }); } }
  return { ...game, parts, lockers, fresh };
}
async function todays(env, game) {
  const [t, rw, sw] = await Promise.all([tally(env, game.day), rewardsToday(env, game), env.SCAV.get('swaps', 'json')]), deals = (sw || {}).deals || [];
  return { ...withParts(game, partsToday(game, t.log, deals, rw)), found: foundToday(t.log, rw) };
}
const foundToday = (log, rw) => [...log.flatMap(r => (r.gear || []).map(g => ({ who: r.who, ...slim(g) }))), ...rw.filter(x => x.gear).map(x => ({ who: x.who, ...slim(x.gear) }))];
// what's still waiting: found today, not handed over yet (their footlocker's full) and not broken down
function waiting(found, deals, day, broken) {
  const gone = {}; for (const x of deals) if (x.day === day && (x.kind === 'find' || broken && x.kind === 'fbreak')) { const k = x.a + '|' + x.ag; gone[k] = (gone[k] || 0) + 1; }
  return found.filter(f => { const k = f.who + '|' + f.name; if (gone[k]) { gone[k]--; return false; } return true; });
}
// hand over whatever's waiting: into an empty hand (or a bigger pack onto their back) if they've got one free, otherwise into the footlocker if there's
// room. No room: it waits, the page asks them what to do, and as soon as they've made some it's theirs. game: with today's parts in (todays)
function handOut(sw, game, only) {
  const out = [];
  for (const f of waiting(game.found || [], sw.deals, game.day, true)) {
    const w = f.who; if (!game.names.has(w) || (only && w !== only)) continue;
    const now = geared(game, sw.deals), sl = gearSlot(f), worn = sl ? (now.gear[w] || []).filter(g => gearSlot(g) === sl) : [], it = slim(f), id = crypto.randomUUID().slice(0, 8);
    const room = (now.lockers[w] || []).filter(g => g.kind !== 'part').length + sw.deals.filter(x => x.kind === 'gift' && x.b === w && !PARTS.includes(x.ag)).length < LOCKER;
    const wear = sl && !(now.gear[w] || []).some(g => g.name === f.name) && (!worn.length || room && sl === 'pack' && !worn.some(g => g.keep) && (PACK_CARRY[f.name] || 4) > Math.max(...worn.map(g => PACK_CARRY[g.name] || 4)));
    if (!room && !(wear && !worn.length)) { out.push({ who: w, name: f.name, to: 'full' }); continue; }
    const base = [...sw.deals, { id, kind: 'find', a: w, ag: f.name, it, day: game.day }]; let to = 'footlocker', next = base;
    if (wear) {                                              // the same as asking to carry it: one change per slot, and never at the cost of something promised
      const last = claimed(game, base), slotOf = n => { const g = [...(last.lockers[w] || []), ...(last.gear[w] || [])].find(x => x.name === n && x.kind !== 'part'); return g ? gearSlot(g) : null; };
      const tryit = [{ id: crypto.randomUUID().slice(0, 8), kind: 'use', a: w, ag: f.name, day: game.day, auto: 1 }, ...base.filter(x => !(x.kind === 'use' && x.a === w && slotOf(x.ag) === sl))], g = geared(game, tryit);
      const fits = (g.lockers[w] || []).filter(x => x.kind !== 'part').length <= LOCKER || !worn.length;
      if (fits && !(g.miss || []).includes(w) && (g.gear[w] || []).some(x => x.name === f.name) && tryit.every(x => (x.kind !== 'swap' && x.kind !== 'gift') || [[x.a, x.ag], [x.b, x.bg]].every(([p, n]) => p !== w || !n || (g.lockers[w] || []).some(q => q.name === n)))) { next = tryit; to = 'carried'; }
      else if (!room) { out.push({ who: w, name: f.name, to: 'full' }); continue; }
    }
    sw.deals = next; out.push({ who: w, name: f.name, to });
  }
  return out;
}
const handNow = async (env, who) => { try { const { ok, ...o } = await (await bookRoom(env).fetch('https://room/handout', { method: 'POST', headers: { 'X-Book': 'run', 'Content-Type': 'application/json' }, body: JSON.stringify({ who }) })).json(); return ok ? o : {}; } catch (err) { return {}; } };
async function handAll(env, game0, only) {                    // inside the book, after a run, a crate or a present
  const game = await todays(env, game0), sw = await swapsLoad(env, game), out = handOut(sw, game, only);
  if (out.some(x => x.to !== 'full')) await env.SCAV.put('swaps', JSON.stringify(sw));
  return { handed: out.filter(x => x.who === only), ops: opsPublic(sw.deals, game.day), pouch: game.fresh };
}
// ---- trading with Millbrook (Day 53, Sam's pick): the cargo run, and Odell's stall. Both are kept with the camp's other books.
// The cargo run: every third night the tugboat goes across with whatever people put aboard (scrap, shells and medicine off a run, or a spare from their
// footlocker) and is back by morning with what they asked for. The nightly reads GET /cargo and puts it in the stockpile. More hands, better price.
// Odell: he gives credit for spares, fish and game, and sells off a shelf that changes daily, plus one thing a week that only one person gets.
const WORTH = { 'Crowbar': 3, 'Hatchet': 3, 'Pawn shop hatchet': 3, 'Pitchfork': 3, 'Machete': 4, 'Fire axe': 4, 'Boat hook': 4, 'Nail bat': 4, 'Sickle': 4, 'Stop sign': 5, 'Padlock chain': 5, 'Sledgehammer': 6, 'Revolver': 9, 'Hunting rifle': 12, 'Pump shotgun': 14, 'Kevlar vest': 9, 'Riot vest': 10, 'Plate carrier': 13,
  'Hockey shin guards': 3, 'Daypack': 3, 'Hiking pack': 6, 'Military rucksack': 10, 'Shock baton': 6, 'Scrap rifle': 7, 'Leather jacket': 5 };      // anything not on this list (the greataxe, somebody's own) isn't for sale
const worthOf = g => Object.hasOwn(WORTH, g.name) && !g.keep ? WORTH[g.name] + 2 * (g.mods || []).length : 0;
const CARGO_FROM = 55, CARGO_EVERY = 3, CARGO_HOLD = 100, CARGO_EACH = 20, CARGO_PT = { Scrap: 1, Ammo: 1, Medicine: 5 }, CARGO_BACK = { Food: 2, Water: 2, Fuel: 4 };      // points a unit is worth going out, and what a unit costs coming back
const cargoSail = day => { for (let d = Math.max(day, CARGO_FROM); ; d++) { const on = (d - CARGO_FROM) % CARGO_EVERY === 0; if (on && d % 7 || !on && (d - 1 - CARGO_FROM) % CARGO_EVERY === 0 && (d - 1) % 7 === 0 && d > CARGO_FROM) return d; } };      // never on a horde night (every seventh day): she goes the night after
async function cargoLoad(env, game) {
  const st = { sail: 0, L: [], ask: {}, runs: {}, ...((await env.SCAV.get('cargo', 'json')) || {}) }, next = cargoSail(game.day);
  if (st.sail !== next) {                                     // she's been: whatever went aboard after the nightly counted it waits for the next trip
    const c = game.cargo || {}, cut = c.sail === st.sail ? +c.cut || 0 : 0; st.L = st.L.filter(x => x.at > cut); for (const w of Object.keys(st.ask)) if (!st.L.some(x => x.w === w)) delete st.ask[w]; st.sail = next; }
  return st;
}
const cargoPts = (st, who) => st.L.reduce((a, x) => a + (who && x.w !== who ? 0 : x.p), 0);
function cargoBack(st) {                                      // what comes home if she left now
  const who = [...new Set(st.L.map(x => x.w))], v = cargoPts(st) * (1 + .05 * Math.min(10, who.length)), out = {}, n = {}; if (!who.length) return out;
  for (const w of who) { const a = CARGO_BACK[st.ask[w]] ? st.ask[w] : 'Food'; n[a] = (n[a] || 0) + 1; }
  for (const [a, k] of Object.entries(n)) { const q = Math.floor(v * k / who.length / CARGO_BACK[a] + 1e-6); if (q) out[a] = q; } return out;
}
const cargoPublic = (st, game) => ({ sail: st.sail, day: game.day, hold: CARGO_HOLD, each: CARGO_EACH, pt: CARGO_PT, back: cargoBack(st), pts: cargoPts(st), by: Object.fromEntries([...new Set(st.L.map(x => x.w))].map(w => [w, { p: cargoPts(st, w), ask: st.ask[w] || 'Food' }])), L: st.L.map(x => ({ w: x.w, it: x.it, n: x.n, p: x.p, at: x.at })), last: (game.cargo || {}).last || null, worth: WORTH, now: Date.now() });
const cargoOn = game => !!(game.mill && game.mill.open);
// how many runs somebody's used today: every haul they brought home, plus every trip that handed something over (to the tugboat or Odell) and isn't home yet.
// Come back from one of those with nothing on you, or get knocked down, and it doesn't cost another: the next time out picks the same run back up
const openRuns = (t, who) => ((t.co || {})[who] || []).filter(id => !t.done.includes(id));
const runsUsed = (t, who) => t.log.filter(r => r.who === who).length + openRuns(t, who).length;
const runsLeft = (t, who) => Math.max(0, RUNS_PER_SURVIVOR - runsUsed(t, who) + (openRuns(t, who).length ? 1 : 0));
const chargeTo = (t, run) => { t.charged.push(run.id); const co = t.co = t.co || {}; (co[run.w] = co[run.w] || []).push(run.id); };
async function runAgain(env, run, id) {                       // what that run already handed over stays handed over
  const [cargo, odell, boat] = await Promise.all(['cargo', 'odell', 'boat'].map(k => env.SCAV.get(k, 'json'))), of = o => ((o || {}).runs || {})[id];
  run.id = id; run.e = '.' + Date.now().toString(36).slice(-5); if (of(cargo)) run.cg = { ...of(cargo) }; if (of(odell)) { run.sn = of(odell)[0]; run.sf = of(odell)[1]; } if (of(boat)) run.dn = of(boat);
}
async function runCharge(env, game, run) {                    // handing something over counts as one of the day's runs, whether or not you make it home
  const t = await tally(env, game.day); t.charged = t.charged || [];
  if (t.done.includes(run.id)) return 'That trip is over.'; if (t.charged.includes(run.id)) return ''; if (runsUsed(t, run.w) >= RUNS_PER_SURVIVOR) return 'No counted runs left today.';
  chargeTo(t, run); await env.SCAV.put('day:' + game.day, JSON.stringify(t), { expirationTtl: 60 * 60 * 24 * 21 }); return '';
}
const keep300 = o => { const k = Object.keys(o); if (k.length > 300) delete o[k[0]]; };
async function runOf(body, key, who) { const run = await verify(key, body.token); return !run || run.w !== who || Date.now() - run.t0 > RUN_TTL_MS ? 'That trip is over.' : run.x ? 'This trip isn\u2019t one of your counted runs, so there\u2019s nothing to hand over.' : run; }
async function cargoAct(body, env, key, game) {               // POST /cargo {survivor, key, do: 'load', token, item} | {do: 'ask', ask}
  const who = await ownLink(body, env, key, game); if (!who) return [{ error: 'You need your own link for that.' }, 403]; if (!cargoOn(game)) return [{ error: 'The crossing isn\u2019t open yet.' }, 400];
  const st = await cargoLoad(env, game), save = () => env.SCAV.put('cargo', JSON.stringify(st));
  if (body.do === 'ask') { if (!Object.hasOwn(CARGO_BACK, String(body.ask))) return [{ error: 'not found' }, 400]; if (!cargoPts(st, who)) return [{ error: 'Put something aboard first.' }, 400]; st.ask[who] = body.ask; await save(); return [{ ok: true, cargo: cargoPublic(st, game) }]; }
  if (body.do !== 'load') return [{ error: 'bad op' }, 400];
  const it = String(body.item || ''); if (!Object.hasOwn(CARGO_PT, it)) return [{ error: 'They don\u2019t need that over there.' }, 400];
  const run = await runOf(body, key, who); if (typeof run === 'string') return [{ error: run }, 400];
  const gone = st.runs[run.id] || {}, cg = run.cg || {}; if (Object.keys(CARGO_PT).some(k => (gone[k] || 0) !== (cg[k] || 0))) return [{ error: 'already loaded' }, 400];      // each copy of a haul goes aboard once
  const have = run.f.filter(x => x[0] === it).reduce((a, x) => a + x[1], 0), n = Math.min(have, Math.floor(Math.min(CARGO_HOLD - cargoPts(st), CARGO_EACH - cargoPts(st, who)) / CARGO_PT[it]));
  if (!have) return [{ error: `You\u2019re not carrying any ${it.toLowerCase()}.` }, 400]; if (n < 1) return [{ error: cargoPts(st) + CARGO_PT[it] > CARGO_HOLD ? 'Her hold is full.' : 'That\u2019s your share of the hold. Leave some room for the rest.' }, 400];
  const no = await runCharge(env, game, run); if (no) return [{ error: no }, 400];
  run.f = run.f.filter(x => x[0] !== it); if (have > n) run.f.push([it, have - n]); run.cg = { ...cg, [it]: (cg[it] || 0) + n }; st.runs[run.id] = { ...run.cg }; keep300(st.runs);
  st.L.push({ w: who, it, n, p: n * CARGO_PT[it], at: Date.now() }); await save();
  return [{ ok: true, loaded: [it, n], token: await sign(key, run), finds: run.f, cargo: cargoPublic(st, game) }];
}
// Odell. Credit is only good at his stall. Two spares and three catches a day each, and two things off the shelf
const OD_GEAR = 2, OD_CATCH = 3, OD_BUY = 2, OD_FROM = 53;
const OD_PARTS = [['Duct tape', 4], ['Insulated wire', 5], ['Batteries', 5], ['Springs', 5], ['Oil filter', 5], ['Small fuel canister', 6], ['Leather', 4], ['Steel pipe', 5], ['Nails', 4], ['Binoculars', 6]];
const odG = (name, kind, icon, p, mods) => ({ it: { kind, name, icon, mods: mods || [] }, p });
const OD_SHELF = [odG('Daypack', 'pack', 'pack', 8), odG('Hiking pack', 'pack', 'pack', 14), odG('Machete', 'weapon', 'blade', 9), odG('Boat hook', 'weapon', 'hook', 9), odG('Sickle', 'weapon', 'sickle', 9), odG('Stop sign', 'weapon', 'sign', 11), odG('Padlock chain', 'weapon', 'chain', 11), odG('Sledgehammer', 'weapon', 'sledge', 14), odG('Revolver', 'weapon', 'pistol', 22), odG('Kevlar vest', 'armor', 'vest', 22)];
const OD_SPECIAL = [odG('Pump shotgun', 'weapon', 'rifle', 32), odG('Plate carrier', 'armor', 'vest', 32), odG('Hunting rifle', 'weapon', 'rifle', 36, ['suppressor']), odG('Military rucksack', 'pack', 'pack', 28), odG('Riot vest', 'armor', 'vest', 26)];
const odWeek = day => Math.max(0, Math.floor((day - OD_FROM) / 7));
function odShelf(day) {
  const R = dayRand(day, 19), pick = (l, n) => { const p = [...l], o = []; while (o.length < n) o.push(p.splice(Math.floor(R() * p.length), 1)[0]); return o; }, w = odWeek(day);
  return [...pick(OD_PARTS, 2).map(([name, p]) => ({ id: 'p:' + name, it: { kind: 'part', name, icon: 'part' }, p })), ...pick(OD_SHELF, 2).map(q => ({ id: 'g:' + q.it.name, ...q })), { id: 'w:' + w, ...OD_SPECIAL[w % OD_SPECIAL.length], week: 1, until: OD_FROM + w * 7 + 6 }];
}
const catchWorth = (hunt, [sp, lb, shiny]) => /^white /.test(sp) || shiny ? 12 : hunt ? lb < 25 ? 1 : lb < 80 ? 2 : lb < 300 ? 4 : 6 : lb < 5 ? 1 : lb < 15 ? 2 : lb < 40 ? 3 : 5;
async function odLoad(env, game) { const o = { cr: {}, sp: {}, runs: {}, ...((await env.SCAV.get('odell', 'json')) || {}) }; if (o.day !== game.day) { o.day = game.day; o.d = {}; } return o; }
const odMe = (o, who) => o.d[who] || (o.d[who] = { g: 0, c: 0, b: [] });
const odPublic = (o, game, who) => ({ day: game.day, shelf: odShelf(game.day).map(q => ({ ...q, ...(q.week && o.sp[q.id] ? { sold: o.sp[q.id] } : {}) })), worth: WORTH, cr: (who && o.cr[who]) || 0, me: who ? { g: 0, c: 0, b: [], ...o.d[who] } : null, max: { g: OD_GEAR, c: OD_CATCH, b: OD_BUY } });
async function odAct(body, env, key, game) {                  // POST /odell {survivor, key, do: 'get' | 'catch', token, hunt, i, sp}. Spares and the shelf go through /swap: they move gear
  const who = await ownLink(body, env, key, game); if (!who) return [{ error: 'You need your own link for that.' }, 403]; if (!cargoOn(game)) return [{ error: 'Millbrook isn\u2019t open yet.' }, 400];
  const o = await odLoad(env, game); if (body.do === 'get') return [{ ok: true, odell: odPublic(o, game, who) }]; if (body.do !== 'catch') return [{ error: 'bad op' }, 400];
  const run = await runOf(body, key, who); if (typeof run === 'string') return [{ error: run }, 400]; const me = odMe(o, who); if (me.c >= OD_CATCH) return [{ error: `He\u2019ll take ${OD_CATCH} a day from one person. Come back tomorrow.` }, 400];
  const was = o.runs[run.id] || [0, 0]; if ((run.sn || 0) !== was[0]) return [{ error: 'He already has that one.' }, 400];
  const h = body.hunt ? 1 : 0, L = (h ? run.gw : run.fw) || [], V = (h ? run.gv : run.fv) || [], i = Math.floor(+body.i), q = L[i]; if (!q || q[0] !== body.sp) return [{ error: 'You haven\u2019t got that one on you.' }, 400];
  const have = run.f.filter(x => x[0] === 'Food').reduce((a, x) => a + x[1], 0), f = V[i] || 1; if (have < f) return [{ error: 'You haven\u2019t got that one on you.' }, 400];
  const no = await runCharge(env, game, run); if (no) return [{ error: no }, 400]; const p = catchWorth(h, q);
  L.splice(i, 1); V.splice(i, 1); run.f = run.f.filter(x => x[0] !== 'Food'); if (have > f) run.f.push(['Food', have - f]);
  (run[h ? 'gs' : 'fs'] = run[h ? 'gs' : 'fs'] || []).push(q); run.sn = was[0] + 1; o.runs[run.id] = [run.sn, was[1] + f]; run.sf = was[1] + f; keep300(o.runs);      // it's sold, but you still caught it: it counts on the board and in your catch book
  me.c++; o.cr[who] = (o.cr[who] || 0) + p; await env.SCAV.put('odell', JSON.stringify(o));
  return [{ ok: true, paid: p, token: await sign(key, run), odell: odPublic(o, game, who) }];
}
// an old copy of a haul, brought home after some of it was handed over: take that part out
function handedOver(run, cargo, odell) {
  const less = (it, n) => { if (n <= 0) return; const h = run.f.filter(x => x[0] === it).reduce((a, x) => a + x[1], 0) - n; run.f = run.f.filter(x => x[0] !== it); if (h > 0) run.f.push([it, h]); };
  const c = cargo.runs[run.id] || {}; for (const k of Object.keys(c)) less(k, c[k] - ((run.cg || {})[k] || 0)); const s = odell.runs[run.id]; if (s) less('Food', s[1] - (run.sf || 0));
}
// ---- swaps
async function swapsLoad(env, game) {
  const sw = (await env.SCAV.get('swaps', 'json')) || { posts: [], deals: [] };
  sw.deals = sw.deals.filter(x => x.day >= game.day);                       // older deals went through at last night's nightly
  const now = geared(game, sw.deals), has = (who, item) => (now.lockers[who] || []).some(g => g.name === item);
  sw.posts = sw.posts.filter(p => p.day > game.day - POST_DAYS && has(p.who, p.give));
  for (const p of sw.posts) p.offers = (p.offers || []).filter(o => has(o.who, o.give));
  return sw;
}
// ---- the camp mirror: a survivor picks how they look, from fixed lists only, once a day, with their own link
const LOOK_OK = {
  skin: ['#f1c9a5', '#d9a679', '#b97f55', '#8d5a3b', '#5e3b27', '#f6d7b8', '#a86e45', '#4a2e1e'],
  hair: ['#2a1d14', '#5a3a22', '#141210', '#a8743a', '#7d7d7d', '#7a3a22', '#d8c08a', '#e8e4da', '#2c4a7a', '#8a2a4a'],
  jacket: ['#5b6b3a', '#6e4a33', '#3f5466', '#7a3b33', '#55525a', '#8a7a4a', '#3d4a3c', '#6a5a7a', '#2a2a2e', '#8a5a2a', '#2e5a5a', '#a8a08a'],
  pants: ['#2f3540', '#3a3328', '#47402f', '#2b2b2b', '#3b3f2c', '#4a4a52'],
  hatc: ['#7a3b33', '#3f5466', '#2a2a2e', '#c9a24a', '#3d4a3c', '#d8d3c8', '#c0392e'],
  hat: ['beanie', 'cap', 'bandana']
};
// ---- something new every day (Day 47): the login reward, three challenges, a supply drop, the feed of big moments, and badges.
// It all lives in its own copy of the Room (named 'today'), which handles one request at a time: a crate can only be opened once.
// Anything the camp earns goes to the Cache, so it can't unbalance the stockpile; parts and gear go to the finder. The nightly
// hands it all out (GET /daily?settle=1&day=N).
const dailyRoom = env => env.ROOM.get(env.ROOM.idFromName('today'));
async function dayAsk(env, op, body) {
  const r = await (await dailyRoom(env).fetch('https://room/daily', { method: 'POST', headers: { 'X-Daily': op }, body: JSON.stringify({ now: Date.now(), ...body }) })).json();
  if (r.news && r.news.length) {                  // a big moment: everyone on the site right now hears about it
    try { await env.ROOM.get(env.ROOM.idFromName('town')).fetch('https://room/cast', { method: 'POST', headers: { 'X-Cast': '1' }, body: JSON.stringify({ t: 'feed', l: r.news }) }); } catch (err) {}
  }
  if (r.spooked) { try { await env.ROOM.get(env.ROOM.idFromName('town')).fetch('https://room/cast', { method: 'POST', headers: { 'X-Cast': '1' }, body: JSON.stringify({ t: 'cour', c: r.spooked }) }); } catch (err) {} delete r.spooked; }      // which way the Courier went, to everybody at once
  if (r.tokFor) { for (let i = 0; i < 3; i++) { try { await cardsAsk(env, 'tok', { day: body.day, who: r.tokFor }); r.tok = RULES.ch3; break; } catch (err) {} } delete r.tokFor; }      // all three challenges: 30 laundry tokens
  delete r.news; return r;
}
const dayTry = async (env, op, b) => { for (let i = 0; i < (op === 'event' && !b.rid ? 1 : 3); i++) { try { return await dayAsk(env, op, b); } catch (err) { await new Promise(z => setTimeout(z, 150 * (i + 1))); } } return null; };   // never let any of this stop a haul or a kill from counting
// ---- the card table: blackjack against the dealer, for poker chips. Everyone starts each game day with the same free stack, and that stack
// is only for playing: it's swept off the table at the nightly and can never be spent. What you win ON TOP of it can be cashed in for laundry
// tokens, up to RULES.cap a day, and finishing all three of the day's challenges pays RULES.ch3, so nobody has to play cards to earn them.
// Tokens buy looks from the lost-and-found and nothing else: no supplies, no gear, no trading, and no real money anywhere.
// The balance: the best anyone can expect is about 80 a day from the table (you can't cash in every day: you have to beat the dealer first)
// plus 30 for the challenges. A first hat is a day or two; the whole box is about four months of never missing a day.
// The deck is shuffled and kept here, so the dealer's face-down card never leaves the server until it's turned over.
// Up to four people sit at one table and play the same hand against the dealer.
// House rules: a fresh 52-card deck every hand, the dealer stands on 17, blackjack pays 3 to 2, double on your first two cards.
const RULES = { dealer: 'Jaylozy', relief: 'Officer Reyes', seats: 4, betSec: 10, turnSec: 15, chips: 200, bets: [5, 10, 25, 50, 100], stake: 50, bjPay: 1.5, soft17: false, cap: 100, ch3: 30 };      // the house rules: the page reads them from here, so this is the only place to change them
// the lost-and-found: [slot, price]. xh = on your head, xf = on your face, xg = on your hands, xo = the whole outfit. The page draws them (index.html, FITS).
const SHOP = { straw: ['xh', 120], hardhat: ['xh', 120], santa: ['xh', 180], cowboy: ['xh', 300], pirate: ['xh', 450], tophat: ['xh', 600], cone: ['xh', 750], viking: ['xh', 900], crown: ['xh', 2500],
  patch: ['xf', 120], clown: ['xf', 160], goggles: ['xf', 240], gasmask: ['xf', 650],
  gloves: ['xg', 150],
  hivis: ['xo', 200], flannel: ['xo', 220], raincoat: ['xo', 300], hawaii: ['xo', 380], stripes: ['xo', 420], fatigues: ['xo', 500], suit: ['xo', 700], hazmat: ['xo', 1000], goldsuit: ['xo', 2000] };
// earned, never sold: the jacket goes to whoever held the tower on Signal Night
const EARNED = { koak: 'xo' };
const x2Days = game => (game.gifts || []).filter(g => g.tokens === 2).map(g => g.day);
const cardsAsk = async (env, op, b) => (await env.ROOM.get(env.ROOM.idFromName('cards')).fetch('https://room/cards', { method: 'POST', headers: { 'X-Cards': op }, body: JSON.stringify(b) })).json();
// ---- the radio tower (KOAK 88.1): everyone in the lot fights the same fight. One player's game runs the dead and tells the others; this end only
// passes the messages along and keeps the book: when it started, which waves were held, and who was standing there for each. A wave can't be held
// faster than it can be walked, so nobody gets a win by asking for one. data.json tower_defense: { from_day, testers, hour, hours, supply_from }.
const TW_LOT = [1330, 830, 1600, 1110], TW_WAVES = 5, TW_MIN_MS = 14000, TW_STAY = 3, TW_TOK = 10;
const inLot = a => a && a.n && a.st === 'town' && a.x > TW_LOT[0] && a.x <= TW_LOT[2] && a.y > TW_LOT[1] && a.y < TW_LOT[3];
function airNight(T, horde, day, now, tz) {         // what tonight is: 'signal' the night before the horde, 'supply' four before it, '' a practice, 'test' before it opens
  if (!T) return null; if (day < (T.from_day || 0)) return 'test'; const h = horde && horde.day, k = h === day + 1 ? 'signal' : h === day + 4 && day >= (T.supply_from || 0) ? 'supply' : ''; if (!k) return '';
  const m = localTime(now, tz).min, a = (T.hour == null ? 20 : T.hour) * 60; return m >= a && m < a + (T.hours || 2) * 60 ? k : '';
}
function newDeck() {                               // 52 cards ('AS', 'TD', '7H'...), shuffled with real randomness
  const d = []; for (const s of 'SHDC') for (const r of 'A23456789TJQK') d.push(r + s);
  for (let i = d.length - 1; i > 0; i--) { const lim = Math.floor(4294967296 / (i + 1)) * (i + 1); let v; do { v = crypto.getRandomValues(new Uint32Array(1))[0]; } while (v >= lim); const j = v % (i + 1); [d[i], d[j]] = [d[j], d[i]]; }
  return d;
}
function handVal(h) { let t = 0, a = 0; for (const c of h) { const r = c[0]; if (r === 'A') { a++; t += 11; } else t += 'TJQK'.includes(r) ? 10 : +r; } while (t > 21 && a) { t -= 10; a--; } return [t, a > 0]; }   // [total, soft?]
async function cardsOp(S, op, q) {
  const { day, who } = q, T = (await S.get('t:' + day)) || {}, rec = (await S.get('rec')) || null;
  const W = (await S.get('w:' + who)) || { tok: 0, own: [], day: 0 };      // their tokens and what they've bought, for good
  const spare = x => Math.max(0, x.chips - RULES.chips - (x.staked ? RULES.stake : 0)), room = x => Math.max(0, RULES.cap - (x.banked || 0));      // winnings only: never the free chips, never the stake
  const x2 = q.x2 || (await S.get('x2')) || [], X = d => x2.includes(d) ? 2 : 1; if (q.x2 && q.x2.length) await S.put('x2', q.x2);      // a day when winnings cash in for double (data.json gifts with tokens: 2, like Christmas)
  let late = 0;
  if (W.day !== day) {                             // yesterday's winnings, if they walked off without cashing them in
    const o = ((await S.get('t:' + W.day)) || {})[who]; if (o) { late = Math.min(spare(o), room(o)) * X(W.day); W.tok += late; }
    W.day = day; await S.put('w:' + who, W);
  }
  const wallet = extra => ({ tok: W.tok, own: W.own, prices: SHOP, rules: RULES, ...(late ? { late } : {}), ...extra });
  if (op === 'tok') { if (W.ch !== day) { W.ch = day; W.tok += RULES.ch3; await S.put('w:' + who, W); } return wallet(); }      // all three challenges: once a day
  if (op === 'pay') {                              // a job done over in Millbrook: tokens, once for each job, and only so many a day
    W.refs = W.refs || []; if (W.refs.includes(q.ref)) return wallet({ paid: 0 }); if (W.jd !== day) { W.jd = day; W.jn = 0; } const n = Math.max(0, Math.floor(q.n)), got = /notes$/.test(q.ref) ? n : Math.min(n, JOB_CAP - W.jn);
    W.refs.push(q.ref); if (W.refs.length > 60) W.refs = [...W.refs.filter(x => /notes$/.test(x)), ...W.refs.filter(x => !/notes$/.test(x)).slice(-40)]; if (!/notes$/.test(q.ref)) W.jn += got; W.tok += got; await S.put('w:' + who, W); return wallet({ paid: got });
  }
  if (op === 'gift') { if (W.gf !== day) { W.gf = day; W.tok += Math.max(0, Math.floor(q.n) || 0); await S.put('w:' + who, W); } return wallet(); }      // tokens out of a present: once a day at most
  if (op === 'air') {                              // the radio tower: the first win of the day pays a few tokens, and a full Signal Night earns the jacket
    let paid = 0, got = null; if (W.air !== day && q.n > 0) { W.air = day; paid = Math.min(50, Math.floor(q.n)); W.tok += paid; } if (q.item && Object.hasOwn(EARNED, q.item) && !W.own.includes(q.item)) { W.own.push(q.item); got = q.item; }
    if (paid || got) await S.put('w:' + who, W); return { paid, got };
  }
  if (op === 'purse') return wallet();
  if (op === 'buy') {
    const it = Object.hasOwn(SHOP, q.id) && SHOP[q.id]; if (!it) return wallet({ error: "That isn't in the box." });
    if (W.own.includes(q.id)) return wallet({ error: 'You already have that one.' });
    if (W.tok < it[1]) return wallet({ error: `That's ${it[1]} tokens. You have ${W.tok}.` });
    W.tok -= it[1]; W.own.push(q.id); await S.put('w:' + who, W); return wallet({ ok: true });
  }
  // ---- one table, up to four seats, one deck and one dealer hand between them. A round goes: bet (the first chip down starts a short clock),
  // play (each seat in turn, on a clock), done. Nobody runs a timer: whoever asks next moves the table on past anything that has run out.
  const now = Date.now(), B = (await S.get('tbl')) || { v: 0, day, round: 0, ph: 'done', seats: [], dealer: [], turn: -1, at: 0 }, was = B.v;
  while (B.seats.length < RULES.seats) B.seats.push(null);
  const rec1 = w => T[w] || (T[w] = { chips: RULES.chips, best: RULES.chips, hands: 0, won: 0, bj: 0, n: 0 }), p = rec1(who), inHand = s => !!(s && s.bet), live = () => B.seats.filter(inHand);
  let news = null; const bump = () => { B.v++; };
  if (B.day !== day) {                              // the nightly ran: chips from yesterday go back where they were, and the table's cleared
    if (B.ph !== 'done') { const O = (await S.get('t:' + B.day)) || {}; for (const s of live()) if (O[s.who]) O[s.who].chips += s.bet; await S.put('t:' + B.day, O); }
    B.day = day; B.ph = 'done'; B.dealer = []; B.turn = -1; B.round++; for (const s of B.seats) if (s) { s.bet = 0; s.hand = []; s.res = ''; } bump();
  }
  const clear = () => { B.round++; B.ph = 'bet'; B.at = 0; B.dealer = []; B.turn = -1; delete B.deck; for (const s of B.seats) if (s) { s.bet = 0; s.hand = []; s.res = ''; s.pay = 0; s.dbl = 0; s.over = 0; s.staked = 0; } };
  const finish = () => {
    const dbj = handVal(B.dealer)[0] === 21 && B.dealer.length === 2, bj = s => handVal(s.hand)[0] === 21 && s.hand.length === 2;
    if (!dbj && live().some(s => handVal(s.hand)[0] <= 21 && !bj(s))) for (;;) { const [t, soft] = handVal(B.dealer); if (t > 17 || t === 17 && !(soft && RULES.soft17)) break; B.dealer.push(B.deck.pop()); }
    const [d] = handVal(B.dealer);
    for (const s of live()) {
      const [m] = handVal(s.hand), mbj = bj(s), q2 = rec1(s.who);
      s.res = m > 21 ? 'bust' : mbj && dbj ? 'push' : mbj ? 'blackjack' : dbj ? 'dealerbj' : d > 21 ? 'dealerbust' : m > d ? 'win' : m < d ? 'lose' : 'push';
      s.pay = s.res === 'blackjack' ? s.bet + Math.ceil(s.bet * RULES.bjPay) : ['win', 'dealerbust'].includes(s.res) ? s.bet * 2 : s.res === 'push' ? s.bet : 0;      // what comes back, the bet included
      q2.chips += s.pay; q2.hands++; if (s.pay > s.bet) q2.won++; if (s.res === 'blackjack') q2.bj++; q2.best = Math.max(q2.best, q2.chips + (q2.banked || 0));
      if (q2.chips < RULES.bets[0] && !q2.staked && RULES.stake) { q2.staked = 1; q2.chips += RULES.stake; s.staked = 1; }      // cleaned out: the camp stakes you once a day
      if (q2.best > RULES.chips && (!news && !rec || q2.best > (news || rec).chips)) news = { who: s.who, chips: q2.best, day };
    }
    B.ph = 'done'; B.turn = -1; B.at = 0; delete B.deck; bump();
  };
  const next = first => { for (let i = B.turn + 1; i < B.seats.length; i++) if (inHand(B.seats[i]) && !B.seats[i].over) { B.turn = i; B.at = now + RULES.turnSec * 1000 + (first ? 700 * live().length + 900 : 0); bump(); return; } finish(); };      // the first to go gets the time it takes to deal
  const deal = () => {
    B.deck = newDeck(); for (const s of live()) { s.hand = [B.deck.pop(), B.deck.pop()]; s.over = handVal(s.hand)[0] === 21 ? 1 : 0; } B.dealer = [B.deck.pop(), B.deck.pop()];
    for (let i = 0; i < B.seats.length; i++) { const s = B.seats[i]; if (s) { s.miss = s.bet ? 0 : (s.miss || 0) + 1; if (s.miss > 2) B.seats[i] = null; } }      // sat out three hands: somebody else can have the seat
    B.ph = 'play'; B.turn = -1; bump(); if (handVal(B.dealer)[0] === 21) finish(); else next(true);
  };
  const canBet = s => rec1(s.who).chips >= RULES.bets[0], gone = s => s.gone || now - s.seen > 25000;
  const roll = () => { for (let k = 0; k < 12; k++) {
    if (B.ph !== 'play') for (let i = 0; i < B.seats.length; i++) if (B.seats[i] && gone(B.seats[i]) && !(B.ph === 'bet' && B.seats[i].bet)) { B.seats[i] = null; bump(); }
    if (B.ph === 'bet') { const b = live(); if (!b.length || now < B.at && B.seats.some(s => s && !s.bet && canBet(s))) return; deal(); continue; }
    if (B.ph === 'play') { const s = B.seats[B.turn]; if (s && !s.over && now < B.at && !gone(s)) return; if (s) s.over = 1; next(); continue; }
    return;
  } };
  let si = B.seats.findIndex(s => s && s.who === who); const me = () => B.seats[si] || null; if (me()) { B.seats[si].seen = now; if (op !== 'leave') B.seats[si].gone = 0; }
  roll(); si = B.seats.findIndex(s => s && s.who === who);
  { const deal2 = q.off || who === RULES.dealer || B.seats.some(s => s && s.who === RULES.dealer) ? RULES.relief : RULES.dealer; if (B.ph !== 'play' && B.deal !== deal2) { B.deal = deal2; bump(); } }      // Jaylozy deals, unless he's here himself: then Officer Reyes takes over, never in the middle of a hand
  const board = () => Object.entries(T).filter(([w, x]) => x.hands).map(([w, x]) => { const s = B.seats.find(q3 => q3 && q3.who === w); return [w, x.chips + (x.banked || 0) + (s && s.bet && B.ph !== 'done' ? s.bet : 0), x.hands]; }).sort((a, b) => b[1] - a[1]).slice(0, 10);
  const pub = () => ({ v: B.v, day: B.day, round: B.round, ph: B.ph, turn: B.turn, deal: B.deal || RULES.dealer, left: B.at ? Math.max(0, B.at - now) : 0, dealer: B.ph === 'play' ? [B.dealer[0], '?'] : B.dealer, seats: B.seats.map(s => s && { who: s.who, bet: s.bet || 0, hand: s.hand || [], ...(s.dbl ? { dbl: 1 } : {}), ...(s.over && B.ph === 'play' ? { over: 1 } : {}), ...(B.ph === 'done' && s.bet ? { res: s.res, pay: s.pay } : {}) }) });
  const busy = () => !!(me() && me().bet && B.ph !== 'done');
  const out = async (err, extra) => {                // save it all together, and say how things stand
    const w = { ['t:' + day]: T, tbl: B }; if (news) w.rec = news; await S.put(w); const s = me();
    return { day, chips: p.chips, best: p.best, hands: p.hands, won: p.won, bj: p.bj, n: p.n, bets: RULES.bets, rules: RULES, stake: !!p.staked, board: board(), rec: news || rec, tok: W.tok, cash: busy() ? 0 : Math.min(spare(p), room(p)), left: room(p), x: X(day), seat: si,
      table: pub(), can2: !!(s && B.ph === 'play' && B.turn === si && s.hand.length === 2 && p.chips >= s.bet), ...(s && s.staked && B.ph === 'done' ? { staked: 1 } : {}), ...(late ? { late } : {}), ...(err ? { error: err } : {}), ...(B.v !== was ? { cast: pub() } : {}), ...extra };
  };
  const take = () => { if (si >= 0) return true; const i = B.seats.indexOf(null); if (i < 0) return false; B.seats[i] = { who, seen: now, bet: 0, hand: [] }; si = i; bump(); return true; };
  if (op === 'look') return out();                 // just watching the cards go by
  if (op === 'sit') { take(); return out(); }
  if (op === 'leave') { const s = me(); if (s) { if (busy()) { s.gone = 1; roll(); } else { B.seats[si] = null; bump(); roll(); } si = B.seats.findIndex(x => x && x.who === who); } return out(); }
  if (q.n !== p.n) return out();                   // an answer that got lost on the way, or a second tap: here's how the table really stands
  if (op === 'cash') {
    if (busy()) return out('Finish this hand first.');
    const amt = Math.min(spare(p), room(p)); if (!amt) return out(room(p) ? `Win something first. The first ${RULES.chips} is only for playing.` : `That's all ${RULES.cap} for today.`);
    p.chips -= amt; p.banked = (p.banked || 0) + amt; W.tok += amt * X(day); p.n++; await S.put('w:' + who, W); return out('', { got: amt * X(day) });
  }
  if (op === 'bet') {
    if (!RULES.bets.includes(q.bet)) return out('Pick one of the chips on the table.');
    if (!take()) return out(`All ${RULES.seats} seats are taken.`);
    if (B.ph === 'play') return out("You're in on the next hand.");
    if (B.ph === 'bet' && me().bet) return out("Your bet's already down.");
    if (q.bet > p.chips) return out("You don't have that many chips.");
    if (B.ph === 'done') clear();
    p.chips -= q.bet; me().bet = q.bet; p.n++; if (!B.at) B.at = now + RULES.betSec * 1000; bump(); roll(); si = B.seats.findIndex(x => x && x.who === who); return out();
  }
  const s = me(); if (!s || B.ph !== 'play' || B.turn !== si) return out(busy() ? "It isn't your turn yet." : 'Put a bet down first.');
  if (op === 'double') { if (s.hand.length !== 2 || p.chips < s.bet) return out("You can't double on that."); p.chips -= s.bet; s.bet *= 2; s.dbl = 1; s.hand.push(B.deck.pop()); s.over = 1; }
  else if (op === 'hit') { s.hand.push(B.deck.pop()); if (handVal(s.hand)[0] >= 21) s.over = 1; else B.at = now + RULES.turnSec * 1000; }
  else s.over = 1;
  p.n++; bump(); if (s.over) next(); return out();
}
async function ownLink(body, env, key, game) {
  const who = String(body.survivor || ''); if (!game.names.has(who)) return null;
  const lv = await env.SCAV.get('lv:' + who), l = await verify(key, body.key);
  return lv != null && l && l.k === 'l' && l.n === who && l.v === +lv ? who : null;
}
function localTime(now, tz) {                     // the camp's own clock: { date: '2026-12-22', min: minutes since midnight }
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: tz || 'America/Chicago', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(now).map(x => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, min: +p.hour * 60 + +p.minute };
}
const nightNow = tz => { const m = localTime(Date.now(), tz).min; return m >= 1165 || m < 344; };   // whenever the clock on the map says Night (the page's darkness() over .5): 7:25 PM to 5:43 AM
// seven days of rewards, then around again (the streak itself keeps counting). Miss a game day and it starts over.
const RARE_PARTS = ['Springs', 'Oil filter', 'Small fuel canister'];
const LOGIN = [{ item: 'Food', amt: 1 }, { item: 'Water', amt: 2 }, { item: 'Scrap', amt: 2 }, { item: 'Ammo', amt: 4 }, { part: 'any' }, { item: 'Medicine', amt: 1 }, { part: 'rare' }];
// the day's three: one fight, one search, one on the water. The same for everyone, picked by the day number.
const CH_PAY = { fight: { item: 'Ammo', amt: 3 }, search: { item: 'Food', amt: 2 }, wild: { item: 'Water', amt: 2 } };
const CH_PLACES = { pharmacy: 'the pharmacy', diner: 'Rosie\u2019s Diner', gas: 'the gas station', market: 'Fresh Market', hardware: 'the hardware store', gunshop: 'Gun & Pawn', firestation: 'Fire Station 3', storage: 'the U-Store-It units', maple: 'Maple Court', harbor: 'the Harbor Master', cold: 'Cold Storage', port: 'the Pier 9 warehouse', mall: 'Oakhaven Mall', freight: 'the freight yard' };
const CH_FIGHT = [['melee', 10, 'Put down 10 with a hand weapon'], ['kills', 25, 'Put down 25 of the dead'], ['best', 5, 'Hit a 5x kill streak'], ['nkills', 10, 'Put down 10 after dark'], ['kills', 15, 'Put down 15 of the dead'], ['best', 8, 'Hit an 8x kill streak']];
const CH_SEARCH = [['searches', 5, 'Search 5 buildings'], ['runs', 2, 'Make it home from 2 runs'], ['food', 4, 'Carry home 4 food']];
const CH_WILD = [['fish', 3, 'Land 3 fish'], ['nfish', 1, 'Catch a fish at night'], ['pond', 2, 'Land 2 fish at the pond'], ['bay', 2, 'Land 2 fish off the piers'], ['fish', 2, 'Land 2 fish']];
function challengesFor(day) {
  // hashN hardly moves when only the last letter does, so days next to each other used to get the same three. Stirred properly from Day 51, and never yesterday's again
  const mix = s => { let h = Math.floor(hashN(s) * 4294967296); h = Math.imul(h ^ h >>> 16, 0x45d9f3b); h = Math.imul(h ^ h >>> 13, 0x45d9f3b); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  const roll1 = (n, s, d) => Math.floor((d < 51 ? hashN(s + ':' + d) : mix(s + ':' + d)) * n);
  const idx = (n, s, d) => { if (d < 51) return roll1(n, s, d); let last = roll1(n, s, 50); for (let q = 51; q <= d; q++) { const i = roll1(n, s, q); last = i === last ? (i + 1) % n : i; } return last; };
  const pick = (l, s) => l[idx(l.length, s, day)], out = [];
  const [fk, fn, ft] = pick(CH_FIGHT, 'fight'); out.push({ id: 'fight', k: fk, n: fn, t: ft });
  if ((day < 51 ? hashN('where:' + day) : mix('where:' + day)) < .6) { const p = pick(Object.keys(CH_PLACES), 'place'); out.push({ id: 'search', k: 'at:' + p, n: 1, t: `Search ${CH_PLACES[p]}` }); }
  else { const [k, n, t] = pick(CH_SEARCH, 'search'); out.push({ id: 'search', k, n, t }); }
  const [wk, wn, wt] = pick(fk === 'nkills' ? CH_WILD.filter(c => c[0] !== 'nfish') : CH_WILD, 'wild'); out.push({ id: 'wild', k: wk, n: wn, t: wt });
  return out.map(c => ({ ...c, pay: CH_PAY[c.id] }));
}
// one crate a day comes down at a random minute between 10 AM and 9 PM. Nobody can look the time up: it's only told once it's landed.
const DROP_FROM = 600, DROP_TO = 1260;
const DROP_SPOTS = [['pharmacy', 409, 332, 'the pharmacy'], ['diner', 571, 397, 'Rosie\u2019s Diner'], ['market', 571, 617, 'Fresh Market'], ['hardware', 281, 617, 'the hardware store'], ['port', 843, 395, 'the Pier 9 warehouse'],
  ['hangar', 312, 175, 'Hangar 2'], ['terminal', 507, 185, 'the airport terminal'], ['firestation', 299, 865, 'Fire Station 3'], ['storage', 739, 847, 'the U-Store-It units'], ['maple', 609, 981, 'Maple Court'], ['mall', 641, 1143, 'Oakhaven Mall'],
  ['freight', 847, 1113, 'the freight yard'], ['cold', 864, 646, 'Cold Storage'], ['airfreight', 801, 153, 'the Air Freight terminal'], ['fair', 1347, 705, 'the fairground'], ['arcade', 1358, 867, 'the Starlight Arcade']];
const DROP_REACH = 30, DROP_CAMP = [['Food', 4], ['Ammo', 6], ['Medicine', 1]], DROP_GEAR_P = .35;
const GOLD_GEAR = ['Hunting rifle', 'Revolver', 'Kevlar vest', 'Military rucksack'];
const FISH_TOP = Object.fromEntries(Object.values(FISH_SPECIES).flatMap(l => l.filter(Boolean).flat()).map(([n, , hi]) => [n, hi]));
const POND = new Set([...FISH_SPECIES.fish_pond, ...FISH_SPECIES.fish_mlake, ...FISH_SPECIES.fish_mriver].filter(Boolean).flat().map(x => x[0]));
const BADGE_NAME = { regular: 'Regular', lifer: 'Lifer', slayer: 'Slayer', reaper: 'Reaper', rampage: 'Legend', angler: 'Angler', trophy: 'Trophy Catch', shiny: 'Shiny', hunter: 'Hunter', stag: 'White Stag', scout: 'Scavenger', crate: 'First There', dutiful: 'Dutiful' };
const an = n => /^(8|11(\.|$)|18(\.|$))/.test(String(n)) ? 'an' : 'a';
async function dailyOp(S, op, q) {
  const now = q.now, day = q.day, who = q.who, news = [];
  const get = async (k, d) => (await S.get(k)) || d;
  const lt = localTime(now, q.tz);
  // today's crate: planned the first time anyone asks on a new date
  let drop = await get('drop', null);
  if (!drop || drop.date !== lt.date) {
    const a = Math.max(DROP_FROM, lt.min + 10), sp = DROP_SPOTS[Math.floor(Math.random() * DROP_SPOTS.length)];
    drop = { date: lt.date, at: a < DROP_TO ? now + Math.floor((a - lt.min + Math.random() * (DROP_TO - a)) * 60000) : null, p: sp[0], x: sp[1], y: sp[2], near: sp[3], by: null };
    await S.put('drop', drop);
  }
  const landed = drop.at != null && now >= drop.at;
  // the Courier's day, planned the same way: a few times between 8 AM and 11 PM, at least 90 minutes apart
  let cour = await get('cour', null);
  if (!cour || cour.date !== lt.date) {
    const l = [], gap = (COUR_TO - COUR_FROM) / COUR_N; for (let i = 0; i < COUR_N; i++) { const m = COUR_FROM + gap * i + Math.random() * (gap - 90); if (m > lt.min + 2) l.push({ id: lt.date + '-' + i, at: now + Math.floor((m - lt.min) * 60000), k: Math.floor(Math.random() * COUR_LOOPS.length), by: null }); }
    cour = { date: lt.date, l }; await S.put('cour', cour);
  }
  const cr = cour.l.find(c => now >= c.at && now < c.at + COUR_MS) || null, pubCour = cr ? { id: cr.id, at: cr.at, k: cr.k, m: cr.m || null, by: cr.by, now, ms: COUR_MS, p: [COUR_BOLT, COUR_WIND, COUR_V] } : null;
  const feed = await get('feed', []), firsts = await get('firsts', {}), badges = await get('badges', {});
  const say = (s, big) => { const f = { id: now.toString(36) + Math.floor(Math.random() * 1296).toString(36), at: now, day, who, s, ...(big ? { b: big } : {}) }; feed.unshift(f); news.push(f); };
  const first = id => { if (firsts[id]) return false; firsts[id] = { who, day }; return true; };
  const newBadges = [], award = id => { const m = badges[who] = badges[who] || {}; if (m[id]) return; m[id] = day; newBadges.push(id); say(`earned the ${BADGE_NAME[id]} badge`); };
  const pay = async list => { const r = await get('r:' + day, []); r.push(...list); await S.put('r:' + day, r); };
  const save = async () => { feed.splice(40); await S.put({ feed, firsts, badges }); };
  if (landed && !drop.told) { drop.told = true; await S.put('drop', drop); const f = { id: 'd' + drop.date, at: drop.at, day, who: '', s: `A supply crate came down near ${drop.near}` }; feed.unshift(f); news.push(f); await save(); }
  if (cr && !cr.told) { cr.told = true; await S.put('cour', cour); const f = { id: 'c' + cr.id, at: cr.at, day, who: '', s: 'The Courier is on the streets. Catch it before it gets away' }; feed.unshift(f); news.push(f); await save(); }
  const pubDrop = !landed ? { state: 'wait' } : drop.by ? { state: 'open', by: drop.by, at: drop.at, near: drop.near } : { state: 'down', p: drop.p, x: drop.x, y: drop.y, at: drop.at, near: drop.near, id: drop.date };
  const mine = async () => {
    if (!who) return null;
    const u = await get('u:' + who, {}), c = (await get('c:' + day, {}))[who] || { p: {}, done: [] };
    const on = u.last === day || u.last === day - 1, streak = on ? u.streak : 0;
    return { box: u.bx || 0, aid: u.ba || 0, env: u.en === day, streak, claimed: u.last === day, best: u.best || 0, gift: u.gf && u.gf.day === day ? u.gf : null, next: u.last === day ? streak : streak + 1, prog: c.p, done: c.done, last: c.last || null, full: c.done.length >= 3 ? c.part || true : null };
  };
  if (op === 'public') return { rw: (await get('r:' + day, [])).filter(x => x.part || x.gear).map(({ who, part, gear }) => ({ who, part, gear })), day, drop: pubDrop, cour: pubCour, feed: feed.slice(0, 20), badges, ch: challengesFor(day), login: LOGIN, news, me: await mine() };
  if (op === 'settle') { const c = await get('c:' + day, {}); return { day, aid: (await get('aid:' + day, { n: 0 })).n, rewards: await get('r:' + day, []), badges, firsts, full: Object.keys(c).filter(w => c[w].done.length >= 3), feed: feed.filter(f => f.day === day) }; }
  if (op === 'gift') {                            // what's inside is picked the moment it's opened, and stays picked
    const u = await get('u:' + who, {}), again = !!(u.gf && u.gf.day === day);
    if (!again) { const own = (q.g.only || {})[who] || {}, it = own.gear ? { gear: own.gear } : { part: own.part || (q.g.part === 'rare' ? RARE_PARTS[Math.floor(Math.random() * RARE_PARTS.length)] : q.g.part) }; u.gf = { day, ...it, tok: q.g.give || 0, ...(own.note ? { note: own.note } : {}) }; await S.put('u:' + who, u); await pay([{ who, ...it, why: 'gift' }]); }      // "only" sets one aside for somebody in particular: a part, or a piece of gear
    return { ok: true, got: u.gf, again, news, me: await mine() };
  }
  if (op === 'checkin') {
    const u = await get('u:' + who, {});
    if (u.last === day) return { error: 'You already picked up today\u2019s.', me: await mine() };
    u.streak = u.last === day - 1 ? (u.streak || 0) + 1 : 1; u.last = day; u.best = Math.max(u.best || 0, u.streak);
    const L = LOGIN[(u.streak - 1) % 7], got = L.part ? { part: L.part === 'rare' ? RARE_PARTS[Math.floor(Math.random() * RARE_PARTS.length)] : partPick('') } : { item: L.item, amt: L.amt };
    await S.put('u:' + who, u); await pay([{ who, ...got, why: 'login', n: u.streak }]);
    if (u.streak >= 7) award('regular');
    if (u.streak >= 30) award('lifer');
    if (u.streak % 7 === 0) say(`has shown up ${u.streak} days in a row`, u.streak === 30 && first('month') ? 'FIRST 30-DAY STREAK IN OAKHAVEN' : '');
    await save(); return { ok: true, got, streak: u.streak, newBadges, news, me: await mine() };
  }
  if (op === 'event') {                           // a run came home, or a batch of kills came in
    const e = q.ev || {}, C = await get('c:' + day, {}), c = C[who] = C[who] || { p: {}, done: [] }, u = await get('u:' + who, {}), k = u.k = u.k || {}, done = [];
    const fish = e.fish || [], game = e.game || [], at = e.at || [];
    const live = q.pr;                            // a search or a fish, as it happens; when the run gets home they only go toward badges and the feed
    const add = { kills: e.kills || 0, melee: e.melee || 0, nkills: e.nkills || 0, searches: live ? at.length : 0, runs: e.runs || 0, food: e.food || 0, fish: live ? fish.length : 0, nfish: live ? e.nfish || 0 : 0, pond: live ? fish.filter(f => POND.has(f[0])).length : 0, bay: live ? fish.filter(f => !POND.has(f[0])).length : 0 };
    if (q.rid) { c.rids = c.rids || []; if (c.rids.includes(q.rid)) return { ok: true, done: [], part: null, newBadges: [], me: await mine() }; c.rids.push(q.rid); c.rids.splice(0, Math.max(0, c.rids.length - 120)); }   // a trip only counts once
    if (live && (at.length || fish.length)) c.last = { at: now, s: at.length ? `searched ${CH_PLACES[at[0]] || 'a building'}` : `landed a ${fish[0][0]}` };   // shown on the Today sheet: the last thing the camp heard from you
    let part = null, tokFor; const paid = [];
    for (const ch of challengesFor(day)) {
      const v = ch.k === 'best' ? Math.max(c.p[ch.id] || 0, e.best || 0) : (c.p[ch.id] || 0) + (ch.k.startsWith('at:') ? (live && at.includes(ch.k.slice(3)) ? 1 : 0) : add[ch.k] || 0);
      c.p[ch.id] = Math.min(ch.n, v);
      if (v >= ch.n && !c.done.includes(ch.id)) { c.done.push(ch.id); done.push(ch.id); paid.push({ who, ...ch.pay, why: 'challenge' }); }
    }
    if (done.length && c.done.length >= 3) { tokFor = who; part = c.part = partPick(''); paid.push({ who, part, why: 'all three' }); k.full = (k.full || 0) + 1; say('finished all three of today\u2019s challenges'); if (k.full >= 10) award('dutiful'); }
    if (q.pr) { if (paid.length) await pay(paid); await S.put({ ['c:' + day]: C, ['u:' + who]: u }); await save(); return { ok: true, done, part, tokFor, newBadges, news, me: await mine() }; }   // exploring: challenges only, no badges or feed
    k.fish = (k.fish || 0) + fish.length; k.hunt = (k.hunt || 0) + game.length; k.search = (k.search || 0) + at.length;
    if (k.fish >= 25) award('angler'); if (k.hunt >= 10) award('hunter'); if (k.search >= 50) award('scout');
    if ((e.all || 0) >= 100) award('slayer'); if ((e.all || 0) >= 1000) award('reaper');
    for (const [sp, lb, sh] of fish) {
      if (sh) { say(`landed a shiny ${sp}, ${lb} lb`, first('shiny') ? 'FIRST SHINY FISH IN OAKHAVEN' : `SHINY ${sp.toUpperCase()}`); award('shiny'); }
      else if (lb >= .85 * (FISH_TOP[sp] || 1e9)) { say(`landed a trophy ${sp}, ${lb} lb`); award('trophy'); }
      else if (lb >= 10) say(`just landed ${an(lb)} ${lb} lb ${sp}`);
    }
    for (const [sp, lb, sh] of game) {
      if (sh && sp === 'white moose') say(`brought down the white moose of Millbrook, ${lb} lb`, first('wmoose') ? 'FIRST WHITE MOOSE' : 'THE WHITE MOOSE');
      else if (sh) { say(`brought down the white stag, ${lb} lb`, first('stag') ? 'FIRST WHITE STAG IN OAKHAVEN' : 'THE WHITE STAG'); award('stag'); }
      else if (['deer', 'boar', 'moose', 'black bear'].includes(sp)) say(`brought home ${an(lb)} ${lb} lb ${sp}`);
    }
    for (const g of e.gear || []) say(`found a ${g.toLowerCase()}`, GOLD_GEAR.includes(g) ? g.toUpperCase() : '');
    const B = e.best || 0, top = k.top && k.top[0] === day ? k.top[1] : 0;    // today's streak is only news when it passes a new level
    const lv = B >= 20 ? 20 : B >= 12 ? 12 : B >= 8 ? 8 : 0;
    if (lv > top) { k.top = [day, lv]; say(`hit a ${B}x kill streak`, lv >= 12 && first('streak' + lv) ? `FIRST ${lv}X STREAK IN OAKHAVEN` : lv >= 20 ? 'ONE-PERSON ARMY' : ''); }
    if (B >= 12) award('rampage');
    if (paid.length) await pay(paid);
    const got = {}; if (e.box) { u.bx = Math.min(BOX_MAX, (u.bx || 0) + 1); got.box = u.bx; }
    await S.put({ ['c:' + day]: C, ['u:' + who]: u }); await save();
    return { ok: true, done, part, tokFor, got, newBadges, news, me: await mine() };
  }
  if (op === 'spook') {                           // somebody got close to the Courier, or hit it: it bolts, the same way on everybody's screen
    if (!cr || cr.by) return { cour: pubCour }; const ms = now - cr.at, c = courAt(cr, ms);
    if (!q.at || Math.hypot(q.at[0] - c[0], q.at[1] - c[1]) > COUR_NEAR || (q.hit ? cr.m && ms - cr.m[0] < 500 : c[4] >= 2)) return { cour: pubCour };      // already running, or too worn out to
    cr.m = courSpook(cr, ms, q.at[0], q.at[1], q.spd); await S.put('cour', cour); return { ok: true, spooked: { ...pubCour, m: cr.m }, cour: { ...pubCour, m: cr.m } };
  }
  if (op === 'aid') {                             // bandages: out of the cabinet, found on a run, or put on
    const u = await get('u:' + who, {}), A = await get('aid:' + day, { n: 0 }), used = u.bt && u.bt[0] === day ? u.bt[1] : 0, has = u.ba || 0;
    if (q.act === 'use') { if (!has) return { error: 'You haven\u2019t got one.', me: await mine() }; u.ba = has - 1; await S.put('u:' + who, u); return { ok: true, me: await mine() }; }
    if (q.act === 'find') { if (has >= AID_MAX) return { got: 0 }; u.ba = has + 1; await S.put('u:' + who, u); return { got: 1, aid: u.ba }; }
    if (q.act !== 'take') return { error: 'bad request' };
    if (has >= AID_MAX) return { error: 'You\u2019re already carrying two.', me: await mine() };
    if (used >= AID_MAX) return { error: 'That\u2019s your two for today. The medics count.', me: await mine() };
    const spare = Math.max(0, (q.med || 0) - AID_KEEP - A.n), got = Math.min(AID_MAX - has, AID_MAX - used, spare);
    if (got <= 0) return { error: 'The medics are keeping what\u2019s left for the injured. Bring home some medicine.', me: await mine() };
    u.ba = has + got; u.bt = [day, used + got]; A.n += got; await S.put({ ['u:' + who]: u, ['aid:' + day]: A }); return { ok: true, got, me: await mine() };
  }
  if (op === 'envelope') {                        // the morning letter, read once a game day (what's in it is in data.json): remembered here, so it's read on every phone and computer they use
    const u = await get('u:' + who, {}); u.en = day; await S.put('u:' + who, u); return { ok: true, me: await mine() };
  }
  if (op === 'courier') {                         // three hits landed: whose is it?
    if (!cr) return { error: 'It got away.' }; if (cr.by) return { error: `${cr.by} caught it first.`, cour: pubCour };
    const c = courAt(cr, now - cr.at - 400); if (!q.at || Math.hypot(q.at[0] - c[0], q.at[1] - c[1]) > COUR_REACH) return { error: q.at ? 'It slipped past you.' : 'You need to be connected to catch it. Give it a second and try again.' };
    cr.by = who; await S.put('cour', cour); const part = partPick(''), gear = Math.random() < COUR_GEAR_P ? { ...roll(GEAR.map(([g, w]) => [g, 0, 0, w]))[0], at: 'courier' } : null, item = roll([['Food', 0, 0, 3], ['Water', 0, 0, 3], ['Ammo', 0, 0, 3], ['Medicine', 0, 0, 1]])[0], amt = item === 'Medicine' ? 1 : item === 'Ammo' ? 6 : 4;
    await pay([{ who, item, amt, why: 'the Courier' }, { who, part, why: 'the Courier' }, ...(gear ? [{ who, gear, why: 'the Courier' }] : [])]);
    say(`caught the Courier${gear ? ` and got a ${gear.name.toLowerCase()}` : ''}`, first('courier') ? 'FIRST TO CATCH THE COURIER' : gear && GOLD_GEAR.includes(gear.name) ? gear.name.toUpperCase() : ''); await save();
    return { ok: true, paid: 1, item, amt, part, gear, newBadges, news, cour: { ...pubCour, by: who }, me: await mine() };
  }
  if (op === 'box') {                             // on the table in the yard, with whoever's standing round watching
    const u = await get('u:' + who, {}); if (!(u.bx > 0)) return { error: 'You haven\u2019t got a box to open.' };
    if (!q.at || Math.hypot(q.at[0] - BOX_AT[0], q.at[1] - BOX_AT[1]) > 60) return { error: q.at ? 'Bring it to the table in the yard.' : 'You need to be connected to open it. Give it a second and try again.' };
    u.bx--; const parts = [partPick(''), ...(Math.random() < .5 ? [RARE_PARTS[Math.floor(Math.random() * RARE_PARTS.length)]] : [])], gear = Math.random() < BOX_GEAR_P ? { ...roll(GEAR.map(([g, w]) => [g, 0, 0, w]))[0], at: 'lockbox' } : null;
    await S.put('u:' + who, u); await pay([...parts.map(part => ({ who, part, why: 'a locked box' })), ...(gear ? [{ who, gear, why: 'a locked box' }] : [])]);
    const top = gear ? `a ${gear.name.toLowerCase()}` : `${parts.map(p => p.toLowerCase()).join(' and ')}`; const f0 = news.length; say(`opened a locked box: ${top}`, gear && GOLD_GEAR.includes(gear.name) ? gear.name.toUpperCase() : first('box') ? 'FIRST LOCKED BOX OPENED' : ''); if (news[f0]) news[f0].x = 'box'; await save();
    return { ok: true, paid: 1, parts, gear, left: u.bx, newBadges, news, me: await mine() };
  }
  if (op === 'drop') {
    if (!landed) return { error: 'No crate yet today.' };
    if (drop.by) return { error: `Too late. ${drop.by} got here first.`, drop: pubDrop };
    if (!q.at || Math.hypot(q.at[0] - drop.x, q.at[1] - drop.y) > DROP_REACH) return { error: q.at ? 'Get right up to the crate.' : 'You need to be connected to open it. Give it a second and try again.' };
    drop.by = who; await S.put('drop', drop);
    const parts = [partPick(drop.p), partPick('')], gear = Math.random() < DROP_GEAR_P ? { ...roll(GEAR.map(([g, w]) => [g, 0, 0, w]))[0], at: drop.p } : null;
    await pay([...DROP_CAMP.map(([item, amt]) => ({ who, item, amt, why: 'supply drop' })), ...parts.map(part => ({ who, part, why: 'supply drop' })), ...(gear ? [{ who, gear, why: 'supply drop' }] : [])]);
    say(`got to the supply crate first, near ${drop.near}`, first('crate') ? 'FIRST SUPPLY CRATE IN OAKHAVEN' : '');
    if (gear) say(`pulled a ${gear.name.toLowerCase()} out of the crate`, GOLD_GEAR.includes(gear.name) ? gear.name.toUpperCase() : '');
    award('crate'); await save();
    return { ok: true, items: DROP_CAMP, parts, gear, newBadges, news, drop: { state: 'open', by: who, at: drop.at, near: drop.near } };
  }
  return { error: 'not found' };
}
// ---- surprises (Day 54, Sam's picks)
// The Courier: one of the dead with a pack on its back that won't stop moving. It runs a loop of streets for five minutes, a few times a day, and everybody's
// game works out where it is from the clock, so it's in the same place for all of them. Three good hits and the pack is yours. First one gets it.
const COUR_N = 5, COUR_MS = 300000, COUR_FROM = 480, COUR_TO = 1380, COUR_REACH = 120, COUR_NEAR = 110, COUR_GEAR_P = .2;
const COUR_LOOPS = [[[216,312],[456,312],[624,312],[624,552],[384,552],[216,552]],[[488,552],[728,552],[760,552],[760,792],[760,912],[520,912],[488,912],[488,672]],[[216,784],[456,784],[488,784],[488,1024],[488,1040],[248,1040],[216,1040],[216,800]],[[760,912],[1000,912],[1240,912],[1280,912],[1280,1040],[1040,1040],[800,1040],[760,1040]],[[488,192],[728,192],[760,192],[760,432],[520,432],[488,432]]];
const courLen = p => p.reduce((a, q, i) => a + Math.hypot(p[(i + 1) % p.length][0] - q[0], p[(i + 1) % p.length][1] - q[1]), 0);
// Left alone it jogs its loop, with a sprint every ten seconds. Spooked (somebody gets close, or lands one on it), it bolts away from them flat out for COUR_BOLT seconds
// and won't turn round, then it's winded for COUR_WIND. m = [when, where on the loop, which way, how fast, how many times it's been spooked]. The same sum is in the page
const COUR_BOLT = 5, COUR_WIND = 5.5, COUR_V = 62;      // sent with every Courier as p; the page uses whatever it's told
const courJog = s => { const u = s % 10; return Math.floor(s / 10) * 224 + (u < 8 ? u * 18 : 144 + (u - 8) * 40); };
function courD(c, ms) {                               // [how far round, which way, 0 jogging / 1 a sprint / 2 bolting / 3 winded]
  const m = c.m; if (!m) { const s = Math.max(0, ms) / 1000; return [courJog(s), 1, s % 10 >= 8 ? 1 : 0]; }
  const u = Math.max(0, ms - m[0]) / 1000, v = m[3]; if (u < COUR_BOLT) return [m[1] + m[2] * v * u, m[2], 2]; if (u < COUR_BOLT + COUR_WIND) return [m[1] + m[2] * (v * COUR_BOLT + 8 * (u - COUR_BOLT)), m[2], 3];
  const s = u - COUR_BOLT - COUR_WIND; return [m[1] + m[2] * (v * COUR_BOLT + 8 * COUR_WIND + courJog(s)), m[2], s % 10 >= 8 ? 1 : 0];
}
function courPos(k, d) {                              // a distance round the loop, as a place and a heading
  const p = COUR_LOOPS[k], L = courLen(p); d = ((d % L) + L) % L;
  for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], n = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d <= n) return [a[0] + (b[0] - a[0]) * d / n, a[1] + (b[1] - a[1]) * d / n, (b[0] - a[0]) / n, (b[1] - a[1]) / n]; d -= n; }
  return [...p[0], 1, 0];
}
const courAt = (c, ms) => { const [d, s, st] = courD(c, ms), q = courPos(c.k, d); return [q[0], q[1], q[2] * s, q[3] * s, st]; };
function courSpook(c, ms, x, y, spd) {                // which way it goes: whichever takes it further from them
  const [d] = courD(c, ms), a = courPos(c.k, d + 40), b = courPos(c.k, d - 40);
  return [Math.round(ms), Math.round(d * 10) / 10, Math.hypot(a[0] - x, a[1] - y) >= Math.hypot(b[0] - x, b[1] - y) ? 1 : -1, Math.round(COUR_V * Math.max(1, Math.min(1.3, +spd || 1))), ((c.m && c.m[4]) || 0) + 1];
}
// Locked boxes: about one search in 45, one a trip, and they only open on the table in the yard. MORE_X: how much luckier the extra search is
const AID_MAX = 2, AID_KEEP = 15, AID_P = .12, AID_KINDS = ['med', 'hosp', 'mb_med', 'in_vault', 'in_guard'];      // bandages: two on you, two a day from the cabinet, one medicine each, none once the camp's down to 15; and now and then one in a first-aid box
const BOX_P = 1 / 45, BOX_PER_DAY = 10, MORE_X = 4, BOX_GEAR_P = .4, BOX_AT = [452, 527], BOX_MAX = 5;
// ---- zombie kills: the player's own game counts them and sends them in batches. Only a survivor's own link counts.
// The totals live in their own copy of the Room (named 'kills'), whose storage takes one change at a time, so no batch is lost.
// The game reports the number, so it's for bragging rights: a batch is capped, and so is a day.
const KILLS_PER_POST = 80, KILLS_PER_DAY = 20000;      // a streak has no top: it only has to fit inside the kills they've reported that day (Room.kills)
const killsRoom = env => env.ROOM.get(env.ROOM.idFromName('kills'));
// ---- the workbench: orders for Hudson, one day's worth at a time (the nightly builds them and clears the list)
async function craftsLoad(env, game) {
  const c = (await env.SCAV.get('crafts', 'json')) || { day: game.day, orders: [] };
  if (c.day !== game.day) return { day: game.day, orders: [] };
  return c;
}
async function craftsGet(env, game) { const c = await craftsLoad(env, game); return { day: c.day, orders: c.orders, today: game.fresh || {}, mods: MODS, parts: PARTS, perDay: CRAFTS_PER_DAY }; }
async function craftAct(body, env, key, game) {
  const who = String(body.survivor || '');
  if (!game.names.has(who)) return [{ error: 'unknown survivor' }, 400];
  const lv = await env.SCAV.get('lv:' + who), l = await verify(key, body.key);
  if (lv == null || !l || l.k !== 'l' || l.n !== who || l.v !== +lv) return [{ error: 'Only your own link can order from Hudson.' }, 403];
  const sw0 = await swapsLoad(env, game);
  const c = await craftsLoad(env, game);
  if (body.cancel) { c.orders = c.orders.filter(o => !(o.who === who && o.id === body.cancel)); await env.SCAV.put('crafts', JSON.stringify(c)); return [{ ok: true, orders: c.orders }]; }
  const m = MODS[body.mod], weapon = String(body.weapon || '');
  if (!m) return [{ error: "Hudson doesn't know how to build that." }, 400];
  if (m.on === 'crate') {                                   // one for the crate, on the camp's fuel
    const all = c.orders.filter(o => o.mod === 'molotov');
    if (!moloOpen(game)) return [{ error: 'Nobody\u2019s filling bottles yet.' }, 400];
    if ((game.molo.n || 0) + all.length >= MOLO_MAX) return [{ error: 'The crate is full. Save your bottle for next week.' }, 400];
    if (all.filter(o => o.who === who).length >= MOLO_PER_DAY) return [{ error: `${MOLO_PER_DAY} a day each. Try again tomorrow.` }, 400];
    if (game.fuel - MOLO_FUEL * (all.length + 1) < MOLO_KEEP) return [{ error: `The camp keeps ${MOLO_KEEP} L back for the generators. Bring home some fuel first.` }, 400];
  }
  const mine0 = c.orders.filter(o => o.who === who);
  if (m.on === 'build') {                                   // built from scratch, one of each per person
    const now = geared(game, sw0.deals), own = [...(now.arms[who] || []), ...(now.lockers[who] || [])].some(g => g.name === m.name) || ((game.own || {})[who] || new Set()).has(m.name) || body.mod === 'bow' && (game.bows || new Set()).has(who);
    if (own || mine0.some(o => o.mod === body.mod)) return [{ error: `You already have a ${m.name.toLowerCase()} (or one on order).` }, 400];
  }
  const loose = m.on === 'build' || m.on === 'crate', arm = loose ? { name: '', icon: 'bow', mods: [] } : (geared(game, sw0.deals).arms[who] || []).find(g => g.name === weapon);
  if (!arm) return [{ error: "That weapon isn't one you're carrying." }, 400];
  const gun = arm.icon === 'pistol' || arm.icon === 'rifle';
  if ((m.on === 'gun' && !gun) || (m.on === 'hand' && gun)) return [{ error: `A ${m.name.toLowerCase()} doesn't go on a ${weapon.toLowerCase()}.` }, 400];
  const mine = c.orders.filter(o => o.who === who);
  if (m.icons && !m.icons.includes(arm.icon)) return [{ error: `A ${m.name.toLowerCase()} doesn't go on a ${weapon.toLowerCase()}.` }, 400];
  if (m.needs && !arm.mods.includes(m.needs)) return [{ error: `That needs a ${MODS[m.needs].name.toLowerCase()} on your ${weapon.toLowerCase()} first.` }, 400];
  if (m.on !== 'crate' && (arm.mods.includes(body.mod) || mine.some(o => o.weapon === weapon && o.mod === body.mod))) return [{ error: `Your ${weapon.toLowerCase()} already has that (or it's on order).` }, 400];
  if (!loose && !m.free && arm.mods.filter(k => !(MODS[k] || {}).free).length + mine.filter(o => o.weapon === weapon && !(MODS[o.mod] || {}).free).length >= MODS_MAX) return [{ error: `Your ${weapon.toLowerCase()} has all the upgrades it can hold (${MODS_MAX}).` }, 400];
  if (m.on !== 'crate' && mine.filter(o => o.mod !== 'molotov').length >= CRAFTS_PER_DAY) return [{ error: `Hudson takes ${CRAFTS_PER_DAY} orders a day from each of you. Try again tomorrow.` }, 400];
  const need = {}; for (const o of [...mine, { mod: body.mod }]) for (const [p, n] of Object.entries(MODS[o.mod].parts)) need[p] = (need[p] || 0) + n;
  const have = game.parts[who] || {}, sw = await swapsLoad(env, game);
  const promised = p => sw.deals.filter(x => x.day === game.day && ((x.a === who && x.ag === p) || (x.b === who && x.bg === p))).length + sw.posts.filter(q => q.who === who && q.give === p).length;
  for (const [p, n] of Object.entries(need)) if ((have[p] || 0) - promised(p) < n) return [{ error: `You need ${n} ${p.toLowerCase()} for that (counting your other orders and trades).` }, 400];
  c.orders.push({ id: crypto.randomUUID().slice(0, 6), who, weapon: loose ? '' : weapon, mod: body.mod, at: Date.now() });
  await env.SCAV.put('crafts', JSON.stringify(c));
  return [{ ok: true, orders: c.orders }];
}

async function killsGet(env, day) {
  const r = await killsRoom(env).fetch('https://room/kills?day=' + day, { headers: { 'X-Kills': 'get' } });
  return r.json();
}
async function killsAdd(body, env, key, game) {
  const who = String(body.survivor || '');
  if (!game.names.has(who)) return [{ error: 'unknown survivor' }, 400];
  const lv = await env.SCAV.get('lv:' + who), l = await verify(key, body.key);
  if (lv == null || !l || l.k !== 'l' || l.n !== who || l.v !== +lv) return [{ counted: false, why: 'owned' }];
  const n = Math.max(0, Math.min(KILLS_PER_POST, Math.round(+body.n) || 0)), best = Math.max(0, Math.min(KILLS_PER_DAY, Math.round(+body.best) || 0));   // best: their longest kill streak today
  const r = await killsRoom(env).fetch('https://room/kills', { method: 'POST', headers: { 'X-Kills': 'add' }, body: JSON.stringify({ who, n, best, day: game.day }) });
  const out = await r.json();
  if (n || best) {
    const dl = await dayTry(env, 'event', { day: game.day, tz: game.tz, who, ev: { kills: out.got || 0, melee: Math.max(0, Math.min(out.got || 0, Math.round(+body.melee) || 0)), nkills: nightNow(game.tz) ? out.got || 0 : 0, best: out.best || 0, all: out.all || 0 } });
    if (dl) out.daily = dl;
  }
  return [out];
}

// a candle at a fallen survivor's grave: one each, and it stays lit. { "Elder": [{ n: 'Sam', c: 'amber', d: 47 }, ...] }, in the order they were lit
const CANDLE_C = ['white', 'amber', 'red', 'green', 'blue', 'violet'];
async function candleLight(body, env, key, game) {
  const who = await ownLink(body, env, key, game); if (!who) return [{ error: 'Sign in with your own link to light a candle.' }, 403];
  const g = String(body.grave || ''); if (!game.graves.has(g)) return [{ error: 'There is no grave by that name.' }, 400];
  const all = JSON.parse(await env.SCAV.get('candles') || '{}'), l = all[g] = all[g] || [];
  if (l.some(x => x.n === who)) return [{ ok: true, already: true, candles: all }];
  const one = { n: who, c: CANDLE_C.includes(body.color) ? body.color : 'white', d: game.day }; l.push(one);
  await env.SCAV.put('candles', JSON.stringify(all));
  try { await env.ROOM.get(env.ROOM.idFromName('town')).fetch('https://room/cast', { method: 'POST', headers: { 'X-Cast': '1' }, body: JSON.stringify({ t: 'candle', g, one }) }); } catch (err) {}   // everyone on the site sees it catch
  return [{ ok: true, candles: all }];
}
async function lookSave(body, env, key, game) {
  const who = String(body.survivor || '');
  if (!game.names.has(who)) return [{ error: 'unknown survivor' }, 400];
  const lv = await env.SCAV.get('lv:' + who), l = await verify(key, body.key);
  if (lv == null || !l || l.k !== 'l' || l.n !== who || l.v !== +lv) return [{ error: 'Sign in with your own link to change your look.' }, 403];
  if (+(await env.SCAV.get('lookday:' + who) || 0) === game.day) return [{ error: "You already changed your look today. Come back tomorrow." }, 429];
  const L = body.look || {}, out = { custom: 1 };
  for (const k of ['skin', 'hair', 'jacket', 'pants']) { if (!LOOK_OK[k].includes(L[k])) return [{ error: 'Pick from the colours in the mirror.' }, 400]; out[k] = L[k]; }
  const style = L.buzz ? 'buzz' : L.long ? 'long' : L.bun ? 'bun' : '';
  if (style) out[style] = 1;
  if (L.hat) { if (!LOOK_OK.hat.includes(L.hat) || !LOOK_OK.hatc.includes(L.hatc)) return [{ error: 'Pick from the hats in the mirror.' }, 400]; out.hat = L.hat; out.hatc = L.hatc; }
  if (L.glasses) out.glasses = 1;
  if (L.jobfit) out.jobfit = 1;
  const looks = JSON.parse(await env.SCAV.get('looks') || '{}'); for (const k of ['xh', 'xf', 'xo', 'xg']) if (looks[who] && looks[who][k]) out[k] = looks[who][k]; looks[who] = out;      // what they bought stays on
  await env.SCAV.put('looks', JSON.stringify(looks)); await env.SCAV.put('lookday:' + who, String(game.day), { expirationTtl: 86400 * 3 });
  return [{ ok: true, look: out }];
}
// put on (or take off) something you bought from the lost-and-found: any time, as often as you like
async function wearSave(body, env, key, game) {
  const who = await ownLink(body, env, key, game); if (!who) return [{ error: 'Sign in with your own link first.' }, 403];
  const slot = String(body.slot || ''), id = String(body.id || ''); if (!['xh', 'xf', 'xo', 'xg'].includes(slot)) return [{ error: 'not found' }, 404];
  if (id) { const it = Object.hasOwn(EARNED, id) ? [EARNED[id]] : Object.hasOwn(SHOP, id) && SHOP[id]; if (!it || it[0] !== slot) return [{ error: 'not found' }, 404]; const w = await cardsAsk(env, 'purse', { day: game.day, who, x2: x2Days(game) }); if (!w.own.includes(id)) return [{ error: "You haven't bought that one." }, 400]; }
  const looks = JSON.parse(await env.SCAV.get('looks') || '{}'), l = { ...(looks[who] || {}) };
  if (id) l[slot] = id; else l[slot] = ''; looks[who] = l;
  await env.SCAV.put('looks', JSON.stringify(looks)); return [{ ok: true, look: l }];
}
async function swapsPublic(env, sw, game) {
  const took = new Set(sw.deals.filter(x => x.kind === 'claim').map(x => x.sid));
  return { day: game.day, locker: LOCKER, perDay: DEALS_PER_DAY, posts: sw.posts, deals: sw.deals, armOn: !!game.armOn, armory: (game.armory || []).filter(x => !took.has(x.id)), armPerDay: ARM_PER_DAY, breakPerDay: BREAK_PER_DAY, finds: waiting(game.found || [], sw.deals, game.day), parts: game.fresh || {},
    breaks: Object.fromEntries(Object.entries(BREAK).map(([k, v]) => [k, [v[0], v[2]]])) };   // the deals include everything that moved gear today: the nightly needs them
}
async function swapAct(act, body, env, key, game) {
  const base0 = await gameData(env);
  const who = String(body.survivor || '');
  if (!game.names.has(who)) return [{ error: 'unknown survivor' }, 400];
  const lv = await env.SCAV.get('lv:' + who), l = await verify(key, body.key);   // only your own link can trade your gear
  if (lv == null || !l || l.k !== 'l' || l.n !== who || l.v !== +lv) return [{ error: 'Sign in with your own link to trade.' }, 403];
  const sw = await swapsLoad(env, game), day = game.day, plain = game, last = claimed(game, sw.deals); game = geared(game, sw.deals);      // last: how things stood at last night's nightly (and what's come out of the armory since)
  const mine = item => (game.lockers[who] || []).some(g => g.name === item);
  const trade = x => x.kind === 'swap' || x.kind === 'gift';
  const busy = (w, item) => sw.deals.some(x => trade(x) && ((x.a === w && x.ag === item) || (x.b === w && x.bg === item)));
  const today = w => sw.deals.filter(x => x.kind === 'swap' ? (x.a === w || x.b === w) : x.kind === 'gift' && x.a === w).length;   // a gift only uses up the giver's trade
  const clean = t => String(t || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 60);
  const id = () => crypto.randomUUID().slice(0, 8), give = String(body.give || '');
  const save = async more => { const handed = handOut(sw, plain, who).filter(x => x.to !== 'full'); await env.SCAV.put('swaps', JSON.stringify(sw)); return [{ ok: true, ...await swapsPublic(env, sw, more && more.broke && more.broke.part ? await todays(env, base0) : game), ...(handed.length ? { handed } : {}), ...more }]; };      // made some room? whatever's been waiting goes in
  const count = (g, item) => (g.lockers[who] || []).filter(x => x.kind !== 'part' && x.name === item).length, owed = item => sw.deals.filter(x => trade(x) && ((x.a === who && x.ag === item) || (x.b === who && x.bg === item))).length;
  const holds = () => {                                       // after a change: every spare that's been promised, carried, broken down or put away today still has to be there
    const g = geared(last, sw.deals); if ((g.miss || []).includes(who)) return false;
    return sw.deals.every(x => !trade(x) || [[x.a, x.ag], [x.b, x.bg]].every(([w, n]) => w !== who || !n || (g.lockers[who] || []).some(q => q.name === n)));
  };
  const tidy = () => { const g = geared(last, sw.deals), has = (w, n) => (g.lockers[w] || []).some(q => q.name === n); sw.posts = sw.posts.filter(p => p.who !== who || has(who, p.give)); for (const p of sw.posts) p.offers = p.offers.filter(o => o.who !== who || has(who, o.give)); };
  if (act === 'post') {
    if (!mine(give) || busy(who, give)) return [{ error: "That isn't in your footlocker (or it's already promised)." }, 400];
    if (sw.posts.some(p => p.who === who)) return [{ error: 'You already have a swap up. Take it down first.' }, 400];
    sw.posts.push({ id: id(), who, give, want: clean(body.want) || 'make an offer', day, offers: [] });
    return save();
  }
  if (act === 'offer') {
    const p = sw.posts.find(p => p.id === body.id);
    if (!p) return [{ error: 'That swap is gone.' }, 404];
    if (p.who === who) return [{ error: "You can't trade with yourself." }, 400];
    if (!mine(give) || busy(who, give)) return [{ error: "That isn't in your footlocker (or it's already promised)." }, 400];
    p.offers = p.offers.filter(o => o.who !== who); p.offers.push({ id: id(), who, give });
    return save();
  }
  if (act === 'accept') {
    const p = sw.posts.find(p => p.id === body.id), o = p && p.offers.find(o => o.id === body.offer);
    if (!p || p.who !== who || !o) return [{ error: 'That offer is gone.' }, 404];
    if (today(who) >= DEALS_PER_DAY || today(o.who) >= DEALS_PER_DAY) return [{ error: 'One trade a day each. Try again tomorrow.' }, 400];
    if (busy(who, p.give) || busy(o.who, o.give)) return [{ error: 'One of those is already promised.' }, 400];
    sw.deals.push({ id: id(), kind: 'swap', a: who, ag: p.give, b: o.who, bg: o.give, day, want: p.want });
    sw.posts = sw.posts.filter(x => x !== p);
    for (const q of sw.posts) q.offers = q.offers.filter(x => !((x.who === who && x.give === p.give) || (x.who === o.who && x.give === o.give)));
    sw.posts = sw.posts.filter(q => !(q.who === o.who && q.give === o.give));
    return save();
  }
  if (act === 'give') {
    const to = String(body.to || '');
    if (!game.names.has(to) || to === who) return [{ error: 'Pick someone at the camp.' }, 400];
    if (!mine(give) || busy(who, give)) return [{ error: "That isn't in your footlocker (or it's already promised)." }, 400];
    if (today(who) >= DEALS_PER_DAY) return [{ error: 'One trade a day. Try again tomorrow.' }, 400];
    if (!PARTS.includes(give) && (game.lockers[to] || []).filter(g => g.kind !== 'part').length + sw.deals.filter(x => x.kind === 'gift' && x.b === to && !PARTS.includes(x.ag)).length >= LOCKER) return [{ error: `${to}'s footlocker is full.` }, 400];
    sw.deals.push({ id: id(), kind: 'gift', a: who, ag: give, b: to, day });
    sw.posts = sw.posts.filter(q => !(q.who === who && q.give === give));
    for (const q of sw.posts) q.offers = q.offers.filter(x => !(x.who === who && x.give === give));
    return save();
  }
  if (['claim', 'break', 'store', 'fbreak'].includes(act) && !game.armOn) return [{ error: 'The armory opens tomorrow.' }, 400];
  if (act === 'claim') {                                      // out of the armory, into your footlocker, right now
    const it = (game.armory || []).find(x => x.id === body.sid); if (!it || sw.deals.some(x => x.kind === 'claim' && x.sid === it.id)) return [{ error: 'Somebody got to that one first.' }, 404];
    if (sw.deals.filter(x => x.kind === 'claim' && x.a === who).length >= ARM_PER_DAY) return [{ error: 'One a day from the armory. Come back tomorrow.' }, 400];
    if (it.from !== who && it.hold >= day && game.names.has(it.from)) return [{ error: `${it.from} found that one and gets first pick until Day ${it.hold + 1}.` }, 400];
    const spare = (game.lockers[who] || []).filter(g => g.kind !== 'part').length + sw.deals.filter(x => x.kind === 'gift' && x.b === who && !PARTS.includes(x.ag)).length;
    if (spare >= LOCKER) return [{ error: 'Your footlocker is full. Make room first: break something down, or leave something here.' }, 400];
    sw.deals.push({ id: id(), kind: 'claim', a: who, ag: it.name, sid: it.id, it: slim(it), day }); return save();
  }
  if (act === 'break' || act === 'store') {
    const it = (game.lockers[who] || []).find(g => g.kind !== 'part' && g.name === give);
    if (!it) return [{ error: "That isn't in your footlocker." }, 400];
    if (count(game, give) <= owed(give)) return [{ error: 'You promised that to somebody today.' }, 400];
    if (it.keep) return [{ error: 'That one stays with you.' }, 400];
    if (act === 'break') {
      if (!Object.hasOwn(BREAK, give)) return [{ error: `Hudson won't take a hammer to that. Trade it, or leave it in the armory.` }, 400];
      if (sw.deals.filter(x => (x.kind === 'break' || x.kind === 'fbreak') && x.a === who).length >= BREAK_PER_DAY) return [{ error: `${BREAK_PER_DAY} a day each. Come back tomorrow.` }, 400];
    }
    const got = act === 'break' ? breakRoll(give) : {}; sw.deals.push({ id: id(), kind: act, a: who, ag: give, ...got, day });
    if (!holds()) return [{ error: 'That one is part of something else you set up today.' }, 400];
    tidy(); return save(act === 'break' ? { broke: { name: give, ...got } } : {});
  }
  if (act === 'sell' || act === 'ship') {                     // a spare to Odell, for credit; or onto the boat, for the camp
    if (!cargoOn(game)) return [{ error: 'The crossing isn\u2019t open yet.' }, 400];
    const it = (game.lockers[who] || []).find(g => g.kind !== 'part' && g.name === give); if (!it) return [{ error: "That isn't in your footlocker." }, 400]; const p = worthOf(it);
    if (!p) return [{ error: 'That one isn\u2019t for trading.' }, 400]; if (count(game, give) <= owed(give)) return [{ error: 'You promised that to somebody today.' }, 400];
    const o = act === 'sell' ? await odLoad(env, game) : null, st = o ? null : await cargoLoad(env, game);
    if (o && odMe(o, who).g >= OD_GEAR) return [{ error: `He\u2019ll take ${OD_GEAR} a day from one person. Come back tomorrow.` }, 400];
    if (st && cargoPts(st) + p > CARGO_HOLD) return [{ error: 'There isn\u2019t room for that in her hold.' }, 400]; if (st && cargoPts(st, who) + p > CARGO_EACH) return [{ error: 'That\u2019s more than your share of the hold. Leave some room for the rest.' }, 400];
    sw.deals.push({ id: id(), kind: 'sent', to: o ? 'odell' : 'boat', a: who, ag: give, p, day }); if (!holds()) return [{ error: 'That one is part of something else you set up today.' }, 400];
    tidy(); const r = await save(); if (o) { odMe(o, who).g++; o.cr[who] = (o.cr[who] || 0) + p; await env.SCAV.put('odell', JSON.stringify(o)); return [{ ...r[0], paid: p, odell: odPublic(o, game, who) }]; }
    st.L.push({ w: who, it: give, n: 1, p, at: Date.now() }); await env.SCAV.put('cargo', JSON.stringify(st)); return [{ ...r[0], loaded: [give, 1], cargo: cargoPublic(st, game) }];
  }
  if (act === 'obuy') {                                       // off Odell's shelf, into your footlocker or your parts pouch
    if (!cargoOn(game)) return [{ error: 'Millbrook isn\u2019t open yet.' }, 400];
    const o = await odLoad(env, game), m = odMe(o, who), q = odShelf(day).find(x => x.id === body.id); if (!q) return [{ error: 'He hasn\u2019t got that today.' }, 400];
    if (q.week && o.sp[q.id]) return [{ error: `${o.sp[q.id].by} got to that one first.` }, 400]; if (m.b.includes(q.id)) return [{ error: 'You already had one of those today.' }, 400]; if (m.b.length >= OD_BUY) return [{ error: `${OD_BUY} things a day each. Come back tomorrow.` }, 400];
    if ((o.cr[who] || 0) < q.p) return [{ error: `That\u2019s ${q.p} credit. You have ${o.cr[who] || 0}.` }, 400]; const part = q.it.kind === 'part';
    if (part && Object.entries(game.parts[who] || {}).reduce((a, [k, v]) => a + (k === 'Empty bottle' ? 0 : v), 0) >= POUCH) return [{ error: 'Your parts pouch is full.' }, 400];
    if (!part && (game.lockers[who] || []).filter(g => g.kind !== 'part').length + sw.deals.filter(x => x.kind === 'gift' && x.b === who && !PARTS.includes(x.ag)).length >= LOCKER) return [{ error: 'Your footlocker is full. Sell him something first.' }, 400];
    sw.deals.push({ id: id(), kind: 'buy', a: who, ag: q.it.name, ...(part ? { part: q.it.name } : { it: slim(q.it) }), ...(q.week ? { week: 1 } : {}), day }); const r = await save(part ? { broke: { part: 1 } } : {}); if (r[0]) delete r[0].broke;
    o.cr[who] -= q.p; m.b.push(q.id); if (q.week) o.sp[q.id] = { by: who, day }; await env.SCAV.put('odell', JSON.stringify(o)); return [{ ...r[0], bought: q.it, odell: odPublic(o, game, who) }];
  }
  if (act === 'fbreak') {                                     // a find from today that hasn't been handed out yet
    const n = waiting(game.found || [], sw.deals, day, true).filter(g => g.who === who && g.name === give).length;
    if (n < 1) return [{ error: "You didn't bring one of those home today." }, 400];
    if (!Object.hasOwn(BREAK, give)) return [{ error: `Hudson won't take a hammer to that.` }, 400];
    if (sw.deals.filter(x => (x.kind === 'break' || x.kind === 'fbreak') && x.a === who).length >= BREAK_PER_DAY) return [{ error: `${BREAK_PER_DAY} a day each. Come back tomorrow.` }, 400];
    const got = breakRoll(give); sw.deals.push({ id: id(), kind: 'fbreak', a: who, ag: give, ...got, day }); return save({ broke: { name: give, ...got } });
  }
  if (act === 'use' && PARTS.includes(give)) return [{ error: 'Parts go to Hudson at the workbench, not in your hands.' }, 400];
  if (act === 'use') {                                                       // take it out of the footlocker and carry it (what you carried goes in)
    if (!mine(give) || busy(who, give)) return [{ error: "That isn't in your footlocker (or it's already promised)." }, 400];
    const it = game.lockers[who].find(g => g.name === give && g.kind !== 'part'), sl = gearSlot(it), was = last.gear[who] || [];
    if ((game.gear[who] || []).some(g => g.name === give)) return [{ error: `You're already carrying a ${give.toLowerCase()}.` }, 400];
    // one change per slot is all the nightly needs: the newest one, or none if it's back to what you had this morning. They go ahead of
    // today's trades, so what you put away is in the footlocker by the time a trade needs it.
    const slotOf = n => { const g = [...(last.lockers[who] || []), ...was].find(x => x.name === n && x.kind !== 'part'); return g ? gearSlot(g) : null; };
    sw.deals = sw.deals.filter(x => !(x.kind === 'use' && x.a === who && sl && slotOf(x.ag) === sl));
    if (!(sl && was.some(g => g.name === give && gearSlot(g) === sl))) sw.deals.unshift({ id: id(), kind: 'use', a: who, ag: give, day });
    if (!holds()) return [{ error: 'What you were carrying is already spoken for today. Undo that first.' }, 400];
    tidy(); return save();      // it's in your hands now, so it comes off the board
  }
  if (act === 'cancel') {
    sw.posts = sw.posts.filter(p => !(p.id === body.id && p.who === who));
    for (const p of sw.posts) p.offers = p.offers.filter(o => !(o.id === body.id && o.who === who));
    const back = sw.deals.find(x => x.id === body.id && (x.kind === 'claim' || x.kind === 'store') && x.a === who);      // what's broken down stays broken down
    if (back) {
      sw.deals = sw.deals.filter(x => x !== back); const g = geared(claimed({ ...last, lockers: { ...plain.lockers }, claimed: 0 }, sw.deals), sw.deals), spares = (g.lockers[who] || []).filter(x => x.kind !== 'part').length;
      if ((g.miss || []).includes(who) || !sw.deals.every(x => !trade(x) || [[x.a, x.ag], [x.b, x.bg]].every(([w, n]) => w !== who || !n || (g.lockers[who] || []).some(q => q.name === n)))) return [{ error: "You've already done something else with that today." }, 400];
      if (back.kind === 'store' && spares > Math.max(LOCKER, (plain.lockers[who] || []).filter(x => x.kind !== 'part').length)) return [{ error: 'Your footlocker filled up since. Make room first.' }, 400];
      return save();
    }
    const u = sw.deals.find(x => x.id === body.id && x.kind === 'use' && x.a === who);
    if (u) {
      const then = geared(last, sw.deals.filter(x => x !== u));
      if ((then.miss || []).includes(who) || sw.deals.some(x => x !== u && trade(x) && [[x.a, x.ag], [x.b, x.bg]].some(([w, n]) => w === who && n && !(then.lockers[who] || []).some(g => g.name === n)))) return [{ error: 'You promised that to somebody today, so it has to stay in the footlocker.' }, 400];
      const n = g => (g.lockers[who] || []).filter(x => x.kind !== 'part').length; if (n(then) > Math.max(LOCKER, n(game))) return [{ error: 'Your footlocker is full. Make room first.' }, 400];
      sw.deals = sw.deals.filter(x => x !== u);
    }
    return save();
  }
  return [{ error: 'not found' }, 404];
}
// ---- personal links
const linkFor = async (key, name, v) => SITE + '/?k=' + await sign(key, { k: 'l', n: name, v });
function sameStr(a, b) { a = String(a || ''); b = String(b || ''); if (!a || a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; }
async function links(path, body, env, key, game) {
  if (path === '/link') {                                  // which survivor is this link for (and is it still the current one)?
    const l = await verify(key, body.key);
    if (!l || l.k !== 'l') return [{ ok: false }];
    const lv = await env.SCAV.get('lv:' + l.n);
    return [{ ok: lv == null || +lv === l.v, survivor: l.n }];
  }
  if (!sameStr(body.admin, await env.SCAV.get('admin-key'))) return [{ error: 'not allowed' }, 403];
  if (path === '/admin/list') {
    const out = [];
    for (const r of game.roster) { const lv = await env.SCAV.get('lv:' + r.name); out.push({ ...r, sent: lv != null, link: lv != null ? await linkFor(key, r.name, +lv) : null }); }
    return [{ day: game.day, survivors: out }];
  }
  const name = String(body.name || ''), r = game.roster.find(r => r.name === name);
  if (!r) return [{ error: 'No survivor by that name.' }, 404];
  const lv = await env.SCAV.get('lv:' + name);
  if (path === '/admin/issue') {                           // copying a survivor's link for the first time locks them to it
    if (lv == null) await env.SCAV.put('lv:' + name, '0');
    return [{ link: await linkFor(key, name, lv == null ? 0 : +lv) }];
  }
  if (path === '/admin/revoke') {                          // a new link; the old one stops working
    const v = (lv == null ? 0 : +lv) + 1; await env.SCAV.put('lv:' + name, String(v));
    return [{ link: await linkFor(key, name, v) }];
  }
  if (path === '/admin/unlock') { await env.SCAV.delete('lv:' + name); return [{ ok: true }]; }   // back to open: anyone can play them
  return [{ error: 'not found' }, 404];
}
// ---- the catch book: every kind of fish and animal each survivor has brought home: how many, the biggest, and the first day. The day logs only last three
// weeks, so finished days are added to one record that stays ('catch'); today's come straight from today's log
const CATCH_OK = new Set([...Object.values(FISH_SPECIES).flatMap(l => l.filter(Boolean).flat()).map(q => q[0]), ...GAME_SP.map(q => q[0]), ...Object.values(GAME_MILL).flatMap(l => (Array.isArray(l) ? l : l.sp || [])).map(q => Array.isArray(q) ? q[0] : q).filter(q => typeof q === 'string'), 'white stag', 'white moose']);
function catchAdd(by, log, day) {
  const put = (who, k, sp, lb) => { const b = by[who] || (by[who] = {}), o = b[k] || (b[k] = {}), q = o[sp]; if (!q) o[sp] = [1, lb, day]; else { q[0]++; q[1] = Math.max(q[1], lb); } };
  for (const r of log) { if (!r.who) continue; const b = by[r.who] || (by[r.who] = {}); b.r = (b.r || 0) + 1; b.n = (b.n || 0) + Object.values(r.got || {}).reduce((a, v) => a + (+v || 0), 0);
    for (const [sp, lb, sh] of r.fish || []) put(r.who, sh ? 's' : 'f', sp, +lb || 0); for (const [sp, lb, sh] of r.game || []) put(r.who, 'g', sh && sp === 'deer' ? 'white stag' : sp, +lb || 0); }
}
async function catchAll(env, game) {
  const B = (await env.SCAV.get('catch', 'json')) || { to: 0, by: {} }, from = Math.max(B.to + 1, game.day - 21, 1), days = []; for (let d = from; d < game.day; d++) days.push(d);
  if (days.length) { const logs = await Promise.all(days.map(d => tally(env, d))); logs.forEach((t, i) => catchAdd(B.by, t.log, days[i])); B.to = game.day - 1; if (JSON.stringify(B).length < 1.5e6) await env.SCAV.put('catch', JSON.stringify(B)); }
  const by = structuredClone(B.by); catchAdd(by, (await tally(env, game.day)).log, game.day); return by;
}
async function catchGet(env, game) { const [by, bunks] = await Promise.all([catchAll(env, game), env.SCAV.get('bunks', 'json')]); return { day: game.day, by, bunks: bunks || {} }; }
async function bunkSet(body, env, key, game) {       // your own bunk: the blanket, the poster, and which fish and animal go up on the wall
  const who = await ownLink(body, env, key, game); if (!who) return [{ error: 'That\u2019s only for your own survivor. DM @surviveoakhaven for your link.' }, 403];
  const all = JSON.parse(await env.SCAV.get('bunks') || '{}'), b = { ...(all[who] || {}) }, n = (v, m) => Math.max(0, Math.min(m, Math.floor(+v) || 0)), mine = (await catchAll(env, game))[who] || {};
  if (body.b != null) b.b = n(body.b, 7); if (body.p != null) b.p = n(body.p, 7);
  for (const [k, from] of [['f', { ...mine.f, ...mine.s }], ['g', mine.g || {}]]) if (body[k] != null) { if (body[k] === '') delete b[k]; else if (Object.hasOwn(from, body[k])) b[k] = body[k]; }
  all[who] = b; await env.SCAV.put('bunks', JSON.stringify(all)); return [{ ok: true, bunk: b }];
}
// ---- signed run tokens (HMAC-SHA256); the key is generated once and kept in KV
let KEY = null;
async function signingKey(env) {
  if (KEY) return KEY;
  let raw = await env.SCAV.get('signing-key');
  if (!raw) { raw = b64(crypto.getRandomValues(new Uint8Array(32))); await env.SCAV.put('signing-key', raw); }
  KEY = await crypto.subtle.importKey('raw', unb64(raw), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
  return KEY;
}
async function sign(key, obj) {
  const body = b64(new TextEncoder().encode(JSON.stringify(obj)));
  const mac = b64(new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(body))));
  return body + '.' + mac;
}
async function verify(key, token) {
  if (typeof token !== 'string' || !token.includes('.')) return null;
  const [body, mac] = token.split('.');
  const ok = await crypto.subtle.verify('HMAC', key, unb64(mac), new TextEncoder().encode(body)).catch(() => false);
  return ok ? JSON.parse(new TextDecoder().decode(unb64(body))) : null;
}
function b64(bytes) { let s = ''; for (const b of bytes) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function unb64(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return Uint8Array.from(atob(s), c => c.charCodeAt(0)); }

// ---- live: everyone on the site joins one room and sees the others' survivors move around the map, live.
// Only a survivor's own link puts them on the map; anyone else joins as a visitor who watches (they're counted, not shown).
// Each player's game still runs its own zombies: the room only passes along where people are.
async function live(req, url, env) {
  if (req.headers.get('Upgrade') !== 'websocket') return new Response('expected a websocket', { status: 426 });
  if (!env.ROOM) return new Response('live is off', { status: 503 });
  let who = '';
  const s = url.searchParams.get('s') || '', k = url.searchParams.get('key') || '';
  if (s && k) {
    const lv = await env.SCAV.get('lv:' + s), l = await verify(await signingKey(env), k);
    if (lv != null && l && l.k === 'l' && l.n === s && l.v === +lv) who = s;
  }
  const h = new Headers(req.headers); for (const x of ['X-Kills', 'X-Daily', 'X-Cast', 'X-Where', 'X-On', 'X-Ver', 'X-Book', 'X-Cards', 'X-Mill', 'X-Air']) h.delete(x);   // those are the worker's own: nobody outside may send them
  h.set('X-Who', who);
  return env.ROOM.get(env.ROOM.idFromName('town')).fetch(new Request(req.url, { headers: h }));
}
const EMOTES = ['wave', 'cheer', 'laugh', 'dance', 'sit', 'five', 'shh', 'here', 'wrap'], EMOTE_STAY = ['dance', 'sit'];      // the emote wheel: these eight and nothing else, so nobody can send words. Two of them last until you move
const LIVE_ST = ['town', 'camp', 'look', 'mill'];      // mill: over in Millbrook
const LIVE_T = ['inv', 'acc', 'no', 'rev', 'hu', 'aid', 'z', 'zh', 'zk', 'mb'];   // group runs (invite, yes, no, revive) and shared zombies (where they are, a hit, a kill)
// ---- Millbrook's own book, kept in one place (the room named 'mill'): the four buildings the camp has to clear, the trade stall, the jobs, the notes.
// Until Millbrook opens to everyone the testers have a copy of their own ('test'), so trying it out doesn't open anything for real.
// Clearing: hold the door for a minute while they pour out. Every hold counts for the whole camp, and when a building's had enough it's open to all.
const MILL_NEED = { clinic: 4, sheriff: 5, cannery: 5, high: 6 }, MILL_NAME = { clinic: 'the clinic', sheriff: "the sheriff's office", cannery: 'the cannery', high: 'Millbrook High' };
const HOLD_SEC = 60, HOLDS_PER_DAY = 6, TRADES_PER_DAY = 3, MILL_NOTES = 8, MILL_NOTE_PAY = 60, JOB_CAP = 40;
// [what you hand over, how many, what you get, how many]; a part goes in your parts pouch
const MILL_TRADES = [['Scrap', 3, 'Medicine', 1], ['Food', 3, 'Ammo', 5], ['Scrap', 2, 'Batteries', 1], ['Food', 2, 'Springs', 1], ['Ammo', 4, 'Medicine', 2], ['Medicine', 1, 'Food', 4], ['Scrap', 4, 'Small fuel canister', 1],
  ['Food', 4, 'Oil filter', 1], ['Water', 3, 'Scrap', 4], ['Water', 2, 'Insulated wire', 1], ['Scrap', 3, 'Water', 4], ['Medicine', 2, 'Ammo', 9]];
const MILL_JOBS = { dottie: [{ bring: ['Medicine', 2], pay: 15 }, { bring: ['Food', 3], pay: 12 }, { bring: ['Water', 3], pay: 12 }, { fish: 1, pay: 15 }, { bring: ['Medicine', 1], pay: 10 }, { bring: ['Food', 4], pay: 15 }],
  walt: ['fire', 'pawn', 'market', 'hardware', 'lumber', 'boatshop', 'truckstop', 'depot', 'motel', 'lodge', 'brewery', 'lindas', 'cabin1'].map(at => ({ look: at, pay: ['lodge', 'lumber', 'cabin1', 'truckstop', 'boatshop', 'brewery'].includes(at) ? 15 : 10 })) };
function dayRand(day, salt) { let x = (day * 2654435761 + salt * 40503 + 12345) >>> 0; return () => { x = (Math.imul(x ^ (x >>> 15), 2246822519) + 1013904223) >>> 0; return ((x ^ (x >>> 13)) >>> 0) / 4294967296; }; }
function millOffers(day) { const R = dayRand(day, 7), p = MILL_TRADES.map((q, i) => i), out = []; while (out.length < 4) out.push(p.splice(Math.floor(R() * p.length), 1)[0]); return out; }
function millJobs(day) { const R = dayRand(day, 11); return { dottie: Math.floor(R() * MILL_JOBS.dottie.length), walt: Math.floor(R() * MILL_JOBS.walt.length) }; }
const millMode = game => game.mill && game.mill.open ? 'live' : 'test';
const millIn = (game, who) => !!game.mill && (!!game.mill.open || (game.mill.testers || []).includes(who));
async function millAsk(env, op, b) { return (await env.ROOM.get(env.ROOM.idFromName('mill')).fetch('https://room/mill', { method: 'POST', headers: { 'X-Mill': op }, body: JSON.stringify(b) })).json(); }
async function millCleared(env, game) { const m = game.mill; if (!m) return []; let l = m.cleared || []; try { l = [...new Set([...l, ...Object.keys((await millAsk(env, 'get', { mode: millMode(game), day: game.day })).cleared)])]; } catch (err) {} return l; }
// the hunt in the woods: each survivor follows it in this order (the three trees in any order; the prints come a day after the last of them)
const BF_TREE = ['t0', 't1', 't2'], BF_PAY = 40, bfCan = (s, k) => k === 'rumor' || k === 'paper' && s.includes('rumor') || k === 'book' && s.includes('paper') || BF_TREE.includes(k) && s.includes('book') || k === 'end' && BF_TREE.every(t => s.includes(t));
// the sled hill: a day's best times, quickest first. A run can't be quicker than the hill allows, or than the time since it started
const SLED_MIN = 9000, SLED_MAX = 300000, sledTop = d => Object.entries(d).sort((a, b) => a[1] - b[1]).slice(0, 10);
async function millOp(S, op, q) {                 // only the room named 'mill'
  const K = q.mode + ':', st = (await S.get(K + 'st')) || { cleared: {}, holds: {}, by: {}, log: [] }, D = (await S.get(K + 'd:' + q.day)) || {}, who = q.who, me = who ? D[who] || (D[who] = { h: 0, t: [], j: [] }) : null;
  const save = () => S.put({ [K + 'st']: st, [K + 'd:' + q.day]: D });
  const pub = async x => ({ cleared: st.cleared, holds: st.holds, by: st.by, need: MILL_NEED, offers: millOffers(q.day).map(i => MILL_TRADES[i]), jobs: (j => ({ dottie: MILL_JOBS.dottie[j.dottie], walt: MILL_JOBS.walt[j.walt] }))(millJobs(q.day)), day: q.day, log: st.log.slice(-12), me: me && { ...me, holds: HOLDS_PER_DAY, trades: TRADES_PER_DAY, notes: (await S.get(K + 'n:' + who)) || [], ...(b => ({ bf: b.s, bfr: BF_TREE.every(t => b.s.includes(t)) && (q.day > b.day || q.mode === 'test') ? 1 : 0 }))((await S.get(K + 'bf:' + who)) || { s: [] }) }, bf: (await S.get(K + 'bfw')) || [], sled: { day: sledTop((await S.get(K + 'sl:' + q.day)) || {}), rec: (await S.get(K + 'slr')) || null }, ...x });
  if (op === 'get') return pub();
  if (op === 'begin') {
    if (!Object.hasOwn(MILL_NEED, q.id)) return pub({ error: 'There is nothing to clear there.' }); if (st.cleared[q.id] || (q.done || []).includes(q.id)) return pub({ error: "It's already clear." });
    if (me.h >= HOLDS_PER_DAY) return pub({ error: `You've done ${HOLDS_PER_DAY} of these today. Let somebody else have a turn.` });
    await S.put(K + 'b:' + who, { id: q.id, at: q.now }); return pub({ ok: true });
  }
  if (op === 'hold') {
    const b = await S.get(K + 'b:' + who), t = b ? q.now - b.at : 0; if (!b || b.id !== q.id || t < (HOLD_SEC - 6) * 1000 || t > 15 * 60000) return pub({ error: 'That one didn\u2019t count.' });
    await S.delete(K + 'b:' + who); if (st.cleared[q.id]) return pub({ ok: true, late: 1 }); if (me.h >= HOLDS_PER_DAY) return pub({ error: 'That one didn\u2019t count.' });
    me.h++; st.holds[q.id] = (st.holds[q.id] || 0) + 1; const by = st.by[q.id] || (st.by[q.id] = {}); by[who] = (by[who] || 0) + 1; let done = 0;
    if (st.holds[q.id] >= MILL_NEED[q.id]) { st.cleared[q.id] = { day: q.day, by: who, at: q.now }; done = 1; }
    st.log.push({ day: q.day, who, id: q.id, ...(done ? { done: 1 } : {}) }); if (st.log.length > 200) st.log.shift(); await save(); return pub({ ok: true, done });
  }
  if (op === 'trade') {                            // the haul itself is in the run's signed token; this only says whether they may, and that they have
    const i = millOffers(q.day)[q.i]; if (i === undefined || me.t.includes(i)) return pub({ error: 'That one\u2019s gone for today.' }); if (me.t.length >= TRADES_PER_DAY) return pub({ error: 'That\u2019s all he\u2019ll trade with one person in a day.' });
    me.t.push(i); await save(); return pub({ ok: true, t: MILL_TRADES[i] });
  }
  if (op === 'job') { if (me.j.includes(q.i)) return pub({ error: 'You already did that one today.' }); me.j.push(q.i); await save(); return pub({ ok: true }); }
  if (op === 'bf') {
    const b = (await S.get(K + 'bf:' + who)) || { s: [] }; if (b.s.includes(q.k)) return pub({ ok: true, had: 1 }); if (!bfCan(b.s, q.k) || q.k === 'end' && !(q.day > b.day || q.mode === 'test')) return pub({ error: 'Not yet.' });
    b.s.push(q.k); if (BF_TREE.every(t => b.s.includes(t)) && b.day == null) b.day = q.day; await S.put(K + 'bf:' + who, b); if (q.k === 'end') { const w = (await S.get(K + 'bfw')) || []; if (!w.includes(who)) { w.push(who); await S.put(K + 'bfw', w); } } return pub({ ok: true, end: q.k === 'end' ? 1 : 0 });
  }
  if (op === 'sled') {
    if (q.go) { await S.put(K + 'sg:' + who, q.now); return pub({ ok: true }); } const at = await S.get(K + 'sg:' + who), ms = Math.round(+q.ms); if (!(ms >= SLED_MIN && ms <= SLED_MAX) || !at || q.now - at < ms - 1500) return pub({ error: 'That run didn\u2019t count.' });
    await S.delete(K + 'sg:' + who); const D2 = (await S.get(K + 'sl:' + q.day)) || {}; if (!(D2[who] <= ms)) { D2[who] = ms; await S.put(K + 'sl:' + q.day, D2); } const R = await S.get(K + 'slr'); if (!R || ms < R[1]) await S.put(K + 'slr', [who, ms, q.day]); return pub({ ok: true });
  }
  if (op === 'note') {
    const n = (await S.get(K + 'n:' + who)) || []; if (!(q.i >= 0 && q.i < MILL_NOTES)) return pub({ error: 'no note' }); if (n.includes(q.i)) return pub({ ok: true, had: 1 });
    n.push(q.i); await S.put(K + 'n:' + who, n); return pub({ ok: true, all: n.length === MILL_NOTES ? 1 : 0 });
  }
  return { error: 'bad op' };
}
async function millAct(body, env, key, game) {    // POST /mill {do, survivor, key, ...}
  const who = await ownLink(body, env, key, game); if (!who) return [{ error: 'You need your own link for that.' }, 403]; if (!millIn(game, who)) return [{ error: 'Millbrook isn\u2019t open yet.' }, 400];
  const base = { mode: millMode(game), day: game.day, who, now: Date.now(), done: (game.mill.cleared || []) }, op = String(body.do || '');
  if (op === 'get') return [await millAsk(env, 'get', base)];
  if (op === 'sled') return [await millAsk(env, 'sled', { ...base, go: body.go ? 1 : 0, ms: +body.ms || 0 })];
  if (op === 'bf') { const r = await millAsk(env, 'bf', { ...base, k: String(body.k || '').slice(0, 8) }); if (r.end) { try { r.paid = (await cardsAsk(env, 'pay', { day: game.day, who, x2: x2Days(game), n: BF_PAY, ref: base.mode + ':bf' })).paid; } catch (err) {} } return [r]; }
  if (op === 'begin') return [await millAsk(env, 'begin', { ...base, id: String(body.id || '') })];
  if (op === 'note') { const r = await millAsk(env, 'note', { ...base, i: Math.floor(+body.i) }); if (r.all) { try { const w = await cardsAsk(env, 'pay', { day: game.day, who, x2: x2Days(game), n: MILL_NOTE_PAY, ref: base.mode + ':notes' }); r.paid = w.paid; } catch (err) {} } return [r]; }
  if (op === 'hold') { const id = String(body.id || ''), r = await millAsk(env, 'hold', { ...base, id });
    if (r.done && base.mode === 'live') { try { await env.ROOM.get(env.ROOM.idFromName('town')).fetch('https://room/cast', { method: 'POST', headers: { 'X-Cast': '1' }, body: JSON.stringify({ t: 'feed', l: [{ id: 'mc-' + id, at: Date.now(), day: game.day, who, s: `cleared ${MILL_NAME[id]} in Millbrook. It's open to everyone now`, b: 'CLEARED' }] }) }); } catch (err) {} }
    return [r]; }
  if (op !== 'trade' && op !== 'job') return [{ error: 'bad op' }, 400];
  const run = await verify(key, body.token); if (!run || run.w !== who || Date.now() - run.t0 > RUN_TTL_MS) return [{ error: 'run expired' }, 400]; if (run.x) return [{ error: 'This trip isn\u2019t one of your counted runs, so there\u2019s nothing to hand over.' }, 400];
  const has = it => run.f.filter(x => x[0] === it).reduce((a, x) => a + x[1], 0), take = (it, n) => { const left = has(it) - n; run.f = run.f.filter(x => x[0] !== it); if (left > 0) run.f.push([it, left]); };
  if (op === 'trade') {
    const i = Math.floor(+body.i), t = MILL_TRADES[millOffers(game.day)[i]]; if (!t) return [{ error: 'no such trade' }, 400]; if (has(t[0]) < t[1]) return [{ error: `You\u2019re not carrying ${t[1]} ${t[0].toLowerCase()}.` }, 400];
    if (PARTS.includes(t[2]) && (run.pt || []).length >= PARTS_PER_RUN + 1) return [{ error: 'You can\u2019t carry any more parts this trip.' }, 400];
    const r = await millAsk(env, 'trade', { ...base, i }); if (!r.ok) return [r, 400];
    take(t[0], t[1]); if (PARTS.includes(t[2])) (run.pt = run.pt || []).push(t[2]); else run.f.push([t[2], t[3]]);
    return [{ ...r, token: await sign(key, run), finds: run.f, parts: run.pt || [] }];
  }
  const w = body.who === 'walt' ? 'walt' : 'dottie', J = MILL_JOBS[w][millJobs(game.day)[w]];
  if (J.look && !run.s.some(x => x === 'm:' + J.look || x.startsWith(`i:mill${J.look}:`))) return [{ error: 'You haven\u2019t been in there on this trip yet.' }, 400]; if (J.fish && !(run.fw || []).length) return [{ error: 'You haven\u2019t got a fish on you.' }, 400]; if (J.bring && has(J.bring[0]) < J.bring[1]) return [{ error: `You\u2019re not carrying ${J.bring[1]} ${J.bring[0].toLowerCase()}.` }, 400];
  if (J.fish && has('Food') < 1) return [{ error: 'You haven\u2019t got a fish on you.' }, 400];
  const r = await millAsk(env, 'job', { ...base, i: w }); if (!r.ok) return [r, 400];
  if (J.bring) take(...J.bring); if (J.fish) { take('Food', 1); run.fw = run.fw.slice(1); run.fv = (run.fv || []).slice(1); }
  let paid = 0; for (let i = 0; i < 3 && !paid; i++) { try { paid = (await cardsAsk(env, 'pay', { day: game.day, who, x2: x2Days(game), n: J.pay, ref: `${game.day}:${w}` })).paid || 0; } catch (err) {} }
  return [{ ...r, paid, token: await sign(key, run), finds: run.f, parts: run.pt || [] }];
}

export class Room {
  constructor(ctx, env) { this.ctx = ctx; this.env = env; this.line = Promise.resolve();
    try { ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('p', 'q')); } catch (err) {} }      // 'p' gets a 'q' straight back without waking the room: how each player's page knows how far away it is
  async bookGet(k) {                              // the latest copy; the first time, whatever KV had
    let v = await this.ctx.storage.get('k:' + k);
    if (v === undefined) { v = await this.env.SCAV.get(k); if (v != null) { const now = await this.ctx.storage.get('k:' + k); if (now !== undefined) return now; await this.ctx.storage.put('k:' + k, v); } }
    return v == null ? null : v;
  }
  async bookPut(k, v, o) { await this.ctx.storage.put('k:' + k, v); try { await this.env.SCAV.put(k, v, o); } catch (err) {} }   // KV's copy is only a spare
  async book(kind, req) {                         // only the copy named 'book'
    if (kind === 'kv') { const q = await req.json(); if (q.put) { await this.bookPut(q.put, q.v, q.o); return Response.json({ ok: true }); } return Response.json({ v: await this.bookGet(q.get) }); }
    const body = await req.text(), kv = this.env.SCAV, env = { ...this.env, BOOKED: 2, ROOM: this.env.ROOM, SCAV: {
      get: async (k, t) => { if (!BOOK.test(k)) return kv.get(k, t); const v = await this.bookGet(k); return v == null ? null : t === 'json' ? JSON.parse(v) : v; },
      put: (k, v, o) => BOOK.test(k) ? this.bookPut(k, v, o) : kv.put(k, v, o), delete: k => kv.delete(k) } };
    const turn = this.line.then(() => worker.fetch(new Request(req.url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body }), env));
    this.line = turn.then(() => {}, () => {});
    const r = await turn; return new Response(await r.text(), { status: r.status, headers: { 'Content-Type': 'application/json', 'X-Booked': '1' } });
  }
  open() { return this.ctx.getWebSockets().filter(w => w.readyState === 1); }
  cast(msg, skip) { const m = JSON.stringify(msg); for (const w of this.open()) if (w !== skip) { try { w.send(m); } catch (err) {} } }
  roster() { const out = [], seen = new Set(); let v = 0;
    for (const w of this.open()) { const a = w.deserializeAttachment() || {}; if (!a.n) { v++; continue; } if (!seen.has(a.n)) { seen.add(a.n); out.push(a); } }
    return { list: out, visitors: v }; }
  async dealerOn() {                                  // is the regular dealer on the site? (asked at most every 8 seconds)
    if (Date.now() - (this.dAt || 0) > 8000) { this.dAt = Date.now(); try { this.dOn = (await (await this.env.ROOM.get(this.env.ROOM.idFromName('town')).fetch('https://room/on', { headers: { 'X-On': encodeURIComponent(RULES.dealer) } })).json()).on; } catch (err) {} }
    return !!this.dOn;
  }
  async fetch(req) {
    if (req.headers.get('X-Ver')) return Response.json({ v: SERVER_V });
    const bq = req.headers.get('X-Book'); if (bq) return this.book(bq, req);
    const kq = req.headers.get('X-Kills'); if (kq) return this.kills(kq, req);
    const dq = req.headers.get('X-Daily'); if (dq) return Response.json(await dailyOp(this.ctx.storage, dq, await req.json()));   // only the copy named 'today'
    const cq = req.headers.get('X-Cards'); if (cq) { const b = await req.json(), run = (this.cardq || Promise.resolve()).then(async () => { b.off = await this.dealerOn(); return cardsOp(this.ctx.storage, cq, b); }); this.cardq = run.catch(() => {}); return Response.json(await run); }   // only the copy named 'cards'
    const mq = req.headers.get('X-Mill'); if (mq) { const b = await req.json(), go = (this.millq || Promise.resolve()).then(() => millOp(this.ctx.storage, mq, b)); this.millq = go.catch(() => {}); return Response.json(await go); }   // only the copy named 'mill'
    if (req.headers.get('X-Cast')) { this.cast(await req.json()); return Response.json({ ok: true }); }                            // the town: big moments, from the worker only
    const aq = req.headers.get('X-Air'); if (aq) return Response.json((await this.ctx.storage.get('air:' + aq)) || {});      // how the tower went on that day
    const oq = req.headers.get('X-On'); if (oq) return Response.json({ on: this.ctx.getWebSockets(decodeURIComponent(oq)).length > 0 });      // is this survivor on the site right now?
    const wq = req.headers.get('X-Where'); if (wq) { const w = this.ctx.getWebSockets(decodeURIComponent(wq))[0], a = w && w.deserializeAttachment(); return Response.json({ at: a && a.st !== 'look' && a.x ? [a.x, a.y] : null }); }
    const who = req.headers.get('X-Who') || '';
    const [c, s] = Object.values(new WebSocketPair());
    if (who) for (const w of this.ctx.getWebSockets(who)) { try { w.close(4000, 'playing on another device'); } catch (err) {} }   // one device per survivor
    this.ctx.acceptWebSocket(s, who ? [who] : []);
    const me = { n: who, st: 'look', x: 0, y: 0, h: 0 };
    s.serializeAttachment(me);
    s.send(JSON.stringify({ t: 'all', me: who, ...this.roster() }));
    this.cast(who ? { t: 'p', ...me } : { t: 'v', visitors: this.roster().visitors }, s);
    return new Response(null, { status: 101, webSocket: c });
  }
  async kills(kq, req) {                         // only the copy named 'kills' is asked this
    const S = this.ctx.storage;
    if (kq === 'add') {
      const { who, n, day, best } = await req.json();
      const d = (await S.get('d:' + day)) || {}, got = Math.max(0, Math.min(n, KILLS_PER_DAY - (d[who] || 0)));
      const all = (await S.get('all')) || {}, b = (await S.get('b:' + day)) || {};
      if (got) { d[who] = (d[who] || 0) + got; all[who] = (all[who] || 0) + got; await S.put({ ['d:' + day]: d, all }); }
      if (best > 0) {                              // a streak can't be longer than the kills they've reported today (plus this batch's)
        const cap = Math.min(best, (d[who] || 0) + 3);
        if (cap > (b[who] || 0)) { b[who] = cap; await S.put('b:' + day, b); }
      }
      return Response.json({ ok: true, today: d[who] || 0, got, all: all[who] || 0, best: b[who] || 0 });
    }
    const day = +new URL(req.url).searchParams.get('day') || 0;
    return Response.json({ day, today: (await S.get('d:' + day)) || {}, all: (await S.get('all')) || {}, best: (await S.get('b:' + day)) || {} });
  }
  webSocketMessage(ws, raw) {
    const a = ws.deserializeAttachment() || {}; if (!a.n || typeof raw !== 'string' || raw.length > (raw.startsWith('{"t":"z"') || raw.startsWith('{"t":"tw"') ? 3200 : 320)) return;   // the shared-zombie updates are the only big ones
    let m; try { m = JSON.parse(raw); } catch (err) { return; }
    if (m.t) {                       // group runs and shared zombies: passed on to the player(s) it's for, nothing kept
      if (m.t === 'e') {             // an emote: everyone on the site sees it
        const now = Date.now(), k = EMOTES.includes(m.k) ? m.k : ''; if (k && (a.st === 'look' || now - (a.et || 0) < 700) || !k && !a.e) return;
        a.et = now; a.e = EMOTE_STAY.includes(k) ? k : ''; ws.serializeAttachment(a); this.cast({ t: 'e', n: a.n, k }, ws); return;
      }
      if (m.t === 'og') {            // the church organ: whoever's near enough to be in there with them hears it
        const now = Date.now(); if (a.st === 'look' || !a.x || now - (a.ot || 0) < 1500) return; a.ot = now; ws.serializeAttachment(a); const out = JSON.stringify({ t: 'og', n: a.n });
        for (const u of this.open()) { if (u === ws) continue; const o = u.deserializeAttachment() || {}; if (o.n && o.st !== 'look' && Math.abs(o.x - a.x) < 500 && Math.abs(o.y - a.y) < 420) { try { u.send(out); } catch (err) {} } }
        return;
      }
      if (m.t === 'a') {             // a swing or a shot: whoever's close enough to see it. A picture and nothing more: hits are sent on their own
        const now = Date.now(); if (a.st === 'look' || !a.x || now - (a.wt || 0) < 90) return; a.wt = now; ws.serializeAttachment(a); const q = v => Math.max(-500, Math.min(9000, Math.round(+v) || 0));
        const out = JSON.stringify({ t: 'a', n: a.n, k: [0, 1, 2].includes(m.k) ? m.k : 0, f: m.f ? 1 : 0, v: /^[ns]?[ew]?$/.test(m.v || '') ? m.v || '' : '', x: q(m.x), y: q(m.y), s: /^[a-z]{1,10}$/.test(m.s || '') ? m.s : '', q: m.q ? 1 : 0 });
        for (const w of this.open()) { if (w === ws) continue; const o = w.deserializeAttachment() || {}; if (o.n && o.st !== 'look' && (o.st === 'mill') === (a.st === 'mill') && Math.abs(o.x - a.x) < 320 && Math.abs(o.y - a.y) < 320) { try { w.send(out); } catch (err) {} } }
        return;
      }
      if (m.t === 'f') {             // a line in the water: where the bobber is and how the fight's going, for whoever can see them. Again, only the picture
        const now = Date.now(); if (a.st === 'look' || !a.x || now - (a.ft || 0) < 90 && m.p) return; a.ft = now; ws.serializeAttachment(a); const q = v => Math.max(-500, Math.min(9000, Math.round(+v) || 0)), u = v => Math.max(0, Math.min(1, Math.round((+v || 0) * 100) / 100));
        const out = JSON.stringify({ t: 'f', n: a.n, p: [0, 1, 2, 3, 4].includes(m.p) ? m.p : 0, x: q(m.x), y: q(m.y), l: m.l ? 1 : 0, g: u(m.g), k: u(m.k), u: m.u ? 1 : 0, b: m.b ? 1 : 0, ...(/^[a-z ]{2,24}$/i.test(m.s || '') ? { s: m.s, w: Math.max(0, Math.min(999, +m.w || 0)) } : {}) });
        for (const w of this.open()) { if (w === ws) continue; const o = w.deserializeAttachment() || {}; if (o.n && o.st !== 'look' && (o.st === 'mill') === (a.st === 'mill') && Math.abs(o.x - a.x) < 320 && Math.abs(o.y - a.y) < 320) { try { w.send(out); } catch (err) {} } }
        return;
      }
      if (m.t === 'tw') {            // the radio tower: everyone playing in the lot hears it
        if (!inLot(a) || !m.d || typeof m.d !== 'object') return; const out = JSON.stringify({ t: 'tw', from: a.n, d: m.d });
        for (const w of this.open()) if (w !== ws && inLot(w.deserializeAttachment())) { try { w.send(out); } catch (err) {} }
        if (m.d.k === 'go' || m.d.k === 'wv' || m.d.k === 'end') { const go = (this.airq || Promise.resolve()).then(() => this.air(a.n, m.d)); this.airq = go.catch(() => {}); return go; }
        return;
      }
      if (!LIVE_T.includes(m.t)) return;
      const to = [...new Set((Array.isArray(m.to) ? m.to : [m.to]).filter(n => typeof n === 'string' && n && n !== a.n))].slice(0, 3);
      const out = JSON.stringify(m.d !== undefined ? { t: m.t, from: a.n, d: m.d } : { t: m.t, from: a.n, g: typeof m.g === 'string' ? m.g.slice(0, 40) : '' });
      for (const n of to) for (const w of this.ctx.getWebSockets(n.slice(0, 40))) { try { w.send(out); } catch (err) {} }
      return;
    }
    const num = v => Math.max(0, Math.min(16000, Math.round(+v * 10) / 10 || 0));      // 16000: floors inside buildings are sent as x from 3000 up, 1000 to every ten floors (room for 130)
    a.x = num(m.x); a.y = num(m.y); a.h = m.h ? 1 : 0; a.st = LIVE_ST.includes(m.st) ? m.st : 'look';
    a.g = typeof m.g === 'string' ? m.g.slice(0, 40) : ''; a.dn = m.dn ? 1 : 0; a.pc = m.pc ? 1 : 0; a.q = Math.max(0, Math.min(3, Math.round(+m.q) || 0)); a.ho = m.ho ? 1 : 0; a.cr = Math.max(0, Math.min(99, Math.round(+m.cr) || 0)); a.ac = Math.max(0, Math.min(9, Math.round(+m.ac) || 0)); a.hu = Math.max(0, Math.min(2, Math.round(+m.hu) || 0)); a.am = Math.max(0, Math.min(159, Math.round(+m.am) || 0));      // what's in their arms, and what their hands are doing
      // on a computer: better at running the shared zombies than a phone   // which group they run with (by name), and whether they're down waiting for a teammate
    a.ts = Math.max(0, Math.min(9e14, Math.round(+m.ts) || 0));   // the sender's own clock, so others can replay their walk smoothly
    const vel = v => Math.max(-1500, Math.min(1500, Math.round(+v) || 0)); a.l = Math.max(0, Math.min(250, Math.round(+m.l) || 0)); a.vx = vel(m.vx); a.vy = vel(m.vy);      // how long their news takes to get here, and which way they're going (tenths of a pixel a second)
    ws.serializeAttachment(a);
    // anyone close enough to see them gets every step of it; the rest of town hears five times a second, unless something besides their place changed
    const now = Date.now(), F = this.far || (this.far = new Map()), k = [a.st, a.h, a.g, a.dn, a.q, a.ho, a.pc, a.cr, a.ac, a.hu, a.am >> 5].join(), L = F.get(a.n), all = !L || L.k !== k || now - L.at > 190 || L.x === a.x && L.y === a.y; if (all) F.set(a.n, { k, at: now, x: a.x, y: a.y }); else { L.x = a.x; L.y = a.y; }
    const out = JSON.stringify({ t: 'p', ...a }); for (const w of this.open()) { if (w === ws) continue; if (!all) { const o = w.deserializeAttachment() || {}; if (!o.n || o.st === 'look' || (o.st === 'mill') !== (a.st === 'mill') || Math.abs(o.x - a.x) > 340 || Math.abs(o.y - a.y) > 340) continue; } try { w.send(out); } catch (err) {} }
  }
  async air(who, d) {                              // the tower's book
    const S = this.ctx.storage, now = Date.now(), here = () => [...new Set(this.open().map(w => w.deserializeAttachment()).filter(inLot).map(a => a.n))];
    if (d.k === 'go') { const g = await gameData(this.env), kind = airNight(g.air, g.horde, g.day, now, g.tz); if (kind == null) return; await S.put('air', { by: who, at: now, last: now, w: 0, day: g.day, kind, who: {} }); this.cast({ t: 'twn', on: 1, by: who, kind, w: 0, n: here().length }); return; }
    const R = await S.get('air'); if (!R || R.over) return;
    if (d.k === 'end') { R.over = 1; await S.put('air', R); this.cast({ t: 'twn', on: 0, by: R.by, kind: R.kind, w: R.w, n: here().length }); return; }
    if (d.w !== R.w + 1 || d.w > TW_WAVES || now - R.last < TW_MIN_MS) return; R.w = d.w; R.last = now; for (const n of here()) R.who[n] = (R.who[n] || 0) + 1; const won = R.w === TW_WAVES; if (won) R.over = 1; await S.put('air', R);
    const held = Object.keys(R.who).filter(n => R.who[n] >= TW_STAY), news = {};
    if (R.kind === 'signal' || R.kind === 'supply') {      // the camp gets the best run of the night, not the sum of them
      const D = (await S.get('air:' + R.day)) || {}, q = D[R.kind] || { w: 0, who: {} }; q.w = Math.max(q.w, R.w); for (const n of Object.keys(R.who)) q.who[n] = Math.max(q.who[n] || 0, R.who[n]); if (won) q.won = [...new Set([...(q.won || []), ...held])]; D[R.kind] = q; await S.put('air:' + R.day, D);
    }
    if (won && R.kind !== 'test') for (const n of held) { try { const r = await cardsAsk(this.env, 'air', { day: R.day, who: n, n: TW_TOK, item: R.kind === 'signal' ? 'koak' : '' }); if (r.paid || r.got) news[n] = [r.paid, r.got]; } catch (err) {} }
    this.cast({ t: 'twn', on: won ? 0 : 1, won: won ? 1 : 0, by: R.by, kind: R.kind, w: R.w, n: here().length, ...(won ? { held, news } : {}) });
  }
  webSocketClose(ws, code) { this.gone(ws, code); }
  webSocketError(ws) { this.gone(ws, 0); }
  gone(ws, code) {
    const a = ws.deserializeAttachment() || {};
    if (a.n) { if (code !== 4000 && !this.open().some(w => w !== ws && (w.deserializeAttachment() || {}).n === a.n)) this.cast({ t: 'bye', n: a.n }, ws); }
    else this.cast({ t: 'v', visitors: this.roster().visitors - (ws.readyState === 1 ? 1 : 0) }, ws);
  }
}
