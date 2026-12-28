import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Globe, RotateCw, ZoomIn, ZoomOut, Compass, Sparkles, MapPin, Eye } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

export interface GlobeCity {
  id: string;
  name: string;
  country: string;
  lat: number;
  lng: number;
  timezone: string;
  utcOffset: number;
  category: 'historical' | 'world_clock' | 'quantum';
  historicalFact: string;
  year?: string;
}

export const GLOBE_LOCATIONS: GlobeCity[] = [
  {
    id: 'greenwich',
    name: 'Greenwich, London',
    country: 'United Kingdom',
    lat: 51.48,
    lng: 0.0,
    timezone: 'Europe/London',
    utcOffset: 0,
    category: 'historical',
    year: '1884 CE',
    historicalFact: 'Cradle of the Prime Meridian (Longitude 0°) and Greenwich Mean Time, harmonizing global navigation.',
  },
  {
    id: 'cairo',
    name: 'Cairo & Alexandria',
    country: 'Egypt',
    lat: 30.04,
    lng: 31.23,
    timezone: 'Africa/Cairo',
    utcOffset: 2,
    category: 'historical',
    year: '1500 BCE',
    historicalFact: 'Ancient Egyptian observers carved towering shadow obelisks and water clepsydras to mark the flow of day and night.',
  },
  {
    id: 'athens',
    name: 'Athens (Antikythera)',
    country: 'Greece',
    lat: 37.98,
    lng: 23.72,
    timezone: 'Europe/Athens',
    utcOffset: 2,
    category: 'historical',
    year: '150 BCE',
    historicalFact: 'Site of the Antikythera Mechanism, an exquisitely crafted bronze gearwork calculating lunar and planetary orbits.',
  },
  {
    id: 'kaifeng',
    name: 'Kaifeng',
    country: 'China',
    lat: 34.79,
    lng: 114.34,
    timezone: 'Asia/Shanghai',
    utcOffset: 8,
    category: 'historical',
    year: '1088 CE',
    historicalFact: 'Polymath Su Song crafted an elegant 12-meter water-driven astronomical clock tower with the earliest known mechanical escapement.',
  },
  {
    id: 'hague',
    name: 'The Hague',
    country: 'Netherlands',
    lat: 52.07,
    lng: 4.3,
    timezone: 'Europe/Amsterdam',
    utcOffset: 1,
    category: 'historical',
    year: '1656 CE',
    historicalFact: 'Christiaan Huygens patented the first harmonic pendulum clock, bringing daily timekeeping precision within seconds.',
  },
  {
    id: 'boulder',
    name: 'Boulder (NIST / JILA)',
    country: 'United States',
    lat: 40.01,
    lng: -105.27,
    timezone: 'America/Denver',
    utcOffset: -7,
    category: 'quantum',
    year: 'Modern Era',
    historicalFact: 'Home of optical lattice strontium atomic clocks, accurate to within a single second over 30 billion years.',
  },
  {
    id: 'tokyo',
    name: 'Tokyo',
    country: 'Japan',
    lat: 35.67,
    lng: 139.65,
    timezone: 'Asia/Tokyo',
    utcOffset: 9,
    category: 'world_clock',
    year: '1969 CE',
    historicalFact: 'Pioneered the quartz movement, turning natural mineral crystal resonance into everyday wrist timekeeping.',
  },
  {
    id: 'newyork',
    name: 'New York City',
    country: 'United States',
    lat: 40.71,
    lng: -74.0,
    timezone: 'America/New_York',
    utcOffset: -5,
    category: 'world_clock',
    year: '1883 CE',
    historicalFact: 'Standard Time Zones were formally adopted by North American rail networks here to replace fragmented local solar times.',
  },
  {
    id: 'sydney',
    name: 'Sydney',
    country: 'Australia',
    lat: -33.86,
    lng: 151.2,
    timezone: 'Australia/Sydney',
    utcOffset: 11,
    category: 'world_clock',
    year: 'New Dawn',
    historicalFact: 'One of the first global harbors to greet the morning sun and welcome each new calendar day.',
  },
];

function latLngToVector3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

// Procedural Calm Twilight Earth Texture
function createCalmEarthTexture(): THREE.CanvasTexture {
  const width = 2048;
  const height = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  // Deep serene twilight ocean gradient
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, height);
  oceanGrad.addColorStop(0, '#0a1024');
  oceanGrad.addColorStop(0.5, '#0e1734');
  oceanGrad.addColorStop(1, '#0a1024');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, width, height);

  // Soft subtle latitude / longitude grid
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
  ctx.lineWidth = 1;
  for (let lat = 0; lat < height; lat += height / 12) {
    ctx.beginPath();
    ctx.moveTo(0, lat);
    ctx.lineTo(width, lat);
    ctx.stroke();
  }
  for (let lng = 0; lng < width; lng += width / 24) {
    ctx.beginPath();
    ctx.moveTo(lng, 0);
    ctx.lineTo(lng, height);
    ctx.stroke();
  }

  // Draw serene continents
  ctx.fillStyle = 'rgba(99, 102, 241, 0.16)';
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
  ctx.lineWidth = 1.8;

  const drawLand = (points: [number, number][]) => {
    ctx.beginPath();
    points.forEach(([px, py], i) => {
      const x = px * width;
      const y = py * height;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  };

  // North America
  drawLand([
    [0.12, 0.18], [0.24, 0.16], [0.32, 0.22], [0.28, 0.38],
    [0.24, 0.46], [0.22, 0.52], [0.16, 0.42], [0.10, 0.30]
  ]);
  // South America
  drawLand([
    [0.24, 0.52], [0.31, 0.54], [0.34, 0.64], [0.30, 0.82],
    [0.26, 0.88], [0.22, 0.68], [0.22, 0.56]
  ]);
  // Europe
  drawLand([
    [0.46, 0.20], [0.54, 0.18], [0.56, 0.28], [0.48, 0.34],
    [0.44, 0.28]
  ]);
  // Africa
  drawLand([
    [0.46, 0.36], [0.56, 0.36], [0.60, 0.50], [0.55, 0.72],
    [0.50, 0.76], [0.46, 0.58], [0.42, 0.44]
  ]);
  // Asia
  drawLand([
    [0.56, 0.18], [0.78, 0.16], [0.86, 0.26], [0.82, 0.44],
    [0.72, 0.48], [0.66, 0.40], [0.56, 0.28]
  ]);
  // Australia
  drawLand([
    [0.78, 0.64], [0.88, 0.62], [0.90, 0.74], [0.82, 0.80],
    [0.76, 0.72]
  ]);

  // Gentle amber warm city clusters
  const cityDots: [number, number][] = [
    [0.28, 0.32], [0.22, 0.35], [0.18, 0.34], [0.48, 0.25],
    [0.51, 0.24], [0.53, 0.26], [0.54, 0.38], [0.74, 0.38],
    [0.82, 0.32], [0.84, 0.72], [0.28, 0.62]
  ];
  cityDots.forEach(([cx, cy]) => {
    const x = cx * width;
    const y = cy * height;
    ctx.fillStyle = 'rgba(251, 191, 36, 0.85)';
    ctx.beginPath();
    ctx.arc(x, y, 2.5, 0, Math.PI * 2);
    ctx.fill();
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export const Globe3D: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [selectedCity, setSelectedCity] = useState<GlobeCity>(GLOBE_LOCATIONS[0]);
  const [isRotating, setIsRotating] = useState(true);
  const [is2DMode, setIs2DMode] = useState(false);
  const [currentTimeStr, setCurrentTimeStr] = useState('');

  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const globeGroupRef = useRef<THREE.Group | null>(null);
  const pinMeshesRef = useRef<Map<string, THREE.Object3D>>(new Map());
  const animFrameRef = useRef<number>(0);

  useEffect(() => {
    const updateTime = () => {
      try {
        const now = new Date();
        const timeFormatted = new Intl.DateTimeFormat('en-US', {
          timeZone: selectedCity.timezone,
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        }).format(now);
        setCurrentTimeStr(timeFormatted);
      } catch {
        setCurrentTimeStr('--:--:--');
      }
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [selectedCity]);

  useEffect(() => {
    if (is2DMode || !mountRef.current) return;

    const container = mountRef.current;
    const width = container.clientWidth || 600;
    const height = container.clientHeight || 500;

    const isSoftwareGl = (() => {
      try {
        const gl = document.createElement('canvas').getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 0, 7.8);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    rendererRef.current = renderer;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.05;
    controls.enablePan = false;
    controls.minDistance = 4.5;
    controls.maxDistance = 14;
    controlsRef.current = controls;

    // Peaceful studio lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.95);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xe0e7ff, 2.0);
    keyLight.position.set(10, 6, 8);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x818cf8, 1.2);
    fillLight.position.set(-10, -5, -6);
    scene.add(fillLight);

    const globeGroup = new THREE.Group();
    scene.add(globeGroup);
    globeGroupRef.current = globeGroup;

    // Sphere Geometry & Material
    const earthRadius = 2.6;
    const earthGeo = new THREE.SphereGeometry(earthRadius, 64, 64);
    const earthTexture = createCalmEarthTexture();
    const earthMat = new THREE.MeshStandardMaterial({
      map: earthTexture,
      roughness: 0.65,
      metalness: 0.15,
      emissive: new THREE.Color(0x0c1222),
      emissiveIntensity: 0.35,
    });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    globeGroup.add(earthMesh);

    // Soft celestial atmospheric halo
    const atmosphereGeo = new THREE.SphereGeometry(earthRadius * 1.03, 48, 48);
    const atmosphereMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.07,
      side: THREE.BackSide,
    });
    const atmosphereMesh = new THREE.Mesh(atmosphereGeo, atmosphereMat);
    globeGroup.add(atmosphereMesh);

    // Subtle equatorial orbit ring
    const ringGeo = new THREE.RingGeometry(earthRadius * 1.22, earthRadius * 1.24, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x818cf8,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI / 2;
    globeGroup.add(ringMesh);

    // City Pins
    const pinMap = new Map<string, THREE.Object3D>();
    GLOBE_LOCATIONS.forEach((city) => {
      const pinPos = latLngToVector3(city.lat, city.lng, earthRadius * 1.01);
      const pinGroup = new THREE.Group();
      pinGroup.position.copy(pinPos);
      pinGroup.lookAt(pinPos.clone().multiplyScalar(2));

      // Pin stem
      const stemGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.22, 8);
      stemGeo.rotateX(Math.PI / 2);
      const stemMat = new THREE.MeshBasicMaterial({
        color: city.category === 'quantum' ? 0x10b981 : city.category === 'historical' ? 0xf59e0b : 0x38bdf8,
      });
      const stemMesh = new THREE.Mesh(stemGeo, stemMat);
      pinGroup.add(stemMesh);

      // Pin Head (Beacon)
      const headGeo = new THREE.SphereGeometry(0.07, 16, 16);
      const headMat = new THREE.MeshBasicMaterial({
        color: city.category === 'quantum' ? 0x10b981 : city.category === 'historical' ? 0xf59e0b : 0x38bdf8,
      });
      const headMesh = new THREE.Mesh(headGeo, headMat);
      headMesh.position.z = 0.18;
      headMesh.userData = { cityId: city.id };
      pinGroup.add(headMesh);

      globeGroup.add(pinGroup);
      pinMap.set(city.id, headMesh);
    });
    pinMeshesRef.current = pinMap;

    // Raycaster
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const handleCanvasClick = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const pinObjects = Array.from(pinMap.values());
      const intersects = raycaster.intersectObjects(pinObjects, false);

      if (intersects.length > 0) {
        const hit = intersects[0].object;
        const cityId = hit.userData.cityId;
        const found = GLOBE_LOCATIONS.find((c) => c.id === cityId);
        if (found) {
          setSelectedCity(found);
          soundEngine.playChime();
        }
      }
    };

    renderer.domElement.addEventListener('click', handleCanvasClick);

    const handleResize = () => {
      if (!mountRef.current || !rendererRef.current || !cameraRef.current) return;
      const w = mountRef.current.clientWidth;
      const h = mountRef.current.clientHeight;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    const animate = () => {
      if (globeGroupRef.current && isRotating) {
        globeGroupRef.current.rotation.y += 0.0018;
      }
      controls.update();
      renderer.render(scene, camera);
      animFrameRef.current = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(animFrameRef.current);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('click', handleCanvasClick);
      controls.dispose();
      renderer.dispose();
      earthGeo.dispose();
      earthMat.dispose();
      earthTexture.dispose();
    };
  }, [is2DMode, isRotating]);

  const focusCity = useCallback((city: GlobeCity) => {
    setSelectedCity(city);
    soundEngine.playClick();
    if (globeGroupRef.current) {
      const targetY = -((city.lng + 180) * (Math.PI / 180)) - Math.PI / 2;
      globeGroupRef.current.rotation.y = targetY;
    }
  }, []);

  const handleZoom = (delta: number) => {
    if (!cameraRef.current || !controlsRef.current) return;
    cameraRef.current.position.z = Math.max(4.5, Math.min(14, cameraRef.current.position.z + delta));
    controlsRef.current.update();
    soundEngine.playClick();
  };

  const resetView = () => {
    if (!cameraRef.current || !controlsRef.current || !globeGroupRef.current) return;
    cameraRef.current.position.set(0, 0, 7.8);
    globeGroupRef.current.rotation.set(0, 0, 0);
    controlsRef.current.update();
    soundEngine.playClick();
  };

  return (
    <div className="relative w-full rounded-3xl overflow-hidden bg-[#0c101d] border border-slate-800 shadow-xl flex flex-col">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between px-6 py-4 border-b border-slate-800/80 bg-[#0f1424]/90 gap-3 z-10">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-sky-500/10 text-sky-400">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold font-display text-white tracking-tight flex items-center gap-2">
              Earth & Global Horizons
              <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-sky-500/10 text-sky-300 border border-sky-500/20">
                Live Daylight
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              Explore timekeeping origins and current local hours across global meridians
            </p>
          </div>
        </div>

        {/* Viewport Action Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIs2DMode(!is2DMode)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1.5 transition ${
              is2DMode
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            {is2DMode ? '3D View' : '2D Map'}
          </button>
          {!is2DMode && (
            <>
              <button
                onClick={() => setIsRotating(!isRotating)}
                title="Toggle gentle rotation"
                className={`p-2 rounded-xl text-xs transition ${
                  isRotating
                    ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30'
                    : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300'
                }`}
              >
                <RotateCw className={`w-3.5 h-3.5 ${isRotating ? 'animate-spin' : ''}`} style={{ animationDuration: '8s' }} />
              </button>
              <button
                onClick={() => handleZoom(-1)}
                title="Zoom in"
                className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 transition"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => handleZoom(1)}
                title="Zoom out"
                className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 transition"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={resetView}
                title="Reset view"
                className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 transition"
              >
                <Compass className="w-3.5 h-3.5" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Main Stage */}
      <div className="relative w-full h-[460px] sm:h-[520px] bg-[#090d1a]">
        {is2DMode ? (
          <div className="w-full h-full p-6 flex flex-col justify-between overflow-y-auto bg-gradient-to-b from-[#0b0f1e] to-[#090d1a]">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <span className="text-xs font-medium text-sky-400">
                  Global Time Matrix (Accessible Overview)
                </span>
                <span className="text-xs text-slate-400">12 Primary Meridians</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 mt-4">
                {GLOBE_LOCATIONS.map((city) => (
                  <button
                    key={city.id}
                    onClick={() => focusCity(city)}
                    className={`p-3.5 text-left rounded-2xl border transition-all ${
                      selectedCity.id === city.id
                        ? 'bg-slate-800/90 border-sky-400 shadow-md'
                        : 'bg-[#111628] hover:bg-[#161c33] border-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-white">{city.name}</span>
                      <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                        UTC {city.utcOffset >= 0 ? `+${city.utcOffset}` : city.utcOffset}
                      </span>
                    </div>
                    <span className="text-xs text-slate-400 block mt-1">{city.country}</span>
                    <span className="text-xs text-indigo-400 mt-2 block font-medium">
                      {city.year}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
        )}

        {/* Selected City HUD Card Overlay (Bottom Center Sleek Glass Dock) */}
        <div className="absolute bottom-4 left-4 right-4 md:left-8 md:right-8 z-10 pointer-events-auto">
          <div className="p-5 rounded-2xl bg-[#0f1424]/90 border border-slate-700/60 backdrop-blur-md shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h4 className="text-base font-semibold text-white font-display">
                    {selectedCity.name}
                  </h4>
                  <span className="text-xs text-slate-400">
                    {selectedCity.country}
                  </span>
                  <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                    UTC {selectedCity.utcOffset >= 0 ? `+${selectedCity.utcOffset}` : selectedCity.utcOffset}
                  </span>
                  {selectedCity.year && (
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/20">
                      {selectedCity.year}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
                  {selectedCity.historicalFact}
                </p>
              </div>
            </div>

            <div className="flex md:flex-col items-center md:items-end justify-between border-t md:border-t-0 md:border-l border-slate-800 pt-3 md:pt-0 md:pl-6 shrink-0">
              <span className="text-xs text-slate-400">
                Local Time
              </span>
              <span className="text-xl sm:text-2xl font-semibold font-mono tabular-nums text-sky-300">
                {currentTimeStr || '12:00:00 PM'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick City Selector Pill Row */}
      <div className="p-3.5 bg-[#0b0e1b] border-t border-slate-800 flex items-center gap-2 overflow-x-auto scrollbar-none">
        <span className="text-xs text-slate-400 pl-2 shrink-0 flex items-center gap-1.5 font-medium">
          <Sparkles className="w-3.5 h-3.5 text-sky-400" /> Focus Meridian:
        </span>
        {GLOBE_LOCATIONS.map((c) => (
          <button
            key={c.id}
            onClick={() => focusCity(c)}
            className={`px-3.5 py-1 text-xs rounded-xl shrink-0 transition font-medium ${
              selectedCity.id === c.id
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-slate-800/60 hover:bg-slate-700 text-slate-300'
            }`}
          >
            {c.name.split(',')[0]}
          </button>
        ))}
      </div>
    </div>
  );
};
