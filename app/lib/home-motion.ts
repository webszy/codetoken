// Decorative canvas effects retained from the original homepage.
export function startHomeMotion(): () => void {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const stops: Array<() => void> = []
  const hero = document.querySelector<HTMLCanvasElement>('#hero canvas')
  const footer = document.querySelector<HTMLCanvasElement>('footer canvas')
  const heroContext = hero?.getContext('2d')
  const footerContext = footer?.getContext('2d')
  if (hero?.parentElement && heroContext) initHeroCanvas(hero, hero.parentElement, heroContext)
  if (footer && footerContext) initFooterCanvas(footer, footerContext)

  if (!reduced) {
    const section = document.getElementById('hero')
    const layer = section?.querySelector<HTMLElement>('[data-hero-layer]')
    if (section && layer) {
      let frame = 0
      const apply = () => {
        frame = 0
        const progress = Math.max(0, Math.min(1, -section.getBoundingClientRect().top / Math.max(1, section.offsetHeight)))
        layer.style.transform = `translateY(${-22 * progress}%)`
        layer.style.opacity = String(Math.max(0, 1 - progress / .75))
      }
      const schedule = () => { if (!frame) frame = window.requestAnimationFrame(apply) }
      window.addEventListener('scroll', schedule, { passive: true })
      apply()
      stops.push(() => { window.removeEventListener('scroll', schedule); window.cancelAnimationFrame(frame) })
    }
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add('is-in')
          observer.unobserve(entry.target)
        }
      }, { threshold: 0.01 })
      const nodes = document.querySelectorAll<HTMLElement>('main .reveal')
      for (const el of nodes) {
        if (el.getBoundingClientRect().top < window.innerHeight) continue
        el.classList.add('reveal-wait')
        observer.observe(el)
      }
      stops.push(() => { observer.disconnect(); nodes.forEach(el => el.classList.remove('reveal-wait', 'is-in')) })
    }
  }
  return () => { stops.forEach(stop => stop()) }

  function initHeroCanvas(canvas: HTMLCanvasElement, parent: HTMLElement, ctx: CanvasRenderingContext2D) {
    const keys = [
      { cx: 1.45, cy: 1.08, rx: 0.8, ry: 1, rot: -0.06, thick: 0.95, hot: -2.45, bright: 0.95 },
      { cx: 0.5, cy: 1.03, rx: 0.64, ry: 0.445, rot: 0, thick: 1.1, hot: -1.5708, bright: 1 },
      { cx: -0.48, cy: 1.06, rx: 0.86, ry: 1.02, rot: 0.07, thick: 1, hot: -0.62, bright: 0.95 },
      { cx: 0.76, cy: 1.06, rx: 0.4, ry: 0.44, rot: -0.12, thick: 0.75, hot: -1.9, bright: 0.88 },
    ];
    const fields = ["cx", "cy", "rx", "ry", "rot", "thick", "hot", "bright"] as const;
    type Pose = Record<typeof fields[number], number>;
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

    function catmull(p0: number, p1: number, p2: number, p3: number, t: number) {
      const t2 = t * t;
      return 0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + t2 * t * (3 * p1 - p0 - 3 * p2 + p3));
    }

    function poseAt(e: number) {
      const n = keys.length;
      const s = ((e % 1) + 1) % 1 * n;
      const i = Math.floor(s);
      const t = s - i;
      const eased = t + (t * t * (3 - 2 * t) - t) * 0.55;
      const k0 = keys[(i - 1 + n) % n]!;
      const k1 = keys[i % n]!;
      const k2 = keys[(i + 1) % n]!;
      const k3 = keys[(i + 2) % n]!;
      const out = {} as Pose;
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

    function paint(pose: Pose, phase: number, px: number, py: number) {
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
    paint(poseAt(0.25), 0.25, 0, 0);
    const ro = new ResizeObserver(() => {
      resize();
      if (reduced) paint(poseAt(0.25), 0.25, 0, 0);
    });
    ro.observe(parent);
    stops.push(() => ro.disconnect());
    if (reduced) return;

    let frame = 0;
    let last = 0;
    let elapsed = period * .22;
    let visible = true;
    let alive = true;
    let targetX = 0;
    let targetY = 0;
    let parallaxX = 0;
    let parallaxY = 0;

    function onPointer(event: PointerEvent) {
      if (event.pointerType !== "mouse") return;
      targetX = (event.clientX / window.innerWidth - 0.5) * 52;
      targetY = (event.clientY / window.innerHeight - 0.5) * 40;
    }

    function loop(now: number) {
      if (!alive) return;
      frame = window.requestAnimationFrame(loop);
      const dt = last ? Math.min(now - last, 50) : 16;
      last = now;
      if (!visible) return;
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
    window.addEventListener("pointermove", onPointer, { passive: true });
    frame = window.requestAnimationFrame(loop);
    stops.push(function () {
      alive = false;
      window.cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointer);
      io.disconnect();
    });
  }

  function initFooterCanvas(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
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
      const tmp = table[i]!;
      table[i] = table[j]!;
      table[j] = tmp;
    }
    for (let i = 0; i < 512; i++) perm[i] = table[i & 255]!;
    for (let i = 0; i < 256; i++) grad[i] = rnd();
    const fade = function (t: number) { return t * t * (3 - 2 * t); };
    const noise = function (x: number, y: number) {
      const xi = Math.floor(x);
      const yi = Math.floor(y);
      const sx = fade(x - xi);
      const sy = fade(y - yi);
      const x0 = xi & 255;
      const y0 = yi & 255;
      const a = grad[perm[x0 + perm[y0]!]!]!;
      const b = grad[perm[x0 + 1 + perm[y0]!]!]!;
      const c = grad[perm[x0 + perm[y0 + 1]!]!]!;
      const d = grad[perm[x0 + 1 + perm[y0 + 1]!]!]!;
      return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
    };
    const fbm = function (x: number, y: number, octaves: number) {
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
    const loop = function (now: number) {
      if (!alive) return;
      frame = window.requestAnimationFrame(loop);
      if (!visible || now - last < 42) return;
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

}
