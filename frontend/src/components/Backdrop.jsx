import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { AnimatePresence, motion as Motion } from "framer-motion";

// Each part of the site has its own place in the same night
const SCENES = {
  "/": "gothic",
  "/playwithai": "deep-blue",
  "/analysis": "horizon",
  "/leaderboard": "horizon",
  "/profile": "misty",
  "/settings": "misty",
};
const sceneFor = (path) => SCENES[path] || "fortress";

const makeMote = (width, height, anywhere) => ({
  x: Math.random() * width,
  y: anywhere ? Math.random() * height : height + 10,
  size: 0.8 + Math.random() * 2,
  rise: 0.12 + Math.random() * 0.4,
  phase: Math.random() * 6.3,
  red: Math.random() < 0.45,
  vx: 0,
  vy: 0,
});

// Drifting dust and embers that swirl away from the pointer, plus a soft light around it
const Motes = () => {
  const ref = useRef(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    const pointer = { x: -999, y: -999, glowX: 0, glowY: 0, seen: false };
    let width, height, motes, frame, last = 0;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      motes = Array.from({ length: Math.min(70, Math.round(width / 18)) }, () => makeMote(width, height, true));
    };
    const onPointer = ({ clientX, clientY, pointerType }) => {
      if (pointerType === "touch") return;
      if (!pointer.seen) Object.assign(pointer, { glowX: clientX, glowY: clientY, seen: true });
      pointer.x = clientX;
      pointer.y = clientY;
    };
    const draw = (now) => {
      frame = requestAnimationFrame(draw);
      const step = Math.min((now - last) / 16.7, 3);
      last = now;
      ctx.clearRect(0, 0, width, height);
      if (pointer.seen) {
        pointer.glowX += (pointer.x - pointer.glowX) * 0.06 * step;
        pointer.glowY += (pointer.y - pointer.glowY) * 0.06 * step;
        const glow = ctx.createRadialGradient(pointer.glowX, pointer.glowY, 0, pointer.glowX, pointer.glowY, 260);
        glow.addColorStop(0, "rgba(150, 205, 232, 0.13)");
        glow.addColorStop(1, "rgba(150, 205, 232, 0)");
        ctx.fillStyle = glow;
        ctx.fillRect(pointer.glowX - 260, pointer.glowY - 260, 520, 520);
      }
      motes.forEach((mote, i) => {
        const dx = mote.x - pointer.x;
        const dy = mote.y - pointer.y;
        const distance = Math.hypot(dx, dy);
        if (distance < 130 && distance > 0) {
          const push = ((130 - distance) / 130) * 0.22 * step;
          mote.vx += (dx / distance) * push;
          mote.vy += (dy / distance) * push;
        }
        mote.vx *= 0.96;
        mote.vy *= 0.96;
        mote.x += (Math.sin(now / 1900 + mote.phase) * 0.25 + mote.vx) * step;
        mote.y += (mote.vy - mote.rise) * step;
        if (mote.y < -12 || mote.x < -20 || mote.x > width + 20) motes[i] = makeMote(width, height, false);
        const alpha = 0.32 + 0.3 * Math.sin(now / 900 + mote.phase);
        const color = mote.red ? "255, 92, 84" : "190, 224, 240";
        ctx.fillStyle = `rgba(${color}, ${alpha * 0.22})`;
        ctx.beginPath();
        ctx.arc(mote.x, mote.y, mote.size * 3.4, 0, 6.3);
        ctx.fill();
        ctx.fillStyle = `rgba(${color}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(mote.x, mote.y, mote.size, 0, 6.3);
        ctx.fill();
      });
    };

    resize();
    frame = requestAnimationFrame(draw);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
    };
  }, []);
  return <canvas ref={ref} className="absolute inset-0 size-full" />;
};

const Backdrop = () => {
  const { pathname } = useLocation();
  const scene = sceneFor(pathname.toLowerCase());

  // Fetch the other scenes once the page has settled, so moving between them fades smoothly
  useEffect(() => {
    const timer = setTimeout(() => {
      new Set([...Object.values(SCENES), "fortress"]).forEach((name) => { new Image().src = `/scene-${name}.jpg`; });
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="backdrop" aria-hidden="true">
      <AnimatePresence initial={false}>
        <Motion.div key={scene} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.1 }}>
          <div className={`scene scene-${scene}`} />
        </Motion.div>
      </AnimatePresence>
      <div className="fog" />
      <div className="fog" />
      <div className="absolute inset-0 bg-linear-to-b from-night/40 via-transparent to-night/50" />
      <Motes />
    </div>
  );
};

export default Backdrop;
