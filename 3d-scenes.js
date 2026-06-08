/* 
   ========================================================================
   3D PROCEDURAL SCENES (THREE.JS ENVIRONMENT)
   ========================================================================
   Author: Antigravity AI
   Target: Sriramula Arun Portfolio
   Theme: Humanoid Robot Assistant (MAX AI) + Holographic Cyber Globe
   ========================================================================
*/

// --- GLOBAL POINTER STATE ---
const PointerTracker = {
    x: 0,
    y: 0,
    init() {
        window.addEventListener('mousemove', (e) => {
            this.x = (e.clientX / window.innerWidth) * 2 - 1;
            this.y = -(e.clientY / window.innerHeight) * 2 + 1;
        });
    }
};

// --- Helper: Create a grid matrix canvas texture for AI panels ---
function createGridTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    
    // Transparent base
    ctx.clearRect(0, 0, 128, 128);
    
    // Draw neon cybergrid box
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.4)';
    ctx.lineWidth = 1;
    ctx.strokeRect(10, 10, 108, 108);
    
    // Corner marks
    ctx.fillStyle = '#bd00ff';
    ctx.fillRect(8, 8, 8, 2);
    ctx.fillRect(8, 8, 2, 8);
    
    ctx.fillRect(112, 8, 8, 2);
    ctx.fillRect(118, 8, 2, 8);
    
    ctx.fillRect(8, 118, 8, 2);
    ctx.fillRect(8, 112, 2, 8);
    
    ctx.fillRect(112, 118, 8, 2);
    ctx.fillRect(118, 112, 2, 8);

    // Tech readout mock lines
    ctx.fillStyle = 'rgba(0, 240, 255, 0.3)';
    ctx.fillRect(20, 30, 88, 4);
    ctx.fillRect(20, 45, 60, 3);
    ctx.fillRect(20, 60, 75, 2);
    ctx.fillRect(20, 75, 45, 3);
    ctx.fillRect(20, 90, 80, 2);
    
    const texture = new THREE.CanvasTexture(canvas);
    return texture;
}

// --- 1. HUMAN_AI ROBOT ASSISTANT (MAX AI) ---
class RobotDroneScene {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) return;

        this.width = this.container.clientWidth;
        this.height = this.container.clientHeight;

        // Initialize Scene & Renderer
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(45, this.width / this.height, 0.1, 100);
        this.camera.position.set(0, 0, 7);

        this.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        this.renderer.setSize(this.width, this.height);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.container.appendChild(this.renderer.domElement);

        // Lighting
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.35);
        this.scene.add(ambientLight);

        const cyanDir = new THREE.DirectionalLight(0x00f0ff, 1.2);
        cyanDir.position.set(5, 5, 4);
        this.scene.add(cyanDir);

        const purplePoint = new THREE.PointLight(0xbd00ff, 1.8, 15);
        purplePoint.position.set(-4, -2, 3);
        this.scene.add(purplePoint);

        const whiteSpot = new THREE.SpotLight(0xffffff, 1.0);
        whiteSpot.position.set(0, 8, 2);
        this.scene.add(whiteSpot);

        // Shared Metallic Shader Materials
        this.metalSilver = new THREE.MeshStandardMaterial({
            color: 0xe0e0e0,
            metalness: 0.9,
            roughness: 0.15,
            flatShading: false
        });
        
        this.metalBlack = new THREE.MeshStandardMaterial({
            color: 0x151515,
            metalness: 0.85,
            roughness: 0.3
        });

        this.neonBlueMat = new THREE.MeshBasicMaterial({
            color: 0x00f0ff,
            transparent: true,
            opacity: 0.95
        });

        // Robot Core Assembly
        this.robotGroup = new THREE.Group();
        this.robotGroup.position.set(0, -1.0, 0); // Center robot on screen
        this.buildHumanoidRobot();
        this.scene.add(this.robotGroup);

        // Holographic HUD planes around robot
        this.hudGroup = new THREE.Group();
        this.buildHolograms();
        this.scene.add(this.hudGroup);

        // Floating particles
        this.buildFloatingParticles();

        this.time = 0;
        this.blinkTimer = 0;
        this.isWaving = false;

        this.animate();
        window.addEventListener('resize', () => this.onResize());

        // Attach global scene handler reference for interactions
        window.robotScene = this;
    }

    buildHumanoidRobot() {
        // Torso Group (Core Chassis base)
        this.torsoGroup = new THREE.Group();
        this.robotGroup.add(this.torsoGroup);

        // Torso capsule chest
        const torsoGeo = new THREE.CylinderGeometry(0.6, 0.35, 1.6, 32);
        const torsoMesh = new THREE.Mesh(torsoGeo, this.metalSilver);
        torsoMesh.position.y = 0.8;
        this.torsoGroup.add(torsoMesh);

        // Reactor energy core (blue circular glow on chest)
        const coreGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.1, 16);
        const coreMesh = new THREE.Mesh(coreGeo, this.neonBlueMat);
        coreMesh.rotation.x = Math.PI / 2;
        coreMesh.position.set(0, 1.0, 0.58);
        this.torsoGroup.add(coreMesh);

        // Neck connector
        const neckGeo = new THREE.CylinderGeometry(0.12, 0.15, 0.3, 16);
        const neckMesh = new THREE.Mesh(neckGeo, this.metalBlack);
        neckMesh.position.y = 1.7;
        this.torsoGroup.add(neckMesh);

        // Head assembly
        this.headGroup = new THREE.Group();
        this.headGroup.position.set(0, 2.15, 0); // head position
        this.torsoGroup.add(this.headGroup);

        // Helmet Sphere
        const skullGeo = new THREE.SphereGeometry(0.42, 32, 32);
        const skullMesh = new THREE.Mesh(skullGeo, this.metalSilver);
        this.headGroup.add(skullMesh);

        // Visor/Face Shield
        const visorGeo = new THREE.SphereGeometry(0.43, 32, 32, 0, Math.PI * 2, 0.2, Math.PI / 3);
        const visorMesh = new THREE.Mesh(visorGeo, this.metalBlack);
        visorMesh.position.set(0, 0.05, 0.02);
        this.headGroup.add(visorMesh);

        // Glowing cyan eyes (Blinking mechanism)
        const eyeGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.05, 16);
        
        this.leftEye = new THREE.Mesh(eyeGeo, this.neonBlueMat);
        this.leftEye.rotation.x = Math.PI / 2;
        this.leftEye.position.set(-0.16, 0.08, 0.38);
        this.headGroup.add(this.leftEye);

        this.rightEye = new THREE.Mesh(eyeGeo, this.neonBlueMat);
        this.rightEye.rotation.x = Math.PI / 2;
        this.rightEye.position.set(0.16, 0.08, 0.38);
        this.headGroup.add(this.rightEye);

        // Ear antenna disks
        const earGeo = new THREE.TorusGeometry(0.15, 0.02, 8, 32);
        const leftEar = new THREE.Mesh(earGeo, this.neonBlueMat);
        leftEar.rotation.y = Math.PI / 2;
        leftEar.position.set(-0.43, 0, 0);
        this.headGroup.add(leftEar);

        const rightEar = leftEar.clone();
        rightEar.position.x = 0.43;
        this.headGroup.add(rightEar);

        // Left arm shoulder socket
        const leftShoulderGeo = new THREE.SphereGeometry(0.18, 16, 16);
        const leftShoulder = new THREE.Mesh(leftShoulderGeo, this.metalBlack);
        leftShoulder.position.set(-0.75, 1.4, 0);
        this.torsoGroup.add(leftShoulder);

        // Left arm joints group
        this.leftArmGroup = new THREE.Group();
        this.leftArmGroup.position.set(-0.75, 1.4, 0);
        this.torsoGroup.add(this.leftArmGroup);

        const bicepGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.6, 16);
        const bicepMesh = new THREE.Mesh(bicepGeo, this.metalSilver);
        bicepMesh.position.y = -0.35;
        this.leftArmGroup.add(bicepMesh);

        const elbowGeo = new THREE.SphereGeometry(0.1, 16, 16);
        const leftElbow = new THREE.Mesh(elbowGeo, this.metalBlack);
        leftElbow.position.y = -0.7;
        this.leftArmGroup.add(leftElbow);

        const forearmGeo = new THREE.CylinderGeometry(0.08, 0.07, 0.6, 16);
        const forearmMesh = new THREE.Mesh(forearmGeo, this.metalSilver);
        forearmMesh.position.y = -1.05;
        this.leftArmGroup.add(forearmMesh);

        const handGeo = new THREE.BoxGeometry(0.12, 0.15, 0.06);
        const leftHand = new THREE.Mesh(handGeo, this.metalBlack);
        leftHand.position.y = -1.4;
        this.leftArmGroup.add(leftHand);

        // Right arm pivot (enable waves!)
        this.rightArmGroup = new THREE.Group();
        this.rightArmGroup.position.set(0.75, 1.4, 0);
        this.torsoGroup.add(this.rightArmGroup);

        const rightShoulder = leftShoulder.clone();
        rightShoulder.position.set(0, 0, 0);
        this.rightArmGroup.add(rightShoulder);

        const bicepRight = bicepMesh.clone();
        bicepRight.position.set(0, -0.35, 0);
        this.rightArmGroup.add(bicepRight);

        const elbowRight = leftElbow.clone();
        elbowRight.position.set(0, -0.7, 0);
        this.rightArmGroup.add(elbowRight);

        // Forearm node
        this.forearmRightGroup = new THREE.Group();
        this.forearmRightGroup.position.set(0, -0.7, 0);
        this.rightArmGroup.add(this.forearmRightGroup);

        const forearmRight = forearmMesh.clone();
        forearmRight.position.set(0, -0.35, 0);
        this.forearmRightGroup.add(forearmRight);

        const rightHand = leftHand.clone();
        rightHand.position.set(0, -0.7, 0);
        this.forearmRightGroup.add(rightHand);

        // Left Leg
        const thighGeo = new THREE.CylinderGeometry(0.12, 0.09, 0.9, 16);
        const thighLeft = new THREE.Mesh(thighGeo, this.metalSilver);
        thighLeft.position.set(-0.3, 0.2, 0);
        this.robotGroup.add(thighLeft);

        const kneeLeft = leftElbow.clone();
        kneeLeft.position.set(-0.3, -0.3, 0);
        this.robotGroup.add(kneeLeft);

        const calfGeo = new THREE.CylinderGeometry(0.08, 0.07, 0.9, 16);
        const calfLeft = new THREE.Mesh(calfGeo, this.metalSilver);
        calfLeft.position.set(-0.3, -0.8, 0);
        this.robotGroup.add(calfLeft);

        const footGeo = new THREE.BoxGeometry(0.15, 0.08, 0.28);
        const footLeft = new THREE.Mesh(footGeo, this.metalBlack);
        footLeft.position.set(-0.3, -1.25, 0.08);
        this.robotGroup.add(footLeft);

        // Right Leg
        const thighRight = thighLeft.clone();
        thighRight.position.x = 0.3;
        this.robotGroup.add(thighRight);

        const kneeRight = kneeLeft.clone();
        kneeRight.position.x = 0.3;
        this.robotGroup.add(kneeRight);

        const calfRight = calfLeft.clone();
        calfRight.position.x = 0.3;
        this.robotGroup.add(calfRight);

        const footRight = footLeft.clone();
        footRight.position.x = 0.3;
        this.robotGroup.add(footRight);
    }

    buildHolograms() {
        // Holographic horizontal hud rings
        const ringGeo = new THREE.RingGeometry(1.6, 1.63, 64);
        const ringMat = new THREE.MeshBasicMaterial({
            color: 0x00f0ff,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.18
        });
        this.hudRing1 = new THREE.Mesh(ringGeo, ringMat);
        this.hudRing1.rotation.x = Math.PI / 2;
        this.hudRing1.position.y = 1.0;
        this.hudGroup.add(this.hudRing1);

        const ringGeo2 = new THREE.RingGeometry(1.8, 1.82, 32);
        const ringMat2 = new THREE.MeshBasicMaterial({
            color: 0xbd00ff,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.12
        });
        this.hudRing2 = new THREE.Mesh(ringGeo2, ringMat2);
        this.hudRing2.rotation.x = Math.PI / 2.2;
        this.hudRing2.position.y = 0.8;
        this.hudGroup.add(this.hudRing2);

        // Floating AI Data Panels (Planes with grid textures)
        const panelGeo = new THREE.PlaneGeometry(1.2, 1.2);
        const panelMat = new THREE.MeshBasicMaterial({
            map: createGridTexture(),
            transparent: true,
            opacity: 0.45,
            side: THREE.DoubleSide
        });
        
        this.leftPanel = new THREE.Mesh(panelGeo, panelMat);
        this.leftPanel.position.set(-1.8, 1.2, 0.4);
        this.leftPanel.rotation.y = Math.PI / 6;
        this.hudGroup.add(this.leftPanel);

        this.rightPanel = new THREE.Mesh(panelGeo, panelMat);
        this.rightPanel.position.set(1.8, 0.9, 0.4);
        this.rightPanel.rotation.y = -Math.PI / 6;
        this.hudGroup.add(this.rightPanel);
    }

    buildFloatingParticles() {
        this.particleCount = 50;
        const particleGeo = new THREE.BufferGeometry();
        const positions = new Float32Array(this.particleCount * 3);

        for (let i = 0; i < this.particleCount; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 6; // x
            positions[i * 3 + 1] = (Math.random() - 0.5) * 5 + 0.5; // y
            positions[i * 3 + 2] = (Math.random() - 0.5) * 4; // z
        }

        particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        
        const particleMat = new THREE.PointsMaterial({
            color: 0x00f0ff,
            size: 0.05,
            transparent: true,
            opacity: 0.5
        });

        this.particles = new THREE.Points(particleGeo, particleMat);
        this.scene.add(this.particles);
    }

    onResize() {
        this.width = this.container.clientWidth;
        this.height = this.container.clientHeight;
        this.camera.aspect = this.width / this.height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(this.width, this.height);
    }

    // Triggered on page preloader completion
    waveHand() {
        if (this.isWaving) return;
        this.isWaving = true;

        const waveTl = gsap.timeline({
            onComplete: () => {
                this.isWaving = false;
            }
        });

        // Lift arm up
        waveTl.to(this.rightArmGroup.rotation, { z: -Math.PI * 0.7, x: -Math.PI * 0.2, duration: 0.7, ease: "power2.out" });
        waveTl.to(this.forearmRightGroup.rotation, { z: -Math.PI * 0.3, duration: 0.5 }, "-=0.3");

        // Wave back and forth
        waveTl.to(this.forearmRightGroup.rotation, { x: 0.4, duration: 0.15, yoyo: true, repeat: 5 });

        // Lower arm down to idle pose
        waveTl.to(this.rightArmGroup.rotation, { z: 0, x: 0, duration: 0.8, ease: "power2.inOut" });
        waveTl.to(this.forearmRightGroup.rotation, { z: 0, x: 0, duration: 0.6 }, "-=0.6");
    }

    // Triggered when button elements are hovered in the UI
    toggleHoloHUD(show) {
        const targetOpacity = show ? 0.9 : 0.45;
        const targetScale = show ? 1.2 : 1.0;

        gsap.to([this.leftPanel.material, this.rightPanel.material], {
            opacity: targetOpacity,
            duration: 0.4
        });
        
        gsap.to([this.leftPanel.scale, this.rightPanel.scale], {
            x: targetScale,
            y: targetScale,
            z: targetScale,
            duration: 0.4,
            ease: "back.out(1.7)"
        });
    }

    animate() {
        this.time += 0.02;

        // 1. Natural Breathing Simulation
        const breath = Math.sin(this.time * 2.0);
        this.torsoGroup.position.y = breath * 0.035;
        this.leftArmGroup.rotation.z = Math.sin(this.time * 1.5) * 0.04;
        
        // Idle torso sway
        this.torsoGroup.rotation.y = Math.sin(this.time * 0.6) * 0.05;

        // 2. Head tracking coordinates (Magnetic rotation)
        const targetHeadRotY = PointerTracker.x * 0.45;
        const targetHeadRotX = -PointerTracker.y * 0.35;

        this.headGroup.rotation.y += (targetHeadRotY - this.headGroup.rotation.y) * 0.08;
        this.headGroup.rotation.x += (targetHeadRotX - this.headGroup.rotation.x) * 0.08;

        // 3. Eye blinking logic (blink every ~4 seconds)
        this.blinkTimer++;
        if (this.blinkTimer > 240) {
            this.leftEye.scale.y = 0.01;
            this.rightEye.scale.y = 0.01;
            if (this.blinkTimer > 248) {
                this.leftEye.scale.y = 1;
                this.rightEye.scale.y = 1;
                this.blinkTimer = 0; // reset
            }
        }

        // 4. Orbiting rings and panels rotation
        this.hudRing1.rotation.z += 0.005;
        this.hudRing2.rotation.z -= 0.003;
        
        this.leftPanel.position.y = 1.2 + Math.sin(this.time * 1.2) * 0.08;
        this.rightPanel.position.y = 0.9 + Math.cos(this.time * 1.0) * 0.08;

        // 5. Slowly spin particles
        this.particles.rotation.y += 0.001;

        this.renderer.render(this.scene, this.camera);
        requestAnimationFrame(() => this.animate());
    }
}

// --- 2. PROCEDURAL HOLOGRAPHIC NETWORK GLOBE ---
class CyberGlobeScene {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) return;

        this.width = this.container.clientWidth;
        this.height = this.container.clientHeight;

        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(45, this.width / this.height, 0.1, 100);
        this.camera.position.z = 9;

        this.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        this.renderer.setSize(this.width, this.height);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.container.appendChild(this.renderer.domElement);

        this.globeGroup = new THREE.Group();
        this.buildGlobe();
        this.scene.add(this.globeGroup);

        this.animate();
        window.addEventListener('resize', () => this.onResize());
    }

    buildGlobe() {
        const radius = 3.5;
        
        // 1. Globe wireframe sphere
        const sphereGeo = new THREE.SphereGeometry(radius, 20, 20);
        const sphereMat = new THREE.MeshBasicMaterial({
            color: 0xbd00ff, // Neon Purple
            wireframe: true,
            transparent: true,
            opacity: 0.18
        });
        const sphereMesh = new THREE.Mesh(sphereGeo, sphereMat);
        this.globeGroup.add(sphereMesh);

        // 2. Neon cyan node points
        const pointsGeo = new THREE.SphereGeometry(radius + 0.02, 24, 24);
        const pointsMat = new THREE.PointsMaterial({
            color: 0x00f0ff, // Neon Cyan
            size: 0.05,
            transparent: true,
            opacity: 0.8
        });
        const points = new THREE.Points(pointsGeo, pointsMat);
        this.globeGroup.add(points);

        // 3. Connective Data Arc Lines
        this.lineCount = 15;
        this.linesGroup = new THREE.Group();
        
        for (let i = 0; i < this.lineCount; i++) {
            const lat1 = (Math.random() - 0.5) * Math.PI;
            const lon1 = Math.random() * Math.PI * 2;
            const lat2 = (Math.random() - 0.5) * Math.PI;
            const lon2 = Math.random() * Math.PI * 2;

            const p1 = this.latLonToVector3(lat1, lon1, radius);
            const p2 = this.latLonToVector3(lat2, lon2, radius);

            const curve = new THREE.QuadraticBezierCurve3(
                p1,
                new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.55).multiplyScalar(1.2),
                p2
            );

            const points = curve.getPoints(20);
            const lineGeo = new THREE.BufferGeometry().setFromPoints(points);
            const lineMat = new THREE.LineBasicMaterial({
                color: Math.random() > 0.5 ? 0x00f0ff : 0xbd00ff,
                transparent: true,
                opacity: 0.35
            });

            const line = new THREE.Line(lineGeo, lineMat);
            this.linesGroup.add(line);
        }
        this.globeGroup.add(this.linesGroup);
    }

    latLonToVector3(lat, lon, radius) {
        const phi = (90 - lat) * (Math.PI / 180);
        const theta = (lon + 180) * (Math.PI / 180);

        const x = -(radius * Math.sin(phi) * Math.sin(theta));
        const y = radius * Math.cos(phi);
        const z = radius * Math.sin(phi) * Math.cos(theta);

        return new THREE.Vector3(x, y, z);
    }

    onResize() {
        this.width = this.container.clientWidth;
        this.height = this.container.clientHeight;
        this.camera.aspect = this.width / this.height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(this.width, this.height);
    }

    animate() {
        this.globeGroup.rotation.y += 0.0025;
        this.globeGroup.rotation.x += 0.001;

        const scale = 1 + Math.sin(Date.now() * 0.001) * 0.02;
        this.globeGroup.scale.set(scale, scale, scale);

        this.renderer.render(this.scene, this.camera);
        requestAnimationFrame(() => this.animate());
    }
}

// --- 3. SCENARIO BOOT TRIGGER ---
window.addEventListener('load', () => {
    PointerTracker.init();
    
    // Initialize Robot humanoid assistant Scene
    new RobotDroneScene('robot-canvas-container');
    
    // Initialize Network Cyber Globe
    new CyberGlobeScene('globe-canvas-container');
});
