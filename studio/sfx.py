"""Makes the game's recorded sounds with ElevenLabs sound effects (run by the "Make sounds" workflow).
Reads studio/sfx/list.json; writes studio/sfx/<name>.mp3 for each one that isn't made yet (in out_dir).
Costs credits per sound, so only run it once Sam has OK'd the list."""
import json, os, sys, urllib.request, urllib.error
API = "https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_96"
key = os.environ.get("ELEVENLABS_API_KEY") or sys.exit("no ELEVENLABS_API_KEY")
out_dir = sys.argv[1] if len(sys.argv) > 1 else "studio/sfx"
only = set(sys.argv[2].split(",")) if len(sys.argv) > 2 and sys.argv[2] else None
os.makedirs(out_dir, exist_ok=True)
made = 0
for s in json.load(open("studio/sfx/list.json"))["sounds"]:
    path = os.path.join(out_dir, s["name"] + ".mp3")
    if os.path.exists(path) or (only and s["name"] not in only):
        continue
    body = {"text": s["text"], "duration_seconds": s["seconds"], "prompt_influence": 0.6}
    if s.get("loop"): body["loop"] = True
    req = urllib.request.Request(API, data=json.dumps(body).encode(), method="POST", headers={"xi-api-key": key, "Content-Type": "application/json", "Accept": "audio/mpeg"})
    try:
        with urllib.request.urlopen(req, timeout=300) as r: audio = r.read()
    except urllib.error.HTTPError as e:
        print(f"FAILED {s['name']}: {e.code} {e.read()[:300]!r}"); continue
    open(path, "wb").write(audio); made += 1; print(f"made {s['name']} ({len(audio)//1024} KB)")
print(f"{made} sounds made")
