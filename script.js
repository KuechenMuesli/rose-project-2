import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// Wir nutzen GSAP für die Zeit-Animation (Stelle sicher, dass GSAP im HTML geladen ist)
// gsap.registerPlugin(); // Falls nötig

const canvas = document.getElementById("webgl");
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);

// START-POSITION der Kamera (Ganz nah dran)
camera.position.set(0, 0.25, 0.5); 

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

scene.add(new THREE.AmbientLight(0xffffff, 1.8));
const sunLight = new THREE.DirectionalLight(0xffffff, 2.5);
sunLight.position.set(5, 5, 5);
scene.add(sunLight);

const loader = new GLTFLoader();
let cat, rose;

const henryConfig = {
    x: 0, y: 0, z: 0,
    rotationX: 0, rotationY: 0.5, rotationZ: 0,
    scale: 3
};

const roseConfig = {
    x: 0, y: 0.06, z: 0.2,
    rotationX: Math.PI / 2, rotationY: 0, rotationZ: -0.5,
    scale: 3
};

function applyConfigs() {
    if (cat) {
        cat.position.set(henryConfig.x, henryConfig.y, henryConfig.z);
        cat.rotation.set(henryConfig.rotationX, henryConfig.rotationY, henryConfig.rotationZ);
        cat.scale.set(henryConfig.scale, henryConfig.scale, henryConfig.scale);
    }
    if (rose) {
        rose.position.set(roseConfig.x, roseConfig.y, roseConfig.z);
        rose.rotation.set(roseConfig.rotationX, roseConfig.rotationY, roseConfig.rotationZ);
        rose.scale.set(roseConfig.scale, roseConfig.scale, roseConfig.scale);
    }
}

// Lade-Logik
loader.load("henry.glb", (catGltf) => {
    cat = catGltf.scene;
    scene.add(cat);

    loader.load("rose_pink.glb", (roseGltf) => {
        rose = roseGltf.scene;
        rose.traverse((child) => {
            if (child.isMesh && child.morphTargetInfluences) {
                child.morphTargetInfluences[0] = 1; // Rose offen
            }
        });
        
        cat.add(rose); 
        applyConfigs();
        
        // --- START DER KAMERA-ANIMATION ---
        startCameraAnimation();
        
        animate();
    });
});

function startCameraAnimation() {
    // GSAP Animation: Von nah (1.5) zu fern (8)
    gsap.to(camera.position, {
        z: 7,           // Ziel-Zoom
        y: 1.5,         // Ziel-Höhe
        duration: 4,    // Dauer in Sekunden
        delay: 0.5,     // Kurze Pause am Anfang
        ease: "power2.inOut" // Sanftes Anfahren und Abbremsen
    });
}

function animate() {
    requestAnimationFrame(animate);
    renderer.render(scene, camera);
}

window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});