// ── Techfest 3D — main.js ──────────────────────────────────────────────
// Immersive Three.js scene with GSAP ScrollTrigger-driven animations
// ────────────────────────────────────────────────────────────────────────

import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

// ── 1. SCENE SETUP ────────────────────────────────────────────────────
const canvas = document.getElementById('webgl');
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x0a0a1a, 0.006);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 2000);
camera.position.set(0, 0, 30);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.5;

// ── 2. POST-PROCESSING ────────────────────────────────────────────────
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight), 1.5, 0.4, 0.85
);
composer.addPass(bloomPass);
composer.addPass(new OutputPass());

// ── 3. LIGHTS ──────────────────────────────────────────────────────────
const ambientLight = new THREE.AmbientLight(0x111133, 0.5);
scene.add(ambientLight);

const cyanLight = new THREE.PointLight(0x00f0ff, 3, 100);
cyanLight.position.set(10, 10, 10);
scene.add(cyanLight);

const purpleLight = new THREE.PointLight(0x8b5cf6, 3, 100);
purpleLight.position.set(-10, -5, 10);
scene.add(purpleLight);

const magentaLight = new THREE.PointLight(0xff00ff, 2, 80);
magentaLight.position.set(0, 5, -10);
scene.add(magentaLight);

// ── 4. STAR FIELD (6000 particles) ─────────────────────────────────────
const starCount = 6000;
const starGeo = new THREE.BufferGeometry();
const starPositions = new Float32Array(starCount * 3);
const starColors = new Float32Array(starCount * 3);

for (let i = 0; i < starCount; i++) {
    const radius = 50 + Math.random() * 150;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    starPositions[i * 3]     = radius * Math.sin(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
    starPositions[i * 3 + 2] = radius * Math.cos(phi);

    const roll = Math.random();
    if (roll < 0.3)        { starColors[i*3]=0;    starColors[i*3+1]=0.94; starColors[i*3+2]=1;    } // cyan
    else if (roll < 0.6)   { starColors[i*3]=0.55; starColors[i*3+1]=0.36; starColors[i*3+2]=0.96; } // purple
    else if (roll < 0.8)   { starColors[i*3]=1;    starColors[i*3+1]=0;    starColors[i*3+2]=1;    } // magenta
    else                   { starColors[i*3]=1;    starColors[i*3+1]=1;    starColors[i*3+2]=1;    } // white
}
starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));

const starField = new THREE.Points(starGeo, new THREE.PointsMaterial({
    size: 0.5, sizeAttenuation: true, transparent: true, opacity: 0.9,
    vertexColors: true, blending: THREE.AdditiveBlending, depthWrite: false
}));
scene.add(starField);

// ── 5. WORMHOLE (4000 particles in spiral tube) ───────────────────────
const whCount = 4000;
const whGeo = new THREE.BufferGeometry();
const whPos = new Float32Array(whCount * 3);
const whCol = new Float32Array(whCount * 3);

for (let i = 0; i < whCount; i++) {
    const t = i / whCount;
    const angle = t * Math.PI * 30;
    const r = 2 + Math.sin(t * Math.PI * 8) * 3 + Math.random() * 1.5;
    whPos[i * 3]     = Math.cos(angle) * r;
    whPos[i * 3 + 1] = Math.sin(angle) * r;
    whPos[i * 3 + 2] = t * -150;
    whCol[i * 3]     = t;
    whCol[i * 3 + 1] = 0.2 + (1 - t) * 0.7;
    whCol[i * 3 + 2] = 1;
}
whGeo.setAttribute('position', new THREE.BufferAttribute(whPos, 3));
whGeo.setAttribute('color', new THREE.BufferAttribute(whCol, 3));

const wormhole = new THREE.Points(whGeo, new THREE.PointsMaterial({
    size: 0.6, transparent: true, opacity: 0.7,
    vertexColors: true, blending: THREE.AdditiveBlending, depthWrite: false
}));
scene.add(wormhole);

// ── 6. NEBULA RING (2000 particles) ───────────────────────────────────
const nebCount = 2000;
const nebGeo = new THREE.BufferGeometry();
const nebPos = new Float32Array(nebCount * 3);
const nebCol = new Float32Array(nebCount * 3);

for (let i = 0; i < nebCount; i++) {
    const angle = (i / nebCount) * Math.PI * 2;
    const r = 20 + Math.random() * 8;
    nebPos[i * 3]     = Math.cos(angle) * r;
    nebPos[i * 3 + 1] = (Math.random() - 0.5) * 6;
    nebPos[i * 3 + 2] = Math.sin(angle) * r - 50;
    nebCol[i * 3]     = 0.8 + Math.random() * 0.2;
    nebCol[i * 3 + 1] = 0.1 + Math.random() * 0.3;
    nebCol[i * 3 + 2] = 0.9 + Math.random() * 0.1;
}
nebGeo.setAttribute('position', new THREE.BufferAttribute(nebPos, 3));
nebGeo.setAttribute('color', new THREE.BufferAttribute(nebCol, 3));

const nebula = new THREE.Points(nebGeo, new THREE.PointsMaterial({
    size: 0.8, transparent: true, opacity: 0.5,
    vertexColors: true, blending: THREE.AdditiveBlending, depthWrite: false
}));
scene.add(nebula);

// ── 7. FLOATING GEOMETRY ──────────────────────────────────────────────
const geometryGroup = new THREE.Group();
scene.add(geometryGroup);

function makeWireMesh(geo, color, pos) {
    const mat = new THREE.MeshStandardMaterial({
        color, emissive: color, emissiveIntensity: 0.5,
        metalness: 0.8, roughness: 0.2, wireframe: true
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...pos);
    return mesh;
}

const floatingObjects = [];
const geoSpecs = [
    { geo: new THREE.TorusKnotGeometry(1.5, 0.4, 100, 16), color: 0x00f0ff, pos: [15, 5, -10],  speed: 0.8,  amp: 1.2, phase: 0,    orbit: 15 },
    { geo: new THREE.IcosahedronGeometry(1.2, 0),           color: 0x8b5cf6, pos: [-12, -3, -5], speed: 1.0,  amp: 1.0, phase: 1.5,  orbit: 12 },
    { geo: new THREE.OctahedronGeometry(1.0, 0),            color: 0xff00ff, pos: [8, -6, -15],  speed: 1.2,  amp: 0.8, phase: 3.0,  orbit: 8  },
    { geo: new THREE.TorusGeometry(1.0, 0.3, 16, 32),       color: 0x00ff88, pos: [-8, 7, -8],   speed: 0.9,  amp: 1.5, phase: 4.5,  orbit: 8  },
    { geo: new THREE.DodecahedronGeometry(0.8, 0),           color: 0x00f0ff, pos: [5, 8, -20],   speed: 1.1,  amp: 1.0, phase: 2.0,  orbit: 5  },
];
geoSpecs.forEach(s => {
    const mesh = makeWireMesh(s.geo, s.color, s.pos);
    geometryGroup.add(mesh);
    floatingObjects.push({ mesh, speed: s.speed, amplitude: s.amp, phase: s.phase, orbitRadius: s.orbit });
});

// Large transparent wire-sphere
const wireSphere = new THREE.Mesh(
    new THREE.SphereGeometry(8, 16, 16),
    new THREE.MeshStandardMaterial({
        color: 0x8b5cf6, emissive: 0x8b5cf6, emissiveIntensity: 0.5,
        metalness: 0.8, roughness: 0.2, wireframe: true, transparent: true, opacity: 0.3
    })
);
wireSphere.position.set(0, 0, -25);
geometryGroup.add(wireSphere);

// ── 8. MOUSE TRACKING ─────────────────────────────────────────────────
const mouse = { x: 0, y: 0 };
const cursorEl = document.getElementById('cursor');
const cursorTrail = document.getElementById('cursor-trail');

window.addEventListener('mousemove', (e) => {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    if (cursorEl) { cursorEl.style.left = e.clientX + 'px'; cursorEl.style.top = e.clientY + 'px'; }
    if (cursorTrail) { cursorTrail.style.left = e.clientX + 'px'; cursorTrail.style.top = e.clientY + 'px'; }
});

// ── 9. CLICK RIPPLE ───────────────────────────────────────────────────
const ripple = document.getElementById('click-ripple');
window.addEventListener('click', (e) => {
    if (!ripple) return;
    ripple.style.left = e.clientX + 'px';
    ripple.style.top = e.clientY + 'px';
    ripple.classList.remove('active');
    void ripple.offsetWidth; // force reflow
    ripple.classList.add('active');
});

// ── 10. GSAP SCROLL ANIMATIONS ────────────────────────────────────────
gsap.registerPlugin(ScrollTrigger);

// Scroll progress bar
const progressBar = document.getElementById('scroll-progress');
ScrollTrigger.create({
    trigger: '#content-overlay',
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (self) => { if (progressBar) progressBar.style.width = (self.progress * 100) + '%'; }
});

// Main camera journey
const camTL = gsap.timeline({
    scrollTrigger: {
        trigger: '#content-overlay',
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1.5
    }
});
camTL
    .to(camera.position, { z: 20, y: 2, duration: 1 }, 0)
    .to(camera.position, { z: 5, y: 0, x: 3, duration: 1 }, 1)
    .to(camera.position, { z: -5, y: 2, x: -2, duration: 1.5 }, 2)
    .to(camera.position, { z: -20, y: 0, x: 0, duration: 1 }, 3.5)
    .to(camera.position, { z: -35, y: 3, duration: 1 }, 4.5);

// Parallel scroll animations
camTL
    .to(starField.rotation, { y: Math.PI * 0.5, x: Math.PI * 0.1, duration: 5.5 }, 0)
    .to(wormhole.rotation, { z: Math.PI * 2, duration: 5.5 }, 0)
    .to(nebula.rotation, { y: Math.PI * 0.3, duration: 5.5 }, 0)
    .to(geometryGroup.position, { z: 10, duration: 2 }, 0)
    .to(geometryGroup.position, { z: 5, duration: 2 }, 2)
    .to(geometryGroup.position, { z: -10, duration: 1.5 }, 4);

// ── Hero entrance (no scroll trigger) ──
gsap.from('.hero-badge', { opacity: 0, y: -30, duration: 1, delay: 0.3 });
gsap.from('#hero-title', { opacity: 0, scale: 0.5, duration: 1.2, delay: 0.5, ease: 'back.out(1.7)' });
gsap.from('.hero-subtitle', { opacity: 0, y: 20, duration: 1, delay: 0.8 });
gsap.from('.hero-tag', { opacity: 0, y: 20, stagger: 0.15, delay: 1.0 });
gsap.from('.hero-tag-sep', { opacity: 0, stagger: 0.15, delay: 1.1 });
gsap.from('.scroll-indicator', { opacity: 0, y: 20, delay: 1.5 });

// ── About section ──
gsap.from('.tagline-word', {
    opacity: 0, y: 80, rotateX: -90, stagger: 0.1,
    scrollTrigger: { trigger: '#about', start: 'top 70%', end: 'top 30%', scrub: true }
});
gsap.from('.about-desc', {
    opacity: 0, y: 40,
    scrollTrigger: { trigger: '#about', start: 'top 50%', end: 'top 20%', scrub: true }
});
gsap.from('.info-card', {
    opacity: 0, scale: 0.8, stagger: 0.15,
    scrollTrigger: { trigger: '#about', start: 'top 40%', end: 'top 10%', scrub: true }
});

// ── Events section ──
gsap.from('#events .section-heading', {
    opacity: 0, y: -30, duration: 0.8,
    scrollTrigger: { trigger: '#events', start: 'top 70%', toggleActions: 'play none none reverse' }
});
gsap.from('.event-card', {
    opacity: 0, y: 60, scale: 0.8, rotateY: -15, stagger: 0.1, duration: 0.8,
    ease: 'back.out(1.4)',
    scrollTrigger: { trigger: '.events-grid', start: 'top 80%' }
});

// ── Stats section — animated counters ──
document.querySelectorAll('.stat-item').forEach((item) => {
    ScrollTrigger.create({
        trigger: item,
        start: 'top 85%',
        once: true,
        onEnter: () => {
            gsap.from(item, { opacity: 0, y: 40, scale: 0.8, duration: 0.6, ease: 'power2.out' });
            const counter = item.querySelector('.stat-number');
            if (!counter) return;
            const target = parseFloat(item.dataset.target) || 0;
            const suffix = item.dataset.suffix || '';
            const obj = { val: 0 };
            gsap.to(obj, {
                val: target, duration: 2, ease: 'power1.out',
                onUpdate: () => { counter.textContent = Math.round(obj.val) + suffix; }
            });
        }
    });
});

// ── Register section ──
gsap.from('.register-badge', { opacity: 0, y: -20, duration: 0.8, scrollTrigger: { trigger: '#register', start: 'top 70%' } });
gsap.from('.register-title', { opacity: 0, scale: 0.5, duration: 1, ease: 'back.out(1.7)', scrollTrigger: { trigger: '#register', start: 'top 65%' } });
gsap.from('.register-btn', { opacity: 0, y: 30, scale: 0.9, duration: 0.8, delay: 0.3, scrollTrigger: { trigger: '#register', start: 'top 60%' } });
gsap.from('.social-link', { opacity: 0, y: 20, stagger: 0.1, duration: 0.6, scrollTrigger: { trigger: '#register', start: 'top 55%' } });

// ── 11. EVENT CARD 3D TILT ─────────────────────────────────────────────
document.querySelectorAll('.event-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
        if (card.classList.contains('flipped')) return;
        const rect = card.getBoundingClientRect();
        const cx = (e.clientX - rect.left) / rect.width - 0.5;
        const cy = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(1000px) rotateX(${-cy * 15}deg) rotateY(${cx * 15}deg) scale(1.05)`;
    });
    card.addEventListener('mouseleave', () => {
        if (!card.classList.contains('flipped')) card.style.transform = '';
    });
    card.addEventListener('click', () => { card.classList.toggle('flipped'); });
});

// ── 12. NAVBAR SCROLL BEHAVIOR ─────────────────────────────────────────
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
    if (!navbar) return;
    navbar.classList.toggle('scrolled', window.scrollY > 100);
});

const sections = document.querySelectorAll('section[id]');
sections.forEach((sec) => {
    ScrollTrigger.create({
        trigger: sec,
        start: 'top 60%',
        end: 'bottom 40%',
        onToggle: ({ isActive }) => {
            if (!isActive) return;
            document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
            const link = document.querySelector(`.nav-link[href="#${sec.id}"]`);
            if (link) link.classList.add('active');
        }
    });
});

document.querySelectorAll('.nav-link, .nav-cta, .event-cta').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const href = link.getAttribute('href');
        if (!href || href.startsWith('http')) return;
        const target = document.querySelector(href);
        if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
});

// ── 13. ANIMATION LOOP ────────────────────────────────────────────────
const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);
    const time = clock.getElapsedTime();

    // Mouse parallax on starfield (smooth lerp)
    starField.rotation.y += (mouse.x * 0.05 - starField.rotation.y) * 0.01;
    starField.rotation.x += (mouse.y * 0.05 - starField.rotation.x) * 0.01;

    // Float geometry objects
    floatingObjects.forEach((obj, i) => {
        const dir = i % 2 === 0 ? 1 : -1;
        obj.mesh.position.y += Math.sin(time * obj.speed + obj.phase) * 0.01;
        obj.mesh.rotation.x += 0.003 * dir;
        obj.mesh.rotation.y += 0.005 * -dir;
        obj.mesh.rotation.z += 0.002;
        // Subtle mouse parallax per object
        obj.mesh.position.x += (mouse.x * obj.orbitRadius * 0.02 - obj.mesh.position.x) * 0.005;
        obj.mesh.position.y += (mouse.y * obj.amplitude * 0.3 - obj.mesh.position.y) * 0.005;
    });

    // Wire-sphere slow rotation
    wireSphere.rotation.x = time * 0.1;
    wireSphere.rotation.y = time * 0.15;

    // Nebula slow auto-rotation
    nebula.rotation.x = Math.sin(time * 0.2) * 0.1;

    // Pulse lights
    cyanLight.intensity   = 3 + Math.sin(time * 2) * 1;
    purpleLight.intensity = 3 + Math.sin(time * 1.5 + 1) * 1;
    magentaLight.intensity = 2 + Math.sin(time * 1.8 + 2) * 0.5;

    composer.render();
}
animate();

// ── 14. RESIZE HANDLER ────────────────────────────────────────────────
window.addEventListener('resize', () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    composer.setSize(w, h);
    bloomPass.resolution.set(w, h);
});

// ── 15. LOADING SCREEN ────────────────────────────────────────────────
const loaderBar = document.querySelector('.loader-bar');
let loadProgress = 0;
const loadInterval = setInterval(() => {
    loadProgress += Math.random() * 15 + 5;
    if (loadProgress > 95) loadProgress = 95;
    if (loaderBar) loaderBar.style.width = loadProgress + '%';
}, 200);

window.addEventListener('load', () => {
    if (loaderBar) loaderBar.style.width = '100%';
    clearInterval(loadInterval);
    setTimeout(() => document.body.classList.add('loaded'), 600);
});

// Hero year entrance
gsap.from('.hero-year', { opacity: 0, y: 30, duration: 1, delay: 0.7 });
