import React, { useCallback, useEffect, useRef, useState } from 'react';
import { computeFluidTextInto } from '../utils/portfolioLogic';

interface FluidFooterSignatureProps {
  text: string;
}

/**
 * Renders the footer brand signature as crisp static typography at rest,
 * switching seamlessly on hover to a pre-warmed, zero-allocation, dirty-rect
 * optimized fluid wave canvas with zero lag.
 */
export const FluidFooterSignature: React.FC<FluidFooterSignatureProps> = ({ text }) => {
  const wrapRef = useRef<HTMLSpanElement | null>(null);
  const textRef = useRef<HTMLSpanElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bufferCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const bufferSrcRef = useRef<{
    data: Uint8ClampedArray;
    u32: Uint32Array;
    width: number;
    height: number;
    text: string;
    fontKey: string;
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
    (width: number, height: number) => {
      const textEl = textRef.current;
      const wrapEl = wrapRef.current;
      if (!textEl || !wrapEl || width <= 0 || height <= 0) return null;

      const style = window.getComputedStyle(textEl);
      const fontKey = `${style.fontWeight}|${style.fontSize}|${style.fontFamily}|${style.letterSpacing}`;
      const existing = bufferSrcRef.current;

      if (
        existing &&
        existing.width === width &&
        existing.height === height &&
        existing.text === text &&
        existing.fontKey === fontKey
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

      bctx.clearRect(0, 0, width, height);
      bctx.fillStyle = '#f5f5f2';
      bctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      bctx.textAlign = 'center';
      bctx.textBaseline = 'alphabetic';

      if ('letterSpacing' in bctx && style.letterSpacing && style.letterSpacing !== 'normal') {
        (bctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing =
          style.letterSpacing;
      }

      const wrapRect = wrapEl.getBoundingClientRect();
      const textRect = textEl.getBoundingClientRect();
      const centerX = textRect.left - wrapRect.left + textRect.width * 0.5;
      const metrics = bctx.measureText(text);
      const fontAscent =
        typeof metrics.fontBoundingBoxAscent === 'number'
          ? metrics.fontBoundingBoxAscent
          : metrics.actualBoundingBoxAscent;
      const fontDescent =
        typeof metrics.fontBoundingBoxDescent === 'number'
          ? metrics.fontBoundingBoxDescent
          : metrics.actualBoundingBoxDescent;
      const baselineY =
        textRect.top - wrapRect.top + textRect.height * 0.5 + (fontAscent - fontDescent) * 0.5;

      bctx.fillText(text, centerX, baselineY);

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
        text,
        fontKey,
      };

      bufferSrcRef.current = next;
      outImageRef.current = outImg;
      outU32Ref.current = outU32;
      fullPaintNeededRef.current = true;
      prevDirtyRef.current.active = false;
      return next;
    },
    [text]
  );

  const drawFrame = useCallback(
    (nowMs: number) => {
      const wrap = wrapRef.current;
      const canvas = canvasRef.current;
      const st = stateRef.current;

      if (!wrap || !canvas) {
        st.rafId = 0;
        st.lastMs = 0;
        setCanvasActive(false);
        return;
      }

      const width = Math.max(1, Math.round(wrap.clientWidth));
      const height = Math.max(1, Math.round(wrap.clientHeight));

      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }

      const ctx = canvas.getContext('2d');
      const src = ensureBuffer(width, height);
      const outImg = outImageRef.current;
      const outU32 = outU32Ref.current;
      if (!ctx || !src || !outImg || !outU32) {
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

      const srcData = src.data;
      const srcU32 = src.u32;
      const dstData = outImg.data;
      const prev = prevDirtyRef.current;

      // Restore previous dirty rectangle back to clean sharp source via tight Uint32 row copy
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

      const radius = Math.min(170, Math.max(110, width * 0.145));
      const timeSec = nowMs * 0.001;

      const minX = Math.max(0, Math.floor(st.smoothX - radius));
      const maxX = Math.min(width - 1, Math.ceil(st.smoothX + radius));
      const minY = Math.max(0, Math.floor(st.smoothY - radius));
      const maxY = Math.min(height - 1, Math.ceil(st.smoothY + radius));
      const radiusSq = radius * radius;
      const sample = sampleBufRef.current;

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

          const sx = x - sample[0];
          const sy = y - sample[1];
          const dstIdx = (rowBase + x) * 4;

          if (sx < 0 || sy < 0 || sx >= width - 1 || sy >= height - 1) {
            dstData[dstIdx + 3] = 0;
            continue;
          }

          const x0 = sx | 0;
          const y0 = sy | 0;
          const fx = sx - x0;
          const fy = sy - y0;
          const ifx = 1 - fx;
          const ify = 1 - fy;

          const i00 = (y0 * width + x0) * 4 + 3;
          const i10 = i00 + 4;
          const i01 = i00 + width * 4;
          const i11 = i01 + 4;

          const alpha =
            srcData[i00] * ifx * ify +
            srcData[i10] * fx * ify +
            srcData[i01] * ifx * fy +
            srcData[i11] * fx * fy;

          if (alpha < 1) {
            dstData[dstIdx + 3] = 0;
            continue;
          }

          const tint = sample[2];
          dstData[dstIdx] = (245 - 222 * tint) | 0;
          dstData[dstIdx + 1] = (245 - 52 * tint) | 0;
          dstData[dstIdx + 2] = (242 + 12 * tint) | 0;
          dstData[dstIdx + 3] = alpha > 255 ? 255 : alpha | 0;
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
      const wrap = wrapRef.current;
      if (!wrap) return;

      const rect = wrap.getBoundingClientRect();
      const localX = clientX - rect.left;
      const localY = clientY - rect.top;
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

  // Pre-warm rasterized signature bitmap cleanly after font load & layout so first hover has 0 lag
  useEffect(() => {
    let cancelled = false;
    const warm = () => {
      if (cancelled) return;
      const wrap = wrapRef.current;
      if (!wrap) return;
      ensureBuffer(Math.round(wrap.clientWidth), Math.round(wrap.clientHeight));
    };

    const fonts = document.fonts;
    if (fonts?.ready) {
      fonts.ready.then(() => {
        if (!cancelled) requestAnimationFrame(warm);
      });
    } else {
      requestAnimationFrame(warm);
    }

    const wrap = wrapRef.current;
    const ro =
      typeof ResizeObserver !== 'undefined' && wrap
        ? new ResizeObserver(() => {
            bufferSrcRef.current = null;
            warm();
          })
        : null;
    if (ro && wrap) ro.observe(wrap);

    return () => {
      cancelled = true;
      ro?.disconnect();
    };
  }, [ensureBuffer]);

  useEffect(() => {
    const st = stateRef.current;
    return () => {
      if (st.rafId) {
        cancelAnimationFrame(st.rafId);
      }
    };
  }, []);

  return (
    <span
      ref={wrapRef}
      className="fluid-signature-stage"
      onPointerEnter={(e) => wakeFluid(e.clientX, e.clientY, true)}
      onPointerMove={(e) => wakeFluid(e.clientX, e.clientY, false)}
      onPointerLeave={() => {
        stateRef.current.hovered = false;
      }}
    >
      <span
        ref={textRef}
        className={`fluid-signature-text ${canvasActive ? 'is-fluid-active' : ''}`}
        aria-hidden="true"
      >
        {text}
      </span>
      <canvas ref={canvasRef} className="fluid-signature-canvas" aria-hidden="true" />
    </span>
  );
};
