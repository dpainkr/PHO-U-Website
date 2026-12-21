"""
Vẽ lại bản đồ quanh quán cho trang CONTACT  →  src/data/map.json
(chỉ chạy lại khi muốn vẽ lại bản đồ; web không cần mạng tới nguồn dữ liệu)

Nguồn: Overture Maps (dựng từ OpenStreetMap), bản 2026-12-16.0 — © OpenStreetMap contributors, Overture Maps Foundation.
Cách chạy:
  pip install pyarrow shapely
  python3 tools/build-map.py tải   # tải đường + toà nhà quanh quán về tools/map-cache/
  python3 tools/build-map.py       # vẽ lại src/data/map.json từ dữ liệu đã tải
"""
import json, math, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
CACHE = os.path.join(HERE, "map-cache")
OUT = os.path.join(HERE, "..", "src", "data", "map.json")
SITE = json.load(open(os.path.join(HERE, "..", "src", "data", "site.json"), encoding="utf-8"))

# Quán (ghim) và ga Seongsu
LAT, LNG = SITE["geo"]["lat"], SITE["geo"]["lng"]
ST_LAT, ST_LNG = 37.544444, 127.056111
# Khung bản đồ (mét): rộng 900 × cao 700, tâm lệch về phía ga để thấy cả quán lẫn ga
W, H = 900, 700
CX, CY = 70, -45  # tâm khung so với quán (x: sang đông, y: xuống nam)
KX = 111320 * math.cos(math.radians(LAT))
KY = 110990
BBOX = (LNG - 0.0060, LAT - 0.0040, LNG + 0.0075, LAT + 0.0045)  # W S E N (rộng hơn khung một chút)
RELEASE = "2026-12-16.0"


def fetch():
    import pyarrow.dataset as ds, pyarrow.compute as pc, pyarrow.parquet as pq
    from pyarrow import fs
    proxy = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")
    s3 = fs.S3FileSystem(anonymous=True, region="us-west-2", **({"proxy_options": proxy} if proxy else {}))
    w, s, e, n = BBOX
    os.makedirs(CACHE, exist_ok=True)
    for theme, cols in [("transportation/type=segment", ["geometry", "subtype", "class"]), ("buildings/type=building", ["geometry"])]:
        d = ds.dataset(f"overturemaps-us-west-2/release/{RELEASE}/theme={theme}", filesystem=s3, format="parquet")
        f = (pc.field("bbox", "xmin") < e) & (pc.field("bbox", "xmax") > w) & (pc.field("bbox", "ymin") < n) & (pc.field("bbox", "ymax") > s)
        t = d.to_table(filter=f, columns=cols)
        pq.write_table(t, os.path.join(CACHE, theme.split("=")[-1] + ".parquet"))
        print(theme, t.num_rows)


def xy(lng, lat):
    return ((lng - LNG) * KX - CX + W / 2, (LAT - lat) * KY - CY + H / 2)


def build():
    import pyarrow.parquet as pq
    from shapely import wkb, affinity
    from shapely.geometry import box
    from shapely.ops import transform

    frame = box(-20, -20, W + 20, H + 20)
    proj = lambda g: transform(lambda x, y, z=None: xy(x, y), g)
    px, py = xy(LNG, LAT)

    def d_of(geom, close=False):
        parts = []
        geoms = getattr(geom, "geoms", [geom])
        for g in geoms:
            if g.is_empty:
                continue
            rings = [g.exterior] if g.geom_type == "Polygon" else [g]
            for r in rings:
                pts = [(round(x), round(y)) for x, y in r.coords]
                pts = [p for i, p in enumerate(pts) if i == 0 or p != pts[i - 1]]
                if len(pts) < 2:
                    continue
                s = "M%d %d" % pts[0] + "".join("L%d %d" % p for p in pts[1:])
                parts.append(s + ("Z" if close else ""))
        return parts

    def dist(g):
        c = g.centroid
        return math.hypot(c.x - px, c.y - py)

    groups = {"major": [], "minor": [], "path": [], "rail": []}
    for r in pq.read_table(os.path.join(CACHE, "segment.parquet")).to_pylist():
        g = proj(wkb.loads(r["geometry"])).intersection(frame).simplify(0.8)
        if g.is_empty:
            continue
        sub, cls = r["subtype"], r["class"]
        if sub == "rail":
            k = "rail"
        elif cls in ("primary", "secondary", "tertiary", "trunk"):
            k = "major"
        elif cls in ("residential", "living_street", "service", "unclassified"):
            k = "minor"
        elif cls in ("footway", "pedestrian", "cycleway", "path", "steps"):
            k = "path"
        else:
            continue
        groups[k].append(g)

    blds = []
    for r in pq.read_table(os.path.join(CACHE, "building.parquet")).to_pylist():
        g = proj(wkb.loads(r["geometry"]))
        if not g.intersects(frame):
            continue
        g = g.intersection(frame).simplify(0.8)
        if not g.is_empty and g.area > 12:
            blds.append(g)

    out = {"w": W, "h": H, "pin": [round(px), round(py)], "station": [round(v) for v in xy(ST_LNG, ST_LAT)]}
    # Đường xếp theo khoảng cách tới quán: hiệu ứng "vẽ đường" sẽ lan ra từ quán
    for k, gs in groups.items():
        gs.sort(key=dist)
        out[k] = "".join(p for g in gs for p in d_of(g))
    blds.sort(key=dist)
    out["bld"] = "".join(p for g in blds for p in d_of(g, close=True))
    json.dump(out, open(OUT, "w", encoding="utf-8"), separators=(",", ":"))
    print("map.json", {k: len(v) if isinstance(v, str) else v for k, v in out.items()}, os.path.getsize(OUT), "bytes")


if __name__ == "__main__":
    fetch() if sys.argv[1:] == ["tải"] else build()
