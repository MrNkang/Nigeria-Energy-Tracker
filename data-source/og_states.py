"""Draw one 1200x630 link-preview image per state into public/og/, from src/data/states.json."""
import json, pathlib, sys
from playwright.sync_api import sync_playwright
root = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else pathlib.Path(__file__).parent.parent).resolve()
states = json.loads((root / "src/data/states.json").read_text())
levels = sorted({s["score"] for s in states}, reverse=True)
out = root / "public/og"; out.mkdir(parents=True, exist_ok=True)
P = [("Policy formulation", 3), ("Regulatory setup", 3), ("Infrastructure", 3), ("Market participation", 3), ("Performance", 5)]
CSS = """
*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:630px;background:#0D1E36;color:#fff;font-family:'Instrument Sans',sans-serif;font-weight:500;overflow:hidden;position:relative}
.strip{height:12px;background:#E4F995}
.pad{padding:44px 64px 0}
.lab{font-weight:600;font-size:21px;letter-spacing:.09em;text-transform:uppercase;color:rgba(255,255,255,.72)}
h1{font-weight:700;letter-spacing:-.03em;line-height:.95;font-size:96px;margin-top:26px;white-space:nowrap}
h1.long{font-size:72px}
.grid{display:grid;grid-template-columns:420px 1fr;gap:56px;align-items:end;margin-top:34px}
.score{font-weight:700;letter-spacing:-.03em;line-height:.82;font-size:230px;color:#E4F995;white-space:nowrap}
.score small{font-size:74px;color:rgba(255,255,255,.65);letter-spacing:0;margin-left:8px}
.rows{display:flex;flex-direction:column;gap:17px;padding-bottom:10px}
.row{display:grid;grid-template-columns:262px 1fr 54px;gap:16px;align-items:center}
.row span.n{font-weight:600;font-size:17px;letter-spacing:.07em;text-transform:uppercase;color:rgba(255,255,255,.78)}
.segs{display:flex;gap:7px}.seg{height:22px;flex:1;background:rgba(255,255,255,.16)}.seg.on{background:#fff}.seg.full{background:#E4F995}
.v{font-weight:700;font-size:20px;text-align:right}
.foot{position:absolute;left:64px;right:64px;bottom:40px;display:flex;justify-content:space-between;align-items:center}
.foot b{font-weight:700;font-size:24px;display:flex;align-items:center;gap:14px}.foot b i{width:26px;height:26px;background:#E4F995;display:block}
.foot span{font-weight:600;font-size:18px;letter-spacing:.09em;text-transform:uppercase;color:rgba(255,255,255,.6)}
"""
def html(s):
    rank = levels.index(s["score"]) + 1
    tied = sum(1 for x in states if x["score"] == s["score"]) > 1
    name = "Federal Capital Territory" if s["name"] == "FCT" else s["name"]
    rows = ""
    for (n, m), got in zip(P, s["pillars"]):
        segs = "".join('<span class="seg %s"></span>' % (("full" if got == m else "on") if k < got else "") for k in range(m))
        rows += '<div class="row"><span class="n">%s</span><span class="segs">%s</span><span class="v">%d/%d</span></div>' % (n, segs, got, m)
    return f"""<!doctype html><meta charset="utf-8"><style>{CSS}</style><div class="strip"></div><div class="pad">
<div class="lab">Nigeria Energy Tracker · 2026 ranking</div>
<h1 class="{'long' if len(name) > 12 else ''}">{name}</h1>
<div class="lab" style="margin-top:14px">Rank {'=' if tied else ''}{rank} · {s['region']}</div>
<div class="grid"><div class="score">{s['score']}<small>/17</small></div><div class="rows">{rows}</div></div></div>
<div class="foot"><b><i></i>nigeriaenergytracker.com</b><span>Indicators met · By Veriv Africa</span></div>"""
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport=dict(width=1200, height=630), device_scale_factor=1)
    for s in states:
        pg.set_content(html(s)); pg.wait_for_timeout(120)
        pg.screenshot(path=str(out / f"{s['slug']}.png"))
    b.close()
print(len(states), "images")
