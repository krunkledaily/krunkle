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
const judgetext = document.querySelector('#judgetext')
const continuebtn = document.querySelector('#continue')
const archivebtn = document.querySelector('#archivebtn')
const startbtn = document.querySelector('#startbtn')
const startnum = document.querySelector('#startnum')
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

const SHEET_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQTfM-GqRPwQqhlc9bhvLeVUUdnh64hs8Hlmvbi29-Ccdjb7LiI5vNVKrCWVkCgZtGpNHQid1l6_AAt/pub?gid=0&single=true&output=csv'
const STATS_URL = 'https://script.google.com/macros/s/AKfycbzKPrpYh6-rLzB0pFFmoU68GizY3mFjTNJ3xe_AjsjZ1O7LnYlan7ODtz8oKuw9rpGW/exec'
const ITEMS_PER_DAY = 3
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
    popover.classList.remove('open')
    clearTimeout(closeTimer)
    if (instant === true) popover.hidden = true
    else closeTimer = setTimeout(() => { popover.hidden = true }, 160)
}

function togglePopover(btn, width) {
    if (openPopover && openPopover.btn === btn) {
        closePopover()
        return
    }
    closePopover(true)
    clearTimeout(closeTimer)
    buildArchive()
    popcatcher.hidden = false
    popover.hidden = false

    const vw = document.documentElement.clientWidth
    const vh = window.innerHeight
    const r = btn.getBoundingClientRect()
    const w = Math.min(width, vw - 16)
    popover.style.width = `${w}px`

    const top = Math.max(8, r.bottom + 8)
    popover.style.top = `${top}px`
    popover.style.maxHeight = `${vh - top - 8}px`
    popover.style.left = `${r.right + w <= vw - 8 ? r.right : Math.max(8, vw - 8 - w)}px`

    const onKey = e => {
        if (e.key === 'Escape') closePopover()
    }
    const onResize = () => closePopover(true)
    document.addEventListener('keydown', onKey)
    window.addEventListener('resize', onResize)
    openPopover = { btn, onKey, onResize }

    popover.scrollTop = popover.scrollHeight
    requestAnimationFrame(() => requestAnimationFrame(() => popover.classList.add('open')))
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
    continuebtn.textContent = index < items.length - 1 || maps.length ? 'CONTINUE' : 'SEE RESULTS'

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
    if (!maps.length) return
    mainbox.classList.add('wide')

    midrow.hidden = true
    topfinal.hidden = true
    aftercard.hidden = true
    input.hidden = true
    play.hidden = true

    mapIndex = mapResults.length
    mapsview.hidden = false

    if (mapIndex >= maps.length) showCombinedFinal()
    else showMapRound()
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
        if (s.round !== mapIndex || !stats || !stats.points || !stats.points.length) return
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
        showCombinedFinal()
    }
}

function showCombinedFinal() {
    mainbox.classList.add('wide', 'final')
    refitMaps = null
    prompt.textContent = 'Final results'
    setProgress('')

    mapcard.hidden = true
    combined.hidden = false
    totalcard.hidden = false
    fillRows(finalItems, results, fillItemRow)
    fillRows(finalMaps, mapResults, fillMapRow)

    const accs = results.map(r => r.acc).concat(mapResults.map(r => r.acc))
    totalacc.textContent = formatAcc(accs.reduce((sum, a) => sum + a, 0) / accs.length)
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
archivebtn.addEventListener('click', () => togglePopover(archivebtn, 320))
popcatcher.addEventListener('click', () => closePopover())
document.querySelector('.popicon').addEventListener('click', () => closePopover())
lightbox.addEventListener('click', () => { if (closeLight) closeLight() })
minimap.addEventListener('click', placeGuess)
mapSubmit.addEventListener('click', submitMapGuess)
mapNext.addEventListener('click', nextMapRound)
locZoom.addEventListener('click', () => expandImage(locimg))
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