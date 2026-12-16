const play = document.querySelector('#submit')
const texts = document.querySelector('#text')
const gunimage = document.querySelector('#gunimage')
const input = document.querySelector('#krtag')
const topfinal = document.querySelector('.topfinal')
const midrow = document.querySelector('.midrow')
const aftercard = document.querySelector('.aftercard')
const mainbox = document.querySelector('.mainbox')
const prompt = document.querySelector('#prompt')
const progress = document.querySelector('#progress')
const guestext = document.querySelector('#guesscardinput')
const anstext = document.querySelector('#answercardinput')
const multtext = document.querySelector('#multtext')
const statsbtn = document.querySelector('#statsbtn')
const statsPopover = document.querySelector('#statspopover')
const statsList = document.querySelector('#statslist')
const statsEmpty = document.querySelector('#statsempty')
const judgetext = document.querySelector('#judgetext')
const continuebtn = document.querySelector('#continue')
const archivebtn = document.querySelector('#archivebtn')
const startbtn = document.querySelector('#startbtn')
const startnum = document.querySelector('#startnum')
const startplayers = document.querySelector('#startplayers')
const startdate = document.querySelector('#startdate')
const midcard = document.querySelector('.midcard')
const mapsview = document.querySelector('.mapsview')
const mapcard = document.querySelector('.mapcard')
const locimg = document.querySelector('#locimg')
const locCell = locimg.closest('.mapcell')
const minimap = document.querySelector('#minimap')
const miniCell = minimap.closest('.mapcell')
const minipan = document.querySelector('#minipan')
const locZoom = document.querySelector('#loczoom')
const miniimg = document.querySelector('#miniimg')
const mapline = document.querySelector('#mapline')
const maplineEl = document.querySelector('#maplineel')
const guessPin = document.querySelector('#guesspin')
const answerPin = document.querySelector('#answerpin')
const mapSubmit = document.querySelector('#mapsubmit')
const mapResultBox = document.querySelector('#mapresult')
const mapDist = document.querySelector('#mapdist')
const mapJudge = document.querySelector('#mapjudge')
const mapNext = document.querySelector('#mapnext')
const combined = document.querySelector('#combined')
const finalItems = document.querySelector('#finalitems')
const finalMaps = document.querySelector('#finalmaps')
const totalcard = document.querySelector('#totalcard')
const totalacc = document.querySelector('#totalacc')
const popcatcher = document.querySelector('.popcatcher')
const popover = document.querySelector('#archivepopover')
const archiveGrid = document.querySelector('#archivegrid')
const archiveEmpty = document.querySelector('.archiveempty')
const lightbox = document.querySelector('.lightbox')
const lightimg = document.querySelector('.lightimg')
const dayTemplate = document.querySelector('#tpl-archiveday')
const dotTemplate = document.querySelector('#tpl-dot')
const krWrapTemplate = document.querySelector('#tpl-krwrap')
const krcard = document.querySelector('#krcard')
const krcount = document.querySelector('#krcount')
const krringfg = document.querySelector('#krringfg')
const krscene = document.querySelector('#krscene')
const krview = document.querySelector('.krview')
const krpass = document.querySelector('#krpass')
const krclock = document.querySelector('#krclock')
const krbar = document.querySelector('#krbar')
const krinput = document.querySelector('#krinput')
const krsubmit = document.querySelector('#krsubmit')
const krfeedback = document.querySelector('#krfeedback')
const krtried = document.querySelector('#krtried')
const krresult = document.querySelector('#krresult')
const krresulttop = document.querySelector('#krresulttop')
const krpoints = document.querySelector('#krpoints')
const krtier = document.querySelector('#krtier')
const krnext = document.querySelector('#krnext')
const finalMapCol = document.querySelector('#finalmapcol')
const finalKrCol = document.querySelector('#finalkrcol')
const finalKr = document.querySelector('#finalkr')
const krtotalcard = document.querySelector('#krtotalcard')
const krtotalpts = document.querySelector('#krtotalpts')
const krtotalm = document.querySelector('#krtotalm')

const SHEET_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQTfM-GqRPwQqhlc9bhvLeVUUdnh64hs8Hlmvbi29-Ccdjb7LiI5vNVKrCWVkCgZtGpNHQid1l6_AAt/pub?gid=0&single=true&output=csv'
const STATS_URL = 'https://script.google.com/macros/s/AKfycbzKPrpYh6-rLzB0pFFmoU68GizY3mFjTNJ3xe_AjsjZ1O7LnYlan7ODtz8oKuw9rpGW/exec'
const ITEMS_PER_DAY = 3
const KR_PER_DAY = 4
const KR_SECONDS = 30
const KR_PAN_POINTS = 100
const KRILLION_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQTfM-GqRPwQqhlc9bhvLeVUUdnh64hs8Hlmvbi29-Ccdjb7LiI5vNVKrCWVkCgZtGpNHQid1l6_AAt/pub?gid=1068954637&single=true&output=csv'
const KR_TIERS = [
    { key: 'plankton', name: 'Plankton', points: 10, m: 100 },
    { key: 'tooclever', name: 'Too Clever', points: 15, m: 150 },
    { key: 'schooler', name: 'Schooler', points: 30, m: 300 },
    { key: 'rare', name: 'Rare', points: 60, m: 600 },
    { key: 'deepcut', name: 'Deep Cut', points: 85, m: 850 },
    { key: 'krunkillion', name: 'One in a Krunkillion', points: 100, m: 1000 }
]
const KR_MISS = { key: 'miss', name: 'Miss', points: 0, m: 0 }
const MAP_MAX_MISS = 75
const PRICE_MAX_MULT = 2
const BUCKETS = 20
const PRICE_BUCKETS = 21
const PRICE_RANGE = 2
const TODAY = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Toronto' })
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/
const requestedDate = new URLSearchParams(location.search).get('d')
const DATE = requestedDate && ISO_DATE.test(requestedDate) && requestedDate <= TODAY ? requestedDate : TODAY
const IS_ARCHIVE = DATE !== TODAY

let items = []
let maps = []
let index = 0
let results = []
let mapIndex = 0
let mapResults = []
let krQuestions = []
let krIndex = 0
let krResults = []
let krState = {}
let allRows = []
let dayInfo = {}
let refitMaps = null
let openPopover = null

const SAVE_KEY = `krunkle|${DATE}`

function saveProgress() {
    const strip = ({ stats, ...rest }) => rest
    try {
        localStorage.setItem(SAVE_KEY, JSON.stringify({
            results: results.map(strip),
            mapResults: mapResults.map(strip),
            krResults: krResults.map(r => ({ typed: r.typed, matched: r.matched, tier: r.tier }))
        }))
    } catch (err) {
        console.error(err)
    }
}

function loadProgress() {
    try {
        const saved = JSON.parse(localStorage.getItem(SAVE_KEY))
        if (!saved) return
        results = saved.results.map((r, i) => ({ ...r, stats: sendResult(`q${i}`, {}) }))
        mapResults = saved.mapResults.map((r, i) => ({ ...r, stats: sendResult(`m${i}`, {}) }))
        krResults = (saved.krResults || []).map(r => ({ ...r }))
    } catch (err) {
        console.error(err)
    }
}

function toIsoDate(value) {
    const m = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/)
    if (m) return `${m[3]}-${m[1].padStart(2, '0')}-${m[2].padStart(2, '0')}`
    return value
}

function parseCsv(text) {
    const rows = []
    let row = []
    let cell = ''
    let quoted = false
    for (let i = 0; i < text.length; i++) {
        const c = text[i]
        if (quoted) {
            if (c === '"' && text[i + 1] === '"') {
                cell += '"'
                i++
            } else if (c === '"') {
                quoted = false
            } else {
                cell += c
            }
        } else if (c === '"') {
            quoted = true
        } else if (c === ',') {
            row.push(cell)
            cell = ''
        } else if (c === '\n' || c === '\r') {
            if (c === '\r' && text[i + 1] === '\n') i++
            row.push(cell)
            rows.push(row)
            row = []
            cell = ''
        } else {
            cell += c
        }
    }
    row.push(cell)
    rows.push(row)
    return rows.map(r => r.map(x => x.trim()))
}

function normAnswer(value) {
    return String(value).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '')
}

function tierFromLabel(label) {
    const key = label.toLowerCase().replace(/[^a-z]/g, '')
    if (key.startsWith('oneina')) return KR_TIERS[KR_TIERS.length - 1]
    return KR_TIERS.find(t => t.key === key) || null
}

function tierByKey(key) {
    return KR_TIERS.find(t => t.key === key) || KR_MISS
}

function parseKrillion(rows) {
    const byDate = {}
    let current = null
    rows.forEach(r => {
        const date = toIsoDate(r[0] || '')
        if (ISO_DATE.test(date)) {
            current = r[1] ? { date, question: r[1], tiers: {} } : null
            if (current) {
                if (!byDate[date]) byDate[date] = []
                byDate[date].push(current)
            }
            return
        }
        const tier = tierFromLabel(r[0] || '')
        if (!current || !tier) return
        const answers = r.slice(1).filter(Boolean)
        current.tiers[tier.key] = (current.tiers[tier.key] || []).concat(answers)
    })

    Object.keys(byDate).forEach(date => {
        byDate[date].forEach(q => {
            q.entries = KR_TIERS.flatMap(t => (q.tiers[t.key] || [])
                .map(text => {
                    const norm = normAnswer(text)
                    return { text, norm, collapsed: collapseRepeats(norm), digits: norm.replace(/\D/g, ''), words: answerWords(text), tier: t }
                })
                .filter(e => e.norm))
        })
        byDate[date] = byDate[date].filter(q => q.entries.length)
    })
    return byDate
}

async function getKrillionText(mainCsv) {
    if (!KRILLION_URL) return mainCsv
    try {
        const res = await fetch(KRILLION_URL)
        return await res.text()
    } catch (err) {
        console.error(err)
        return ''
    }
}

async function getDailyData() {
    const res = await fetch(SHEET_URL)
    const csv = await res.text()
    allRows = csv
        .trim()
        .split(/\r?\n/)
        .map(line => line.split(',').map(cell => cell.replace(/^"|"$/g, '').trim()))
        .map(r => {
            r[0] = toIsoDate(r[0])
            return r
        })

    dayInfo = {}
    allRows.forEach(r => {
        if (!ISO_DATE.test(r[0]) || r[0] > TODAY) return
        const isItem = r[1] && Number(r[2]) > 0
        const isMap = /^https?:\/\//.test(r[2] || '')
        if (!isItem && !isMap) return
        if (!dayInfo[r[0]]) dayInfo[r[0]] = { items: 0, maps: 0, kr: 0 }
        if (isItem) dayInfo[r[0]].items = Math.min(ITEMS_PER_DAY, dayInfo[r[0]].items + 1)
        else dayInfo[r[0]].maps = Math.min(ITEMS_PER_DAY, dayInfo[r[0]].maps + 1)
    })

    const dayRows = allRows.filter(r => r[0] === DATE)

    let krByDate = {}
    try {
        krByDate = parseKrillion(parseCsv(await getKrillionText(csv)))
    } catch (err) {
        console.error(err)
    }
    Object.keys(krByDate).forEach(d => {
        if (dayInfo[d]) dayInfo[d].kr = Math.min(KR_PER_DAY, krByDate[d].length)
    })

    return {
        items: dayRows.filter(r => r[1] && Number(r[2]) > 0).slice(0, ITEMS_PER_DAY),
        maps: dayRows.filter(r => /^https?:\/\//.test(r[2] || '')).slice(0, ITEMS_PER_DAY),
        kr: (krByDate[DATE] || []).slice(0, KR_PER_DAY)
    }
}
function getPlayerId() {
    try {
        let id = localStorage.getItem('krunkle|pid')
        if (!id) {
            id = crypto.randomUUID()
            localStorage.setItem('krunkle|pid', id)
        }
        return id
    } catch (err) {
        return 'anon-' + Math.random().toString(36).slice(2) + Date.now().toString(36)
    }
}
async function sendResult(key, params) {
    const query = new URLSearchParams({ key: `${DATE}|${key}`, pid: getPlayerId(), ...params })
    const url = `${STATS_URL}?${query}`
    try {
        const res = await fetch(url)
        return await res.json()
    } catch (err) {
        console.error('stats failed', url, err)
        return null
    }
}
async function showPlayerCount() {
    const stats = await sendResult('q0', {})
    const n = stats && Number(stats.total)
    startplayers.textContent = n > 0 ? `${n} player${n === 1 ? '' : 's'} played` : ''
}
function formatKr(n) {
    return `${Number(n).toLocaleString('en-US')}kr`
}

function judge(guess, price) {
    const ratio = guess / price
    const high = ratio >= 1
    const mult = high ? ratio : price / guess
    let label = high ? 'Too high' : 'Too low'
    if (mult === 1) label = 'Spot on'
    return { mult, label }
}

function formatMult(mult) {
    if (mult === 1) return '1.00x'
    const floored = Math.floor(mult * 100 + 1e-9) / 100
    const shown = Math.max(1.01, floored)
    return `${shown >= 100 ? Math.floor(shown) : shown.toFixed(2)}x`
}

function judgeDistance(dist) {
    const percent = dist / MAP_MAX_MISS * 100
    if (percent < 5) return 'Spot on'
    if (percent < 20) return 'Really close'
    if (percent < 50) return 'Close'
    if (percent < 100) return 'Far'
    return 'Way off'
}

function formatDist(px) {
    return `${Math.round(px)}px`
}

function priceAccuracy(mult) {
    return Math.max(0, 1 - (mult - 1) / (PRICE_MAX_MULT - 1)) * 100
}

function mapAccuracy(dist) {
    return Math.max(0, 1 - dist / MAP_MAX_MISS) * 100
}

function formatAcc(acc) {
    return `${Math.round(acc)}%`
}

function setProgress() {
    const n = Object.keys(dayInfo).sort().indexOf(DATE) + 1
    if (!isMobile()) {
    progress.textContent = n > 0 ? `No. ${n}` : ''
    }
}

function dayStatus(date) {
    const info = dayInfo[date]
    if (!info) return 'none'
    try {
        const saved = JSON.parse(localStorage.getItem(`krunkle|${date}`))
        if (!saved) return 'none'
        const doneItems = (saved.results || []).length
        const doneMaps = (saved.mapResults || []).length
        const doneKr = (saved.krResults || []).length
        if (doneItems >= info.items && doneMaps >= info.maps && doneKr >= (info.kr || 0)) return 'done'
        if (doneItems + doneMaps + doneKr > 0) return 'part'
    } catch (err) {
        console.error(err)
    }
    return 'none'
}

function goToDate(date) {
    location.href = date === TODAY ? location.pathname : `${location.pathname}?d=${date}`
}

let closeTimer = null
let closeLight = null
let mapState = {}
const isMobile = () => window.matchMedia('(max-width: 640px)').matches
function closePopover(instant) {
    if (!openPopover) return
    const p = openPopover
    openPopover = null
    popcatcher.hidden = true
    document.removeEventListener('keydown', p.onKey)
    window.removeEventListener('resize', p.onResize)
    p.el.classList.remove('open')
    clearTimeout(closeTimer)
    if (instant === true) p.el.hidden = true
    else closeTimer = setTimeout(() => { p.el.hidden = true }, 160)
}
function loadAllDays() {
    const days = []
    for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i)
        const m = k && k.match(/^krunkle\|(\d{4}-\d{2}-\d{2})$/)
        if (!m) continue
        try {
            const s = JSON.parse(localStorage.getItem(k))
            if (s) days.push({ date: m[1], ...s })
        } catch (err) {
            console.error(err)
        }
    }
    return days
}

function average(list) {
    return list.length ? list.reduce((a, b) => a + b, 0) / list.length : null
}

function addStatRow(label, value, sub) {
    const row = document.createElement('div')
    row.className = 'statrow'
    const left = document.createElement('label')
    left.className = 'infotext'
    left.textContent = label
    const right = document.createElement('div')
    right.className = 'statvalue'
    const big = document.createElement('label')
    big.className = 'multtext'
    big.textContent = value
    right.appendChild(big)
    if (sub) {
        const small = document.createElement('label')
        small.className = 'infotext totalsmall'
        small.textContent = sub
        right.appendChild(small)
    }
    row.append(left, right)
    statsList.appendChild(row)
}

function buildStats() {
    statsList.textContent = ''
    const days = loadAllDays()
    const played = days.filter(d => (d.results || []).length + (d.mapResults || []).length + (d.krResults || []).length > 0)
    statsEmpty.hidden = played.length > 0
    if (!played.length) return

    const itemRes = played.flatMap(d => d.results || [])
    const mapRes = played.flatMap(d => d.mapResults || [])
    const krRes = played.flatMap(d => d.krResults || [])
    const done = played.filter(d => dayStatus(d.date) === 'done').length

    addStatRow('Days played', String(played.length), `${done} completed`)

    const priceAvg = average(itemRes.map(r => r.acc))
    if (priceAvg !== null) addStatRow('Price accuracy', formatAcc(priceAvg), `${itemRes.length} guesses`)

    const mapAvg = average(mapRes.map(r => r.acc))
    if (mapAvg !== null) addStatRow('Map accuracy', formatAcc(mapAvg), `${mapRes.length} guesses`)

    const all = itemRes.concat(mapRes).map(r => r.acc)
    if (all.length) addStatRow('Overall accuracy', formatAcc(average(all)))

    if (krRes.length) {
        const pts = average(krRes.map(r => tierByKey(r.tier).points))
        const m = average(krRes.map(r => tierByKey(r.tier).m))
        addStatRow('Krillion avg', `${pts.toFixed(1)} pts`, `${formatM(Math.round(m))} · ${krRes.length} questions`)
    }
}
function togglePopover(btn, el, build) {
    if (openPopover && openPopover.btn === btn) {
        closePopover()
        return
    }
    closePopover(true)
    clearTimeout(closeTimer)
    ;[popover, statsPopover].forEach(p => {
        p.hidden = true
        p.classList.remove('open')
    })
    build()
    popcatcher.hidden = false
    el.hidden = false

    const vh = window.innerHeight
    const r = btn.getBoundingClientRect()
    const top = Math.max(8, r.bottom + 8)
    el.style.maxHeight = `${vh - top - 8}px`

    const onKey = e => {
        if (e.key === 'Escape') closePopover()
    }
    const onResize = () => closePopover(true)
    document.addEventListener('keydown', onKey)
    window.addEventListener('resize', onResize)
    openPopover = { btn, el, onKey, onResize }

    el.scrollTop = el === popover ? el.scrollHeight : 0
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('open')))
}

function buildArchive() {
    archiveGrid.textContent = ''
    const dates = Object.keys(dayInfo).sort()
    archiveEmpty.hidden = dates.length > 0
    archiveGrid.hidden = !dates.length
    if (!dates.length) return

    const makeCell = () => dayTemplate.content.firstElementChild.cloneNode(true)
    dates.forEach(d => {
        const cell = makeCell()
        cell.className = `archiveday ${dayStatus(d)}${d === DATE ? ' current' : ''}`
        cell.setAttribute('aria-label', d)
        cell.addEventListener('click', () => {
            if (d === DATE) closePopover()
            else goToDate(d)
        })
        archiveGrid.appendChild(cell)
    })
    const fill = (7 - dates.length % 7) % 7
    for (let i = 0; i < fill; i++) {
        const empty = makeCell()
        empty.className = 'archiveday empty'
        archiveGrid.appendChild(empty)
    }
}

function addPeopleDots(wrap, points) {
    points.forEach(p => {
        const dot = dotTemplate.content.firstElementChild.cloneNode(true)
        dot.style.left = `${p[0] * 100}%`
        dot.style.top = `${p[1] * 100}%`
        wrap.appendChild(dot)
    })
}

function spotOnCount(points, afx, afy, nw, nh) {
    return points.filter(p => judgeDistance(Math.hypot((p[0] - afx) * nw, (p[1] - afy) * nh)) === 'Spot on').length
}

function expandImage(thumb) {
    if (!thumb.naturalWidth) return
    const nw = thumb.naturalWidth
    const nh = thumb.naturalHeight

    const place = r => {
        lightimg.style.left = `${r.left}px`
        lightimg.style.top = `${r.top}px`
        lightimg.style.width = `${r.width}px`
        lightimg.style.height = `${r.height}px`
    }

    lightbox.classList.remove('open')
    lightimg.src = thumb.src
    place(thumb.getBoundingClientRect())
    lightbox.hidden = false
    thumb.style.visibility = 'hidden'

    const scale = Math.min((window.innerWidth * 0.92 - 8) / nw, (window.innerHeight * 0.92 - 8) / nh)
    const w = nw * scale + 8
    const h = nh * scale + 8
    const target = { left: (window.innerWidth - w) / 2, top: (window.innerHeight - h) / 2, width: w, height: h }

    let closing = false
    const onKey = e => {
        if (e.key === 'Escape') close()
    }
    const close = () => {
        if (closing) return
        closing = true
        lightbox.classList.remove('open')
        place(thumb.getBoundingClientRect())
        setTimeout(() => {
            lightbox.hidden = true
            thumb.style.visibility = ''
            document.removeEventListener('keydown', onKey)
            if (closeLight === close) closeLight = null
        }, 420)
    }
    closeLight = close
    document.addEventListener('keydown', onKey)

    requestAnimationFrame(() => requestAnimationFrame(() => {
        lightbox.classList.add('open')
        place(target)
    }))
}

function priceBucket(logRatio) {
    const clamped = Math.min(PRICE_RANGE, Math.max(-PRICE_RANGE, logRatio))
    return Math.round((clamped + PRICE_RANGE) / (2 * PRICE_RANGE) * (PRICE_BUCKETS - 1))
}

function renderPriceStats(panel, stats, r) {
    const section = panel.querySelector('.pricestats')
    const buckets = stats.buckets
    const max = Math.max(...buckets, 1)
    const n = buckets.length
    const mid = (n - 1) / 2
    const mine = priceBucket(r.logRatio)
    const pos = i => `${(i + 0.5) / n * 100}%`

    section.hidden = false
    section.querySelectorAll('.statsbar').forEach((bar, i) => {
        const count = buckets[i] || 0
        bar.classList.toggle('mine', i === mine)
        bar.style.height = `${Math.max(3, count / max * 100)}%`
    })
    section.querySelector('.answerline').style.left = pos(mid)
    section.querySelector('.youline').style.left = pos(mine)
    section.querySelector('.youtag').style.left = `clamp(22px, ${pos(mine)}, calc(100% - 22px))`

    section.querySelector('.axislow').textContent = formatKr(Math.round(r.price * 2 ** -PRICE_RANGE))
    section.querySelector('.axisanswer').textContent = formatKr(r.price)
    section.querySelector('.axishigh').textContent = formatKr(Math.round(r.price * 2 ** PRICE_RANGE))
}

function renderMapStats(panel, stats, r) {
    const section = panel.querySelector('.mapstats')
    const wrap = section.querySelector('.statsmap')
    section.hidden = false

    wrap.querySelector('.statsimg').src = r.row[2]
    const answer = wrap.querySelector('.answerpin')
    answer.style.left = `${r.afx * 100}%`
    answer.style.top = `${r.afy * 100}%`
    const mine = wrap.querySelector('.minepin')
    mine.style.left = `${r.fx * 100}%`
    mine.style.top = `${r.fy * 100}%`

    wrap.querySelectorAll('.dot:not(.minepin)').forEach(d => d.remove())
    addPeopleDots(wrap, stats.points)

    const spot = spotOnCount(stats.points, r.afx, r.afy, r.nw, r.nh)
    section.querySelector('.spotnote').textContent = ``
}

function resetStats(slot, r) {
    slot.result = r
    const panel = slot.querySelector('.statspanel')
    panel.hidden = true
    panel.querySelector('.statstitle').hidden = true
    panel.querySelector('.statsstatus').hidden = true
    panel.querySelector('.pricestats')?.setAttribute('hidden', '')
    panel.querySelector('.mapstats')?.setAttribute('hidden', '')
}

function showStatsStatus(panel, text) {
    panel.querySelector('.statstitle').hidden = true
    panel.querySelector('.pricestats')?.setAttribute('hidden', '')
    panel.querySelector('.mapstats')?.setAttribute('hidden', '')
    const status = panel.querySelector('.statsstatus')
    status.textContent = text
    status.hidden = false
}

function renderStats(panel, stats, r) {
    const isMap = r.kind === 'map'
    const title = panel.querySelector('.statstitle')
    title.textContent = isMap ? 'where everyone guessed' : 'how everyone guessed'
    title.hidden = false

    const hasData = stats && stats.total && (isMap ? stats.points && stats.points.length : stats.buckets)
    if (!hasData) {
        showStatsStatus(panel, 'no data yet')
        title.hidden = false
        return
    }

    panel.querySelector('.statsstatus').hidden = true
    if (isMap) renderMapStats(panel, stats, r)
    else renderPriceStats(panel, stats, r)
}

function wireStats(slot) {
    const panel = slot.querySelector('.statspanel')
    slot.querySelector('.eyebtn').addEventListener('click', async () => {
        const r = slot.result
        if (!r) return
        if (!panel.hidden) {
            panel.hidden = true
            return
        }
        panel.hidden = false
        showStatsStatus(panel, 'loading...')
        const stats = await r.stats
        if (slot.result !== r || panel.hidden) return
        renderStats(panel, stats, r)
    })
}

function fillRows(list, data, fill) {
    list.querySelectorAll('.resultwrap').forEach((slot, i) => {
        slot.hidden = !data[i]
        if (data[i]) fill(slot, data[i], i)
    })
}

function showItem() {
    const row = items[index]
    const krcolor = row[4] || 'white'

    texts.textContent = row[3] || 'item'
    midcard.style.setProperty('--kr', krcolor)
    gunimage.src = row[1]
    setProgress(`${index + 1}/${items.length}`)

    midrow.classList.remove('answered')
    topfinal.hidden = true
    aftercard.hidden = true
    input.hidden = false
    play.hidden = false
    input.value = ''
    input.focus()
}

function submitGuess() {
    const guess = Number(input.value)
    if (!(guess > 0)) return

    const row = items[index]
    const price = Number(row[2])
    const verdict = judge(guess, price)
    const acc = priceAccuracy(verdict.mult)
    const logRatio = Math.log2(guess / price)
    results.push({
        kind: 'price',
        row,
        guess,
        price,
        mult: verdict.mult,
        label: verdict.label,
        acc,
        logRatio,
        stats: sendResult(`q${index}`, { acc: logRatio.toFixed(3) })
    })
    saveProgress()

    midrow.classList.add('answered')
    input.hidden = true
    play.hidden = true

    guestext.textContent = formatKr(guess)
    anstext.textContent = formatKr(price)
    multtext.textContent = formatMult(verdict.mult)
    judgetext.textContent = verdict.label
    continuebtn.textContent = index < items.length - 1 || maps.length || krQuestions.length ? 'CONTINUE' : 'SEE RESULTS'

    topfinal.hidden = false
    aftercard.hidden = false
}
function fillItemRow(slot, r) {
    const krcolor = r.row[4] || 'white'
    slot.querySelector('.resultrow').style.setProperty('--kr', krcolor)
    slot.querySelector('.resultimg').src = r.row[1]
    slot.querySelector('.resultname').textContent = r.row[3] || 'item'
    slot.querySelector('.resultdetail').textContent = `${formatKr(r.guess)} -> ${formatKr(r.price)}`
    slot.querySelector('.resultvalue').textContent = formatMult(r.mult)
    slot.querySelector('.resultjudge').textContent = `${r.label} · ${formatAcc(r.acc)}`
    resetStats(slot, r)
}

function fillMapRow(slot, r, i) {
    slot.querySelector('.resultimg').src = r.row[1] || ''
    slot.querySelector('.resultname').textContent = r.row[5] || `Location ${i + 1}`
    slot.querySelector('.resultvalue').textContent = formatDist(r.dist)
    slot.querySelector('.resultjudge').textContent = `${r.label} · ${formatAcc(r.acc)}`
    resetStats(slot, r)
}

function startMaps() {
    midrow.hidden = true
    topfinal.hidden = true
    aftercard.hidden = true
    input.hidden = true
    play.hidden = true
    mapsview.hidden = false

    if (!maps.length) {
        afterMaps()
        return
    }

    mainbox.classList.add('wide')
    mapIndex = mapResults.length

    if (mapIndex >= maps.length) afterMaps()
    else showMapRound()
}

function afterMaps() {
    krIndex = krResults.length
    if (krIndex >= krQuestions.length) showCombinedFinal()
    else showKrillionRound()
}
function fitBoth() {
    if (isMobile()) return
    if (!miniimg.naturalWidth) return
    const maxW = Math.min(locCell.clientWidth, miniCell.clientWidth) - 8
    const ratio = miniimg.naturalHeight / miniimg.naturalWidth
    const apply = w => {
        miniimg.style.width = `${w}px`
        miniimg.style.height = `${w * ratio}px`
        locimg.style.width = `${w + 8}px`
        locimg.style.height = `${w * ratio + 8}px`
    }

    if (isMobile()) {
        apply(maxW)
        return
    }

    const root = document.documentElement
    const fits = () => root.scrollHeight <= root.clientHeight
    const prevSubmit = mapSubmit.hidden
    const prevResult = mapResultBox.hidden
    mapSubmit.hidden = true
    mapResultBox.hidden = false

    let lo = 80
    let hi = Math.max(lo, maxW)
    apply(hi)
    if (!fits()) {
        for (let n = 0; n < 12; n++) {
            const mid = (lo + hi) / 2
            apply(mid)
            if (fits()) lo = mid
            else hi = mid
        }
        apply(lo)
    }

    mapSubmit.hidden = prevSubmit
    mapResultBox.hidden = prevResult
}

function showMapRound() {
    const mapRow = maps[mapIndex]
    mapState = {
        row: mapRow,
        ax: Number(mapRow[3]),
        ay: Number(mapRow[4]),
        round: mapIndex,
        baseTitle: `Where is this?${mapRow[5] ? ` (${mapRow[5]})` : ''}`,
        guess: null,
        submitted: false
    }

    prompt.textContent = `${mapState.baseTitle}`
    prompt.style.marginBottom = '10px'
    setProgress(`${mapIndex + 1}/${maps.length}`)

    combined.hidden = true
    totalcard.hidden = true
    krtotalcard.hidden = true
    krcard.hidden = true
    mapcard.hidden = false
    guessPin.hidden = true
    answerPin.hidden = true
    mapline.setAttribute('hidden', '')
    minimap.querySelectorAll('.dot').forEach(d => d.remove())
    mapSubmit.hidden = false
    mapSubmit.classList.remove('ready')
    mapResultBox.hidden = true
    mapNext.textContent = mapIndex < maps.length - 1 ? 'CONTINUE' : 'SEE RESULTS'

    refitMaps = fitBoth
    locimg.src = mapRow[1] || ''
    miniimg.src = mapRow[2]

    requestAnimationFrame(fitBoth)
    setTimeout(fitBoth, 450)
    if (document.fonts) document.fonts.ready.then(fitBoth)
}

function placeGuess(e) {
    const s = mapState
    if (!s.row || s.submitted) return
    const rect = miniimg.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const fx = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width))
    const fy = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height))
    s.guess = { fx, fy }
    guessPin.style.left = `${fx * 100}%`
    guessPin.style.top = `${fy * 100}%`
    guessPin.hidden = false
    mapSubmit.classList.add('ready')
}

function submitMapGuess() {
    const s = mapState
    if (!s.row || !s.guess || s.submitted) return
    if (!miniimg.naturalWidth || isNaN(s.ax) || isNaN(s.ay)) return
    s.submitted = true

    const nw = miniimg.naturalWidth
    const nh = miniimg.naturalHeight
    const afx = Math.min(1, Math.max(0, s.ax / nw))
    const afy = Math.min(1, Math.max(0, s.ay / nh))

    const dx = (s.guess.fx - afx) * nw
    const dy = (s.guess.fy - afy) * nh
    const dist = Math.sqrt(dx * dx + dy * dy)
    const label = judgeDistance(dist)
    const acc = mapAccuracy(dist)

    mapResults.push({
        kind: 'map',
        row: s.row,
        dist,
        label,
        acc,
        fx: s.guess.fx,
        fy: s.guess.fy,
        afx,
        afy,
        nw,
        nh,
        stats: sendResult(`m${s.round}`, { x: s.guess.fx.toFixed(4), y: s.guess.fy.toFixed(4) })
    })
    saveProgress()

    mapResults[mapResults.length - 1].stats.then(stats => {
        if (mapcard.hidden || s.round !== mapIndex || !stats || !stats.points || !stats.points.length) return
        addPeopleDots(minimap, stats.points)
        const spot = spotOnCount(stats.points, afx, afy, nw, nh)
        prompt.textContent = `${s.baseTitle}`
    })

    answerPin.style.left = `${afx * 100}%`
    answerPin.style.top = `${afy * 100}%`
    answerPin.hidden = false

    maplineEl.setAttribute('x1', s.guess.fx * 100)
    maplineEl.setAttribute('y1', s.guess.fy * 100)
    maplineEl.setAttribute('x2', afx * 100)
    maplineEl.setAttribute('y2', afy * 100)
    mapline.removeAttribute('hidden')

    mapDist.textContent = formatDist(dist)
    mapJudge.textContent = label

    mapSubmit.hidden = true
    mapResultBox.hidden = false
}

function nextMapRound() {
    if (mapIndex < maps.length - 1) {
        mapIndex += 1
        showMapRound()
    } else {
        afterMaps()
    }
}

function normalizeKrResults() {
    krResults = krResults.slice(0, krQuestions.length)
    krResults.forEach((r, i) => { r.q = krQuestions[i] })
}

function typoLimit(length) {
    if (length < 3) return 0
    return Math.max(1, Math.floor(length * 0.4))
}

function collapseRepeats(value) {
    return value.replace(/(.)\1+/g, '$1')
}

function answerWords(value) {
    return String(value).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z0-9]+/).filter(Boolean)
}

function editDistance(a, b) {
    const m = a.length
    const n = b.length
    const d = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0))
    for (let i = 0; i <= m; i++) d[i][0] = i
    for (let j = 0; j <= n; j++) d[0][j] = j
    for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
            const cost = a[i - 1] === b[j - 1] ? 0 : 1
            d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost)
            if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
                d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1)
            }
        }
    }
    return d[m][n]
}

function prefixDistance(a, b) {
    let best = Infinity
    for (let k = a.length - 1; k <= a.length + 1; k++) {
        if (k < 1) continue
        best = Math.min(best, editDistance(a, b.slice(0, Math.min(k, b.length))))
    }
    return best
}

function wordsMatch(tw, ew) {
    if (tw === ew) return true
    if (tw.length >= 3 && ew.startsWith(tw)) return true
    if (ew.length >= 4 && tw.startsWith(ew)) return true
    if (tw.length >= 3 && editDistance(tw, ew) <= typoLimit(Math.max(tw.length, ew.length))) return true
    return tw.length >= 4 && prefixDistance(tw, ew) <= Math.floor(tw.length * 0.35)
}

function matchScore(typed, e) {
    const a = typed.norm
    const b = e.norm
    if (a === b) return 1000
    if (b.length <= 2 || a.length < 2) return 0
    if (typed.digits && typed.digits !== e.digits) return 0

    const full = Math.min(editDistance(a, b), editDistance(typed.collapsed, e.collapsed))
    if (full <= typoLimit(Math.max(a.length, b.length))) return 900 - full

    if (a.length >= 3 && b.startsWith(a)) return 800 + a.length / b.length * 10
    if (b.length >= 4 && a.startsWith(b)) return 780 + b.length / a.length * 10
    if (a.length >= 4 && prefixDistance(a, b) <= Math.floor(a.length * 0.35)) return 700
    if (a.length >= 4 && b.includes(a)) return 600 + a.length / b.length * 10
    if (b.length >= 4 && a.includes(b)) return 580 + b.length / a.length * 10

    const matched = typed.words.filter(tw => e.words.some(ew => wordsMatch(tw, ew)))
    if (matched.length && matched.join('').length >= 4 && matched.length / typed.words.length >= 0.5) {
        return 500 + matched.length / typed.words.length * 10
    }
    return 0
}

function findAnswer(q, text) {
    const norm = normAnswer(text)
    if (!norm) return null
    const typed = { norm, collapsed: collapseRepeats(norm), digits: norm.replace(/\D/g, ''), words: answerWords(text) }
    let best = 0
    let pool = []
    q.entries.forEach(e => {
        const score = Math.round(matchScore(typed, e) * 100) / 100
        if (!score) return
        if (score > best) {
            best = score
            pool = [e]
        } else if (score === best) {
            pool.push(e)
        }
    })
    if (!pool.length) return null
    const generous = best >= 900
    pool.sort((x, y) => generous ? y.tier.points - x.tier.points : x.tier.points - y.tier.points)
    return pool[0]
}

function formatM(m) {
    return `${Number(m).toLocaleString('en-US')} m`
}

function krProgress() {
    const total = krResults.reduce((sum, r) => sum + tierByKey(r.tier).points, 0)
    return Math.min(1, total / (Math.max(1, krQuestions.length) * KR_PAN_POINTS))
}

function setKrPan(animate) {
    krscene.classList.toggle('still', !animate)
    const room = Math.max(0, krscene.offsetHeight - krview.clientHeight)
    krscene.style.transform = `translateY(-${(krProgress() * room).toFixed(1)}px)`
}

function showKrillionRound() {
    const q = krQuestions[krIndex]
    krState = { q, tried: [], triedText: [], done: false, running: false, pendingStart: false, timer: null, end: 0 }

    prompt.textContent = q.question
    prompt.style.marginBottom = '10px'
    mainbox.classList.add('wide')
    refitMaps = null

    combined.hidden = true
    totalcard.hidden = true
    krtotalcard.hidden = true
    mapcard.hidden = true
    krcard.hidden = false

    krcount.textContent = `question ${krIndex + 1} of ${krQuestions.length}`
    krbar.hidden = false
    setKrPan(false)
    krsubmit.classList.remove('ready')
    krinput.value = ''
    krfeedback.textContent = ''
    krtried.textContent = ''
    krresult.hidden = true
    krnext.textContent = krIndex < krQuestions.length - 1 ? 'CONTINUE' : 'SEE RESULTS'
    krringfg.style.strokeDashoffset = '0'
    krclock.textContent = KR_SECONDS
    krcard.classList.remove('low')

    if (mainbox.classList.contains('prestart')) krState.pendingStart = true
    else startKrTimer()
}

function startKrTimer() {
    clearInterval(krState.timer)
    krState.pendingStart = false
    krState.running = true
    krState.end = Date.now() + KR_SECONDS * 1000
    tickKr()
    krState.timer = setInterval(tickKr, 100)
    krinput.focus()
}

function tickKr() {
    const left = Math.max(0, krState.end - Date.now())
    krringfg.style.strokeDashoffset = `${100 - left / (KR_SECONDS * 1000) * 100}`
    krclock.textContent = Math.ceil(left / 1000)
    krcard.classList.toggle('low', left <= 5000)
    if (left <= 0) finishKr(null)
}

function krFeedback(text) {
    krfeedback.textContent = text
    krinput.classList.remove('shake')
    void krinput.offsetWidth
    krinput.classList.add('shake')
}

function submitKr() {
    const s = krState
    if (!s.q || s.done || !s.running) return
    const typed = krinput.value.trim()
    if (!typed) return
    const norm = normAnswer(typed)
    if (!norm) {
        krFeedback('type a real answer')
        return
    }
    if (s.tried.includes(norm)) {
        krFeedback('already tried that')
        return
    }
    const hit = findAnswer(s.q, typed)
    if (hit) {
        finishKr({ typed, entry: hit })
        return
    }
    s.tried.push(norm)
    s.triedText.push(typed)
    krFeedback('not on the list, keep trying')
    krtried.textContent = `tried: ${s.triedText.join(', ')}`
    krinput.value = ''
    krsubmit.classList.remove('ready')
    krinput.focus()
}

function finishKr(hit, passed) {
    const s = krState
    if (s.done) return
    s.done = true
    s.running = false
    clearInterval(s.timer)

    const tier = hit ? hit.entry.tier : KR_MISS
    krResults.push({
        q: s.q,
        typed: hit ? hit.typed : '',
        matched: hit ? hit.entry.text : '',
        tier: tier.key
    })
    saveProgress()

    krbar.hidden = true
    krfeedback.textContent = ''
    krtried.textContent = ''
    krresulttop.textContent = hit ? `you said ${hit.entry.text}` : passed ? 'you passed' : 'no valid answer in time'
    krpoints.textContent = `+${tier.points}`
    krtier.textContent = hit ? `${tier.name} · ${formatM(tier.m)}` : passed ? 'Miss · passed' : "Miss · time's up"
    krresult.hidden = false
    setKrPan(true)
}

function nextKrRound() {
    if (krIndex < krQuestions.length - 1) {
        krIndex += 1
        showKrillionRound()
    } else {
        showCombinedFinal()
    }
}

function buildKrPanel(slot, r) {
    const list = slot.querySelector('.krlist')
    const search = slot.querySelector('.krsearch')
    const empty = slot.querySelector('.krempty')
    const panel = slot.querySelector('.statspanel')

    KR_TIERS.forEach(t => {
        const answers = [...new Set(r.q.tiers[t.key] || [])]
        if (!answers.length) return
        const block = document.createElement('div')
        block.className = 'krtier'
        const title = document.createElement('label')
        title.className = 'infotext krtiername'
        title.textContent = `${t.name} · ${t.points} pts · ${formatM(t.m)}`
        const chips = document.createElement('div')
        chips.className = 'krchips'
        answers.forEach(a => {
            const chip = document.createElement('span')
            chip.className = 'krchip'
            chip.textContent = a
            chip.dataset.raw = a.toLowerCase()
            chip.dataset.norm = normAnswer(a)
            if (r.tier === t.key && r.matched === a) chip.classList.add('mine')
            chips.appendChild(chip)
        })
        block.append(title, chips)
        list.appendChild(block)
    })

    search.addEventListener('input', () => {
        const raw = search.value.trim().toLowerCase()
        const q = normAnswer(search.value)
        let any = false
        list.querySelectorAll('.krtier').forEach(block => {
            let shown = 0
            block.querySelectorAll('.krchip').forEach(chip => {
                const hit = !raw || (q && chip.dataset.norm.includes(q)) || chip.dataset.raw.includes(raw)
                chip.hidden = !hit
                if (hit) shown++
            })
            block.hidden = !shown
            if (shown) any = true
        })
        empty.hidden = any
    })

    slot.querySelector('.eyebtn').addEventListener('click', () => {
        panel.hidden = !panel.hidden
    })
}

function fillKrRows() {
    finalKr.textContent = ''
    krResults.forEach(r => {
        const slot = krWrapTemplate.content.firstElementChild.cloneNode(true)
        const tier = tierByKey(r.tier)
        const name = slot.querySelector('.resultname')
        name.textContent = r.q.question
        name.title = r.q.question
        slot.querySelector('.resultdetail').textContent = r.matched ? `You said ${r.matched}` : 'No valid answer'
        slot.querySelector('.resultvalue').textContent = `+${tier.points}`
        slot.querySelector('.resultjudge').textContent = `${tier.name} · ${formatM(tier.m)}`
        buildKrPanel(slot, r)
        finalKr.appendChild(slot)
    })
}

function showCombinedFinal() {
    mainbox.classList.add('wide', 'final')
    mainbox.classList.toggle('haskr', krQuestions.length > 0)
    refitMaps = null
    prompt.textContent = 'Final results'
    prompt.style.marginBottom = '10px'
    setProgress('')

    mapcard.hidden = true
    krcard.hidden = true
    combined.hidden = false
    totalcard.hidden = false
    fillRows(finalItems, results, fillItemRow)
    fillRows(finalMaps, mapResults, fillMapRow)
    finalMapCol.hidden = !maps.length

    const accs = results.map(r => r.acc).concat(mapResults.map(r => r.acc))
    totalacc.textContent = formatAcc(accs.reduce((sum, a) => sum + a, 0) / accs.length)

    finalKrCol.hidden = !krResults.length
    krtotalcard.hidden = !krResults.length
    if (krResults.length) {
        fillKrRows()
        const pts = krResults.reduce((sum, r) => sum + tierByKey(r.tier).points, 0)
        const m = krResults.reduce((sum, r) => sum + tierByKey(r.tier).m, 0)
        krtotalpts.textContent = `${pts} pts`
        krtotalm.textContent = formatM(m)
    }
}

function next() {
    if (index < items.length - 1) {
        index += 1
        showItem()
    } else {
        finishItems()
    }
}

function finishItems() {
    startMaps()
}


document.querySelectorAll('.resultwrap').forEach(wireStats)
document.querySelectorAll('.locthumb').forEach(img => img.addEventListener('click', () => expandImage(img)))
archivebtn.addEventListener('click', () => togglePopover(archivebtn, popover, buildArchive))
statsbtn.addEventListener('click', () => togglePopover(statsbtn, statsPopover, buildStats))
popcatcher.addEventListener('click', () => closePopover())
lightbox.addEventListener('click', () => { if (closeLight) closeLight() })
minimap.addEventListener('click', placeGuess)
mapSubmit.addEventListener('click', submitMapGuess)
mapNext.addEventListener('click', nextMapRound)
locZoom.addEventListener('click', () => expandImage(locimg))
krsubmit.addEventListener('click', submitKr)
krinput.addEventListener('keydown', e => {
    if (e.key === 'Enter') submitKr()
})
krnext.addEventListener('click', nextKrRound)
krpass.addEventListener('click', () => {
    if (krState.running) finishKr(null, true)
})
krinput.addEventListener('input', () => krsubmit.classList.toggle('ready', krinput.value.trim().length > 0))
krscene.addEventListener('load', () => setKrPan(false))
if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => setKrPan(false)).observe(krview)
locimg.addEventListener('load', fitBoth)
miniimg.addEventListener('load', fitBoth)
window.addEventListener('resize', () => {
    if (refitMaps) refitMaps()
})
mainbox.addEventListener('transitionend', () => {
    if (refitMaps) refitMaps()
})
startdate.textContent = new Date(`${DATE}T12:00:00`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })

startbtn.addEventListener('click', () => {
    mainbox.classList.remove('prestart')
    if (refitMaps) refitMaps()
    if (!input.hidden) input.focus()
    if (krState.pendingStart) startKrTimer()
})
async function runfirst() {
    try {
        const data = await getDailyData()
        items = data.items
        maps = data.maps
        krQuestions = data.kr
        setProgress()
        const dayNumber = Object.keys(dayInfo).sort().indexOf(DATE) + 1
        startnum.textContent = dayNumber > 0 ? `No. ${dayNumber}` : ''
        showPlayerCount()
        if (!items.length) {
            texts.textContent = "error"
            return
        }

        play.addEventListener('click', submitGuess)
        input.addEventListener('keydown', e => {
            if (e.key === 'Enter') submitGuess()
        })
        continuebtn.addEventListener('click', next)

        loadProgress()
        results = results.slice(0, items.length)
        mapResults = mapResults.slice(0, maps.length)
        results.forEach((r, i) => { if (items[i]) r.row = items[i] })
        mapResults.forEach((r, i) => { if (maps[i]) r.row = maps[i] })
        normalizeKrResults()
        index = results.length
        const finished = results.length >= items.length && mapResults.length >= maps.length && krResults.length >= krQuestions.length
        if (finished) startbtn.textContent = 'VIEW RESULTS'
        else if (results.length || mapResults.length || krResults.length) startbtn.textContent = 'CONTINUE'

        if (index >= items.length) {
            finishItems()
        } else {
            showItem()
        }
    } catch (err) {
        console.error(err)
        texts.textContent = "couldn't load today's item"
    }
}

runfirst()