import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import {
  SatelliteTrack,
  InvestigationMarker,
  PRESEEDED_SATELLITES,
  PRESEEDED_INVESTIGATIONS,
} from "../state/useArchenStore";

interface PlanetaryStageProps {
  selectedSat: SatelliteTrack | null;
  selectedInvestigation: InvestigationMarker | null;
  cameraMode: "GLOBAL" | "INTERCEPT_SATELLITE" | "SPECTRAL_DIVE_GROUND";
  timeWarp: number; // 1, 60, 300
  falsificationLens: "OPTICAL" | "SWIR_CH4" | "WIND_VECTORS" | "VERIFICATION_SPLIT";
  onSelectSatellite: (sat: SatelliteTrack) => void;
  onSelectInvestigation: (inv: InvestigationMarker) => void;
  onAltitudeChange: (altKm: number) => void;
}

export const PlanetaryStage: React.FC<PlanetaryStageProps> = ({
  selectedSat,
  selectedInvestigation,
  cameraMode,
  timeWarp,
  falsificationLens,
  onSelectSatellite,
  onSelectInvestigation,
  onAltitudeChange,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);

  // References to keep across re-renders
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const earthGroupRef = useRef<THREE.Group | null>(null);
  const cloudsMeshRef = useRef<THREE.Mesh | null>(null);
  const satellitesGroupRef = useRef<THREE.Group | null>(null);
  const markersGroupRef = useRef<THREE.Group | null>(null);
  const groundPlumeGroupRef = useRef<THREE.Group | null>(null);
  const plumeParticlesRef = useRef<THREE.Points | null>(null);
  const groundQuadRef = useRef<THREE.Mesh | null>(null);
  const sensorFrustumRef = useRef<THREE.Mesh | null>(null);

  // Camera animation target values
  const targetCamPos = useRef(new THREE.Vector3(0, 40, 260));
  const targetLookAt = useRef(new THREE.Vector3(0, 0, 0));
  const currentLookAt = useRef(new THREE.Vector3(0, 0, 0));
  const cameraModeRef = useRef(cameraMode);
  const timeWarpRef = useRef(timeWarp);

  useEffect(() => {
    cameraModeRef.current = cameraMode;
  }, [cameraMode]);

  useEffect(() => {
    timeWarpRef.current = timeWarp;
  }, [timeWarp]);

  const EARTH_RADIUS = 100;

  // Lat/Lon to Vector3 conversion
  const latLonToVector3 = (lat: number, lon: number, radius = EARTH_RADIUS) => {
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

    // 1. Scene & Deep Space Vacuum
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x030508);
    sceneRef.current = scene;

    // 2. Camera Setup
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 4000);
    camera.position.set(0, 50, 270);
    cameraRef.current = camera;

    // 3. Renderer with High Dynamic Range & Color Management
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    mountRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 4. Directional Sun Light (defines solar terminator)
    const sunLight = new THREE.DirectionalLight(0xffffff, 2.4);
    sunLight.position.set(160, 60, 200);
    scene.add(sunLight);

    const ambientLight = new THREE.AmbientLight(0x060b14, 0.4);
    scene.add(ambientLight);

    // =========================================================================
    // LAYER 1: Photorealistic PBR Earth & Atmosphere
    // =========================================================================
    const earthGroup = new THREE.Group();
    scene.add(earthGroup);
    earthGroupRef.current = earthGroup;

    // Earth Surface Sphere with custom Day/Night Terminator & Ocean Specular Shader using NASA Blue Marble
    const texLoader = new THREE.TextureLoader();
    const dayTex = texLoader.load("/assets/generated/earth-blue-marble-2048.jpg");
    const nightTex = texLoader.load("/assets/generated/earth-lights-2048.png");
    const specTex = texLoader.load("/assets/generated/earth-specular-2048.jpg");
    const cloudsTex = texLoader.load("/assets/generated/earth-clouds-1024.png");

    const earthGeo = new THREE.SphereGeometry(EARTH_RADIUS, 128, 128);
    const earthMat = new THREE.ShaderMaterial({
      uniforms: {
        tDay: { value: dayTex },
        tNight: { value: nightTex },
        tSpecular: { value: specTex },
        sunDirection: { value: sunLight.position.clone().normalize() },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vPosition;
        varying vec2 vUv;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D tDay;
        uniform sampler2D tNight;
        uniform sampler2D tSpecular;
        uniform vec3 sunDirection;
        varying vec3 vNormal;
        varying vec3 vPosition;
        varying vec2 vUv;

        void main() {
          vec3 worldNormal = normalize(vNormal);
          vec3 viewDir = normalize(-vPosition);
          float sunDot = dot(worldNormal, sunDirection);

          vec4 dayColor = texture2D(tDay, vUv);
          vec4 nightColor = texture2D(tNight, vUv);
          float specFactor = texture2D(tSpecular, vUv).r;

          // Day twilight transition
          float dayFactor = smoothstep(-0.15, 0.20, sunDot);

          // Ocean specular highlight (sun glint)
          if (sunDot > 0.0 && specFactor > 0.08) {
            vec3 halfVector = normalize(sunDirection + viewDir);
            float spec = pow(max(dot(worldNormal, halfVector), 0.0), 28.0);
            dayColor.rgb += vec3(0.9, 0.96, 1.0) * spec * specFactor * 1.4;
          }

          // Night city light scatter
          vec3 nightGlow = nightColor.rgb * vec3(1.0, 0.85, 0.6) * 1.8;

          // Combine day & night
          vec3 surface = mix(nightGlow, dayColor.rgb, dayFactor);

          // Atmospheric Rayleigh limb scattering
          float fresnel = 1.0 - max(dot(viewDir, worldNormal), 0.0);
          float limb = pow(fresnel, 3.8) * max(sunDot * 0.6 + 0.4, 0.2);
          vec3 atmosphereColor = vec3(0.48, 0.77, 0.98);
          vec3 finalColor = mix(surface, atmosphereColor, limb * 0.85);

          gl_FragColor = vec4(finalColor, 1.0);
        }
      `,
    });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    earthGroup.add(earthMesh);

    // Cloud Layer Sphere (Semi-transparent authentic NASA cloud texture)
    const cloudsGeo = new THREE.SphereGeometry(EARTH_RADIUS + 0.5, 96, 96);
    const cloudsMat = new THREE.MeshBasicMaterial({
      map: cloudsTex,
      transparent: true,
      opacity: 0.4,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const cloudsMesh = new THREE.Mesh(cloudsGeo, cloudsMat);
    earthGroup.add(cloudsMesh);
    cloudsMeshRef.current = cloudsMesh;

    // Rayleigh Atmospheric Scattering Outer Halo
    const haloGeo = new THREE.SphereGeometry(EARTH_RADIUS + 3.8, 64, 64);
    const haloMat = new THREE.ShaderMaterial({
      uniforms: {
        glowColor: { value: new THREE.Color(0x7cc4fa) },
      },
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 glowColor;
        varying vec3 vNormal;
        void main() {
          float intensity = pow(0.72 - dot(vNormal, vec3(0, 0, 1.0)), 3.2);
          gl_FragColor = vec4(glowColor, intensity * 0.65);
        }
      `,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      transparent: true,
    });
    const haloMesh = new THREE.Mesh(haloGeo, haloMat);
    scene.add(haloMesh);

    // =========================================================================
    // LAYER 2: Real-time Satellite Fleet & Orbital Splines
    // =========================================================================
    const satellitesGroup = new THREE.Group();
    scene.add(satellitesGroup);
    satellitesGroupRef.current = satellitesGroup;

    PRESEEDED_SATELLITES.forEach((sat) => {
      // 3D Orbital Spline Curve around Earth
      const orbitPoints: THREE.Vector3[] = [];
      const orbitRadius = EARTH_RADIUS + (sat.altitudeKm / 824) * 8.5;
      const incRad = THREE.MathUtils.degToRad(sat.inclinationDeg);

      for (let i = 0; i <= 96; i++) {
        const u = (i / 96) * Math.PI * 2;
        const x = Math.cos(u) * orbitRadius;
        const y = Math.sin(u) * Math.sin(incRad) * orbitRadius;
        const z = Math.sin(u) * Math.cos(incRad) * orbitRadius;
        orbitPoints.push(new THREE.Vector3(x, y, z));
      }
      const orbitGeo = new THREE.BufferGeometry().setFromPoints(orbitPoints);
      const orbitLine = new THREE.Line(
        orbitGeo,
        new THREE.LineBasicMaterial({
          color: 0x7cc4fa,
          transparent: true,
          opacity: 0.35,
        })
      );
      satellitesGroup.add(orbitLine);

      // Satellite 3D Marker Body
      const satMarker = new THREE.Group();
      satMarker.name = sat.id;

      // Center gold foil bus
      const busGeo = new THREE.BoxGeometry(0.8, 0.8, 1.4);
      const busMat = new THREE.MeshStandardMaterial({ color: 0xffd700, roughness: 0.2, metalness: 0.8 });
      const bus = new THREE.Mesh(busGeo, busMat);
      satMarker.add(bus);

      // Solar Wings
      const wingGeo = new THREE.BoxGeometry(3.6, 0.05, 0.7);
      const wingMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.3, metalness: 0.5 });
      const wings = new THREE.Mesh(wingGeo, wingMat);
      satMarker.add(wings);

      // Outer Beacon Ring
      const beaconRing = new THREE.Mesh(
        new THREE.RingGeometry(1.6, 2.0, 24),
        new THREE.MeshBasicMaterial({ color: 0x7cc4fa, side: THREE.DoubleSide, transparent: true, opacity: 0.8 })
      );
      satMarker.add(beaconRing);

      satMarker.position.copy(orbitPoints[0]);
      satellitesGroup.add(satMarker);
    });

    // Sensor Frustum (Viewing Cone for Stage 2 Intercept)
    const frustumGeo = new THREE.ConeGeometry(8, 18, 4, 1, true);
    const frustumMat = new THREE.MeshBasicMaterial({
      color: 0x7cc4fa,
      wireframe: true,
      transparent: true,
      opacity: 0.25,
    });
    const sensorFrustum = new THREE.Mesh(frustumGeo, frustumMat);
    sensorFrustum.visible = false;
    scene.add(sensorFrustum);
    sensorFrustumRef.current = sensorFrustum;

    // =========================================================================
    // LAYER 3: 8 Global Methane Investigation Markers
    // =========================================================================
    const markersGroup = new THREE.Group();
    earthGroup.add(markersGroup);
    markersGroupRef.current = markersGroup;

    const statusColors: Record<string, number> = {
      ACTIVE_LEAK: 0xff5722,
      MITIGATION_PENDING: 0x38bdf8,
      VERIFIED_RESOLVED: 0x10b981,
      CANDIDATE_ANOMALY: 0xffb020,
    };

    PRESEEDED_INVESTIGATIONS.forEach((inv) => {
      const pos = latLonToVector3(inv.coords[0], inv.coords[1], EARTH_RADIUS + 0.4);
      const invGroup = new THREE.Group();
      invGroup.name = inv.id;
      invGroup.position.copy(pos);
      invGroup.lookAt(pos.clone().multiplyScalar(1.2));

      const col = statusColors[inv.status] || 0xffb020;

      // Vertical Telemetry Stem
      const stemGeo = new THREE.CylinderGeometry(0.12, 0.12, 2.4, 8);
      const stemMat = new THREE.MeshBasicMaterial({ color: col });
      const stem = new THREE.Mesh(stemGeo, stemMat);
      stem.position.set(0, 1.2, 0);
      invGroup.add(stem);

      // Beacon Head Badge
      const headGeo = new THREE.SphereGeometry(0.7, 16, 16);
      const headMat = new THREE.MeshBasicMaterial({ color: col });
      const head = new THREE.Mesh(headGeo, headMat);
      head.position.set(0, 2.4, 0);
      invGroup.add(head);

      // Radar Surface Ripple Ring
      const rippleGeo = new THREE.RingGeometry(1.2, 1.8, 32);
      const rippleMat = new THREE.MeshBasicMaterial({
        color: col,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.7,
      });
      const ripple = new THREE.Mesh(rippleGeo, rippleMat);
      invGroup.add(ripple);

      markersGroup.add(invGroup);
    });

    // =========================================================================
    // LAYER 5: Ground Target & Volumetric Plume (Spectral Dive Target)
    // =========================================================================
    const groundPlumeGroup = new THREE.Group();
    const targetPos = latLonToVector3(43.6532, 51.1601, EARTH_RADIUS + 0.15); // Mangystau
    groundPlumeGroup.position.copy(targetPos);
    groundPlumeGroup.lookAt(targetPos.clone().multiplyScalar(1.2));
    earthGroup.add(groundPlumeGroup);
    groundPlumeGroupRef.current = groundPlumeGroup;

    // High-Resolution Basemap Orthophoto Quad
    const basemapTex = texLoader.load("/assets/generated/basemap-mangystau-optical.webp");
    basemapTex.minFilter = THREE.LinearFilter;
    const groundQuadMat = new THREE.MeshBasicMaterial({
      map: basemapTex,
      transparent: true,
      opacity: 0.0, // Fades in on spectral dive
      depthWrite: false,
    });
    const groundQuad = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), groundQuadMat);
    groundPlumeGroup.add(groundQuad);
    groundQuadRef.current = groundQuad;

    // 3D Volumetric Methane Particle Plume (Advected along 248° wind vector)
    const particleCount = 600;
    const particleGeo = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    const particleColors = new Float32Array(particleCount * 3);

    const rampPalette = [
      new THREE.Color(0x1a1034), // 0: Background
      new THREE.Color(0x5b1a6b), // 1: Low
      new THREE.Color(0xb3345a), // 2: Mid
      new THREE.Color(0xf0702b), // 3: Orange
      new THREE.Color(0xffe27a), // 4: Yellow
      new THREE.Color(0xfff8e1), // 5: Hot white
    ];

    for (let p = 0; p < particleCount; p++) {
      particlePositions[p * 3] = (Math.random() - 0.5) * 0.2;
      particlePositions[p * 3 + 1] = (Math.random() - 0.5) * 0.2;
      particlePositions[p * 3 + 2] = 0.15;

      const c = rampPalette[Math.min(5, Math.floor(Math.random() * 6))];
      particleColors[p * 3] = c.r;
      particleColors[p * 3 + 1] = c.g;
      particleColors[p * 3 + 2] = c.b;
    }
    particleGeo.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
    particleGeo.setAttribute("color", new THREE.BufferAttribute(particleColors, 3));

    const particleMat = new THREE.PointsMaterial({
      size: 0.22,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
    });
    const plumeParticles = new THREE.Points(particleGeo, particleMat);
    groundPlumeGroup.add(plumeParticles);
    plumeParticlesRef.current = plumeParticles;

    // =========================================================================
    // Raycasting for Interactive Satellite & Marker Clicking
    // =========================================================================
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const handleClick = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);

      // Check click on investigations
      const hitMarkers = raycaster.intersectObjects(markersGroup.children, true);
      if (hitMarkers.length > 0) {
        const topObj = hitMarkers[0].object;
        let p: THREE.Object3D | null = topObj;
        while (p && !p.name) p = p.parent;
        if (p && p.name) {
          const inv = PRESEEDED_INVESTIGATIONS.find((i) => i.id === p!.name);
          if (inv) onSelectInvestigation(inv);
          return;
        }
      }

      // Check click on satellites
      const hitSats = raycaster.intersectObjects(satellitesGroup.children, true);
      if (hitSats.length > 0) {
        const topObj = hitSats[0].object;
        let p: THREE.Object3D | null = topObj;
        while (p && !p.name) p = p.parent;
        if (p && p.name) {
          const sat = PRESEEDED_SATELLITES.find((s) => s.id === p!.name);
          if (sat) onSelectSatellite(sat);
          return;
        }
      }
    };

    renderer.domElement.addEventListener("click", handleClick);

    // =========================================================================
    // Animation & Render Loop
    // =========================================================================
    let animId: number;
    let clock = 0;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const currentMode = cameraModeRef.current;
      const currentWarp = timeWarpRef.current;
      clock += 0.016 * currentWarp;

      // 1. Rotate Cloud Layer & Earth Surface slowly in Global / Intercept mode
      if (earthGroupRef.current && currentMode !== "SPECTRAL_DIVE_GROUND") {
        earthGroupRef.current.rotation.y += 0.00015 * currentWarp;
      }
      if (cloudsMeshRef.current && currentMode !== "SPECTRAL_DIVE_GROUND") {
        cloudsMeshRef.current.rotation.y += 0.00035 * currentWarp;
      }

      // Hide 3D marker stems during ground dive so they don't block the facility orthophoto
      if (markersGroupRef.current) {
        markersGroupRef.current.visible = currentMode !== "SPECTRAL_DIVE_GROUND";
      }

      // 2. Propagate Satellites along Orbits
      if (satellitesGroupRef.current) {
        satellitesGroupRef.current.children.forEach((child) => {
          if (child instanceof THREE.Group && child.name) {
            const sat = PRESEEDED_SATELLITES.find((s) => s.id === child.name);
            if (sat) {
              const u = (clock * (1 / sat.orbitPeriodMin) * 2.5 + sat.phaseOffset) % (Math.PI * 2);
              const r = EARTH_RADIUS + (sat.altitudeKm / 824) * 8.5;
              const incRad = THREE.MathUtils.degToRad(sat.inclinationDeg);
              const sx = Math.cos(u) * r;
              const sy = Math.sin(u) * Math.sin(incRad) * r;
              const sz = Math.sin(u) * Math.cos(incRad) * r;
              child.position.set(sx, sy, sz);

              // Update sensor frustum if this is Sentinel-5P in intercept mode
              if (sat.id === "SAT-S5P" && sensorFrustumRef.current && currentMode === "INTERCEPT_SATELLITE") {
                sensorFrustumRef.current.position.set(sx * 0.92, sy * 0.92, sz * 0.92);
                sensorFrustumRef.current.lookAt(0, 0, 0);
                sensorFrustumRef.current.visible = true;
              }
            }
          }
        });
      }

      // 3. Advect 3D Methane Plume Particles (Wind: 248° WSW)
      if (plumeParticlesRef.current && currentMode === "SPECTRAL_DIVE_GROUND") {
        const posAttr = plumeParticlesRef.current.geometry.attributes.position as THREE.BufferAttribute;
        const positions = posAttr.array as Float32Array;

        for (let i = 0; i < particleCount; i++) {
          const idx = i * 3;
          // Drift along 248° vector (dx < 0, dy < 0)
          positions[idx] -= 0.018 + (i % 5) * 0.002;
          positions[idx + 1] -= 0.012 + (i % 7) * 0.002;

          // Reset when boundary reached
          if (positions[idx] < -3.5 || positions[idx + 1] < -3.0) {
            positions[idx] = (Math.random() - 0.5) * 0.15;
            positions[idx + 1] = (Math.random() - 0.5) * 0.15;
          }
        }
        posAttr.needsUpdate = true;
      }

      // 4. Smooth Damped Camera Interpolation (GSAP style ease-out)
      camera.position.lerp(targetCamPos.current, 0.045);
      currentLookAt.current.lerp(targetLookAt.current, 0.045);
      camera.lookAt(currentLookAt.current);

      // Report current altitude to HUD
      const camDist = camera.position.distanceTo(currentLookAt.current);
      const estAlt = Math.max(2.1, (camDist - EARTH_RADIUS) * 65);
      onAltitudeChange(estAlt);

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
      renderer.domElement.removeEventListener("click", handleClick);
      cancelAnimationFrame(animId);
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  // Update Camera Targets based on Camera Mode & Selection
  useEffect(() => {
    if (!groundQuadRef.current || !sensorFrustumRef.current) return;
    const groundMat = groundQuadRef.current.material as THREE.MeshBasicMaterial;

    if (cameraMode === "GLOBAL") {
      if (selectedInvestigation) {
        const targetPos = latLonToVector3(
          selectedInvestigation.coords[0],
          selectedInvestigation.coords[1],
          EARTH_RADIUS * 2.6
        );
        targetCamPos.current.set(targetPos.x, targetPos.y + 20, targetPos.z);
        targetLookAt.current.set(0, 0, 0);
      } else {
        targetCamPos.current.set(0, 45, 270);
        targetLookAt.current.set(0, 0, 0);
      }
      groundMat.opacity = 0.0;
      sensorFrustumRef.current.visible = false;
    } else if (cameraMode === "INTERCEPT_SATELLITE") {
      // Stage 2: Ride Sentinel-5P (or selected satellite) at altitude
      const activeSat = selectedSat || PRESEEDED_SATELLITES[0];
      const orbitRadius = EARTH_RADIUS + (activeSat.altitudeKm / 824) * 8.5;
      const incRad = THREE.MathUtils.degToRad(activeSat.inclinationDeg);
      const u = activeSat.phaseOffset;
      const sx = Math.cos(u) * orbitRadius;
      const sy = Math.sin(u) * Math.sin(incRad) * orbitRadius;
      const sz = Math.sin(u) * Math.cos(incRad) * orbitRadius;

      // Position camera just behind and above satellite
      targetCamPos.current.set(sx * 1.15, sy * 1.15, sz * 1.15);
      targetLookAt.current.set(sx * 0.7, sy * 0.7, sz * 0.7); // Looking down to Earth surface
      groundMat.opacity = 0.15;
    } else if (cameraMode === "SPECTRAL_DIVE_GROUND") {
      // Stage 3 & 4: Deep dive into Mangystau wellhead (or selected investigation)
      const lat = selectedInvestigation ? selectedInvestigation.coords[0] : 43.6532;
      const lon = selectedInvestigation ? selectedInvestigation.coords[1] : 51.1601;
      const targetPos = latLonToVector3(lat, lon, EARTH_RADIUS);
      const normal = targetPos.clone().normalize();
      targetCamPos.current.copy(targetPos).add(normal.multiplyScalar(4.5));
      targetLookAt.current.copy(targetPos);

      // Fade in high-res basemap orthophoto
      groundMat.opacity = 0.95;
      sensorFrustumRef.current.visible = false;
    }
  }, [cameraMode, selectedSat, selectedInvestigation]);

  // Update Falsification Lens Material Properties
  useEffect(() => {
    if (!groundQuadRef.current) return;
    const groundMat = groundQuadRef.current.material as THREE.MeshBasicMaterial;
    const texLoader = new THREE.TextureLoader();

    if (falsificationLens === "OPTICAL") {
      groundMat.map = texLoader.load(
        selectedInvestigation?.basemapImage || "/assets/generated/basemap-mangystau-optical.webp"
      );
    } else if (falsificationLens === "SWIR_CH4") {
      groundMat.map = texLoader.load(
        selectedInvestigation?.activePlumeImage || "/assets/generated/evidence-plume-active.webp"
      );
    } else if (falsificationLens === "VERIFICATION_SPLIT") {
      groundMat.map = texLoader.load(
        selectedInvestigation?.resolvedPlumeImage || "/assets/generated/evidence-plume-resolved.webp"
      );
    }
    groundMat.needsUpdate = true;
  }, [falsificationLens, selectedInvestigation]);

  return (
    <div
      ref={mountRef}
      className="eyes-canvas-container"
      aria-label="3D Living Planetary Telemetry Engine"
    />
  );
};
