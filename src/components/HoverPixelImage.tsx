import React, { useCallback, useEffect, useRef, useState } from 'react';
import { computeFluidTextInto } from '../utils/portfolioLogic';

interface HoverPixelImageProps {
  src: string;
  alt: string;
  loading?: 'lazy' | 'eager';
  className?: string;
}

function parseObjectPositionFraction(raw: string): [number, number] {
  const parts = raw.trim().split(/\s+/);
  const toFrac = (token: string | undefined, fallback: number): number => {
    if (!token) return fallback;
    if (token === 'left' || token === 'top') return 0;
    if (token === 'right' || token === 'bottom') return 1;
    if (token === 'center') return 0.5;
    if (token.endsWith('%')) {
      const n = parseFloat(token);
      return Number.isFinite(n) ? Math.max(0, Math.min(1, n / 100)) : fallback;
    }
    return fallback;
  };
  return [toFrac(parts[0], 0.5), toFrac(parts[1], 0.5)];
}

/**
 * Renders a sharp photograph at rest and switches seamlessly on hover to the
 * same viscous liquid wave displacement and cyan crest shader used on the
 * footer signature—driven by zero-allocation dirty-rect bilinear sampling.
 */
export const HoverPixelImage: React.FC<HoverPixelImageProps> = ({
  src,
  alt,
  loading = 'lazy',
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bufferCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const bufferSrcRef = useRef<{
    data: Uint8ClampedArray;
    u32: Uint32Array;
    width: number;
    height: number;
    src: string;
    objPos: string;
  } | null>(null);
  const outImageRef = useRef<ImageData | null>(null);
  const outU32Ref = useRef<Uint32Array | null>(null);
  const fullPaintNeededRef = useRef(true);
  const prevDirtyRef = useRef({
    active: false,
    minX: 0,
    minY: 0,
    maxX: 0,
    maxY: 0,
  });
  const sampleBufRef = useRef(new Float64Array(3));

  const [canvasActive, setCanvasActive] = useState(false);

  const stateRef = useRef({
    pointerX: 0,
    pointerY: 0,
    smoothX: 0,
    smoothY: 0,
    velX: 0,
    velY: 0,
    energy: 0,
    hovered: false,
    lastMs: 0,
    rafId: 0,
  });

  const ensureBuffer = useCallback(
    (img: HTMLImageElement, width: number, height: number) => {
      const currentSrc = img.currentSrc || src;
      const objPos = window.getComputedStyle(img).objectPosition || '50% 50%';
      const existing = bufferSrcRef.current;

      if (
        existing &&
        existing.width === width &&
        existing.height === height &&
        existing.src === currentSrc &&
        existing.objPos === objPos
      ) {
        return existing;
      }

      let buffer = bufferCanvasRef.current;
      if (!buffer) {
        buffer = document.createElement('canvas');
        bufferCanvasRef.current = buffer;
      }
      buffer.width = width;
      buffer.height = height;

      const bctx = buffer.getContext('2d', { willReadFrequently: true });
      if (!bctx) return null;

      const imgAspect = img.naturalWidth / img.naturalHeight;
      const boxAspect = width / height;
      const [posX, posY] = parseObjectPositionFraction(objPos);

      let sx = 0;
      let sy = 0;
      let sw = img.naturalWidth;
      let sh = img.naturalHeight;

      if (imgAspect > boxAspect) {
        sw = img.naturalHeight * boxAspect;
        sx = (img.naturalWidth - sw) * posX;
      } else {
        sh = img.naturalWidth / boxAspect;
        sy = (img.naturalHeight - sh) * posY;
      }

      bctx.imageSmoothingEnabled = true;
      bctx.imageSmoothingQuality = 'high';
      bctx.clearRect(0, 0, width, height);
      bctx.drawImage(img, sx, sy, sw, sh, 0, 0, width, height);

      const imgData = bctx.getImageData(0, 0, width, height);
      const srcU32 = new Uint32Array(imgData.data.buffer);
      const outImg = bctx.createImageData(width, height);
      outImg.data.set(imgData.data);
      const outU32 = new Uint32Array(outImg.data.buffer);

      const next = {
        data: imgData.data,
        u32: srcU32,
        width,
        height,
        src: currentSrc,
        objPos,
      };

      bufferSrcRef.current = next;
      outImageRef.current = outImg;
      outU32Ref.current = outU32;
      fullPaintNeededRef.current = true;
      prevDirtyRef.current.active = false;
      return next;
    },
    [src]
  );

  const drawFrame = useCallback(
    (nowMs: number) => {
      const canvas = canvasRef.current;
      const img = imgRef.current;
      const container = containerRef.current;
      const st = stateRef.current;

      if (!canvas || !img || !container) {
        st.rafId = 0;
        st.lastMs = 0;
        setCanvasActive(false);
        return;
      }

      const width = Math.max(1, Math.round(container.clientWidth));
      const height = Math.max(1, Math.round(container.clientHeight));
      if (width <= 1 || height <= 1 || !img.complete || img.naturalWidth === 0) {
        st.rafId = 0;
        st.lastMs = 0;
        setCanvasActive(false);
        return;
      }

      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }

      const ctx = canvas.getContext('2d');
      const srcBuf = ensureBuffer(img, width, height);
      const outImg = outImageRef.current;
      const outU32 = outU32Ref.current;
      if (!ctx || !srcBuf || !outImg || !outU32) {
        st.rafId = 0;
        st.lastMs = 0;
        setCanvasActive(false);
        return;
      }

      const dt =
        st.lastMs > 0 ? Math.min(0.05, Math.max(0.001, (nowMs - st.lastMs) / 1000)) : 1 / 60;
      st.lastMs = nowMs;

      const targetEnergy = st.hovered ? 1 : 0;
      const energyRate = st.hovered ? 11.0 : 6.0;
      st.energy += (targetEnergy - st.energy) * (1 - Math.exp(-energyRate * dt));

      const followAlpha = 1 - Math.exp(-16.0 * dt);
      st.smoothX += (st.pointerX - st.smoothX) * followAlpha;
      st.smoothY += (st.pointerY - st.smoothY) * followAlpha;

      const velDecay = Math.exp(-8.0 * dt);
      st.velX *= velDecay;
      st.velY *= velDecay;

      const srcData = srcBuf.data;
      const srcU32 = srcBuf.u32;
      const dstData = outImg.data;
      const prev = prevDirtyRef.current;

      // Restore previous dirty rectangle back to crisp original pixels via fast Uint32 copy
      if (prev.active) {
        for (let y = prev.minY; y <= prev.maxY; y++) {
          const rowOff = y * width;
          for (let x = prev.minX; x <= prev.maxX; x++) {
            outU32[rowOff + x] = srcU32[rowOff + x];
          }
        }
      }

      if (!st.hovered && st.energy < 0.008) {
        st.energy = 0;
        st.velX = 0;
        st.velY = 0;
        st.lastMs = 0;
        st.rafId = 0;
        prev.active = false;
        fullPaintNeededRef.current = true;
        ctx.clearRect(0, 0, width, height);
        setCanvasActive(false);
        return;
      }

      const radius = Math.min(200, Math.max(135, width * 0.22));
      const timeSec = nowMs * 0.001;

      const minX = Math.max(0, Math.floor(st.smoothX - radius));
      const maxX = Math.min(width - 1, Math.ceil(st.smoothX + radius));
      const minY = Math.max(0, Math.floor(st.smoothY - radius));
      const maxY = Math.min(height - 1, Math.ceil(st.smoothY + radius));
      const radiusSq = radius * radius;
      const sample = sampleBufRef.current;
      const maxSampleX = width - 1.001;
      const maxSampleY = height - 1.001;
      const rowBytes = width * 4;

      for (let y = minY; y <= maxY; y++) {
        const dyPtr = y - st.smoothY;
        const dySq = dyPtr * dyPtr;
        const rowBase = y * width;

        for (let x = minX; x <= maxX; x++) {
          const dxPtr = x - st.smoothX;
          if (dxPtr * dxPtr + dySq >= radiusSq) continue;

          computeFluidTextInto(
            sample,
            x,
            y,
            st.smoothX,
            st.smoothY,
            st.velX,
            st.velY,
            st.energy,
            timeSec,
            radius
          );

          let sx = x - sample[0];
          let sy = y - sample[1];
          if (sx < 0) sx = 0;
          else if (sx > maxSampleX) sx = maxSampleX;
          if (sy < 0) sy = 0;
          else if (sy > maxSampleY) sy = maxSampleY;

          const x0 = sx | 0;
          const y0 = sy | 0;
          const fx = sx - x0;
          const fy = sy - y0;
          const ifx = 1 - fx;
          const ify = 1 - fy;

          const w00 = ifx * ify;
          const w10 = fx * ify;
          const w01 = ifx * fy;
          const w11 = fx * fy;

          const i00 = (y0 * width + x0) * 4;
          const i10 = i00 + 4;
          const i01 = i00 + rowBytes;
          const i11 = i01 + 4;

          const r =
            srcData[i00] * w00 +
            srcData[i10] * w10 +
            srcData[i01] * w01 +
            srcData[i11] * w11;
          const g =
            srcData[i00 + 1] * w00 +
            srcData[i10 + 1] * w10 +
            srcData[i01 + 1] * w01 +
            srcData[i11 + 1] * w11;
          const b =
            srcData[i00 + 2] * w00 +
            srcData[i10 + 2] * w10 +
            srcData[i01 + 2] * w01 +
            srcData[i11 + 2] * w11;

          const dstIdx = (rowBase + x) * 4;
          dstData[dstIdx] = r | 0;
          dstData[dstIdx + 1] = g | 0;
          dstData[dstIdx + 2] = b | 0;
          dstData[dstIdx + 3] = 255;
        }
      }

      if (fullPaintNeededRef.current) {
        ctx.putImageData(outImg, 0, 0);
        fullPaintNeededRef.current = false;
      } else {
        const uMinX = prev.active ? Math.min(prev.minX, minX) : minX;
        const uMinY = prev.active ? Math.min(prev.minY, minY) : minY;
        const uMaxX = prev.active ? Math.max(prev.maxX, maxX) : maxX;
        const uMaxY = prev.active ? Math.max(prev.maxY, maxY) : maxY;
        ctx.putImageData(outImg, 0, 0, uMinX, uMinY, uMaxX - uMinX + 1, uMaxY - uMinY + 1);
      }

      prev.active = true;
      prev.minX = minX;
      prev.minY = minY;
      prev.maxX = maxX;
      prev.maxY = maxY;

      st.rafId = requestAnimationFrame(drawFrame);
    },
    [ensureBuffer]
  );

  const wakeFluid = useCallback(
    (clientX: number, clientY: number, isEnter = false) => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const scaleX = rect.width > 0 ? container.clientWidth / rect.width : 1;
      const scaleY = rect.height > 0 ? container.clientHeight / rect.height : 1;
      const localX = (clientX - rect.left) * scaleX;
      const localY = (clientY - rect.top) * scaleY;
      const st = stateRef.current;

      if (isEnter && (!st.hovered || st.energy < 0.02)) {
        st.smoothX = localX;
        st.smoothY = localY;
        st.velX = 0;
        st.velY = 0;
      } else {
        const moveX = localX - st.pointerX;
        const moveY = localY - st.pointerY;
        st.velX = Math.max(-32, Math.min(32, st.velX * 0.65 + moveX * 0.55));
        st.velY = Math.max(-24, Math.min(24, st.velY * 0.65 + moveY * 0.55));
      }

      st.pointerX = localX;
      st.pointerY = localY;
      st.hovered = true;
      setCanvasActive(true);

      if (!st.rafId) {
        st.lastMs = 0;
        st.rafId = requestAnimationFrame(drawFrame);
      }
    },
    [drawFrame]
  );

  // Pre-warm buffer on load & resize so first hover activates with zero lag
  useEffect(() => {
    bufferSrcRef.current = null;
    const img = imgRef.current;
    const container = containerRef.current;
    if (!img || !container) return;

    const warm = () => {
      if (!img.complete || img.naturalWidth === 0) return;
      const w = Math.round(container.clientWidth);
      const h = Math.round(container.clientHeight);
      if (w > 1 && h > 1) ensureBuffer(img, w, h);
    };

    if (img.complete) warm();
    else img.addEventListener('load', warm, { once: true });

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            bufferSrcRef.current = null;
            warm();
          })
        : null;
    ro?.observe(container);

    return () => {
      img.removeEventListener('load', warm);
      ro?.disconnect();
    };
  }, [src, ensureBuffer]);

  useEffect(() => {
    const st = stateRef.current;
    return () => {
      if (st.rafId) {
        cancelAnimationFrame(st.rafId);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`pixel-image-stage ${canvasActive ? 'is-fluid-active' : ''} ${className}`}
      onPointerEnter={(e) => wakeFluid(e.clientX, e.clientY, true)}
      onPointerMove={(e) => wakeFluid(e.clientX, e.clientY, false)}
      onPointerLeave={() => {
        stateRef.current.hovered = false;
      }}
    >
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading={loading}
        referrerPolicy="no-referrer"
      />
      <canvas ref={canvasRef} className="pixel-hover-canvas" aria-hidden="true" />
    </div>
  );
};
