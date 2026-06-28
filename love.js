// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: red; icon-glyph: magic;
// ╔══════════════════════════════════════════╗
// ║         💌 LONG DISTANCE WIDGET          ║
// ╚══════════════════════════════════════════╝
//
// HOW TO USE:
//  → Tap the widget → choose "draw" or "message"
//  → Draw: opens a canvas, draw something, hit Send
//  → Message: type a message, hit send
//  → The other person's widget refreshes and shows it

// ═══════════════════ CONFIG ═══════════════════

const CONFIG = {
  binId:       "6a410a68f5f4af5e293cdbcd",
  apiKey:      "$2a$10$DesOaVfwpWUBX/JNV5EdV.7mahsCIfy0RJQPw4Pzcu4wKZQFMb/da",

  myRole:      "them",              // "you" on your phone, "them" on theirs
  herLabel:    "his time",
  herTimezone: "Asia/Riyadh",
  myName:      "Mia",
  theirName:   "Omar",
}

// ══════════════════════════════════════════════

const BIN_URL  = `https://api.jsonbin.io/v3/b/${CONFIG.binId}`
const HEADERS  = { "X-Access-Key": CONFIG.apiKey, "Content-Type": "application/json" }
const theirRole = CONFIG.myRole === "you" ? "them" : "you"

// ── IN-APP: show choice menu ───────────────────
if (config.runsInApp) {
  let current = await fetchData()

  let pick = new Alert()
  pick.title = "what do you want to send? 💕"
  pick.addAction("✏️  draw")
  pick.addAction("💌  message")
  pick.addCancelAction("cancel")
  let choice = await pick.presentAlert()

  if (choice === 0) {
    // ── DRAW ──────────────────────────────────
    await openDrawingBoard(current)

  } else if (choice === 1) {
    // ── MESSAGE ───────────────────────────────
    let alert = new Alert()
    alert.title = "💌 send a message"
    let existingMsg = (typeof current[CONFIG.myRole] === "string")
      ? current[CONFIG.myRole] : ""
    alert.addTextField("your message...", existingMsg)
    alert.addAction("send 💕")
    alert.addCancelAction("cancel")
    let resp = await alert.presentAlert()
    if (resp === 0) {
      let msg = alert.textFieldValue(0).trim()
      if (msg.length > 0) {
        current[CONFIG.myRole] = msg
        await saveData(current)
        let ok = new Alert()
        ok.title = "sent 💕"
        ok.message = `"${msg}"`
        ok.addAction("ok")
        await ok.presentAlert()
      }
    }
  }
  return
}

// ── WIDGET ─────────────────────────────────────
let data = await fetchData()
let widget = buildWidget(data)
Script.setWidget(widget)
Script.complete()

// ══════════════════ DRAW BOARD ═════════════════

async function openDrawingBoard(current) {
  const html = `<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
<style>
  * { margin:0; padding:0; box-sizing:border-box; -webkit-tap-highlight-color:transparent; }
  body {
    background: #1a0812;
    font-family: -apple-system, sans-serif;
    height: 100dvh;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    user-select: none;
  }

  /* ── toolbar ── */
  #toolbar {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 14px;
    background: #2a0e20;
    border-bottom: 1px solid #ffffff15;
    flex-shrink: 0;
    overflow-x: auto;
    scrollbar-width: none;
  }
  #toolbar::-webkit-scrollbar { display: none; }

  .tool-group {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
  }
  .divider {
    width: 1px;
    height: 28px;
    background: #ffffff20;
    flex-shrink: 0;
  }

  /* color swatches */
  .swatch {
    width: 26px;
    height: 26px;
    border-radius: 50%;
    border: 2px solid transparent;
    cursor: pointer;
    flex-shrink: 0;
    transition: transform 0.1s;
  }
  .swatch.active { border-color: #fff; transform: scale(1.2); }

  /* size buttons */
  .size-btn {
    background: #ffffff15;
    border: none;
    border-radius: 8px;
    color: #fff;
    font-size: 11px;
    padding: 5px 9px;
    cursor: pointer;
    flex-shrink: 0;
  }
  .size-btn.active { background: #e87898; }

  /* icon buttons */
  .icon-btn {
    background: #ffffff15;
    border: none;
    border-radius: 8px;
    color: #fff;
    font-size: 17px;
    width: 34px;
    height: 34px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    flex-shrink: 0;
  }
  .icon-btn:active { background: #ffffff30; }
  .icon-btn:disabled { opacity: 0.3; }
  .icon-btn.eraser-active { background: #a06080; }

  /* ── canvas area ── */
  #canvas-wrap {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 10px;
    overflow: hidden;
  }
  canvas {
    border-radius: 16px;
    touch-action: none;
    cursor: crosshair;
    background: transparent;
    /* checkerboard to show transparency */
    background-image:
      linear-gradient(45deg, #2a1020 25%, transparent 25%),
      linear-gradient(-45deg, #2a1020 25%, transparent 25%),
      linear-gradient(45deg, transparent 75%, #2a1020 75%),
      linear-gradient(-45deg, transparent 75%, #2a1020 75%);
    background-size: 16px 16px;
    background-position: 0 0, 0 8px, 8px -8px, -8px 0px;
    box-shadow: 0 0 0 1px #ffffff15;
  }

  /* ── bottom bar ── */
  #bottom {
    display: flex;
    gap: 10px;
    padding: 10px 14px;
    background: #2a0e20;
    border-top: 1px solid #ffffff15;
    flex-shrink: 0;
  }
  #clear-btn {
    flex: 1;
    background: #ffffff15;
    border: none;
    border-radius: 12px;
    color: #fff;
    font-size: 15px;
    padding: 12px;
    cursor: pointer;
  }
  #send-btn {
    flex: 2;
    background: linear-gradient(135deg, #e87898, #c44878);
    border: none;
    border-radius: 12px;
    color: #fff;
    font-size: 15px;
    font-weight: 600;
    padding: 12px;
    cursor: pointer;
  }
  #send-btn:disabled { opacity: 0.5; }

  #status {
    text-align: center;
    color: #f9a8c9;
    font-size: 12px;
    padding: 4px 0 6px;
    flex-shrink: 0;
  }
</style>
</head>
<body>

<div id="toolbar">
  <!-- Colors -->
  <div class="tool-group" id="swatches">
    <div class="swatch active" style="background:#ffffff" data-color="#ffffff"></div>
    <div class="swatch" style="background:#f9a8c9" data-color="#f9a8c9"></div>
    <div class="swatch" style="background:#ff6b9d" data-color="#ff6b9d"></div>
    <div class="swatch" style="background:#ff4444" data-color="#ff4444"></div>
    <div class="swatch" style="background:#ffb347" data-color="#ffb347"></div>
    <div class="swatch" style="background:#ffe066" data-color="#ffe066"></div>
    <div class="swatch" style="background:#a8f9c9" data-color="#a8f9c9"></div>
    <div class="swatch" style="background:#66ccff" data-color="#66ccff"></div>
    <div class="swatch" style="background:#cc88ff" data-color="#cc88ff"></div>
    <div class="swatch" style="background:#222222" data-color="#222222"></div>
  </div>

  <div class="divider"></div>

  <!-- Sizes -->
  <div class="tool-group">
    <button class="size-btn active" data-size="3">S</button>
    <button class="size-btn" data-size="7">M</button>
    <button class="size-btn" data-size="14">L</button>
    <button class="size-btn" data-size="24">XL</button>
  </div>

  <div class="divider"></div>

  <!-- Tools -->
  <div class="tool-group">
    <button class="icon-btn" id="eraser-btn" title="Eraser">◻️</button>
    <button class="icon-btn" id="undo-btn" title="Undo" disabled>↩️</button>
    <button class="icon-btn" id="redo-btn" title="Redo" disabled>↪️</button>
  </div>
</div>

<div id="canvas-wrap">
  <canvas id="c"></canvas>
</div>

<div id="status"></div>

<div id="bottom">
  <button id="clear-btn">🗑 clear</button>
  <button id="send-btn">send 💕</button>
</div>

<script>
const canvas  = document.getElementById('c')
const ctx     = canvas.getContext('2d')
const wrap    = document.getElementById('canvas-wrap')
const status  = document.getElementById('status')
const sendBtn = document.getElementById('send-btn')
const eraserBtn = document.getElementById('eraser-btn')

// ── sizing ──────────────────────────────────
function resize() {
  const pw = wrap.clientWidth  - 20
  const ph = wrap.clientHeight - 20
  // maintain 2.4:1 ratio (wide widget shape)
  let w = pw, h = Math.round(pw / 2.4)
  if (h > ph) { h = ph; w = Math.round(ph * 2.4) }
  if (canvas.width === w && canvas.height === h) return
  // preserve drawing
  const tmp = new OffscreenCanvas(canvas.width, canvas.height)
  tmp.getContext('2d').drawImage(canvas, 0, 0)
  canvas.width  = w
  canvas.height = h
  ctx.drawImage(tmp, 0, 0, w, h)
}
resize()
new ResizeObserver(resize).observe(wrap)

// ── state ────────────────────────────────────
let color   = '#ffffff'
let size    = 3
let erasing = false
let drawing = false
let last    = null
let history = []   // array of ImageData snapshots
let future  = []   // redo stack

function snapshot() {
  history.push(ctx.getImageData(0, 0, canvas.width, canvas.height))
  future = []
  updateHistoryBtns()
}
function updateHistoryBtns() {
  document.getElementById('undo-btn').disabled = history.length === 0
  document.getElementById('redo-btn').disabled = future.length  === 0
}

// ── color swatches ───────────────────────────
document.getElementById('swatches').addEventListener('click', e => {
  const s = e.target.closest('.swatch')
  if (!s) return
  document.querySelectorAll('.swatch').forEach(x => x.classList.remove('active'))
  s.classList.add('active')
  color = s.dataset.color
  erasing = false
  eraserBtn.classList.remove('eraser-active')
})

// ── size buttons ─────────────────────────────
document.querySelectorAll('.size-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'))
    btn.classList.add('active')
    size = parseInt(btn.dataset.size)
  })
})

// ── eraser ───────────────────────────────────
eraserBtn.addEventListener('click', () => {
  erasing = !erasing
  eraserBtn.classList.toggle('eraser-active', erasing)
})

// ── undo / redo ──────────────────────────────
document.getElementById('undo-btn').addEventListener('click', () => {
  if (!history.length) return
  future.push(ctx.getImageData(0, 0, canvas.width, canvas.height))
  ctx.putImageData(history.pop(), 0, 0)
  updateHistoryBtns()
})
document.getElementById('redo-btn').addEventListener('click', () => {
  if (!future.length) return
  history.push(ctx.getImageData(0, 0, canvas.width, canvas.height))
  ctx.putImageData(future.pop(), 0, 0)
  updateHistoryBtns()
})

// ── clear ────────────────────────────────────
document.getElementById('clear-btn').addEventListener('click', () => {
  snapshot()
  ctx.clearRect(0, 0, canvas.width, canvas.height)
})

// ── drawing ──────────────────────────────────
function pt(e) {
  const r = canvas.getBoundingClientRect()
  const src = e.touches ? e.touches[0] : e
  return { x: src.clientX - r.left, y: src.clientY - r.top }
}

function startDraw(e) {
  e.preventDefault()
  snapshot()
  drawing = true
  last = pt(e)
  ctx.beginPath()
  ctx.arc(last.x, last.y, (erasing ? size * 2 : size) / 2, 0, Math.PI * 2)
  if (erasing) {
    ctx.globalCompositeOperation = 'destination-out'
    ctx.fillStyle = 'rgba(0,0,0,1)'
  } else {
    ctx.globalCompositeOperation = 'source-over'
    ctx.fillStyle = color
  }
  ctx.fill()
}

function moveDraw(e) {
  e.preventDefault()
  if (!drawing) return
  const p = pt(e)
  ctx.beginPath()
  ctx.moveTo(last.x, last.y)
  ctx.lineTo(p.x, p.y)
  ctx.lineWidth   = erasing ? size * 2 : size
  ctx.lineCap     = 'round'
  ctx.lineJoin    = 'round'
  if (erasing) {
    ctx.globalCompositeOperation = 'destination-out'
    ctx.strokeStyle = 'rgba(0,0,0,1)'
  } else {
    ctx.globalCompositeOperation = 'source-over'
    ctx.strokeStyle = color
  }
  ctx.stroke()
  last = p
}

function endDraw(e) {
  e.preventDefault()
  drawing = false
  ctx.globalCompositeOperation = 'source-over'
}

canvas.addEventListener('mousedown',  startDraw, { passive: false })
canvas.addEventListener('mousemove',  moveDraw,  { passive: false })
canvas.addEventListener('mouseup',    endDraw,   { passive: false })
canvas.addEventListener('mouseleave', endDraw,   { passive: false })
canvas.addEventListener('touchstart', startDraw, { passive: false })
canvas.addEventListener('touchmove',  moveDraw,  { passive: false })
canvas.addEventListener('touchend',   endDraw,   { passive: false })

// ── send ─────────────────────────────────────
sendBtn.addEventListener('click', () => {
  sendBtn.disabled = true
  status.textContent = 'sending…'
  // Store result where Scriptable can poll for it
  window._result = canvas.toDataURL('image/png')
})
</script>
</body>
</html>`

  let wv = new WebView()
  await wv.loadHTML(html)

  // Present the WebView full screen (non-blocking)
  wv.present(true)

  // Poll every 500ms for window._result to be set by the Send button
  let result = null
  while (!result) {
    await new Promise(r => Timer.schedule(500, false, r))
    try {
      let val = await wv.evaluateJavaScript("window._result || ''")
      if (typeof val === "string" && val.startsWith("data:image/png")) {
        result = val
      }
    } catch(e) {
      // WebView dismissed — user cancelled
      break
    }
  }

  if (result) {
    current[CONFIG.myRole] = result
    await saveData(current)
    let ok = new Alert()
    ok.title = "drawing sent 💕"
    ok.addAction("ok")
    await ok.presentAlert()
  }
}

// ══════════════════ API ════════════════════════

async function fetchData() {
  try {
    let req = new Request(BIN_URL + "/latest")
    req.headers = { "X-Access-Key": CONFIG.apiKey }
    let json = await req.loadJSON()
    return json.record || { you: "hey 💕", them: "hey 💕" }
  } catch(e) {
    return { you: "tap to connect 💕", them: "tap to connect 💕" }
  }
}

async function saveData(data) {
  let req = new Request(BIN_URL)
  req.method = "PUT"
  req.headers = HEADERS
  req.body = JSON.stringify(data)
  await req.loadJSON()
}

// ══════════════════ WIDGET ═════════════════════

function getTheirTime() {
  return new Date().toLocaleTimeString("en-US", {
    timeZone: CONFIG.herTimezone,
    hour: "numeric", minute: "2-digit", hour12: true
  })
}

function buildWidget(data) {
  const W = 676, H = 282
  let ctx = new DrawContext()
  ctx.size = new Size(W, H)
  ctx.opaque = true
  ctx.respectScreenScale = false
  ctx.setFillColor(new Color("#1a0812"))
  ctx.fillRect(new Rect(0, 0, W, H))
  drawAllFlowers(ctx, W, H)
  let bgImage = ctx.getImage()

  let w = new ListWidget()
  w.backgroundImage = bgImage
  w.setPadding(10, 12, 8, 12)
  w.spacing = 0

  let myVal    = data[CONFIG.myRole] || "..."
  let theirVal = data[theirRole]     || "..."
  let isTheirDraw = typeof theirVal === "string" && theirVal.startsWith("data:image")
  let isMyDraw    = typeof myVal    === "string" && myVal.startsWith("data:image")

  // ── Top row: name left, time centered, spacer right ──
  let topRow = w.addStack()
  topRow.layoutHorizontally()
  topRow.centerAlignContent()

  let nameTxt = topRow.addText(CONFIG.theirName)
  nameTxt.font = Font.semiboldSystemFont(12)
  nameTxt.textColor = new Color("#f9a8c9")

  topRow.addSpacer()

  let timeTxt = topRow.addText(`🌸  ${CONFIG.herLabel}  ${getTheirTime()}`)
  timeTxt.font = Font.mediumSystemFont(11)
  timeTxt.textColor = new Color("#ffd6e8cc")

  topRow.addSpacer()

  // invisible spacer text to mirror name width and keep time truly centered
  let ghost = topRow.addText(CONFIG.theirName)
  ghost.font = Font.semiboldSystemFont(12)
  ghost.textColor = new Color("#00000000")

  w.addSpacer(6)

  // ── Main content bubble ──────────────────────
  let bubble = w.addStack()
  bubble.layoutVertically()
  bubble.setPadding(10, 14, 10, 14)
  bubble.cornerRadius = 18
  bubble.backgroundColor = new Color("#ffffff18")

  if (isTheirDraw) {
    try {
      let b64  = theirVal.replace("data:image/png;base64,", "")
      let img  = Image.fromData(Data.fromBase64String(b64))
      let imgW = bubble.addImage(img)
      imgW.centerAlignImage()
      imgW.applyFittingContentMode()
    } catch(e) {
      let fb = bubble.addText("🖼 drawing")
      fb.font = Font.systemFont(22)
      fb.textColor = Color.white()
      fb.centerAlignText()
    }
  } else {
    bubble.addSpacer()
    let inner = bubble.addStack()
    inner.layoutHorizontally()
    inner.addSpacer()
    let msgTxt = inner.addText(theirVal)
    msgTxt.font = Font.systemFont(26)
    msgTxt.textColor = Color.white()
    msgTxt.minimumScaleFactor = 0.4
    msgTxt.lineLimit = 3
    msgTxt.centerAlignText()
    inner.addSpacer()
    bubble.addSpacer()
  }

  w.addSpacer()

  // ── Bottom: "you sent" reminder ──────────────
  let myRow = w.addStack()
  myRow.layoutHorizontally()
  myRow.centerAlignContent()

  let myLabel = myRow.addText("you:  ")
  myLabel.font = Font.systemFont(10)
  myLabel.textColor = new Color("#ffffff40")

  if (isMyDraw) {
    let p = myRow.addText("🖼 a drawing")
    p.font = Font.italicSystemFont(10)
    p.textColor = new Color("#ffffff60")
  } else {
    let p = myRow.addText(myVal)
    p.font = Font.italicSystemFont(10)
    p.textColor = new Color("#ffffff60")
    p.lineLimit = 1
    p.minimumScaleFactor = 0.8
  }

  myRow.addSpacer()

  let hint = myRow.addText("tap ✏️")
  hint.font = Font.systemFont(9)
  hint.textColor = new Color("#ffffff25")

  return w
}

// ══════════════════ FLORAL BG ══════════════════

function drawAllFlowers(ctx, W, H) {
  const flowers = [
    [30,18,18,1.0],[90,12,12,0.6],[155,20,15,0.8],[220,10,10,0.5],[285,18,16,0.9],
    [345,8,11,0.6],[405,16,14,0.8],[465,10,10,0.5],[525,19,16,0.9],[590,11,12,0.6],
    [640,18,14,0.8],[676,14,10,0.5],[15,55,13,0.5],[70,48,16,0.7],[130,52,11,0.4],
    [190,45,14,0.6],[255,55,12,0.5],[315,42,17,0.8],[375,50,10,0.4],[435,58,14,0.6],
    [495,44,16,0.7],[555,52,11,0.4],[610,46,14,0.6],[660,55,12,0.5],[10,100,11,0.3],
    [55,95,14,0.5],[110,105,10,0.3],[175,98,16,0.6],[240,108,12,0.4],[300,95,14,0.5],
    [360,102,10,0.3],[420,95,15,0.5],[480,105,11,0.3],[540,98,14,0.5],[600,108,12,0.4],
    [655,100,10,0.3],[20,155,14,0.5],[75,148,10,0.4],[135,160,16,0.7],[200,150,12,0.5],
    [260,158,11,0.4],[325,145,15,0.6],[385,155,10,0.3],[445,148,14,0.5],[505,158,12,0.4],
    [565,148,15,0.6],[620,158,11,0.4],[666,150,13,0.5],[25,210,16,0.8],[80,218,11,0.5],
    [145,208,14,0.7],[210,216,10,0.4],[270,210,15,0.8],[335,218,12,0.5],[395,208,10,0.4],
    [455,215,16,0.7],[515,208,12,0.5],[575,216,14,0.7],[630,208,11,0.5],[672,215,13,0.6],
    [40,258,12,0.6],[100,265,16,0.9],[165,258,11,0.5],[230,264,14,0.8],[295,256,10,0.5],
    [355,264,15,0.8],[415,256,10,0.4],[475,263,14,0.7],[535,256,12,0.6],[595,264,16,0.9],
    [648,256,11,0.5],[5,5,10,0.8],[658,5,10,0.8],[5,270,10,0.8],[660,270,10,0.8],
  ]
  for (let [x,y,r,a] of flowers) drawFlower(ctx,x,y,r,a)

  const dots = [
    [60,35],[120,30],[180,38],[245,28],[305,35],[370,28],[430,36],[490,30],[550,36],[615,30],
    [45,130],[115,125],[185,132],[250,125],[320,130],[390,125],[455,132],[520,125],[585,130],[645,125],
    [30,185],[95,182],[160,188],[225,182],[290,187],[355,182],[420,188],[485,182],[550,187],[615,182],
  ]
  for (let [x,y] of dots) {
    ctx.setFillColor(new Color("#f9a8c90a"))
    ctx.fillEllipse(new Rect(x-2.5,y-2.5,5,5))
  }
}

function drawFlower(ctx, cx, cy, r, a) {
  for (let i = 0; i < 5; i++) {
    let angle = (i/5)*Math.PI*2 - Math.PI/2
    let px = cx + Math.cos(angle)*r*0.6
    let py = cy + Math.sin(angle)*r*0.6
    let pr = r*0.5
    ctx.setFillColor(new Color("#e87898", Math.min(1, 0.07*a)))
    ctx.fillEllipse(new Rect(px-pr*1.2, py-pr*1.2, pr*2.4, pr*2.4))
    ctx.setFillColor(new Color("#e87898", Math.min(1, 0.12*a)))
    ctx.fillEllipse(new Rect(px-pr, py-pr, pr*2, pr*2))
  }
  let la = Math.PI/4
  for (let s of [-1,1]) {
    let lx = cx + Math.cos(la*s)*r*1.1
    let ly = cy + Math.sin(la*s)*r*1.1
    ctx.setFillColor(new Color("#a06080", Math.min(1, 0.08*a)))
    ctx.fillEllipse(new Rect(lx-r*0.35, ly-r*0.2, r*0.7, r*0.4))
  }
  ctx.setFillColor(new Color("#ffd6e8", Math.min(1, 0.22*a)))
  ctx.fillEllipse(new Rect(cx-r*0.22, cy-r*0.22, r*0.44, r*0.44))
}
