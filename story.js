// The Uniform He Never Wore (Ang Unipormeng Hindi Niya Naisuot) — KwentoLiks Long-Form 3D Drama
// Duration: 288.35 s (8650 frames @ 30 fps, including +2.5 s peaceful closing hold)
// Cast: totoJepoy, totoJepoyFarmer, mangBerto, mangBertoBare, ateGrace, binata, nanay, lolo, bata, batang_babae, dalaga
// Anchor Objects: Woven rattan salakot + Yellowed Military Academy Acceptance Letter
import * as LT from './lighting.js';
import { focusCam } from './focuscam.js';
import { M, clamp, ramp } from './motion.js';
import { stepFrames } from './events.js';
import LIPS from './lips_data.js';
import { talk } from './lips.js';

export const FPS = 30;
export const TOTAL = 8650; // 288.35 s (+2.5 s peaceful closing hold after 285.85 s voiceover!)
export const GROUND_Y = 0;

// Tell the V2 phone renderer to apply the distinct warm golden-sepia radial vignette during both flashback scenes!
if (typeof window !== 'undefined') window.FLASHBACK_RANGES = [[2650, 4867]];

export const SHOTS = [
  { id: 'cold_open',          a: 0,    b: 1313, scene: 'cold_open' },
  { id: 'home_mangoes',       a: 1314, b: 2208, scene: 'home_mangoes' },
  { id: 'aunt_grace',         a: 2209, b: 2649, scene: 'aunt_grace' },
  { id: 'flashback_siblings', a: 2650, b: 3571, scene: 'flashback_siblings' },
  { id: 'flashback_military', a: 3572, b: 4867, scene: 'flashback_military' },
  { id: 'letter_reveal',      a: 4868, b: 6230, scene: 'letter_reveal' },
  { id: 'career_day_stage',   a: 6231, b: 7934, scene: 'career_day_stage' },
  { id: 'standing_ovation',   a: 7935, b: 8649, scene: 'standing_ovation' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// Shared walk configs for exact footstep SFX sync
const WALK_JEPOY_AUNT  = { f0: 2209, f1: 2305, from: [-0.25, 0, -2.55], to: [-0.88, 0, -2.80], run: false, stride: 0.34 };
const WALK_TEACHER     = { f0: 3090, f1: 3180, from: [-4.10, 0, -2.55], to: [-3.35, 0, -2.65], run: false, stride: 0.36 };
const WALK_JEPOY_STAGE = { f0: 6824, f1: 6965, from: [-1.45, 0.36, -0.55], to: [0.00, 0.36, -0.55], run: false, stride: 0.34 };
const WALK_JEPOY_HUG   = { f0: 8010, f1: 8130, from: [0.35, 0, -0.55],  to: [-0.45, 0, -0.55], run: false, stride: 0.36 };

export const lightFor = (S, f) => {
  const s = S || shotAt(f);
  if (s.id === 'cold_open') return LT.timeOfDay(9.6 + 0.6 * ramp(f, 0, 1313));
  if (s.id === 'home_mangoes') return LT.timeOfDay(16.1 + 0.4 * ramp(f, 1314, 2208));
  if (s.id === 'aunt_grace' || s.id === 'letter_reveal') {
    // Warm practical porch lamp at night (never darkens clothes!)
    return LT.timeOfDay(19.7, {
      sun: '#ffda9e', sunI: 1.95, hemi: 0.70,
      sunColCard: '#ffebc6', shadow: '#b8c0dc', night: 0.08, lightsOn: 1.0,
    });
  }
  if (s.id === 'flashback_siblings') {
    // Distinct warm golden-sepia nostalgia
    return LT.timeOfDay(17.85, {
      sat: 0.74, sun: '#ffb55a', sunI: 2.55, hemi: 0.68, sky: '#e8bf8a', fog: '#f2ca8e',
      skyTop: '#96724e', skyHor: '#f5d296', sunColCard: '#ffe0a8', shadow: '#cfb09e', vig: 0.48,
    });
  }
  if (s.id === 'flashback_military') {
    // Warm gasera kerosene-lamp sepia evening
    return LT.timeOfDay(18.5, {
      sat: 0.76, sun: '#ffbc62', sunI: 2.20, hemi: 0.68,
      skyTop: '#6b523b', skyHor: '#d6aa70', fog: '#cfa46e',
      sunColCard: '#ffe4b2', shadow: '#c2a99e', night: 0.08, lightsOn: 1.0, vig: 0.50,
    });
  }
  if (s.id === 'career_day_stage') return LT.timeOfDay(10.4);
  // standing_ovation: radiant warm golden afternoon sunbeam!
  return LT.timeOfDay(16.8, { sat: 1.12, sunColCard: '#ffe8be' });
};

export const worldAt = (f) => {
  const s = shotAt(f);
  const night = (s.id === 'aunt_grace' || s.id === 'flashback_military' || s.id === 'letter_reveal');
  return {
    wind: 0.35 + 0.12 * Math.sin(f * 0.03),
    doorOpen: s.id === 'flashback_military' ? 0.85 : 0.25,
    winOpen: 0.85,
    shutterOpen: night ? 0.25 : 0.9,
    lightsOn: night ? 1.0 : 0.0,
    streetLamps: night ? 1.0 : 0.0,
    jeep: { x: -16, z: 1.2, engine: 0 },
  };
};

function makeCanvasPlane(THREE, w, h, drawFn) {
  const cv = document.createElement('canvas');
  cv.width = 512; cv.height = Math.round(512 * (h / w));
  const ctx = cv.getContext('2d');
  drawFn(ctx, cv.width, cv.height);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }));
}

export const PROPS = {
  // 1. Simple Wooden Porch / Dining Table
  woodTable: {
    make: ({ THREE, kit }) => {
      const g = new THREE.Group();
      const top = new THREE.Mesh(kit.tbox(1.30, 0.07, 0.72, 1), kit.mat.planks());
      top.position.y = 0.74; top.castShadow = top.receiveShadow = true; g.add(top);
      for (const [lx, lz] of [[-0.55, -0.26], [0.55, -0.26], [-0.55, 0.26], [0.55, 0.26]]) {
        const leg = new THREE.Mesh(kit.tbox(0.06, 0.72, 0.06, 1), kit.mat.beam());
        leg.position.set(lx, 0.36, lz); g.add(leg);
      }
      return g;
    },
    at: (o, f) => {
      const id = shotAt(f).id;
      if (id === 'cold_open' && f >= 390) { o.visible = true; o.position.set(0.0, 0, -0.45); }
      else if (id === 'home_mangoes' || id === 'flashback_military' || id === 'letter_reveal') { o.visible = true; o.position.set(-2.55, 0, -2.55); }
      else { o.visible = false; }
    },
  },

  // 2. Woven Rattan Salakot resting on table (home_mangoes & flashback_military)
  salakotProp: {
    make: ({ THREE, toon }) => {
      const g = new THREE.Group();
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.16, 18), toon({ color: '#c99b52' }));
      cone.position.y = 0.08; cone.castShadow = true; g.add(cone);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.018, 8, 20), toon({ color: '#6b4423' }));
      rim.rotation.x = Math.PI / 2; rim.position.y = 0.01; g.add(rim);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), toon({ color: '#6b4423' }));
      knob.position.y = 0.17; g.add(knob);
      return g;
    },
    at: (o, f) => {
      const id = shotAt(f).id;
      if (id === 'home_mangoes') { o.visible = true; o.position.set(-2.55, 0.78, -2.48); o.rotation.set(0, 0.2, 0); }
      else if (id === 'flashback_military' && f < 4670) { o.visible = true; o.position.set(-2.35, 0.78, -2.48); o.rotation.set(0, 0.1, 0); }
      else { o.visible = false; }
    },
  },

  // 3. Two Ripe Golden Mangoes handed by Tatay Berto to Jepoy (f 1740-1920)
  mangoProp: {
    make: ({ THREE, toon }) => {
      const g = new THREE.Group();
      const m = toon({ color: '#f5be36', shiny: 0.6 });
      const m1 = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), m); m1.scale.set(1.25, 0.85, 0.85); m1.position.set(-0.05, 0, 0);
      const m2 = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 10), m); m2.scale.set(1.2, 0.85, 0.85); m2.position.set(0.05, 0.02, 0.03);
      g.add(m1, m2);
      return g;
    },
    at: (o, f) => {
      if (shotAt(f).id === 'home_mangoes' && f >= 1750 && f <= 2120) {
        o.visible = true;
        const u = M.smooth(ramp(f, 1775, 1850));
        o.position.set(-2.85 + 0.68 * u, 1.02 - 0.14 * u, -2.35);
      } else {
        o.visible = false;
      }
    },
  },

  // 4. Glowing Kerosene Lamp (Gasera) + Packed Canvas Duffel Bag (flashback_military!)
  gasera: {
    make: ({ THREE, toon }) => {
      const g = new THREE.Group();
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.10, 12), toon({ color: '#8f6b48', shiny: 0.7 }));
      base.position.y = 0.05; g.add(base);
      const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.16, 12), new THREE.MeshBasicMaterial({ color: '#ffdf85' }));
      glass.position.y = 0.17; g.add(glass);
      const flame = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff8d6' }));
      flame.position.y = 0.16; g.add(flame);
      return g;
    },
    at: (o, f) => {
      o.visible = shotAt(f).id === 'flashback_military';
      o.position.set(-2.65, 0.78, -2.55);
    },
  },

  packedBag: {
    make: ({ THREE, kit, toon }) => {
      const g = new THREE.Group();
      const bag = new THREE.Mesh(kit.tbox(0.46, 0.28, 0.26, 1), toon({ color: '#4d6142' }));
      bag.position.y = 0.14; bag.castShadow = true; g.add(bag);
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.05, 0.28), toon({ color: '#2b241c' }));
      strap.position.y = 0.16; g.add(strap);
      return g;
    },
    at: (o, f) => {
      if (shotAt(f).id === 'flashback_military' && f >= 3980) {
        o.visible = true;
        // Held up excitedly at doorway (4006-4550), then quietly lowered to the ground at f 4577-4637!
        const drop = M.smooth(ramp(f, 4575, 4637));
        o.position.set(-3.12, 0.72 * (1 - drop), -2.35);
      } else {
        o.visible = false;
      }
    },
  },

  // 5. Wooden Keepsake Box + DIEGETIC YELLOWED MILITARY ACADEMY ACCEPTANCE LETTER!
  woodenBox: {
    make: ({ THREE, kit, toon }) => {
      const g = new THREE.Group();
      const b = new THREE.Mesh(kit.tbox(0.36, 0.16, 0.26, 1), kit.mat.beam());
      b.position.y = 0.08; b.castShadow = true; g.add(b);
      const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.02), toon({ color: '#d9a845', shiny: 0.8 }));
      clasp.position.set(0, 0.11, 0.135); g.add(clasp);
      return g;
    },
    at: (o, f) => {
      o.visible = shotAt(f).id === 'letter_reveal';
      o.position.set(-2.55, 0.78, -2.55);
    },
  },

  militaryLetter: {
    make: ({ THREE }) => {
      const g = new THREE.Group();
      const card = makeCanvasPlane(THREE, 0.62, 0.80, (ctx, W, H) => {
        // Aged, yellowed folded acceptance letter paper
        ctx.fillStyle = '#f2e4bd'; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = '#5c492c'; ctx.lineWidth = 8; ctx.strokeRect(10, 10, W - 20, H - 20);
        // Fold crease lines
        ctx.strokeStyle = 'rgba(110, 88, 52, 0.25)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(14, H * 0.45); ctx.lineTo(W - 14, H * 0.45); ctx.stroke();

        // Official Academy Header + Gold Seal
        ctx.fillStyle = '#2d3b28'; ctx.font = 'bold 26px Georgia, serif'; ctx.textAlign = 'center';
        ctx.fillText('PHILIPPINE MILITARY ACADEMY', W / 2, 72);
        ctx.fillStyle = '#6b5636'; ctx.font = 'bold 20px monospace';
        ctx.fillText('OFFICIAL ACCEPTANCE LETTER', W / 2, 108);
        ctx.fillStyle = '#b88b2e';
        ctx.beginPath(); ctx.arc(W / 2, 152, 24, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f2e4bd'; ctx.font = 'bold 22px serif'; ctx.fillText('★', W / 2, 160);

        // Formal acceptance body
        ctx.fillStyle = '#2b2418'; ctx.font = '22px Georgia, serif';
        ctx.fillText('CADET CANDIDATE: ROBERTO SANTOS', W / 2, 218);
        ctx.fillStyle = '#1b5e38'; ctx.font = 'bold 28px Georgia, serif';
        ctx.fillText('STATUS: PASSED & ADMITTED', W / 2, 260);
        ctx.fillStyle = '#6b5636'; ctx.font = '18px monospace';
        ctx.fillText('REPORTING DATE: 20 YEARS AGO (UNUSED)', W / 2, 296);

        // Handwritten margin note by Young Tatay Berto in blue-black ink!
        ctx.save();
        ctx.translate(W / 2, H * 0.72); ctx.rotate(-0.02); ctx.translate(-W / 2, -H * 0.72);
        ctx.fillStyle = '#1b2c5c'; ctx.textAlign = 'center';
        ctx.font = 'italic bold 34px "Comic Sans MS", "Segoe Script", cursive';
        ctx.fillText('"Para makapagtapos', W / 2, 420);
        ctx.fillText('silang lima.', W / 2, 468);
        ctx.fillText('Balang araw, ang mga', W / 2, 530);
        ctx.fillText('uniporme nila ang', W / 2, 578);
        ctx.fillText('magiging medalya ko."', W / 2, 626);
        ctx.font = 'italic 28px "Comic Sans MS", cursive'; ctx.textAlign = 'right';
        ctx.fillText('- Berto', W - 54, 678);
        ctx.restore();
      });
      g.add(card);
      return g;
    },
    at: (o, f) => {
      if (shotAt(f).id === 'letter_reveal' && f >= 5046 && f <= 5820) {
        o.visible = true;
        const lift = M.smooth(ramp(f, 5046, 5110));
        o.position.set(-2.45, 0.98 + 0.22 * lift, -1.90);
        o.rotation.set(-0.06, -0.04, 0.02 * Math.sin(f * 0.03));
      } else {
        o.visible = false;
      }
    },
  },

  // 6. 3D School Career Day Stage + Banner ("CAREER DAY") + Standing Microphone!
  stage3d: {
    make: ({ THREE, kit, toon }) => {
      const g = new THREE.Group();
      // Wooden stage deck (height = 0.36 m)
      const deck = new THREE.Mesh(kit.tbox(4.2, 0.36, 2.2, 1.2), kit.mat.planks());
      deck.position.set(0, 0.18, -0.55); deck.castShadow = deck.receiveShadow = true; g.add(deck);
      // Festive front skirt
      const skirt = new THREE.Mesh(new THREE.BoxGeometry(4.22, 0.34, 0.05), toon({ color: '#2b4a7a' }));
      skirt.position.set(0, 0.17, 0.56); g.add(skirt);
      // Back wooden banner poles + readable CAREER DAY banner!
      for (const px of [-1.75, 1.75]) {
        const pole = new THREE.Mesh(kit.tbox(0.10, 2.75, 0.10, 1), kit.mat.beam());
        pole.position.set(px, 1.55, -1.52); g.add(pole);
      }
      const banner = makeCanvasPlane(THREE, 3.4, 0.62, (ctx, W, H) => {
        ctx.fillStyle = '#244170'; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 10; ctx.strokeRect(8, 8, W - 16, H - 16);
        ctx.fillStyle = '#fff9ea'; ctx.font = 'bold 54px system-ui, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('CAREER DAY', W / 2, H / 2 + 18);
      });
      banner.position.set(0, 2.55, -1.45); g.add(banner);
      // Standing Microphone at center-front of stage
      const mBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.03, 14), toon({ color: '#24262e' }));
      mBase.position.set(0.24, 0.375, -0.35); g.add(mBase);
      const mPole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.96, 8), toon({ color: '#aeb6bf', shiny: 0.9 }));
      mPole.position.set(0.24, 0.85, -0.35); g.add(mPole);
      const mHead = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), toon({ color: '#323640', shiny: 0.7 }));
      mHead.position.set(0.24, 1.35, -0.35); g.add(mHead);
      return g;
    },
    at: (o, f) => {
      const id = shotAt(f).id;
      o.visible = (id === 'career_day_stage' || id === 'standing_ovation');
      o.position.set(0, 0, 0);
    },
  },

  // 7. 3D Filipino Public School Classroom Set (visible in cold_open f >= 390!)
  schoolClassroom: {
    make: ({ THREE, kit, toon }) => {
      const g = new THREE.Group();
      // Tiled classroom floor covering the street
      const floor = makeCanvasPlane(THREE, 10, 8, (ctx, W, H) => {
        ctx.fillStyle = '#d9ccb6'; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = 'rgba(130,115,92,0.35)'; ctx.lineWidth = 2;
        for (let i = 0; i <= 16; i++) {
          ctx.beginPath(); ctx.moveTo(i * W / 16, 0); ctx.lineTo(i * W / 16, H); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(0, i * H / 16); ctx.lineTo(W, i * H / 16); ctx.stroke();
        }
      });
      floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0.055, -0.2); g.add(floor);

      // Two-tone Filipino public school back wall (cream upper + sage green wainscot)
      const backWall = makeCanvasPlane(THREE, 10, 4.4, (ctx, W, H) => {
        ctx.fillStyle = '#f3ebd8'; ctx.fillRect(0, 0, W, H * 0.62);
        ctx.fillStyle = '#97b59a'; ctx.fillRect(0, H * 0.62, W, H * 0.38);
        ctx.fillStyle = '#6c5238'; ctx.fillRect(0, H * 0.61, W, 12);
      });
      backWall.position.set(0, 2.2, -1.65); g.add(backWall);

      // Side classroom walls to fully enclose camera angles
      const sideMat = toon({ color: '#ede3cc' });
      const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.12, 4.4, 7.0), sideMat);
      leftWall.position.set(-4.2, 2.2, 0.6); g.add(leftWall);
      const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.12, 4.4, 7.0), sideMat);
      rightWall.position.set(4.2, 2.2, 0.6); g.add(rightWall);

      // Classic Green Chalkboard (Pisara) with wooden frame & Career Day chalk text
      const boardFrame = new THREE.Mesh(kit.tbox(2.74, 1.24, 0.06, 1), kit.mat.beam());
      boardFrame.position.set(0, 1.72, -1.60); g.add(boardFrame);
      const board = makeCanvasPlane(THREE, 2.60, 1.10, (ctx, W, H) => {
        ctx.fillStyle = '#254a36'; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = 'rgba(255,255,255,0.06)';
        ctx.fillRect(24, 18, W - 48, H - 36);
        ctx.fillStyle = '#f5f2e6'; ctx.textAlign = 'center';
        ctx.font = 'bold 34px "Comic Sans MS", cursive, sans-serif';
        ctx.fillText('CAREER DAY — BIYERNES', W / 2, 64);
        ctx.strokeStyle = 'rgba(255,245,200,0.65)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(80, 78); ctx.lineTo(W - 80, 78); ctx.stroke();
        ctx.fillStyle = '#ffe58f'; ctx.font = 'italic 26px "Comic Sans MS", cursive, sans-serif';
        ctx.fillText('Ano ang pangarap mo?', W / 2, 124);
        ctx.fillStyle = '#e8f0e8'; ctx.font = '21px "Comic Sans MS", cursive, sans-serif';
        ctx.fillText('• Doktor   • Nurse   • Engineer', W / 2, 170);
      });
      board.position.set(0, 1.72, -1.56); g.add(board);
      const ledge = new THREE.Mesh(kit.tbox(2.74, 0.06, 0.14, 1), kit.mat.beam());
      ledge.position.set(0, 1.10, -1.55); g.add(ledge);

      // Classroom Bulletin Board (right) + Alphabet Chart (left)
      const chart = makeCanvasPlane(THREE, 0.85, 1.05, (ctx, W, H) => {
        ctx.fillStyle = '#fff9e6'; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = '#c97a3d'; ctx.lineWidth = 10; ctx.strokeRect(8, 8, W - 16, H - 16);
        ctx.fillStyle = '#2b4a7a'; ctx.font = 'bold 42px system-ui, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('ABAKADA', W / 2, 95);
        ctx.fillStyle = '#c44536'; ctx.font = 'bold 34px system-ui, sans-serif';
        ctx.fillText('A B K D E', W / 2, 185);
        ctx.fillText('G H I L M', W / 2, 245);
        ctx.fillText('N NG O P R', W / 2, 305);
        ctx.fillText('S T U W Y', W / 2, 365);
      });
      chart.position.set(-2.25, 1.78, -1.59); g.add(chart);

      const bulletin = makeCanvasPlane(THREE, 0.95, 0.78, (ctx, W, H) => {
        ctx.fillStyle = '#b88a5a'; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = '#634328'; ctx.lineWidth = 12; ctx.strokeRect(6, 6, W - 12, H - 12);
        ctx.fillStyle = '#fffbe8'; ctx.fillRect(42, 46, 175, 145);
        ctx.fillStyle = '#d9eef7'; ctx.fillRect(265, 58, 195, 155);
        ctx.fillStyle = '#fde2c8'; ctx.fillRect(110, 215, 220, 130);
        ctx.fillStyle = '#c43e3e';
        for (const [px, py] of [[128, 56], [362, 68], [220, 225]]) {
          ctx.beginPath(); ctx.arc(px, py, 9, 0, Math.PI * 2); ctx.fill();
        }
      });
      bulletin.position.set(2.05, 1.72, -1.59); g.add(bulletin);

      // Philippine Flag on Classroom Stand (shifted left so chalkboard text is 100% clear)
      const fBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.06, 14), kit.mat.beam());
      fBase.position.set(-1.95, 0.06, -1.35); g.add(fBase);
      const fPole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.2, 10), kit.mat.beam());
      fPole.position.set(-1.95, 1.16, -1.35); g.add(fPole);
      const phFlag = makeCanvasPlane(THREE, 0.62, 0.35, (ctx, W, H) => {
        ctx.fillStyle = '#0038a8'; ctx.fillRect(0, 0, W, H / 2);
        ctx.fillStyle = '#ce1126'; ctx.fillRect(0, H / 2, W, H / 2);
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W * 0.42, H / 2); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#fcd116'; ctx.beginPath(); ctx.arc(W * 0.15, H / 2, H * 0.16, 0, Math.PI * 2); ctx.fill();
      });
      phFlag.position.set(-1.62, 1.98, -1.34); g.add(phFlag);

      // Small open notebook on Jepoy's desk (woodTable at 0, 0.78, -0.45)
      const nb = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.02, 0.20), toon({ color: '#f7f3e4' }));
      nb.position.set(0.05, 0.79, -0.40); g.add(nb);
      return g;
    },
    at: (o, f) => {
      o.visible = (shotAt(f).id === 'cold_open' && f >= 390);
      o.position.set(0, 0, 0);
    },
  },

  // 8. 3D Filipino Public School Campus & Covered Court (visible in career_day_stage & standing_ovation!)
  schoolCampus: {
    make: ({ THREE, kit, toon }) => {
      const g = new THREE.Group();
      // Concrete School Quadrangle / Covered Court Floor covering the asphalt street
      const court = makeCanvasPlane(THREE, 14, 10, (ctx, W, H) => {
        ctx.fillStyle = '#cfc8bc'; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = '#2b558c'; ctx.lineWidth = 6;
        ctx.strokeRect(36, 36, W - 72, H - 72);
        ctx.strokeStyle = 'rgba(242,193,78,0.75)'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(W / 2, H * 0.65, 72, 0, Math.PI * 2); ctx.stroke();
      });
      court.rotation.x = -Math.PI / 2; court.position.set(0, 0.055, 0.8); g.add(court);

      // DepEd-style Filipino Elementary School Building Facade behind the stage!
      const bldg = makeCanvasPlane(THREE, 12.5, 4.4, (ctx, W, H) => {
        // Cream concrete wall + classic DepEd light-blue lower wainscot
        ctx.fillStyle = '#f4ecd8'; ctx.fillRect(0, 0, W, H * 0.66);
        ctx.fillStyle = '#5a8ab5'; ctx.fillRect(0, H * 0.66, W, H * 0.34);
        ctx.fillStyle = '#365b80'; ctx.fillRect(0, H * 0.65, W, 6);
        // Green corrugated roof overhang across top
        ctx.fillStyle = '#2e6b46'; ctx.fillRect(0, 0, W, H * 0.16);
        ctx.fillStyle = '#1e4a30'; ctx.fillRect(0, H * 0.15, W, 5);
        // School Signboard centered under the roof
        ctx.fillStyle = '#1f3e6e'; ctx.fillRect(W * 0.22, H * 0.18, W * 0.56, H * 0.13);
        ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 3; ctx.strokeRect(W * 0.22 + 3, H * 0.18 + 3, W * 0.56 - 6, H * 0.13 - 6);
        ctx.fillStyle = '#fff9e8'; ctx.font = 'bold 14px system-ui, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('MABABANG PAARALAN NG SAN ISIDRO', W / 2, H * 0.265);
        // Row of Filipino Jalousie Classroom Windows & Classroom Doors
        for (const wx of [0.08, 0.22, 0.36, 0.54, 0.68, 0.82]) {
          ctx.fillStyle = '#5c4028'; ctx.fillRect(W * wx, H * 0.36, W * 0.10, H * 0.24);
          ctx.fillStyle = '#a8cce0'; ctx.fillRect(W * wx + 4, H * 0.36 + 4, W * 0.10 - 8, H * 0.24 - 8);
          ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1.5;
          for (let j = 1; j < 6; j++) {
            const ly = H * 0.36 + j * (H * 0.24) / 6;
            ctx.beginPath(); ctx.moveTo(W * wx + 4, ly); ctx.lineTo(W * wx + W * 0.10 - 4, ly); ctx.stroke();
          }
        }
        // Classroom wooden doors on far left & right
        for (const dx of [0.46, 0.93]) {
          ctx.fillStyle = '#6b492b'; ctx.fillRect(W * dx, H * 0.38, W * 0.055, H * 0.62);
        }
      });
      bldg.position.set(0, 2.2, -2.35); g.add(bldg);

      // Philippine Flagpole beside the stage!
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 3.6, 10), toon({ color: '#dce2e8', shiny: 0.7 }));
      pole.position.set(2.35, 1.8, -1.65); g.add(pole);
      const flag = makeCanvasPlane(THREE, 0.92, 0.50, (ctx, W, H) => {
        ctx.fillStyle = '#0038a8'; ctx.fillRect(0, 0, W, H / 2);
        ctx.fillStyle = '#ce1126'; ctx.fillRect(0, H / 2, W, H / 2);
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W * 0.42, H / 2); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#fcd116'; ctx.beginPath(); ctx.arc(W * 0.15, H / 2, H * 0.16, 0, Math.PI * 2); ctx.fill();
      });
      flag.position.set(2.82, 3.25, -1.64); g.add(flag);

      // Colorful School Event Banderitas strung above the stage!
      const colors = ['#e63946', '#f4a261', '#2a9d8f', '#264653', '#e9c46a', '#457b9d'];
      for (let i = 0; i < 12; i++) {
        const bx = -2.2 + i * 0.40;
        const tri = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.24, 3), toon({ color: colors[i % colors.length] }));
        tri.rotation.z = Math.PI;
        tri.position.set(bx, 3.05 - 0.12 * Math.sin((i / 11) * Math.PI), -1.42);
        g.add(tri);
      }
      return g;
    },
    at: (o, f) => {
      const id = shotAt(f).id;
      o.visible = (id === 'career_day_stage' || id === 'standing_ovation');
      o.position.set(0, 0, 0);
    },
  },

  // 9. 3D Rural Filipino Muddy Rice Field / Palayan (visible in cold_open f 0-389 — Tatay working in the mud!)
  farmField: {
    make: ({ THREE, toon }) => {
      const g = new THREE.Group();
      // Muddy irrigated rice paddy floor covering the barangay road completely
      const paddy = makeCanvasPlane(THREE, 18, 14, (ctx, W, H) => {
        ctx.fillStyle = '#6c5a3d'; ctx.fillRect(0, 0, W, H);
        // Shimmering muddy water puddles + lush green rice strips
        ctx.fillStyle = 'rgba(130, 165, 160, 0.28)';
        for (let i = 0; i < 12; i++) ctx.fillRect(0, i * H / 12 + 10, W, 16);
        ctx.fillStyle = '#6d9438';
        for (let i = 0; i < 14; i++) ctx.fillRect(0, i * H / 14, W, 10);
        // Warm raised dirt pilapil levee
        ctx.fillStyle = '#8f7248'; ctx.fillRect(0, H * 0.56, W, H * 0.08);
      });
      paddy.rotation.x = -Math.PI / 2; paddy.position.set(-0.85, 0.055, -0.45); g.add(paddy);

      // Scenic Rural Palayan Horizon Backdrop (rice terraces, distant nipa kubo, green mountains, morning sun)
      const horizon = makeCanvasPlane(THREE, 14, 5.2, (ctx, W, H) => {
        const sky = ctx.createLinearGradient(0, 0, 0, H * 0.55);
        sky.addColorStop(0, '#8cc8e8'); sky.addColorStop(1, '#f7e5b7');
        ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H * 0.58);
        // Warm morning sun glow
        ctx.fillStyle = 'rgba(255, 245, 200, 0.85)';
        ctx.beginPath(); ctx.arc(W * 0.72, H * 0.22, 26, 0, Math.PI * 2); ctx.fill();
        // Distant Philippine mountain range
        ctx.fillStyle = '#658a6f';
        ctx.beginPath(); ctx.moveTo(0, H * 0.56); ctx.lineTo(W * 0.22, H * 0.34); ctx.lineTo(W * 0.48, H * 0.48);
        ctx.lineTo(W * 0.74, H * 0.30); ctx.lineTo(W, H * 0.52); ctx.lineTo(W, H * 0.58); ctx.lineTo(0, H * 0.58); ctx.closePath(); ctx.fill();
        // Lush green-gold rice paddies stretching into the distance
        const fld = ctx.createLinearGradient(0, H * 0.54, 0, H);
        fld.addColorStop(0, '#8cb84b'); fld.addColorStop(0.55, '#689135'); fld.addColorStop(1, '#6b5a3c');
        ctx.fillStyle = fld; ctx.fillRect(0, H * 0.54, W, H * 0.46);
        // Horizontal pilapil lines
        ctx.strokeStyle = 'rgba(135, 108, 66, 0.55)'; ctx.lineWidth = 3;
        for (const ry of [0.62, 0.72, 0.84]) {
          ctx.beginPath(); ctx.moveTo(0, H * ry); ctx.lineTo(W, H * ry); ctx.stroke();
        }
        // Tiny distant nipa kubo silhouette on the right
        ctx.fillStyle = '#6e4e2e'; ctx.fillRect(W * 0.76, H * 0.49, 26, 18);
        ctx.fillStyle = '#9c7442';
        ctx.beginPath(); ctx.moveTo(W * 0.76 - 6, H * 0.50); ctx.lineTo(W * 0.76 + 13, H * 0.43); ctx.lineTo(W * 0.76 + 32, H * 0.50); ctx.closePath(); ctx.fill();
      });
      horizon.position.set(-0.85, 2.55, -2.55); g.add(horizon);

      // 3D Green Rice-Stalk Tufts (Palay) planted around Tatay Berto in the muddy field!
      const stalkMat = toon({ color: '#5b8a2f' });
      const goldMat = toon({ color: '#c4a83b' });
      const coords = [
        [-2.2, -1.2], [-1.7, -1.3], [-1.2, -1.35], [-0.4, -1.3], [0.2, -1.2], [0.7, -1.1],
        [-2.0, -0.6], [-1.5, -0.7], [-0.2, -0.65], [0.35, -0.55],
        [-1.9, 0.1], [-1.35, 0.2], [-0.25, 0.15], [0.25, 0.2],
      ];
      for (let i = 0; i < coords.length; i++) {
        const [sx, sz] = coords[i];
        const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.36, 5), i % 3 === 0 ? goldMat : stalkMat);
        tuft.position.set(sx, 0.22, sz);
        tuft.rotation.z = (i % 2 ? 0.12 : -0.12);
        g.add(tuft);
      }
      return g;
    },
    at: (o, f) => {
      o.visible = (shotAt(f).id === 'cold_open' && f < 390);
      o.position.set(0, 0, 0);
    },
  },
};

// ---------------- Smooth Story-Driven Focus Camera (Zero Edge Cropping!) ----------------
export const FOCUS = focusCam([
  // Scene 1: cold_open (Tatay bent in field -> Career Day classmates -> Jepoy quietly at desk)
  { f: 0,    at: [-0.85, 1.05, -0.45], size: 4.0, scene: 'cold_open', az: 8, el: 6 },
  { f: 331,  at: [-0.85, 0.88, -0.45], size: 2.6, say: 'putikan' },
  { f: 454,  at: [0.05, 1.04, -0.50],  size: 4.5, say: 'Career' },
  { f: 622,  at: [0.95, 1.04, -0.55],  size: 2.8, say: 'doktor' },
  { f: 908,  at: [0.00, 0.96, -0.45],  size: 2.2, say: 'mesa' },
  { f: 1252, at: [0.00, 1.04, -0.45],  size: 1.9, say: 'entablado' },

  // Scene 2: home_mangoes (Tatay Berto at porch -> salakot on table -> hands 2 mangoes -> Tatay speaks lip-sync!)
  { f: 1314, at: [-2.55, 1.06, -2.55], size: 4.3, scene: 'home_mangoes', az: 6, el: 5 },
  { f: 1674, at: [-2.55, 0.92, -2.48], size: 2.6, say: 'salakot' },
  { f: 1846, at: [-2.53, 1.04, -2.45], size: 3.8, say: 'mangga' },
  { f: 1924, at: [-2.88, 1.22, -2.55], size: 2.4, say: 'Biyernes' },

  // Scene 3: aunt_grace (Jepoy walks to Tita Grace on porch bench -> stethoscope -> sits beside her)
  { f: 2209, at: [-1.18, 1.02, -2.82], size: 4.1, scene: 'aunt_grace', az: -5, el: 5 },
  { f: 2422, at: [-1.20, 1.02, -2.82], size: 3.3, say: 'stethoscope' },
  { f: 2567, at: [-1.18, 1.00, -2.84], size: 3.5, say: 'Grace' },

  // Scene 4: flashback_siblings (Golden-sepia: 6 bright siblings -> teacher turned away -> Ate Grace steps up)
  { f: 2650, at: [-1.25, 1.04, -2.75], size: 4.5, scene: 'flashback_siblings', az: -4, el: 5 },
  { f: 3134, at: [-2.95, 1.12, -2.65], size: 3.8, say: 'guro' },

  // Scene 5: flashback_military (Gasera study -> packed bag -> stops at door -> 5 siblings sharing meal -> lowers bag & puts on salakot!)
  { f: 3572, at: [-2.65, 1.04, -2.55], size: 3.8, scene: 'flashback_military', az: 5, el: 5 },
  { f: 3868, at: [-2.65, 1.00, -2.55], size: 2.3, say: 'gasera' },
  { f: 4042, at: [-3.05, 1.08, -2.45], size: 2.8, say: 'bag' },
  { f: 4295, at: [-1.25, 0.98, -2.80], size: 4.3, say: 'ulam' },
  { f: 4631, at: [-3.05, 0.85, -2.42], size: 2.5, say: 'bag' },
  { f: 4703, at: [-2.85, 1.24, -2.52], size: 2.1, say: 'salakot' },

  // Scene 6: letter_reveal (Wooden box -> Yellowed Military Academy Acceptance Letter close-up -> Jepoy realization!)
  { f: 4868, at: [-2.50, 1.04, -2.55], size: 3.6, scene: 'letter_reveal', az: 3, el: 4 },
  { f: 4976, at: [-2.55, 0.92, -2.50], size: 2.0, say: 'kahong' },
  { f: 5128, at: [-2.45, 1.20, -1.90], size: 1.38, say: 'papel' },
  { f: 5763, at: [-2.45, 1.08, -1.90], size: 1.24, say: 'medalya' },
  { f: 5920, at: [-1.95, 1.08, -2.55], size: 2.1 },

  // Scene 7: career_day_stage (Festive stage -> classmates -> Jepoy walks up in Tatay's salakot & polo -> Tatay crying in back -> Jepoy speech!)
  { f: 6231, at: [0.00, 1.32, -0.55],  size: 4.6, scene: 'career_day_stage', az: 4, el: 4 },
  { f: 6864, at: [0.00, 1.28, -0.55],  size: 3.4, say: 'entablado' },
  { f: 7084, at: [0.00, 1.32, -0.55],  size: 2.2, say: 'salakot' },
  { f: 7223, at: [-1.45, 1.22, 1.35],  size: 2.1, say: 'Berto' },
  { f: 7474, at: [0.00, 1.28, -0.55],  size: 2.15, say: 'mikropono' },
  { f: 7688, at: [0.00, 1.30, -0.55],  size: 1.95, say: 'putikan' },

  // Scene 8: standing_ovation (Applause -> Tatay Berto tall & wiping tears -> Jepoy proudly beside him!)
  { f: 7935, at: [-0.20, 1.12, -0.55], size: 4.2, scene: 'standing_ovation', az: 6, el: 5 },
  { f: 8185, at: [-0.65, 1.18, -0.55], size: 2.6, say: 'luha' },
  { f: 8542, at: [-0.55, 1.12, -0.55], size: 3.2, say: 'pamilya' },
  { f: 8640, at: [-0.55, 1.12, -0.55], size: 3.5 },
], { total: TOTAL });

export const camAt = FOCUS.cam3d;
export const dofAt = (f) => {
  const base = FOCUS.dof(f);
  const id = shotAt(f).id;
  if (id === 'flashback_siblings' || id === 'flashback_military') return { ...base, cinf: Math.max(base.cinf || 6, 10) };
  return base;
};

// ---------------- Soft Real Recorded SFX (kept gentle at ~-22 dB via mix.py!) ----------------
export const EVENTS = [
  { f: 0,    sound: 'chirping_birds', kind: 'bed', end: 1313, gain: 0.10, what: 'morning village birds' },
  { f: 1314, sound: 'wind',           kind: 'bed', end: 2208, gain: 0.09, what: 'afternoon breeze' },
  { f: 2209, sound: 'crickets',       kind: 'bed', end: 2649, gain: 0.09, what: 'evening porch crickets' },
  { f: 2650, sound: 'chirping_birds', kind: 'bed', end: 3571, gain: 0.09, what: 'nostalgic village birds' },
  { f: 3572, sound: 'crickets',       kind: 'bed', end: 6230, gain: 0.08, what: 'quiet night crickets' },
  { f: 0,    sound: 'rooster',        nth: 0, dur: 1.5, gain: 0.14, what: 'rural morning rooster' },
  ...stepFrames(WALK_JEPOY_AUNT).map((f, i) => ({ f, sound: 'footsteps', nth: i % 3, dur: 0.24, gain: 0.14, what: 'Jepoy walks to Tita Grace' })),
  ...stepFrames(WALK_TEACHER).map((f, i) => ({ f, sound: 'footsteps', nth: i % 3, dur: 0.24, gain: 0.14, what: 'Teacher visits home' })),
  ...stepFrames(WALK_JEPOY_STAGE).map((f, i) => ({ f, sound: 'footsteps', nth: i % 3, dur: 0.24, gain: 0.15, what: 'Jepoy walks onto stage' })),
  ...stepFrames(WALK_JEPOY_HUG).map((f, i) => ({ f, sound: 'footsteps', nth: i % 3, dur: 0.24, gain: 0.14, what: 'Jepoy runs to Tatay' })),
  { f: 7936, sound: 'clapping',       nth: 0, dur: 4.5, gain: 0.22, what: 'Career Day applause!' },
];

// ---------------- Actors ----------------
export const actorsAt = (f, T) => {
  const s = shotAt(f);
  const porchLight = [0.25, 0.72, 0.65];
  const isNight = (s.id === 'aunt_grace' || s.id === 'flashback_military' || s.id === 'letter_reveal');
  const make = (who, x, y, z, pose, fl, { seed = 3, scale = 1, lipKey = null } = {}) => {
    const o = T.withFace({ f, seed, pose, ...(isNight ? { lightDir: porchLight } : {}) }, fl);
    if (lipKey && LIPS[lipKey]?.[f]) o.face = talk(o.face, LIPS[lipKey][f]);
    return {
      key: `${who}-${f}`, fresh: true, x, y, z, ground: GROUND_Y, s: scale,
      draw: (p, ctx) => T.romanFront(p, who, { ...o, ...ctx }),
    };
  };

  // 1. COLD OPEN (f 0-1313)
  if (s.id === 'cold_open') {
    if (f < 390) {
      const bFl = T.faceTrack([{ f: 0, mix: { tired: 0.45, determined: 0.5 } }], { seed: 6 })(f);
      const pose = T.pose('bend', { f, amount: 0.42, yaw: 24 });
      return [make('mangBerto', -0.85, 0, -0.45, pose, bFl, { seed: 6 })];
    }
    const jFl = T.faceTrack([
      { f: 390, mix: { neutral: 0.6, worry: 0.35 } },
      { f: 865, mix: { sadness: 0.45, worry: 0.45 } },
    ], { seed: 8 })(f);
    const cFl = T.faceTrack([{ f: 390, mix: { joy: 0.85 } }], { seed: 4 })(f);
    return [
      make('totoJepoy',       0.00, 0, -0.45, T.pose('sit', { f, seatY: 0.44, yaw: 8, headPitch: f > 865 ? 10 : 2, L: 'lap', R: 'lap' }), jFl, { seed: 8, scale: 0.82 }),
      make('nars',            1.18, 0, -0.58, T.pose('stand', { f, yaw: -22, R: 'wave', wv: f * 0.16 }), cFl, { seed: 4, scale: 0.82 }),
      make('tatayKarpintero', -1.18, 0, -0.58, T.pose('stand', { f, yaw: 24, R: 'thumb' }), cFl, { seed: 5, scale: 0.82 }),
    ];
  }

  // 2. HOME MANGOES (f 1314-2208)
  if (s.id === 'home_mangoes') {
    const bFl = T.faceTrack([
      { f: 1314, mix: { tired: 0.4, smile: 0.5 } },
      { f: 1750, mix: { joy: 0.75, tender: 0.45 } },
    ], { seed: 6 })(f);
    const jFl = T.faceTrack([
      { f: 1314, mix: { tender: 0.5, worry: 0.35 } },
      { f: 1775, mix: { smile: 0.55, tender: 0.5 } },
      { f: 2086, mix: { sadness: 0.35, tender: 0.5 } },
    ], { seed: 8 })(f);
    const bPose = T.pose('stand', { f, yaw: 26, L: 'hip', R: f >= 1750 && f <= 1880 ? 'reach' : 'wave', wv: f * 0.10 });
    const jPose = T.pose('stand', { f, yaw: -26, L: f >= 1790 && f <= 1880 ? 'reach' : 'hang', R: 'hang' });
    return [
      make('mangBertoBare', -2.88, 0, -2.55, bPose, bFl, { seed: 6, lipKey: 'mangBerto' }),
      make('totoJepoy',     -2.18, 0, -2.55, jPose, jFl, { seed: 8, scale: 0.82 }),
    ];
  }

  // 3. AUNT GRACE (f 2209-2649)
  if (s.id === 'aunt_grace') {
    const gFl = T.faceTrack([
      { f: 2209, mix: { tender: 0.75 } },
      { f: 2512, mix: { tender: 0.65, sadness: 0.35 } },
    ], { seed: 10 })(f);
    const jFl = T.faceTrack([
      { f: 2209, mix: { shy: 0.65, worry: 0.35 } },
      { f: 2512, mix: { tender: 0.45, worry: 0.4 } },
    ], { seed: 8 })(f);
    const gPose = T.pose('sit', { f, seatY: 0.44, yaw: 24, L: 'lap', R: f > 2520 ? 'wave' : 'lap', wv: f * 0.10 });
    const jActor = f < 2305
      ? (() => { const w = T.walkPath(f, WALK_JEPOY_AUNT); return make('totoJepoy', w.x, w.y, w.z, w.pose, jFl, { seed: 8, scale: 0.82 }); })()
      : make('totoJepoy', -0.88, 0, -2.84, T.pose('sit', { f, seatY: 0.44, yaw: -24, L: 'lap', R: 'lap' }), jFl, { seed: 8, scale: 0.82 });
    return [
      make('ateGrace', -1.52, 0, -2.84, gPose, gFl, { seed: 10, lipKey: 'ateGrace' }),
      jActor,
    ];
  }

  // 4. FLASHBACK SIBLINGS (f 2650-3571)
  if (s.id === 'flashback_siblings') {
    const kFl = T.faceTrack([
      { f: 2650, mix: { joy: 0.6, determined: 0.4 } },
      { f: 2931, mix: { worry: 0.6, sadness: 0.45 } },
      { f: 3296, mix: { sadness: 0.55, tender: 0.5 } },
    ], { seed: 4 })(f);
    const sternFl = T.faceTrack([{ f: 2650, mix: { anger: 0.75 } }], { seed: 2 })(f);
    const tFl = T.faceTrack([{ f: 3090, mix: { worry: 0.7, tender: 0.4 } }], { seed: 5 })(f);
    const out = [
      make('dalaga',       -1.52, 0, -2.84, T.pose('sit', { f, seatY: 0.44, yaw: 20, L: 'lap', R: 'lap' }), kFl, { seed: 10 }),
      make('binata',       -0.96, 0, -2.84, T.pose('sit', { f, seatY: 0.44, yaw: -16, L: 'lap', R: 'lap' }), kFl, { seed: 6, scale: 0.90 }),
      make('batang_babae', -0.42, 0, -2.84, T.pose('sit', { f, seatY: 0.44, yaw: -24, L: 'lap', R: 'lap' }), kFl, { seed: 7, scale: 0.78 }),
    ];
    if (f >= 3090 && f <= 3320) {
      const w = f < 3180 ? T.walkPath(f, WALK_TEACHER) : { x: -3.35, y: 0, z: -2.65, pose: T.pose('stand', { f, yaw: 28, R: 'reach' }) };
      out.push(make('nanay', w.x, w.y, w.z, w.pose, tFl, { seed: 5 }));
      out.push(make('lolo', -2.55, 0, -2.65, T.pose('stand', { f, yaw: -32, L: 'hip', R: 'point' }), sternFl, { seed: 2 }));
    }
    return out;
  }

  // 5. FLASHBACK MILITARY DREAM & SACRIFICE (f 3572-4867)
  if (s.id === 'flashback_military') {
    const bFl = T.faceTrack([
      { f: 3572, mix: { determined: 0.75, joy: 0.25 } },
      { f: 3900, mix: { joy: 0.85 } },
      { f: 4150, mix: { worry: 0.55, sadness: 0.45 } },
      { f: 4550, mix: { sadness: 0.55, determined: 0.55 } },
    ], { seed: 6 })(f);
    const sibFl = T.faceTrack([{ f: 3572, mix: { tired: 0.5, tender: 0.5 } }], { seed: 4 })(f);
    // Young Berto switches to wearing the salakot at f 4660!
    const bertoKey = f < 4660 ? 'binata' : 'mangBerto';
    const bPose = f < 3980
      ? T.pose('sit', { f, seatY: 0.44, yaw: 22, headPitch: 10, L: 'lap', R: 'lap' })
      : (f >= 4570 && f <= 4655
        ? T.pose('bend', { f, amount: 0.35 * M.smooth(ramp(f, 4570, 4635)), yaw: 24 })
        : T.pose('stand', { f, yaw: f > 4150 && f < 4560 ? 35 : 18, L: 'hang', R: 'hang' }));
    return [
      make(bertoKey,       -2.95, 0, -2.55, bPose, bFl, { seed: 6 }),
      make('dalaga',       -1.52, 0, -2.84, T.pose('sit', { f, seatY: 0.44, yaw: -16, L: 'lap', R: 'lap' }), sibFl, { seed: 10 }),
      make('bata',         -0.96, 0, -2.84, T.pose('sit', { f, seatY: 0.44, yaw: -20, L: 'lap', R: 'lap' }), sibFl, { seed: 7, scale: 0.80 }),
      make('batang_babae', -0.45, 0, -2.84, T.pose('sit', { f, seatY: 0.44, yaw: -24, L: 'lap', R: 'lap' }), sibFl, { seed: 8, scale: 0.78 }),
    ];
  }

  // 6. LETTER REVEAL (f 4868-6230)
  if (s.id === 'letter_reveal') {
    const gFl = T.faceTrack([{ f: 4868, mix: { tender: 0.8, sadness: 0.3 } }], { seed: 10 })(f);
    const jFl = T.faceTrack([
      { f: 4868, mix: { surprise: 0.45, tender: 0.4 } },
      { f: 5790, mix: { tender: 0.65, determined: 0.55 } },
      { f: 6000, mix: { joy: 0.5, determined: 0.65 } },
    ], { seed: 8 })(f);
    return [
      make('ateGrace',  -2.95, 0, -2.55, T.pose('stand', { f, yaw: 24, L: 'hang', R: 'reach' }), gFl, { seed: 10 }),
      make('totoJepoy', -1.95, 0, -2.55, T.pose('stand', { f, yaw: -24, L: 'cheek', R: 'hang' }), jFl, { seed: 8, scale: 0.82 }),
    ];
  }

  // 7. CAREER DAY STAGE (f 6231-7934)
  if (s.id === 'career_day_stage') {
    const jFl = T.faceTrack([
      { f: 6824, mix: { determined: 0.65, smile: 0.4 } },
      { f: 7520, mix: { determined: 0.55, joy: 0.65 } },
    ], { seed: 8 })(f);
    const bFl = T.faceTrack([
      { f: 6231, mix: { smile: 0.6, tender: 0.4 } },
      { f: 7195, mix: { surprise: 0.35, tender: 0.75, sadness: 0.35 } },
      { f: 7520, mix: { joy: 0.7, tender: 0.7 } },
    ], { seed: 6 })(f);
    const cFl = T.faceTrack([{ f: 6231, mix: { joy: 0.8 } }], { seed: 4 })(f);
    const out = [
      // Tatay Berto standing proudly in back row!
      make('mangBertoBare', -1.45, 0, 1.35, T.pose('stand', { f, yaw: 24, L: 'hang', R: f >= 7250 ? 'cheek' : 'hang' }), bFl, { seed: 6 }),
    ];
    if (f < 6720) {
      out.push(make('nars', 0.00, 0.36, -0.55, T.pose('stand', { f, yaw: 6, R: 'wave', wv: f * 0.16 }), cFl, { seed: 4, scale: 0.82 }));
      out.push(make('tatayKarpintero', -0.95, 0.36, -0.65, T.pose('stand', { f, yaw: 14, R: 'thumb' }), cFl, { seed: 5, scale: 0.82 }));
    } else if (f < 6965) {
      const w = T.walkPath(f, WALK_JEPOY_STAGE);
      out.push(make('totoJepoyFarmer', w.x, w.y, w.z, w.pose, jFl, { seed: 8, scale: 0.84 }));
    } else {
      const pose = T.pose('stand', { f, yaw: 6, L: 'hip', R: f >= 7520 ? 'point' : 'hang' });
      out.push(make('totoJepoyFarmer', 0.00, 0.36, -0.55, pose, jFl, { seed: 8, scale: 0.84, lipKey: 'totoJepoyFarmer' }));
    }
    return out;
  }

  // 8. STANDING OVATION FINALE (f 7935-8649)
  const bFl = T.faceTrack([{ f: 7935, mix: { joy: 0.85, tender: 0.65 } }], { seed: 6 })(f);
  const jFl = T.faceTrack([{ f: 7935, mix: { joy: 0.95 } }], { seed: 8 })(f);
  const jActor = f < 8130
    ? (() => { const w = T.walkPath(f, WALK_JEPOY_HUG); return make('totoJepoyFarmer', w.x, w.y, w.z, w.pose, jFl, { seed: 8, scale: 0.84 }); })()
    : make('totoJepoyFarmer', -0.42, 0, -0.55, T.pose('stand', { f, yaw: -16, L: 'wave', R: 'thumb', wv: f * 0.14 }), jFl, { seed: 8, scale: 0.84 });
  return [
    make('mangBertoBare', -1.05, 0, -0.55, T.pose('stand', { f, yaw: 18, L: 'hang', R: f < 8280 ? 'cheek' : 'wave', wv: f * 0.10 }), bFl, { seed: 6 }),
    jActor,
  ];
};

export const fxAt = () => [];
