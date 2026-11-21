import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import * as satellite from "satellite.js";
import { useArchenStore } from "../state/useArchenStore";

interface PlanetaryStageProps {
  onGlobeClickCoords?: (lat: number, lon: number) => void;
}

export const PlanetaryStage: React.FC<PlanetaryStageProps> = ({ onGlobeClickCoords }) => {
  const mountRef = useRef<HTMLDivElement>(null);

  // Store bindings
  const cases = useArchenStore((s) => s.cases);
  const selectedCaseId = useArchenStore((s) => s.selectedCaseId);
  const selectCase = useArchenStore((s) => s.selectCase);
  const satellites = useArchenStore((s) => s.satellites);
  const selectedSatelliteId = useArchenStore((s) => s.selectedSatelliteId);
  const showClouds = useArchenStore((s) => s.showClouds);
  const showOrbits = useArchenStore((s) => s.showOrbits);
  const simulationTimeOffsetSec = useArchenStore((s) => s.simulationTimeOffsetSec);
  const timeWarpMultiplier = useArchenStore((s) => s.timeWarpMultiplier);
  const setAltitude = useArchenStore((s) => s.setAltitude);

  // Three.js Scene References
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const earthMeshRef = useRef<THREE.Mesh | null>(null);
  const cloudsMeshRef = useRef<THREE.Mesh | null>(null);
  const orbitsGroupRef = useRef<THREE.Group | null>(null);
  const satellitesGroupRef = useRef<THREE.Group | null>(null);
  const markersGroupRef = useRef<THREE.Group | null>(null);
  const groundQuadGroupRef = useRef<THREE.Group | null>(null);

  // Camera Target Interpolation
  const currentCamPos = useRef(new THREE.Vector3(0, 10, 34));
  const targetCamPos = useRef(new THREE.Vector3(0, 10, 34));
  const currentLookAt = useRef(new THREE.Vector3(0, 0, 0));
  const targetLookAt = useRef(new THREE.Vector3(0, 0, 0));

  // Mouse Interaction State
  const isDragging = useRef(false);
  const previousMousePosition = useRef({ x: 0, y: 0 });
  const globeSpherical = useRef(new THREE.Spherical(34.0, Math.PI / 2.3, 0));

  const EARTH_R = 10.0;

  // Lat/Lon to 3D Cartesian coordinates on sphere matching NASA equirectangular UV mapping
  const latLonToVector3 = (lat: number, lon: number, radius = EARTH_R) => {
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lon + 180) * (Math.PI / 180);
    const x = -(radius * Math.sin(phi) * Math.cos(theta));
    const z = radius * Math.sin(phi) * Math.sin(theta);
    const y = radius * Math.cos(phi);
    return new THREE.Vector3(x, y, z);
  };

  // Convert 3D point on Earth to Lat/Lon
  const vector3ToLatLon = (vec: THREE.Vector3): [number, number] => {
    const norm = vec.clone().normalize();
    const lat = 90 - Math.acos(norm.y) * (180 / Math.PI);
    let lon = Math.atan2(norm.z, -norm.x) * (180 / Math.PI) - 180;
    while (lon < -180) lon += 360;
    while (lon > 180) lon -= 360;
    return [Math.round(lat * 1000) / 1000, Math.round(lon * 1000) / 1000];
  };

  // Update camera target when selected case changes
  useEffect(() => {
    if (selectedCaseId) {
      const activeCase = cases.find((c) => c.case_id === selectedCaseId);
      if (activeCase) {
        const surfacePos = latLonToVector3(activeCase.lat, activeCase.lon, EARTH_R);
        // Telephoto framing altitude: 23.0 units for clear, unoccluded view of Earth
        const camPos = latLonToVector3(activeCase.lat, activeCase.lon, 23.0);
        targetCamPos.current.copy(camPos);
        targetLookAt.current.copy(surfacePos.clone().multiplyScalar(0.35));
        globeSpherical.current.setFromVector3(camPos);
      }
    }
  }, [selectedCaseId, cases]);

  // Update camera target when satellite is selected
  useEffect(() => {
    if (selectedSatelliteId) {
      const sat = satellites.find(
        (s) => s.norad_id.toString() === selectedSatelliteId || s.code === selectedSatelliteId
      );
      if (sat) {
        const satPos = latLonToVector3(sat.lat, sat.lon, EARTH_R + (sat.alt_km / 6378.137) * EARTH_R);
        const camPos = satPos.clone().normalize().multiplyScalar(satPos.length() + 6.0);
        targetCamPos.current.copy(camPos);
        targetLookAt.current.copy(satPos);
        globeSpherical.current.setFromVector3(camPos);
      }
    }
  }, [selectedSatelliteId, satellites]);

  // Update cloud visibility
  useEffect(() => {
    if (cloudsMeshRef.current) {
      const mat = cloudsMeshRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = showClouds ? 0.35 : 0.0;
    }
  }, [showClouds]);

  // Primary Three.js Mounting & Animation Loop
  useEffect(() => {
    if (!mountRef.current) return;
    const container = mountRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    // 1. Scene & Deep Space Background
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x020408);
    sceneRef.current = scene;

    // 2. Telephoto Perspective Camera (fov: 30, distance: 34 for NASA Eyes look)
    const camera = new THREE.PerspectiveCamera(30, width / height, 0.1, 1000);
    camera.position.set(0, 10, 34);
    cameraRef.current = camera;

    // 3. WebGL Renderer with HDR Tone Mapping and preserved drawing buffer for capture
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
      preserveDrawingBuffer: true,
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 4. Directional Sun & Ambient Lighting
    const sunLight = new THREE.DirectionalLight(0xffffff, 2.6);
    sunLight.position.set(120, 40, 100);
    scene.add(sunLight);

    const ambientLight = new THREE.AmbientLight(0x182438, 0.55);
    scene.add(ambientLight);

    // 5. Authentic NASA Blue Marble Earth Shader Sphere (R = 10.0)
    const texLoader = new THREE.TextureLoader();
    const dayTex = texLoader.load("/assets/generated/earth-blue-marble-2048.jpg");
    dayTex.colorSpace = THREE.SRGBColorSpace;
    dayTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

    const nightTex = texLoader.load("/assets/generated/earth-lights-2048.png");
    nightTex.colorSpace = THREE.SRGBColorSpace;

    const specTex = texLoader.load("/assets/generated/earth-specular-2048.jpg");

    const cloudsTex = texLoader.load("/assets/generated/earth-clouds-1024.png");
    cloudsTex.colorSpace = THREE.SRGBColorSpace;

    const earthGeo = new THREE.SphereGeometry(EARTH_R, 96, 96);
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
          if (sunDot > 0.0 && specFactor > 0.05) {
            vec3 halfVector = normalize(sunDirection + viewDir);
            float spec = pow(max(dot(worldNormal, halfVector), 0.0), 32.0);
            dayColor.rgb += vec3(0.9, 0.96, 1.0) * spec * specFactor * 1.5;
          }

          // Night city light scatter
          vec3 nightGlow = nightColor.rgb * vec3(1.0, 0.85, 0.6) * 2.2;

          // Combine day & night
          vec3 surface = mix(nightGlow, dayColor.rgb, dayFactor);

          // Atmospheric Rayleigh limb scattering
          float fresnel = 1.0 - max(dot(viewDir, worldNormal), 0.0);
          float limb = pow(fresnel, 3.8) * max(sunDot * 0.6 + 0.4, 0.25);
          vec3 atmosphereColor = vec3(0.48, 0.77, 0.98);
          vec3 finalColor = mix(surface, atmosphereColor, limb * 0.85);

          gl_FragColor = vec4(finalColor, 1.0);
        }
      `,
    });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    scene.add(earthMesh);
    earthMeshRef.current = earthMesh;

    // 6. Atmospheric Rayleigh Outer Halo (radius: 10.35)
    const haloGeo = new THREE.SphereGeometry(EARTH_R * 1.035, 64, 64);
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
          gl_FragColor = vec4(glowColor, intensity * 0.75);
        }
      `,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      transparent: true,
    });
    const haloMesh = new THREE.Mesh(haloGeo, haloMat);
    scene.add(haloMesh);

    // 7. Cloud Layer Sphere (radius: 10.05)
    const cloudGeo = new THREE.SphereGeometry(EARTH_R * 1.005, 64, 64);
    const cloudMat = new THREE.MeshBasicMaterial({
      map: cloudsTex,
      transparent: true,
      opacity: showClouds ? 0.35 : 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
    cloudsMeshRef.current = cloudMesh;
    scene.add(cloudMesh);

    // 8. Ground Quad Group for Focused Case High-Res Orthophoto
    const groundQuadGroup = new THREE.Group();
    groundQuadGroupRef.current = groundQuadGroup;
    scene.add(groundQuadGroup);

    // 9. Groups for Orbits, Satellites, and Case Markers
    const orbitsGroup = new THREE.Group();
    orbitsGroupRef.current = orbitsGroup;
    scene.add(orbitsGroup);

    const satellitesGroup = new THREE.Group();
    satellitesGroupRef.current = satellitesGroup;
    scene.add(satellitesGroup);

    const markersGroup = new THREE.Group();
    markersGroupRef.current = markersGroup;
    scene.add(markersGroup);

    // 10. Mouse Drag Event Handlers for Free Globe Rotation
    const handleMouseDown = (e: MouseEvent) => {
      isDragging.current = true;
      previousMousePosition.current = { x: e.clientX, y: e.clientY };
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging.current) return;
      const deltaX = e.clientX - previousMousePosition.current.x;
      const deltaY = e.clientY - previousMousePosition.current.y;
      previousMousePosition.current = { x: e.clientX, y: e.clientY };

      globeSpherical.current.theta -= deltaX * 0.005;
      globeSpherical.current.phi = Math.max(0.1, Math.min(Math.PI - 0.1, globeSpherical.current.phi - deltaY * 0.005));

      targetCamPos.current.setFromSpherical(globeSpherical.current);
      targetLookAt.current.set(0, 0, 0);
    };

    const handleMouseUp = () => {
      isDragging.current = false;
    };

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      globeSpherical.current.radius = Math.max(13.0, Math.min(65.0, globeSpherical.current.radius + e.deltaY * 0.03));
      targetCamPos.current.setFromSpherical(globeSpherical.current);
    };

    // Raycast on Click to Select Case Marker or Click Globe
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const handleClick = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);

      // Check case markers first
      if (markersGroupRef.current) {
        const markerHits = raycaster.intersectObjects(markersGroupRef.current.children, true);
        if (markerHits.length > 0) {
          const hitObj = markerHits[0].object;
          const caseId = (hitObj as any).userData?.caseId || (hitObj.parent as any)?.userData?.caseId;
          if (caseId) {
            selectCase(caseId);
            return;
          }
        }
      }

      // Check globe intersection for coordinate picking
      const globeHits = raycaster.intersectObject(earthMesh);
      if (globeHits.length > 0) {
        const hitPoint = globeHits[0].point;
        const [lat, lon] = vector3ToLatLon(hitPoint);
        if (onGlobeClickCoords) {
          onGlobeClickCoords(lat, lon);
        }
      }
    };

    const domEl = renderer.domElement;
    domEl.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    domEl.addEventListener("wheel", handleWheel, { passive: false });
    domEl.addEventListener("click", handleClick);

    // 11. Animation Loop with Subtle Idle Rotation
    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      clock.getDelta();

      // Idle auto-rotation when user is not dragging and no specific case is selected
      if (!isDragging.current && !selectedCaseId) {
        globeSpherical.current.theta += 0.0006 * (timeWarpMultiplier === 300 ? 5 : timeWarpMultiplier === 60 ? 2 : 1);
        targetCamPos.current.setFromSpherical(globeSpherical.current);
      }

      // Subtle atmospheric cloud drift
      if (cloudsMeshRef.current && showClouds) {
        cloudsMeshRef.current.rotation.y += 0.0001;
      }

      // Damped camera movement (0.08 smoothing)
      currentCamPos.current.lerp(targetCamPos.current, 0.08);
      currentLookAt.current.lerp(targetLookAt.current, 0.08);

      camera.position.copy(currentCamPos.current);
      camera.lookAt(currentLookAt.current);

      // Altitude readout for header
      const dist = camera.position.length();
      const altKm = ((dist - EARTH_R) / EARTH_R) * 6378.137;
      setAltitude(Math.max(10, Math.round(altKm)));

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
      cancelAnimationFrame(animId);
      domEl.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
      domEl.removeEventListener("wheel", handleWheel);
      domEl.removeEventListener("click", handleClick);
      window.removeEventListener("resize", handleResize);
      if (container.contains(domEl)) {
        container.removeChild(domEl);
      }
      renderer.dispose();
    };
  }, []);

  // Update Ground Target Reticle & 3D Volumetric Plume when Case is Selected
  useEffect(() => {
    if (!groundQuadGroupRef.current) return;
    const group = groundQuadGroupRef.current;
    while (group.children.length > 0) group.remove(group.children[0]);

    if (!selectedCaseId) return;

    const activeCase = cases.find((c) => c.case_id === selectedCaseId);
    if (!activeCase) return;

    const pos = latLonToVector3(activeCase.lat, activeCase.lon, EARTH_R + 0.03);
    const normal = pos.clone().normalize();

    // 1. Tactical Surface Targeting Reticle (Dual Concentric Rings)
    const isResolved = activeCase.stage === "FOLLOW_UP" && activeCase.followup?.verdict === "VERIFIED_STOPPED";
    const reticleColor = isResolved ? 0x10B981 : 0xFF5722;

    const reticleGroup = new THREE.Group();
    reticleGroup.position.copy(pos);
    reticleGroup.lookAt(pos.clone().add(normal));

    const innerRingGeo = new THREE.RingGeometry(0.28, 0.36, 32);
    const innerRingMat = new THREE.MeshBasicMaterial({
      color: reticleColor,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
    });
    const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
    reticleGroup.add(innerRing);

    const outerRingGeo = new THREE.RingGeometry(0.48, 0.54, 32);
    const outerRingMat = new THREE.MeshBasicMaterial({
      color: reticleColor,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.45,
    });
    const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
    reticleGroup.add(outerRing);

    group.add(reticleGroup);

    // 2. 3D Volumetric Methane Particle Plume (Advected along ERA5 Wind Vector)
    if (!isResolved) {
      const particleCount = 450;
      const particleGeo = new THREE.BufferGeometry();
      const positions = new Float32Array(particleCount * 3);
      const colors = new Float32Array(particleCount * 3);

      const magmaPalette = [
        new THREE.Color(0x1a1034), // 0: Ambient baseline
        new THREE.Color(0x5b1a6b), // 1: Low concentration
        new THREE.Color(0xb3345a), // 2: Mid plume
        new THREE.Color(0xf0702b), // 3: Core dispersion
        new THREE.Color(0xffe27a), // 4: High enhancement
        new THREE.Color(0xfff8e1), // 5: Point source emitter
      ];

      const windDirDeg = activeCase.challenge?.era5_wind_dir_deg ?? 248.0;
      // Convert meteorological wind direction (direction wind comes from) to downwind vector
      const downwindAngleRad = ((windDirDeg + 180) % 360) * (Math.PI / 180);
      const windSpeed = Math.max(1.5, Math.min(8.0, activeCase.challenge?.era5_wind_speed_ms ?? 3.5));

      for (let p = 0; p < particleCount; p++) {
        // Distance along plume centerline (0 to 1.8 units)
        const dist = Math.pow(Math.random(), 0.8) * (1.2 + windSpeed * 0.12);
        // Plume spread increases with distance (turbulent Gaussian dispersion)
        const spread = (dist * 0.28 + 0.05) * (Math.random() - 0.5);
        const alt = Math.random() * 0.15 + 0.02;

        const px = Math.cos(downwindAngleRad) * dist - Math.sin(downwindAngleRad) * spread;
        const py = Math.sin(downwindAngleRad) * dist + Math.cos(downwindAngleRad) * spread;
        const pz = alt;

        positions[p * 3] = px;
        positions[p * 3 + 1] = py;
        positions[p * 3 + 2] = pz;

        // Color based on proximity to emitter core (hot white at source -> crimson/magenta at edge)
        const proximity = Math.max(0, 1.0 - dist / 1.8);
        const colIdx = Math.min(5, Math.floor(proximity * 5.9));
        const c = magmaPalette[colIdx];
        colors[p * 3] = c.r;
        colors[p * 3 + 1] = c.g;
        colors[p * 3 + 2] = c.b;
      }

      particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      particleGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

      const particleMat = new THREE.PointsMaterial({
        size: 0.12,
        vertexColors: true,
        transparent: true,
        opacity: 0.88,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });

      const plumePoints = new THREE.Points(particleGeo, particleMat);
      reticleGroup.add(plumePoints);
    }
  }, [selectedCaseId, cases]);

  // Update Orbits & Satellites via Real SGP4 Telemetry
  useEffect(() => {
    if (!orbitsGroupRef.current || !satellitesGroupRef.current) return;
    const orbitsGroup = orbitsGroupRef.current;
    const satsGroup = satellitesGroupRef.current;

    // Clear old children
    while (orbitsGroup.children.length > 0) orbitsGroup.remove(orbitsGroup.children[0]);
    while (satsGroup.children.length > 0) satsGroup.remove(satsGroup.children[0]);

    if (!showOrbits) return;

    const nowSimulated = new Date(Date.now() + simulationTimeOffsetSec * 1000);

    satellites.forEach((satData) => {
      try {
        const satrec = satellite.twoline2satrec(satData.tle_line1, satData.tle_line2);

        // 1. Full 95-minute 3D orbital trajectory curve (120 points)
        const curvePoints: THREE.Vector3[] = [];
        for (let m = -45; m <= 50; m += 2) {
          const t = new Date(nowSimulated.getTime() + m * 60 * 1000);
          const pv = satellite.propagate(satrec, t);
          if (pv.position && typeof pv.position !== "boolean") {
            const gmst = satellite.gstime(t);
            const gd = satellite.eciToGeodetic(pv.position as any, gmst);
            const lat = satellite.degreesLat(gd.latitude);
            const lon = satellite.degreesLong(gd.longitude);
            const alt = gd.height;
            const r = EARTH_R + (alt / 6378.137) * EARTH_R;
            curvePoints.push(latLonToVector3(lat, lon, r));
          }
        }

        if (curvePoints.length > 10) {
          const orbitGeo = new THREE.BufferGeometry().setFromPoints(curvePoints);
          const orbitMat = new THREE.LineBasicMaterial({
            color: satData.code === "S5P" ? 0x7cc4fa : 0x38bdf8,
            transparent: true,
            opacity: 0.5,
          });
          const orbitLine = new THREE.Line(orbitGeo, orbitMat);
          orbitsGroup.add(orbitLine);
        }

        // 2. Current SGP4 Position
        const curPv = satellite.propagate(satrec, nowSimulated);
        if (curPv.position && typeof curPv.position !== "boolean") {
          const gmst = satellite.gstime(nowSimulated);
          const gd = satellite.eciToGeodetic(curPv.position as any, gmst);
          const lat = satellite.degreesLat(gd.latitude);
          const lon = satellite.degreesLong(gd.longitude);
          const alt = gd.height;
          const r = EARTH_R + (alt / 6378.137) * EARTH_R;

          const sat3DPos = latLonToVector3(lat, lon, r);
          const surfacePos = latLonToVector3(lat, lon, EARTH_R);

          // Spacecraft Model (Gold foil bus + dark blue solar wings)
          const satMeshGroup = new THREE.Group();
          satMeshGroup.position.copy(sat3DPos);

          const bodyGeo = new THREE.OctahedronGeometry(0.18);
          const bodyMat = new THREE.MeshStandardMaterial({
            color: 0xffd700,
            roughness: 0.2,
            metalness: 0.9,
          });
          const body = new THREE.Mesh(bodyGeo, bodyMat);
          satMeshGroup.add(body);

          // Solar wings
          const wingGeo = new THREE.BoxGeometry(0.65, 0.02, 0.12);
          const wingMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.3, metalness: 0.6 });
          const wing = new THREE.Mesh(wingGeo, wingMat);
          satMeshGroup.add(wing);

          // Outer Beacon Ring
          const beaconRing = new THREE.Mesh(
            new THREE.RingGeometry(0.24, 0.32, 24),
            new THREE.MeshBasicMaterial({ color: 0x7cc4fa, side: THREE.DoubleSide, transparent: true, opacity: 0.75 })
          );
          satMeshGroup.add(beaconRing);

          (satMeshGroup as any).userData = { satId: satData.norad_id.toString() };
          satsGroup.add(satMeshGroup);

          // Vertical Nadir Drop-Line to Earth
          const dropGeo = new THREE.BufferGeometry().setFromPoints([sat3DPos, surfacePos]);
          const dropMat = new THREE.LineBasicMaterial({
            color: 0x7cc4fa,
            transparent: true,
            opacity: 0.35,
          });
          const dropLine = new THREE.Line(dropGeo, dropMat);
          satsGroup.add(dropLine);

          // Sub-satellite surface footprint ring
          const ringGeo = new THREE.RingGeometry(0.25, 0.35, 24);
          const ringMat = new THREE.MeshBasicMaterial({
            color: 0x7cc4fa,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.45,
          });
          const ring = new THREE.Mesh(ringGeo, ringMat);
          ring.position.copy(surfacePos);
          ring.lookAt(new THREE.Vector3(0, 0, 0));
          satsGroup.add(ring);
        }
      } catch (err) {
        console.error("SGP4 propagate error for satellite:", satData.code, err);
      }
    });
  }, [satellites, showOrbits, simulationTimeOffsetSec]);

  // Update Semantic Case Markers on Globe
  useEffect(() => {
    if (!markersGroupRef.current) return;
    const group = markersGroupRef.current;
    while (group.children.length > 0) group.remove(group.children[0]);

    cases.forEach((c) => {
      const pos = latLonToVector3(c.lat, c.lon, EARTH_R + 0.05);
      const isSelected = c.case_id === selectedCaseId;

      // Color coding strictly by WorkflowStage
      let markerColor = 0xffb020; // Amber: SCREENING / CONFIRMATION
      if (c.stage === "CHALLENGE" || c.stage === "HUMAN_REVIEW") {
        markerColor = 0xff5722; // Flame Orange: CHALLENGE / REVIEW
      } else if (c.stage === "ACTION_RECORDED" || (c.stage === "FOLLOW_UP" && c.followup?.verdict !== "VERIFIED_STOPPED")) {
        markerColor = 0x38bdf8; // Sky Blue: DISPATCHED / MONITOR
      } else if (c.stage === "FOLLOW_UP" && c.followup?.verdict === "VERIFIED_STOPPED") {
        markerColor = 0x10b981; // Crisp Emerald: VERIFIED_STOPPED
      }

      const markerObj = new THREE.Group();
      markerObj.position.copy(pos);

      // Core Target Dot
      const coreGeo = new THREE.SphereGeometry(isSelected ? 0.22 : 0.14, 16, 16);
      const coreMat = new THREE.MeshBasicMaterial({ color: markerColor });
      const core = new THREE.Mesh(coreGeo, coreMat);
      markerObj.add(core);

      // Radar Beacon Ring
      const ringGeo = new THREE.RingGeometry(isSelected ? 0.32 : 0.22, isSelected ? 0.44 : 0.28, 24);
      const ringMat = new THREE.MeshBasicMaterial({
        color: markerColor,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: isSelected ? 0.85 : 0.55,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.lookAt(new THREE.Vector3(0, 0, 0));
      markerObj.add(ring);

      (markerObj as any).userData = { caseId: c.case_id };
      (core as any).userData = { caseId: c.case_id };

      group.add(markerObj);
    });
  }, [cases, selectedCaseId]);

  return (
    <div
      ref={mountRef}
      style={{
        width: "100%",
        height: "100%",
        position: "absolute",
        top: 0,
        left: 0,
        overflow: "hidden",
        cursor: "grab",
      }}
    />
  );
};
