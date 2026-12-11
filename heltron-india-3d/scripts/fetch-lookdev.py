"""Cache the CC0 source meshes and maps used by the Blender lounge."""
import concurrent.futures
import json
import os
from pathlib import Path
from urllib.request import Request, urlopen

cache = Path(os.environ.get("HELTRON_ART_CACHE", Path.home() / ".cache" / "heltron-art"))
def download(url, path):
    path.parent.mkdir(parents=True, exist_ok=True)
    if path.exists(): return
    with urlopen(Request(url, headers={"User-Agent": "Heltron architectural visualisation"}), timeout=80) as source:
        data = source.read()
    temporary = path.with_suffix(path.suffix + ".part")
    temporary.write_bytes(data)
    temporary.replace(path)
def prepare(name):
    folder = cache/name
    manifest = folder/"files.json"
    download("https://api.polyhaven.com/files/"+name, manifest)
    info = json.loads(manifest.read_text())
    if name not in {"oak_wood_planks","rough_linen"}:
        asset = info["gltf"]["1k"]["gltf"]
        download(asset["url"], folder/(name+".gltf"))
        for filename, entry in asset["include"].items(): download(entry["url"], folder/filename)
    elif "Diffuse" in info:
        download(info["Diffuse"]["1k"]["jpg"]["url"], folder/"color.jpg")

with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
    list(pool.map(prepare, ["sofa_02","modern_arm_chair_01","potted_plant_02","grass_bermuda_01","shrub_02","oak_wood_planks","rough_linen"]))
