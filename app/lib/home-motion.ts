// Port of the NexAgent clone interaction layer. Capture-only freeze hooks are omitted.
// @ts-nocheck
export function startHomeMotion(): () => void {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const measuring = false;
  const stops: Array<() => void> = [];
  let frozen = false;

  try { initHighlight(); } catch (e) { console.error("home-motion highlight", e); }
  try { initScroll(); } catch (e) { console.error("home-motion scroll", e); }
  try { initHeroCanvas(); } catch (e) { console.error("home-motion hero-canvas", e); }
  try { initFooterCanvas(); } catch (e) { console.error("home-motion footer-canvas", e); }
  try { initTypewriters(); } catch (e) { console.error("home-motion typewriter", e); }
  try { initProcess(); } catch (e) { console.error("home-motion process", e); }
  try { initReveal(); } catch (e) { console.error("home-motion reveal", e); }
  try { initRolling(); } catch (e) { console.error("home-motion rolling", e); }
  try { initBilling(); } catch (e) { console.error("home-motion billing", e); }
  try { initForms(); } catch (e) { console.error("home-motion forms", e); }

  return function stopHomeMotion() {
    frozen = true;
    for (const stop of stops) {
      try { stop(); } catch (e) { /* one cleanup must not block the rest */ }
    }
  };

  function initHighlight() {
    const title = document.getElementById("hero-title");
    if (!title) return;
    const words = [...title.querySelectorAll(":scope > span.inline-block")];
    const box = title.querySelector(":scope > span.pointer-events-none");
    const label = box && box.querySelector("span.font-mono");
    if (words.length < 4 || !box || !label) return;

    // Cycle from the page bundle: word 0, then 2, then 3. Geometry is the
    // word box inset by the component (x-6, y-2, w+12, h+2).
    const cycle = [
      { word: 0, label: "Agent / scout" },
      { word: 2, label: "Task / executor" },
      { word: 3, label: "Agent / orchestrator" },
    ];
    let step = 0;
    let timer = 0;

    function place(index, animate) {
      const spec = cycle[index];
      const word = words[spec.word];
      if (!word) return;
      box.style.transition = animate ? "" : "none";
      box.style.transform = "translate3d(" + (word.offsetLeft - 6) + "px, " + (word.offsetTop - 2) + "px, 0px)";
      box.style.width = (word.offsetWidth + 12) + "px";
      box.style.height = (word.offsetHeight + 2) + "px";
      box.style.opacity = "1";
      label.textContent = spec.label;
    }

    // live.json caught the box mid-transition: style/text already read
    // "Agent / scout", while the frozen transition was still on the previous
    // word ("themselves.") — translate3d(295px, 73px) 352×85.
    function pin() {
      if (timer) { clearInterval(timer); timer = 0; }
      for (const anim of box.getAnimations()) anim.cancel();
      box.style.transition = "none";
      box.style.transform = "translate3d(295px, 73px, 0px)";
      box.style.width = "352px";
      box.style.height = "85px";
      box.style.opacity = "1";
      label.textContent = "Agent / scout";
    }
    stops.push(pin);

    function align(animate) {
      place(step, animate);
    }
    const ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    ready.then(function () {
      if (frozen) return;
      window.requestAnimationFrame(function () { align(false); });
    });
    function onResize() { align(false); }
    window.addEventListener("resize", onResize);
    stops.push(function () { window.removeEventListener("resize", onResize); });
    if (reduced || measuring) return;
    timer = window.setInterval(function () {
      if (frozen) return;
      step = (step + 1) % cycle.length;
      place(step, true);
    }, 1500);
  }

  function initScroll() {
    const hero = document.getElementById("hero");
    const layer = hero && hero.querySelector(":scope > div.pointer-events-none > div.will-change-transform");
    const mission = document.querySelector("#mission h2");
    const words = mission ? [...mission.querySelectorAll("span.inline-block")] : [];
    const chips = mission ? [...mission.querySelectorAll("span.inline-flex")].filter(function (el) {
      return el.style.getPropertyValue("--reveal") !== "" || (el.getAttribute("style") || "").indexOf("--reveal") !== -1;
    }) : [];
    // Chip `at` shares the next word's index and does not increment it (bundle total = 27).
    const chipAt = [6, 15, 23, 25];
    const chipState = chips.map(function (el, i) {
      const inner = el.firstElementChild;
      const rest = inner ? inner.style.transform : "";
      const match = /rotate\((-?[\d.]+)deg\)/.exec(rest);
      return { el: el, inner: inner, at: chipAt[i], rest: rest, rotate: match ? parseFloat(match[1]) : 0 };
    });
    const total = 27;
    if (words.length !== total || chipState.length !== chipAt.length) return;

    if (reduced) {
      for (const word of words) word.style.opacity = "1";
      for (const chip of chipState) {
        chip.el.style.setProperty("--reveal", "1");
        chip.el.style.opacity = "1";
        if (chip.inner) chip.inner.style.transform = "scale(1) rotate(" + chip.rotate + "deg)";
      }
      return;
    }

    function progress(el, startAt, endAt) {
      const rect = el.getBoundingClientRect();
      const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
      const vh = window.innerHeight || document.documentElement.clientHeight || 1;
      const top = rect.top + scrollY;
      const height = rect.height;
      const edge = function (name, ratio) {
        if (name === "end") return top + height;
        if (name === "center") return top + height * 0.5;
        return top;
      };
      const p0 = edge(startAt[0]) - startAt[1] * vh;
      const p1 = edge(endAt[0]) - endAt[1] * vh;
      if (p1 === p0) return 0;
      const p = (scrollY - p0) / (p1 - p0);
      return p < 0 ? 0 : p > 1 ? 1 : p;
    }

    function unit(p, a, b) {
      if (p <= a) return 0;
      if (p >= b) return 1;
      return (p - a) / (b - a);
    }

    function restHero() {
      if (!layer) return;
      layer.style.opacity = "1";
      layer.style.transform = "none";
    }

    function restMission() {
      for (const word of words) word.style.opacity = "0.15";
      for (const chip of chipState) {
        chip.el.style.setProperty("--reveal", "0");
        chip.el.style.opacity = "0";
        if (chip.inner) chip.inner.style.transform = chip.rest;
      }
    }

    function apply() {
      const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
      if (scrollY < 1) {
        restHero();
        restMission();
        return;
      }

      if (hero && layer) {
        const p = progress(hero, ["start", 0], ["end", 0]);
        if (p <= 0) restHero();
        else {
          layer.style.transform = "translateY(" + (-22 * p) + "%)";
          layer.style.opacity = String(p >= 0.75 ? 0 : 1 - p / 0.75);
        }
      }

      if (mission) {
        const p = progress(mission, ["start", 0.85], ["end", 0.45]);
        if (p <= 0) {
          restMission();
        } else {
          words.forEach(function (word, i) {
            const t = unit(p, i / total, (i + 1) / total);
            word.style.opacity = String(0.15 + 0.85 * t);
          });
          for (const chip of chipState) {
            const at = chip.at / total;
            const t = unit(p, at - 0.035, at + 0.03);
            chip.el.style.setProperty("--reveal", String(t));
            chip.el.style.opacity = String(t);
            if (chip.inner) chip.inner.style.transform = "scale(" + (0.4 + 0.6 * t) + ") rotate(" + chip.rotate + "deg)";
          }
        }
      }
    }

    restHero();
    restMission();
    window.addEventListener("scroll", apply, { passive: true });
    stops.push(function () {
      window.removeEventListener("scroll", apply);
      restHero();
      restMission();
    });
  }

  function initHeroCanvas() {
    const canvas = document.querySelector("#hero canvas");
    const parent = canvas && canvas.parentElement;
    const ctx = canvas && canvas.getContext("2d");
    if (!canvas || !parent || !ctx) return;

    const keys = [
      { cx: 1.45, cy: 1.08, rx: 0.8, ry: 1, rot: -0.06, thick: 0.95, hot: -2.45, bright: 0.95 },
      { cx: 0.5, cy: 1.03, rx: 0.64, ry: 0.445, rot: 0, thick: 1.1, hot: -1.5708, bright: 1 },
      { cx: -0.48, cy: 1.06, rx: 0.86, ry: 1.02, rot: 0.07, thick: 1, hot: -0.62, bright: 0.95 },
      { cx: 0.76, cy: 1.06, rx: 0.4, ry: 0.44, rot: -0.12, thick: 0.75, hot: -1.9, bright: 0.88 },
    ];
    const fields = ["cx", "cy", "rx", "ry", "rot", "thick", "hot", "bright"];
    const rings = [
      { rgb: "8, 26, 74", width: 5.4, blur: 1.9, alpha: 1, focus: 0.12 },
      { rgb: "15, 42, 107", width: 3.6, blur: 1.3, alpha: 0.95, focus: 0.3 },
      { rgb: "42, 85, 214", width: 2, blur: 0.8, alpha: 0.92, focus: 0.55 },
      { rgb: "143, 176, 255", width: 0.85, blur: 0.45, alpha: 0.85, focus: 0.82 },
      { rgb: "227, 236, 255", width: 0.32, blur: 0.25, alpha: 0.92, focus: 1 },
    ];
    const stopsAt = Array.from({ length: 17 }, function (_, i) { return i / 16; });
    const canFilter = "filter" in ctx;
    const canConic = typeof ctx.createConicGradient === "function";

    function catmull(p0, p1, p2, p3, t) {
      const t2 = t * t;
      return 0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + t2 * t * (3 * p1 - p0 - 3 * p2 + p3));
    }

    function poseAt(e) {
      const n = keys.length;
      const s = ((e % 1) + 1) % 1 * n;
      const i = Math.floor(s);
      const t = s - i;
      const eased = t + (t * t * (3 - 2 * t) - t) * 0.55;
      const k0 = keys[(i - 1 + n) % n];
      const k1 = keys[i % n];
      const k2 = keys[(i + 1) % n];
      const k3 = keys[(i + 2) % n];
      const out = {};
      for (const field of fields) out[field] = catmull(k0[field], k1[field], k2[field], k3[field], eased);
      return out;
    }

    let width = 0;
    let height = 0;
    let span = 0;
    let period = 14000;

    function resize() {
      width = parent.clientWidth;
      height = parent.clientHeight;
      span = width < 768 ? Math.min(height, 2.3 * width) : height;
      period = width < 768 ? 20000 : 14000;
      canvas.width = Math.max(1, Math.round(1.2 * width * 0.28));
      canvas.height = Math.max(1, Math.round(1.2 * height * 0.28));
      if (!canFilter) canvas.style.filter = "blur(" + Math.round(0.03 * Math.hypot(width, span)) + "px)";
    }

    function paint(pose, phase, px, py) {
      const thick = 0.036 * Math.hypot(width, span) * 0.28 * pose.thick;
      const bright = pose.bright * (0.925 + 0.075 * Math.sin(phase * Math.PI * 4 + 0.6));
      const hot = pose.hot + 0.22 * Math.sin(phase * Math.PI * 6);
      const cx = (0.1 * width + pose.cx * width + px) * 0.28;
      const cy = (0.1 * height + pose.cy * span + py) * 0.28;
      const rx = Math.max(1, pose.rx * width * 0.28);
      const ry = Math.max(1, pose.ry * span * 0.28);
      const angle = Math.atan2(ry * Math.sin(hot), rx * Math.cos(hot));
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      ctx.filter = "none";
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.translate(cx, cy);
      ctx.rotate(pose.rot);
      for (const ring of rings) {
        if (canFilter) ctx.filter = "blur(" + (ring.blur * thick).toFixed(1) + "px)";
        if (canConic) {
          const gradient = ctx.createConicGradient(angle - Math.PI, 0, 0);
          for (const stop of stopsAt) {
            const s = 2 * Math.abs(stop - 0.5);
            const focus = (1 - ring.focus) * (1 - 0.4 * s) + ring.focus * Math.exp(-((s / 0.24) ** 2));
            gradient.addColorStop(stop, "rgba(" + ring.rgb + ", " + (ring.alpha * focus * bright).toFixed(3) + ")");
          }
          ctx.strokeStyle = gradient;
        } else {
          ctx.strokeStyle = "rgba(" + ring.rgb + ", " + (ring.alpha * bright * 0.6).toFixed(3) + ")";
        }
        ctx.lineWidth = ring.width * thick;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (canFilter) ctx.filter = "blur(" + thick.toFixed(1) + "px)";
      ctx.fillStyle = "rgba(0, 0, 0, 0.8)";
      ctx.beginPath();
      ctx.ellipse(0, 0, Math.max(1, rx - 1.5 * thick), Math.max(1, ry - 1.5 * thick), 0, 0, Math.PI * 2);
      ctx.fill();
      const hx = rx * Math.cos(hot);
      const hy = ry * Math.sin(hot);
      const hr = 4.2 * thick;
      const glow = ctx.createRadialGradient(hx, hy, 0, hx, hy, hr);
      glow.addColorStop(0, "rgba(227, 236, 255, " + (0.34 * bright).toFixed(3) + ")");
      glow.addColorStop(0.35, "rgba(143, 176, 255, " + (0.2 * bright).toFixed(3) + ")");
      glow.addColorStop(1, "rgba(42, 85, 214, 0)");
      ctx.filter = "none";
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = glow;
      ctx.fillRect(hx - hr, hy - hr, hr * 2, hr * 2);
    }

    resize();
    if (reduced) {
      paint(poseAt(0.25), 0.25, 0, 0);
      return;
    }

    let frame = 0;
    let last = 0;
    let elapsed = 0;
    let visible = true;
    let alive = true;
    let targetX = 0;
    let targetY = 0;
    let parallaxX = 0;
    let parallaxY = 0;

    function onPointer(event) {
      if (event.pointerType !== "mouse") return;
      targetX = (event.clientX / window.innerWidth - 0.5) * 52;
      targetY = (event.clientY / window.innerHeight - 0.5) * 40;
    }

    function loop(now) {
      if (!alive) return;
      frame = window.requestAnimationFrame(loop);
      const dt = last ? Math.min(now - last, 50) : 16;
      last = now;
      if (!visible || frozen) return;
      elapsed += dt;
      parallaxX += (targetX - parallaxX) * 0.04;
      parallaxY += (targetY - parallaxY) * 0.04;
      const phase = (elapsed / period) % 1;
      paint(poseAt(phase), phase, parallaxX, parallaxY);
    }

    const io = new IntersectionObserver(function (entries) {
      visible = entries[0] ? entries[0].isIntersecting : true;
    });
    io.observe(parent);
    const ro = new ResizeObserver(function () {
      resize();
      if (reduced) paint(poseAt(0.25), 0.25, 0, 0);
    });
    ro.observe(parent);
    window.addEventListener("pointermove", onPointer, { passive: true });
    frame = window.requestAnimationFrame(loop);
    stops.push(function () {
      alive = false;
      window.cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointer);
      io.disconnect();
      ro.disconnect();
    });
  }

  function initFooterCanvas() {
    const canvas = document.querySelector("footer canvas");
    const ctx = canvas && canvas.getContext("2d");
    if (!canvas || !ctx) return;
    canvas.width = 132;
    canvas.height = 54;
    const image = ctx.createImageData(132, 54);
    const perm = new Uint8Array(512);
    const grad = new Float32Array(256);
    let seed = 2207;
    const rnd = function () {
      seed = (16807 * seed) % 0x7fffffff;
      return (seed - 1) / 0x7ffffffe;
    };
    const table = Array.from({ length: 256 }, function (_, i) { return i; });
    for (let i = 255; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      const tmp = table[i];
      table[i] = table[j];
      table[j] = tmp;
    }
    for (let i = 0; i < 512; i++) perm[i] = table[i & 255];
    for (let i = 0; i < 256; i++) grad[i] = rnd();
    const fade = function (t) { return t * t * (3 - 2 * t); };
    const noise = function (x, y) {
      const xi = Math.floor(x);
      const yi = Math.floor(y);
      const sx = fade(x - xi);
      const sy = fade(y - yi);
      const x0 = xi & 255;
      const y0 = yi & 255;
      const a = grad[perm[x0 + perm[y0]]];
      const b = grad[perm[x0 + 1 + perm[y0]]];
      const c = grad[perm[x0 + perm[y0 + 1]]];
      const d = grad[perm[x0 + 1 + perm[y0 + 1]]];
      return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
    };
    const fbm = function (x, y, octaves) {
      let n = 0;
      let amp = 0.5;
      let freq = 1;
      for (let i = 0; i < octaves; i++) {
        n += noise(x * freq, y * freq) * amp;
        freq *= 2.03;
        amp *= 0.5;
      }
      return n;
    };
    let phase = 0;
    function paint() {
      const data = image.data;
      for (let y = 0; y < 54; y++) {
        const ny = y / 15;
        const shade = 0.45 + 0.55 * Math.sin(y / 54 * Math.PI);
        for (let x = 0; x < 132; x++) {
          const nx = x / 22;
          const n1 = fbm(nx + 0.16 * phase, ny - 0.05 * phase, 3);
          const ridge = Math.min(1, Math.max(0, (fbm(nx + 1.7 * n1 - 0.11 * phase, ny + 0.8 * n1 + 0.03 * phase, 4) - 0.36) / 0.42));
          const alpha = Math.pow(ridge, 1.7) * shade;
          const lit = Math.pow(ridge, 2.4);
          const i = (132 * y + x) * 4;
          data[i] = 12 + 58 * lit;
          data[i + 1] = 34 + 84 * lit;
          data[i + 2] = 96 + 150 * lit;
          data[i + 3] = 205 * alpha;
        }
      }
      ctx.putImageData(image, 0, 0);
    }
    paint();
    if (reduced) return;
    let frame = 0;
    let last = 0;
    let visible = false;
    let alive = true;
    const loop = function (now) {
      if (!alive) return;
      frame = window.requestAnimationFrame(loop);
      if (!visible || frozen || now - last < 42) return;
      last = now;
      phase += 0.014;
      paint();
    };
    const io = new IntersectionObserver(function (entries) {
      visible = entries[0] ? entries[0].isIntersecting : false;
    });
    io.observe(canvas);
    frame = window.requestAnimationFrame(loop);
    stops.push(function () {
      alive = false;
      window.cancelAnimationFrame(frame);
      io.disconnect();
    });
  }

  // Typewriters, the process stepper, and the Pages menu stay off during a
  // headless capture. The settle scroll would otherwise advance them before
  // the frozen measurement, and live.json still holds the captured frame.
  function initTypewriters() {
    if (measuring || reduced) return;
    const phrases = [
      "Describe your product or service.",
      "Summarize last week\u2019s support tickets.",
      "Find leads that match our ideal customer.",
      "Draft replies for every open request",
    ];
    const prompt = [...document.querySelectorAll("p")].find(function (el) {
      return (el.textContent || "").indexOf("Describe your pr") === 0;
    });
    if (prompt) {
      bindPhraseTypewriter(prompt, phrases, { typeSpeed: 55, deleteSpeed: 28, pause: 1700, startDelay: 700, rootMargin: "0px 0px -5% 0px" });
    }

    const quote = "\u201cEvery Friday, write the weekly ops report for leadership. Include ticket volume, response times, open escalations and wins of the week. Post it to #ops and file it in Notion.\u201d";
    const mark = "ticket volume, response times, open escalations and wins of the week.";
    const quoteP = [...document.querySelectorAll("p.min-h-\\[105px\\]")].find(function (el) {
      return (el.textContent || "").indexOf("\u201cEvery Frida") === 0;
    });
    if (quoteP) bindFridayQuote(quoteP, quote, mark);
  }

  function caretOf(p) {
    const caret = p.querySelector("span.animate-caret");
    if (!caret) return null;
    let text = caret.previousSibling;
    if (!text || text.nodeType !== 3) {
      text = document.createTextNode("");
      p.insertBefore(text, caret);
    }
    return { caret: caret, text: text };
  }

  function whenVisible(el, rootMargin, start) {
    if (typeof IntersectionObserver !== "function") { start(); return; }
    const io = new IntersectionObserver(function (entries) {
      if (entries.some(function (entry) { return entry.isIntersecting; })) {
        io.disconnect();
        start();
      }
    }, { rootMargin: rootMargin });
    io.observe(el);
    stops.push(function () { io.disconnect(); });
  }

  function bindPhraseTypewriter(p, phrases, opts) {
    const nodes = caretOf(p);
    if (!nodes) return;
    let phrase = 0;
    let count = nodes.text.data.length;
    let deleting = false;
    let timer = 0;
    if (phrases[0].indexOf(nodes.text.data) !== 0) count = 0;
    const continuing = count > 0;
    function tick() {
      if (frozen) return;
      const full = phrases[phrase];
      if (!deleting) {
        count += 1;
        nodes.text.data = full.slice(0, count);
        if (count >= full.length) {
          deleting = true;
          timer = window.setTimeout(tick, opts.pause);
          return;
        }
        timer = window.setTimeout(tick, opts.typeSpeed + 45 * Math.random());
        return;
      }
      count -= 1;
      nodes.text.data = full.slice(0, Math.max(0, count));
      if (count <= 0) {
        deleting = false;
        phrase = (phrase + 1) % phrases.length;
        timer = window.setTimeout(tick, 380);
        return;
      }
      timer = window.setTimeout(tick, opts.deleteSpeed);
    }
    whenVisible(p, opts.rootMargin, function () {
      timer = window.setTimeout(tick, continuing ? 40 : opts.startDelay);
    });
    stops.push(function () { window.clearTimeout(timer); });
  }

  function bindFridayQuote(p, quote, mark) {
    const nodes = caretOf(p);
    if (!nodes) return;
    const slot = p.nextElementSibling;
    const from = quote.indexOf(mark);
    const to = from + mark.length;
    let count = nodes.text.data.length;
    if (quote.indexOf(nodes.text.data) !== 0) count = 0;
    let done = false;
    let timer = 0;

    function render() {
      const shown = quote.slice(0, count);
      const before = shown.slice(0, from);
      const middle = count > from ? shown.slice(from, to) : "";
      const after = count > to ? shown.slice(to) : "";
      p.textContent = "";
      if (before) p.appendChild(document.createTextNode(before));
      if (middle) {
        const hi = document.createElement("span");
        hi.className = "rounded-[3px] transition-[background-color,color] duration-500 " + (done ? "bg-electric/35 text-ice" : "bg-transparent text-white/70");
        hi.textContent = middle;
        p.appendChild(hi);
      }
      if (after) p.appendChild(document.createTextNode(after));
      if (!done) p.appendChild(nodes.caret);
      if (slot) {
        slot.textContent = "";
        if (done) slot.appendChild(fridayChip());
      }
    }

    function tick() {
      if (frozen) return;
      if (!done) {
        if (count < quote.length) {
          count += 1;
          render();
          timer = window.setTimeout(tick, 24);
          return;
        }
        timer = window.setTimeout(function () {
          done = true;
          render();
          timer = window.setTimeout(tick, 4200);
        }, 450);
        return;
      }
      done = false;
      count = 0;
      render();
      timer = window.setTimeout(tick, 24);
    }

    whenVisible(p, "-10% 0px", function () {
      timer = window.setTimeout(tick, count > 0 ? 24 : 24);
    });
    stops.push(function () { window.clearTimeout(timer); });
  }

  function fridayChip() {
    const chip = document.createElement("span");
    chip.className = "absolute left-0 top-0 inline-flex items-center gap-2.5 rounded-full bg-ink px-3.5 py-1.5 text-[13px] leading-[1.4] text-white";
    const dot = document.createElement("span");
    dot.className = "size-2 rounded-full bg-electric animate-pulse-dot";
    chip.appendChild(dot);
    chip.appendChild(document.createTextNode("Add more details"));
    return chip;
  }

  function initProcess() {
    if (measuring) return;
    const section = document.getElementById("process");
    if (!section) return;
    const items = [...section.querySelectorAll("ol > li")];
    if (items.length !== 4) return;
    const counter = [...section.querySelectorAll("span")].find(function (el) {
      return [...el.childNodes].some(function (node) { return node.nodeType === 3 && node.data.indexOf("/ 04") !== -1; });
    });
    const counterNum = counter && counter.querySelector("span");
    const rule = section.querySelector("ol > span.bg-electric");
    const bars = [...section.querySelectorAll("div.flex.h-8 > span")];
    const clips = [...section.querySelectorAll("[style*='clip-path']")].slice(0, 4);
    const desktop = window.matchMedia("(min-width: 1024px)");

    function rawProgress() {
      const scrollable = section.offsetHeight - window.innerHeight;
      if (scrollable <= 0) return 0;
      return (-section.getBoundingClientRect().top) / scrollable;
    }

    function apply() {
      if (frozen) return;
      const raw = rawProgress();
      const eased = Math.min(1, Math.max(0, (raw - 0.05) / 0.86));
      const index = Math.min(items.length - 1, Math.floor(eased * items.length));
      items.forEach(function (li, i) {
        const on = i === index;
        li.classList.toggle("opacity-100", on);
        li.classList.toggle("opacity-35", !on);
        if (on) li.setAttribute("aria-current", "step");
        else li.removeAttribute("aria-current");
        const num = li.querySelector("h3 span");
        if (num) {
          num.classList.toggle("text-sky", on);
          num.classList.toggle("text-white/60", !on);
        }
        const panel = li.querySelector(":scope > div.grid");
        if (panel) {
          panel.classList.toggle("grid-rows-[1fr]", on);
          panel.classList.toggle("opacity-100", on);
          panel.classList.toggle("grid-rows-[0fr]", !on);
          panel.classList.toggle("opacity-0", !on);
        }
      });
      if (counterNum) counterNum.textContent = String(index + 1).padStart(2, "0");
      if (rule) {
        const height = desktop.matches ? eased * 100 : ((index + 1) / items.length) * 100;
        rule.style.height = height.toFixed(2) + "%";
      }
      const cursor = (desktop.matches ? eased : Math.min(1, Math.max(0, raw))) * Math.max(0, bars.length - 1);
      bars.forEach(function (bar, i) {
        const t = i - cursor;
        bar.style.height = (8 + 22 * Math.exp(-(t * t) / 18)).toFixed(1) + "px";
        bar.style.backgroundColor = i <= cursor + 2 ? "#2a55d6" : "rgba(255, 255, 255, 0.16)";
      });
      clips.forEach(function (el, i) {
        el.style.clipPath = i <= index ? "circle(150% at 0% 76%)" : "circle(0% at 0% 76%)";
      });
    }

    apply();
    window.addEventListener("scroll", apply, { passive: true });
    window.addEventListener("resize", apply);
    stops.push(function () {
      window.removeEventListener("scroll", apply);
      window.removeEventListener("resize", apply);
    });
  }



  function initReveal() {
    if (reduced || !("IntersectionObserver" in window)) return;
    var nodes = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
    var vh = window.innerHeight || 800;
    var pending = [];
    nodes.forEach(function (el, index) {
      var top = el.getBoundingClientRect().top;
      if (top > vh * 0.92) {
        el.classList.add("reveal-wait");
        el.style.transitionDelay = Math.min(index % 4, 3) * 80 + "ms";
        pending.push(el);
      }
    });
    if (!pending.length) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.01 });
    pending.forEach(function (el) { io.observe(el); });
    stops.push(function () { io.disconnect(); });
  }

  function initRolling() {
    var nodes = Array.prototype.slice.call(document.querySelectorAll(".tabular-nums span.will-change-transform"));
    if (!nodes.length) return;
    function finalTransform(el) {
      var digitEl = el.previousElementSibling;
      var digit = parseInt((digitEl && digitEl.textContent || "0").trim(), 10);
      if (!isFinite(digit)) digit = 0;
      return "translate3d(0px, calc(-" + ((10 + digit) * 1.2) + "em), 0px)";
    }
    if (reduced || !("IntersectionObserver" in window)) {
      nodes.forEach(function (el) { el.style.transform = finalTransform(el); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        io.unobserve(el);
        var parent = el.parentElement && el.parentElement.parentElement;
        var cols = parent ? Array.prototype.slice.call(parent.querySelectorAll(".will-change-transform")) : [el];
        var index = Math.max(0, cols.indexOf(el));
        var declared = (el.style.transition.match(/([\d.]+)s/) || [])[1];
        var seconds = declared ? declared + "s" : "1.6s";
        var stagger = seconds === "1.2s" ? 0.07 : 0.09;
        el.style.transition = "none";
        el.style.transform = "translate3d(0px, calc(0em), 0px)";
        window.requestAnimationFrame(function () {
          el.style.transition = "transform " + seconds + " cubic-bezier(0.22, 1, 0.36, 1)";
          el.style.transitionDelay = (index * stagger) + "s";
          el.style.transform = finalTransform(el);
        });
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    nodes.forEach(function (el) { io.observe(el); });
    stops.push(function () { io.disconnect(); });
  }

  function initBilling() {
    var button = document.querySelector('#pricing button[aria-label="Bill yearly"]');
    if (!button) return;
    var plans = [
      ["0", "0"],
      ["49", "39"],
      ["199", "159"],
      ["400", "320"],
    ];
    var yearly = false;

    function paint(block, value) {
      var sr = block.querySelector(":scope > .sr-only");
      if (sr) sr.textContent = "$" + value;
      var note = block.parentElement && block.parentElement.querySelector(":scope > .sr-only");
      if (note) note.textContent = yearly ? ", billed yearly" : ", billed monthly";
      var columns = block.querySelectorAll('[aria-hidden="true"] > span.relative');
      Array.prototype.forEach.call(columns, function (column, index) {
        var digit = value.charAt(index) || "0";
        var ghost = column.querySelector(".invisible");
        if (ghost) ghost.textContent = digit;
        var strip = column.querySelector(".will-change-transform");
        if (!strip) return;
        var n = parseInt(digit, 10) || 0;
        var target = "translate3d(0px, calc(-" + ((10 + n) * 1.2) + "em), 0px)";
        if (reduced) {
          strip.style.transition = "none";
          strip.style.transform = target;
          return;
        }
        strip.style.transition = "none";
        strip.style.transform = "translate3d(0px, calc(0em), 0px)";
        strip.getBoundingClientRect();
        window.requestAnimationFrame(function () {
          strip.style.transition = "transform 1.2s cubic-bezier(0.22, 1, 0.36, 1)";
          strip.style.transitionDelay = (index * 0.07) + "s";
          strip.style.transform = target;
        });
      });
    }

    function onClick() {
      yearly = !yearly;
      button.setAttribute("aria-checked", yearly ? "true" : "false");
      button.classList.toggle("bg-electric", yearly);
      button.classList.toggle("bg-white/10", !yearly);
      var knob = button.querySelector("span");
      if (knob) knob.style.transform = yearly ? "translateX(1.5rem)" : "";
      var monthlyLabel = button.previousElementSibling;
      var yearlyLabel = button.nextElementSibling;
      if (monthlyLabel) {
        monthlyLabel.classList.toggle("opacity-100", !yearly);
        monthlyLabel.classList.toggle("opacity-50", yearly);
      }
      if (yearlyLabel) {
        yearlyLabel.classList.toggle("opacity-100", yearly);
        yearlyLabel.classList.toggle("opacity-50", !yearly);
      }
      var blocks = document.querySelectorAll("#pricing .tabular-nums");
      Array.prototype.forEach.call(blocks, function (block, index) {
        var pair = plans[index];
        if (!pair) return;
        paint(block, yearly ? pair[1] : pair[0]);
      });
    }

    button.addEventListener("click", onClick);
    stops.push(function () { button.removeEventListener("click", onClick); });
  }

  function initForms() {
    document.querySelectorAll("form").forEach(function (form) {
      function onSubmit(event) { event.preventDefault(); }
      form.addEventListener("submit", onSubmit);
      stops.push(function () { form.removeEventListener("submit", onSubmit); });
    });
  }

}
