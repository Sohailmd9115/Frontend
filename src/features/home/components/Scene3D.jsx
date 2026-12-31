import { useEffect, useRef } from 'react';

const N = 90;
const rnd = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; };

/* Each shape returns [x, y, z, rotY, rotZ, scale] for card i at time t. */
const SHAPES = {
  chaos: (i, t) => [rnd(i, 1) * 15 + Math.sin(t + i), rnd(i, 2) * 8 + Math.cos(t * 0.8 + i), rnd(i, 3) * 9, rnd(i, 4) * 1.5 + t * 0.2, rnd(i, 5), 1],
  sphere: (i, t) => { const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996 + t * 0.25; return [Math.cos(a) * r * 7, y * 6, Math.sin(a) * r * 7, -a + Math.PI / 2, 0, 0.8]; },
  wave: (i, t) => { const c = i % 30, row = Math.floor(i / 30); return [(c - 14.5) * 0.9, Math.sin(c * 0.45 - t * 3) * (1.2 + row * 0.5) - 5, -row * 2.5, 0, 0, 0.6]; },
  columns: (i, t) => { const c = i % 4; return [(c - 1.5) * 6, (Math.floor(i / 4) % 8) - 4.5 + Math.sin(t + c) * 0.2, -4 - Math.floor(i / 32) * 2.5, (1.5 - c) * 0.25, 0, 0.9]; },
  wall: (i) => { const c = (i % 15) - 7; return [c * 1.8, (Math.floor(i / 15) - 2.5) * 2.4, -9 + c * c * 0.12, -c * 0.09, 0, 1]; },
  path: (i, t) => { const u = ((i / N) + t * 0.02) % 1, a = u * Math.PI * 6; return [(u - 0.5) * 30, Math.sin(a) * 3 - 3, Math.cos(a) * 3 - 3, a * 0.3, 0, 0.6]; },
  ring: (i, t) => { const a = (i / N) * Math.PI * 2 + t * 0.15; return [Math.cos(a) * 11, Math.sin(a * 3) * 0.6 - 3, Math.sin(a) * 6 - 4, -a, 0, 0.8]; },
};

/* [section id, how far into it, shape] */
const KEYS = [['problem', 0, 'chaos'], ['problem', 0.25, 'chaos'], ['problem', 0.6, 'sphere'], ['how-it-works', 0.2, 'wave'], ['how-it-works', 0.7, 'wave'], ['reports', 0.2, 'columns'], ['platform', 0, 'wall'], ['why-hireiq', 0, 'path'], ['demo', 0, 'ring']];

function cardTexture(THREE, title) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 320;
  const g = c.getContext('2d');
  g.fillStyle = 'rgba(40,40,100,.92)'; g.fillRect(0, 0, 256, 320);
  g.strokeStyle = '#a5b4fc'; g.lineWidth = 5; g.strokeRect(0, 0, 256, 320);
  g.fillStyle = '#818cf8'; g.beginPath(); g.arc(58, 66, 32, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.font = 'bold 30px sans-serif'; g.fillText(title, 24, 144);
  g.fillStyle = '#a5b4fc88'; [190, 168, 204, 130, 180].forEach((w, i) => g.fillRect(24, 172 + i * 26, w, 10));
  return new THREE.CanvasTexture(c);
}

export default function Scene3D() {
  const host = useRef(null);
  useEffect(() => {
    let stop = false, cleanup = () => {};
    import('three').then((THREE) => {
      if (stop) return;
      let gl;
      try { gl = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { return; }
      gl.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      host.current.appendChild(gl.domElement);
      const scene = new THREE.Scene();
      scene.fog = new THREE.Fog(0x0a0a24, 14, 42);
      const cam = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
      const geo = new THREE.PlaneGeometry(1.2, 1.5);
      const mats = ['Resume', 'Interview', 'Calendar'].map((t) => new THREE.MeshBasicMaterial({ map: cardTexture(THREE, t), side: THREE.DoubleSide, transparent: true }));
      const cards = Array.from({ length: N }, (_, i) => scene.add(new THREE.Mesh(geo, mats[i % 3])) && scene.children[i]);
      const coreGeo = new THREE.IcosahedronGeometry(2.6, 1);
      const coreMat = new THREE.MeshBasicMaterial({ color: 0x818cf8, wireframe: true, transparent: true });
      const core = new THREE.Mesh(coreGeo, coreMat); scene.add(core);
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      let mx = 0, my = 0, pos = 0, raf;
      const move = (e) => { mx = e.clientX / window.innerWidth - 0.5; my = e.clientY / window.innerHeight - 0.5; };
      const size = () => { const w = window.innerWidth, h = window.innerHeight; gl.setSize(w, h); cam.aspect = w / h; cam.position.z = w < h ? 30 : 19; cam.updateProjectionMatrix(); };
      const target = () => {
        const ys = KEYS.map(([id, at]) => { const el = document.getElementById(id); return el.getBoundingClientRect().top + window.scrollY + at * el.offsetHeight; });
        let k = 0; while (k < ys.length - 1 && window.scrollY >= ys[k + 1]) k++;
        const span = (ys[k + 1] ?? ys[k]) - ys[k];
        return k + (span > 0 ? Math.min(1, Math.max(0, (window.scrollY - ys[k]) / span)) : 0);
      };
      const frame = (ms) => {
        const t = still ? 0 : ms / 1000;
        pos += (target() - pos) * (still ? 1 : 0.07);
        const k = Math.floor(pos), f = pos - k, e = f * f * (3 - 2 * f);
        const from = SHAPES[KEYS[k][2]], to = SHAPES[KEYS[Math.min(k + 1, KEYS.length - 1)][2]];
        cards.forEach((m, i) => {
          const a = from(i, t), b = to(i, t), v = a.map((n, j) => n + (b[j] - n) * e);
          m.position.set(v[0], v[1], v[2]); m.rotation.set(0, v[3], v[4]); m.scale.setScalar(v[5]);
        });
        const on = Math.min(1, Math.max(0, pos - 1));
        core.scale.setScalar(on * (1 + Math.sin(t * 2) * 0.05)); core.rotation.set(t * 0.2, t * 0.3, 0);
        coreMat.opacity = pos > 4.5 && pos < 6.5 ? 0.15 : 0.8;
        mats.forEach((m) => { m.opacity = pos > 4.5 ? 0.35 : 0.9; });
        cam.position.x += (mx * 4 - cam.position.x) * 0.05;
        cam.position.y += (-my * 3 - cam.position.y) * 0.05;
        cam.lookAt(0, 0, 0);
        gl.render(scene, cam);
        raf = requestAnimationFrame(frame);
      };
      size(); raf = requestAnimationFrame(frame);
      window.addEventListener('resize', size); window.addEventListener('pointermove', move);
      cleanup = () => {
        cancelAnimationFrame(raf); window.removeEventListener('resize', size); window.removeEventListener('pointermove', move);
        mats.forEach((m) => { m.map.dispose(); m.dispose(); }); geo.dispose(); coreGeo.dispose(); coreMat.dispose(); gl.dispose(); gl.domElement.remove();
      };
    });
    return () => { stop = true; cleanup(); };
  }, []);
  return <div ref={host} className="ch-3d" aria-hidden="true" />;
}