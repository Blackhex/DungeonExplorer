// ============================================================
//  D U N G E O N   E X P L O R E R
//  Raycasting fake-3D dungeon crawler — MakeCode Arcade
//  160×120 · 16 colours · 30 FPS
// ============================================================

// ---- screen & raycaster constants -------------------------
const SW = 160
const SH = 120
const FOV = 1.0472          // ≈60° (π/3)
const HFOV = FOV / 2
const STRIP = 2
const NRAYS = SW / STRIP    // 80
const PROJ_SCALE = (SW / 2) / Math.tan(HFOV)

// ---- palette reference ------------------------------------
//  0 transparent  1 white    2 red       3 pink
//  4 orange       5 yellow   6 teal      7 green
//  8 blue         9 lt-blue  10 purple   11 lt-purple
//  12 dk-purple   13 tan     14 brown    15 black
const CEIL_COL = 15
const FLOOR_COL = 12
const WALL_COLS: number[][] = [
    [1, 13],   // 0 fallback
    [11, 10],  // 1 purple stone
    [9, 8],    // 2 blue brick
    [7, 6],    // 3 green moss
    [5, 4],    // 4 golden
]

// ---- wall textures (8×8, palette indices) -----------------
const TEX1: number[] = [
    11,11,11,10,11,11,11,11,
    11,11,12,10,11,11,11,11,
    11,11,11,10,11,12,11,11,
    10,10,10,10,10,10,10,10,
    11,11,11,11,11,10,11,11,
    11,12,11,11,11,10,11,11,
    11,11,11,11,12,10,11,11,
    10,10,10,10,10,10,10,10,
]
const TEX2: number[] = [
     8, 9, 9, 9, 8, 9, 9, 8,
     8, 9, 9, 9, 8, 9, 8, 9,
     8, 8, 8, 8, 8, 8, 8, 8,
     9, 9, 8, 9, 9, 9, 8, 9,
     9, 8, 8, 9, 9, 8, 8, 9,
     8, 8, 8, 8, 8, 8, 8, 8,
     8, 9, 9, 8, 9, 9, 9, 8,
     9, 9, 8, 8, 9, 9, 9, 8,
]
const TEX3: number[] = [
     6, 7, 7, 6, 7, 7, 6, 7,
     7, 7, 6, 7, 7, 6, 7, 7,
     7, 6, 7, 7, 6, 7, 7, 6,
     6, 7, 7, 7, 7, 7, 6, 7,
     7, 7, 6, 7, 6, 7, 7, 7,
     7, 6, 7, 6, 7, 7, 6, 7,
     6, 7, 7, 7, 7, 6, 7, 7,
     7, 7, 6, 7, 6, 7, 7, 6,
]
const TEX4: number[] = [
     4, 5, 5, 4, 4, 5, 5, 4,
     5, 5, 4, 5, 5, 4, 5, 5,
     5, 4, 5, 5, 5, 5, 4, 5,
     4, 5, 5,13,13, 5, 5, 4,
     4, 5, 5,13,13, 5, 5, 4,
     5, 4, 5, 5, 5, 5, 4, 5,
     5, 5, 4, 5, 5, 4, 5, 5,
     4, 5, 5, 4, 4, 5, 5, 4,
]

// ---- entity sprites (8×8, 0 = transparent) ----------------
const SPR_SKEL: number[] = [
     0, 0, 1, 1, 1, 1, 0, 0,
     0, 1, 1, 1, 1, 1, 1, 0,
     0, 1,15, 1, 1,15, 1, 0,
     0, 1, 1,15, 1, 1, 1, 0,
     0, 0, 1, 1, 1, 1, 0, 0,
     0,13, 1,13,13, 1,13, 0,
     0, 0,13, 1, 1,13, 0, 0,
     0, 0, 1, 0, 0, 1, 0, 0,
]
const SPR_SLIME: number[] = [
     0, 0, 0, 7, 7, 0, 0, 0,
     0, 0, 7, 7, 7, 7, 0, 0,
     0, 7, 7, 7, 7, 7, 7, 0,
     0, 7,15, 7, 7,15, 7, 0,
     7, 7, 7, 7, 7, 7, 7, 7,
     7, 6, 7, 7, 7, 7, 6, 7,
     7, 6, 6, 7, 7, 6, 6, 7,
     0, 7, 6, 6, 6, 6, 7, 0,
]
const SPR_DEMON: number[] = [
     2, 0, 0, 0, 0, 0, 0, 2,
     4, 2, 0, 0, 0, 0, 2, 4,
     0, 0, 2, 2, 2, 2, 0, 0,
     0, 2, 5, 2, 2, 5, 2, 0,
     0, 2, 2, 2, 2, 2, 2, 0,
     0, 0, 2, 4, 4, 2, 0, 0,
     0, 2, 4, 2, 2, 4, 2, 0,
     0, 2, 0, 0, 0, 0, 2, 0,
]
const SPR_GOLD: number[] = [
     0, 0, 5, 5, 5, 5, 0, 0,
     0, 5, 5, 4, 4, 5, 5, 0,
     5, 5, 4, 5, 5, 4, 5, 5,
     5, 4, 5, 5, 5, 5, 4, 5,
     5, 4, 5, 5, 5, 5, 4, 5,
     5, 5, 4, 5, 5, 4, 5, 5,
     0, 5, 5, 4, 4, 5, 5, 0,
     0, 0, 5, 5, 5, 5, 0, 0,
]
const SPR_KEY: number[] = [
     0, 0, 4, 4, 4, 0, 0, 0,
     0, 4, 5, 0, 5, 4, 0, 0,
     0, 4, 0, 0, 0, 4, 0, 0,
     0, 0, 4, 4, 4, 0, 0, 0,
     0, 0, 0, 4, 0, 0, 0, 0,
     0, 0, 4, 4, 4, 0, 0, 0,
     0, 0, 0, 4, 0, 0, 0, 0,
     0, 0, 0, 4, 0, 0, 0, 0,
]
const SPR_POT: number[] = [
     0, 0, 0, 1, 1, 0, 0, 0,
     0, 0, 0,13,13, 0, 0, 0,
     0, 0, 3, 3, 3, 3, 0, 0,
     0, 3, 2, 3, 3, 2, 3, 0,
     0, 3, 2, 2, 2, 2, 3, 0,
     0, 3, 3, 2, 2, 3, 3, 0,
     0, 3, 2, 2, 2, 2, 3, 0,
     0, 0, 3, 3, 3, 3, 0, 0,
]
const SPR_SPIKE: number[] = [
     0, 0, 0, 0, 0, 0, 0, 0,
     0, 0,14, 0, 0,14, 0, 0,
     0, 0,14, 0, 0,14, 0, 0,
     0,14,14,14,14,14,14, 0,
    14,14,13,14,14,13,14,14,
    13,13,13,13,13,13,13,13,
    13,13,13,13,13,13,13,13,
    14,14,14,14,14,14,14,14,
]
const SPR_EXIT: number[] = [
     9, 6, 6, 6, 6, 6, 6, 9,
     0, 0, 0, 0, 0, 9, 9, 6,
     0, 0, 0, 0, 0, 9, 9, 6,
     0, 0, 0, 9, 9, 6, 6, 6,
     0, 0, 0, 9, 9, 6, 6, 6,
     0, 9, 9, 6, 6, 6, 6, 6,
     0, 9, 9, 6, 6, 6, 6, 6,
     9, 6, 6, 6, 6, 6, 6, 9,
]

function darken(c: number): number {
    if (c === 1) return 13
    if (c === 3) return 2
    if (c === 4) return 14
    if (c === 5) return 4
    if (c === 6) return 12
    if (c === 7) return 6
    if (c === 8) return 15
    if (c === 9) return 8
    if (c === 10) return 12
    if (c === 11) return 10
    if (c === 13) return 14
    if (c === 14) return 15
    return c
}

function getWallTex(t: number): number[] {
    if (t === 2) return TEX2
    if (t === 3) return TEX3
    if (t === 4) return TEX4
    return TEX1
}

function getSprite(t: number): number[] {
    if (t === ENT_SKELETON) return SPR_SKEL
    if (t === ENT_SLIME) return SPR_SLIME
    if (t === ENT_DEMON) return SPR_DEMON
    if (t === ENT_GOLD) return SPR_GOLD
    if (t === ENT_KEY) return SPR_KEY
    if (t === ENT_POTION) return SPR_POT
    if (t === ENT_SPIKES) return SPR_SPIKE
    if (t === ENT_EXIT) return SPR_EXIT
    return SPR_GOLD
}

// ---- map --------------------------------------------------
const MAPW = 24
const MAPH = 24
let map: number[] = []

function getMap(x: number, y: number): number {
    if (x < 0 || x >= MAPW || y < 0 || y >= MAPH) return 1
    return map[y * MAPW + x]
}
function setMap(x: number, y: number, v: number): void {
    if (x >= 0 && x < MAPW && y >= 0 && y < MAPH)
        map[y * MAPW + x] = v
}

// ---- entity constants -------------------------------------
const ENT_SKELETON = 1
const ENT_SLIME = 2
const ENT_DEMON = 3
const ENT_GOLD = 10
const ENT_KEY = 11
const ENT_POTION = 12
const ENT_SPIKES = 20
const ENT_EXIT = 30

// entity parallel arrays
let eType: number[] = []
let eX: number[] = []
let eY: number[] = []
let eHP: number[] = []
let eTmr: number[] = []

function spawnEnt(t: number, ex: number, ey: number, hp: number): void {
    eType.push(t); eX.push(ex); eY.push(ey); eHP.push(hp); eTmr.push(0)
}
function killEnt(i: number): void {
    eType.splice(i, 1); eX.splice(i, 1); eY.splice(i, 1)
    eHP.splice(i, 1); eTmr.splice(i, 1)
}
function isMon(t: number): boolean { return t >= 1 && t <= 3 }

function monMaxHP(t: number, lv: number): number {
    return (t === 1 ? 20 : t === 2 ? 15 : 40) + lv * 5
}
function monDmg(t: number): number { return t === 1 ? 8 : t === 2 ? 5 : 15 }
function monSpd(t: number): number { return t === 1 ? 40 : t === 2 ? 55 : 25 }

function eCol(t: number): number {
    if (t === 1) return 1; if (t === 2) return 7; if (t === 3) return 2
    if (t === 10) return 5; if (t === 11) return 4; if (t === 12) return 3
    if (t === 20) return 14; if (t === 30) return 6; return 1
}
function eCol2(t: number): number {
    if (t === 1) return 13; if (t === 2) return 6; if (t === 3) return 4
    if (t === 10) return 4; if (t === 11) return 5; if (t === 12) return 2
    if (t === 20) return 13; if (t === 30) return 9; return 13
}
function eSz(t: number): number {
    if (t >= 1 && t <= 3) return 0.65
    if (t === 10) return 0.3; if (t === 11) return 0.35
    if (t === 12) return 0.45; if (t === 20) return 0.2
    if (t === 30) return 0.85; return 0.5
}

// ---- game states ------------------------------------------
const ST_TITLE = 0
const ST_PLAY = 1
const ST_DEAD = 2
const ST_WIN = 3
const ST_LVLUP = 4

let gState = ST_TITLE
let level = 1
const MAX_LEVEL = 5

// ---- player -----------------------------------------------
let px = 0.0
let py = 0.0
let pa = 0.0
let hp = 100
let maxHP = 100
let gold = 0
let keys = 0
let atkPow = 15
const MOVE_SPD = 0.06
const ROT_SPD = 0.04
const COL_MARGIN = 0.2
const ATK_RANGE = 1.8
const ATK_CONE = 0.6
const PICKUP_R = 0.5

let atkTimer = 0
let hitTimer = 0
let msgText = ""
let msgTimer = 0
let lvlTimer = 0
let spikeCD = 0

// ---- z-buffer ---------------------------------------------
let zBuf: number[] = []
for (let _zi = 0; _zi < NRAYS; _zi++) zBuf.push(100)

// ---- dungeon rooms ----------------------------------------
let rmX: number[] = []
let rmY: number[] = []
let rmW: number[] = []
let rmH: number[] = []

// ============================================================
//  DUNGEON GENERATION
// ============================================================
function genDungeon(lv: number): void {
    map = []
    for (let i = 0; i < MAPW * MAPH; i++) map.push(1)
    eType = []; eX = []; eY = []; eHP = []; eTmr = []
    rmX = []; rmY = []; rmW = []; rmH = []

    const want = 5 + lv
    for (let a = 0; a < 60 && rmX.length < want; a++) {
        const rw = randint(3, 6)
        const rh = randint(3, 6)
        const rx = randint(1, MAPW - rw - 2)
        const ry = randint(1, MAPH - rh - 2)
        let ok = true
        for (let ri = 0; ri < rmX.length; ri++) {
            if (rx - 1 < rmX[ri] + rmW[ri] + 1 &&
                rx + rw + 1 > rmX[ri] - 1 &&
                ry - 1 < rmY[ri] + rmH[ri] + 1 &&
                ry + rh + 1 > rmY[ri] - 1) { ok = false; break }
        }
        if (!ok) continue
        rmX.push(rx); rmY.push(ry); rmW.push(rw); rmH.push(rh)
        const wt = randint(1, 4)
        for (let yy = ry; yy < ry + rh; yy++)
            for (let xx = rx; xx < rx + rw; xx++)
                setMap(xx, yy, 0)
        for (let xx = rx - 1; xx <= rx + rw; xx++) {
            if (getMap(xx, ry - 1) > 0) setMap(xx, ry - 1, wt)
            if (getMap(xx, ry + rh) > 0) setMap(xx, ry + rh, wt)
        }
        for (let yy = ry - 1; yy <= ry + rh; yy++) {
            if (getMap(rx - 1, yy) > 0) setMap(rx - 1, yy, wt)
            if (getMap(rx + rw, yy) > 0) setMap(rx + rw, yy, wt)
        }
    }

    // connect rooms with L-corridors
    for (let ri = 1; ri < rmX.length; ri++) {
        const x1 = rmX[ri - 1] + (rmW[ri - 1] >> 1)
        const y1 = rmY[ri - 1] + (rmH[ri - 1] >> 1)
        const x2 = rmX[ri] + (rmW[ri] >> 1)
        const y2 = rmY[ri] + (rmH[ri] >> 1)
        for (let xx = Math.min(x1, x2); xx <= Math.max(x1, x2); xx++) setMap(xx, y1, 0)
        for (let yy = Math.min(y1, y2); yy <= Math.max(y1, y2); yy++) setMap(x2, yy, 0)
    }

    // player start
    px = rmX[0] + rmW[0] / 2
    py = rmY[0] + rmH[0] / 2
    pa = 0

    // exit stairs in last room
    const lr = rmX.length - 1
    spawnEnt(ENT_EXIT, rmX[lr] + rmW[lr] / 2, rmY[lr] + rmH[lr] / 2, 0)

    // populate remaining rooms
    for (let ri = 1; ri < rmX.length; ri++) populateRoom(ri, lv)
}

function populateRoom(ri: number, lv: number): void {
    const rx = rmX[ri], ry = rmY[ri], rw = rmW[ri], rh = rmH[ri]
    function rX(): number { return rx + randint(0, rw - 1) + 0.5 }
    function rY(): number { return ry + randint(0, rh - 1) + 0.5 }

    // monsters
    const nm = randint(1, Math.min(1 + lv, 4))
    for (let m = 0; m < nm; m++) {
        const mt = lv <= 2 ? randint(1, 2) : randint(1, 3)
        spawnEnt(mt, rX(), rY(), monMaxHP(mt, lv))
    }
    // gold (66 %)
    if (randint(1, 3) <= 2) spawnEnt(ENT_GOLD, rX(), rY(), 0)
    // key (25 %)
    if (randint(1, 4) === 1) spawnEnt(ENT_KEY, rX(), rY(), 0)
    // potion (20 %)
    if (randint(1, 5) === 1) spawnEnt(ENT_POTION, rX(), rY(), 0)
    // spike trap in deeper rooms (30 %)
    if (ri >= 2 && randint(1, 3) === 1) spawnEnt(ENT_SPIKES, rX(), rY(), 0)
}

// ============================================================
//  RAYCASTER — textured walls + z-buffer
// ============================================================
function renderWalls(bg: Image): void {
    const hh = SH >> 1
    // ceiling – solid dark
    bg.fillRect(0, 0, SW, hh, 15)
    // floor – uniform dark purple
    bg.fillRect(0, hh, SW, hh, 12)

    for (let i = 0; i < NRAYS; i++) {
        const rayA = pa - HFOV + (i / NRAYS) * FOV
        const rdx = Math.cos(rayA)
        const rdy = Math.sin(rayA)
        let mapX = Math.floor(px)
        let mapY = Math.floor(py)
        const ddx = Math.abs(1 / rdx)
        const ddy = Math.abs(1 / rdy)
        let stepX: number, stepY: number, sDistX: number, sDistY: number
        if (rdx < 0) { stepX = -1; sDistX = (px - mapX) * ddx }
        else { stepX = 1; sDistX = (mapX + 1 - px) * ddx }
        if (rdy < 0) { stepY = -1; sDistY = (py - mapY) * ddy }
        else { stepY = 1; sDistY = (mapY + 1 - py) * ddy }

        let hit = 0, side = 0
        for (let s = 0; s < 64; s++) {
            if (sDistX < sDistY) { sDistX += ddx; mapX += stepX; side = 0 }
            else { sDistY += ddy; mapY += stepY; side = 1 }
            const c = getMap(mapX, mapY)
            if (c > 0) { hit = c; break }
        }

        let dist: number
        if (side === 0) dist = (mapX - px + (1 - stepX) / 2) / rdx
        else dist = (mapY - py + (1 - stepY) / 2) / rdy
        if (dist < 0.1) dist = 0.1
        zBuf[i] = dist
        if (hit <= 0) continue

        const lineH = Math.floor(SH / dist)
        const rawTop = (SH - lineH) >> 1
        const top = Math.max(0, rawTop)
        const bot = Math.min(SH, rawTop + lineH)
        if (bot <= top) continue

        // texture mapping
        let wallX: number
        if (side === 0) wallX = py + dist * rdy
        else wallX = px + dist * rdx
        wallX = wallX - Math.floor(wallX)
        const texCol = Math.floor(wallX * 8) & 7
        const tex = getWallTex(hit)
        const sx = i * STRIP
        const needDark = side === 1 || dist > 5
        const needDeep = dist > 9

        // draw textured column with RLE batching
        let prevC = -1
        let runY = top
        for (let y = top; y <= bot; y++) {
            let col: number
            if (y < bot) {
                const texRow = Math.floor(((y - rawTop) / lineH) * 8) & 7
                col = tex[texRow * 8 + texCol]
                if (needDark) col = darken(col)
                if (needDeep) col = darken(col)
            } else {
                col = -1
            }
            if (col !== prevC) {
                if (prevC >= 0 && y > runY)
                    bg.fillRect(sx, runY, STRIP, y - runY, prevC)
                prevC = col
                runY = y
            }
        }
    }
}

// ============================================================
//  BILLBOARD RENDERER — sprite-based entities in 3-D view
// ============================================================
function renderEntities(bg: Image): void {
    const n = eType.length
    if (n === 0) return

    // sort indices back-to-front by squared distance
    let idx: number[] = []
    let dst: number[] = []
    for (let i = 0; i < n; i++) {
        const dx = eX[i] - px, dy = eY[i] - py
        idx.push(i); dst.push(dx * dx + dy * dy)
    }
    for (let a = 0; a < n - 1; a++)
        for (let b = a + 1; b < n; b++)
            if (dst[a] < dst[b]) {
                let t = dst[a]; dst[a] = dst[b]; dst[b] = t
                t = idx[a]; idx[a] = idx[b]; idx[b] = t
            }

    const cosA = Math.cos(pa), sinA = Math.sin(pa)

    for (let si = 0; si < n; si++) {
        const ei = idx[si]
        const dx = eX[ei] - px, dy = eY[ei] - py
        const depth = dx * cosA + dy * sinA
        const lateral = -dx * sinA + dy * cosA
        if (depth < 0.3) continue

        const scrX = Math.floor(SW / 2 + (lateral / depth) * PROJ_SCALE)
        const sz = eSz(eType[ei])
        const projH = Math.floor((SH * sz) / depth)
        const projW = Math.max(2, Math.floor(projH * 0.7))
        if (projH < 2) continue

        const top = (SH >> 1) - (projH >> 1)
        const left = scrX - (projW >> 1)
        const spr = getSprite(eType[ei])

        // draw 8×8 sprite scaled to projW × projH
        for (let tx = 0; tx < 8; tx++) {
            const colL = left + Math.floor(tx * projW / 8)
            const colR = left + Math.floor((tx + 1) * projW / 8)
            if (colR <= 0 || colL >= SW) continue
            const dL = Math.max(0, colL)
            const dR = Math.min(SW, colR)
            if (dR <= dL) continue

            // per-column z-check
            const zc = Math.floor(((colL + colR) >> 1) / STRIP)
            if (zc < 0 || zc >= NRAYS || depth >= zBuf[zc]) continue

            for (let ty = 0; ty < 8; ty++) {
                const c = spr[ty * 8 + tx]
                if (c === 0) continue
                const rowT = top + Math.floor(ty * projH / 8)
                const rowB = top + Math.floor((ty + 1) * projH / 8)
                if (rowB <= 0 || rowT >= SH) continue
                const dT = Math.max(0, rowT)
                const dB = Math.min(SH, rowB)
                if (dB <= dT) continue
                bg.fillRect(dL, dT, dR - dL, dB - dT, c)
            }
        }

        // monster HP bar
        if (isMon(eType[ei]) && projW > 4) {
            const bL = Math.max(0, left)
            const bR = Math.min(SW, left + projW)
            if (bR > bL) {
                const barY = Math.max(0, top - 3)
                const bw = bR - bL
                const fill = Math.max(1, Math.floor(bw * eHP[ei] / monMaxHP(eType[ei], level)))
                bg.fillRect(bL, barY, bw, 2, 2)
                bg.fillRect(bL, barY, fill, 2, 7)
            }
        }
    }
}

// ============================================================
//  MINIMAP
// ============================================================
function drawMinimap(bg: Image): void {
    bg.fillRect(0, 0, MAPW + 2, MAPH + 2, 15)
    for (let my = 0; my < MAPH; my++)
        for (let mx = 0; mx < MAPW; mx++)
            if (getMap(mx, my) > 0)
                bg.setPixel(1 + mx, 1 + my, 10)

    for (let i = 0; i < eType.length; i++) {
        const ex = 1 + Math.floor(eX[i])
        const ey = 1 + Math.floor(eY[i])
        if (eType[i] === ENT_EXIT) bg.setPixel(ex, ey, 6)
        else if (isMon(eType[i])) bg.setPixel(ex, ey, 2)
        else if (eType[i] === ENT_GOLD) bg.setPixel(ex, ey, 5)
    }

    const ppx = 1 + Math.floor(px)
    const ppy = 1 + Math.floor(py)
    bg.setPixel(ppx, ppy, 5)
    bg.setPixel(ppx + Math.round(Math.cos(pa)), ppy + Math.round(Math.sin(pa)), 5)
}

// ============================================================
//  HUD
// ============================================================
function drawHUD(bg: Image): void {
    // health bar
    const bx = 2, by = SH - 8, bw = 40, bh = 5
    bg.fillRect(bx, by, bw, bh, 15)
    bg.fillRect(bx, by, Math.max(0, Math.floor(bw * hp / maxHP)), bh, hp > 30 ? 7 : 2)
    bg.drawRect(bx, by, bw, bh, 1)
    bg.print("HP", bx, by - 7, 1)

    // gold & keys
    bg.print("G:" + gold, SW - 44, 2, 5)
    bg.print("K:" + keys, SW - 44, 11, 4)
    bg.print("L" + level, SW - 18, SH - 8, 6)

    // weapon display — sword
    const wx = SW / 2 + 10
    const wy = SH
    if (atkTimer > 5) {
        // swing pose — sword slashing left
        // blade
        bg.drawLine(wx - 20, wy - 38, wx + 5, wy - 12, 1)
        bg.drawLine(wx - 19, wy - 38, wx + 6, wy - 12, 9)
        bg.drawLine(wx - 18, wy - 37, wx + 7, wy - 11, 1)
        // tip glint
        bg.fillRect(wx - 22, wy - 40, 3, 3, 1)
        // crossguard
        bg.fillRect(wx + 1, wy - 16, 14, 3, 5)
        bg.fillRect(wx + 2, wy - 15, 12, 1, 4)
        // grip
        bg.drawLine(wx + 7, wy - 13, wx + 10, wy - 3, 14)
        bg.drawLine(wx + 8, wy - 13, wx + 11, wy - 3, 14)
        // pommel
        bg.fillRect(wx + 9, wy - 4, 4, 4, 5)
        bg.fillRect(wx + 10, wy - 3, 2, 2, 4)
        // hand
        bg.fillRect(wx + 5, wy - 8, 8, 6, 13)
        bg.fillRect(wx + 6, wy - 7, 6, 4, 4)
    } else {
        // idle pose — sword upright on right side
        // blade
        bg.drawLine(wx, wy - 8, wx, wy - 38, 1)
        bg.drawLine(wx + 1, wy - 8, wx + 1, wy - 38, 9)
        bg.drawLine(wx + 2, wy - 8, wx + 2, wy - 38, 1)
        // blade edge highlight
        bg.drawLine(wx + 1, wy - 35, wx + 1, wy - 30, 1)
        // tip
        bg.setPixel(wx, wy - 39, 9)
        bg.setPixel(wx + 1, wy - 40, 1)
        bg.setPixel(wx + 2, wy - 39, 9)
        // crossguard
        bg.fillRect(wx - 5, wy - 9, 14, 3, 5)
        bg.fillRect(wx - 4, wy - 8, 12, 1, 4)
        // grip
        bg.drawLine(wx, wy - 6, wx, wy + 2, 14)
        bg.drawLine(wx + 1, wy - 6, wx + 1, wy + 2, 14)
        bg.drawLine(wx + 2, wy - 6, wx + 2, wy + 2, 14)
        // pommel
        bg.fillRect(wx - 1, wy + 1, 5, 3, 5)
        // hand
        bg.fillRect(wx - 3, wy - 5, 9, 6, 13)
        bg.fillRect(wx - 2, wy - 4, 7, 4, 4)
    }

    // hit flash
    if (hitTimer > 0) {
        bg.drawRect(0, 0, SW, SH, 2)
        bg.drawRect(1, 1, SW - 2, SH - 2, 2)
    }

    // message
    if (msgTimer > 0) {
        const tw = msgText.length * 6
        const mx = (SW - tw) >> 1
        bg.fillRect(mx - 2, 40, tw + 4, 10, 15)
        bg.print(msgText, mx, 41, 5)
    }
}

// ============================================================
//  MONSTER AI
// ============================================================
function updateMonsters(): void {
    for (let i = eType.length - 1; i >= 0; i--) {
        if (!isMon(eType[i])) continue
        eTmr[i]++
        if (eTmr[i] < monSpd(eType[i])) continue
        eTmr[i] = 0

        const dx = px - eX[i], dy = py - eY[i]
        const d = Math.sqrt(dx * dx + dy * dy)

        if (d < 1.0) {
            const dmg = monDmg(eType[i])
            hp -= dmg
            hitTimer = 8
            showMsg("Hit! -" + dmg + " HP")
        } else if (d < 6) {
            const mx = (dx / d) * 0.35
            const my = (dy / d) * 0.35
            if (getMap(Math.floor(eX[i] + mx), Math.floor(eY[i] + my)) === 0) {
                eX[i] += mx; eY[i] += my
            }
        }
    }
}

// ============================================================
//  ENTITY INTERACTION
// ============================================================
function checkPickups(): void {
    if (spikeCD > 0) spikeCD--
    for (let i = eType.length - 1; i >= 0; i--) {
        if (isMon(eType[i])) continue
        const dx = eX[i] - px, dy = eY[i] - py
        const d = Math.sqrt(dx * dx + dy * dy)

        if (eType[i] === ENT_SPIKES && d < 0.4) {
            if (spikeCD <= 0) {
                hp -= 10; hitTimer = 5; spikeCD = 30
                showMsg("Spike trap! -10")
            }
            continue
        }
        if (d > PICKUP_R) continue

        if (eType[i] === ENT_GOLD) {
            const amt = 25 + level * 10; gold += amt
            showMsg("Gold +" + amt)
        } else if (eType[i] === ENT_KEY) {
            keys++; showMsg("Got a key!")
        } else if (eType[i] === ENT_POTION) {
            hp = Math.min(maxHP, hp + 30)
            showMsg("Healed +30")
        } else if (eType[i] === ENT_EXIT) {
            if (level >= MAX_LEVEL) { gState = ST_WIN }
            else { gState = ST_LVLUP; lvlTimer = 60; showMsg("Going deeper...") }
            return
        }
        killEnt(i)
    }
}

// ============================================================
//  PLAYER ATTACK
// ============================================================
function playerAttack(): void {
    if (atkTimer > 0) return
    atkTimer = 12
    let bestI = -1, bestD = ATK_RANGE + 1
    for (let i = 0; i < eType.length; i++) {
        if (!isMon(eType[i])) continue
        const dx = eX[i] - px, dy = eY[i] - py
        const d = Math.sqrt(dx * dx + dy * dy)
        if (d > ATK_RANGE || d >= bestD) continue
        let ang = Math.atan2(dy, dx) - pa
        while (ang > Math.PI) ang -= 2 * Math.PI
        while (ang < -Math.PI) ang += 2 * Math.PI
        if (Math.abs(ang) < ATK_CONE) { bestD = d; bestI = i }
    }
    if (bestI >= 0) {
        eHP[bestI] -= atkPow
        showMsg("Hit! " + atkPow + " dmg")
        if (eHP[bestI] <= 0) {
            const bonus = eType[bestI] === ENT_DEMON ? 50 : 20
            gold += bonus
            showMsg("Slain! +" + bonus + " gold")
            killEnt(bestI)
        }
    }
}

// ============================================================
//  INPUT
// ============================================================
function tryMove(mx: number, my: number): void {
    if (getMap(Math.floor(px + mx + Math.sign(mx) * COL_MARGIN), Math.floor(py)) === 0) px += mx
    if (getMap(Math.floor(px), Math.floor(py + my + Math.sign(my) * COL_MARGIN)) === 0) py += my
}

function handleInput(): void {
    if (controller.B.isPressed()) {
        // hold B → left/right strafe
        const sx = Math.cos(pa + Math.PI / 2) * MOVE_SPD
        const sy = Math.sin(pa + Math.PI / 2) * MOVE_SPD
        if (controller.left.isPressed()) tryMove(-sx, -sy)
        if (controller.right.isPressed()) tryMove(sx, sy)
    } else {
        if (controller.left.isPressed()) pa -= ROT_SPD
        if (controller.right.isPressed()) pa += ROT_SPD
    }
    const dx = Math.cos(pa) * MOVE_SPD
    const dy = Math.sin(pa) * MOVE_SPD
    if (controller.up.isPressed()) tryMove(dx, dy)
    if (controller.down.isPressed()) tryMove(-dx, -dy)
}

// ============================================================
//  MESSAGES
// ============================================================
function showMsg(t: string): void { msgText = t; msgTimer = 45 }

// ============================================================
//  SCREENS — title / death / victory
// ============================================================
function drawTitle(bg: Image): void {
    bg.fill(15)
    // decorative walls
    bg.fillRect(0, 0, 8, SH, 10); bg.fillRect(SW - 8, 0, 8, SH, 10)
    bg.fillRect(0, 0, SW, 6, 10); bg.fillRect(0, SH - 6, SW, 6, 10)
    bg.fillRect(2, 2, 4, SH - 4, 12); bg.fillRect(SW - 6, 2, 4, SH - 4, 12)
    // title
    bg.print("DUNGEON", 46, 18, 11)
    bg.print("EXPLORER", 42, 30, 9)
    bg.drawLine(30, 42, 130, 42, 6)
    // flavour text
    bg.print("Monsters lurk", 30, 52, 2)
    bg.print("Traps await", 36, 64, 4)
    bg.print("Treasure calls", 28, 76, 5)
    // controls
    bg.print("[A] Attack", 38, 92, 1)
    bg.print("[B]+L/R Strafe", 24, 102, 13)
    bg.print("Press A to begin", 18, SH - 14, 1)
}

function drawDead(bg: Image): void {
    bg.fill(15)
    bg.fillRect(20, 10, SW - 40, SH - 20, 12)
    bg.drawRect(20, 10, SW - 40, SH - 20, 2)
    bg.print("YOU DIED", 46, 22, 2)
    bg.drawLine(40, 34, 120, 34, 2)
    bg.print("Level: " + level, 50, 44, 11)
    bg.print("Gold:  " + gold, 50, 56, 5)
    bg.print("Monsters bested", 26, 74, 13)
    bg.print("but the dungeon", 26, 84, 13)
    bg.print("claims another.", 28, 94, 13)
    bg.print("Press A to retry", 18, SH - 14, 1)
}

function drawWin(bg: Image): void {
    bg.fill(15)
    bg.fillRect(10, 8, SW - 20, SH - 16, 12)
    bg.drawRect(10, 8, SW - 20, SH - 16, 5)
    bg.print("DUNGEON", 46, 16, 5)
    bg.print("CONQUERED!", 34, 28, 5)
    bg.drawLine(30, 40, 130, 40, 5)
    bg.print(MAX_LEVEL + " levels cleared!", 24, 50, 7)
    bg.print("Gold: " + gold, 50, 66, 5)
    bg.print("A true explorer!", 20, 84, 6)
    bg.print("Press A to replay", 16, SH - 14, 1)
}

// ============================================================
//  GAME MANAGEMENT
// ============================================================
function startGame(): void {
    level = 1; hp = 100; maxHP = 100; gold = 0; keys = 0; atkPow = 15
    atkTimer = 0; hitTimer = 0; msgTimer = 0; spikeCD = 0
    genDungeon(level)
    gState = ST_PLAY
}

function nextLevel(): void {
    level++; atkPow += 3
    genDungeon(level)
    gState = ST_PLAY
    showMsg("Level " + level)
}

// ============================================================
//  WIRING — button handler + main loop
// ============================================================
controller.A.onEvent(ControllerButtonEvent.Pressed, function () {
    if (gState === ST_PLAY) playerAttack()
    else if (gState === ST_TITLE || gState === ST_DEAD || gState === ST_WIN) startGame()
})

game.onUpdate(function () {
    const bg = scene.backgroundImage()

    if (gState === ST_TITLE) { drawTitle(bg); return }
    if (gState === ST_DEAD) { drawDead(bg); return }
    if (gState === ST_WIN) { drawWin(bg); return }
    if (gState === ST_LVLUP) {
        bg.fillRect(30, 40, 100, 30, 15)
        bg.drawRect(30, 40, 100, 30, 6)
        bg.print("Level " + (level + 1), 48, 48, 6)
        bg.print("Going deeper...", 34, 58, 9)
        lvlTimer--
        if (lvlTimer <= 0) nextLevel()
        return
    }

    // ---- gameplay tick ------------------------------------
    handleInput()
    updateMonsters()
    checkPickups()
    if (atkTimer > 0) atkTimer--
    if (hitTimer > 0) hitTimer--
    if (msgTimer > 0) msgTimer--
    if (hp <= 0) { hp = 0; gState = ST_DEAD; return }

    // ---- render ------------------------------------------
    renderWalls(bg)
    renderEntities(bg)
    drawMinimap(bg)
    drawHUD(bg)
})
