import React, { useEffect, useState, useRef } from 'react';
import { soundEngine } from '../utils/soundEngine';

interface TrailPoint {
  x: number;
  y: number;
  color: string;
  size: number;
  opacity: number;
  id: number;
}

interface ClickParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  life: number;
  id: number;
}

const NEON_PALETTE = ['#ff007f', '#00f5ff', '#39ff14', '#9d4edd', '#ffaa00'];

interface PixelCursorProps {
  enabled: boolean;
}

export const PixelCursor: React.FC<PixelCursorProps> = ({ enabled }) => {
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [isPointer, setIsPointer] = useState(false);
  const [isClicking, setIsClicking] = useState(false);
  const [trail, setTrail] = useState<TrailPoint[]>([]);
  const [particles, setParticles] = useState<ClickParticle[]>([]);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const trailIdRef = useRef(0);
  const particleIdRef = useRef(0);
  const colorIndexRef = useRef(0);

  useEffect(() => {
    // Detect touch device
    if (typeof window !== 'undefined') {
      const isTouch = window.matchMedia('(pointer: coarse)').matches;
      setIsTouchDevice(isTouch);
    }
  }, []);

  // Update body class for hiding default cursor when custom pixel cursor is enabled on desktop
  useEffect(() => {
    if (enabled && !isTouchDevice) {
      document.body.classList.add('custom-cursor-active');
    } else {
      document.body.classList.remove('custom-cursor-active');
    }
    return () => {
      document.body.classList.remove('custom-cursor-active');
    };
  }, [enabled, isTouchDevice]);

  // Pointer position and interactive element detection
  useEffect(() => {
    if (!enabled || isTouchDevice) return;

    const handleMouseMove = (e: MouseEvent) => {
      const x = e.clientX;
      const y = e.clientY;
      setPos({ x, y });

      // Detect clickable elements under cursor
      const target = e.target as HTMLElement | null;
      if (target) {
        const clickable = target.closest(
          'button, a, input, select, textarea, [role="button"], label, .interactive-hover, [data-interactive="true"]'
        );
        setIsPointer(!!clickable);
      }

      // Add to trail
      colorIndexRef.current = (colorIndexRef.current + 1) % NEON_PALETTE.length;
      const nextColor = NEON_PALETTE[colorIndexRef.current];

      setTrail((prev) => [
        {
          x,
          y,
          color: nextColor,
          size: isPointer ? 8 : 6,
          opacity: 0.9,
          id: ++trailIdRef.current,
        },
        ...prev.slice(0, 10), // keep last 10 points
      ]);
    };

    const handleMouseDown = (e: MouseEvent) => {
      setIsClicking(true);
      soundEngine.playClick();

      // Create burst particles
      const burst: ClickParticle[] = [];
      const numParticles = 8;
      for (let i = 0; i < numParticles; i++) {
        const angle = (Math.PI * 2 * i) / numParticles;
        const speed = 2 + Math.random() * 3.5;
        burst.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: NEON_PALETTE[i % NEON_PALETTE.length],
          life: 1.0,
          id: ++particleIdRef.current,
        });
      }
      setParticles((prev) => [...prev, ...burst]);
    };

    const handleMouseUp = () => {
      setIsClicking(false);
    };

    // Attach listener with hover sound on clickable elements
    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('button, a, [role="button"]')) {
        soundEngine.playHover();
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('mouseover', handleMouseOver);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('mouseover', handleMouseOver);
    };
  }, [enabled, isTouchDevice, isPointer]);

  // Particle & trail fade loop
  useEffect(() => {
    if (!enabled || isTouchDevice) return;

    let animId: number;
    const animate = () => {
      // Fade trail
      setTrail((prev) =>
        prev
          .map((pt) => ({
            ...pt,
            opacity: pt.opacity * 0.82,
            size: Math.max(2, pt.size * 0.92),
          }))
          .filter((pt) => pt.opacity > 0.05)
      );

      // Animate click burst particles
      setParticles((prev) =>
        prev
          .map((p) => ({
            ...p,
            x: p.x + p.vx,
            y: p.y + p.vy,
            vx: p.vx * 0.92,
            vy: p.vy * 0.92 + 0.15, // slight gravity
            life: p.life - 0.045,
          }))
          .filter((p) => p.life > 0.05)
      );

      animId = requestAnimationFrame(animate);
    };

    animId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animId);
  }, [enabled, isTouchDevice]);

  if (!enabled || isTouchDevice) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-[9999] overflow-hidden select-none">
      {/* Neon Trail Particles */}
      {trail.map((point) => (
        <div
          key={point.id}
          className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none transition-none"
          style={{
            left: `${point.x}px`,
            top: `${point.y}px`,
            width: `${point.size}px`,
            height: `${point.size}px`,
            backgroundColor: point.color,
            opacity: point.opacity,
            boxShadow: `0 0 6px ${point.color}`,
            borderRadius: '1px',
          }}
        />
      ))}

      {/* Click Burst Particles */}
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute pointer-events-none"
          style={{
            left: `${p.x}px`,
            top: `${p.y}px`,
            width: `${Math.round(4 * p.life)}px`,
            height: `${Math.round(4 * p.life)}px`,
            backgroundColor: p.color,
            opacity: p.life,
            boxShadow: `0 0 8px ${p.color}`,
          }}
        />
      ))}

      {/* Custom 90s Pixel Cursor Graphics */}
      <div
        className="absolute pointer-events-none will-change-transform"
        style={{
          transform: `translate3d(${pos.x}px, ${pos.y}px, 0) scale(${isClicking ? 0.9 : 1})`,
          transition: 'transform 0.05s ease-out',
        }}
      >
        {isPointer ? (
          /* Pixelated Targeting Reticle / Hand */
          <div className="relative -left-3 -top-3">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="drop-shadow-[0_0_8px_rgba(0,245,255,0.8)]"
            >
              {/* Outer retro brackets */}
              <rect x="2" y="2" width="6" height="2" fill="#00f5ff" />
              <rect x="2" y="2" width="2" height="6" fill="#00f5ff" />
              <rect x="16" y="2" width="6" height="2" fill="#00f5ff" />
              <rect x="20" y="2" width="2" height="6" fill="#00f5ff" />
              <rect x="2" y="20" width="6" height="2" fill="#00f5ff" />
              <rect x="2" y="16" width="2" height="6" fill="#00f5ff" />
              <rect x="16" y="20" width="6" height="2" fill="#00f5ff" />
              <rect x="20" y="16" width="2" height="6" fill="#00f5ff" />
              {/* Center neon diamond */}
              <rect x="11" y="11" width="3" height="3" fill="#ff007f" />
            </svg>
          </div>
        ) : (
          /* Pixelated Arrow Pointer */
          <div className="relative left-0 top-0">
            <svg
              width="22"
              height="22"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="drop-shadow-[0_0_6px_rgba(255,0,127,0.8)]"
            >
              {/* Pixelated Arrow Black Outline */}
              <path
                d="M0 0V14L4 10L7 16L9 15L6 9L11 9L0 0Z"
                fill="#000000"
              />
              {/* Pixelated Inner Neon Magenta / Violet Fill */}
              <path
                d="M1 2V12L4 9L7 14L8 13.5L5 8.5L9.5 8.5L1 2Z"
                fill="#ff007f"
              />
              {/* Neon highlight tip */}
              <rect x="1" y="2" width="2" height="2" fill="#39ff14" />
            </svg>
          </div>
        )}
      </div>
    </div>
  );
};
