"""Weekly backup of LuminaEther tables + site health check (stdlib only)."""
import datetime, json, os, sys, urllib.request

URL = os.environ["SUPABASE_URL"].rstrip("/")
KEY = os.environ["SUPABASE_SERVICE_KEY"]  # keep in GitHub Secrets, never in code

def get(url, headers=None):
    with urllib.request.urlopen(urllib.request.Request(url, headers=headers or {}), timeout=30) as r:
        return r.status, r.read()

out = {}
for table in ("profiles", "site_config", "news", "audit_log"):
    _, body = get(f"{URL}/rest/v1/{table}?select=*", {"apikey": KEY, "Authorization": "Bearer " + KEY})
    out[table] = json.loads(body)

os.makedirs("backups", exist_ok=True)
path = f"backups/{datetime.date.today()}.json"
with open(path, "w", encoding="utf-8") as f:
    json.dump(out, f, ensure_ascii=False, indent=1)
print("saved", path, {k: len(v) for k, v in out.items()})

site = os.environ.get("SITE_URL")
if site:
    status, _ = get(site)
    print("site status", status)
    sys.exit(0 if status == 200 else 1)
