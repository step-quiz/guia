/**
 * js/ui/festa.js — the chapter's little animation (David, 2026-12-12; review artifacts «Mates-PRO · Animacions de
 * capítol» and «Mates-PRO · Esports: 5 propostes»). One per avatar (js/ui/estetiques.js), drawn like the butterflies
 * of the tree: a black ink line and flat colours. It plays once, on the end screen, when the session has just become
 * a new chapter (never for a director's cut, nor on the day of chapter 0). Under 3 s, no sound, it covers nothing
 * (pointer-events: none) and it does not play when the system asks for less motion.
 *
 *   festa(capa, estetica)   capa: an empty, positioned box (css/guia.css .festa); estetica: the avatar's id
 *
 *   escenari  musical notes (2 to 5) that rise and drift to one side
 *   cinema    a box of popcorn, 3 to 5 pop out
 *   magia     sparkles in an arc (4 to 7); one time in five, a comet
 *   esports   a gold medal that comes down on its ribbon, swings to a stop and shines
 *   manga     speed lines and a burst balloon: «SUGOI!» or «YATTA!»
 *   videojocs 2 or 3 coins, each with its «+1»
 */
const INK = 'stroke="#111111" stroke-width="2"';
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

const SVG = {
  nota: (c) =>
    `<svg width="34" height="40" viewBox="0 0 34 40" aria-hidden="true"><path d="M12 30V6l16-4v22" fill="none" ${INK} stroke-linejoin="round"/><ellipse cx="8" cy="31" rx="7" ry="5.5" fill="${c}" ${INK}/><ellipse cx="24" cy="25" rx="7" ry="5.5" fill="${c}" ${INK}/></svg>`,
  guspira: (c, s) =>
    `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5l2.6 7.9 7.9 2.6-7.9 2.6L12 22.5l-2.6-7.9L1.5 12l7.9-2.6z" fill="${c}" ${INK} stroke-linejoin="round"/></svg>`,
  cometa: `<svg width="120" height="40" viewBox="0 0 120 40" aria-hidden="true"><path d="M4 30C40 26 70 20 96 16" fill="none" stroke="#FFD23F" stroke-width="6" stroke-linecap="round" opacity=".45"/><path d="M30 28C56 24 76 19 96 16" fill="none" stroke="#FFD23F" stroke-width="3" stroke-linecap="round"/><path d="M104 6l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#FFFFFF" ${INK} stroke-linejoin="round"/></svg>`,
  crispeta: `<svg width="18" height="16" viewBox="0 0 18 16" aria-hidden="true"><path d="M3 9c-2-3 1-6 4-5 1-3 6-3 7 0 3 0 4 4 2 6-1 3-5 4-7 3-2 2-6 0-6-4z" fill="#FFF6D8" ${INK} stroke-linejoin="round"/></svg>`,
  pot: `<svg width="56" height="60" viewBox="0 0 56 60" aria-hidden="true"><path d="M8 18h40l-5 40H13z" fill="#FFFFFF" ${INK} stroke-linejoin="round"/><path d="M16 18l3 40M28 18v40M40 18l-3 40" stroke="#E5484D" stroke-width="5"/><path d="M8 18h40l-5 40H13z" fill="none" ${INK} stroke-linejoin="round"/><path d="M8 18c0-8 8-10 12-6 2-6 12-6 15 0 5-4 13-1 13 6" fill="#FFF6D8" ${INK}/></svg>`,
  medalla: `<svg width="60" height="104" viewBox="0 0 60 104" aria-hidden="true"><path d="M12 0h12l10 52h-8z" fill="#3B82F6" ${INK} stroke-linejoin="round"/><path d="M48 0H36L26 52h8z" fill="#E5484D" ${INK} stroke-linejoin="round"/><circle cx="30" cy="76" r="22" fill="#FACC15" ${INK}/><circle cx="30" cy="76" r="15" fill="none" stroke="#A16207" stroke-width="1.6"/><path d="M30 66l2.9 6 6.6.9-4.8 4.6 1.2 6.5L30 80.9 24.1 84l1.2-6.5-4.8-4.6 6.6-.9z" fill="#FFF3B0" stroke="#A16207" stroke-width="1.4" stroke-linejoin="round"/></svg>`,
  moneda: `<svg width="34" height="34" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><path d="M5 1h6v1h2v2h1v8h-1v2h-2v1H5v-1H3v-2H2V4h1V2h2z" fill="#111"/><path d="M5 2h6v1h1v1h1v8h-1v1h-1v1H5v-1H4v-1H3V4h1V3h1z" fill="#FACC15"/><path d="M7 4h2v8H7z" fill="#A16207"/><path d="M4 5h1v4H4z" fill="#FFF3B0"/></svg>`,
};

function posa(capa, html, x, y) {
  const d = document.createElement("div");
  d.className = "an";
  d.innerHTML = html;
  d.style.left = `${x}px`;
  d.style.top = `${y}px`;
  capa.appendChild(d);
  return d;
}
const fi = (d, ms) => setTimeout(() => d.remove(), ms);

const JOCS = {
  escenari(capa, W, H) {
    const n = R(2, 5),
      dir = Math.random() < 0.5 ? 1 : -1,
      col = ["#FF7AB8", "#A78BFA", "#FFD23F", "#56C7F2", "#7CF5D3"];
    for (let i = 0; i < n; i++) {
      const d = posa(capa, SVG.nota(col[i % 5]), W * (0.45 + 0.4 * Math.random()), H);
      d.animate(
        [
          { transform: "translate(0,0) rotate(-8deg)", opacity: 0 },
          { opacity: 1, offset: 0.15 },
          { transform: `translate(${dir * R(20, 60)}px,-${H * 0.55}px) rotate(8deg)`, offset: 0.55 },
          { transform: `translate(${dir * R(60, 120)}px,-${H + 40}px) rotate(-6deg)`, opacity: 0 },
        ],
        { duration: 2600, delay: i * 280, easing: "ease-out", fill: "both" }
      );
      fi(d, 2600 + n * 280);
    }
  },
  cinema(capa, W, H) {
    const pot = posa(capa, SVG.pot, W - 230, H - 70);
    pot.animate(
      [
        { opacity: 0, transform: "translateY(20px)" },
        { opacity: 1, transform: "none", offset: 0.12 },
        { opacity: 1, offset: 0.85 },
        { opacity: 0 },
      ],
      { duration: 2600, fill: "both" }
    );
    fi(pot, 2700);
    const k = R(3, 5);
    for (let i = 0; i < k; i++) {
      const c = posa(capa, SVG.crispeta, W - 210 + R(-6, 14), H - 74),
        dx = R(-70, 60),
        up = R(60, 110);
      c.animate(
        [
          { transform: "translate(0,0) rotate(0)", opacity: 0 },
          { opacity: 1, offset: 0.1 },
          { transform: `translate(${dx / 2}px,-${up}px) rotate(120deg)`, offset: 0.45, easing: "ease-in" },
          { transform: `translate(${dx}px,10px) rotate(260deg)`, opacity: 0 },
        ],
        { duration: 1300, delay: 350 + i * 260, easing: "ease-out", fill: "both" }
      );
      fi(c, 2900);
    }
  },
  magia(capa, W, H) {
    const n = R(4, 7);
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1),
        s = i === Math.floor(n / 2) ? 30 : 22;
      const d = posa(
        capa,
        SVG.guspira(i % 2 ? "#FFD23F" : "#A78BFA", s),
        W * (0.45 + 0.45 * t),
        H * 0.55 - Math.sin(t * Math.PI) * H * 0.35
      );
      d.animate(
        [
          { transform: "scale(0) rotate(0)", opacity: 0 },
          { transform: "scale(1.15) rotate(20deg)", opacity: 1, offset: 0.3 },
          { transform: "scale(.9) rotate(35deg)", opacity: 1, offset: 0.6 },
          { transform: "scale(0) rotate(60deg)", opacity: 0 },
        ],
        { duration: 1200, delay: i * 170, easing: "ease-in-out", fill: "both" }
      );
      fi(d, 1300 + n * 170);
    }
    if (Math.random() < 0.2) {
      const cm = posa(capa, SVG.cometa, -130, H * 0.15);
      cm.animate(
        [
          { transform: "translate(0,0) rotate(8deg)", opacity: 0 },
          { opacity: 1, offset: 0.15 },
          { transform: `translate(${W + 150}px,${H * 0.35}px) rotate(8deg)`, opacity: 1, offset: 0.9 },
          { transform: `translate(${W + 200}px,${H * 0.4}px) rotate(8deg)`, opacity: 0 },
        ],
        { duration: 1600, delay: 300, easing: "ease-in-out", fill: "both" }
      );
      fi(cm, 2000);
    }
  },
  esports(capa, W) {
    // hangs from the top edge, swings like a pendulum that slows down, then a little shine
    const eio = "ease-in-out",
      x = Math.max(10, W - 190);
    const m = posa(capa, SVG.medalla, x, 0);
    m.style.transformOrigin = "30px 0";
    m.animate(
      [
        { transform: "translateY(-110px) rotate(0deg)", easing: "ease-out" },
        { transform: "translateY(0) rotate(14deg)", offset: 0.22, easing: eio },
        { transform: "rotate(-9deg)", offset: 0.38, easing: eio },
        { transform: "rotate(5deg)", offset: 0.52, easing: eio },
        { transform: "rotate(-2deg)", offset: 0.64, easing: eio },
        { transform: "rotate(0deg)", offset: 0.74 },
        { transform: "rotate(0deg)" },
      ],
      { duration: 3000, fill: "both" }
    );
    m.animate([{ opacity: 1 }, { opacity: 1, offset: 0.86 }, { opacity: 0 }], { duration: 3000, fill: "both" });
    fi(m, 3100);
    const g = posa(capa, SVG.guspira("#FFFFFF", 18), x + 10, 52);
    g.animate(
      [
        { transform: "scale(0) rotate(0)", opacity: 0 },
        { transform: "scale(0)", opacity: 0, offset: 0.62 },
        { transform: "scale(1.1) rotate(30deg)", opacity: 1, offset: 0.72 },
        { transform: "scale(0) rotate(70deg)", opacity: 0, offset: 0.86 },
        { transform: "scale(0)", opacity: 0 },
      ],
      { duration: 3000, fill: "both" }
    );
    fi(g, 3100);
  },
  manga(capa, W, H) {
    const mot = Math.random() < 0.5 ? "SUGOI!" : "YATTA!",
      cx = Math.max(150, W - 240),
      cy = H / 2;
    let rays = "";
    for (let r = 0; r < 28; r++) {
      const a = (r / 28) * Math.PI * 2 + Math.random() * 0.08,
        a2 = a + 0.035,
        r1 = 46 + Math.random() * 14,
        r2 = 170;
      const p = (ang, rad) => `${(170 + Math.cos(ang) * rad).toFixed(1)} ${(100 + Math.sin(ang) * rad).toFixed(1)}`;
      rays += `<path d="M${p(a, r1)}L${p(a, r2)}L${p(a2, r2)}z"/>`;
    }
    const lin = posa(
      capa,
      `<svg width="340" height="200" viewBox="0 0 340 200" aria-hidden="true"><g fill="#111" opacity=".85">${rays}</g></svg>`,
      cx - 170,
      cy - 100
    );
    let est = "";
    for (let q = 0; q < 20; q++) {
      const a = (q / 20) * Math.PI * 2,
        rr = q % 2 ? 44 : 58;
      est += `${q ? "L" : "M"}${(80 + Math.cos(a) * rr * 1.35).toFixed(1)} ${(60 + Math.sin(a) * rr * 0.85).toFixed(1)}`;
    }
    const glob = posa(
      capa,
      `<svg width="160" height="120" viewBox="0 0 160 120" aria-hidden="true"><defs><pattern id="festa-trama" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.1" fill="#111" opacity=".22"/></pattern></defs><path d="${est}z" fill="#FFFFFF" stroke="#111" stroke-width="2.5" stroke-linejoin="round"/><path d="${est}z" fill="url(#festa-trama)"/><text x="80" y="69" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="900" font-style="italic" font-size="25" fill="#111" letter-spacing="1">${mot}</text></svg>`,
      cx - 80,
      cy - 60
    );
    lin.animate(
      [
        { transform: "scale(.7)", opacity: 0 },
        { transform: "scale(1)", opacity: 1, offset: 0.15 },
        { opacity: 1, offset: 0.75 },
        { transform: "scale(1.08)", opacity: 0 },
      ],
      { duration: 2300, easing: "ease-out", fill: "both" }
    );
    glob.animate(
      [
        { transform: "scale(0) rotate(-12deg)", opacity: 0 },
        { transform: "scale(1.15) rotate(4deg)", opacity: 1, offset: 0.14 },
        { transform: "scale(1) rotate(-3deg)", offset: 0.24 },
        { transform: "translateX(-2px) rotate(-3deg)", offset: 0.3 },
        { transform: "translateX(2px) rotate(-3deg)", offset: 0.34 },
        { transform: "rotate(-3deg)", opacity: 1, offset: 0.8 },
        { transform: "scale(.9) rotate(-3deg)", opacity: 0 },
      ],
      { duration: 2300, easing: "ease-out", fill: "both" }
    );
    fi(lin, 2400);
    fi(glob, 2400);
  },
  videojocs(capa, W, H) {
    const n = R(2, 3);
    for (let i = 0; i < n; i++) {
      const d = posa(capa, `${SVG.moneda}<span>+1</span>`, W - 200 + i * 46, H - 80);
      d.classList.add("moneda");
      d.animate(
        [
          { transform: "translateY(20px) scale(.6)", opacity: 0 },
          { transform: "translateY(-30px) scale(1)", opacity: 1, offset: 0.25 },
          { transform: "translateY(-38px)", opacity: 1, offset: 0.7 },
          { transform: "translateY(-60px)", opacity: 0 },
        ],
        { duration: 1800, delay: i * 260, easing: "ease-out", fill: "both" }
      );
      d.querySelector("svg").animate(
        [
          { transform: "scaleX(1)" },
          { transform: "scaleX(.15)" },
          { transform: "scaleX(1)" },
          { transform: "scaleX(.15)" },
          { transform: "scaleX(1)" },
        ],
        { duration: 1000, delay: i * 260, iterations: 2 }
      );
      fi(d, 1900 + n * 260);
    }
  },
};

export function festa(capa, estetica) {
  if (!capa || typeof capa.animate !== "function") return false;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const joc = JOCS[estetica] || JOCS.escenari;
  joc(capa, capa.clientWidth, capa.clientHeight);
  return true;
}
