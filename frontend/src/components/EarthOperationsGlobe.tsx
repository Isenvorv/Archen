import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export interface GeoMarker {
  id: string;
  name: string;
  lat: number;
  lon: number;
  sensor: "TROPOMI" | "EMIT";
  rateKgHr?: number;
  claimLevel: string;
  qaScore: number;
  status: "VERIFIED" | "CANDIDATE" | "ABSTAIN";
  product: string;
}

const DEFAULT_MARKERS: GeoMarker[] = [
  {
    id: "loc-barmer",
    name: "Barmer Basin (Rajasthan)",
    lat: 25.75,
    lon: 71.4,
    sensor: "TROPOMI",
    rateKgHr: 1420,
    claimLevel: "REGIONAL_ANOMALY (Facility Attribution Prohibited)",
    qaScore: 0.88,
    status: "VERIFIED",
    product: "S5P_NRTI_L2__CH4____20261024T103000.nc",
  },
  {
    id: "loc-permian",
    name: "Permian Basin (Delaware)",
    lat: 31.8,
    lon: -103.5,
    sensor: "EMIT",
    rateKgHr: 2850,
    claimLevel: "POINT_SOURCE_CONFIRMED (60m Resolution)",
    qaScore: 0.94,
    status: "VERIFIED",
    product: "EMIT_L2B_CH4ENH_001_20261025T114522.tif",
  },
  {
    id: "loc-hassi",
    name: "Hassi Messaoud (Algeria)",
    lat: 31.68,
    lon: 6.07,
    sensor: "TROPOMI",
    rateKgHr: 950,
    claimLevel: "REGIONAL_ANOMALY",
    qaScore: 0.72,
    status: "VERIFIED",
    product: "S5P_OFFL_L2__CH4____20261023T121500.nc",
  },
  {
    id: "loc-balkanabat",
    name: "Turkmenbashi Coastal Area",
    lat: 39.5,
    lon: 54.3,
    sensor: "TROPOMI",
    claimLevel: "ABSTAIN (Coastal Boundary Land Fraction < 0.8)",
    qaScore: 0.45,
    status: "ABSTAIN",
    product: "S5P_NRTI_L2__CH4____20261024T091000.nc",
  },
];

function latLonToVector3(lat: number, lon: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

export default function EarthOperationsGlobe({
  markers = DEFAULT_MARKERS,
  onSelectMarker,
}: {
  markers?: GeoMarker[];
  onSelectMarker?: (marker: GeoMarker) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [selected, setSelected] = useState<GeoMarker | null>(markers[0] ?? null);
  const [viewMode, setViewMode] = useState<"3D" | "2D">("3D");
  const [autoRotate, setAutoRotate] = useState(true);

  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    const width = container.clientWidth || 640;
    const height = 460;

    // 1. Scene, Camera, Renderer
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0f1d);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.z = 2.8;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // 2. Earth Sphere Mesh
    const earthGroup = new THREE.Group();
    scene.add(earthGroup);

    const earthRadius = 1.0;
    const sphereGeo = new THREE.SphereGeometry(earthRadius, 36, 36);
    const sphereMat = new THREE.MeshBasicMaterial({ color: 0x111c33, wireframe: false });
    const earthMesh = new THREE.Mesh(sphereGeo, sphereMat);
    earthGroup.add(earthMesh);

    // Graticule Wireframe
    const wireGeo = new THREE.SphereGeometry(earthRadius + 0.002, 24, 16);
    const wireMat = new THREE.MeshBasicMaterial({ color: 0x334155, wireframe: true, transparent: true, opacity: 0.35 });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    earthGroup.add(wireMesh);

    // Atmosphere Glow Ring
    const atmoGeo = new THREE.RingGeometry(earthRadius * 1.01, earthRadius * 1.08, 48);
    const atmoMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.18 });
    const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
    scene.add(atmoMesh);

    // 3. Satellite Orbits
    // Sentinel-5P Polar Sun-Synchronous
    const s5pRadius = earthRadius * 1.14;
    const s5pPoints: THREE.Vector3[] = [];
    const s5pInc = (98.7 * Math.PI) / 180;
    for (let i = 0; i <= 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      s5pPoints.push(new THREE.Vector3(Math.cos(a) * s5pRadius, Math.sin(a) * Math.sin(s5pInc) * s5pRadius, Math.sin(a) * Math.cos(s5pInc) * s5pRadius));
    }
    const s5pGeo = new THREE.BufferGeometry().setFromPoints(s5pPoints);
    const s5pMat = new THREE.LineBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.65 });
    earthGroup.add(new THREE.Line(s5pGeo, s5pMat));

    // ISS / EMIT Inclined Precession Orbit
    const emitRadius = earthRadius * 1.09;
    const emitPoints: THREE.Vector3[] = [];
    const emitInc = (51.6 * Math.PI) / 180;
    for (let i = 0; i <= 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      emitPoints.push(new THREE.Vector3(Math.cos(a) * emitRadius, Math.sin(a) * Math.sin(emitInc) * emitRadius, Math.sin(a) * Math.cos(emitInc) * emitRadius));
    }
    const emitGeo = new THREE.BufferGeometry().setFromPoints(emitPoints);
    const emitMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.65 });
    earthGroup.add(new THREE.Line(emitGeo, emitMat));

    // 4. Ground Plume Markers
    const markerMeshes: { mesh: THREE.Mesh; marker: GeoMarker }[] = [];
    const markerGeo = new THREE.SphereGeometry(0.025, 12, 12);

    markers.forEach((m) => {
      const pos = latLonToVector3(m.lat, m.lon, earthRadius + 0.015);
      const color = m.status === "VERIFIED" ? 0xef4444 : m.status === "ABSTAIN" ? 0x94a3b8 : 0xfbbf24;
      const mat = new THREE.MeshBasicMaterial({ color });
      const pin = new THREE.Mesh(markerGeo, mat);
      pin.position.copy(pos);
      earthGroup.add(pin);
      markerMeshes.push({ mesh: pin, marker: m });

      const stemGeo = new THREE.BufferGeometry().setFromPoints([latLonToVector3(m.lat, m.lon, earthRadius), pos]);
      const stemMat = new THREE.LineBasicMaterial({ color, opacity: 0.6, transparent: true });
      earthGroup.add(new THREE.Line(stemGeo, stemMat));
    });

    // 5. Drag Rotation & Click Interaction
    let isDragging = false;
    let prevMousePos = { x: 0, y: 0 };

    const onMouseDown = (e: MouseEvent) => {
      isDragging = true;
      prevMousePos = { x: e.clientX, y: e.clientY };
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevMousePos.x;
      const dy = e.clientY - prevMousePos.y;
      prevMousePos = { x: e.clientX, y: e.clientY };
      earthGroup.rotation.y += dx * 0.005;
      earthGroup.rotation.x += dy * 0.005;
    };

    const onMouseUp = () => { isDragging = false; };

    const canvasEl = renderer.domElement;
    canvasEl.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);

    const raycaster = new THREE.Raycaster();
    const mouseVec = new THREE.Vector2();

    const onCanvasClick = (e: MouseEvent) => {
      const rect = canvasEl.getBoundingClientRect();
      mouseVec.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouseVec.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouseVec, camera);
      const hit = raycaster.intersectObjects(markerMeshes.map((m) => m.mesh));
      if (hit.length > 0) {
        const found = markerMeshes.find((m) => m.mesh === hit[0].object);
        if (found) {
          setSelected(found.marker);
          if (onSelectMarker) onSelectMarker(found.marker);
        }
      }
    };
    canvasEl.addEventListener("click", onCanvasClick);

    // 6. Animation Loop
    let reqId = 0;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const animate = () => {
      reqId = requestAnimationFrame(animate);
      if (!isDragging && autoRotate && !reducedMotion) {
        earthGroup.rotation.y += 0.0015;
      }
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(reqId);
      canvasEl.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
      canvasEl.removeEventListener("click", onCanvasClick);
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      sphereGeo.dispose();
      sphereMat.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      atmoGeo.dispose();
      atmoMat.dispose();
      s5pGeo.dispose();
      s5pMat.dispose();
      emitGeo.dispose();
      emitMat.dispose();
      markerGeo.dispose();
      renderer.dispose();
    };
  }, [autoRotate]);

  return (
    <div className="pane" style={{ position: "relative", padding: 12 }}>
      {/* Integrity & Compliance Banner */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: "1px solid var(--hairline-soft)",
          paddingBottom: 8,
          marginBottom: 10,
        }}
      >
        <div>
          <span
            className="chip"
            style={{
              background: "rgba(239, 68, 68, 0.15)",
              color: "var(--rose)",
              borderColor: "var(--rose)",
              fontSize: "0.75rem",
              fontWeight: 600,
            }}
          >
            DEMO / HISTORICAL DATA
          </span>
          <span style={{ fontSize: "0.75rem", color: "var(--ink-faint)", marginLeft: 10 }}>
            Source: Copernicus Sentinel-5P + NASA EMIT L2B
          </span>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          <button
            className={`select-input ${autoRotate ? "active" : ""}`}
            style={{ padding: "2px 8px", fontSize: "0.75rem" }}
            onClick={() => setAutoRotate(!autoRotate)}
          >
            {autoRotate ? "PAUSE ORBIT" : "ROTATE"}
          </button>
          <button
            className={`select-input ${viewMode === "3D" ? "active" : ""}`}
            style={{ padding: "2px 8px", fontSize: "0.75rem" }}
            onClick={() => setViewMode(viewMode === "3D" ? "2D" : "3D")}
          >
            {viewMode === "3D" ? "3D GLOBE" : "2D MAP"}
          </button>
        </div>
      </div>

      {/* Main Visualizer Container */}
      {viewMode === "3D" ? (
        <div
          ref={containerRef}
          style={{
            width: "100%",
            height: 460,
            borderRadius: 4,
            overflow: "hidden",
            position: "relative",
            cursor: "grab",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 12,
              left: 12,
              background: "rgba(15, 23, 42, 0.85)",
              padding: "6px 10px",
              borderRadius: 3,
              fontSize: "0.75rem",
              border: "1px solid var(--hairline-soft)",
              pointerEvents: "none",
            }}
          >
            <div style={{ color: "var(--brass)", marginBottom: 3 }}>- - Sentinel-5P Sun-Sync Orbit (824 km)</div>
            <div style={{ color: "var(--cyan)" }}>- - ISS / EMIT Precession Orbit (420 km)</div>
          </div>
        </div>
      ) : (
        <div
          style={{
            width: "100%",
            height: 460,
            background: "#0a0f1d",
            borderRadius: 4,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            border: "1px dashed var(--hairline-soft)",
            padding: 20,
          }}
        >
          <div style={{ color: "var(--ink)", fontWeight: 600, marginBottom: 8 }}>
            2D Regional Map View (Orthographic Planar Projection)
          </div>
          <p style={{ color: "var(--ink-faint)", fontSize: "0.85rem", maxWidth: 440, textAlign: "center" }}>
            High-resolution regional projection. Select an anomaly from the monitored areas below to inspect plume boundary:
          </p>
          <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
            {markers.map((m) => (
              <button
                key={m.id}
                className="select-input"
                style={{
                  fontSize: "0.75rem",
                  borderColor: selected?.id === m.id ? "var(--brass)" : undefined,
                }}
                onClick={() => setSelected(m)}
              >
                {m.name.split(" ")[0]}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Selected Inspection Card */}
      {selected && (
        <div
          style={{
            marginTop: 12,
            padding: 10,
            background: "rgba(30, 41, 59, 0.8)",
            borderRadius: 4,
            border: "1px solid var(--hairline-soft)",
            fontSize: "0.8rem",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontWeight: 600, color: "var(--ink)" }}>{selected.name}</span>
            <span
              className="pill"
              style={{
                background: selected.status === "VERIFIED" ? "rgba(239, 68, 68, 0.2)" : "rgba(251, 191, 36, 0.2)",
                color: selected.status === "VERIFIED" ? "var(--rose)" : "var(--amber)",
              }}
            >
              {selected.status}
            </span>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
              gap: 8,
              marginTop: 8,
            }}
          >
            <div>
              <span style={{ color: "var(--ink-faint)" }}>Sensor:</span> {selected.sensor}
            </div>
            <div>
              <span style={{ color: "var(--ink-faint)" }}>Coords:</span> {selected.lat.toFixed(2)}°,{" "}
              {selected.lon.toFixed(2)}°
            </div>
            <div>
              <span style={{ color: "var(--ink-faint)" }}>Rate:</span>{" "}
              {selected.rateKgHr ? `${selected.rateKgHr.toLocaleString()} kg/hr` : "Under Detection Floor"}
            </div>
            <div>
              <span style={{ color: "var(--ink-faint)" }}>QA Score:</span> {(selected.qaScore * 100).toFixed(0)}%
            </div>
          </div>

          <div style={{ marginTop: 6, color: "var(--brass)", fontSize: "0.75rem" }}>
            Boundary: {selected.claimLevel}
          </div>
          <div style={{ marginTop: 2, color: "var(--ink-faint)", fontSize: "0.7rem", fontFamily: "var(--mono)" }}>
            Product: {selected.product}
          </div>
        </div>
      )}
    </div>
  );
}
