"""Turn a block dump (read_world.py npz) into a compact face mesh for the website.

Usage: python mesh.py <in.npz> <client.jar> <out.bin> [x0 y0 z0 x1 y1 z1] [--no-down] [--quant N] [--strip-flat Y] [--cut x0 z0 x1 z1]... [--shift dx dy dz]

Only faces that can be seen are kept, and neighbouring faces of the same colour are merged (greedy meshing).
The file stores colours, not block names, so the map itself can not be rebuilt from it.

Binary layout (little endian):
  magic 'NVOX', u16 version=1, u16 palette count P, i16 origin x y z
  P x (u8 r g b flags)   flags: 1 = see-through (glass), 2 = glows (light block)
  u32 quad count Q
  Q x (i16 x y z, u8 w h, u8 dir, u8 colour)   dir: 0 +x, 1 -x, 2 +y, 3 -y, 4 +z, 5 -z
  x y z = minimum corner of the face's first cell, relative to origin; w h = size along the two face axes.
"""
import io
import struct
import sys
import zipfile

import numpy as np
from PIL import Image

SKIP_SUFFIX = ("_sign", "_wall_sign", "_button", "_banner", "_wall_banner", "torch", "_head", "_wall_head", "_sapling",
               "rail", "_pressure_plate")
SKIP = {"barrier", "light", "bedrock", "structure_void", "wheat", "carrots", "potatoes", "beetroots", "tall_grass", "short_grass",
        "grass", "fern", "large_fern", "rose_bush", "lilac", "peony", "sunflower", "dandelion", "poppy", "azure_bluet",
        "lever", "redstone_wire", "tripwire", "tripwire_hook", "cobweb", "fire", "lava", "vine", "dead_bush",
        "sweet_berry_bush", "lily_pad", "item_frame", "end_rod", "iron_chain", "chain", "cake", "ladder"}
# rendered, but do not hide the faces of their neighbours
NON_OCCLUDING_SUFFIX = ("_slab", "_stairs", "_fence", "_fence_gate", "_wall", "_pane", "_trapdoor", "_door", "_leaves",
                        "lantern", "candle", "_glass", "_bed", "_carpet")
NON_OCCLUDING = {"glass", "iron_bars", "glass_pane", "hopper", "cauldron", "anvil", "grindstone", "campfire",
                 "chest", "ender_chest", "farmland", "ice", "water", "potted_azure_bluet", "flower_pot", "barrel"}
GLASS_SUFFIX = ("_glass", "_glass_pane")
GLASS = {"glass", "glass_pane", "ice", "water"}
GLOW = {"sea_lantern", "glowstone", "shroomlight", "redstone_lamp", "lantern", "pearlescent_froglight",
        "verdant_froglight", "ochre_froglight", "jack_o_lantern", "campfire"}
TINT = {"spruce_leaves": (97, 153, 97), "dark_oak_leaves": (70, 120, 52), "oak_leaves": (90, 150, 70),
        "jungle_leaves": (80, 160, 60), "birch_leaves": (128, 167, 85), "grass_block": (128, 180, 151),
        "water": (63, 118, 228)}
FIXED = {"water": ((70, 120, 200), (70, 120, 200)), "snow": ((240, 248, 255), (240, 248, 255)),
         "light_gray_wool": None}


def tex_colors(z, have, base):
    """(top rgb, side rgb) of a block from the averaged client textures."""
    if base in FIXED and FIXED[base]:
        return FIXED[base]
    b = {"snow_block": "snow", "stripped_spruce_wood": "stripped_spruce_log", "smooth_quartz": "quartz_block_bottom",
         "spruce_wood": "spruce_log", "oak_wood": "oak_log", "dark_oak_wood": "dark_oak_log",
         "light_weighted_pressure_plate": "gold_block"}.get(base, base)
    for suf in ("_stairs", "_slab", "_fence_gate", "_fence"):
        if b.endswith(suf):
            b = b[: -len(suf)]
            b = {"spruce": "spruce_planks", "oak": "oak_planks", "dark_oak": "dark_oak_planks", "birch": "birch_planks",
                 "jungle": "jungle_planks", "acacia": "acacia_planks", "stone_brick": "stone_bricks",
                 "nether_brick": "nether_bricks", "red_nether_brick": "red_nether_bricks", "mud_brick": "mud_bricks",
                 "smooth_quartz": "quartz_block_bottom", "quartz": "quartz_block_side", "stone": "stone",
                 "sandstone": "sandstone", "cobblestone": "cobblestone"}.get(b, b)
            break
    if b.endswith("_carpet"):
        b = b[:-7] + "_wool"
    if b.endswith("_pane"):
        b = b[:-5]
    if b.endswith("_wall") and b not in ("cobblestone_wall",):
        b = b[:-5]
    b = {"cobblestone_wall": "cobblestone", "glass_pane": "glass", "spruce_door": "spruce_door_bottom",
         "oak_door": "oak_door_bottom", "crimson_door": "crimson_door_bottom", "campfire": "campfire_log",
         "redstone_lamp": "redstone_lamp_on", "grindstone": "grindstone_side", "hopper": "hopper_outside",
         "smooth_sandstone": "sandstone_top", "red_bed": "red_wool", "chest": "oak_planks", "ender_chest": "obsidian",
         "potted_azure_bluet": "flower_pot", "infested_stone": "stone", "iron_bars": "iron_bars",
         "quartz_block": "quartz_block_side", "farmland": "farmland", "lantern": "lantern",
         "player_head": "white_wool", "polished_deepslate": "polished_deepslate"}.get(b, b)
    res = {}
    for face, cands in (("top", [b + "_top", b, b + "_front", b + "_side"]),
                        ("side", [b + "_side", b, b + "_top", b + "_front"])):
        for c in cands:
            p = "assets/minecraft/textures/block/%s.png" % c
            if p in have:
                a = np.asarray(Image.open(io.BytesIO(z.read(p))).convert("RGBA"), dtype=np.float32)
                a = a[: a.shape[1]]
                m = a[..., 3] > 10
                col = a[..., :3][m].mean(axis=0) if m.any() else np.array([200, 200, 200])
                if base in TINT and (face == "top" or base != "grass_block"):
                    col = col / 255.0 * np.array(TINT[base])
                res[face] = tuple(int(v) for v in col)
                break
    if base == "grass_block":
        res["side"] = res.get("side", (120, 100, 80))
    top = res.get("top") or res.get("side") or (255, 0, 255)
    side = res.get("side") or top
    if top == (255, 0, 255):
        print("  no texture:", base)
    return top, side


def kind(base):
    """'skip', 'snowcap' (thin layer that only colours the top of the block below) or 'block'."""
    if base in SKIP or base.endswith(SKIP_SUFFIX) or base.startswith("potted_") and base != "potted_azure_bluet":
        return "skip"
    if base == "snow" or base.endswith("_carpet"):
        return "snowcap"
    return "block"


def greedy(mask_cols):
    """Greedy merge of a 2D array of colour ids (-1 = no face). Yields (u, v, w, h, colour)."""
    m = mask_cols.copy()
    U, V = m.shape
    for u in range(U):
        row = m[u]
        nz = np.nonzero(row >= 0)[0]
        for v in nz:
            c = m[u, v]
            if c < 0:
                continue
            h = 1
            while v + h < V and m[u, v + h] == c:
                h += 1
            h = min(h, 255)
            w = 1
            while u + w < U and w < 255 and np.all(m[u + w, v:v + h] == c):
                w += 1
            m[u:u + w, v:v + h] = -1
            yield u, v, w, h, c


# block của núi / địa hình, giữ lại khi --cut
NATURAL = {"stone", "andesite", "diorite", "granite", "snow_block", "powder_snow", "ice", "packed_ice", "blue_ice",
           "calcite", "tuff", "deepslate"}


def main():
    args = sys.argv[1:]
    shift = (0, 0, 0)
    no_down = "--no-down" in args
    if no_down:
        args.remove("--no-down")
    strip_flat = None
    if "--strip-flat" in args:
        i = args.index("--strip-flat")
        strip_flat = int(args[i + 1])
        del args[i:i + 2]
    quant = 0
    if "--quant" in args:
        i = args.index("--quant")
        quant = float(args[i + 1])
        del args[i:i + 2]
    cuts = []
    while "--cut" in args:
        i = args.index("--cut")
        cuts.append(tuple(int(a) for a in args[i + 1:i + 5]))
        del args[i:i + 5]
    if "--shift" in args:
        i = args.index("--shift")
        shift = tuple(int(a) for a in args[i + 1:i + 4])
        del args[i:i + 4]
    src, jar, out = args[:3]
    d = np.load(src)
    xyz, pid, names = d["xyz"], d["pid"], d["names"]
    if len(args) >= 9:
        lo = np.array([int(a) for a in args[3:6]])
        hi = np.array([int(a) for a in args[6:9]])
        sel = np.all((xyz >= lo) & (xyz <= hi), axis=1)
        xyz, pid = xyz[sel], pid[sel]
    bases = [n.split("[")[0].replace("minecraft:", "") for n in names]
    if strip_flat is not None:
        # superflat floor around a build: drop columns that have nothing above the floor top
        key = (xyz[:, 0].astype(np.int64) << 32) + (xyz[:, 2].astype(np.int64) & 0xFFFFFFFF)
        order = np.argsort(key, kind="stable")
        ks = key[order]
        starts = np.r_[0, np.nonzero(ks[1:] != ks[:-1])[0] + 1]
        colmax = np.maximum.reduceat(xyz[order, 1], starts)
        cm = np.empty(len(key), dtype=np.int32)
        cm[order] = np.repeat(colmax, np.diff(np.r_[starts, len(ks)]))
        sel = cm > strip_flat
        print("strip-flat removed", int((~sel).sum()), "blocks")
        xyz, pid = xyz[sel], pid[sel]
    for (cx0, cz0, cx1, cz1) in cuts:
        # bỏ công trình (ví dụ làng dân làng) trong vùng x z: cột nào không có đá / tuyết của núi thì bỏ cả cột
        natural = np.array([b in NATURAL for b in bases])
        inbox = (xyz[:, 0] >= cx0) & (xyz[:, 0] <= cx1) & (xyz[:, 2] >= cz0) & (xyz[:, 2] <= cz1)
        key = (xyz[:, 0].astype(np.int64) << 32) + (xyz[:, 2].astype(np.int64) & 0xFFFFFFFF)
        above = xyz[:, 1] > (strip_flat if strip_flat is not None else -10**9)  # nền phẳng không tính
        keep_cols = set(np.unique(key[inbox & natural[pid] & above]).tolist())
        drop = inbox & ~np.isin(key, list(keep_cols))
        print("cut removed", int(drop.sum()), "blocks")
        xyz, pid = xyz[~drop], pid[~drop]

    z = zipfile.ZipFile(jar)
    have = set(z.namelist())
    kinds = [kind(b) for b in bases]
    cols = {}
    for i, b in enumerate(bases):
        if kinds[i] != "skip" and b not in cols:
            cols[b] = tex_colors(z, have, b)

    lo = xyz.min(0) - 1
    dims = xyz.max(0) - lo + 2
    print("volume", dims, "blocks", len(pid))
    # per-voxel material id into mats; 0 = empty
    mats = [None]
    mat_index = {}

    def mat(top, side, flags):
        k = (top, side, flags)
        if k not in mat_index:
            mat_index[k] = len(mats)
            mats.append(k)
        return mat_index[k]

    vol = np.zeros(dims, dtype=np.uint16)
    occ = np.zeros(dims, dtype=bool)
    rel = xyz - lo
    keep = np.array([kinds[p] == "block" for p in range(len(bases))])[pid]
    caps = np.array([kinds[p] == "snowcap" for p in range(len(bases))])[pid]

    if quant:
        # merge similar colours (most used first) so more faces merge; the site adds per-block noise back
        from collections import Counter
        use = Counter()
        for p, n in zip(*np.unique(pid, return_counts=True)):
            if kinds[p] != "skip":
                t, sd = cols[bases[p]]
                use[t] += int(n)
                use[sd] += int(n)
        reps = []
        snap = {}
        for c, _ in use.most_common():
            best = None
            for r in reps:
                if sum((a - b) ** 2 for a, b in zip(c, r)) ** .5 <= quant:
                    best = r
                    break
            if best is None:
                reps.append(c)
                best = c
            snap[c] = best
        def near(c):
            if c not in snap:
                snap[c] = min(reps, key=lambda r: sum((a - b) ** 2 for a, b in zip(c, r)))
            return snap[c]
        cols = {b: (near(t), near(sd)) for b, (t, sd) in cols.items()}
        print("colours after merge", len(reps))

    pid_mat = {}
    for p in np.unique(pid[keep]):
        b = bases[p]
        top, side = cols[b]
        glass = b in GLASS or b.endswith(GLASS_SUFFIX)
        flags = (1 if glass else 0) | (2 if b in GLOW else 0)
        pid_mat[p] = mat(top, side, flags)
    lut = np.zeros(len(bases), dtype=np.uint16)
    occl = np.zeros(len(bases), dtype=bool)
    for p, m_ in pid_mat.items():
        lut[p] = m_
        b = bases[p]
        occl[p] = not (b in NON_OCCLUDING or b.endswith(NON_OCCLUDING_SUFFIX))
    r = rel[keep]
    vol[r[:, 0], r[:, 1], r[:, 2]] = lut[pid[keep]]
    occ[r[:, 0], r[:, 1], r[:, 2]] = occl[pid[keep]]

    # snow layers / carpets: paint the top of the block below
    rc = rel[caps]
    capcol = {}
    for p in np.unique(pid[caps]):
        capcol[p] = cols[bases[p]][0]
    below = rc - np.array([0, 1, 0])
    top_override = {}
    for (x, y, zz), p in zip(below.tolist(), pid[caps].tolist()):
        m_ = vol[x, y, zz]
        if m_:
            top_override[(x, y, zz)] = capcol[p]
    for (x, y, zz), c in top_override.items():
        _, side, flags = mats[vol[x, y, zz]]
        vol[x, y, zz] = mat(c, side, flags)

    if len(mats) > 256:
        # quantise to 256 colours: merge closest materials
        print("too many materials", len(mats), "- quantising")
        arr = np.array([list(m[0]) + list(m[1]) + [m[2] * 40] for m in mats[1:]], dtype=np.float32)
        from collections import Counter
        cnt = Counter(vol[vol > 0].tolist())
        order = sorted(range(1, len(mats)), key=lambda i: -cnt.get(i, 0))
        keepi = order[:255]
        ka = arr[[i - 1 for i in keepi]]
        remap = np.zeros(len(mats), dtype=np.uint16)
        for new, i in enumerate(keepi, 1):
            remap[i] = new
        for i in order[255:]:
            j = int(np.argmin(((ka - arr[i - 1]) ** 2).sum(1)))
            remap[i] = j + 1
        vol = remap[vol]
        mats = [None] + [mats[i] for i in keepi]

    # colours: palette entries are (rgb, flags); top and side colours both go in
    pal = []
    pal_index = {}

    def pcol(rgb, flags):
        k = (rgb, flags)
        if k not in pal_index:
            pal_index[k] = len(pal)
            pal.append(k)
        return pal_index[k]

    top_c = np.full(len(mats), -1, dtype=np.int32)
    side_c = np.full(len(mats), -1, dtype=np.int32)
    for i, m_ in enumerate(mats[1:], 1):
        top_c[i] = pcol(m_[0], m_[2])
        side_c[i] = pcol(m_[1], m_[2])
    glass_m = np.array([False] + [bool(m_[2] & 1) for m_ in mats[1:]])
    print("palette", len(pal))
    assert len(pal) <= 256, len(pal)

    quads = []
    X, Y, Z = vol.shape
    solid = vol > 0
    # a face is drawn when the neighbour does not hide it:
    #   neighbour empty, or neighbour does not occlude and is not the same see-through material
    for axis in range(3):
        for sgn in (1, -1):
            dir_ = axis * 2 + (0 if sgn > 0 else 1)
            if no_down and dir_ == 3:
                continue
            nb_vol = np.zeros_like(vol)
            nb_occ = np.zeros_like(occ)
            sl_src = [slice(None)] * 3
            sl_dst = [slice(None)] * 3
            if sgn > 0:
                sl_src[axis] = slice(1, None)
                sl_dst[axis] = slice(0, -1)
            else:
                sl_src[axis] = slice(0, -1)
                sl_dst[axis] = slice(1, None)
            nb_vol[tuple(sl_dst)] = vol[tuple(sl_src)]
            nb_occ[tuple(sl_dst)] = occ[tuple(sl_src)]
            vis = solid & ~nb_occ
            same_glass = glass_m[vol] & (nb_vol == vol)
            vis &= ~same_glass
            # glass faces next to any solid block are hidden as well (keeps glass clean)
            vis &= ~(glass_m[vol] & (nb_vol > 0) & ~glass_m[nb_vol])
            colmap = (top_c if dir_ == 2 else side_c)[vol]
            face = np.where(vis, colmap, -1)
            # iterate slices along axis; face plane axes are the other two in order
            other = [a for a in range(3) if a != axis]
            fa = np.moveaxis(face, axis, 0)
            for s in range(fa.shape[0]):
                sl = fa[s]
                if not (sl >= 0).any():
                    continue
                for u, v, w, h, c in greedy(sl):
                    pos = [0, 0, 0]
                    pos[axis] = s
                    pos[other[0]] = u
                    pos[other[1]] = v
                    quads.append((pos[0], pos[1], pos[2], w, h, dir_, c))
            print("dir", dir_, "quads so far", len(quads))

    origin = lo + np.array(shift)
    with open(out, "wb") as f:
        f.write(b"NVOX")
        f.write(struct.pack("<HHhhh", 1, len(pal), int(origin[0]), int(origin[1]), int(origin[2])))
        for (rgb, flags) in pal:
            f.write(struct.pack("<BBBB", rgb[0], rgb[1], rgb[2], flags))
        q = np.array(quads, dtype=np.int32)
        f.write(struct.pack("<I", len(q)))
        rec = np.zeros(len(q), dtype=[("x", "<i2"), ("y", "<i2"), ("z", "<i2"), ("w", "u1"), ("h", "u1"),
                                      ("d", "u1"), ("c", "u1")])
        for i, k in enumerate(["x", "y", "z", "w", "h", "d", "c"]):
            rec[k] = q[:, i]
        f.write(rec.tobytes())
    print("wrote", out, "quads", len(quads), "origin", origin)


main()
