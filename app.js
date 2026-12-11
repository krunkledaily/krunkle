const play = document.querySelector('#submit')
const texts = document.querySelector('#text')
const gunimage = document.querySelector('#gunimage')
const input = document.querySelector('#krtag')
const topfinal = document.querySelector('.topfinal')
const midrow = document.querySelector('.midrow')
const aftercard = document.querySelector('.aftercard')
const finalbox = document.querySelector('.finalbox')
const mainbox = document.querySelector('.mainbox')
const prompt = document.querySelector('#prompt')
const progress = document.querySelector('#progress')
const guestext = document.querySelector('#guesscardinput')
const anstext = document.querySelector('#answercardinput')
const multtext = document.querySelector('#multtext')
const judgetext = document.querySelector('#judgetext')
const continuebtn = document.querySelector('#continue')
const avgtext = document.querySelector('#avgtext')
const rows = document.querySelector('#rows')
const mapsbtn = document.querySelector('#maps')
const archivebtn = document.querySelector('#archivebtn')
const startbtn = document.querySelector('#startbtn')
const startnum = document.querySelector('#startnum')
const startdate = document.querySelector('#startdate')

const SHEET_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQTfM-GqRPwQqhlc9bhvLeVUUdnh64hs8Hlmvbi29-Ccdjb7LiI5vNVKrCWVkCgZtGpNHQid1l6_AAt/pub?gid=0&single=true&output=csv'
const STATS_URL = 'https://script.google.com/macros/s/AKfycbzKPrpYh6-rLzB0pFFmoU68GizY3mFjTNJ3xe_AjsjZ1O7LnYlan7ODtz8oKuw9rpGW/exec'
const ITEMS_PER_DAY = 3
const MAP_MAX_MISS = 75
const PRICE_MAX_MULT = 2
const BUCKETS = 20
const PRICE_BUCKETS = 21
const PRICE_RANGE = 2
const SVG_NS = 'http://www.w3.org/2000/svg'
const TODAY = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Toronto' })
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/
const requestedDate = new URLSearchParams(location.search).get('d')
const DATE = requestedDate && ISO_DATE.test(requestedDate) && requestedDate <= TODAY ? requestedDate : TODAY
const IS_ARCHIVE = DATE !== TODAY
const ARCHIVE_SVG = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="5" rx="1.5"/><path d="M5 8v11a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/></svg>'
const CLOSE_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'
const EYE_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>'

let items = []
let maps = []
let index = 0
let results = []
let mapsview = null
let mapIndex = 0
let mapResults = []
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
            mapResults: mapResults.map(strip)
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
    } catch (err) {
        console.error(err)
    }
}

function toIsoDate(value) {
    const m = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/)
    if (m) return `${m[3]}-${m[1].padStart(2, '0')}-${m[2].padStart(2, '0')}`
    return value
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
        if (!dayInfo[r[0]]) dayInfo[r[0]] = { items: 0, maps: 0 }
        if (isItem) dayInfo[r[0]].items = Math.min(ITEMS_PER_DAY, dayInfo[r[0]].items + 1)
        else dayInfo[r[0]].maps = Math.min(ITEMS_PER_DAY, dayInfo[r[0]].maps + 1)
    })

    const dayRows = allRows.filter(r => r[0] === DATE)

    return {
        items: dayRows.filter(r => r[1] && Number(r[2]) > 0).slice(0, ITEMS_PER_DAY),
        maps: dayRows.filter(r => /^https?:\/\//.test(r[2] || '')).slice(0, ITEMS_PER_DAY)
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
    progress.textContent = n > 0 ? `No. ${n}` : ''
}

function dayStatus(date) {
    const info = dayInfo[date]
    if (!info) return 'none'
    try {
        const saved = JSON.parse(localStorage.getItem(`krunkle|${date}`))
        if (!saved) return 'none'
        const doneItems = (saved.results || []).length
        const doneMaps = (saved.mapResults || []).length
        if (doneItems >= info.items && doneMaps >= info.maps) return 'done'
        if (doneItems + doneMaps > 0) return 'part'
    } catch (err) {
        console.error(err)
    }
    return 'none'
}

function goToDate(date) {
    location.href = date === TODAY ? location.pathname : `${location.pathname}?d=${date}`
}

function closePopover(instant) {
    if (!openPopover) return
    const p = openPopover
    openPopover = null
    p.catcher.remove()
    document.removeEventListener('keydown', p.onKey)
    window.removeEventListener('resize', p.onResize)
    if (instant === true) {
        p.panel.remove()
        return
    }
    p.panel.classList.remove('open')
    setTimeout(() => p.panel.remove(), 160)
}

function togglePopover(btn, build, width) {
    if (openPopover && openPopover.btn === btn) {
        closePopover()
        return
    }
    closePopover(true)

    const catcher = document.createElement('div')
    catcher.className = 'popcatcher'
    const panel = document.createElement('div')
    panel.className = 'popover'
    const body = document.createElement('div')
    body.className = 'popbody'
    build(body)
    panel.appendChild(body)
    document.body.append(catcher, panel)

    const vw = document.documentElement.clientWidth
    const vh = window.innerHeight
    const r = btn.getBoundingClientRect()
    const w = Math.min(width, vw - 16)
    panel.style.width = `${w}px`

    const top = Math.max(8, r.bottom + 8)
    panel.style.top = `${top}px`
    panel.style.maxHeight = `${vh - top - 8}px`
    panel.style.left = `${r.right + w <= vw - 8 ? r.right : Math.max(8, vw - 8 - w)}px`

    const onKey = e => {
        if (e.key === 'Escape') closePopover()
    }
    const onResize = () => closePopover(true)
    catcher.addEventListener('click', () => closePopover())
    document.addEventListener('keydown', onKey)
    window.addEventListener('resize', onResize)
    openPopover = { btn, panel, catcher, onKey, onResize }

    panel.scrollTop = panel.scrollHeight
    requestAnimationFrame(() => requestAnimationFrame(() => panel.classList.add('open')))
}

function makePopHead(svg, title) {
    const head = document.createElement('div')
    head.className = 'pophead'
    const icon = document.createElement('span')
    icon.className = 'popicon'
    icon.innerHTML = svg
    icon.addEventListener('click', () => closePopover())
    head.append(icon, makeLabel('boldtext poptitle', title))
    return head
}

function buildArchive(panel) {
    panel.classList.add('archivepanel')
    panel.appendChild(makePopHead(ARCHIVE_SVG, 'Archive'))

    const dates = Object.keys(dayInfo).sort()
    if (!dates.length) {
        panel.appendChild(makeLabel('infotext statsnote', 'no days yet'))
        return
    }

    const grid = document.createElement('div')
    grid.className = 'archivegrid'
    dates.forEach(d => {
        const cell = document.createElement('button')
        cell.className = `archiveday ${dayStatus(d)}${d === DATE ? ' current' : ''}`
        cell.setAttribute('aria-label', d)
        cell.addEventListener('click', () => {
            if (d === DATE) closePopover()
            else goToDate(d)
        })
        grid.appendChild(cell)
    })
    const fill = (7 - dates.length % 7) % 7
    for (let i = 0; i < fill; i++) {
        const empty = document.createElement('div')
        empty.className = 'archiveday empty'
        grid.appendChild(empty)
    }
    panel.appendChild(grid)
}

function addPeopleDots(wrap, points) {
    points.forEach(p => {
        const dot = document.createElement('div')
        dot.className = 'dot'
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
    const rect = thumb.getBoundingClientRect()

    const overlay = document.createElement('div')
    overlay.className = 'lightbox'
    const big = document.createElement('img')
    big.className = 'lightimg'
    big.src = thumb.src

    const place = r => {
        big.style.left = `${r.left}px`
        big.style.top = `${r.top}px`
        big.style.width = `${r.width}px`
        big.style.height = `${r.height}px`
    }

    place(rect)
    overlay.appendChild(big)
    document.body.appendChild(overlay)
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
        overlay.classList.remove('open')
        place(thumb.getBoundingClientRect())
        setTimeout(() => {
            overlay.remove()
            thumb.style.visibility = ''
            document.removeEventListener('keydown', onKey)
        }, 420)
    }

    overlay.addEventListener('click', close)
    document.addEventListener('keydown', onKey)

    requestAnimationFrame(() => requestAnimationFrame(() => {
        overlay.classList.add('open')
        place(target)
    }))
}

function makeLabel(className, text) {
    const label = document.createElement('label')
    label.className = className
    label.textContent = text
    return label
}

function priceBucket(logRatio) {
    const clamped = Math.min(PRICE_RANGE, Math.max(-PRICE_RANGE, logRatio))
    return Math.round((clamped + PRICE_RANGE) / (2 * PRICE_RANGE) * (PRICE_BUCKETS - 1))
}

function makeTag(text) {
    const tag = document.createElement('div')
    tag.className = 'youtag'
    tag.textContent = text
    return tag
}

function renderPriceStats(panel, stats, r) {
    const buckets = stats.buckets
    const max = Math.max(...buckets, 1)
    const n = buckets.length
    const mid = (n - 1) / 2
    const mine = priceBucket(r.logRatio)
    const pos = i => `${(i + 0.5) / n * 100}%`

    const wrap = document.createElement('div')
    wrap.className = 'statschartwrap'

    const chart = document.createElement('div')
    chart.className = 'statschart'
    buckets.forEach((count, i) => {
        const bar = document.createElement('div')
        bar.className = i === mine ? 'statsbar mine' : 'statsbar'
        bar.style.height = `${Math.max(3, count / max * 100)}%`
        chart.appendChild(bar)
    })

    const answerLine = document.createElement('div')
    answerLine.className = 'statsline answerline'
    answerLine.style.left = pos(mid)

    const youLine = document.createElement('div')
    youLine.className = 'statsline youline'
    youLine.style.left = pos(mine)

    const tag = makeTag('You')
    tag.style.left = `clamp(22px, ${pos(mine)}, calc(100% - 22px))`

    wrap.append(chart, answerLine, youLine, tag)
    panel.appendChild(wrap)

    const axis = document.createElement('div')
    axis.className = 'statsaxis'
    const low = makeLabel('infotext axisvalue', formatKr(Math.round(r.price * 2 ** -PRICE_RANGE)))
    low.style.textAlign = 'left'
    const center = document.createElement('div')
    center.className = 'axiscenter'
    center.append(makeLabel('infotext axisvalue', formatKr(r.price)), makeLabel('infotext axissub', 'answer'))
    const high = makeLabel('infotext axisvalue', formatKr(Math.round(r.price * 2 ** PRICE_RANGE)))
    high.style.textAlign = 'right'
    axis.append(low, center, high)
    panel.appendChild(axis)
}

function renderMapStats(panel, stats, r) {
    const wrap = document.createElement('div')
    wrap.className = 'minimap statsmap'

    const mini = document.createElement('img')
    mini.src = r.row[2]
    wrap.appendChild(mini)

    const answerPin = document.createElement('div')
    answerPin.className = 'pin'
    answerPin.style.left = `${r.afx * 100}%`
    answerPin.style.top = `${r.afy * 100}%`
    wrap.appendChild(answerPin)

    addPeopleDots(wrap, stats.points)

    const minePin = document.createElement('div')
    minePin.className = 'pin guesspin'
    minePin.style.left = `${r.fx * 100}%`
    minePin.style.top = `${r.fy * 100}%`
    wrap.appendChild(minePin)

    panel.appendChild(wrap)

    const spot = spotOnCount(stats.points, r.afx, r.afy, r.nw, r.nh)
    const note = makeLabel('infotext statsnote', `${spot} of ${stats.points.length} got spot on`)
    note.style.display = 'block'
    note.style.textAlign = 'center'
    panel.appendChild(note)
}

function renderStats(panel, stats, r) {
    panel.textContent = ''
    const isMap = r.kind === 'map'
    panel.appendChild(makeLabel('infotext statstitle', isMap ? 'where everyone guessed' : 'how everyone guessed'))

    const hasData = stats && stats.total && (isMap ? stats.points && stats.points.length : stats.buckets)

    if (!hasData) {
        panel.appendChild(makeLabel('infotext statsnote', 'no data yet'))
        return
    }

    if (isMap) renderMapStats(panel, stats, r)
    else renderPriceStats(panel, stats, r)
}

function withStats(row, slot, r) {
    const wrap = document.createElement('div')

    const panel = document.createElement('div')
    panel.className = 'statspanel'
    panel.style.display = 'none'

    const eye = document.createElement('button')
    eye.className = 'eyebtn'
    eye.innerHTML = EYE_SVG
    eye.addEventListener('click', async () => {
        if (panel.style.display !== 'none') {
            panel.style.display = 'none'
            return
        }
        panel.style.display = 'block'
        panel.textContent = ''
        panel.appendChild(makeLabel('infotext statsnote', 'loading...'))
        const stats = await r.stats
        renderStats(panel, stats, r)
    })

    slot.appendChild(eye)
    wrap.append(row, panel)
    return wrap
}

function showItem() {
    const row = items[index]
    const krcolor = row[4] || 'white'

    texts.textContent = row[3] || 'item'
    texts.style.color = krcolor
    gunimage.src = row[1]
    gunimage.style.border = `7px solid ${krcolor}`
    setProgress(`${index + 1}/${items.length}`)

    midrow.classList.remove('answered')
    topfinal.style.display = 'none'
    aftercard.style.display = 'none'
    input.style.display = ''
    play.style.display = ''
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
    input.style.display = 'none'
    play.style.display = 'none'

    guestext.textContent = formatKr(guess)
    anstext.textContent = formatKr(price)
    multtext.textContent = formatMult(verdict.mult)
    judgetext.textContent = verdict.label
    continuebtn.textContent = index < items.length - 1 || maps.length ? 'CONTINUE' : 'SEE RESULTS'

    topfinal.style.display = 'flex'
    aftercard.style.display = 'flex'
}
function buildItemRow(r) {
    const krcolor = r.row[4] || 'white'

    const row = document.createElement('div')
    row.className = 'resultrow'

    const img = document.createElement('img')
    img.src = r.row[1]
    img.style.borderColor = krcolor

    const text = document.createElement('div')
    text.className = 'resulttext'
    const name = makeLabel('infotext', r.row[3] || 'item')
    name.style.textAlign = 'left'
    name.style.color = krcolor
    const detail = makeLabel('infotext', `${formatKr(r.guess)} -> ${formatKr(r.price)}`)
    detail.style.textAlign = 'left'
    detail.style.fontSize = '12px'
    detail.style.color = 'rgba(255, 255, 255, 0.575)'
    text.append(name, detail)

    const mult = document.createElement('div')
    mult.className = 'resultmult'
    const multLabel = makeLabel('infotext', formatMult(r.mult))
    const sub = document.createElement('div')
    sub.className = 'resultsub'
    const judgeLabel = makeLabel('infotext', `${r.label} · ${formatAcc(r.acc)}`)
    judgeLabel.style.fontSize = '12px'
    judgeLabel.style.color = 'rgba(255, 255, 255, 0.575)'
    sub.appendChild(judgeLabel)
    mult.append(multLabel, sub)

    row.append(img, text, mult)
    return withStats(row, sub, r)
}

function buildMapRow(r, i) {
    const row = document.createElement('div')
    row.className = 'resultrow'

    const img = document.createElement('img')
    img.className = 'locthumb'
    img.src = r.row[1] || ''
    img.addEventListener('click', () => expandImage(img))

    const text = document.createElement('div')
    text.className = 'resulttext'
    const name = makeLabel('infotext', r.row[5] || `Location ${i + 1}`)
    name.style.textAlign = 'left'
    text.appendChild(name)

    const mult = document.createElement('div')
    mult.className = 'resultmult'
    const distLabel = makeLabel('infotext', formatDist(r.dist))
    const sub = document.createElement('div')
    sub.className = 'resultsub'
    const judgeLabel = makeLabel('infotext', `${r.label} · ${formatAcc(r.acc)}`)
    judgeLabel.style.fontSize = '12px'
    judgeLabel.style.color = 'rgba(255, 255, 255, 0.575)'
    sub.appendChild(judgeLabel)
    mult.append(distLabel, sub)

    row.append(img, text, mult)
    return withStats(row, sub, r)
}

function showFinal() {
    prompt.textContent = "Item results"
    prompt.style.marginBottom = '20px'
    setProgress('')
    topfinal.style.display = 'none'
    midrow.style.display = 'none'
    input.style.display = 'none'
    play.style.display = 'none'

    const total = results.reduce((sum, r) => sum + Math.log(r.mult), 0)
    avgtext.textContent = formatMult(Math.exp(total / results.length))

    rows.textContent = ''
    results.forEach(r => rows.appendChild(buildItemRow(r)))

    finalbox.style.display = 'flex'
}

function startMaps() {
    if (!maps.length) return
    if (mapsview) mapsview.remove()
    mainbox.classList.add('wide')

    finalbox.style.display = 'none'
    midrow.style.display = 'none'
    topfinal.style.display = 'none'
    aftercard.style.display = 'none'
    input.style.display = 'none'
    play.style.display = 'none'

    mapIndex = mapResults.length

    mapsview = document.createElement('div')
    mapsview.className = 'mapsview'
    mainbox.appendChild(mapsview)

    if (mapIndex >= maps.length) showCombinedFinal()
    else showMapRound()
}

function showMapRound() {
    const mapRow = maps[mapIndex]
    const ax = Number(mapRow[3])
    const ay = Number(mapRow[4])

    const baseTitle = `Where is this?${mapRow[5] ? ` (${mapRow[5]})` : ''}`
    const round = mapIndex
    prompt.textContent = `${baseTitle} Click the minimap to place your guess`
    prompt.style.marginBottom = '10px'
    setProgress(`${mapIndex + 1}/${maps.length}`)
    mapsview.textContent = ''

    const card = document.createElement('div')
    card.className = 'mapcard'

    const board = document.createElement('div')
    board.className = 'mapboard'
    const locCell = document.createElement('div')
    locCell.className = 'mapcell'
    const miniCell = document.createElement('div')
    miniCell.className = 'mapcell'
    board.append(locCell, miniCell)
    card.appendChild(board)

    const loc = document.createElement('img')
    loc.className = 'locimg'
    locCell.appendChild(loc)

    const wrap = document.createElement('div')
    wrap.className = 'minimap'

    const mini = document.createElement('img')

    const line = document.createElementNS(SVG_NS, 'svg')
    line.setAttribute('class', 'mapline')
    line.setAttribute('viewBox', '0 0 100 100')
    line.setAttribute('preserveAspectRatio', 'none')
    line.style.display = 'none'
    const lineEl = document.createElementNS(SVG_NS, 'line')
    line.appendChild(lineEl)

    const guessPin = document.createElement('div')
    guessPin.className = 'pin guesspin'
    guessPin.style.display = 'none'

    const answerPin = document.createElement('div')
    answerPin.className = 'pin'
    answerPin.style.display = 'none'

    wrap.append(mini, line, guessPin, answerPin)
    miniCell.appendChild(wrap)

    const fitBoth = () => {
        if (!mini.naturalWidth) return
        const maxW = Math.min(locCell.clientWidth, miniCell.clientWidth) - 8
        const ratio = mini.naturalHeight / mini.naturalWidth
        const apply = w => {
            mini.style.width = `${w}px`
            mini.style.height = `${w * ratio}px`
            loc.style.width = `${w + 8}px`
            loc.style.height = `${w * ratio + 8}px`
        }
        const root = document.documentElement
        const fits = () => root.scrollHeight <= root.clientHeight
        const prevSubmit = submitBtn.style.display
        const prevResult = resultBox.style.display
        submitBtn.style.display = 'none'
        resultBox.style.display = 'flex'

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

        submitBtn.style.display = prevSubmit
        resultBox.style.display = prevResult
    }
    refitMaps = fitBoth
    loc.addEventListener('load', fitBoth)
    mini.addEventListener('load', fitBoth)
    loc.src = mapRow[1] || ''
    mini.src = mapRow[2]

    const submitBtn = document.createElement('button')
    submitBtn.className = 'playbutton'
    submitBtn.textContent = 'SUBMIT'
    submitBtn.style.opacity = '0.5'
    card.appendChild(submitBtn)

    const resultBox = document.createElement('div')
    resultBox.className = 'maprresult'
    resultBox.style.display = 'none'

    const smallLabel = makeLabel('infotext', 'you were off by')
    smallLabel.style.fontSize = '10px'
    smallLabel.style.color = 'rgba(255, 255, 255, 0.575)'
    const distLabel = makeLabel('multtext', '')
    const judgeLabel = makeLabel('infotext judgetext', '')
    const info = document.createElement('div')
    info.className = 'mapinfo'
    info.append(smallLabel, distLabel, judgeLabel)
    const nextBtn = document.createElement('button')
    nextBtn.className = 'playbutton continuebutton'
    nextBtn.textContent = mapIndex < maps.length - 1 ? 'CONTINUE' : 'SEE RESULTS'
    resultBox.append(info, nextBtn)
    card.appendChild(resultBox)

    mapsview.appendChild(card)
    requestAnimationFrame(fitBoth)
    setTimeout(fitBoth, 450)
    if (document.fonts) document.fonts.ready.then(fitBoth)

    let guess = null
    let submitted = false

    wrap.addEventListener('click', e => {
        if (submitted) return
        const rect = mini.getBoundingClientRect()
        if (!rect.width || !rect.height) return
        const fx = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width))
        const fy = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height))
        guess = { fx, fy }
        guessPin.style.left = `${fx * 100}%`
        guessPin.style.top = `${fy * 100}%`
        guessPin.style.display = 'block'
        submitBtn.style.opacity = '1'
    })

    submitBtn.addEventListener('click', () => {
        if (!guess || submitted) return
        if (!mini.naturalWidth || isNaN(ax) || isNaN(ay)) return
        submitted = true

        const nw = mini.naturalWidth
        const nh = mini.naturalHeight
        const afx = Math.min(1, Math.max(0, ax / nw))
        const afy = Math.min(1, Math.max(0, ay / nh))

        const dx = (guess.fx - afx) * nw
        const dy = (guess.fy - afy) * nh
        const dist = Math.sqrt(dx * dx + dy * dy)
        const label = judgeDistance(dist)
        const acc = mapAccuracy(dist)

        mapResults.push({
            kind: 'map',
            row: mapRow,
            dist,
            label,
            acc,
            fx: guess.fx,
            fy: guess.fy,
            afx,
            afy,
            nw,
            nh,
            stats: sendResult(`m${mapIndex}`, { x: guess.fx.toFixed(4), y: guess.fy.toFixed(4) })
        })
        saveProgress()

        mapResults[mapResults.length - 1].stats.then(stats => {
            if (round !== mapIndex || !stats || !stats.points || !stats.points.length) return
            addPeopleDots(wrap, stats.points)
            const spot = spotOnCount(stats.points, afx, afy, nw, nh)
            prompt.textContent = `${baseTitle} · ${spot} of ${stats.points.length} got spot on`
        })

        answerPin.style.left = `${afx * 100}%`
        answerPin.style.top = `${afy * 100}%`
        answerPin.style.display = 'block'

        lineEl.setAttribute('x1', guess.fx * 100)
        lineEl.setAttribute('y1', guess.fy * 100)
        lineEl.setAttribute('x2', afx * 100)
        lineEl.setAttribute('y2', afy * 100)
        line.style.display = 'block'

        distLabel.textContent = formatDist(dist)
        judgeLabel.textContent = label

        submitBtn.style.display = 'none'
        resultBox.style.display = 'flex'
    })

    nextBtn.addEventListener('click', () => {
        if (mapIndex < maps.length - 1) {
            mapIndex += 1
            showMapRound()
        } else {
            showCombinedFinal()
        }
    })
}

function makeSectionTitle(text) {
    const title = makeLabel('infotext sectiontitle', text)
    title.style.textAlign = 'left'
    return title
}

function showCombinedFinal() {
    mainbox.classList.add('wide', 'final')
    refitMaps = null
    prompt.textContent = 'Final results'
    setProgress('')
    mapsview.textContent = ''

    const grid = document.createElement('div')
    grid.className = 'finalgrid'

    const itemCol = document.createElement('div')
    itemCol.className = 'finalcol'
    itemCol.appendChild(makeSectionTitle('Item results'))
    const itemList = document.createElement('div')
    itemList.className = 'rows'
    results.forEach(r => itemList.appendChild(buildItemRow(r)))
    itemCol.appendChild(itemList)

    const mapCol = document.createElement('div')
    mapCol.className = 'finalcol'
    mapCol.appendChild(makeSectionTitle('Map results'))
    const mapList = document.createElement('div')
    mapList.className = 'rows'
    mapResults.forEach((r, i) => mapList.appendChild(buildMapRow(r, i)))
    mapCol.appendChild(mapList)

    grid.append(itemCol, mapCol)
    mapsview.appendChild(grid)

    const accs = results.map(r => r.acc).concat(mapResults.map(r => r.acc))
    const totalAcc = accs.reduce((sum, a) => sum + a, 0) / accs.length

    const totalCard = document.createElement('div')
    totalCard.className = 'avgcard totalcard'
    const totalSmall = makeLabel('infotext', 'total accuracy')
    totalSmall.style.fontSize = '12px'
    totalSmall.style.color = 'rgba(255, 255, 255, 0.575)'
    const totalBig = makeLabel('multtext', formatAcc(totalAcc))
    totalCard.append(totalSmall, totalBig)
    mapsview.appendChild(totalCard)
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
    if (maps.length) startMaps()
    else showFinal()
}

archivebtn.innerHTML = ARCHIVE_SVG
archivebtn.addEventListener('click', () => togglePopover(archivebtn, buildArchive, 320))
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
    if (input.style.display !== 'none') input.focus()
})
async function runfirst() {
    try {
        const data = await getDailyData()
        items = data.items
        maps = data.maps
        setProgress()
        const dayNumber = Object.keys(dayInfo).sort().indexOf(DATE) + 1
        startnum.textContent = dayNumber > 0 ? `No. ${dayNumber}` : ''
        if (!items.length) {
            texts.textContent = "error"
            return
        }

        play.addEventListener('click', submitGuess)
        input.addEventListener('keydown', e => {
            if (e.key === 'Enter') submitGuess()
        })
        continuebtn.addEventListener('click', next)
        mapsbtn.addEventListener('click', startMaps)

        loadProgress()
        results = results.slice(0, items.length)
        mapResults = mapResults.slice(0, maps.length)
        results.forEach((r, i) => { if (items[i]) r.row = items[i] })
        mapResults.forEach((r, i) => { if (maps[i]) r.row = maps[i] })
        index = results.length
        const finished = results.length >= items.length && mapResults.length >= maps.length
        if (finished) startbtn.textContent = 'VIEW RESULTS'
        else if (results.length || mapResults.length) startbtn.textContent = 'CONTINUE'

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