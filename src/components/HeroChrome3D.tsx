import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {
  BRAND_LOGO_VIEWBOX_HEIGHT,
  BRAND_LOGO_VIEWBOX_WIDTH,
  RIBBON_LOWER_CONTOUR,
  RIBBON_UPPER_CONTOUR,
} from '../utils/brandLogoGeometry';

interface HeroChrome3DProps {
  scrollRotX: number;
  scrollRotY: number;
  interactive: boolean;
  orbitHint: string;
}

function buildLogoShape(
  contour: ReadonlyArray<readonly [number, number]>,
  worldScale: number
): THREE.Shape {
  const cx = BRAND_LOGO_VIEWBOX_WIDTH * 0.5;
  const cy = BRAND_LOGO_VIEWBOX_HEIGHT * 0.5;
  const pts = contour.map(([px, py]) => new THREE.Vector2((px - cx) * worldScale, (cy - py) * worldScale));
  const shape = new THREE.Shape();
  const n = pts.length;

  const mid0 = new THREE.Vector2().addVectors(pts[n - 1], pts[0]).multiplyScalar(0.5);
  shape.moveTo(mid0.x, mid0.y);

  for (let i = 0; i < n; i++) {
    const pCurr = pts[i];
    const pNext = pts[(i + 1) % n];
    const pPrev = pts[(i - 1 + n) % n];
    const prevMid = new THREE.Vector2().addVectors(pPrev, pCurr).multiplyScalar(0.5);
    const nextMid = new THREE.Vector2().addVectors(pCurr, pNext).multiplyScalar(0.5);

    const v1 = new THREE.Vector2().subVectors(pCurr, pPrev);
    const v2 = new THREE.Vector2().subVectors(pNext, pCurr);
    const len1 = v1.length();
    const len2 = v2.length();
    const cos = len1 > 1e-5 && len2 > 1e-5 ? v1.dot(v2) / (len1 * len2) : 1;

    // Keep sharp cut corners crisp; smooth continuous curved arcs with quadratic splines
    if (cos < 0.72) {
      shape.lineTo(pCurr.x, pCurr.y);
      shape.lineTo(nextMid.x, nextMid.y);
    } else {
      shape.quadraticCurveTo(pCurr.x, pCurr.y, nextMid.x, nextMid.y);
    }
    void prevMid;
  }
  shape.closePath();
  return shape;
}

function createBrushedMetalTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#c8c8c8';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y++) {
      const n = Math.sin(y * 12.9898) * 43758.5453;
      const frac = n - Math.floor(n);
      const shade = Math.floor(188 + frac * 42);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(0, y, 256, 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

export const HeroChrome3D: React.FC<HeroChrome3DProps> = ({
  scrollRotX,
  scrollRotY,
  interactive,
  orbitHint,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const userOrbitRef = useRef({ x: 0, y: 0 });
  const targetOrbitRef = useRef({ x: 0, y: 0 });
  const scrollRotRef = useRef({ x: scrollRotX, y: scrollRotY });
  const requestRenderRef = useRef<(() => void) | null>(null);
  const dragStartRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);

  useEffect(() => {
    scrollRotRef.current = { x: scrollRotX, y: scrollRotY };
    requestRenderRef.current?.();
  }, [scrollRotX, scrollRotY]);

  useEffect(() => {
    const mount = containerRef.current;
    if (!mount) return;

    const isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = Math.max(260, mount.clientWidth);
    const height = Math.max(260, mount.clientHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 0, 6.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    mount.appendChild(renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    const brushedGrainTex = createBrushedMetalTexture(
      renderer.capabilities.getMaxAnisotropy()
    );

    // 4-part brushed satin silver / machined chrome 3D monogram
    const group = new THREE.Group();

    const brushedSilverFace = new THREE.MeshPhysicalMaterial({
      color: 0xeaf0f6,
      metalness: 0.94,
      roughness: 0.22,
      roughnessMap: brushedGrainTex,
      bumpMap: brushedGrainTex,
      bumpScale: 0.003,
      anisotropy: 0.85,
      clearcoat: 0.5,
      clearcoatRoughness: 0.14,
      envMapIntensity: 1.85,
    });

    const mirrorChromeSide = new THREE.MeshPhysicalMaterial({
      color: 0xdce4ef,
      metalness: 0.98,
      roughness: 0.09,
      clearcoat: 0.9,
      clearcoatRoughness: 0.06,
      envMapIntensity: 2.15,
    });

    const titaniumInnerCore = new THREE.MeshPhysicalMaterial({
      color: 0x1e2c3b,
      metalness: 0.88,
      roughness: 0.48,
      clearcoat: 0.2,
      envMapIntensity: 1.35,
    });

    const worldScale = 2.48 / BRAND_LOGO_VIEWBOX_HEIGHT;
    const depth = 0.34;
    const extrudeSettings: THREE.ExtrudeGeometryOptions = {
      depth,
      bevelEnabled: true,
      bevelSegments: 7,
      steps: 1,
      bevelSize: 0.024,
      bevelThickness: 0.028,
      curveSegments: 6,
    };

    const upperShape = buildLogoShape(RIBBON_UPPER_CONTOUR, worldScale);
    const lowerShape = buildLogoShape(RIBBON_LOWER_CONTOUR, worldScale);

    const rawUpperGeo = new THREE.ExtrudeGeometry(upperShape, extrudeSettings);
    const upperGeo = toCreasedNormals(rawUpperGeo, Math.PI / 5);
    rawUpperGeo.dispose();
    upperGeo.translate(0, 0, -depth * 0.5);

    const rawLowerGeo = new THREE.ExtrudeGeometry(lowerShape, extrudeSettings);
    const lowerGeo = toCreasedNormals(rawLowerGeo, Math.PI / 5);
    rawLowerGeo.dispose();
    lowerGeo.translate(0, 0, -depth * 0.5);

    const upperMesh = new THREE.Mesh(upperGeo, [brushedSilverFace, mirrorChromeSide]);
    const lowerMesh = new THREE.Mesh(lowerGeo, [brushedSilverFace, mirrorChromeSide]);
    group.add(upperMesh, lowerMesh);

    // Subtle machined dark-titanium inner seam cores for crisp side-angle depth
    const coreExtrudeSettings: THREE.ExtrudeGeometryOptions = {
      depth: 0.12,
      bevelEnabled: false,
      steps: 1,
      curveSegments: 16,
    };
    const upperCoreGeo = new THREE.ExtrudeGeometry(upperShape, coreExtrudeSettings);
    upperCoreGeo.translate(0, 0, -0.06);
    const upperCoreMesh = new THREE.Mesh(upperCoreGeo, titaniumInnerCore);
    upperCoreMesh.scale.set(0.986, 0.986, 1);

    const lowerCoreGeo = new THREE.ExtrudeGeometry(lowerShape, coreExtrudeSettings);
    lowerCoreGeo.translate(0, 0, -0.06);
    const lowerCoreMesh = new THREE.Mesh(lowerCoreGeo, titaniumInnerCore);
    lowerCoreMesh.scale.set(0.986, 0.986, 1);

    group.add(upperCoreMesh, lowerCoreMesh);

    group.rotation.set(0.14, -1.12, 0.0);
    scene.add(group);

    // Studio metallic lighting rig matching brushed silver 3/4 look with subtle cyan rim
    const hemi = new THREE.HemisphereLight(0xf1f5f9, 0x0b1624, 1.05);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfffaf2, 2.6);
    keyLight.position.set(3.8, 5.2, 4.8);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xdbeafe, 1.35);
    fillLight.position.set(-4.2, 1.8, 3.6);
    scene.add(fillLight);

    const rimCyan = new THREE.DirectionalLight(0x17c1fe, 3.4);
    rimCyan.position.set(-5.2, 2.4, -2.4);
    scene.add(rimCyan);

    const rimBottom = new THREE.DirectionalLight(0xcbd5e1, 1.8);
    rimBottom.position.set(2.4, -4.6, -2.2);
    scene.add(rimBottom);

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;

        const dx = targetOrbitRef.current.x - userOrbitRef.current.x;
        const dy = targetOrbitRef.current.y - userOrbitRef.current.y;
        const easing = isSoftwareGl ? 1 : 0.14;
        userOrbitRef.current.x += dx * easing;
        userOrbitRef.current.y += dy * easing;

        group.rotation.x = 0.14 + scrollRotRef.current.x + userOrbitRef.current.x;
        group.rotation.y = -1.12 + scrollRotRef.current.y + userOrbitRef.current.y;

        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty || (!isSoftwareGl && (Math.abs(dx) > 0.002 || Math.abs(dy) > 0.002))) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    requestRenderRef.current = requestRender;
    requestRender();
    setIsReady(true);

    const handleResize = () => {
      if (!mount || disposed) return;
      const w = Math.max(260, mount.clientWidth);
      const h = Math.max(260, mount.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', handleResize);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      upperGeo.dispose();
      lowerGeo.dispose();
      upperCoreGeo.dispose();
      lowerCoreGeo.dispose();
      brushedSilverFace.dispose();
      mirrorChromeSide.dispose();
      titaniumInnerCore.dispose();
      brushedGrainTex.dispose();
      envTexture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!interactive) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      ox: targetOrbitRef.current.x,
      oy: targetOrbitRef.current.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    targetOrbitRef.current.y = dragStartRef.current.oy + dx * 0.012;
    targetOrbitRef.current.x = Math.max(-1.1, Math.min(1.1, dragStartRef.current.ox + dy * 0.012));
    requestRenderRef.current?.();
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    dragStartRef.current = null;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (!interactive) return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      targetOrbitRef.current.y -= 0.25;
      requestRenderRef.current?.();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      targetOrbitRef.current.y += 0.25;
      requestRenderRef.current?.();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      targetOrbitRef.current.x = Math.max(-1.1, targetOrbitRef.current.x - 0.2);
      requestRenderRef.current?.();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      targetOrbitRef.current.x = Math.min(1.1, targetOrbitRef.current.x + 0.2);
      requestRenderRef.current?.();
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      targetOrbitRef.current = { x: 0, y: 0 };
      requestRenderRef.current?.();
    }
  };

  return (
    <div className="hero-object">
      <div
        ref={containerRef}
        className={`chrome-model ${isReady ? 'is-ready' : ''}`}
      />
      <button
        type="button"
        className={`chrome-orbit-control ${isDragging ? 'is-dragging' : ''}`}
        aria-label={orbitHint}
        disabled={!interactive}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
      />
    </div>
  );
};
