"""Какие аккаунты Instagram видит ключ Meta. Ключ не печатается."""
import os, json, urllib.request, urllib.parse, urllib.error
V = "v27.0"; T = os.environ["META_TOKEN"]
def g(p, **k):
    k["access_token"] = T
    try: return json.loads(urllib.request.urlopen(f"https://graph.facebook.com/{V}/{p}?" + urllib.parse.urlencode(k), timeout=60).read())
    except urllib.error.HTTPError as e: return {"err": e.read().decode()[:300].replace(T, "***")}
print("me", g("me", fields="id,name")); r = g("me/accounts", fields="name,tasks,instagram_business_account{username,followers_count},connected_instagram_account{username}", limit=100)
print(json.dumps([{k: v for k, v in x.items() if k != "id"} for x in r.get("data", [])], ensure_ascii=False) if "data" in r else r)
p = g("me/permissions"); print([x["permission"] for x in p.get("data", []) if x.get("status") == "granted"] or p); d = g("debug_token", input_token=T).get("data", {}); print({k: d.get(k) for k in ("type", "application", "expires_at", "data_access_expires_at", "is_valid", "scopes")})
print("бизнесы", [x.get("name") for x in g("me/businesses", fields="name").get("data", [])])
