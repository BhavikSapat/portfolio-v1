import React, { useEffect, useState } from 'react';
import { computeTransitionTiles } from '../utils/portfolioLogic';
import { BrandMark } from './BrandMark';

interface PageTransitionProps {
  phase: 'idle' | 'covering' | 'revealing';
}

export const PageTransition: React.FC<PageTransitionProps> = ({ phase }) => {
  const [coverActive, setCoverActive] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 800px)').matches : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 800px)');
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (phase === 'idle') {
      setCoverActive(false);
      return;
    }

    if (phase === 'covering') {
      // Mount at scaleY(0) first, then smoothly sweep to scaleY(1) on next animation frame
      setCoverActive(false);
      let raf2 = 0;
      const raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => {
          setCoverActive(true);
        });
      });
      return () => {
        cancelAnimationFrame(raf1);
        if (raf2) cancelAnimationFrame(raf2);
      };
    }

    if (phase === 'revealing') {
      setCoverActive(false);
    }
  }, [phase]);

  if (phase === 'idle') return null;

  const isCovering = phase === 'covering';
  const scaled = isCovering ? coverActive : false;
  const grid = computeTransitionTiles(isMobile);
  const cols = Array.from({ length: grid.count });

  return (
    <div className="page-transition" aria-hidden="true">
      <div className="transition-tiles">
        {cols.map((_, idx) => {
          const delay = Math.abs(idx - grid.center) * grid.stepMs;
          const trailDelay = isCovering ? delay : delay + grid.trailGapMs;
          const coverDelay = isCovering ? delay + grid.trailGapMs : delay;
          return (
            <div key={idx} className="transition-tile">
              <span
                className="transition-trail"
                style={{
                  transform: scaled ? 'scaleY(1)' : 'scaleY(0)',
                  transformOrigin: isCovering ? 'bottom' : 'top',
                  transitionDelay: `${trailDelay}ms`,
                }}
              />
              <span
                className="transition-cover"
                style={{
                  transform: scaled ? 'scaleY(1)' : 'scaleY(0)',
                  transformOrigin: isCovering ? 'bottom' : 'top',
                  transitionDelay: `${coverDelay}ms`,
                }}
              />
            </div>
          );
        })}
      </div>
      <div
        className="transition-brand"
        style={{
          opacity: scaled ? 1 : 0,
          transform: scaled ? 'scale(1)' : 'scale(0.92)',
        }}
      >
        <BrandMark className="w-full h-full text-[#f5f5f2]" />
      </div>
    </div>
  );
};
