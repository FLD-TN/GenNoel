"""Read every non-air block of a 1.21 Anvil world into a compact npz.
Usage: python read_world.py <world_dir> <out.npz>
Out: xyz (int32 N x 3), pid (uint16 N), names (palette strings with properties)."""
import io, pathlib, struct, sys, zlib
import numpy as np
import nbtlib

AIR = {"minecraft:air", "minecraft:cave_air", "minecraft:void_air"}


def chunks(path):
    data = path.read_bytes()
    if len(data) < 8192:
        return
    for i in range(1024):
        off = int.from_bytes(data[i * 4:i * 4 + 3], "big")
        if not off:
            continue
        p = off * 4096
        ln = struct.unpack(">I", data[p:p + 4])[0]
        comp = data[p + 4]
        raw = data[p + 5:p + 4 + ln]
        raw = zlib.decompress(raw) if comp == 2 else raw
        yield nbtlib.File.parse(io.BytesIO(raw))


def full_name(e):
    n = str(e["Name"])
    if "Properties" in e:
        n += "[" + ",".join("%s=%s" % (k, v) for k, v in sorted(e["Properties"].items())) + "]"
    return n


def main():
    world, out = pathlib.Path(sys.argv[1]), sys.argv[2]
    names, index = [], {}
    xs, ps = [], []
    ar = np.arange(4096)
    for rf in sorted((world / "region").glob("*.mca")):
        for c in chunks(rf):
            cx, cz = int(c["xPos"]), int(c["zPos"])
            for s in c.get("sections", []):
                bs = s.get("block_states")
                if bs is None:
                    continue
                pal = [full_name(e) for e in bs["palette"]]
                if len(pal) == 1:
                    if pal[0] in AIR:
                        continue
                    idx = np.zeros(4096, dtype=np.int64)
                else:
                    bits = max(4, (len(pal) - 1).bit_length())
                    per = 64 // bits
                    longs = np.array(bs["data"], dtype=np.int64).view(np.uint64)
                    li = ar // per
                    sh = ((ar % per) * bits).astype(np.uint64)
                    idx = ((longs[li] >> sh) & np.uint64((1 << bits) - 1)).astype(np.int64)
                gid = np.array([index.setdefault(n, len(index)) if n not in AIR else -1 for n in pal])
                for n in pal:
                    if n not in AIR and len(names) < len(index):
                        names.extend([None] * (len(index) - len(names)))
                g = gid[idx]
                m = g >= 0
                if not m.any():
                    continue
                k = ar[m]
                y = (k >> 8) + int(s["Y"]) * 16
                z = ((k >> 4) & 15) + cz * 16
                x = (k & 15) + cx * 16
                xs.append(np.stack([x, y, z], 1).astype(np.int32))
                ps.append(g[m].astype(np.uint16))
    names = [None] * len(index)
    for n, i in index.items():
        names[i] = n
    xyz = np.concatenate(xs)
    pid = np.concatenate(ps)
    np.savez_compressed(out, xyz=xyz, pid=pid, names=np.array(names))
    print("blocks", len(pid), "palette", len(names), "min", xyz.min(0), "max", xyz.max(0))


main()
