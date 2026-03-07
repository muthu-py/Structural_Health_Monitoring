import React, { useEffect, useRef } from 'react';
import '../styles/bridge.css';
import { STATUS_COLORS, STATUS_DIM } from '../lib/constants';

const BridgeTwin = ({ nodeStates }) => {
    const mountRef = useRef(null);
    const sceneRef = useRef(null);
    const cameraRef = useRef(null);
    const rendererRef = useRef(null);
    const controlsRef = useRef(null);
    const nodeMeshesRef = useRef([]);
    const deckSegmentsRef = useRef([]);
    const ringsRef = useRef([]);

    useEffect(() => {
        const THREE = window.THREE;
        if (!THREE) return;

        // SCENE
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0xbadaf5);
        scene.fog = new THREE.FogExp2(0xd0e8ff, 0.012);
        sceneRef.current = scene;

        // CAMERA
        const camera = new THREE.PerspectiveCamera(45, mountRef.current.clientWidth / mountRef.current.clientHeight, 0.1, 1000);
        camera.position.set(25, 15, 30);
        cameraRef.current = camera;

        // RENDERER
        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
        renderer.setPixelRatio(window.devicePixelRatio);
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        mountRef.current.appendChild(renderer.domElement);
        rendererRef.current = renderer;

        // ORBIT CONTROLS
        if (THREE.OrbitControls) {
            const controls = new THREE.OrbitControls(camera, renderer.domElement);
            controls.enableDamping = true;
            controls.dampingFactor = 0.05;
            controls.autoRotate = true;
            controls.autoRotateSpeed = 2.0;
            controls.minDistance = 10;
            controls.maxDistance = 60;
            controls.maxPolarAngle = Math.PI / 2.1;
            controlsRef.current = controls;
        }

        // LIGHTING
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
        scene.add(ambientLight);

        const hemiLight = new THREE.HemisphereLight(0x87ceeb, 0xffffff, 0.8);
        hemiLight.position.set(0, 20, 0);
        scene.add(hemiLight);

        const sunLight = new THREE.DirectionalLight(0xfff8e1, 1.8);
        sunLight.position.set(30, 45, 10);
        sunLight.castShadow = true;
        sunLight.shadow.camera.left = -25;
        sunLight.shadow.camera.right = 25;
        sunLight.shadow.camera.top = 25;
        sunLight.shadow.camera.bottom = -25;
        scene.add(sunLight);

        // MATERIALS
        const deckColor = 0x2c3e50;
        const pillarColor = 0x4a5568;
        const pylonColor = 0x3d4f66;
        const cableColor = 0x64748b;
        const railColor = 0x2d3748;
        const concreteColor = 0x94a3b8;

        const standardMat = (color) => new THREE.MeshStandardMaterial({
            color,
            metalness: 0.7,
            roughness: 0.2
        });

        const concreteMat = (color) => new THREE.MeshStandardMaterial({
            color,
            metalness: 0.1,
            roughness: 0.8
        });

        // GRID
        const grid = new THREE.GridHelper(100, 50, 0x93c5fd, 0xbfdbfe);
        grid.position.y = -4.1;
        scene.add(grid);

        // DECK GROUP
        const deckGroup = new THREE.Group();
        scene.add(deckGroup);

        const nodeX = [-11, -7.5, -5, -2.5, 0, 2.5, 5, 11];

        // Calculate 8 deck zones based on node midpoints
        const midpoints = [];
        for (let i = 0; i < nodeX.length - 1; i++) {
            midpoints.push((nodeX[i] + nodeX[i + 1]) / 2);
        }

        // Zone boundaries: start, midpoints, end
        const boundaries = [-11.5, ...midpoints, 11.5];

        // ABUTMENTS
        const abutmentGeom = new THREE.BoxGeometry(2, 6, 6);
        const leftAbutment = new THREE.Mesh(abutmentGeom, concreteMat(concreteColor));
        leftAbutment.position.set(-12, -2.5, 0);
        leftAbutment.receiveShadow = true;
        leftAbutment.castShadow = true;
        scene.add(leftAbutment);

        const rightAbutment = new THREE.Mesh(abutmentGeom, concreteMat(concreteColor));
        rightAbutment.position.set(12, -2.5, 0);
        rightAbutment.receiveShadow = true;
        rightAbutment.castShadow = true;
        scene.add(rightAbutment);

        // DECK SEGMENTS (8 zones, one per sensor)
        for (let i = 0; i < nodeX.length; i++) {
            const leftBoundary = boundaries[i];
            const rightBoundary = boundaries[i + 1];
            const width = rightBoundary - leftBoundary;
            const centerX = (leftBoundary + rightBoundary) / 2;

            const geometry = new THREE.BoxGeometry(width - 0.05, 0.45, 4);
            const material = standardMat(deckColor);
            const segment = new THREE.Mesh(geometry, material);
            segment.position.set(centerX, 0, 0);
            segment.receiveShadow = true;
            deckGroup.add(segment);
            deckSegmentsRef.current.push(segment);

            // Road Markings (Solid Center Line)
            const stripeGeom = new THREE.PlaneGeometry(0.08, width);
            const stripeMat = new THREE.MeshBasicMaterial({ color: 0xffff00, transparent: true, opacity: 0.8 });
            const stripe = new THREE.Mesh(stripeGeom, stripeMat);
            stripe.rotation.x = -Math.PI / 2;
            stripe.rotation.z = Math.PI / 2;
            stripe.position.set(centerX, 0.23, 0);
            deckGroup.add(stripe);
        }

        // RAILS
        const railGeom = new THREE.BoxGeometry(23, 0.05, 0.05);
        const railMat = standardMat(railColor);
        const leftRail = new THREE.Mesh(railGeom, railMat);
        leftRail.position.set(0, 0.45, 1.95);
        deckGroup.add(leftRail);
        const rightRail = new THREE.Mesh(railGeom, railMat);
        rightRail.position.set(0, 0.45, -1.95);
        deckGroup.add(rightRail);

        // Rail Posts
        for (let x = -11.5; x <= 11.5; x += 1.5) {
            const postGeom = new THREE.BoxGeometry(0.04, 0.4, 0.04);
            const postMat = standardMat(railColor);
            const p1 = new THREE.Mesh(postGeom, postMat);
            p1.position.set(x, 0.22, 1.95);
            deckGroup.add(p1);
            const p2 = new THREE.Mesh(postGeom, postMat);
            p2.position.set(x, 0.22, -1.95);
            deckGroup.add(p2);
        }

        // PILLARS
        const pillarGeom = new THREE.CylinderGeometry(0.5, 0.7, 5.5, 24);
        const pillarMat = concreteMat(concreteColor);
        [-5, 0, 5].forEach(x => {
            const pillar = new THREE.Mesh(pillarGeom, pillarMat);
            pillar.position.set(x, -3, 0);
            pillar.castShadow = true;
            scene.add(pillar);
        });

        // PYLONS
        const pylonPos = [-5, 5];
        pylonPos.forEach(x => {
            const leg1 = new THREE.Mesh(new THREE.BoxGeometry(0.7, 15, 0.7), standardMat(pylonColor));
            leg1.position.set(x, 5, 1.8);
            leg1.castShadow = true;
            scene.add(leg1);

            const leg2 = new THREE.Mesh(new THREE.BoxGeometry(0.7, 15, 0.7), standardMat(pylonColor));
            leg2.position.set(x, 5, -1.8);
            leg2.castShadow = true;
            scene.add(leg2);

            const cross = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.8, 3.6), standardMat(pylonColor));
            cross.position.set(x, 10, 0);
            cross.castShadow = true;
            scene.add(cross);

            // CABLES
            const cableMat = new THREE.MeshStandardMaterial({
                color: cableColor,
                metalness: 0.9,
                roughness: 0.1
            });

            const cableTargets = x < 0
                ? [-11, -7.5, -2.5, 0]
                : [0, 2.5, 7.5, 11];

            cableTargets.forEach((tx, j) => {
                const topY = 7 + (j % 4) * 1.8;
                const start1 = new THREE.Vector3(x, topY, 1.8);
                const end1 = new THREE.Vector3(tx, 0.2, 1.8);
                const dist1 = start1.distanceTo(end1);
                const c1 = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, dist1, 8), cableMat);
                c1.position.copy(start1.clone().lerp(end1, 0.5));
                c1.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), end1.clone().sub(start1).normalize());
                scene.add(c1);

                const start2 = new THREE.Vector3(x, topY, -1.8);
                const end2 = new THREE.Vector3(tx, 0.2, -1.8);
                const dist2 = start2.distanceTo(end2);
                const c2 = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, dist2, 8), cableMat);
                c2.position.copy(start2.clone().lerp(end2, 0.5));
                c2.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), end2.clone().sub(start2).normalize());
                scene.add(c2);
            });
        });

        // WATER
        const waterGeom = new THREE.PlaneGeometry(250, 250);
        const waterMat = new THREE.MeshStandardMaterial({
            color: 0x1e88e5,
            metalness: 0.8,
            roughness: 0.1,
            transparent: true,
            opacity: 0.85
        });
        const water = new THREE.Mesh(waterGeom, waterMat);
        water.rotation.x = -Math.PI / 2;
        water.position.y = -4.5;
        water.receiveShadow = true;
        scene.add(water);

        // NODE SPHERES
        nodeX.forEach((x, i) => {
            const g = new THREE.Group();
            g.position.set(x, 0.65, 0);
            scene.add(g);

            const baseGeom = new THREE.BoxGeometry(0.2, 0.1, 0.2);
            const baseMat = standardMat(0x18181b);
            const base = new THREE.Mesh(baseGeom, baseMat);
            base.position.y = -0.4;
            g.add(base);

            const sphere = new THREE.Mesh(
                new THREE.SphereGeometry(0.18, 16, 16),
                new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x14532d, emissiveIntensity: 0.5 })
            );
            sphere.castShadow = true;
            g.add(sphere);
            nodeMeshesRef.current.push(sphere);

            const ring = new THREE.Mesh(
                new THREE.TorusGeometry(0.35, 0.02, 8, 32),
                new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.8 })
            );
            ring.rotation.x = Math.PI / 2;
            ring.visible = false;
            g.add(ring);
            ringsRef.current.push(ring);
        });

        // ANIMATION
        const animate = () => {
            requestAnimationFrame(animate);

            if (controlsRef.current) {
                controlsRef.current.update();
            }

            ringsRef.current.forEach((r) => { if (r.visible) r.rotation.z += 0.05; });

            // Localized Deck Coloring: Each segment corresponds to one sensor
            deckSegmentsRef.current.forEach((seg, i) => {
                const state = nodeStates[i]; // Direct mapping to the specific sensor
                let target = new THREE.Color(0x2c3e50); // Default healthy
                if (state === 1) target = new THREE.Color(0x451a03); // Warning (Amber)
                if (state === 2) target = new THREE.Color(0x450a0a); // Critical (Red)
                seg.material.color.lerp(target, 0.05);
            });

            renderer.render(scene, camera);
        };
        animate();

        const resize = () => {
            if (!mountRef.current) return;
            camera.aspect = mountRef.current.clientWidth / mountRef.current.clientHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
        };
        window.addEventListener('resize', resize);
        return () => {
            window.removeEventListener('resize', resize);
            if (mountRef.current) mountRef.current.removeChild(renderer.domElement);
        };
    }, []);

    useEffect(() => {
        nodeMeshesRef.current.forEach((sphere, i) => {
            const state = nodeStates[i];
            const colors = [0x22c55e, 0xf59e0b, 0xef4444];
            sphere.material.color.setHex(colors[state]);
            sphere.material.emissive.setHex(colors[state]);
            if (ringsRef.current[i]) ringsRef.current[i].visible = (state === 2);
        });
    }, [nodeStates]);

    return <div ref={mountRef} className="bridge-container" />;
};

export default BridgeTwin;
