"""Oakhaven nightly update.

Runs once a night (GitHub Actions does it for you) and moves the world forward exactly one day:
  1. counts the vote on the newest Reel (one vote per account, their latest comment counts)
  2. sends out today's run or mission and rolls for injuries and deaths
  3. heals survivors whose injuries are over
  4. adds new survivors from join comments (Claude reads them), up to a daily cap
  5. updates the follower count, advances the day, and writes data.json plus report.md (a recap to narrate from)
  5b. keeps the stockpile: everyone eats and drinks, runs bring loot home, ammo gets spent, the fence wears down
  6. moves the power project along: runs bring back fuel and parts, new arrivals bring skills, generators come back on
  7. sets tomorrow's vote: picks three places the squad could go and has Claude word the question

Secrets it reads from the environment (set them in GitHub under Settings > Secrets and variables > Actions):
  IG_TOKEN               Instagram access token from "API setup with Instagram login"  (optional: skipped if missing)
  ANTHROPIC_API_KEY      for reading join comments                                         (optional: skipped if missing)
Options:
  DRY_RUN=1              print what would happen, change nothing
"""
import os, re, json, math, random, time
from datetime import datetime, timezone
from collections import Counter

# ---------------------------------------------------------------- settings you might want to change
DATA_FILE = "data.json"
REPORT_FILE = "report.md"
IG_ACCOUNT_ID = os.environ.get("IG_USER_ID") or "17841422748770654"   # @surviveoakhaven's Instagram account ID, shown on the Meta app page
MODEL = os.environ.get("CLAUDE_MODEL", "claude-haiku-5-5")
MAX_NEW_PER_DAY = 25          # pacing: at most this many new survivors move in per day; the rest wait in line
BUDDY_PACK = {"Food": 6, "Water": 6}   # someone who joins "with @a_survivor" arrives with a full pack, and the two become buddies
BUDDY_RISK = 0.7                        # buddies on the same outing cover each other: injury and death odds x0.7 for both
# camp jobs: everyone who spends the day at the laundromat (not out on the vote's run, not on a mission, not hurt) works their job,
# so a bigger camp feeds itself better. role -> (item, amount each, why)
CAMP_JOBS = {"Farmer": ("Food", 3, "the farm plots"), "Scout": ("Food", 1, "snares and hunting"), "Scavenger": ("Food", 1, "foraging the block"),
             "Engineer": ("Water", 2, "pipe taps and filters")}
RAIN_CATCH_PER = 4           # rain catchers on every roof and gutter: +1 water for every this many survivors in camp, once an engineer has set them up
RAIN_CATCH_SKY = {"rain": 2, "storm": 2, "snow": 0.5}   # how the night's sky changes the catch (anything else: x1)
CHEF_STRETCH = 0.1          # a chef at home stretches every meal: this share of the camp's food comes back
PACK = {"Food": 2, "Water": 2}  # what each new survivor carries in; counted the next night, when they start eating
ROLES = ["Scavenger", "Medic", "EMT", "Scout", "Sharpshooter", "Gunsmith", "Farmer", "Builder", "Radio Operator", "Mechanic", "Guard", "Cook", "Engineer"]
ACTS_AS = {"EMT": "Medic", "Soldier": "Guard", "Truck Driver": "Mechanic", "Computer Scientist": "Engineer"}     # roles that do another role's job in the game: an EMT patches people up like a medic
SHINY_TITLE = {"brook trout": "Violet brook trout", "brown trout": "Teal brown trout", "smallmouth bass": "Golden smallmouth bass", "northern pike": "Fire-red pike", "lake trout": "Sapphire lake trout", "salmon": "Ruby salmon", "herring": "Emerald herring", "haddock": "Amethyst haddock", "cod": "Copper cod", "halibut": "Ghost halibut",
               "mackerel": "Gold mackerel", "sea bass": "Electric blue sea bass", "striper": "Violet striped bass", "scup": "Rose scup", "summer flounder": "Calico flounder",
               "bluefish": "Emerald bluefish", "black drum": "Crimson black drum", "bluegill": "Gold bluegill", "largemouth bass": "Albino largemouth bass", "catfish": "Albino catfish",
               "yellow perch": "Blue yellow perch", "crappie": "Golden crappie", "common carp": "Koi carp"}

def role_of(s):
    r = s.get("role", "")
    return ACTS_AS.get(r, r)

# chance of an injury / a death for each person on an outing, by difficulty
RISK = {"easy": (0.06, 0.005), "medium": (0.12, 0.02), "hard": (0.20, 0.05), "deadly": (0.30, 0.12)}
SQUAD_SIZE = {"easy": 1, "medium": 3, "hard": 4, "deadly": 6}
INJURY_DAYS = {"easy": (2, 3), "medium": (2, 4), "hard": (3, 5), "deadly": (4, 6)}
MISSION_DAYS = {"easy": 2, "medium": 3, "hard": 5, "deadly": 7}   # missions take several nights of work
INJURIES = ["a twisted ankle", "a deep cut from broken glass", "cracked ribs", "a bad fall", "a concussion", "burned hands", "a dislocated shoulder"]
DEATHS = ["Pulled down by the horde at the {p}.", "Bitten covering the squad's retreat from the {p}.",
          "Went back for a dropped bag at the {p} and never came out.", "Cornered in the dark at the {p}.",
          "Held the door at the {p} so the others could get out."]

DRY = os.environ.get("DRY_RUN") == "1"


def log(*a):
    print(*a, flush=True)


# ---------------------------------------------------------------- Instagram
def ig_base():
    """Instagram-login tokens (they start with IG) talk to graph.instagram.com; business tokens (EAA...) talk to graph.facebook.com."""
    if os.environ.get("IG_GRAPH"):
        return os.environ["IG_GRAPH"].rstrip("/")
    return "https://graph.instagram.com/v25.0" if os.environ["IG_TOKEN"].strip().startswith("IG") else "https://graph.facebook.com/v25.0"


def ig_get(url, **params):
    import requests
    params["access_token"] = os.environ["IG_TOKEN"].strip()
    r = requests.get(url, params=params, timeout=30)
    if r.status_code != 200:   # show Meta's own explanation, never the token
        try:
            err = r.json().get("error", {})
        except ValueError:
            err = {}
        raise RuntimeError(f"Instagram API error {r.status_code} on {url.split('?')[0]}: {err.get('message', 'no message')} (type {err.get('type')}, code {err.get('code')})")
    return r.json()


def fetch_instagram(since=None):
    """Follower count, the day's vote Reel, and every comment left since the last run on ANY recent post.
    Extra posts (a story video, a spotlight) don't hide the vote: people comment wherever they like.
    Returns None if no Instagram credentials are set."""
    if not os.environ.get("IG_TOKEN"):
        log("No IG_TOKEN set: skipping Instagram (no vote count, no new survivors).")
        return None
    GRAPH = ig_base()
    uid = "me" if "graph.instagram.com" in GRAPH else IG_ACCOUNT_ID
    log(f"Instagram API: {GRAPH.split('//')[1]} as {uid}")
    followers = ig_get(f"{GRAPH}/{uid}", fields="followers_count")["followers_count"]
    media = ig_get(f"{GRAPH}/{uid}/media", fields="id,caption,media_type,media_product_type,permalink,timestamp", limit=15)["data"]
    if not media:
        log("No posts yet.")
        return {"followers": followers, "reel": None, "comments": []}
    since = since or time.time() - 36 * 3600
    stamp = lambda t: datetime.strptime(t[:19], "%Y-%m-%dT%H:%M:%S").replace(tzinfo=timezone.utc).timestamp()
    recent = [m for m in media if stamp(m["timestamp"]) > time.time() - 72 * 3600] or media[:1]
    # the vote Reel: the newest recent post that asks for a pick; otherwise just the newest Reel
    reels = [m for m in media if m.get("media_product_type") == "REELS" or m.get("media_type") in ("VIDEO", "REELS")]
    reel = next((m for m in recent if "comment your pick" in (m.get("caption") or "").lower()), reels[0] if reels else media[0])
    comments = []
    for m in recent:
        url, params = f"{GRAPH}/{m['id']}/comments", {"fields": "username,text,timestamp,like_count,replies{username,text,timestamp,like_count}", "limit": 50}
        while url:
            page = ig_get(url, **params)
            for c in page.get("data", []):          # replies count too: people change their vote, or give their name, in a reply
                for x in [c] + (c.get("replies") or {}).get("data", []):
                    if x.get("username") and stamp(x.get("timestamp", "1970-01-01T00:00:00")) > since:
                        comments.append({"username": x["username"], "text": x.get("text") or "", "timestamp": x.get("timestamp") or "", "likes": x.get("like_count") or 0})
            url, params = page.get("paging", {}).get("next"), {}
    comments.sort(key=lambda c: c.get("timestamp", ""))
    log(f"Instagram: {followers} followers, {len(comments)} comments on {len(recent)} recent post(s); vote Reel {reel['permalink']}")
    return {"followers": followers, "reel": reel, "comments": comments}


# ---------------------------------------------------------------- 1b. story questions: let an NPC in (YES/NO), name the dog
YES_RE = re.compile(r"\b(yes|yeah|yep|yup|let him in|open the gate|trust him)\b", re.I)
NO_RE = re.compile(r"\b(no(?! idea| clue)|nope|nah|keep him out|don'?t trust|leave him|shut the gate|turn him away)\b", re.I)
ARM_RE = re.compile(r"\b(arms?|sleeves?|roll (it|that) up|check (him|his))\b", re.I)   # "show us your arm first": its own answer, ahead of yes/no
NAME_RE = [re.compile(p, re.I) for p in (
    r"\b(?:name (?:him|her|it|the dog|that dog|the pup|our dog)|call (?:him|her|it|the dog))\s*[:\-]?\s*['\"]?([a-z][a-z'\-]{1,14})",
    r"\bdog(?:'s name)?\s*(?:is|should be|named|=|:|-)\s*['\"]?([a-z][a-z'\-]{1,14})",
    r"(?:🐶|🐕|🐾)\s*['\"]?([a-z][a-z'\-]{1,14})",
    r"\b([a-z][a-z'\-]{1,14})\s+(?:for|as) the dog\b")]
NOT_NAMES = {"him", "her", "it", "the", "a", "an", "dog", "should", "be", "is", "yes", "no", "something", "after", "maybe"}


def story_questions(data, comments, new_day):
    """Elias at the gate: the comments decide YES (let him in) or NO. The dog: the most-liked name in the comments."""
    lines, latest = [], {}
    for c in comments:                                    # one voice per person: their last word counts
        latest[c["username"]] = c
    for n in data.get("npcs", []):
        if n.get("status") != "gate" or new_day - 1 < n.get("from_day", 0):
            continue
        yes = no = arm = 0
        asked = not n.get("shown_arm")                    # until he has shown it, "show your arm" is an answer of its own
        for c in latest.values():
            t = c.get("text") or ""
            if asked and ARM_RE.search(t):
                arm += 1; continue
            y, nn = bool(YES_RE.search(t)), bool(NO_RE.search(t))
            if y != nn:
                yes, no = yes + y, no + nn
        call = str(n.pop("call", "") or "").lower()       # Sam can call the arm route himself ("arm"); the real counts still show
        if asked and (arm > max(yes, no) or call == "arm"):
            n["shown_arm"] = {"day": new_day, "yes": yes, "no": no, "arm": arm}
            lines.append(f"**{n['name']}:** SHOW YOUR ARM {arm}, YES {yes}, NO {no}. Reyes made him roll up the left sleeve, all the way, under the floodlight. "
                         "The arm is burned from wrist to shoulder. Old burns, healed ugly. No bite. "
                         "*\"House fire. First week. I went into the Tedeschi place after them. Didn't figure anyone needed to see that.\"* "
                         "He rolled the sleeve back down and buttoned his collar. He waits at the gate one more night. **He showed you. LET HIM IN? Comment YES or NO.**")
            continue
        if yes == no:
            lines.append(f"**{n['name']}:** YES {yes}, NO {no}. Nobody could decide. He waits at the gate another night.")
            continue
        n["status"] = "inside" if yes > no else "outside"
        n["decided"] = {"day": new_day, "yes": yes, "no": no, **({"arm": arm} if asked else {})}
        hd = (data.get("horde") or {}).get("day")
        if yes < no and hd and hd >= new_day - 1:             # turned away: on the next horde night, the northeast floodlight goes dark (see horde_night)
            n["cut_light"] = {"horde_day": hd, "lamp": 1}
        lines.append(f"**{n['name']}:** YES {yes}, NO {no}. " + ("The gate opened. He sleeps inside the fence tonight." if yes > no else
                     "The gate stays shut. He doesn't leave. He sets up across the road, where he can see the fence."))
    dog = data.get("dog")
    if dog and not dog.get("name") and not dog.get("poll") and new_day - 1 >= dog.get("from_day", 0):   # "poll": Sam is naming it by Instagram poll
        votes = {}
        for c in comments:
            for rx in NAME_RE:
                m = rx.search(c.get("text") or "")
                if m and m.group(1).lower() not in NOT_NAMES:
                    nm = m.group(1).strip("'-").capitalize()
                    v = votes.setdefault(nm, [0, 0]); v[0] += 1 + (c.get("likes") or 0); v[1] += 1
                    break
        if votes:
            best = max(votes.items(), key=lambda kv: (kv[1][0], kv[1][1]))
            dog["name"] = best[0]; dog["named_day"] = new_day
            others = ", ".join(f"{k} {v[0]}" for k, v in sorted(votes.items(), key=lambda kv: -kv[1][0])[:5])
            lines.append(f"**The dog:** named **{best[0]}** ({others}; a name scores its comments plus their likes).")
    return lines


# ---------------------------------------------------------------- 1. the vote
def count_vote(data, comments):
    vote = data.get("vote") or {}
    options = [o[0].upper() for o in vote.get("opts", [])]
    if not options:
        return None, {}
    # each option can also be voted with its emoji (💊 for PHARMACY); variation selectors are ignored so ✈ and ✈️ both count
    plain = lambda t: t.replace("\ufe0f", "")
    emojis = {}
    for o in vote["opts"]:
        e = o[4] if len(o) > 4 and o[4] else EMOJI.get(o[3] if len(o) > 3 else o[0].lower()) or EMOJI.get(o[0].lower())
        if e:
            emojis[o[0].upper()] = plain(e)
    ballots, named = {}, {}
    owner = str(data.get("handle", "")).lstrip("@").lower()
    for c in comments:
        if c["username"].lower() == owner:                 # your own replies on the Reel don't count as votes
            continue
        raw = c.get("text") or ""
        text = " " + re.sub(r"[^A-Z0-9 ]", " ", raw.upper()) + " "
        at = {}
        for o in options:                                  # where in the comment each option is named, by word or by emoji
            word = lambda w: "(?:SHOP|STORE)" if w in ("SHOP", "STORE") else re.escape(w[:-1]) + "S?" if w.endswith("S") and len(w) > 3 else re.escape(w)
            pat = r"\s*".join(word(w) for w in o.split())   # "storage unit", "gun store", "gunshop" and "watertower" all count
            m = re.search(rf"(?<![A-Z]){pat}(?![A-Z])", text)
            spots = [m.start()] if m else []
            if o in emojis and emojis[o] in plain(raw):
                spots.append(plain(raw).index(emojis[o]))
            if spots:
                at[o] = min(spots)
        if at:
            who = c["username"].lower()
            ballots[who] = min(at, key=at.get)             # the first place named is the vote; later comments overwrite earlier ones
            named[who] = set(at)                           # "HANGAR, and send a few to the FARM" asks for two groups: one to each
    tally = Counter(ballots.values())
    for o in vote["opts"]:
        o[1] = tally.get(o[0].upper(), 0)
    top = tally.most_common()
    winner = top[0][0] if top and (len(top) == 1 or top[0][1] > top[1][1]) else None   # a tie means no winner
    support = Counter(o for picks in named.values() if len(picks) > 1 for o in picks)   # only people who asked for two places
    return winner, dict(tally), dict(support), len(ballots)


# A second group: when enough people name two places in one comment ("HANGAR, and send a few to the FARM"),
# a separate group goes to the most-asked-for other place the same day. A plain vote for the runner-up doesn't count toward it. It only goes to a run, never starts a multi-night mission, and only if the camp can spare people.
SPLIT_MIN, SPLIT_SHARE, SPLIT_SPARE = 3, .15, 10       # at least 3 people and 15% of voters asking; at least 10 fit to go out


def second_group(data, winner, support, voters, keys):
    if not winner or not support:
        return None
    need = max(SPLIT_MIN, -(-voters * SPLIT_SHARE // 1))
    for word, n in sorted(support.items(), key=lambda kv: -kv[1]):
        if word == winner or n < need:
            continue
        t = find_target(data, keys.get(word, word))
        if t and t[0] == "run":
            return {"word": word, "support": n, "need": int(need)}
    return None


# ---------------------------------------------------------------- 2. today's outing, injuries and deaths
def find_target(data, word):
    """Match a vote word like HOSPITAL to a run or mission."""
    if not word:
        return None
    w = word.lower()
    for m in data.get("missions", []):
        if m.get("status") == "done":
            continue
        name = (m.get("poi") or m.get("name") or "").lower()
        if w == name or w in name.split():
            return ("mission", m)
    for r in data.get("runs", []):
        if w == r["dest"].lower() or w in r["dest"].lower():
            return ("run", r)
    return None


def place_name(kind, item):
    if kind == "mission":
        return item.get("name") or item.get("poi", "mission").replace("_", " ").title()
    return item.get("place") or item["dest"].replace("_", " ").title()


def mission_crew(data):
    """Names of the squad working inside an active multi-night mission: they're busy, so votes and small runs send other people."""
    m = next((m for m in data.get("missions", []) if m.get("status") == "active"), None)
    return set(m.get("squad", [])) if m else set()


def trips(s):
    """How much someone has been out: voted runs and missions count full, small daytime runs count half."""
    return s.get("outings", 0) + 0.5 * s.get("day_outings", 0)


def pick_squad(data, kind, item, rng, busy=(), at_least=1):
    # Sam's note: "make sure Connor goes on tomorrow's outing" (data.json send_next: [{"day": D, "name": ...}]).
    # Asked for by name, so a daytime run that day doesn't keep them home (only a multi-night mission does).
    asked = [x["name"] for x in data.get("send_next") or [] if x.get("day") == data["day"] and x.get("name")]
    busy = set(busy) - (set(asked) - mission_crew(data))
    fixed_names = list(item.get("squad", []))
    living = [s for s in data["survivors"] if s.get("status") not in ("dead", "injured", "away") and s.get("joined", 1) <= data["day"] and s["name"] not in busy
              and (not s.get("hold") or s["name"] in fixed_names or s["name"] in asked)]     # "hold": kept off ordinary outings until their story
    by_name = {s["name"]: s for s in living}
    for n in asked:
        if n not in fixed_names: fixed_names.append(n)
    if kind == "run" and "Sam" in fixed_names and not item.get("sam") and len(living) > 1:
        fixed_names.remove("Sam")                             # Sam doesn't lead every ordinary run any more: he goes into the rotation like
                                                              # everyone else (fewest outings first). A run or mission with "sam": true keeps him.
    squad = [by_name[n] for n in fixed_names if n in by_name]
    want = max(at_least, SQUAD_SIZE.get(item.get("difficulty", "medium"), 2))
    if kind == "run" and item.get("squad") == ["Sam"] and len(living) == 1:
        want = 1
    rest = [s for s in living if s not in squad]
    rng.shuffle(rest)
    rest.sort(key=trips)                                   # spread the work: people who've been out least go first
    roles_have = {role_of(s) for s in squad}
    for need in ("Medic", "Sharpshooter"):                 # on hard and deadly outings, try to bring a medic and a shooter
        if item.get("difficulty") in ("hard", "deadly") and need not in roles_have:
            pro = next((s for s in rest if role_of(s) == need), None)
            if pro and len(squad) < want:
                squad.append(pro); rest.remove(pro); roles_have.add(need)
    while len(squad) < want and rest:
        squad.append(rest.pop(0))
    # buddies go out together when they can: one swap, for the last person picked who isn't there for their role or their own buddy
    fixed = set(fixed_names)
    for s in list(squad):
        pal = next((r for r in rest if r["name"] in s.get("buddies", [])), None)
        if not pal or any(m["name"] in s.get("buddies", []) for m in squad):
            continue
        out = next((m for m in reversed(squad) if m is not s and m["name"] not in fixed and not m.get("buddies")
                    and not (item.get("difficulty") in ("hard", "deadly") and role_of(m) in ("Medic", "Sharpshooter"))), None)
        if out:
            squad[squad.index(out)] = pal; rest.remove(pal); rest.append(out)
            break
    return squad


def has_gear(s, kind):
    return any(g.get("kind") == kind for g in s.get("gear", []))


def gear_odds(s, die, inj):
    """Gear found in the daily spotlight posts: armor takes the edge off injuries and deaths, a melee weapon helps a little."""
    if has_gear(s, "armor"):
        die *= .6; inj *= .6
    if has_gear(s, "weapon"):
        die *= .85; inj *= .9
    return die, inj


def resolve_outing(data, kind, item, rng, busy=(), at_least=1):
    first = not item.get("done_day")
    diff = item.get("difficulty", "medium")
    place = place_name(kind, item)
    squad = pick_squad(data, kind, item, rng, busy, at_least)
    if not squad:
        return {"target": place, "key": item.get("dest") or item.get("poi"), "first": first, "kind": kind, "difficulty": diff, "squad": [], "results": [], "note": "Nobody was fit to go."}
    roles = {role_of(s) for s in squad}
    inj, die = item.get("risk") or RISK.get(diff, RISK["medium"])   # a run or mission can set its own [injury, death] odds in data.json
    if "Medic" in roles:
        die *= 0.5; inj *= 0.85
    if "Sharpshooter" in roles:
        die *= 0.75; inj *= 0.75
    if "Decoy" in roles:                                      # he breaks in the middle of the street; every zombie on the block turns to watch
        inj *= 0.8
    if stock_get(data, "Ammo") < AMMO_USE.get(diff, 6):       # out of bullets: everything is more dangerous
        die *= 1.5; inj *= 1.4
    if data.get("hungry_days", 0) > 0:                        # weak from hunger
        inj *= 1.3
    if has_feat(data, "antenna"):                             # milestone: other camps radio in what's on the road
        inj *= 0.85
    if has_feat(data, "workshop"):                            # milestone: every blade sharpened, every pack mended
        die *= 0.8
    if has_feat(data, "truck") and diff in ("hard", "deadly"):   # milestone: Hudson's truck gets them in and out fast
        die *= 0.8; inj *= 0.8
    results = []
    for s in squad:
        s["outings"] = s.get("outings", 0) + 1
        roll = rng.random()
        die_s, inj_s = gear_odds(s, die, inj)
        if role_of(s) == "Decoy":                             # ...which is great for everyone except the decoy
            inj_s *= 1.25
        if any(m["name"] in s.get("buddies", []) for m in squad):      # a buddy on the same outing watches their back
            die_s *= BUDDY_RISK; inj_s *= BUDDY_RISK
        if has_feat(data, "training") and s["outings"] <= 3:           # milestone: rookies have been drilled before their first runs
            inj_s *= 0.75
        night = item.get("days_done", 0) + 1 if kind == "mission" else 1
        fate = next((f for f in item.get("fates") or [] if f.get("name") == s["name"] and f.get("night", 1) == night), None)
        if fate:                                            # a story outcome Sam set ahead of time (data.json mission "fates": [{name, night, outcome, cause}])
            if fate.get("outcome") == "dead":
                s.update(status="dead", died_day=data["day"], died_at=place, cause=fate.get("cause") or rng.choice(DEATHS).format(p=place))
                if fate.get("last_words"): s["last_words"] = fate["last_words"]          # what they said at the end, for the card and the Reel
                heir = next((x for x in data["survivors"] if x["name"] == fate.get("gear_to") and x.get("status") != "dead"), None)
                passed = []
                if heir:                                                                  # their weapons go to whoever Sam named
                    for g in [x for x in s.get("gear", []) if x.get("kind") == "weapon"]:
                        gear_in(data, heir, g, []); passed.append(g["name"].lower())
                    s["gear"] = [x for x in s.get("gear", []) if x.get("kind") != "weapon"]
                results.append({"name": s["name"], "ig": s.get("ig", ""), "outcome": "dead", "detail": s["cause"].rstrip(".") + "." + (f" {heir['name']} takes the {' and '.join(passed)}." if passed else "")})
            else:
                results.append({"name": s["name"], "ig": s.get("ig", ""), "outcome": "ok"})
            continue
        if item.get("fates") or item.get("no_deaths"):    # on a mission with a set outcome, nobody else dies by chance
            die_s = 0
        if roll < die_s and not s.get("protected"):
            s.update(status="dead", died_day=data["day"], died_at=place, cause=rng.choice(DEATHS).format(p=place))
            results.append({"name": s["name"], "ig": s.get("ig", ""), "outcome": "dead", "detail": s["cause"]})
        elif roll < die_s + inj_s:       # an injury; a protected character (Sam) who rolls death gets the worst injury instead
            lo, hi = INJURY_DAYS.get(diff, (2, 4))
            days = sick_days(data, rng.randint(lo, hi) + (2 if roll < die_s else 0))
            s.update(status="injured", injury=rng.choice(INJURIES), injured_until=data["day"] + days, injured_on=data["day"])
            results.append({"name": s["name"], "ig": s.get("ig", ""), "outcome": "injured", "detail": f"{s['injury']}, out until Day {s['injured_until']}"})
        else:
            results.append({"name": s["name"], "ig": s.get("ig", ""), "outcome": "ok"})
    # progress
    if kind == "run":
        item["done_day"] = data["day"]
        item["last_squad"] = [s["name"] for s in squad]     # remembered for the record, but a return trip picks a fresh crew
        item.pop("squad", None)
    else:
        item["days"] = item.get("days") or MISSION_DAYS.get(diff, 3)
        item["days_done"] = item.get("days_done", 0) + 1
        item["squad"] = [s["name"] for s in squad if s.get("status") not in ("dead", "injured")]   # the same crew goes back in tomorrow
        item["status"] = "done" if item["days_done"] >= item["days"] else "active"
    return {"target": place, "key": item.get("dest") or item.get("poi"), "first": first, "kind": kind, "difficulty": diff, "squad": [s["name"] for s in squad], "results": results,
            "mission_status": item.get("status") if kind == "mission" else None}


def todays_outing(data, winner, rng, second=None, day_crew=()):
    # 1) anything planned by hand in data.json "outings"; 2) an active multi-day mission; 3) the vote winner; 4) the next run
    planned = data.pop("outings", None) or []
    targets = []
    for o in planned:
        t = find_target(data, o.get("target", ""))
        if t:
            if o.get("squad"):
                t[1]["squad"] = o["squad"]
            targets.append(t)
    if not targets:
        active = next((m for m in data.get("missions", []) if m.get("status") == "active"), None)
        if active:
            targets.append(("mission", active))
        t = find_target(data, winner)
        if t and (not active or t[0] == "run"):       # a mission in progress doesn't stop the vote: a small group goes out too
            targets.append(t)
        t2 = find_target(data, second) if second and targets else None
        fit = [s for s in data["survivors"] if s.get("status") not in ("dead", "injured", "away") and s.get("joined", 1) <= data["day"]]
        if t2 and t2[0] == "run" and all(t2[1] is not it for _, it in targets) and len(fit) - len(mission_crew(data)) >= SPLIT_SPARE:
            targets.append(t2 + ("second",))
    if not targets and data.get("runs"):
        runs = data["runs"]
        fresh = [r for r in runs if not r.get("done_day")]
        nxt = fresh[0] if fresh else min(runs, key=lambda r: r.get("done_day", 0))
        targets.append(("run", nxt))
    out = []
    for k, it, *tag in targets:
        busy = {n for o in out for n in o["squad"]} | set(day_crew)   # nobody goes out twice in one day (small runs included)
        o = resolve_outing(data, k, it, rng, busy, 2 if tag else 1)     # a second group is never one person alone
        if tag:
            o["second"] = True
        out.append(o)
    return out


# ---------------------------------------------------------------- 3. healing
def heal(data, new_day):
    healed = []
    for s in data["survivors"]:
        if s.get("status") == "injured" and s.get("injured_until", 0) <= new_day:
            for k in ("status", "injury", "injured_until", "injured_on"):
                s.pop(k, None)
            healed.append(s["name"])
    return healed


# ---------------------------------------------------------------- 3b. story beats planned ahead
# data.json "schedule" holds beats that fire on a given day, e.g.
#   {"on_day": 4, "do": "scout", "who": "Tanny", "role": "Scout", "until": 5, "note": "...", "back": "...", "talk": ["..."]}
#   {"on_day": 5, "do": "horde_warning", "horde_day": 7, "note": "..."}
#   {"on_day": 4, "do": "broadcast", "text": "..."}            (a message on the radio for the site to show)
def run_schedule(data, new_day, rng):
    news, keep = [], []
    for ev in data.get("schedule", []):
        if ev.get("on_day", 0) > new_day:
            keep.append(ev)
            continue
        do = ev.get("do")
        if ev.get("broadcast"):
            data["broadcast"] = {"day": new_day, "from": ev.get("from", "Unknown"), "text": ev["broadcast"]}
        if do == "broadcast":
            data["broadcast"] = {"day": new_day, "from": ev.get("from", "Unknown"), "text": ev.get("text", "")}
        elif do == "scout":
            fit = [s for s in data["survivors"] if s.get("status") not in ("dead", "injured", "away") and s.get("joined", 1) <= new_day]
            s = next((s for s in fit if s["name"] == ev.get("who")), None) \
                or next((s for s in fit if s.get("role") == ev.get("role", "Scout") and not s.get("protected")), None) \
                or next((s for s in sorted(fit, key=trips) if not s.get("protected")), None)
            if not s:
                news.append("Nobody was fit to go scouting.")
                continue
            s.update(status="away", away_until=ev.get("until", new_day + 1), away_note=ev.get("note", "Out scouting"),
                     away_back=ev.get("back", ""), away_talk=ev.get("talk", []))
            news.append(f"{s['name']} left alone: {s['away_note']}. Back Day {s['away_until']}.")
        elif do == "unlock":                         # new kinds of dead join the map: runners, dock brutes, soldiers...
            have = data.setdefault("zombie_types", ["walker"])
            have += [z for z in ev.get("zombies", []) if z not in have]
            if ev.get("note"):
                news.append(ev["note"])
        elif do == "ballot":
            data["ballot"] = {"day": new_day, "keys": ev.get("keys", [])}
            if ev.get("note"):
                news.append(ev["note"])
        elif do == "horde_warning":
            if not data.get("horde"):
                data["horde"] = {"day": ev.get("horde_day", new_day + 2), "week": 1}
            news.append(ev.get("note") or f"A horde is coming. It reaches Oakhaven on Day {data['horde']['day']}.")
    data["schedule"] = keep
    return news


def scout_trips(data, new_day, rng, outings):
    """A side trip planned in data.json "schedule" ({"do": "trip", ...}): a few random people who weren't on today's run
    walk out somewhere, bring a little back, and report what's still there. Goes in before the stockpile is counted."""
    busy = {n for o in outings for n in o.get("squad", [])}
    news, keep = [], []
    for ev in data.get("schedule", []):
        if ev.get("do") != "trip" or ev.get("on_day", 0) > new_day:
            keep.append(ev)
            continue
        fit = [s for s in data["survivors"] if s.get("status") not in ("dead", "injured", "away") and s.get("joined", 1) <= data["day"]
               and not s.get("protected") and s["name"] not in busy and s["name"] not in ev.get("exclude", [])]
        crew = rng.sample(fit, min(ev.get("count", 2), len(fit)))
        if not crew:
            news.append(f"Nobody was free to go to {ev.get('place', 'scout')}.")
            continue
        names = " and ".join(s["name"] for s in crew)
        got = {}
        for item, (lo, hi) in (ev.get("gain") or {}).items():
            got[item] = rng.randint(lo, hi)
            data.setdefault("camp_bonus", []).append({"item": item, "amt": got[item], "why": ev.get("why", "scouts")})
        for s in crew:
            s["outings"] = s.get("outings", 0) + 1
        what = " and ".join(f"+{v} {UNITS.get(k, k.lower())}" for k, v in got.items()) or "nothing"
        news.append(f"{names} {ev.get('went', 'went scouting')} and came back with {what}.")
        for r in data.get("runs", []):            # the place now counts as visited, so small runs can go there
            if ev.get("dest") and r["dest"] == ev["dest"]:
                r.setdefault("scouted", new_day - 1)
        news += [r.replace("{crew}", names).replace("{a}", crew[0]["name"]).replace("{b}", crew[-1]["name"]) for r in ev.get("report", [])]
    data["schedule"] = keep
    return news


def come_home(data, new_day):
    back = []
    for s in data["survivors"]:
        if s.get("status") == "away" and s.get("away_until", 0) <= new_day:
            back.append(f"{s['name']} made it back. {s.get('away_back', '')}".strip())
            hurt = s.pop("away_hurt", None)       # {"injury": "...", "until": N}: hurt on the road, still healing when they get home
            for k in ("status", "away_until", "away_note", "away_back", "away_talk", "away_with"):
                s.pop(k, None)
            if hurt:
                s.update(status="injured", injury=hurt.get("injury", "hurt on the road"), injured_until=hurt.get("until", new_day + 2), injured_on=new_day)
    return back


# ---------------------------------------------------------------- 3c. horde nights
# Once a week the dead come all at once. The fence, the ammo and the people standing at the wire decide how it goes.
AIR_DEFENSE, AIR_FULL, AIR_SUPPLY = 4, 20, 10          # the radio tower: defense for each wave held on Signal Night (all five: AIR_FULL), rations of food and of water for each wave on a Supply Call


def air_night(data, notes, day):
    """How the radio tower went on the day that's closing (the server keeps the book). Signal Night's defense waits in data.json "signal" for the
    horde the next morning; a Supply Call's rations are returned for the stockpile. Never pays the same day twice."""
    T = data.get("tower_defense") or {}
    if not T or day < T.get("from_day", 0) or T.get("paid", 0) >= day: return {}
    try:
        import requests
        r = requests.get(f"{SCAV_API}/air", params={"day": day}, timeout=20); r.raise_for_status(); j = r.json()
    except Exception as e:
        log(f"!! radio tower unavailable: {e}")
        if (data.get("horde") or {}).get("day") == day + 1: notes.append("!! SIGNAL NIGHT NOT COUNTED (the server didn't answer). Tell Claude before the next nightly.")
        return {}
    T["paid"] = day; got = {}
    names = lambda q: ", ".join(sorted(q.get("who") or {}, key=lambda n: (-q["who"][n], n))) or "nobody"
    S = j.get("signal")
    if S and S.get("w"):
        w = max(0, min(5, int(S["w"]))); n = AIR_FULL if w == 5 else AIR_DEFENSE * w
        data["signal"] = {"day": day, "horde_day": day + 1, "defense": n, "w": w, "who": sorted(S.get("who") or {}), "won": S.get("won") or []}
        notes.append(f"Signal Night at the radio tower: {w} of 5 waves held, +{n} defense against the horde. There: {names(S)}." + (f" Earned the KOAK jacket: {', '.join(S['won'])}." if S.get("won") else ""))
    Q = j.get("supply")
    if Q and Q.get("w"):
        w = max(0, min(5, int(Q["w"]))); got = {"Food": AIR_SUPPLY * w, "Water": AIR_SUPPLY * w}
        notes.append(f"Supply Call at the radio tower: {w} of 5 waves held, and somebody answered: +{got['Food']} food and +{got['Water']} water. There: {names(Q)}.")
    return got


def horde_night(data, rng, day):
    h = data.get("horde")
    if not h or h.get("day") != day:
        return None
    home = [s for s in data["survivors"] if s.get("status") not in ("dead", "away") and s.get("joined", 1) <= day and not (s.get("sam") and s.get("joined") == day)]      # anyone Sam added by hand today sits out their first night, like every new arrival
    fit = [s for s in home if s.get("status") != "injured"]
    roles = Counter(role_of(s) for s in fit)
    lit = any(g.get("status") == "running" and not g.get("dry") for g in data.get("power", []))
    wk = h.get("week", 1) - 1                            # the horde grows with the camp: every survivor at the laundromat is more noise and more
    heads = len(fit) + .5 * (len(home) - len(fit))        # smell to follow (the injured, kept inside, count half)
    strength = (HORDE_BASE + HORDE_WEEK * wk + HORDE_PER_HEAD * heads * (1 + HORDE_HEAD_GROWTH * wk)) * rng.uniform(.9, 1.1)
    if lit:
        strength *= 1.10                                  # the light draws them in
    fence, ammo = stock_get(data, "Barricades"), stock_get(data, "Ammo")
    defense = fence * .5 + min(ammo, 60) * .5 + len(fit) * 6 + roles["Sharpshooter"] * 8 + roles["Builder"] * 5 \
        + sum(2 for s in fit if has_gear(s, "weapon")) + sum(1 for s in fit if has_gear(s, "armor")) \
        + sum(f.get("defense", 0) for f in data.get("features", []))
    intel = data.get("intel") or {}
    scouted = intel.get("defense", 0) if intel.get("horde_day") == day else 0      # scouts who watched the horde gather: the camp knows where to hold
    defense += scouted
    sig = data.get("signal") or {}
    aired = max(0, min(AIR_FULL, int(sig.get("defense", 0)))) if sig.get("horde_day") == day else 0      # they held the radio tower last night, and help got here first
    defense += aired
    traps = data.get("traps") or {}
    trap_run = next((r for r in data.get("runs", []) if r.get("dest") == traps.get("needs")), None)
    trapped = traps.get("defense", 0) if traps.get("horde_day") == day and (not traps.get("needs") or (trap_run and trap_run.get("done_day"))) else 0
    defense += trapped                                                              # booby traps on the wall, built from what a run brought back
    M = data.get("molotovs") or {}
    fire, fire_by = min(M.get("n", 0), MOLO_MAX), dict(M.get("by") or {})      # the crate of Molotovs: they throw every one of them
    defense += MOLO_DEFENSE * fire
    if fire: M["n"], M["by"] = 0, {}
    flood = 0
    if lit:                                               # the floodlights: the light draws more of them in, but now the shooters can see
        shooters = sum(1 for s in fit if s.get("role") == "Sharpshooter" or any(g.get("icon") in ("rifle", "pistol") for g in s.get("gear", [])))
        flood = FLOOD_BASE + FLOOD_PER_SHOOTER * shooters
        defense += flood
    cutter = next((n for n in data.get("npcs", []) if n.get("status") == "outside" and (n.get("cut_light") or {}).get("horde_day") == day), None)
    cut_lost = 0
    if cutter and lit:                                    # someone cut the northeast floodlight's line from outside the fence, partway through the night
        cut_lost = max(1, round(flood / 4))               # that corner's share of the floodlight bonus is gone
        defense -= cut_lost
    margin = round(defense - strength)
    ratio = defense / max(1, strength)                    # outcomes go by how far ahead or behind the camp is, so they work at any size
    def hurt(n, why):
        pool = [s for s in fit if s.get("status") != "injured" and not s.get("hold")]   # "hold": kept safe for a story Sam has planned
        rng.shuffle(pool)
        out = []
        for s in pool[:n]:
            s.update(status="injured", injury=why, injured_until=day + 1 + sick_days(data, rng.randint(2, 3)))
            out.append(f"{s['name']} ({why}, out until Day {s['injured_until']})")
        return out
    def spend(name, amt):
        r = stock_row(data, name)
        if r:
            r[1] = max(0, r[1] - amt)
    hurt_list, dead = [], []
    if ratio >= 1.08:
        outcome, fence_hit, ammo_hit = "held", 15, 20
    elif ratio >= 1.0:
        outcome, fence_hit, ammo_hit = "barely held", 25, 30
        if rng.random() < .5:
            hurt_list = hurt(1, "clawed at the fence")
    elif ratio >= .88:
        outcome, fence_hit, ammo_hit = "breached", 40, 35
        hurt_list = hurt(rng.randint(1, 2), "bitten back from the breach")
    else:
        outcome, fence_hit, ammo_hit = "overrun", fence - 20, 40
        victims = [s for s in fit if not s.get("protected")]
        if len(home) > 2 and victims:                      # never wipes out the camp
            s = rng.choice(victims)
            s.update(status="dead", died_day=day, died_at="the laundromat fence", cause="Pulled over the fence when the horde broke through.")
            dead.append(s["name"])
        hurt_list = hurt(2, "hurt holding the laundromat")
    if cut_lost:                                          # the dark corner costs the fence and someone on watch, whatever else happens
        fence_hit += 10
        hurt_list += hurt(1, "caught in the dark at the northeast corner")
        lamp = cutter["cut_light"].get("lamp", 1)
        data["lamps_out"] = [l for l in data.get("lamps_out", []) if l.get("lamp") != lamp] + [{"lamp": lamp, "since": day, "until": day + 3}]
        cutter["cut_light"]["done"] = True
    spend("Barricades", max(0, fence_hit)); spend("Ammo", ammo_hit)
    if stock_get(data, "Barricades") < 10:
        stock_row(data, "Barricades")[1] = 10
    res = {"day": day, "week": h.get("week", 1), "outcome": outcome, "strength": round(strength), "defense": round(defense),
           "defenders": [s["name"] for s in fit], "hurt": hurt_list, "dead": dead, "lit": lit, "flood": flood, "intel": scouted, "intel_by": intel.get("by", []) if scouted else [], "traps": trapped, "traps_note": traps.get("note", "") if trapped else "", "cut": cut_lost, "fire": fire, "fire_by": fire_by,
           "aired": aired, "aired_w": sig.get("w", 0) if aired else 0, "aired_by": sig.get("who", []) if aired else [], "fence": stock_get(data, "Barricades"), "ammo": stock_get(data, "Ammo")}
    if twins_here(data, day):        # the twins walk at the front of every horde: the story's, not the dice's. Same night, same odds, and they can't die.
        res["led"] = True
    h["last"] = res
    h["day"], h["week"] = day + 7, h.get("week", 1) + 1
    return res


# ---------------------------------------------------------------- 3d. small scavenging runs during the day
# Each night plans tomorrow's small runs: who goes, where, when, and what they find. The site plays them at those times
# (the same for every viewer), and the next night adds the finds to the stockpile. Small on purpose: about a quarter
# of a day's food and water at most, so the vote still matters. Mostly safe: some scares, a rare one-day injury, never
# a death, and no injuries the day of a horde night or the day before.
FINDS = {"pharmacy": ["Medicine", "Water", "Food"], "diner": ["Food", "Water", "Food"], "gas": ["Water", "Scrap", "Food"],
         "market": ["Food", "Water", "Food"], "hardware": ["Scrap", "Scrap", "Water"], "gunshop": ["Ammo", "Ammo", "Scrap"],
         "maple": ["Food", "Water", "Ammo"], "storage": ["Scrap", "Ammo", "Food"], "harbor": ["Water", "Food", "Scrap"],
         "port": ["Food", "Scrap", "Food"], "farm": ["Food", "Water", "Food"]}
DEFAULT_FINDS = ["Food", "Water", "Scrap"]
DAY_CAP = {"Food": 3, "Water": 3, "Ammo": 8, "Scrap": 4, "Medicine": 1}
FIND_AMT = {"Food": (1, 2), "Water": (1, 2), "Ammo": (2, 5), "Scrap": (1, 3), "Medicine": (1, 1)}
FIND_LINES = {"Food": ["{n} cans of soup behind the counter", "{n} boxes of crackers nobody wanted", "{n} jars of peanut butter in a back room"],
              "Water": ["{n} jugs of water under a sink", "{n} cases of bottled water in a stockroom", "{n} containers of rainwater worth boiling"],
              "Ammo": ["{n} rounds in a glovebox", "{n} rounds rolling around a drawer", "a box with {n} rounds left in it"],
              "Scrap": ["{n} loads of sheet metal and wire", "{n} armfuls of planks and bolts", "{n} car doors for the fence"],
              "Medicine": ["a bottle of painkillers", "a first-aid kit, half full", "a dose of antibiotics in a cabinet"]}
UNITS = {"Food": "food", "Water": "water", "Ammo": "rounds", "Scrap": "scrap", "Medicine": "medicine"}
SCARES = ["One came out of the freezer aisle. We're fine. Heading back.", "Had to hide in a stairwell for ten minutes. They moved on.",
          "Something knocked over a shelf in the back. We didn't wait to see what.", "Three of them at the door when we came out. Went out the back."]
HURTS = ["a sprained ankle", "a cut hand", "a twisted knee", "a pulled shoulder"]
DAY_TIMES = ["08:40", "10:15", "11:50", "13:30", "15:05"]


def plan_day_runs(data, new_day, rng):
    busy = mission_crew(data)
    keep = {x["name"] for x in data.get("send_next") or [] if x.get("day") == new_day}   # saved for that night's outing (Sam asked)
    fit = [s for s in data["survivors"] if s.get("status") not in ("dead", "injured", "away") and s.get("joined", 1) <= new_day and s["name"] not in busy | keep and not s.get("hold")]
    # only places the story has already been: a voted mission (done_day) or survivors in a daily post (scouted)
    places = [r["dest"] for r in data.get("runs", []) if r.get("done_day") or r.get("scouted")]
    if not fit or not places:
        data.pop("day_runs", None)
        return
    h = data.get("horde") or {}
    safe = h.get("day") is not None and 0 <= h["day"] - new_day <= 1          # no injuries right before a horde night
    n = max(1, min(3, len(fit) // 4))          # a few small runs a day, not a constant stream
    # runs Sam asked for by hand ("planned_day_runs": {day, time, dest, place, crew, line, scare, find}) go first, as written
    planned, later = [], []
    for p in data.get("planned_day_runs") or []:
        (planned if p.get("day") == new_day else later if p.get("day", 0) > new_day else []).append(p)
    if later:
        data["planned_day_runs"] = later
    else:
        data.pop("planned_day_runs", None)
    fit_names = {s["name"] for s in fit}
    runs = []
    lore = {x["id"]: x for x in (data.get("notes") or []) + (data.get("echoes") or [])}
    for p in planned:
        named = [n for n in p["crew"] if n != "*"]
        waiting = [f for f in p.get("finds", []) if lore.get(f, {}).get("after") and not lore.get(lore[f]["after"], {}).get("found_day")]
        if not all(n in fit_names for n in named) or waiting:   # someone's hurt or busy, or the find before this one hasn't turned up: wait a day
            p["day"] = new_day + 1
            data.setdefault("planned_day_runs", []).append(p)
            continue
        # "*" in a planned crew: whoever fit has been out least goes
        extra = [s["name"] for s in sorted(fit, key=lambda s: (trips(s), rng.random())) if s["name"] not in named][:p["crew"].count("*")]
        crew = named + extra
        if p.get("report"):                     # what they come back with goes into the next night's report
            data.setdefault("story_queue", []).append({"day": new_day + 1, "who": crew[0], **p["report"]})
        for f in p.get("finds", []):            # a note or follow-up written into this run: it turns up today, found by this crew
            x = lore.get(f)
            if x and not x.get("found_day"):
                finder = crew[0]
                where = next((place_name("run", r) for r in data.get("runs", []) if r["dest"] == p["dest"]), p["dest"].title())
                x.update(found_day=new_day, found_by=finder, found_with=[c for c in crew if c != finder], found_at=p["dest"])
                for k in ("text", "radio"):
                    if x.get(k):
                        x[k] = x[k].replace("{place}", where).replace("{finder}", finder).replace("{crew}", " and ".join(c for c in crew if c != finder) or finder)
        run = {k: v for k, v in p.items() if k not in ("day", "report", "finds")}
        for k in ("line", "scare"):
            if run.get(k):
                run[k] = run[k].replace("{finder}", crew[0])
        if p.get("finds"):
            run["note"] = p["finds"][0]
        run.update(crew=crew, find=p.get("find", {}), event=p.get("event", "scare" if p.get("scare") else "ok"))
        runs.append(run)
        fit = [s for s in fit if s["name"] not in crew]
    seen_ = {x["id"]: x.get("found_day") for x in (data.get("notes") or []) + (data.get("echoes") or [])}
    pull = sorted({d_ for e in data.get("echoes") or [] if not e.get("found_day") and not e.get("planned") and seen_.get(e.get("after")) and new_day - seen_[e["after"]] >= e.get("gap", 2)
                   for d_ in e.get("dests", []) if d_ in places})
    pool = sorted(fit, key=lambda s: (trips(s), rng.random()))      # the least-used people go first
    used = {k: 0 for k in DAY_CAP}
    for r in runs:
        for k, v in r["find"].items():
            used[k] = used.get(k, 0) + v
    free_times = [t for t in DAY_TIMES if t not in {r["time"] for r in runs}]
    for i, t in enumerate(sorted(rng.sample(free_times, min(n, len(free_times))))):
        crew = [pool.pop(0)["name"] for _ in range(2 if len(pool) >= 2 and len(fit) > 3 else 1) if pool]
        if not crew:
            break
        dest = rng.choice(places)
        if i == 0 and pull and rng.random() < ECHO_PULL:          # something tied to a found note is waiting: a small run drifts that way
            dest = rng.choice(pull)
        run = {"time": t, "dest": dest, "crew": crew, "find": {}, "event": "ok"}
        roll = rng.random()
        if roll < .25:
            run["line"] = f"{crew[0]}: Picked clean. Nothing worth carrying. Heading home."
        else:
            item = rng.choice(FINDS.get(dest, DEFAULT_FINDS))
            amt = min(rng.randint(*FIND_AMT[item]), DAY_CAP[item] - used[item])
            if amt <= 0:
                run["line"] = f"{crew[0]}: Somebody beat us to it. Coming home empty."
            else:
                used[item] += amt
                run["find"] = {item: amt}
                run["line"] = f"{crew[0]}: Found " + rng.choice(FIND_LINES[item]).format(n=amt) + ". Heading home."
        risk = rng.random()
        if risk < .05 and not safe:
            who = rng.choice(crew)
            run.update(event="hurt", hurt=who, injury=rng.choice(HURTS))
            run["scare"] = f"{crew[-1]}: {who} went down hard. {run['injury'].capitalize()}. We're coming back slow."
        elif risk < .17:
            run.update(event="scare", scare=f"{crew[-1]}: " + rng.choice(SCARES))
        runs.append(run)
    runs.sort(key=lambda r: r["time"])
    where_ = [(r["dest"], r["crew"][0], r["crew"]) for r in runs if r.get("dest") != "fortwall"]
    note = find_note(data, new_day, rng, where_)
    if note:
        r = next(r for r in runs if r["dest"] == note["dest"] and r["crew"][0] == note["found_by"])
        r["note"] = note["id"]
        r["line"] = f"{r['crew'][-1] if len(r['crew']) > 1 else r['crew'][0]}: Found something. {note['what'][0].upper() + note['what'][1:]}. You should read this. Heading home."
    echo = find_echo(data, new_day, rng, where_)
    if echo:
        r = next(r for r in runs if r["dest"] == echo["found_at"] and r["crew"][0] == echo["found_by"])
        r["echo"] = echo["id"]
        r["line"] = f"{r['crew'][0]}: {echo['radio']} Heading home."
    data["day_runs"] = {"day": new_day, "runs": runs}


def settle_day_runs(data, day, rng):
    """The day's small runs are over: their finds go into the stockpile and anyone hurt sits out tonight."""
    dr = data.pop("day_runs", None)
    if not dr or dr.get("day") != day:
        return [], {}
    total, lines = {}, []
    for r in dr["runs"]:
        for k, v in r.get("find", {}).items():
            total[k] = total.get(k, 0) + v
        what = ", ".join(f"+{v} {UNITS[k]}" for k, v in r.get("find", {}).items()) or "nothing"
        place = r.get("place") or next((place_name("run", x) for x in data.get("runs", []) if x["dest"] == r["dest"]), r["dest"].title())
        lines.append(f"{' & '.join(r['crew'])} → {place} ({r['time']}): {what}" + (" (a close call)" if r["event"] == "scare" else ""))
        for name in r["crew"]:
            s = next((s for s in data["survivors"] if s["name"] == name), None)
            if s:
                s["day_outings"] = s.get("day_outings", 0) + 1
        if r["event"] == "hurt":
            s = next((s for s in data["survivors"] if s["name"] == r["hurt"] and s.get("status") not in ("dead", "away")), None)
            if s and s.get("status") != "injured":
                s.update(status="injured", injury=r["injury"], injured_until=day + 1)     # heals by morning: just misses tonight
                lines.append(f"{s['name']} came back with {r['injury']} and sat out tonight.")
    for k, v in total.items():
        data.setdefault("camp_bonus", []).append({"item": k, "amt": v, "why": "small runs"})
    return lines, total


# ---------------------------------------------------------------- 3d1. found notes
# Notes, letters and diaries written by people who were here when it started. Sam's list in data.json "notes"
# ({id, dest, what, by, text, from_day?}). Every few days a run (the voted one or a small one) turns one up at its
# destination: never two within NOTE_GAP days, and one is sure to turn up by NOTE_SURE days. The site lists the found ones.
NOTE_GAP, NOTE_SURE, NOTE_CHANCE = 3, 6, .4


def near_planned(data, day, window=2):
    """A note or follow-up written into a planned run lands within a couple of days: random finds stay out of its way."""
    days = [p.get("day", 0) for p in data.get("planned_day_runs") or [] if p.get("finds")]
    days += [x.get("found_day", 0) for x in (data.get("notes") or []) + (data.get("echoes") or []) if x.get("planned") and x.get("found_day")]
    return any(abs(d - day) <= window for d in days)


def find_note(data, day, rng, places):
    """places: [(dest, finder, others)] where people went. Maybe one of them turns up a note; returns it or None."""
    notes = data.get("notes") or []
    if not notes or not places or near_planned(data, day):
        return None
    last = max([n.get("found_day", 0) for n in notes if not n.get("scav")] + [data.get("notes_from", 0)])   # scavengers' notes keep their own pace
    gap = day - last
    if gap < NOTE_GAP or (gap < NOTE_SURE and rng.random() > NOTE_CHANCE):
        return None
    for dest, finder, others in rng.sample(places, len(places)):
        n = next((n for n in notes if not n.get("found_day") and not n.get("planned") and not n.get("scav") and n.get("dest") == dest and day >= n.get("from_day", 0)), None)
        if n:
            n.update(found_day=day, found_by=finder, found_with=[o for o in others if o != finder])
            return n
    return None


# Echoes: things found later that tie back to a note (data.json "echoes": {id, after, dests, gap, radio, text}).
# One turns up only after the note (or echo) it follows was found at least "gap" days before, at one of its places,
# never on a night a note turns up, and at most one every ECHO_GAP days. {place} and {finder} are filled in when found.
ECHO_GAP, ECHO_CHANCE, ECHO_PULL = 2, .8, .5


def find_echo(data, day, rng, places):
    echoes = data.get("echoes") or []
    if not echoes or not places or near_planned(data, day):
        return None
    if any(n.get("found_day") == day for n in data.get("notes") or []):
        return None
    if day - max([e.get("found_day", 0) for e in echoes] + [0]) < ECHO_GAP:
        return None
    seen = {x["id"]: x.get("found_day") for x in (data.get("notes") or []) + echoes}
    ready = [e for e in echoes if not e.get("found_day") and not e.get("planned") and seen.get(e.get("after")) and day - seen[e["after"]] >= e.get("gap", 2)]
    for dest, finder, others in rng.sample(places, len(places)):
        e = next((e for e in ready if dest in e.get("dests", [])), None)
        if e and rng.random() < ECHO_CHANCE:
            where = (e.get("at") or {}).get(dest) or next((place_name("run", r) for r in data.get("runs", []) if r["dest"] == dest), dest.title())
            e.update(found_day=day, found_by=finder, found_with=[o for o in others if o != finder], found_at=dest,
                     text=e["text"].replace("{place}", where).replace("{finder}", finder), radio=e["radio"].replace("{place}", where).replace("{finder}", finder))
            return e
    return None


# ---------------------------------------------------------------- 3d2. the weather, rolled once a day so every visitor sees the same sky
# data.json "weather": {"day": N, "kind": clear | wind | fog | rain | storm | snow}. Rain fills the barrels. Set "season": "winter" in
# data.json to turn rain into snow ("winter_from": N switches it on, with a first snowfall, on day N); set "weather_next": "storm" to choose tomorrow's weather by hand (for a story beat).
WEATHER = [("clear", 50), ("wind", 14), ("fog", 14), ("rain", 16), ("storm", 6)]
def roll_weather(data, new_day, rng):
    kind = data.pop("weather_next", None) or rng.choices([k for k, _ in WEATHER], [w for _, w in WEATHER])[0]
    if data.get("winter_from") and new_day >= data["winter_from"] and data.get("season") != "winter":
        data["season"], kind = "winter", "snow"       # the first snow: winter starts today, on the live map and in every Reel from here on
    if data.get("season") == "winter" and kind in ("rain", "storm"):
        kind = "snow"
    data["weather"] = {"day": new_day, "kind": kind}
    return kind                                       # rain and storms now fill the rain catchers (see keep_stockpile), scaled to the camp


# ---------------------------------------------------------------- 3e. follower milestones that change the world
# data.json milestones: [followers, text, effect, what it does]. Reaching one builds it for real.
def twins_here(data, day):
    """Scott and Ryan Tedeschi, Oakhaven's first dead (data.json "twins"): in the story from their reveal day on."""
    t = data.get("twins") or {}
    return bool(t) and day >= t.get("reveal_day", 10 ** 6)


def has_feat(data, fid):
    return any(f.get("id") == fid for f in data.get("features", []))


def sick_days(data, days):
    """How long an injury keeps someone out. The infirmary (75 followers) sends everyone back a day sooner."""
    return max(1, days - 1) if has_feat(data, "infirmary") else days


def milestone_unlocks(data, new_day):
    hit, out = data.setdefault("milestones_hit", []), []
    for m in data.get("milestones", []):
        if len(m) < 3 or m[0] in hit or (data.get("followers") or 0) < m[0]:
            continue
        fx = m[2]
        hit.append(m[0])
        feats = data.setdefault("features", [])
        if fx == "lookout":
            feats.append({"id": "lookout", "name": "Lookout tower", "day": new_day, "defense": 6})
        elif fx == "pumps":
            data.setdefault("income", []).append({"item": "Fuel", "amt": 2, "why": "gas station pumps"})
        elif fx == "antenna":          # other camps call in what they see: fewer injuries on every outing
            feats.append({"id": "antenna", "name": "Radio antenna", "day": new_day})
        elif fx == "infirmary":        # injuries heal a day sooner (sick_days)
            feats.append({"id": "infirmary", "name": "Infirmary", "day": new_day})
        elif fx == "workshop":         # sharper blades, mended packs: fewer deaths on every outing
            feats.append({"id": "workshop", "name": "Workbench", "day": new_day})
        elif fx == "training":         # the veterans drill the newcomers: rookies get hurt less
            feats.append({"id": "training", "name": "Morning drills", "day": new_day})
        elif fx == "board":            # every find pinned up in the yard: the scavenging server lets in 50% more a day
            feats.append({"id": "board", "name": "Scavengers' board", "day": new_day})
        elif fx == "truck":            # Hudson's truck: in and out fast on the far, dangerous runs
            feats.append({"id": "truck", "name": "The truck", "day": new_day})
        elif fx == "kitchen":          # one long table, nothing wasted
            feats.append({"id": "kitchen", "name": "Camp kitchen", "day": new_day})
            data.setdefault("income", []).append({"item": "Food", "amt": 3, "why": "the camp kitchen"})
        elif fx == "wall":
            feats.append({"id": "wall", "name": "Block wall", "day": new_day, "defense": 10})
            data.setdefault("camp_bonus", []).append({"item": "Barricades", "amt": 25, "why": "the block wall"})
        out.append(f"{m[0]} followers: {m[1]}. {m[3] if len(m) > 3 else ''}".strip())
    return out


# ---------------------------------------------------------------- 3f. the dead, counted
# Oakhaven had 40,000 people. data.json "undead" keeps the city's running count: the runs thin it out, a few more turn
# every night, and a horde brings thousands. The site's map only shows the ones near the camp.
KILLS_PER = {"easy": (1, 3), "medium": (2, 4), "hard": (3, 6), "deadly": (4, 8)}


def update_undead(data, outings, day_runs, horde, rng):
    U = data.setdefault("undead", {"count": 28400})
    killed = 0
    for o in outings:
        lo, hi = KILLS_PER.get(o.get("difficulty", "medium"), (2, 4))
        killed += sum(rng.randint(lo, hi) for r in o.get("results", []) if r["outcome"] != "dead")
    killed += sum(rng.randint(0, 2) for _ in range(day_runs))
    turned = rng.randint(2, 9)
    arrived = 0
    if horde:
        arrived = horde["strength"]                          # the dead who came to the fence stay in town
        held = horde.get("defense", 0) >= horde["strength"]
        killed += int(horde["strength"] * (rng.uniform(.75, .95) if held else rng.uniform(.3, .55)))   # a held fence kills most of them, a broken one fewer
    U["count"] = max(0, U["count"] - killed + turned + arrived)
    U["last"] = {"day": data["day"], "killed": killed, "turned": turned, "arrived": arrived}
    return U


# ---------------------------------------------------------------- 4. new survivors
PROMPT = """These are Instagram comments on a zombie survival game. Some are people asking to join
(they give a name, a job, and maybe something about themselves). Others are votes, chatter, emoji or spam.
For each real join request return an object with:
  "ig": the username exactly as given
  "name": the character name they asked for (short, cleaned up, nothing hateful)
  "role": the closest match from {roles}
  "bio": one short, fun third-person sentence built from what they said
  "with": if they say they're joining with, or were invited by, someone already in the game ("with @name", "invited by @name",
          "@name sent me"), that username without the @; otherwise ""
Crude, sexual or joke answers still get in: pick the closest role and write a bio that roasts it with a wink
(e.g. "Gary ran the adult shop on Main. The town pervert, and somehow still alive.") without getting graphic.
Skip anything that is not a join request, and anything hateful, harassing or aimed at a real person.
Today's vote options are {votes}. A comment that only names one of them is a vote, not a join request,
even if the word could pass for a name or a job ("RANGER" is a vote for the ranger station, not a ranger joining).
Reply with only a JSON array.

Comments:
"""


VOTE_FILLER = {"THE", "STATION", "VOTE", "GO", "TO", "PLEASE", "PICK", "MY", "I", "SAY", "FOR", "AND", "ALSO", "TOO", "THEN", "SEND", "SPLIT", "UP",
               "SECOND", "GROUP", "TEAM", "SQUAD", "SOME", "A", "FEW", "PEOPLE", "BOTH", "OR", "OTHER", "ANOTHER", "TO", "THE"}


def is_just_a_vote(text, votes):
    """'Ranger', 'ranger station 🌲', 'GAS!!' and emoji-only comments are votes or chatter, never join requests."""
    words = re.sub(r"[^A-Z ]", " ", str(text).upper()).split()
    return not words or set(words) <= set(votes) | VOTE_FILLER


def read_joins(comments, skip, votes=()):
    if not os.environ.get("ANTHROPIC_API_KEY"):
        log("No ANTHROPIC_API_KEY set: skipping new survivors.")
        return []
    import anthropic
    client = anthropic.Anthropic()
    by_user = {}
    for c in comments:
        u = c["username"]
        if u.lower() in skip or is_just_a_vote(c.get("text", ""), votes):
            continue
        by_user.setdefault(u, []).append(c.get("text", "").replace("\n", " ")[:300])
    items, out = list(by_user.items()), []
    for i in range(0, len(items), 40):
        batch = "\n".join(f"@{u}: {' / '.join(t)}" for u, t in items[i:i + 40])
        msg = client.messages.create(model=MODEL, max_tokens=4000,
                                     messages=[{"role": "user", "content": PROMPT.format(roles=ROLES, votes=", ".join(votes) or "none") + batch}])
        text = "".join(getattr(b, "text", "") for b in msg.content if getattr(b, "type", "") == "text")   # skip thinking blocks
        try:
            out += json.loads(text[text.index("["): text.rindex("]") + 1])
        except ValueError:
            log("Skipped a batch: couldn't read Claude's reply:", text[:200])
    return out


def add_survivors(data, parsed):
    taken = {s["name"].lower() for s in data["survivors"]}   # the fallen keep their names; a newcomer called the same gets a number
    living_ig = {s.get("ig", "").lower() for s in data["survivors"] if s.get("status") != "dead"}
    queue = data.get("waitlist", []) + [p for p in parsed if isinstance(p, dict)]
    added, wait, seen = [], [], set()
    for p in queue:
        ig = str(p.get("ig", "")).lstrip("@").strip()
        if not ig or ig.lower() in living_ig or ig.lower() in seen or (p.get("role") not in ROLES and not p.get("sam")) or not p.get("name"):   # "sam": added by hand, any job
            continue
        seen.add(ig.lower())
        if len(added) >= MAX_NEW_PER_DAY:
            wait.append(p); continue
        base = str((data.get("name_overrides") or {}).get(ig.lower()) or p["name"]).strip()[:18]   # Sam's fixes: {"percival_fly": "Percival"}
        name, n = base, 2
        while name.lower() in taken:
            name, n = f"{base} {n}", n + 1
        s = {"name": name, "ig": ig, "role": p["role"], "bio": str(p.get("bio", ""))[:200], "joined": data["day"] + 1}
        w = str(p.get("with") or "").lstrip("@").strip().lower()          # joined with a friend who's already here
        host = next((h for h in data["survivors"] if w and h.get("status") != "dead" and w in (h.get("ig", "").lower(), h["name"].lower())), None)
        if host:
            s["buddies"] = [host["name"]]; s["invited_by"] = host["name"]
            host.setdefault("buddies", []).append(name)
        data["survivors"].append(s)
        taken.add(name.lower()); living_ig.add(ig.lower()); added.append(s)
    data["waitlist"] = wait
    solo, paired = [s for s in added if not s.get("invited_by")], [s for s in added if s.get("invited_by")]
    for item, amt in PACK.items():               # everyone who moves in brings a pack, so growth pays for part of itself
        if solo:
            data.setdefault("camp_bonus", []).append({"item": item, "amt": amt * len(solo), "why": "new survivors' packs"})
    for i, (item, amt) in enumerate(BUDDY_PACK.items()):
        if paired:
            note = " ".join(f"{s['name']} moved in with {s['invited_by']}: buddies now, and a full pack between them." for s in paired) if i == 0 else None
            data.setdefault("camp_bonus", []).append({"item": item, "amt": amt * len(paired), "why": "invited friends' full packs", **({"note": note} if note else {})})
    return added


# ---------------------------------------------------------------- 5b. the stockpile
# data.json "stock" rows are [name, amount, capacity, unit]. Food and water are rations: one per survivor per day.
# What each place brings home on a first visit (half that when it's been picked over), give or take a quarter.
# Food and water from runs grow with the camp: survivors / 15, at least 1x, at most 2.5x (reached at about 37 people).
# Past that, runs alone fall behind again and the camp needs lasting sources (the water tower, harvests, cattle, the kitchen).
# Ammo, fuel, scrap and medicine never scale; repeat visits still give half.
SCALED_LOOT, HAUL_PER, HAUL_CAP = ("Food", "Water"), 15, 2.5
WHEELBARROW = 1.15                                   # runs bring home 15% more once the camp has a wheelbarrow


def haul_scale(people):
    return max(1.0, min(HAUL_CAP, people / HAUL_PER))


LOOT = {"pharmacy": {"Medicine": 6, "Food": 2}, "diner": {"Food": 12, "Water": 6}, "gas": {"Fuel": 20, "Water": 8},
        "market": {"Food": 18, "Water": 10}, "hardware": {"Scrap": 25}, "gunshop": {"Ammo": 40}, "port": {"Food": 30, "Scrap": 10},
        "ranger": {"Ammo": 15, "Medicine": 4, "Food": 4}, "hangar": {"Fuel": 30, "Scrap": 10}, "firestation": {"Medicine": 6, "Scrap": 15, "Water": 10},
        "maple": {"Food": 8, "Ammo": 4}, "storage": {"Scrap": 15, "Food": 4}, "mall": {"Scrap": 15, "Water": 10, "Food": 6},
        "freight": {"Food": 25}, "farm": {"Food": 15, "Water": 6}, "fair": {"Food": 10, "Scrap": 8}, "harbor": {"Water": 10, "Food": 6},
        "hunter": {"Ammo": 12, "Food": 8}, "cold": {"Food": 30}, "greenhouse": {"Food": 8, "Water": 4}, "airfreight": {"Medicine": 15},
        "checkpoint": {"Ammo": 60, "Food": 6, "Medicine": 4}, "surplus": {"Water": 15, "Food": 6, "Medicine": 2},
        "bank": {"Ammo": 15, "Scrap": 12, "Water": 5}, "funhouse": {"Scrap": 12}, "arcade": {"Scrap": 10}, "showbarn": {"Food": 12}}
AMMO_USE = {"easy": 2, "medium": 6, "hard": 15, "deadly": 30}     # rounds a squad burns on an outing
# Horde strength: a base, more every week, and more for every survivor at the laundromat (that share also grows each week).
# Tuned so a normal camp usually holds or barely holds, a neglected one (low fence, little ammo, people hurt) can be breached.
HORDE_BASE, HORDE_WEEK, HORDE_PER_HEAD, HORDE_HEAD_GROWTH = 40, 10, 7.5, .04
FENCE_WEAR = 4                                                   # barricade % the dead tear down each night
FLOOD_WEAR = 2                                                   # ...less while the yard floodlight is on: the guards see them coming and clear the fence
FLOOD_BASE, FLOOD_PER_SHOOTER = 10, 4                            # horde-night defense from the floodlights: a flat bonus, plus more for every shooter


def stock_row(data, name):
    return next((r for r in data.get("stock", []) if r[0] == name), None)


def stock_get(data, name):
    r = stock_row(data, name)
    return r[1] if r else 0


GUN_FIRST = ["Gunsmith", "Guard", "Scout", "Sharpshooter"]   # who the camp trusts with a gun first


def hand_out(data, gear, squad, present):
    """Give found weapons to people who have none: guns to the gunsmith, guards and scouts first, blades and axes to the squad
    that found them first. Returns [(name, item)]."""
    given = []
    for g in gear:
        unarmed = [s for s in present if not has_gear(s, "weapon") and s.get("status") != "dead"]
        if not unarmed:
            break
        gun = g.get("icon") in ("rifle", "pistol")
        def rank(s):
            role = s.get("role", "")
            return ((GUN_FIRST.index(role) if role in GUN_FIRST else len(GUN_FIRST)) if gun else 0,
                    0 if s["name"] in squad else 1, present.index(s))
        who = min(unarmed, key=rank)
        who.setdefault("gear", []).insert(0, dict(g))
        given.append((who["name"], g))
    return given


POI_NAMES = {"church": "Church", "pharmacy": "Pharmacy", "diner": "Rosie’s Diner", "gas": "Gas station", "market": "Fresh Market", "hardware": "Hardware store", "gunshop": "Gun & Pawn", "port": "Pier 9 warehouse", "ranger": "Ranger station", "hangar": "Hangar 2", "hospital": "Mercy Hospital", "police": "Police station", "terminal": "Airport terminal", "ship": "Cargo ship Mara", "firestation": "Fire Station 3", "storage": "U-Store-It units", "maple": "Maple Court", "farm": "Hollow Creek Farm", "mall": "Oakhaven Mall", "freight": "Freight yard", "harbor": "Harbor Master", "cold": "Cold Storage", "watertower": "Water tower", "hunter": "Hunter’s cabin", "greenhouse": "Hollow Creek greenhouse", "airfreight": "Air Freight terminal", "fair": "Fairground", "prison": "Blackrock Penitentiary", "fort": "Fort Corran", "fortwall": "Fort Corran south wall", "checkpoint": "Army checkpoint", "surplus": "Army surplus store", "funhouse": "Fun House", "arcade": "Starlight Arcade", "showbarn": "4-H show barn", "bank": "Oakhaven Bank", "radio": "KOAK radio tower"}   # the map's place names (index.html POIS)
SCAV_API = os.environ.get("SCAV_API", "https://oakhaven-scav.sam-fulkerson.workers.dev")
INFEST = {}                                         # the server's word on infestations tonight (see the worker): cleared by our runs, found by players
# ---- footlockers: a survivor carries one pack, one hand weapon, one gun and one piece of armor; spare gear goes in their
# footlocker (up to LOCKER items), where players can trade it on the camp board. Gear with "keep" (story gear) never moves on its own.
LOCKER = 3
PACK_SIZE = {"Daypack": 4, "Hiking pack": 5, "Military rucksack": 6}
def gear_slot(g):
    k = g.get("kind")
    if k == "pack": return "pack"
    if k == "armor": return "armor"
    if k == "bow": return "bow"
    if k == "weapon": return "gun" if g.get("icon") in ("rifle", "pistol") else "hand"
    return None                                           # keepsakes, the camera...: not slotted
def gear_rank(g):
    n, ic = (g.get("name") or "").lower(), g.get("icon")
    if g.get("kind") == "pack": return PACK_SIZE.get(g.get("name"), 4)
    if g.get("kind") == "armor": return 3 if re.search(r"plate|riot", n) else 2 if re.search(r"coat|jacket", n) else 1
    if ic == "greataxe": return 6
    if ic == "rifle": return 4 if "shotgun" in n else 1 if n == "scrap rifle" else 3
    if ic == "pistol": return 2
    if "hatchet" in n: return 3
    if n == "sledgehammer": return 5
    if n in ("stop sign", "nail bat", "shock baton"): return 4
    if ic in ("axe", "blade") or re.search(r"halligan|maul", n): return 4
    return 3                                              # crowbars, clubs, spears, hooks
def stow(data, who, g, notes, why=""):
    """Into the footlocker; if it's full, the camp's armory takes it, and whoever found it gets first pick for three days."""
    if g.get("kind") == "part":                       # parts go in the parts pouch (they never fill the footlocker)
        return part_in(data, who, g["name"], notes)
    item = {k: g[k] for k in ("kind", "name", "icon", "mods") if k in g}
    if len(who.setdefault("locker", [])) < LOCKER:
        who["locker"].append(item); return "footlocker"
    data.setdefault("surplus", []).append({**item, "from": who["name"], "day": data.get("day"), "hold": (data.get("day") or 0) + 3})
    notes.append(f"{who['name']}'s footlocker is full: the {item['name'].lower()} went to the camp's armory{why}. They get first pick of it until Day {(data.get('day') or 0) + 4}.")
    return "surplus"
def gear_held(data, who, name):
    """How many of this item someone has: carried, in their footlocker, or sent to the surplus crate in their name."""
    return (sum(1 for x in who.get("gear", []) + who.get("locker", []) if x.get("name") == name)
            + sum(1 for x in data.get("surplus", []) if x.get("from") == who.get("name") and x.get("name") == name))
def gear_selftest(notes):
    """Every find must end up somewhere: a spare of something you carry goes in the footlocker, a full footlocker
    sends it to the surplus crate. Checked every night on a made-up survivor, so a change that breaks it shows up in the report."""
    try:
        d = {"surplus": [], "day": 0}
        w = {"name": "_test", "gear": [{"kind": "weapon", "name": "Crowbar", "icon": "club"}], "locker": []}
        crow = {"kind": "weapon", "name": "Crowbar", "icon": "club"}
        for i in range(LOCKER + 2): gear_in(d, w, dict(crow), [])
        assert gear_held(d, w, "Crowbar") == LOCKER + 3, "a spare vanished"
        assert len(w["locker"]) == LOCKER and len(d["surplus"]) == 2, "full footlocker didn't spill to surplus"
        gear_in(d, w, {"kind": "pack", "name": "Daypack", "icon": "pack"}, [])
        assert gear_held(d, w, "Daypack") == 1, "a new find vanished"
    except Exception as e:
        notes.append(f"!! GEAR CHECK FAILED ({e}): rare finds may be getting lost. Tell Claude before the next nightly.")
def gear_in(data, who, g, notes):
    """A new piece of gear: carry it if it's better than what's in that slot (the old one goes in the footlocker), else stow it."""
    s = gear_slot(g)
    have = [x for x in who.get("gear", []) if s and gear_slot(x) == s]
    if any(x.get("name") == g.get("name") for x in who.get("gear", []) + who.get("locker", [])):
        return stow(data, who, g, notes, " (a spare)")    # a second of something they have: a spare to trade or give away
    if not s or not have:
        who.setdefault("gear", []).append({k: g[k] for k in ("kind", "name", "icon", "mods") if k in g}); return "carried"
    cur = max(have, key=gear_rank)
    if gear_rank(g) > gear_rank(cur) and not cur.get("keep"):
        who["gear"] = [x for x in who["gear"] if x is not cur]
        who["gear"].append({k: g[k] for k in ("kind", "name", "icon", "mods") if k in g})
        stow(data, who, cur, notes); return "carried"
    return stow(data, who, g, notes)
LOOK_KEYS = ("skin", "hair", "jacket", "pants", "long", "bun", "buzz", "hat", "hatc", "glasses", "custom", "jobfit")
FIT_KEYS = ("xh", "xf", "xo", "xg")      # bought from the lost-and-found with laundry tokens: hat, face, outfit, gloves
def looks_sync(data):
    """The camp mirror: copy what each survivor picked for their look into their card, so Reels and cards match the live map."""
    try:
        import requests
        looks = requests.get(f"{SCAV_API}/looks", timeout=20).json().get("looks") or {}
    except Exception as e:
        log(f"!! looks unavailable: {e}"); return
    for s in data.get("survivors", []):
        pick = looks.get(s["name"])
        if not pick: continue
        dressed = bool(pick.get("custom"))                    # they've used the mirror; someone who's only bought a hat keeps the rest of their look
        lk = {k: v for k, v in (s.get("look") or {}).items() if k not in FIT_KEYS and not (dressed and k in LOOK_KEYS)}   # keep Sam's hand-set touches (a beard, a hat on an NPC)
        lk.update({k: v for k, v in pick.items() if (dressed and k in LOOK_KEYS) or (k in FIT_KEYS and v)})
        s["look"] = lk
# ---- the Weaponsmith (Day 44, Hudson's idea): parts from runs go in each survivor's parts pouch; orders placed at the yard
# workbench are built overnight by Hudson and go on the weapon for good (g["mods"]). Same list as the scavenging server's MODS.
PARTS = ["Duct tape", "Insulated wire", "Batteries", "Springs", "Oil filter", "Small fuel canister", "Leather", "Steel pipe", "Nails", "Binoculars", "Whetstone", "Scythe blade", "Empty bottle"]
PARTS_MAX = 20                     # empty bottles don't count: they're for the shared Molotov crate, so a full pouch never costs the camp one
MODS = {
    "suppressor": ("Makeshift suppressor", {"Oil filter": 1, "Duct tape": 1}, "gun"),
    "rounds": ("Extra rounds", {"Springs": 2}, "gun"),
    "light": ("Weapon light", {"Insulated wire": 1, "Batteries": 1}, "any"),
    "grip": ("Wrapped grip", {"Duct tape": 1, "Insulated wire": 1}, "hand"),
    "edge": ("Sharpened edge", {"Small fuel canister": 1, "Duct tape": 1}, "hand"),
    "bow": ("Hunting bow", {"Springs": 1, "Insulated wire": 1, "Duct tape": 1}, "build"),   # a new piece, not an upgrade
    "scope": ("Rifle scope", {"Binoculars": 1, "Springs": 1}, "gun"),
    "action": ("Smooth action", {"Springs": 1, "Oil filter": 1}, "gun"),
    "handle": ("Long handle", {"Steel pipe": 1, "Leather": 1}, "hand"),
    "weight": ("Weighted head", {"Steel pipe": 1, "Oil filter": 1}, "hand"),
    "studs": ("Nail studs", {"Nails": 1, "Leather": 1}, "hand"),
    "fire": ("Fire wrap", {"Small fuel canister": 1, "Leather": 1}, "hand"),
    "serrated": ("Serrated edge", {"Whetstone": 1}, "hand"),
    "scythe": ("Scythe head", {"Scythe blade": 1}, "hand"),
    "baton": ("Shock baton", {"Steel pipe": 1, "Batteries": 1, "Insulated wire": 1}, "build"),
    "scrapgun": ("Scrap rifle", {"Steel pipe": 2, "Springs": 1, "Nails": 1}, "build"),
    "jacket": ("Leather jacket", {"Leather": 2, "Nails": 1}, "build"),
    "molotov": ("Molotov", {"Empty bottle": 1}, "crate"),      # for the shared crate, with MOLO_FUEL liters of the camp's fuel
}
MODS_MAX = 4                       # upgrades one weapon can hold
MOD_ICONS = {"serrated": ("blade", "sickle"), "scythe": ("sickle",)}      # upgrades that only go on some weapons
MOD_NEEDS = {"scythe": "handle"}
MOD_FREE = ("scythe",)             # a rebuild: doesn't use one of the slots
BUILDS = {"bow": {"kind": "bow", "name": "Hunting bow", "icon": "bow"}, "baton": {"kind": "weapon", "name": "Shock baton", "icon": "baton"}, "scrapgun": {"kind": "weapon", "name": "Scrap rifle", "icon": "rifle"}, "jacket": {"kind": "armor", "name": "Leather jacket", "icon": "jacket"}}
MOLO_MAX, MOLO_FUEL, MOLO_KEEP, MOLO_DEFENSE = 15, 2, 20, 2      # the crate holds 15; 2 L each, never below 20 L; +2 defense each on horde night
SMITH = "Hudson"
def part_in(data, who, name, notes):
    p = who.setdefault("parts", {})
    if name != "Empty bottle" and sum(n for k, n in p.items() if k != "Empty bottle") >= PARTS_MAX:
        b = data.setdefault("parts_bin", {}); b[name] = b.get(name, 0) + 1
        notes.append(f"{who['name']}'s parts pouch is full ({PARTS_MAX}): the {name.lower()} went in the bin by the workbench.")
        return "bin"
    p[name] = p.get(name, 0) + 1
    return "pouch"
def boat_settle(data, notes, day):
    """The tugboat to Millbrook (data.json "boat"): copy how far along she is from the server, and tell the report what went aboard today."""
    b = data.get("boat")
    if not b or b.get("status") != "open" or day < b.get("from_day", 0): return
    try:
        import requests
        j = (requests.get(f"{SCAV_API}/boat", timeout=20).json() or {}).get("boat") or {}
    except Exception as e:
        log(f"!! tugboat unavailable: {e}"); return
    have = {q["name"]: int(q.get("have") or 0) for q in j.get("needs") or []}
    if not have: return
    old = b.get("have") or {}
    new = {k: v - int(old.get(k, 0)) for k, v in have.items() if v > int(old.get(k, 0))}
    b["have"], b["by"] = have, j.get("by") or {}
    left = [f"{q['name'].lower()} {have.get(q['name'], 0)}/{q['n']}" for q in b["needs"] if have.get(q["name"], 0) < q["n"]]
    who = sorted({x["who"] for x in j.get("log") or [] if x.get("day") == day})
    if j.get("status") == "done" or not left:
        b["status"], b["done_day"] = "done", day
        last = (j.get("done") or {}).get("by")
        notes.append("THE TUGBOAT RUNS. Every part is aboard and the engine turned over" + (f"; {last} brought the last of it" if last else "") + ". The crossing to Millbrook can open.")
        top = sorted(b["by"].items(), key=lambda kv: -sum(v / 5 if k == "Scrap" else v for k, v in kv[1].items()))[:5]
        if top: notes.append("Who fixed the tugboat: " + ", ".join(n for n, _ in top) + (" and others" if len(b["by"]) > 5 else "") + ".")
        return
    notes.append("Tugboat: " + (("aboard today: " + ", ".join(f"{n} {k.lower()}" for k, n in new.items()) + (f" (from {', '.join(who)})" if who else "")) if new else "nothing went aboard today") + ". Still needed: " + ", ".join(left) + ".")
MILL_MISSIONS = [      # Millbrook's four locked buildings, once the town is open to everyone. The camp can vote a squad in, or players can clear them by hand
    ("clinic", "millclinic", "Millbrook clinic", 2, "Cross the bay, get the clinic's doors open and clear it room by room.", "A clinic nobody's emptied: medicine for everyone who crosses", {"Medicine": 6}),
    ("sheriff", "millsheriff", "Millbrook sheriff's office", 2, "Break into the sheriff's office and clear the cells.", "The gun locker, and somewhere to find ammo for good", {"Ammo": 40}),
    ("cannery", "millcannery", "Bay State Cannery", 2, "Clear the cannery floor. It's full of them, and it's full of tins.", "More food than the camp has seen in a month", {"Food": 45}),
    ("high", "millschool", "Millbrook High", 3, "Clear the high school, where the Guard set up before they left.", "Whatever the Guard left behind", {"Medicine": 4, "Ammo": 25}),
]

CARGO_PARTS = ["Duct tape", "Insulated wire", "Batteries", "Springs", "Oil filter", "Small fuel canister", "Leather", "Steel pipe", "Nails", "Binoculars"]
def cargo_parts(pts, hands, rng):
    """What one person gets for loading her: 10 points is a sure part, less is a chance at one, and every 10 past that is another chance, better the more hands there were.
    The page (cargoOdds) tells people the same numbers."""
    more = min(.8, .3 + .05 * min(10, hands))
    n = (rng.random() < min(1, pts / 10)) + sum(rng.random() < more for _ in range(max(0, pts // 10 - 1)))
    return [rng.choice(CARGO_PARTS) for _ in range(n)]
def aid_settle(data, notes, day, add):
    """Bandages people took from the infirmary's cabinet the day that's closing: one medicine each."""
    if data.get("aid_paid", 0) >= day: return
    try:
        import requests
        r = requests.get(f"{SCAV_API}/daily", params={"day": day, "settle": 1}, timeout=20); r.raise_for_status(); k = int(r.json().get("aid") or 0)
    except Exception as e:
        log(f"!! bandages not counted: {e}"); return
    data["aid_paid"] = day
    if k: add("Medicine", -k, "bandages"); notes.append(f"Bandages: {k} medicine went into the ones people took out on runs.")

def cargo_settle(data, notes, day, add, rng):
    """The cargo run to Millbrook, every third night: what people loaded (GET /cargo) goes over, and what they asked for comes back into the stockpile.
    data.json "cargo" remembers which trip was counted and when (cut), so anything loaded after that waits for the next one."""
    if not (data.get("millbrook") or {}).get("open"): return
    C = data.setdefault("cargo", {})
    j = None
    for i in range(3):
        try:
            import requests
            r = requests.get(f"{SCAV_API}/cargo", timeout=20); r.raise_for_status(); j = r.json(); break
        except Exception as e:
            log(f"!! cargo unavailable (try {i + 1}): {e}"); time.sleep(3 * (i + 1))
    if j is None: notes.append("!! CARGO: the server didn't answer, so if the tugboat was due out tonight nothing was counted. It's all still aboard and goes on the next trip. Tell Claude."); return
    if int(j.get("sail") or 0) != day or C.get("sail") == day: 
        if j.get("pts"): notes.append(f"The tugboat's hold for the next trip (night of Day {j['sail']}): {j['pts']} of {j['hold']} full.")
        return
    C["sail"], C["cut"] = day, int(j.get("now") or 0)
    L = j.get("L") or []
    if not L: notes.append("The tugboat was due across to Millbrook tonight, but nobody put anything aboard, so she stayed tied up."); return
    out = {}
    for x in L: out[x["it"]] = out.get(x["it"], 0) + int(x.get("n") or 0)
    back = {k: int(v) for k, v in (j.get("back") or {}).items() if k in ("Food", "Water", "Fuel") and int(v) > 0}
    for k, v in back.items(): add(k, v, "the cargo run to Millbrook")
    by = sorted((j.get("by") or {}).items(), key=lambda kv: -kv[1]["p"])
    say = lambda o: ", ".join(f"{v} {k.lower()}" for k, v in o.items())
    S, got, full = {x["name"]: x for x in data.get("survivors", [])}, {}, []
    for n, q in by:                                  # and a thank-you for everyone who loaded her: parts for the workbench
        if n not in S or S[n].get("status") == "dead": continue
        ps = cargo_parts(int(q["p"]), len(by), rng)
        if ps: got[n] = ps
        if [part_in(data, S[n], x, notes) for x in ps].count("bin"): full.append(n)
    C["last"] = {"day": day, "out": out, "back": back, "by": {n: q["p"] for n, q in by}, "got": got, "full": full}
    notes.append(f"THE CARGO RUN: the tugboat went over to Millbrook with {say(out)} and came back with {say(back) or 'nothing much'}. Loaded by " + ", ".join(n for n, _ in by[:6]) + (f" and {len(by) - 6} more" if len(by) > 6 else "") + ". Name them in the Reel.")
    if got: notes.append("Workbench parts for the people who loaded her: " + "; ".join(f"{n} got {', '.join(x.lower() for x in ps)}" for n, ps in got.items()) + ".")

def mill_settle(data, notes, day):
    """Millbrook's locked buildings (data.json "millbrook"): what the players cleared today, what the squad cleared, and the next one for the ballot. Does nothing until the town is open."""
    M = data.get("millbrook") or {}
    if not M.get("open"): return
    done = M.setdefault("cleared", [])
    try:
        import requests
        live = (requests.get(f"{SCAV_API}/mill", timeout=20).json() or {})
    except Exception as e:
        log(f"!! Millbrook unavailable: {e}"); live = {}
    byid = {q[0]: q for q in MILL_MISSIONS}
    for k, v in (live.get("cleared") or {}).items():
        if k in byid and k not in done:
            done.append(k); who = sorted((live.get("by") or {}).get(k, {}).items(), key=lambda kv: -kv[1])
            notes.append(f"CLEARED: {byid[k][2]}, over in Millbrook. It's open to everyone now. Holding the doorway: " + ", ".join(n for n, _ in who[:5]) + (" and others" if len(who) > 5 else "") + ".")
    ms = data.setdefault("missions", [])
    for k, poi, name, days, goal, reward, gain in MILL_MISSIONS:
        m = next((q for q in ms if q.get("poi") == poi), None)
        if m and m.get("status") == "done" and k not in done:
            done.append(k); notes.append(f"{name} is clear, over in Millbrook. It's open to everyone now.")
        if k in done:
            if m and m.get("status") != "done": m["status"] = "done"; m.pop("pin", None); m["done_note"] = f"{name} is clear."
        elif not m and not any(q[0] not in done for q in MILL_MISSIONS[:[q[0] for q in MILL_MISSIONS].index(k)]):      # one at a time
            ms.append({"poi": poi, "name": name, "area": "Millbrook", "at": [930, 846], "difficulty": "hard", "days": days, "goal": goal, "crew": "The tugboat + 4 fighters", "reward": reward, "gain": gain})
    left = [q for q in MILL_MISSIONS if q[0] not in done]
    for q in MILL_MISSIONS:                        # the next one is on every ballot until somebody clears it, one way or the other
        m = next((x for x in ms if x.get("poi") == q[1]), None)
        if m: m.pop("pin", None)
        if m and left and q is left[0] and not any(x.get("pin") and x.get("status") != "done" for x in ms if x is not m): m["pin"] = True
    if left and (live.get("holds") or {}): notes.append("Millbrook doorways held so far: " + ", ".join(f"{q[2]} {live['holds'].get(q[0], 0)}/{(live.get('need') or {}).get(q[0], '?')}" for q in left if live["holds"].get(q[0])) + ".") if any(live["holds"].get(q[0]) for q in left) else None

def crafts_settle(data, notes, day):
    """Orders placed at the workbench today: Hudson builds them tonight, if the parts and the weapon are still there."""
    try:
        import requests
        j = requests.get(f"{SCAV_API}/crafts", timeout=20).json()
    except Exception as e:
        log(f"!! crafts unavailable: {e}"); return
    if j.get("day") != day: return
    S = {x["name"]: x for x in data.get("survivors", [])}
    built, filled = [], []
    for o in j.get("orders") or []:
        who, m = S.get(o.get("who")), MODS.get(o.get("mod"))
        if not who or not m: continue
        name, need, on = m
        if on == "crate":                                   # a Molotov for the shared crate: their bottle, the camp's fuel
            M, have, fuel = data.setdefault("molotovs", {}), who.get("parts") or {}, stock_row(data, "Fuel")
            if have.get("Empty bottle", 0) < 1: notes.append(f"Molotovs: {who['name']} didn't have a bottle left by tonight."); continue
            if M.get("n", 0) >= MOLO_MAX: notes.append(f"Molotovs: the crate is full, so {who['name']} kept the bottle."); continue
            if not fuel or fuel[1] - MOLO_FUEL < MOLO_KEEP: notes.append(f"Molotovs: not enough fuel to spare tonight, so {who['name']} kept the bottle."); continue
            have["Empty bottle"] -= 1
            if not have["Empty bottle"]: have.pop("Empty bottle")
            fuel[1] -= MOLO_FUEL; data.setdefault("stock_change", {})["Fuel"] = data.get("stock_change", {}).get("Fuel", 0) - MOLO_FUEL
            M["n"] = M.get("n", 0) + 1; b = M.setdefault("by", {}); b[who["name"]] = b.get(who["name"], 0) + 1; filled.append(who["name"]); continue
        if on == "build":                                   # Hudson builds it from scratch
            have = who.get("parts") or {}
            it = BUILDS[o["mod"]]
            if any(g.get("name") == it["name"] or it["kind"] == g.get("kind") == "bow" for g in who.get("gear", []) + who.get("locker", [])):
                notes.append(f"Workbench: {who['name']} already has a {name.lower()}, so Hudson didn't build another."); continue
            if any(have.get(p, 0) < n for p, n in need.items()):
                notes.append(f"Workbench: {who['name']}'s {name.lower()} couldn't be built: the parts weren't in their pouch by tonight."); continue
            for p, n in need.items():
                have[p] -= n
                if not have[p]: have.pop(p)
            went = gear_in(data, who, dict(it), notes)
            built.append(f"a {name.lower()} for {who['name']}" + (" (in their footlocker)" if went == "footlocker" else ""))
            data["craft_log"] = (data.get("craft_log") or [])[-200:] + [{"day": day, "who": who["name"], "weapon": "", "mod": o["mod"]}]
            continue
        w = next((g for g in who.get("gear", []) + who.get("locker", []) if g.get("kind") == "weapon" and g.get("name") == o.get("weapon")), None)   # they may have put it away since ordering
        gun = bool(w) and w.get("icon") in ("pistol", "rifle")
        have = who.get("parts") or {}
        if not w or (on == "gun" and not gun) or (on == "hand" and gun) or o.get("mod") in (w.get("mods") or []) or (o["mod"] not in MOD_FREE and len([k for k in w.get("mods") or [] if k not in MOD_FREE]) >= MODS_MAX) \
                or (o["mod"] in MOD_ICONS and w.get("icon") not in MOD_ICONS[o["mod"]]) or (o["mod"] in MOD_NEEDS and MOD_NEEDS[o["mod"]] not in (w.get("mods") or [])):
            notes.append(f"Workbench: {who['name']}'s order ({name.lower()} for a {str(o.get('weapon')).lower()}) couldn't be built: the weapon isn't on them anymore, or it can't take another."); continue
        if any(have.get(p, 0) < n for p, n in need.items()):
            notes.append(f"Workbench: {who['name']}'s {name.lower()} couldn't be built: the parts weren't in their pouch by tonight."); continue
        for p, n in need.items():
            have[p] -= n
            if not have[p]: have.pop(p)
        w.setdefault("mods", []).append(o["mod"])
        built.append(f"{name.lower()} for {who['name']}'s {w['name'].lower()}")
        data["craft_log"] = (data.get("craft_log") or [])[-200:] + [{"day": day, "who": who["name"], "weapon": w["name"], "mod": o["mod"]}]
    if filled:
        M = data["molotovs"]
        notes.append(f"Molotovs: {len(filled)} more in the crate ({', '.join(dict.fromkeys(filled))}), {MOLO_FUEL * len(filled)} L of fuel. {M['n']} of {MOLO_MAX} for the horde, +{MOLO_DEFENSE * M['n']} defense. Most filled: {max(M['by'], key=M['by'].get)}.")
    if built:
        notes.append(f"The workbench: {SMITH}, the camp's Weaponsmith, built " + "; ".join(built) + ". Shout him out in the Reel.")
RARE_PARTS = ["Springs", "Oil filter", "Small fuel canister"]
def gift_give(data, who, w, notes):
    """What was in the box: a part (always in the pouch, even a full one) or a piece of gear."""
    if w.get("gear"):
        went = gear_in(data, who, dict(w["gear"]), notes)
        notes.append(f"Present: {who['name']} got a {w['gear']['name'].lower()}. " + ("They carry it now." if went == "carried" else f"It went to their {went}.")); return w["gear"]["name"]
    who.setdefault("parts", {}); who["parts"][w["part"]] = who["parts"].get(w["part"], 0) + 1; return w["part"]
def gifts_settle(data, notes, day, rng):
    """Presents (data.json "gifts"): opened on the Today sheet on their day (daily_settle puts those parts in the pouches). Anyone who never
    got to theirs still gets the part tonight, so nobody goes without. "part" is "rare" or a part's name; "only" sets one aside for somebody ({"part": ..} or {"gear": ..}, and a "note" on the tag)."""
    for g in data.get("gifts") or []:
        if g.get("day") != day or g.get("done") or not g.get("part"): continue
        if "opened" not in g: notes.append("!! PRESENTS NOT HANDED OUT (the server didn't answer). Tell Claude before the next nightly."); continue
        late = {}
        for s in data.get("survivors", []):
            if s.get("status") == "dead" or s["name"] in g["opened"] or (s.get("joined") or 1) > day: continue
            own = (g.get("only") or {}).get(s["name"]) or {}
            w = {"gear": own["gear"]} if own.get("gear") else {"part": own.get("part") or (rng.choice(RARE_PARTS) if g["part"] == "rare" else g["part"])}
            late[s["name"]] = gift_give(data, s, w, notes)
        g["done"] = True
        notes.append(f"{g.get('why', 'Presents')}: {len(g['opened'])} opened their present" + (": " + ", ".join(f"{w} ({p.lower()})" for w, p in g["opened"].items()) if g["opened"] else "") + f". The other {len(late)} found theirs waiting tonight.")
def parts_banked(data, runs, notes):
    S = {x["name"]: x for x in data.get("survivors", [])}
    got = []
    for r in runs:
        who = S.get(r.get("who"))
        for p in r.get("parts") or []:
            if p not in PARTS: continue
            if who is None: notes.append(f"!! GEAR CHECK: a part ({p}) was found by {r.get('who')}, who isn't on the roster."); continue
            part_in(data, who, p, notes); got.append(f"{who['name']}: {p.lower()}")
    if got: notes.append("Parts for the workbench, brought home today: " + ", ".join(got) + ".")

STREAK_SCRAP = [(12, 3), (8, 2), (5, 1)]          # a survivor's best streak of the day -> scrap for the camp
STREAK_SCRAP_MAX = 6

def streaks_settle(data, notes, day, add):
    """Kill streaks from play mode (the Kills board): the best of the day gets a note, and 5x or better earns the camp scrap."""
    try:
        import requests
        best = {k: int(v) for k, v in ((requests.get(f"{SCAV_API}/kills", params={"day": day}, timeout=20).json() or {}).get("best") or {}).items() if int(v) >= 3}
    except Exception as e:
        log(f"!! kill streaks unavailable: {e}"); return
    data.setdefault("overnight", {})["best"] = best      # for the morning letter: where everybody came on the board
    if not best:
        return
    scrap = min(STREAK_SCRAP_MAX, sum(next((s for k, s in STREAK_SCRAP if v >= k), 0) for v in best.values()))
    if scrap:
        add("Scrap", scrap, "kill streaks")
    top = sorted(best.items(), key=lambda x: -x[1])[:3]
    notes.append("Kill streaks: " + ", ".join(f"{w} {v}x" for w, v in top) + (f". The big ones brought in {scrap} scrap." if scrap else "."))
    data["streak_best"] = {"day": day, "who": top[0][0], "n": top[0][1]}

def daily_settle(data, notes, day):
    """Login rewards, daily challenges and the supply crate (the server keeps the list): camp items go in the Cache,
    parts and gear go to whoever earned them. Badges are copied onto the site's own data so they never get lost."""
    try:
        import requests
        r = requests.get(f"{SCAV_API}/daily", params={"day": day, "settle": 1}, timeout=20); r.raise_for_status(); j = r.json()
    except Exception as e:
        log(f"!! daily rewards unavailable: {e}")
        notes.append("!! DAILY REWARDS NOT PAID (the server didn't answer). Tell Claude before the next nightly.")
        return
    swaps_get(day)                                   # which of today's finds they already have
    S = {x["name"]: x for x in data.get("survivors", [])}
    for g in data.get("gifts") or []:
        if g.get("day") == day: g.setdefault("opened", {})      # the server answered: we know who opened theirs
    camp, parts, crate, boxed = {}, {}, None, []
    for w in j.get("rewards") or []:
        who = S.get(w.get("who"))
        if w.get("item"):
            CACHE_IN[w["item"]] = CACHE_IN.get(w["item"], 0) + int(w.get("amt") or 0); camp[w["item"]] = camp.get(w["item"], 0) + int(w.get("amt") or 0)
        if w.get("why") == "supply drop": crate = w.get("who")
        if w.get("why") == "the Courier" and w.get("part"): notes.append(f"The Courier: {w.get('who')} caught it.")
        if w.get("why") == "a locked box" and w.get("part") and w.get("who") not in boxed: boxed.append(w.get("who"))
        if not who or who.get("status") == "dead": continue
        if w.get("why") == "gift":          # a present
            if w.get("gear") and (spent(BROKEN, who["name"], w["gear"].get("name")) or spent(HANDED, who["name"], w["gear"].get("name"))):
                got = w["gear"]["name"]; notes.append(f"Present: {who['name']} got a {got.lower()}, and has had it since they opened it.")
            else: got = gift_give(data, who, w, notes)
            gf = next((g for g in data.get("gifts") or [] if g.get("day") == day), None)
            if gf is not None: gf.setdefault("opened", {})[who["name"]] = got
            continue
        if w.get("part"):
            part_in(data, who, w["part"], notes); parts.setdefault(who["name"], []).append(w["part"].lower())
        if w.get("gear"):
            src = {"the Courier": "The Courier's pack", "a locked box": "Locked box"}.get(w.get("why"), "Supply crate")
            if spent(BROKEN, who["name"], w["gear"].get("name")) or spent(HANDED, who["name"], w["gear"].get("name")):
                notes.append(f"{src}: {who['name']} pulled a {w['gear']['name'].lower()} out of it, and has had it since."); continue
            went = gear_in(data, who, w["gear"], notes)
            notes.append(f"{src}: {who['name']} pulled a {w['gear']['name'].lower()} out of it. " + ("They carry it now." if went == "carried" else f"It went to their {went}."))
    if boxed: notes.append("Locked boxes opened by: " + ", ".join(boxed) + ".")
    if crate: notes.append(f"Supply drop: {crate} got to the crate first.")
    if j.get("full"): notes.append("All three daily challenges: " + ", ".join(j["full"]) + ".")
    if camp: notes.append("Daily rewards for the Cache: " + ", ".join(f"+{a} {i.lower()}" for i, a in camp.items()) + ".")
    if parts: notes.append("Parts earned: " + "; ".join(f"{w} ({', '.join(p)})" for w, p in parts.items()) + ".")
    names = {"regular": "Regular", "lifer": "Lifer", "slayer": "Slayer", "reaper": "Reaper", "rampage": "Legend", "angler": "Angler", "trophy": "Trophy Catch",
             "shiny": "Shiny", "hunter": "Hunter", "stag": "White Stag", "scout": "Scavenger", "crate": "First There", "dutiful": "Dutiful"}
    new = [f"{w} ({names.get(b, b)})" for w, m in (j.get("badges") or {}).items() for b, d in m.items() if d == day]
    if new: notes.append("New badges: " + ", ".join(new) + ".")
    for w, m in (j.get("badges") or {}).items():
        if w in S: S[w]["badges"] = m
    for f in j.get("feed") or []:
        if f.get("b"): notes.append(f"Big moment: {f['who']} {f['s']}.")

BROKEN = {}                                         # finds broken down before they were ever handed out: {(who, name): how many}
HANDED = {}                                         # finds they already have: the server hands gear over as they get home (a "find" in GET /swaps)
SWAPS = {"day": None, "j": None}
def swaps_get(day):
    """Everything that moved gear today, asked for once a night, so every step works from the same list. None if the server can't be reached:
    then nothing counts as handed over, and tonight's finds go out the old way."""
    if SWAPS["day"] == day: return SWAPS["j"]
    SWAPS.update(day=day, j=None); HANDED.clear(); BROKEN.clear()
    for i in range(3):
        try:
            import requests
            r = requests.get(f"{SCAV_API}/swaps", timeout=20); r.raise_for_status(); SWAPS["j"] = r.json(); break
        except Exception as e:
            log(f"!! swaps unavailable (try {i + 1}): {e}"); time.sleep(3 * (i + 1))
    for d in (SWAPS["j"] or {}).get("deals") or []:
        if d.get("day") != day or d.get("kind") not in ("find", "fbreak"): continue
        w = HANDED if d["kind"] == "find" else BROKEN; k = (d.get("a"), str(d.get("ag"))); w[k] = w.get(k, 0) + 1
    return SWAPS["j"]
def spent(counts, who, name):
    """One of these was already dealt with today (handed over, or broken down): tick it off."""
    if counts.get((who, name), 0) <= 0: return False
    counts[(who, name)] -= 1; return True
def gear_orders(data, notes, day, add):
    """What people did with their spares today (GET /swaps), before tonight's finds are handed out, so the room they made counts. The same order the
    server and the page use: out of the armory (claim), carried instead (use), then broken down at the bench (break, fbreak) or left in the armory (store)."""
    j = swaps_get(day)
    if not j: notes.append("!! GEAR: the server didn't answer, so nothing people carried, traded or broke down today went through. Tell Claude."); return
    S = {x["name"]: x for x in data.get("survivors", [])}
    deals = [d for d in j.get("deals") or [] if d.get("day") == day and d.get("a") in S]
    slim = lambda g: {k: g[k] for k in ("kind", "name", "icon", "mods") if g.get(k)}
    seen, ids = {}, {}
    for x in data.get("surplus") or []:
        k = "|".join([str(x.get("from") or ""), str(x.get("name")), str(x.get("day") or 0)]); seen[k] = seen.get(k, 0) + 1; ids[f"{k}|{seen[k]}"] = x
    took, broke, left = [], [], []
    for d in (x for x in deals if x["kind"] == "find"):      # today's finds: in their hands since they got home
        if d.get("it"): S[d["a"]].setdefault("locker", []).append(slim(d["it"]))
    for d in (x for x in deals if x["kind"] == "claim"):
        a, it = S[d["a"]], ids.pop(d.get("sid"), None)
        if not it: notes.append(f"!! GEAR CHECK: {a['name']} took a {str(d.get('ag')).lower()} from the armory, but it isn't there."); continue
        data["surplus"] = [x for x in data["surplus"] if x is not it]
        a.setdefault("locker", []).append(slim(it)); took.append(f"{a['name']} took a {it['name'].lower()}")
    bought, sold, shipped = [], [], []
    for d in (x for x in deals if x["kind"] == "buy" and x.get("it")):      # off Odell's shelf in Millbrook
        S[d["a"]].setdefault("locker", []).append(slim(d["it"])); bought.append(f"{d['a']} got a {str(d.get('ag')).lower()}" + (" (the one thing he had all week)" if d.get("week") else ""))
    def pull(a, name):
        it = next((g for g in a.get("locker", []) if g.get("name") == name), None)
        if it: a["locker"] = [g for g in a["locker"] if g is not it]
        return it
    for d in (x for x in deals if x["kind"] == "use"):
        a = S[d["a"]]; it = pull(a, d.get("ag"))
        if not it: notes.append(f"!! GEAR CHECK: {a['name']} asked to carry their {str(d.get('ag')).lower()}, but it isn't in their footlocker. Nothing moved."); continue
        sl = gear_slot(it)
        for cur in [x for x in a.get("gear", []) if sl and gear_slot(x) == sl]:
            a["gear"] = [x for x in a["gear"] if x is not cur]; a.setdefault("locker", []).append({**slim(cur), **({"keep": True} if cur.get("keep") else {})})
        a.setdefault("gear", []).append(it)
        if not d.get("auto"): notes.append(f"Footlocker: {a['name']} took the {it['name'].lower()} out of their footlocker and carries it now.")
    scrap = 0
    for d in (x for x in deals if x["kind"] in ("break", "fbreak", "store", "sent") or x["kind"] == "buy" and x.get("part")):
        a, name = S[d["a"]], str(d.get("ag"))
        if d["kind"] == "buy":
            if d["part"] in PARTS: part_in(data, a, d["part"], notes); bought.append(f"{a['name']} got {name.lower()}")
            continue
        if d["kind"] != "fbreak":
            it = pull(a, name)
            if not it: notes.append(f"!! GEAR CHECK: {a['name']}'s {name.lower()} was meant to be {'broken down' if d['kind'] == 'break' else 'traded in Millbrook' if d['kind'] == 'sent' else 'left in the armory'}, but it isn't in their footlocker. Nothing moved."); continue
            if d["kind"] == "sent": (sold if d.get("to") == "odell" else shipped).append(f"{a['name']}'s {name.lower()}"); continue
            if d["kind"] == "store": data.setdefault("surplus", []).append({**slim(it), "from": a["name"], "day": data.get("day")}); left.append(f"{a['name']} left a {name.lower()}"); continue
        scrap += int(d.get("scrap") or 0)
        if d.get("part") in PARTS: part_in(data, a, d["part"], notes)
        broke.append(f"{a['name']}'s {name.lower()}" + (f" ({d['part'].lower()})" if d.get("part") else ""))
    if scrap: add("Scrap", scrap, "gear broken down at the workbench")
    if broke: notes.append(f"Broken down at the workbench: {'; '.join(broke)}. +{scrap} scrap.")
    if sold: notes.append(f"Sold to Odell in Millbrook: {'; '.join(sold)}.")
    if bought: notes.append(f"Off Odell's shelf in Millbrook: {'; '.join(bought)}." + (" Name the big one in the Reel." if any("all week" in x for x in bought) else ""))
    if shipped: notes.append(f"Spares put aboard the tugboat for the next cargo run: {'; '.join(shipped)}.")
    if took or left: notes.append(f"The armory: {'; '.join(took + left)}. {len(data.get('surplus') or [])} things in it now.")

def swaps_settle(data, notes, day):
    """Trades agreed on the camp board today go through tonight."""
    j = swaps_get(day)
    if not j: return
    S = {x["name"]: x for x in data.get("survivors", [])}
    def take(who, name):
        if name in PARTS:
            if (who.get("parts") or {}).get(name, 0) <= 0: return None
            who["parts"][name] -= 1
            if not who["parts"][name]: who["parts"].pop(name)
            return {"kind": "part", "name": name}
        it = next((g for g in who.get("locker", []) if g.get("name") == name), None)
        if it: who["locker"].remove(it)
        return it
    def put(who, it):
        if it.get("kind") == "part": part_in(data, who, it["name"], notes)
        else: who.setdefault("locker", []).append(it)
    done = []
    for d in j.get("deals") or []:
        if d.get("day") != day or d.get("kind") not in ("gift", "swap"): continue      # everything else went through in gear_orders
        a, b = S.get(d.get("a")), S.get(d.get("b"))
        if not a or not b: continue
        if d.get("kind") == "gift":
            it = take(a, d.get("ag"))
            if not it: notes.append(f"!! GEAR CHECK: {a['name']}'s gift of a {str(d.get('ag')).lower()} to {b['name']} didn't go through: it isn't in their footlocker anymore."); continue
            stow(data, b, it, notes, f" (a gift from {a['name']})")
            done.append({"day": day, "kind": "gift", "from": a["name"], "to": b["name"], "item": it["name"]})
            notes.append(f"Trade: {a['name']} gave their {it['name'].lower()} to {b['name']}, no strings attached. Name it in the Reel.")
        elif d.get("kind") == "swap":
            x, y = take(a, d.get("ag")), take(b, d.get("bg"))
            if not x or not y:                                       # one side's gone: put back what we took
                if x: put(a, x)
                if y: put(b, y)
                continue
            put(b, x); put(a, y)
            done.append({"day": day, "kind": "swap", "a": a["name"], "ag": x["name"], "b": b["name"], "bg": y["name"]})
            notes.append(f"Trade: {a['name']} swapped their {x['name'].lower()} to {b['name']} for a {y['name'].lower()}. Name it in the Reel.")
    if done:
        data["trades"] = (data.get("trades") or [])[-40:] + done

CACHE_IN = {}
CAMP_CAP = {"Food": 15, "Water": 10, "Ammo": 20, "Medicine": 3, "Scrap": 10}    # same as the scavenging server's daily amounts

def scavenged(day, sent=None):
    """What followers carried home on foot that day (play mode on the site), from the scavenging server: ({item: amt}, [runs]).
    What went past the day's amount (Scavenging v2) comes back in CACHE_IN, for the Cache.
    "sent" = the places the camp's runs went tonight; a run into an infestation clears it (the server only takes this once a day)."""
    try:
        import requests
        params = {"day": day, **({"runs": ",".join(sent)} if sent and not DRY else {})}
        j = requests.get(f"{SCAV_API}/totals", params=params, timeout=20).json()
        if sent is not None:
            INFEST.clear(); INFEST.update(j.get("infest") or {})
            CACHE_IN.clear(); CACHE_IN.update({k: int(v) for k, v in (j.get("cache") or {}).items() if int(v) > 0})
        return {k: int(v) for k, v in (j.get("totals") or {}).items() if int(v) > 0}, j.get("runs") or []
    except Exception as e:                          # never let it stop the night
        log(f"!! scavenging tally unavailable: {e}")
        return {}, []

def keep_stockpile(data, outings, rng, new_day):
    """Runs bring things home, everyone eats, generators burn fuel, the fence wears. Returns (ledger, notes)."""
    ledger, notes = {}, []
    def add(name, amt, why):
        r = stock_row(data, name)
        if not r or not amt:
            return 0
        before = r[1]
        r[1] = max(0, r[1] + amt if name in CAMP_CAP else min(r[2], r[1] + amt))     # CAMP_CAP items are trimmed at the end, after everyone's eaten
        if r[1] != before:
            ledger.setdefault(name, []).append((r[1] - before, why))
        return r[1] - before
    present = [s for s in data["survivors"] if s.get("status") != "dead" and s.get("joined", 1) <= data["day"]]

    # one-off story bonuses set by hand in data.json, e.g. {"item": "Food", "amt": 8, "why": "Tanny's jerky", "note": "..."}
    for b in data.pop("camp_bonus", []):
        add(b["item"], b["amt"], b.get("why", "bonus"))
        if b.get("note"):
            notes.append(b["note"])

    # story beats written ahead and queued by day in data.json "story_queue":
    #   {"day": 17, "text": "...", "who": "Asa", "item": "Fuel", "amt": -2, "why": "..."}
    # "who" (optional) must be alive and with the camp or the beat waits a night; "item"/"amt" is an optional cost or gain
    queue = data.get("story_queue") or []
    for b in [b for b in queue if b.get("day") == new_day]:
        who = next((s for s in present if s["name"] == b["who"]), None) if b.get("who") else None
        if b.get("who") and (not who or who.get("status") == "dead"):
            b["day"] = new_day + 1
            continue
        if b.get("item") and b.get("amt"):
            add(b["item"], b["amt"], b.get("why", "story"))
        if b.get("intel"):                       # a scouting report: what the scouts saw changes how the camp holds on horde night
            data.setdefault("intel", {}).update(b["intel"])
        if b.get("gear") and who:                # a story beat can hand someone a keepsake: {"kind", "name", "icon"}
            if not any(g.get("name") == b["gear"].get("name") for g in who.get("gear", [])):
                who.setdefault("gear", []).append(b["gear"])
        for name in b.get("gear_to") or []:      # ...or the same gear to several people: {"gear": {...}, "gear_to": ["Toast", "Shawn"]}
            g = next((s for s in present if s["name"] == name and s.get("status") != "dead"), None)
            if g and b.get("gear") and not any(x.get("name") == b["gear"].get("name") for x in g.get("gear", [])):
                g.setdefault("gear", []).append(dict(b["gear"]))
        if b.get("away_talk"):                   # what a crew on the road says on the radio from now on (the live map plays it)
            for s in present:
                if s.get("status") == "away" and s.get("away_with"):
                    s["away_talk"] = b["away_talk"]
        if b.get("income"):                      # a lasting source the story opened up (Millbrook trade): appended to data.json "income"
            data.setdefault("income", []).extend(b["income"])
        if b.get("highlight"):                   # ...and a line on their profile
            data.setdefault("highlights", []).append({"day": new_day - 1, **b["highlight"]})
        if b.get("text"):
            notes.append(b["text"])
    left = [b for b in queue if b.get("day", 0) > new_day]
    if left:
        data["story_queue"] = left
    else:
        data.pop("story_queue", None)

    # loot and ammo from today's outings
    for o in outings:
        if not o.get("squad"):
            continue
        add("Ammo", -AMMO_USE.get(o.get("difficulty"), 6), f"{o['target']} run")
        if o.get("kind") == "run" and any(r["outcome"] != "dead" for r in o["results"]):
            wb = WHEELBARROW if has_feat(data, "wheelbarrow") else 1                 # Hudson's wheelbarrow from the 4-H show barn: more comes home
            for item, amt in LOOT.get(o.get("key"), {}).items():
                mult = (haul_scale(len(present)) if item in SCALED_LOOT else 1) * wb    # a bigger camp sends bigger squads with more packs
                add(item, round(amt * mult * (1 if o.get("first") else .5) * rng.uniform(.75, 1.25)), o["target"])
            run = next((r for r in data.get("runs", []) if r["dest"] == o.get("key")), {})
            haul = run.get("haul")
            if haul and o.get("first") and not run.get("haul_taken"):      # a one-time find set by hand in data.json (a locked gun locker...)
                run["haul_taken"] = new_day
                for item, amt in haul.get("stock", {}).items():
                    add(item, amt, haul.get("why", o["target"]))
                if haul.get("note"):
                    notes.append(haul["note"])
                given = hand_out(data, haul.get("gear", []), [r["name"] for r in o["results"] if r["outcome"] != "dead"], present)
                if given:
                    notes.append("Handed out: " + ", ".join(f"{n} gets the {g['name'].lower()}" for n, g in given) + ".")

    # finished missions pay out once ("gain"), and some keep giving every night after ("income": the windmill, the milk cows)
    for o in outings:
        if o.get("kind") == "mission" and o.get("mission_status") == "done" and any(r["outcome"] != "dead" for r in o["results"]):
            m = next((m for m in data.get("missions", []) if m.get("poi") == o.get("key")), {})
            for item, amt in (m.get("gain") or {}).items():
                add(item, amt, m.get("name", o["target"]))
            for item, amt in (m.get("income") or {}).items():
                data.setdefault("income", []).append({"item": item, "amt": amt, "why": m.get("name", o["target"])})
            if m.get("done_note"):
                notes.append(m["done_note"])
            crew = [r["name"] for r in o["results"] if r["outcome"] != "dead"]
            weapons = [g for g in m.get("gear", []) if g.get("kind") == "weapon"]
            given = hand_out(data, weapons, crew, present) if weapons else []
            for g in (g for g in m.get("gear", []) if g.get("kind") != "weapon"):      # armor: the squad first, then whoever has none
                bare = [s for s in present if s.get("status") != "dead" and not has_gear(s, g["kind"])]
                if not bare:
                    break
                who = min(bare, key=lambda s: (0 if s["name"] in crew else 1, present.index(s)))
                who.setdefault("gear", []).append(dict(g)); given.append((who["name"], g))
            if given:
                notes.append("Handed out: " + ", ".join(f"{n} gets the {g['name'].lower()}" for n, g in given) + ".")
            for p in m.get("recruit", []):           # someone found alive inside comes home with the squad
                if not any(s["name"] == p["name"] for s in data["survivors"]):
                    data["survivors"].append({**p, "joined": new_day})
                    notes.append(f"{p['name']} came home with the squad: {p.get('bio', '')}".strip())
            if m.get("broadcast"):
                data["broadcast"] = {"day": new_day, **m["broadcast"]}
            if m.get("feature") and not has_feat(data, m["feature"].get("id")):     # something they built, drawn on the map from now on
                data.setdefault("features", []).append({**m["feature"], "day": new_day})
            have = data.setdefault("zombie_types", ["walker"])
            for z in m.get("unlock_zombies", []):
                if z not in have:
                    have.append(z)
                    notes.append(m.get("unlock_note") or f"Something new out there: {z}s.")
    # camp jobs: the people who stayed home today work their jobs
    out_today = {n for o in outings for n in o.get("squad", [])} | mission_crew(data)
    home = [s for s in present if s.get("status") not in ("injured", "away") and s["name"] not in out_today]
    jobs = {}
    for s in home:
        job = CAMP_JOBS.get(role_of(s))
        if job:
            jobs.setdefault(job, []).append(s["name"])
    hurt_jobs = [s for s in present if s.get("status") == "injured" and CAMP_JOBS.get(role_of(s))]
    for s in home:                                           # Unemployed: between jobs since the world ended, so he covers for whoever's hurt
        if role_of(s) == "Unemployed" and hurt_jobs:
            h = hurt_jobs.pop(0); item, amt, why = CAMP_JOBS[role_of(h)]
            jobs.setdefault((item, amt, f"{why}, covering for {h['name']}"), []).append(s["name"])
    done = []
    for (item, amt, why), names in jobs.items():
        got = add(item, amt * len(names), why)
        if got:
            done.append(f"{' and '.join(names) if len(names) < 3 else f'{len(names)} of them'} ({why}): +{got} {item.lower()}")
    chefs = [s["name"] for s in home if role_of(s) in ("Chef", "Cook")]
    if chefs:
        got = add("Food", math.ceil(len(present) * CHEF_STRETCH), f"{chefs[0]}'s cooking")
        if got:
            done.append(f"{chefs[0]} stretched every meal: +{got} food")
    if done:
        notes.append("Camp jobs: " + "; ".join(done) + ".")
    # rain catchers: the engineers set barrels and tarps on every roof and gutter, so the catch grows with the camp; the sky decides how good a night it is
    engineers = [s for s in present if role_of(s) == "Engineer" and s.get("status") != "dead"]
    if engineers:
        sky = (data.get("weather") or {}).get("kind", "clear")
        catch = round(len(present) / RAIN_CATCH_PER * RAIN_CATCH_SKY.get(sky, 1))
        got = add("Water", catch, "rain catchers") if catch else 0
        if got:
            who = [f"{s['name']} (@{s['ig']})" if s.get("ig") else s["name"] for s in engineers]
            who = who[0] if len(who) == 1 else ", ".join(who[:-1]) + " and " + who[-1]
            how = {"rain": "It rained all night and every barrel filled.", "storm": "A storm came through and the barrels overflowed.",
                   "snow": "Most of it froze, but the barrels still caught some."}.get(sky, "")
            notes.append(f"Rain catchers: {len(present)} of us, barrels on every roof and gutter: +{got} water. {how} "
                         f"Shoutout to the engineers who set them up and keep them running: {who}.".replace("  ", " "))

    # followers playing as their survivor on the site scavenged around town; the scavenging server kept the day's tally (capped)
    sent = sorted({o.get("key") for o in outings if o.get("key") and o.get("results") and any(r["outcome"] != "dead" for r in o["results"])})
    got, runs = scavenged(new_day - 1, sent)
    for c in INFEST.get("cleared", []):                  # one of tonight's runs walked into an infestation the twins left
        place = POI_NAMES.get(c["p"], c["p"])
        add("Food", 6, f"the pile the dead were guarding at {place}"); add("Ammo", 4, f"the pile the dead were guarding at {place}")
        crew = next((o for o in outings if o.get("key") == c["p"]), None)
        hurt = None
        if crew and rng.random() < .4:
            alive = [r for r in crew["results"] if r["outcome"] == "ok"]
            if alive:
                r = rng.choice(alive); s = next((x for x in data["survivors"] if x["name"] == r["name"]), None)
                if s:
                    r["outcome"], r["detail"] = "injured", "hurt clearing the infestation, out until Day " + str(new_day + 1)
                    s.update(status="injured", injury="hurt clearing an infestation", injured_until=new_day + 1, injured_on=new_day - 1); hurt = s["name"]
        notes.append(f"INFESTATION at {place}: " + ("players had already found it, so the crew knew what was waiting. " if c.get("found") else "nobody knew. The crew walked in on a building packed with the dead the twins had led there. ")
                     + "They fought through and cleared it out: the pile the dead were sitting on came home (+6 food, +4 ammo)." + (f" {hurt} got hurt doing it." if hurt else ""))
    for x in INFEST.get("found", []):
        notes.append(f"INFESTATION found: {x.get('by')} searched {POI_NAMES.get(x['p'], x['p'])} and it was packed with the dead the twins had led there. It's marked on the map now. Clear it with a run there, or it spreads.")
    if INFEST.get("hidden"):
        notes.append(f"Somewhere in town, {INFEST['hidden']} infestation{'s' if INFEST['hidden'] != 1 else ''} nobody has found yet. (Don't say where: nobody knows.)")
    if got:
        for item, amt in got.items():
            add(item, amt, "followers' scavenging runs")
        who = Counter(r.get("who") for r in runs if r.get("who"))
        top = ", ".join(n for n, _ in who.most_common(3))
        notes.append(f"Scavenging: {len(runs)} run{'s' if len(runs) != 1 else ''} out on foot by followers playing as their survivors brought in "
                     + ", ".join(f"+{a} {i.lower()}" for i, a in got.items()) + (f". Busiest out there: {top}." if top else "."))
    # Scavenging v2: what came in past the day's amount went to the Cache outside the fence. The Cache tops the stockpile up to
    # a full day's worth of each item on slower days, so the camp grows at a steady pace however busy it gets.
    data["overnight"] = {}                       # last night's news for the morning letter, written fresh every time
    daily_settle(data, notes, new_day - 1)       # login rewards, challenges and the supply crate: camp items join tonight's Cache
    cache = data.setdefault("cache", {})
    for item, amt in CACHE_IN.items():
        cache[item] = cache.get(item, 0) + amt
    cap = {k: round(v * 1.5) for k, v in CAMP_CAP.items()} if any(f.get("id") == "board" for f in data.get("features", [])) else CAMP_CAP
    topped = {}
    for item, have in list(cache.items()):
        room = max(0, cap.get(item, 0) - got.get(item, 0))
        moved = add(item, min(have, room), "the Cache") if have and room else 0
        if moved: cache[item] = have - moved; topped[item] = moved
    for k in [k for k, v in cache.items() if v <= 0]: cache.pop(k)
    if CACHE_IN:
        notes.append("The Cache: runs brought in more than the stockpile takes in a day, so " + ", ".join(f"{a} {i.lower()}" for i, a in CACHE_IN.items()) + " went into the Cache outside the fence.")
    if topped:
        notes.append("The Cache topped up the stockpile: " + ", ".join(f"+{a} {i.lower()}" for i, a in topped.items()) + ".")
    if runs:
        haul = Counter()
        for r in runs: haul[r.get("who")] += sum(int(v) for v in (r.get("got") or {}).values())
        data.setdefault("overnight", {})["home"] = {w: n for w, n in haul.items() if w and n > 0}      # for the morning letter
        best, n_best = haul.most_common(1)[0] if haul else (None, 0)
        if best and n_best > 0:
            notes.append(f"Top scavenger today: {best}, +{n_best} brought home. Name them in the Reel.")
    caught = [(f[1], f[0], r.get("who")) for r in runs for f in (r.get("fish") or []) if not (len(f) > 2 and f[2])]
    shiny = [(f[0], f[1], r.get("who")) for r in runs for f in (r.get("fish") or []) if len(f) > 2 and f[2]]
    if caught:                                       # fishing: how many came home, and the biggest one
        lb, sp, who = max(caught)
        notes.append(f"Fishing: {len(caught) + len(shiny)} fish landed and carried home. Biggest today: {who}'s {lb} lb {sp}.")
    for sp, lb, who in shiny:                        # one fish in 300 comes up shiny: a shoutout in the Reel, and a place on the list for good
        title = SHINY_TITLE.get(sp, "shiny " + sp)
        ig = next((x.get("ig") for x in data.get("survivors", []) if x.get("name") == who), None)
        notes.append(f"SHINY CATCH: {who}{f' (@{ig})' if ig else ''} landed a {title.lower()}, {lb} lb (+6 food). One fish in 300 comes up shiny. Shout them out in the Reel and tag them in the caption.")
        data.setdefault("shiny_catches", []).append({"who": who, "species": sp, "lb": lb, "day": new_day - 1})
    game = [(f[1], f[0], r.get("who")) for r in runs for f in (r.get("game") or []) if not (len(f) > 2 and f[2])]
    stags = [(f[0], f[1], r.get("who")) for r in runs for f in (r.get("game") or []) if len(f) > 2 and f[2]]
    if game or stags:                                # hunting in the west woods: how many came home, and the biggest
        kinds = Counter(f[1] for f in game)
        line = ", ".join(f"{n} {'geese' if sp == 'goose' and n > 1 else sp + ('s' if n > 1 and sp not in ('deer', 'moose') else '')}" for sp, n in kinds.most_common())
        big = max(game) if game else None
        notes.append(f"Hunting: {len(game) + len(stags)} animals brought home ({line})." + (f" Biggest: {big[2]}'s {big[0]} lb {big[1]}." if big else ""))
    for sp, lb, who in stags:                        # the white stag: one deer in 150
        ig = next((x.get("ig") for x in data.get("survivors", []) if x.get("name") == who), None)
        if sp == "white moose":
            notes.append(f"THE WHITE MOOSE: {who}{f' (@{ig})' if ig else ''} brought down the white moose over in Millbrook, {lb} lb (+10 food). One moose in 25. Shout them out in the Reel and tag them in the caption.")
        else: notes.append(f"THE WHITE STAG: {who}{f' (@{ig})' if ig else ''} brought down the white stag in the west woods, {lb} lb (+8 food). Shout them out in the Reel and tag them in the caption.")
        data.setdefault("shiny_catches", []).append({"who": who, "species": sp, "lb": lb, "day": new_day - 1, "hunt": True})
    done_day = new_day - 1
    if done_day % 7 == 0:                            # the fishing week ends: biggest of each kind, for the Reel
        ws, best = done_day - 6, {}
        for d in range(ws, done_day + 1):
            for r in (runs if d == done_day else scavenged(d)[1]):
                for f in (r.get("fish") or []):
                    if len(f) > 2 and f[2]: continue          # shiny fish have their own list, not the records
                    sp, lb = f[0], f[1]
                    if sp not in best or lb > best[sp][0]: best[sp] = (lb, r.get("who"), d)
        if best:
            order = ["black drum", "striper", "bluefish", "summer flounder", "sea bass", "scup", "mackerel", "common carp", "catfish", "largemouth bass", "crappie", "yellow perch", "bluegill"]
            recs = "; ".join(f"{sp}: {best[sp][1]}, {best[sp][0]} lb" for sp in order if sp in best)
            notes.append(f"Fishing records for the week (Days {ws}-{done_day}): {recs}. Name the winners in the Reel.")
            data.setdefault("fish_records", []).append({"week": [ws, done_day], "best": {sp: {"who": w, "lb": lb, "day": d} for sp, (lb, w, d) in best.items()}})
    gear_orders(data, notes, new_day - 1, add)       # spares moved today: the armory, the workbench, what they chose to carry
    for item, amt in air_night(data, notes, new_day - 1).items(): add(item, amt, "Supply Call")      # the radio tower, if they held it last night
    gear_selftest(notes)                             # the hand-out rules still keep every find (see gear_selftest)
    for r in runs:                                   # rare finds: the gear goes on the finder's card
        who = next((x for x in data.get("survivors", []) if x.get("name") == r.get("who")), None)
        for g in r.get("gear") or []:
            if not isinstance(g, dict): continue
            if who is None:
                notes.append(f"!! GEAR CHECK: a {g.get('name', 'rare find')} was found by {r.get('who')}, who isn't on the roster. Add it by hand."); continue
            if spent(BROKEN, who["name"], g.get("name")):      # they chose to break it down instead of keeping it
                data["gear_log"] = (data.get("gear_log") or [])[-300:] + [{"day": done_day, "who": who["name"], "name": g.get("name"), "at": g.get("at"), "went": "broken down"}]; continue
            where = (POI_NAMES.get(g.get("at")) or "town") if isinstance(g.get("at"), str) else "town"
            if spent(HANDED, who["name"], g.get("name")):      # it was theirs the moment they got home (gear_orders wrote it down)
                data["gear_log"] = (data.get("gear_log") or [])[-300:] + [{"day": done_day, "who": who["name"], "name": g.get("name"), "at": g.get("at"), "went": "handed over"}]
                notes.append(f"Rare find: {who['name']} found a {g.get('name', 'something').lower()} scavenging at {where}, and has had it since they got home."); continue
            before = gear_held(data, who, g.get("name"))
            went = gear_in(data, who, g, notes)            # better than what's in that slot: carried (the old one to the footlocker); else stowed
            if gear_held(data, who, g.get("name")) <= before:   # it should always be one more than before; never let a find vanish
                went = stow(data, who, g, notes, " (put there by the gear check)")
                notes.append(f"!! GEAR CHECK: {who['name']}'s {g.get('name', 'find').lower()} didn't land on their card, so it went to their {went}. Tell Claude: the hand-out code has a bug.")
            data["gear_log"] = (data.get("gear_log") or [])[-300:] + [{"day": done_day, "who": who["name"], "name": g.get("name"), "at": g.get("at"), "went": went}]
            notes.append(f"Rare find: {who['name']} found a {g.get('name', 'something').lower()} scavenging at {where}. " + ("They carry it now." if went == "carried" else "It went in their footlocker (they've got better, or it's a spare to trade)." if went == "footlocker" else "Their footlocker was full: it's in the camp's armory, on hold for them for 3 days."))
        nid = r.get("note")                          # a scavenger found one of the townspeople's notes
        if nid:
            n = next((n for n in data.get("notes") or [] if n.get("id") == nid and not n.get("found_day")), None)
            if n:
                n.update(found_day=new_day - 1, found_by=r.get("who"), found_with=[], found_at=n.get("dest"))   # the day they actually found it, so it shows on the page tomorrow
                notes.append(f"Found note: {r.get('who')} found {n.get('what')} at {POI_NAMES.get(n.get('dest'), n.get('dest'))} while scavenging, from {n.get('by')}. It's on the Found Notes page.")
    parts_banked(data, runs, notes)              # parts for Hudson's workbench
    swaps_settle(data, notes, new_day - 1)       # trades agreed on the camp board today
    boat_settle(data, notes, new_day - 1)        # the tugboat to Millbrook
    aid_settle(data, notes, new_day - 1, add)
    cargo_settle(data, notes, new_day - 1, add, rng)  # what went over on her, and what came back
    mill_settle(data, notes, new_day - 1)        # Millbrook's locked buildings, once it's open
    crafts_settle(data, notes, new_day - 1)      # what Hudson built at the workbench tonight
    streaks_settle(data, notes, new_day - 1, add); data.setdefault("overnight", {})["day"] = new_day   # the day's kill streaks: a shoutout, and scrap for the big ones
    looks_sync(data)                             # the camp mirror
    for inc in data.get("income", []):          # the windmill, the milk cows, Mateen's roof garden once it grows...
        if new_day >= inc.get("from_day", 0):
            add(inc["item"], inc["amt"], inc["why"])

    # everyone eats and drinks (except those away from camp: a crew on the road feeds itself)
    n = len([s for s in present if s.get("status") != "away"])
    short = stock_get(data, "Food") < n or stock_get(data, "Water") < n
    add("Food", -n, "eaten"); add("Water", -n, "drunk")
    data["hungry_days"] = data.get("hungry_days", 0) + 1 if short else 0
    if short:
        notes.append("The camp went to bed hungry." if data["hungry_days"] < 2 else f"Day {data['hungry_days']} without enough to eat.")
    if data["hungry_days"] >= 2:
        weak = [s for s in present if not s.get("protected") and s.get("status") not in ("injured", "away")]
        if weak:
            s = rng.choice(weak)
            s.update(status="injured", injury="collapsed from hunger", injured_until=new_day + 2)
            notes.append(f"{s['name']} collapsed from hunger and is out until Day {s['injured_until']}.")

    # medicine speeds healing: one dose a night takes a day off an injury
    for s in present:
        if s.get("status") == "injured" and s.get("injured_until", 0) > new_day and s.get("injured_on") != data["day"] and stock_get(data, "Medicine") >= 1:   # starts the night after
            add("Medicine", -1, f"{s['name']}'s injury")
            s["injured_until"] -= 1

    # running generators burn fuel; an empty tank means the lights go out until there's more
    for g in data.get("power", []):
        if g.get("status") != "running":
            continue
        burn = g.get("burn", 2)
        if stock_get(data, "Fuel") >= burn:
            add("Fuel", -burn, g["name"])
            if g.pop("dry", None):
                notes.append(f"The {g['name']} is back on.")
        elif not g.get("dry"):
            g["dry"] = True
            notes.append(f"The {g['name']} ran out of fuel and went dark.")
    # what each running generator gives back every night (data.json power[].yield, e.g. {"Fuel": 8}: the gas pumps fill our cans)
    for g in data.get("power", []):
        if g.get("status") == "running" and not g.get("dry"):
            for item, amt in (g.get("yield") or {}).items():
                add(item, amt, g["name"])

    # the dead wear the fence down; builders and scrap patch it up
    lit_now = any(g.get("status") == "running" and not g.get("dry") for g in data.get("power", []))
    add("Barricades", -(FENCE_WEAR - FLOOD_WEAR if lit_now else FENCE_WEAR), "the dead at the fence" + (" (the floodlight keeps them back)" if lit_now else ""))
    builders = [s for s in present if s.get("role") == "Builder" and s.get("status") not in ("injured", "away")]
    for b in builders:
        if stock_get(data, "Scrap") >= 3 and stock_get(data, "Barricades") < 100:
            add("Scrap", -3, "fence repairs"); add("Barricades", 5, f"{b['name']} rebuilt a section")
    if stock_get(data, "Barricades") < 70 and stock_get(data, "Scrap") >= 4:
        add("Scrap", -4, "fence repairs"); add("Barricades", 4, "patched with scrap")
    if stock_get(data, "Barricades") <= 0:
        victims = [s for s in present if not s.get("protected") and s.get("status") not in ("dead", "away")]
        if victims:
            s = rng.choice(victims)
            s.update(status="injured", injury="caught when the fence gave way", injured_until=new_day + 3)
            notes.append(f"The fence gave way in the night. {s['name']} was caught and is out until Day {s['injured_until']}.")
        add("Barricades", 30, "emergency barricade")
    # the stockpile's limit: applied only now, so what came in can be eaten tonight first. Whatever still doesn't fit goes to the Cache, not in the bin
    extra = {}
    for item in CAMP_CAP:
        r = stock_row(data, item)
        if r and r[1] > r[2]:
            extra[item] = r[1] - r[2]; r[1] = r[2]
            cache[item] = cache.get(item, 0) + extra[item]
            ledger.setdefault(item, []).append((-extra[item], "no room, into the Cache"))
    if extra:
        notes.append("The stockpile is full, so the extra went into the Cache: " + ", ".join(f"{a} {i.lower()}" for i, a in extra.items()) + ".")
    if cache:
        notes.append("In the Cache now: " + ", ".join(f"{a} {i.lower()}" for i, a in cache.items()) + ". (Build projects can be paid from it.)")
    data["stock_change"] = {k: sum(a for a, _ in v) for k, v in ledger.items()}
    return ledger, notes


def days_left(data, name):
    n = max(1, len([s for s in data["survivors"] if s.get("status") not in ("dead", "away") and s.get("joined", 1) <= data["day"]]))
    return stock_get(data, name) // n


# ---------------------------------------------------------------- 6. the power project
# Each generator in data.json "power" can list what it needs to run: things a run brings back ("dest"), a skill someone in
# camp has ("role"), or enough people ("people"). Needs get ticked off as the story goes; when they're all met it runs.
def power_progress(data, outings, new_day, ledger=None):
    living = [s for s in data["survivors"] if s.get("status") != "dead" and s.get("joined", 1) <= new_day]
    came_back = {o.get("key") for o in outings if o.get("results") and any(r["outcome"] != "dead" for r in o["results"])}
    news, busy, lit = [], set(), False      # each skill works on one generator a night, and only one comes on per night
    for g in data.get("power", []):
        needs = g.get("needs") or []
        if not needs or g.get("status") == "running":
            continue
        if g.get("status") == "rumor" and g.get("found_by") in came_back:
            g["status"] = "found"
            news.append(f"Found the {g['name']} during the {g['found_by']} run.")
        if g.get("status") == "rumor":
            continue
        for n in needs:
            if n.get("done"):
                continue
            hit = (n.get("dest") and n["dest"] in came_back) \
                or (n.get("role") and n["role"] not in busy and any(s["role"] == n["role"] and s.get("status") not in ("injured", "away") for s in living)) \
                or (n.get("people") and len(living) >= n["people"])
            if not hit and n.get("fuel") and stock_get(data, "Fuel") >= n["fuel"]:    # "bring fuel" counts as done if the stockpile already has it
                hit = True
                stock_row(data, "Fuel")[1] -= n["fuel"]
                if ledger is not None:
                    ledger.setdefault("Fuel", []).append((-n["fuel"], f"{g['name']}'s first tank, from the stockpile"))
                data.setdefault("stock_change", {})["Fuel"] = data.get("stock_change", {}).get("Fuel", 0) - n["fuel"]
            if hit and n.get("role"):
                busy.add(n["role"])
            if hit:
                n["done"], n["day"] = True, new_day - 1
                news.append(f"{g['name']}: {n['label']} ✓")
        done = sum(1 for n in needs if n.get("done"))
        if done == len(needs) and not lit:
            lit = True
            g["status"], g["on_day"] = "running", new_day - 1
            g.pop("progress", None)
            news.append(f"⚡ The {g['name']} is RUNNING. {g.get('powers', '')}")
        elif done:
            g["status"], g["progress"] = "repairing", round(done / len(needs) * 100) if done < len(needs) else 99
        break                                # the power project works one generator at a time, in order
    return news


def research_progress(data, outings, new_day):
    """The camp's research into the twins (data.json "research"): opens on its from_day, then ticks off its needs like a power project.
    "dest" needs tick when that mission or run comes home, "role" when the camp has someone in that job, and "story" needs only when Sam's story marks them."""
    r = data.get("research")
    if not r or new_day < r.get("from_day", 0) or r.get("status") == "ready":
        return []
    living = [s for s in data["survivors"] if s.get("status") not in ("dead", "injured", "away") and s.get("joined", 1) <= new_day]
    came_back = {o.get("key") for o in outings if o.get("results") and any(x["outcome"] != "dead" for x in o["results"])
                 and o.get("mission_status") in (None, "done")}       # a multi-night mission only counts once it's finished
    news = []
    if r.get("status") != "open":
        r["status"], r["opened"] = "open", new_day - 1
        news.append(f"🔬 New camp project: {r['name']}. {r.get('clue', '')}")
    for n in r.get("needs", []):
        if n.get("done") or n.get("story"):
            continue
        if (n.get("dest") and n["dest"] in came_back) or (n.get("role") and any(s["role"] == n["role"] for s in living)):
            n["done"], n["day"] = True, new_day - 1
            news.append(f"{r['name']}: {n['label']} ✓")
    done = sum(1 for n in r.get("needs", []) if n.get("done"))
    r["progress"] = round(done / max(1, len(r.get("needs", []))) * 100)
    if done == len(r.get("needs", [])):
        r["status"] = "ready"
        news.append(f"🔬 {r['name']} is complete. {r.get('ready', '')}")
    return news


def power_wants(data):
    """Run destinations that would tick off an open power need, for the vote to favor."""
    out = []
    for g in data.get("power", []):
        if g.get("status") in ("found", "repairing"):
            out += [(n["dest"], g["name"], n["label"]) for n in g.get("needs", []) if n.get("dest") and not n.get("done")]
    return out


# ---------------------------------------------------------------- 7. tomorrow's vote
# the word people comment for each place (must be easy to type and not contain another option's word)
LABELS = {"millclinic": "CLINIC", "millsheriff": "SHERIFF", "millcannery": "CANNERY", "millschool": "SCHOOL", "watertower": "WATER TOWER", "gunshop": "GUN SHOP", "port": "PIER", "firestation": "FIRE STATION", "cold": "COLD STORAGE", "airfreight": "AIR FREIGHT",
          "showbarn": "SHOW BARN", "hunter": "CABIN", "harbor": "HARBOR", "storage": "STORAGE UNITS", "surplus": "SURPLUS"}
EMOJI = {"twins": "🪓", "pharmacy": "💊", "diner": "🍳", "gas": "⛽", "market": "🛒", "hardware": "🔨", "gunshop": "🔫", "port": "⚓", "ranger": "🌲",
         "hangar": "🛩", "firestation": "🚒", "maple": "🏘", "storage": "📦", "mall": "🛍", "freight": "🚂", "farm": "🌾", "fair": "🎡",
         "harbor": "⛵", "hunter": "🏕", "cold": "🧊", "greenhouse": "🌱", "airfreight": "🛫", "checkpoint": "🪖", "surplus": "🎒", "windmill": "💧", "watertower": "🚰", "harvest": "🌽", "cattle": "🐄", "fortify": "🧱",
         "bank": "🏦", "funhouse": "🤡", "arcade": "🕹", "showbarn": "🐄", "hospital": "🏥", "police": "🚓", "terminal": "🛬", "radio": "📡", "fort": "🏰"}
UNLOCK = {"easy": 1, "medium": 2, "hard": 4, "deadly": 6}     # healthy survivors needed before a difficulty shows up in the vote

VOTE_PROMPT = """You write the daily vote for Oakhaven, an Instagram zombie survival story told by a gravelly narrator.
Tomorrow is Day {day}. Here is what happened today:
{recap}

The survivors can go to one of these places tomorrow (the word in capitals is what followers comment):
{options}

Write:
  "q": the vote question, starting with "Day {day}." then one or two short, tense sentences that set up the choice from today's events. Under 140 characters.
  "desc": for each option word, one short line (under 70 characters) on why it's tempting or what the risk is. Don't promise what they'll find.
Only use facts from the recap above: don't invent what happened, who was there or what was found.
Reply with only JSON like {{"q": "...", "desc": {{"WORD": "..."}}}}."""


def vote_options(data, new_day, rng, missions_ok=True):
    healthy = [s for s in data["survivors"] if s.get("status") not in ("dead", "injured", "away") and s.get("joined", 1) <= new_day]
    n = len(healthy)
    ok = lambda diff: n >= UNLOCK.get(diff, 2)
    runs = [r for r in data.get("runs", []) if ok(r.get("difficulty", "easy"))]
    fresh = [r for r in runs if not r.get("done_day")]
    again = sorted([r for r in runs if r.get("done_day")], key=lambda r: r["done_day"])   # longest since the last visit first
    pool = [("run", r) for r in (fresh[:2] + again)[:5]]          # new places turn up beside ones we know
    picks = rng.sample(pool, min(3, len(pool)))
    missions = [m for m in data.get("missions", []) if m.get("poi") and m.get("status") != "done" and n >= SQUAD_SIZE.get(m.get("difficulty", "hard"), 4)
                and new_day >= m.get("from_day", 0) and not m.get("story_only")]   # "from_day": keep a mission off the ballot until a set day; "story_only": only when a story beat puts it there
    if missions_ok and missions and picks and rng.random() < .5:
        picks[-1] = ("mission", rng.choice(missions))
    known = []
    want, pw = {}, power_wants(data)
    for d, g, l in pw:
        if g == pw[0][1]:                    # the power project works one generator at a time, in order: the first unfinished one sets the ballot
            want.setdefault(d, (g, l))
    if want and not any(it.get("dest") in want for _, it in picks):     # one option always moves the power project along
        r = next((r for r in runs if r["dest"] in want), None)
        if r:
            picks = picks[:2] + [("run", r)]
    if days_left(data, "Food") < 3 and not any(LOOT.get(it.get("dest"), {}).get("Food", 0) >= 8 for k, it in picks if k == "run"):
        r = next((r for r in fresh + again if LOOT.get(r["dest"], {}).get("Food", 0) >= 8), None)
        if r and all(it is not r for _, it in picks):
            picks = picks[:1] + [("run", r)] + picks[2:] if len(picks) > 1 else picks + [("run", r)]
    wt = next((m for m in missions if m.get("poi") == "watertower"), None)
    if wt and missions_ok and days_left(data, "Water") < 2 and all(it is not wt for _, it in picks):    # out of water: tapping the tower is always on the ballot
        picks = (picks[:2] if len(picks) >= 3 else picks) + [("mission", wt)]
    pin = next((m for m in missions if m.get("pin")), None)
    if pin and missions_ok and all(it is not pin for _, it in picks):     # "pin": true keeps a story mission on every ballot until it's voted in
        picks = picks[:1] + [("mission", pin)] + picks[2:] if len(picks) > 1 else picks + [("mission", pin)]
    known = [k for k in INFEST.get("known", []) if k not in {c["p"] for c in INFEST.get("cleared", [])}]
    inf = next((r for r in runs if r["dest"] in known), None)
    if inf and all(it is not inf for _, it in picks):    # a found infestation is always on the ballot until somebody clears it
        picks = picks[:1] + [("run", inf)] + picks[2:] if len(picks) > 1 else picks + [("run", inf)]
    while len(picks) < 3 and again:
        r = again.pop(0)
        if all(it is not r for _, it in picks):
            picks.append(("run", r))
    out = []
    for kind, it in picks:
        key = it["poi"] if kind == "mission" else it["dest"]
        label = LABELS.get(key, key.upper())
        if any(label in o["label"] or o["label"] in label for o in out):
            continue
        out.append({"kind": kind, "key": key, "label": label, "place": place_name(kind, it), "difficulty": it.get("difficulty", "easy"),
                    "hint": it.get("goal") if kind == "mission" else ("INFESTED: packed with the dead the twins led there. Clear it before it spreads." if key in known else f"needed for the {want[key][0]}: {want[key][1]}" if key in want else ("visited before" if it.get("done_day") else "never searched"))})
    return out


def ballot_options(data, ballot):
    """A ballot set by a story beat: {"day": 5, "keys": ["gunshop", "fortify", "windmill", "harvest"]}."""
    out = []
    for k in ballot.get("keys", []):
        t = find_target(data, k)
        if not t or (t[0] == "mission" and t[1].get("status") == "done"):
            continue
        kind, it = t
        key = it["poi"] if kind == "mission" else it["dest"]
        out.append({"kind": kind, "key": key, "label": LABELS.get(key, key.upper()), "place": place_name(kind, it), "difficulty": it.get("difficulty", "easy"),
                    "hint": it.get("goal") if kind == "mission" else ("visited before" if it.get("done_day") else "never searched")})
    return out


def next_vote(data, new_day, rng, recap, problems):
    active = next((m for m in data.get("missions", []) if m.get("status") == "active"), None)
    left = active.get("days", 3) - active.get("days_done", 0) if active else 0
    inside = f"the squad is still inside {place_name('mission', active)} ({left} more night{'s' if left != 1 else ''})" if active else ""
    ballot = data.get("ballot") if (data.get("ballot") or {}).get("day") == new_day else None
    opts = ballot_options(data, ballot) if ballot else vote_options(data, new_day, rng, missions_ok=not active)
    if active:
        opts = [o for o in opts if o["kind"] == "run"]          # while the squad is inside, the vote sends a small group on a run
    if len(opts) < 2:
        if active:
            return {"q": f"Day {new_day}. No vote today: {inside}.", "opts": [], "how": "Comment your name and your job to move in."}
        return {"q": f"Day {new_day}. Nowhere left to vote on tonight.", "opts": [], "how": "Comment your name and your job to move in."}
    q, desc = (f"Day {new_day}. While {inside}, where does a small group go?" if active else f"Day {new_day}. Where does the squad go next?"), {}
    if active:
        recap += f"\nThe main squad ({', '.join(active.get('squad', []))}) is still inside {place_name('mission', active)}: this vote sends a separate small group on a run."
    if os.environ.get("ANTHROPIC_API_KEY"):
        try:
            import anthropic
            lines = "\n".join(f"- {o['label']}: {o['place']} ({o['difficulty']}{', a mission: ' + o['hint'] if o['kind'] == 'mission' else ', ' + o['hint']})" for o in opts)
            msg = anthropic.Anthropic().messages.create(model=MODEL, max_tokens=4000, messages=[{"role": "user", "content": VOTE_PROMPT.format(day=new_day, recap=recap, options=lines)}])
            text = "".join(getattr(b, "text", "") for b in msg.content if getattr(b, "type", "") == "text")
            got = json.loads(text[text.index("{"): text.rindex("}") + 1])
            if str(got.get("q", "")).startswith(f"Day {new_day}"):
                q = str(got["q"])[:200]
            desc = {str(k).upper(): str(v)[:90] for k, v in (got.get("desc") or {}).items()}
        except Exception as e:
            log(f"!! Writing the vote failed, using plain wording: {e}")
            problems.append(f"Vote wording: {e}")
    fallback = {"easy": "A quick run. Low risk.", "medium": "Further out. More of them.", "hard": "Dangerous. Bring a medic.", "deadly": "Not everyone comes back."}
    words = [o["label"] for o in opts]
    return {"q": q,
            "opts": [[o["label"], 0, desc.get(o["label"]) or fallback.get(o["difficulty"], ""), o["key"], EMOJI.get(o["key"], "")] for o in opts],
            "how": f"Comment {', '.join(words[:-1])} or {words[-1]} (or its emoji) on the Day {new_day} Reel. One vote per account, your last comment counts. Name a second place too, and if enough of you ask for it, a separate group goes there as well."}


# ---------------------------------------------------------------- main
def main():
    data = json.load(open(DATA_FILE, encoding="utf-8"))
    # GitHub often starts the scheduled run hours late. If the day was already advanced by hand (the Run workflow button)
    # in the last 12 hours, the late scheduled run skips, so a day is never advanced twice.
    if os.environ.get("GITHUB_EVENT_NAME") == "schedule" and time.time() - data.get("last_run", 0) < 12 * 3600:
        log("Already advanced in the last 12 hours (by hand). Skipping this scheduled run.")
        return
    day = data["day"]
    rng = random.Random(f"oakhaven-{day}-{os.environ.get('OAKHAVEN_SEED', '')}")
    problems = []
    try:
        ig = fetch_instagram(data.get("last_run"))
    except Exception as e:                                 # an expired token shouldn't stop the story: the day still advances
        log(f"!! Instagram failed: {e}")
        problems.append(f"Instagram: {e}")
        ig = None
    comments = ig["comments"] if ig else []

    day_crew = {n for r in (data.get("day_runs") or {}).get("runs", []) for n in r.get("crew", [])}
    day_lines, day_finds = settle_day_runs(data, day, rng)
    winner, tally, support, voters = count_vote(data, comments)
    tiebreak = None
    if not winner and tally:                             # a tie: Sam's call if one is set in data.json vote "tiebreak", otherwise a coin flip
        top = max(tally.values())
        tied = sorted(k for k, v in tally.items() if v == top)
        call = str((data.get("vote") or {}).get("tiebreak", "")).upper()
        winner = call if call in tied else rng.choice(tied)
        tiebreak = f"{' / '.join(tied)} tied. " + (f"Sam broke the tie: {winner}." if call in tied else f"A coin flip picked {winner}.")
    keys = {o[0].upper(): o[3] for o in (data.get("vote") or {}).get("opts", []) if len(o) > 3}
    split = second_group(data, winner, support, voters, keys)
    called = str((data.get("vote") or {}).get("second", "")).upper()   # Sam can send a second group himself: data.json vote "second"
    if not split and called and winner and called != winner:
        split = {"word": called, "support": support.get(called, 0), "need": 0, "called": True}
    outings = todays_outing(data, keys.get(winner, winner), rng, keys.get(split["word"], split["word"]) if split else None, day_crew)
    if split and not any(o.get("second") for o in outings):
        split = None                                       # not enough people to spare today
    new_day = day + 1
    back = [(o.get("key"), [r["name"] for r in o["results"] if r["outcome"] != "dead"]) for o in outings if o.get("squad") and o.get("kind") == "run"]
    find_note(data, day, rng, [(k, alive[0], alive) for k, alive in back if alive])
    find_echo(data, day, rng, [(k, alive[0], alive) for k, alive in back if alive])
    trips = scout_trips(data, new_day, rng, outings)
    roll_weather(data, new_day, random.Random(f"oakhaven-weather-{new_day}-{os.environ.get('OAKHAVEN_SEED', '')}"))
    ledger, stock_notes = keep_stockpile(data, outings, rng, new_day)
    horde = horde_night(data, rng, day)
    healed = heal(data, new_day)
    returned = come_home(data, new_day)
    story = trips + run_schedule(data, new_day, rng)

    living_ig = {s.get("ig", "").lower() for s in data["survivors"] if s.get("status") != "dead"}
    living_ig |= {str(p.get("ig", "")).lower() for p in data.get("waitlist", [])}
    living_ig |= {str(i).lower() for i in (data.get("twins") or {}).get("ig", [])}   # the twins' players are already in the story; their comments never sign them up
    try:
        parsed = read_joins(comments, living_ig, list(keys)) if comments else []
        if DRY and not comments:
            parsed_test = read_joins([{"username": "test_jake", "text": "Jake here, I'll be the mechanic. Scared of birds."},
                                      {"username": "test_vote", "text": "DINER!!"}], set())
            log(f"Claude self-test (not saved): {parsed_test}")
    except Exception as e:
        log(f"!! Reading join comments failed: {e}")
        problems.append(f"Claude: {e}")
        parsed = []
    added = add_survivors(data, parsed)
    power_news = power_progress(data, outings, new_day, ledger)
    power_news += research_progress(data, outings, new_day)

    if ig:
        data["followers"] = ig["followers"]
    unlocked = milestone_unlocks(data, new_day)
    undead = update_undead(data, outings, len(day_lines), horde, rng)
    question_lines = story_questions(data, comments, new_day)
    if data.get("lamps_out"):                             # a cut floodlight stays dark until it's spliced (the map reads this too)
        data["lamps_out"] = [l for l in data["lamps_out"] if l.get("until", 0) > new_day] or None
        if data["lamps_out"] is None: data.pop("lamps_out")
    if data.get("send_next"):                             # used up tonight
        data["send_next"] = [x for x in data["send_next"] if x.get("day", 0) >= new_day] or None
        if data["send_next"] is None: data.pop("send_next")
    data["day"] = new_day
    gifts_settle(data, stock_notes, day, rng)      # Christmas and the like
    entry = {"day": day, "vote": {"question": (data.get("vote") or {}).get("q"), "results": tally, "winner": winner, "tiebreak": tiebreak,
                                  "second": {"place": split["word"], "asked": split["support"]} if split else None,
                                  "reel": ig["reel"]["permalink"] if ig and ig.get("reel") else None},
             "outings": outings, "healed": healed, "joined": [s["name"] for s in added], "waiting": len(data.get("waitlist", [])), "power": power_news,
             "stock": data.get("stock_change", {}), "camp": stock_notes,
             "horde": horde, "returned": returned, "story": story, "day_runs": day_lines,
             "notes": [n["id"] for n in (data.get("notes") or []) + (data.get("echoes") or []) if n.get("found_day") == day] or None}
    data.setdefault("log", []).append(entry)
    data["log"] = data["log"][-60:]                      # keep the file small: the last two months

    # recap for writing tomorrow's Reel
    lines = [f"# Oakhaven: Day {day} recap", ""]
    if tally:
        lines.append(f"**Vote:** {', '.join(f'{k} {v}' for k, v in tally.items())}. Winner: {winner or 'tie, no winner'}.")
    if tiebreak:
        lines.append(f"**Tie:** {tiebreak}")
    lines += question_lines
    if split:
        lines.append((f"**Second group:** {tally[split['word']]} of you voted {split['word']}, so Sam sent a small group there as well." if tally.get(split['word']) else f"**Second group:** Sam sent a small group to {split['word']} as well.") if split.get("called") else
                     f"**Second group:** {split['support']} of {voters} voters asked for {split['word']} as well, so a separate group went there too.")
    for o in outings:
        lines.append(f"**{'Second group run' if o.get('second') else o['kind'].title()}: {o['target']}** ({o['difficulty']}), squad: {', '.join(o['squad']) or 'nobody'}"
                     + (f" — mission {o['mission_status']}" if o.get("mission_status") else ""))
        for r in o["results"]:
            if r["outcome"] == "dead":
                lines.append(f"- † **{r['name']}** (@{r['ig']}) died. {r['detail']}")
            elif r["outcome"] == "injured":
                lines.append(f"- {r['name']} (@{r['ig']}) was hurt: {r['detail']}")
        if o.get("note"):
            lines.append(f"- {o['note']} The camp stayed behind the fence.")
        elif all(r["outcome"] == "ok" for r in o["results"]):
            lines.append("- Everyone came back in one piece.")
    if horde:
        lines.append(f"**Horde night (week {horde['week']}): the fence {horde['outcome'].upper()}.** {horde['strength']} of them against a defense of {horde['defense']}"
                     + (" — the twins at the front" if horde.get("led") else "")
                     + (f" (the floodlight drew more in, but it gave the shooters +{horde.get('flood', 0)} defense)" if horde["lit"] else "")
                     + (f" ({' and '.join(horde['intel_by'])}'s scouting: +{horde['intel']} defense, the camp knew which side to hold)" if horde.get("intel") else "")
                     + (f" (the radio tower, held for {horde['aired_w']} of 5 waves: +{horde['aired']} defense)" if horde.get("aired") else "")
                     + (f" ({horde['traps_note']}: +{horde['traps']} defense)" if horde.get("traps") else "") + f". Defenders: {', '.join(horde['defenders']) or 'nobody'}.")
        if horde.get("fire"):
            lines.append(f"- **{horde['fire']} Molotovs** went over the fence: +{MOLO_DEFENSE * horde['fire']} defense. Filled by " + ", ".join(f"{w} ({n})" for w, n in sorted(horde["fire_by"].items(), key=lambda q: -q[1])) + ".")
        if horde.get("cut"):
            lines.append(f"- Partway through the night, the **northeast floodlight went dark** (-{horde['cut']} defense, and the fence took more at that corner). "
                         "In the morning Frost found the power line cut clean on the outside of the fence. Not chewed. Cut. Nobody saw who did it. "
                         "Frost says he can splice it in two days.")
        for d_ in horde["dead"]:
            lines.append(f"- † **{d_}** was pulled over the fence.")
        for h_ in horde["hurt"]:
            lines.append(f"- Hurt: {h_}")
    if day_lines:
        lines.append("**Small runs today:** " + " · ".join(day_lines))
    for n_ in [n for n in data.get("notes") or [] if n.get("found_day") == day]:
        where = next((place_name("run", r) for r in data.get("runs", []) if r["dest"] == n_["dest"]), n_["dest"].title())
        lines.append(f"**Found a note:** {n_['found_by']} found {n_['what']} at {where}, written by {n_['by']}. Full text on the Found Notes page. "
                     f"For the Reel, end on a line or two of it:\n> " + n_["text"].replace("\n", "\n> "))
    for e_ in [e for e in data.get("echoes") or [] if e.get("found_day") == day]:
        first = next((n for n in data.get("notes") or [] if n["id"] == e_["after"].split("-")[0]), None)
        lines.append(f"**Tied to a found note{(' (' + first['by'] + ')') if first else ''}:** {e_['found_by']}'s crew, at the {next((place_name('run', r) for r in data.get('runs', []) if r['dest'] == e_['found_at']), e_['found_at'])}. "
                     "Shown under the note on the Found Notes page." + (f" Photo for the Reel: {e_['photo']} (stamp it DAY {day:02d} {e_.get('time', '15:10')} with photos/camera.py)." if e_.get("photo") else "")
                     + " For the Reel, a quiet beat:\n> " + e_["text"].replace("\n", "\n> "))
    if healed:
        lines.append(f"**Back on their feet:** {', '.join(healed)}")
    for r_ in returned:
        lines.append(f"**Back from scouting:** {r_}")
    for n_ in story:
        lines.append(f"**Story:** {n_}")
    L_ = undead["last"]
    lines.append(f"**Undead in Oakhaven:** {undead['count']:,} (−{L_['killed']} killed, +{L_['turned']} newly turned"
                 + (f", +{L_['arrived']:,} arrived with the horde" if L_["arrived"] else "") + ")")
    for u_ in unlocked:
        lines.append(f"**Milestone reached:** {u_} (shout out the new followers in the Reel!)")
    if data.get("broadcast", {}).get("day") == new_day:
        lines.append(f"**On the radio ({data['broadcast']['from']}):** {data['broadcast']['text']}")
    for n in power_news:
        rn = (data.get("research") or {}).get("name") or "~"
        lines.append(f"**{'Research' if n.startswith('🔬') or n.startswith(rn) else 'Power'}:** {n}")
    if ledger:
        parts = []
        for name, moves in ledger.items():
            parts.append(f"{name} {stock_get(data, name)} (" + ", ".join(f"{a:+d} {why}" for a, why in moves) + ")")
        lines.append("**Stockpile:** " + " · ".join(parts))
    fd, wd = days_left(data, 'Food'), days_left(data, 'Water')
    lines.append(f"**Supplies left:** food for {fd} day{'s' if fd != 1 else ''}, water for {wd} day{'s' if wd != 1 else ''}, {stock_get(data, 'Ammo')} rounds, fence at {stock_get(data, 'Barricades')}%")
    for n in stock_notes:
        lines.append(f"**Camp:** {n}")
    if data.get("horde"):
        left = data["horde"]["day"] - new_day
        lines.append(f"**Horde:** " + ("arrives TONIGHT (Day %d). Fence %d%%, %d rounds." % (data["horde"]["day"], stock_get(data, "Barricades"), stock_get(data, "Ammo"))
                                       if left == 0 else f"reaches the fence in {left} day{'s' if left != 1 else ''} (Day {data['horde']['day']})."))
    lines.append(f"**New survivors ({len(added)}):** " + (", ".join(f"{s['name']} the {s['role']} (@{s['ig']})" for s in added) or "none")
                 + (" (each brought a pack: " + ", ".join(f"+{v} {k.lower()}" for k, v in PACK.items()) + ")" if added else ""))
    if data.get("waitlist"):
        lines.append(f"**Still waiting to get in:** {len(data['waitlist'])}")
    lines.append(f"**Followers:** {data.get('followers')}  |  **Tomorrow is Day {new_day}**")
    data["vote"] = next_vote(data, new_day, rng, "\n".join(lines), problems)
    plan_day_runs(data, new_day, random.Random(f"oakhaven-day-{new_day}-{os.environ.get('OAKHAVEN_SEED', '')}"))
    v = data["vote"]
    lines.append(f"**Tomorrow's vote:** {v['q']}" + (" " + " / ".join(f"{(o[4] + ' ') if len(o) > 4 and o[4] else ''}{o[0]} ({o[2]})" for o in v["opts"]) if v["opts"] else ""))
    for p in problems:
        lines.append(f"**⚠ Problem:** {p}")
    report = "\n".join(lines) + "\n"
    log("\n" + report)

    if DRY:
        log("DRY_RUN: nothing written.")
        return
    data["last_run"] = int(time.time())
    json.dump(data, open(DATA_FILE, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    open(REPORT_FILE, "w", encoding="utf-8").write(report)


if __name__ == "__main__":
    main()
