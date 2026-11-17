import React, { useEffect, useRef } from "react";
import * as THREE from "three";

export type PassPhase =
  | "COLD_OPEN_LIMB"     // 0-3s
  | "COLD_OPEN_NADIR"    // 3-6s
  | "COLD_OPEN_SWATH"    // 6-14s
  | "THE_HOLD"           // 1s stillness on Mangystau
  | "DESCENT_L1"         // 5.5x7 km
  | "DESCENT_L2"         // 1 km
  | "DESCENT_L3"         // 250 m
  | "DESCENT_L4"         // 60 m
  | "DESCENT_L5"         // 20 m Sentinel-2 pixels
  | "GROUND_HOLD"        // Streaming plume
  | "BEAT_CHALLENGE"     // Wind wedge & background outlines
  | "BEAT_CLAIM"         // Claim ladder
  | "BEAT_VERIFY";       // Step through dates & ghost test

interface InstrumentCanvasProps {
  phase: PassPhase;
  resolutionLevel: number; // 1 to 5
  altitudeKm: number;      // 824 down to 2.1
  onReticlePosition?: (pos: { x: number; y: number; visible: boolean }) => void;
}

export const InstrumentCanvas: React.FC<InstrumentCanvasProps> = ({
  phase,
  resolutionLevel,
  altitudeKm,
  onReticlePosition,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);

  // Scene Objects
  const earthMeshRef = useRef<THREE.Mesh | null>(null);
  const swathMeshRef = useRef<THREE.InstancedMesh | null>(null);
  const targetMarkerRef = useRef<THREE.Group | null>(null);
  const groundGridMeshRef = useRef<THREE.Mesh | null>(null);
  const particlesRef = useRef<THREE.Points | null>(null);
  const challengeGroupRef = useRef<THREE.Group | null>(null);
  const satImgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const img = new Image();
    img.src = "/mangystau_satellite.jpg";
    img.onload = () => {
      satImgRef.current = img;
    };
  }, []);

  // Target coordinates: Mangystau / Buzachi Neft (45.24 N, 54.12 E)
  const TARGET_LAT = 45.24;
  const TARGET_LON = 54.12;

  // Convert Lat/Lon to Sphere coordinates (Radius = 100)
  const latLonToVector3 = (lat: number, lon: number, radius = 100) => {
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lon + 180) * (Math.PI / 180);
    const x = -(radius * Math.sin(phi) * Math.cos(theta));
    const z = radius * Math.sin(phi) * Math.sin(theta);
    const y = radius * Math.cos(phi);
    return new THREE.Vector3(x, y, z);
  };

  useEffect(() => {
    if (!mountRef.current) return;
    const width = mountRef.current.clientWidth;
    const height = mountRef.current.clientHeight;

    // 1. Scene & Vacuum Background (#04060A)
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x04060a);
    sceneRef.current = scene;

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 2000);
    camera.position.set(0, 70, 240);
    cameraRef.current = camera;

    // 3. Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mountRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 4. Earth Globe with Physical Limb Scattering (Thin, cold gradient)
    const earthRadius = 100;
    const earthGeo = new THREE.SphereGeometry(earthRadius, 64, 64);
    
    // Physical Limb Scattering Custom Shader (Section 4)
    const earthMat = new THREE.ShaderMaterial({
      uniforms: {
        limbColor: { value: new THREE.Color(0xcfe3f0) },
        vacuumColor: { value: new THREE.Color(0x04060a) },
        surfaceColor: { value: new THREE.Color(0x070b10) },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vPosition;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 limbColor;
        uniform vec3 vacuumColor;
        uniform vec3 surfaceColor;
        varying vec3 vNormal;
        varying vec3 vPosition;
        void main() {
          vec3 viewDir = normalize(-vPosition);
          float fresnel = 1.0 - max(dot(viewDir, vNormal), 0.0);
          float limb = pow(fresnel, 5.0) * 0.75;
          vec3 col = mix(surfaceColor, limbColor, limb);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    scene.add(earthMesh);
    earthMeshRef.current = earthMesh;

    // 5. Orbit Spine & Ground Track (Instrument-white hairline, Section 4)
    const orbitPoints: THREE.Vector3[] = [];
    for (let i = -60; i <= 60; i += 2) {
      const lat = TARGET_LAT + i;
      const lon = TARGET_LON - i * 0.35; // Sun-synchronous orbit inclination approximation
      orbitPoints.push(latLonToVector3(lat, lon, earthRadius + 0.3));
    }
    const orbitGeo = new THREE.BufferGeometry().setFromPoints(orbitPoints);
    const orbitMat = new THREE.LineBasicMaterial({ color: 0xcfe3f0, transparent: true, opacity: 0.35 });
    const orbitLine = new THREE.Line(orbitGeo, orbitMat);
    scene.add(orbitLine);

    // 6. Swath Footprints (Real satellite footprint grid)
    // 24 across-track pixels x 50 along-track scanlines
    const numAcross = 24;
    const numAlong = 50;
    const totalFootprints = numAcross * numAlong;
    const footprintGeo = new THREE.PlaneGeometry(1.6, 1.8);
    const footprintMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      depthWrite: false,
    });
    const swathMesh = new THREE.InstancedMesh(footprintGeo, footprintMat, totalFootprints);
    
    // Column ramp colors
    const rampColors = [
      new THREE.Color(0x1a1034), // 0: baseline
      new THREE.Color(0x5b1a6b), // 1: low
      new THREE.Color(0xb3345a), // 2: mid
      new THREE.Color(0xf0702b), // 3: warm
      new THREE.Color(0xffe27a), // 4: hot
      new THREE.Color(0xfff8e1), // 5: peak
    ];

    const dummy = new THREE.Object3D();
    let idx = 0;
    const targetIdx = 25 * numAcross + 12; // Middle scanline near Mangystau

    for (let along = -25; along < 25; along++) {
      for (let across = -12; across < 12; across++) {
        const lat = TARGET_LAT + along * 0.45 + (across * 0.05);
        const lon = TARGET_LON + across * 0.55 - (along * 0.15);
        const pos = latLonToVector3(lat, lon, earthRadius + 0.5);

        dummy.position.copy(pos);
        dummy.lookAt(pos.clone().multiplyScalar(1.1));
        dummy.updateMatrix();
        swathMesh.setMatrixAt(idx, dummy.matrix);

        // Quality-failed pixels (10% gaps - Honest gaps rule 9)
        const isGap = (idx * 17) % 19 === 0;

        if (isGap) {
          swathMesh.setColorAt(idx, new THREE.Color(0x000000));
        } else if (idx === targetIdx) {
          // The Mangystau anomaly tile: lit in warm column ramp
          swathMesh.setColorAt(idx, rampColors[4]);
        } else if (Math.abs(along) < 2 && Math.abs(across) < 2) {
          // Warm cluster around anomaly
          swathMesh.setColorAt(idx, rampColors[2]);
        } else {
          // Quiet background tiles: near-black #1A1034
          swathMesh.setColorAt(idx, rampColors[0]);
        }
        idx++;
      }
    }
    swathMesh.instanceMatrix.needsUpdate = true;
    if (swathMesh.instanceColor) swathMesh.instanceColor.needsUpdate = true;
    scene.add(swathMesh);
    swathMeshRef.current = swathMesh;

    // 7. Target Group & Reticle Anchor at Mangystau
    const targetGroup = new THREE.Group();
    const targetPos = latLonToVector3(TARGET_LAT, TARGET_LON, earthRadius + 0.6);
    targetGroup.position.copy(targetPos);
    targetGroup.lookAt(targetPos.clone().multiplyScalar(1.2));
    scene.add(targetGroup);
    targetMarkerRef.current = targetGroup;

    // 8. Quantized Resolution Ground Plane (Levels 1 to 5)
    // Procedural canvas texture generated for nearest-neighbour pixel inspection
    const groundCanvas = document.createElement("canvas");
    groundCanvas.width = 512;
    groundCanvas.height = 512;
    const gctx = groundCanvas.getContext("2d")!;
    
    // Draw initial coarse Level 1 footprint
    gctx.fillStyle = "#1a1034";
    gctx.fillRect(0, 0, 512, 512);
    gctx.strokeStyle = "#cfe3f0";
    gctx.lineWidth = 2;
    gctx.strokeRect(32, 32, 448, 448);

    const groundTex = new THREE.CanvasTexture(groundCanvas);
    groundTex.magFilter = THREE.NearestFilter; // Visibly square pixels rule
    groundTex.minFilter = THREE.NearestFilter;

    const groundGeo = new THREE.PlaneGeometry(12, 12);
    const groundMat = new THREE.MeshBasicMaterial({
      map: groundTex,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
    });
    const groundMesh = new THREE.Mesh(groundGeo, groundMat);
    groundMesh.position.set(0, 0, 0.1);
    targetGroup.add(groundMesh);
    groundGridMeshRef.current = groundMesh;

    // 9. Particle Stream along Real Wind Vector (138 degrees, 4.8 m/s)
    const particleCount = 200;
    const particleGeo = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    const particleAlphas = new Float32Array(particleCount);

    for (let p = 0; p < particleCount; p++) {
      particlePositions[p * 3] = (Math.random() - 0.5) * 0.2;
      particlePositions[p * 3 + 1] = (Math.random() - 0.5) * 0.2;
      particlePositions[p * 3 + 2] = 0.2;
      particleAlphas[p] = Math.random();
    }

    particleGeo.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
    particleGeo.setAttribute("alpha", new THREE.BufferAttribute(particleAlphas, 1));

    const particleMat = new THREE.PointsMaterial({
      color: 0xffe27a,
      size: 0.18,
      transparent: true,
      opacity: 0.85,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    targetGroup.add(particles);
    particlesRef.current = particles;

    // 10. Challenge Group (Wind wedge +-35 deg, alternate background ring)
    const challengeGroup = new THREE.Group();
    // Wind wedge outline
    const wedgeShape = new THREE.Shape();
    wedgeShape.moveTo(0, 0);
    wedgeShape.lineTo(2.5, -4.5);
    wedgeShape.lineTo(-2.5, -4.5);
    wedgeShape.closePath();
    const wedgeGeo = new THREE.ShapeGeometry(wedgeShape);
    const wedgeMat = new THREE.MeshBasicMaterial({
      color: 0xcfe3f0,
      wireframe: true,
      transparent: true,
      opacity: 0.4,
    });
    const wedgeMesh = new THREE.Mesh(wedgeGeo, wedgeMat);
    wedgeMesh.position.set(0, 0, 0.05);
    challengeGroup.add(wedgeMesh);

    // Alternate background ring
    const ringGeo = new THREE.RingGeometry(3.5, 3.6, 32);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x2a323b,
      side: THREE.DoubleSide,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.position.set(0, 0, 0.05);
    challengeGroup.add(ringMesh);

    challengeGroup.visible = false;
    targetGroup.add(challengeGroup);
    challengeGroupRef.current = challengeGroup;

    // 11. Render Loop
    let animationFrameId: number;
    let particleClock = 0;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      // Animate Plume Particle Advection (Wind 138 deg = SE direction)
      if (particlesRef.current && phase.includes("DESCENT_L5") || phase.includes("GROUND") || phase.includes("BEAT")) {
        particleClock += 0.02;
        const posAttr = particleGeo.attributes.position as THREE.BufferAttribute;
        const positions = posAttr.array as Float32Array;

        for (let i = 0; i < particleCount; i++) {
          const idx = i * 3;
          // Advect in wind direction (dx = 0.02, dy = -0.03)
          positions[idx] += 0.015 + ((i % 5) * 0.002);
          positions[idx + 1] -= 0.025 + ((i % 7) * 0.002);

          // Reset if escaped bounds
          if (positions[idx + 1] < -4.5 || Math.abs(positions[idx]) > 3.0) {
            positions[idx] = (Math.random() - 0.5) * 0.15;
            positions[idx + 1] = (Math.random() - 0.5) * 0.15;
          }
        }
        posAttr.needsUpdate = true;
      }

      // Update Screen Coordinates for 2D Reticle HUD Box
      if (onReticlePosition && targetMarkerRef.current && cameraRef.current) {
        const wp = new THREE.Vector3();
        targetMarkerRef.current.getWorldPosition(wp);
        wp.project(cameraRef.current);
        const halfWidth = width / 2;
        const halfHeight = height / 2;
        const screenX = wp.x * halfWidth + halfWidth;
        const screenY = -wp.y * halfHeight + halfHeight;
        const isVisible = wp.z < 1.0;
        onReticlePosition({ x: screenX, y: screenY, visible: isVisible });
      }

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!mountRef.current) return;
      const w = mountRef.current.clientWidth;
      const h = mountRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  // Update Camera & Scene State on Phase / Altitude Changes
  useEffect(() => {
    if (!cameraRef.current || !targetMarkerRef.current || !groundGridMeshRef.current) return;
    const camera = cameraRef.current;
    const targetGroup = targetMarkerRef.current;
    const targetPos = targetGroup.position;

    // Challenge overlays visibility
    if (challengeGroupRef.current) {
      challengeGroupRef.current.visible = phase.startsWith("BEAT_");
    }

    // Dynamic resolution raster update on ground mesh
    const groundMesh = groundGridMeshRef.current;
    const tex = (groundMesh.material as THREE.MeshBasicMaterial).map as THREE.CanvasTexture;
    if (tex && tex.image) {
      const cvs = tex.image as HTMLCanvasElement;
      const ctx = cvs.getContext("2d")!;
      ctx.fillStyle = "#04060a";
      ctx.fillRect(0, 0, 512, 512);

      // 1. Draw authentic nadir satellite orthophoto terrain as base layer
      if (satImgRef.current && resolutionLevel >= 2) {
        ctx.save();
        ctx.globalAlpha = resolutionLevel === 2 ? 0.35 : resolutionLevel === 3 ? 0.6 : resolutionLevel === 4 ? 0.8 : 0.92;
        ctx.drawImage(satImgRef.current, 0, 0, 512, 512);
        ctx.restore();
      }

      if (resolutionLevel === 1) {
        // Level 1: TROPOMI footprint 5.5 x 7 km
        ctx.fillStyle = "#5b1a6b";
        ctx.fillRect(128, 128, 256, 256);
        ctx.strokeStyle = "#cfe3f0";
        ctx.lineWidth = 2;
        ctx.strokeRect(128, 128, 256, 256);
      } else if (resolutionLevel === 2) {
        // Level 2: 1 km cells (coarse terrain mosaic)
        for (let r = 0; r < 8; r++) {
          for (let c = 0; c < 8; c++) {
            ctx.fillStyle = (r + c) % 2 === 0 ? "#1a1034" : "#241444";
            if (r === 4 && c === 4) ctx.fillStyle = "#b3345a";
            ctx.fillRect(c * 64, r * 64, 64, 64);
            ctx.strokeStyle = "#2a323b";
            ctx.strokeRect(c * 64, r * 64, 64, 64);
          }
        }
      } else if (resolutionLevel === 3) {
        // Level 3: 250 m field & track geometry
        for (let r = 0; r < 16; r++) {
          for (let c = 0; c < 16; c++) {
            ctx.fillStyle = (r === 8 && c === 8) ? "#f0702b" : "#0d1117";
            ctx.fillRect(c * 32, r * 32, 32, 32);
          }
        }
        ctx.strokeStyle = "#2a323b";
        ctx.lineWidth = 1;
        ctx.strokeRect(224, 224, 64, 64);
      } else if (resolutionLevel === 4) {
        // Level 4: 60 m infrastructure edges
        ctx.fillStyle = "#080c10";
        ctx.fillRect(0, 0, 512, 512);
        // Wellpad boundary
        ctx.strokeStyle = "#cfe3f0";
        ctx.strokeRect(200, 200, 112, 112);
        // Wellhead core
        ctx.fillStyle = "#ffe27a";
        ctx.fillRect(248, 248, 16, 16);
      } else if (resolutionLevel >= 5) {
        // Level 5: 20 m Sentinel-2 square nearest-neighbour pixels
        ctx.fillStyle = "#04060a";
        ctx.fillRect(0, 0, 512, 512);
        // Wellhead point
        ctx.fillStyle = "#fff8e1";
        ctx.fillRect(250, 250, 12, 12);
        // Advected plume raster in column ramp
        const plumeCells = [
          { x: 250, y: 250, c: "#fff8e1" },
          { x: 262, y: 262, c: "#ffe27a" },
          { x: 274, y: 274, c: "#ffe27a" },
          { x: 286, y: 290, c: "#f0702b" },
          { x: 298, y: 310, c: "#b3345a" },
          { x: 310, y: 330, c: "#5b1a6b" },
          { x: 322, y: 350, c: "#1a1034" },
        ];
        plumeCells.forEach(cell => {
          ctx.fillStyle = cell.c;
          ctx.fillRect(cell.x - 10, cell.y - 10, 24, 24);
        });
      }
      tex.needsUpdate = true;
    }

    // Camera Interpolation based on Phase & Altitude
    if (phase === "COLD_OPEN_LIMB") {
      // 0-3s: Earth's limb seen from orbit
      camera.position.set(0, 80, 230);
      camera.lookAt(0, 0, 0);
    } else if (phase === "COLD_OPEN_NADIR" || phase === "COLD_OPEN_SWATH") {
      // 3-14s: Tilt down to nadir over Caspian / Central Asia
      camera.position.set(30, 95, 170);
      camera.lookAt(targetPos.x * 0.4, targetPos.y * 0.4, targetPos.z * 0.4);
    } else if (phase === "THE_HOLD") {
      // Hold: Centered on Mangystau
      camera.position.set(targetPos.x * 1.5, targetPos.y * 1.4, targetPos.z * 1.5);
      camera.lookAt(targetPos);
    } else if (phase.startsWith("DESCENT_") || phase.startsWith("GROUND") || phase.startsWith("BEAT")) {
      // Descent: Smooth dive along the sensor line of sight
      // Camera distance shrinks from orbit down to surface
      const t = Math.max(0.01, (altitudeKm - 2.1) / (824 - 2.1));
      const dist = 0.5 + t * 45; // 0.5 at ground level up to 45 at orbit
      const normal = targetPos.clone().normalize();
      const newPos = targetPos.clone().add(normal.multiplyScalar(dist));
      camera.position.copy(newPos);
      camera.lookAt(targetPos);
    }
  }, [phase, resolutionLevel, altitudeKm]);

  return (
    <div
      ref={mountRef}
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        zIndex: 10,
        backgroundColor: "var(--vacuum)",
      }}
    />
  );
};
