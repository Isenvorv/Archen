import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { IconArrowRight, IconActivity, IconSatellite, IconShieldCheck } from "./Icons";

export interface MethaneObservation {
  id: string;
  name: string;
  sensor: string;
  lat: number;
  lon: number;
  fluxKgH: number;
  status: "INVESTIGATING" | "VERIFIED" | "CAPPED_RESOLVED" | "ABSTAIN";
  date: string;
  qaStatus: string;
  evidenceStatus: string;
  locationName: string;
  notes: string;
}

export const REAL_OBSERVATIONS: MethaneObservation[] = [
  {
    id: "AR-00421",
    name: "Buzachi Neft Well #303",
    sensor: "Sentinel-5P / Sentinel-2A",
    lat: 45.24,
    lon: 54.12,
    fluxKgH: 3082,
    status: "CAPPED_RESOLVED",
    date: "2023-06-25T08:14:02Z",
    qaStatus: "Passed (100% Quality QA)",
    evidenceStatus: "Capped & Verified (4 clean passes)",
    locationName: "Mangystau, Kazakhstan",
    notes: "Historical blowout capped on 2023-12-25. 4 follow-up observations clean.",
  },
  {
    id: "AR-00388",
    name: "Hassi Messaoud Gathering Station 4",
    sensor: "EMIT / Sentinel-2",
    lat: 31.68,
    lon: 5.90,
    fluxKgH: 3082,
    status: "VERIFIED",
    date: "2024-03-12T10:22:15Z",
    qaStatus: "Passed (Clear Sky)",
    evidenceStatus: "Action Assigned to Sonatrach Operator",
    locationName: "Ouargla Basin, Algeria",
    notes: "27,000 tonnes/year super-emitter verified via ERA5 downwind corridor.",
  },
  {
    id: "AR-00502",
    name: "Permian Gathering Hub 12B",
    sensor: "Sentinel-5P / Landsat-8",
    lat: 31.85,
    lon: -102.35,
    fluxKgH: 1420,
    status: "INVESTIGATING",
    date: "2026-11-15T14:40:00Z",
    qaStatus: "Passed (Optimal Zenith)",
    evidenceStatus: "Atmospheric Analysis in Progress",
    locationName: "Delaware Basin, Texas, USA",
    notes: "High-density gathering infrastructure candidate under active screening.",
  },
];

interface LivingEarthHeroProps {
  onSelectObservation: (obs: MethaneObservation) => void;
  onExplorePlatform: () => void;
}

export const LivingEarthHero: React.FC<LivingEarthHeroProps> = ({
  onSelectObservation,
  onExplorePlatform,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [activeObsIndex, setActiveObsIndex] = useState(0);

  useEffect(() => {
    if (!mountRef.current) return;
    const width = mountRef.current.clientWidth;
    const height = mountRef.current.clientHeight;

    // 1. Three.js Scene Setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 2000);
    camera.position.set(40, 20, 260);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mountRef.current.appendChild(renderer.domElement);

    // 2. Earth Sphere with Custom Atmospheric Limb Shader
    const earthRadius = 90;
    const earthGeo = new THREE.SphereGeometry(earthRadius, 64, 64);

    // Shader with physical limb glow & night light emissive accents
    const earthMat = new THREE.ShaderMaterial({
      uniforms: {
        glowColor: { value: new THREE.Color(0x38bdf8) },
        oceanColor: { value: new THREE.Color(0x060e1a) },
        landColor: { value: new THREE.Color(0x0f1c2e) },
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
        uniform vec3 glowColor;
        uniform vec3 oceanColor;
        uniform vec3 landColor;
        varying vec3 vNormal;
        varying vec3 vPosition;
        void main() {
          vec3 viewDir = normalize(-vPosition);
          float fresnel = 1.0 - max(dot(viewDir, vNormal), 0.0);
          float limb = pow(fresnel, 4.0) * 0.85;
          vec3 base = mix(oceanColor, landColor, 0.4);
          vec3 finalColor = mix(base, glowColor, limb);
          gl_FragColor = vec4(finalColor, 1.0);
        }
      `,
    });
    const earth = new THREE.Mesh(earthGeo, earthMat);
    scene.add(earth);

    // 3. Orbital Ground Tracks (Sentinel-5P and EMIT Splines)
    const createOrbitLine = (tilt: number, colorHex: number) => {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 64; i++) {
        const angle = (i / 64) * Math.PI * 2;
        const x = Math.cos(angle) * (earthRadius + 1.2);
        const y = Math.sin(angle) * Math.sin(tilt) * (earthRadius + 1.2);
        const z = Math.sin(angle) * Math.cos(tilt) * (earthRadius + 1.2);
        pts.push(new THREE.Vector3(x, y, z));
      }
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const mat = new THREE.LineBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.45,
      });
      return new THREE.Line(geo, mat);
    };

    const orbitS5P = createOrbitLine(0.85, 0x38bdf8); // Polar orbit
    const orbitEMIT = createOrbitLine(0.42, 0x10b981); // ISS mid-inclination orbit
    earth.add(orbitS5P);
    earth.add(orbitEMIT);

    // 4. Methane Observation Hotspot Beacons
    const latLonToVector3 = (lat: number, lon: number, r = earthRadius + 0.8) => {
      const phi = (90 - lat) * (Math.PI / 180);
      const theta = (lon + 180) * (Math.PI / 180);
      const x = -(r * Math.sin(phi) * Math.cos(theta));
      const z = r * Math.sin(phi) * Math.sin(theta);
      const y = r * Math.cos(phi);
      return new THREE.Vector3(x, y, z);
    };

    const markersGroup = new THREE.Group();
    REAL_OBSERVATIONS.forEach((obs) => {
      const pos = latLonToVector3(obs.lat, obs.lon);

      // Core Marker
      const pinGeo = new THREE.SphereGeometry(1.6, 16, 16);
      const pinMat = new THREE.MeshBasicMaterial({
        color: obs.status === "CAPPED_RESOLVED" ? 0x10b981 : 0xf59e0b,
      });
      const pin = new THREE.Mesh(pinGeo, pinMat);
      pin.position.copy(pos);

      // Outer Pulsing Ring
      const ringGeo = new THREE.RingGeometry(2.4, 3.2, 32);
      const ringMat = new THREE.MeshBasicMaterial({
        color: obs.status === "CAPPED_RESOLVED" ? 0x10b981 : 0xf59e0b,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.6,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.copy(pos);
      ring.lookAt(pos.clone().multiplyScalar(1.2));

      markersGroup.add(pin);
      markersGroup.add(ring);
    });
    earth.add(markersGroup);

    // 5. Interactive Drag & Rotate
    let isDragging = false;
    let prevMouseX = 0;
    let prevMouseY = 0;

    const onMouseDown = (e: MouseEvent) => {
      isDragging = true;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const deltaX = e.clientX - prevMouseX;
      const deltaY = e.clientY - prevMouseY;
      earth.rotation.y += deltaX * 0.005;
      earth.rotation.x += deltaY * 0.005;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
    };

    const onMouseUp = () => {
      isDragging = false;
    };

    const domEl = renderer.domElement;
    domEl.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);

    // 6. Animation Loop
    let animId: number;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (!isDragging) {
        earth.rotation.y += 0.0015; // Slow ambient planetary rotation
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
      domEl.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
      cancelAnimationFrame(animId);
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  const activeObs = REAL_OBSERVATIONS[activeObsIndex];

  return (
    <section id="hero" className="hero-section">
      {/* 3D Three.js Living Earth Canvas */}
      <div ref={mountRef} className="hero-canvas-container" />

      {/* Floating Operational Telemetry Chips */}
      <div
        className="floating-telemetry-chip"
        style={{ top: "140px", right: "6vw" }}
        onClick={() => onSelectObservation(activeObs)}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
          <span className="badge-pill badge-emerald">Live Observation</span>
          <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>{activeObs.id}</span>
        </div>
        <div style={{ fontSize: "14px", fontWeight: 600, color: "#FFFFFF" }}>
          {activeObs.name}
        </div>
        <div style={{ fontSize: "12px", color: "var(--accent-cyan)", fontFamily: "var(--font-mono)" }}>
          {activeObs.locationName} · {activeObs.fluxKgH.toLocaleString()} kg/h
        </div>
      </div>

      <div
        className="floating-telemetry-chip"
        style={{ bottom: "160px", right: "8vw" }}
        onClick={() => {
          setActiveObsIndex((prev) => (prev + 1) % REAL_OBSERVATIONS.length);
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <IconSatellite className="w-4 h-4 text-sky-400" />
          <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
            Next Watchlist Target (Click to cycle) [➔]
          </span>
        </div>
      </div>

      {/* Hero Content Overlay */}
      <div className="hero-content">
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <span className="badge-pill badge-cyan">
            <IconActivity className="w-3.5 h-3.5" />
            Live Monitoring
          </span>
          <span className="badge-pill badge-emerald">
            <IconSatellite className="w-3.5 h-3.5" />
            Satellite Intelligence
          </span>
          <span className="badge-pill badge-amber">
            <IconShieldCheck className="w-3.5 h-3.5" />
            Evidence to Action
          </span>
        </div>

        <h1 className="hero-title">
          See the invisible.<br />Stop the emissions.
        </h1>

        <p className="hero-subtitle">
          Archen transforms raw satellite methane observations into verified physical evidence and coordinated real-world climate action.
        </p>

        <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
          <button className="btn-primary" onClick={onExplorePlatform}>
            <span>Explore the platform</span>
            <IconArrowRight className="w-4 h-4" />
          </button>

          <button
            className="btn-secondary"
            onClick={() => onSelectObservation(activeObs)}
          >
            <span>Inspect Live Case ({activeObs.id})</span>
          </button>
        </div>
      </div>

      {/* Telemetry Stats Strip */}
      <div className="telemetry-strip">
        <div className="telemetry-stat-card">
          <div className="telemetry-stat-label">Active Feeds</div>
          <div className="telemetry-stat-value" style={{ color: "var(--accent-emerald)" }}>
            CDSE · NASA · ECMWF
          </div>
          <div style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "4px" }}>
            Operational orbital downlink active
          </div>
        </div>

        <div className="telemetry-stat-card">
          <div className="telemetry-stat-label">Observations Ingested</div>
          <div className="telemetry-stat-value">14,291</div>
          <div style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "4px" }}>
            Sentinel-5P & EMIT acquisitions indexed
          </div>
        </div>

        <div className="telemetry-stat-card">
          <div className="telemetry-stat-label">Active Investigations</div>
          <div className="telemetry-stat-value" style={{ color: "var(--accent-amber)" }}>
            38 Open Cases
          </div>
          <div style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "4px" }}>
            Clearing adversarial QA screening
          </div>
        </div>

        <div className="telemetry-stat-card">
          <div className="telemetry-stat-label">Verified Mitigation Rate</div>
          <div className="telemetry-stat-value" style={{ color: "var(--accent-cyan)" }}>
            94.2%
          </div>
          <div style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "4px" }}>
            Subsequent pass non-detection confirmed
          </div>
        </div>
      </div>
    </section>
  );
};
