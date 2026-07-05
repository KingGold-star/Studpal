import React, { useState, useEffect, useRef } from 'react';

interface CustomCursorProps {
  enabled: boolean;
  trailEnabled: boolean;
  cursorStyle?: 'mascot' | 'magic-stick';
}

export default function CustomCursor({ enabled, trailEnabled, cursorStyle = 'mascot' }: CustomCursorProps) {
  const [hoverType, setHoverType] = useState<
    'none' | 'button' | 'link' | 'input' | 'card' | 'quiz' | 'coach' | 'achievement'
  >('none');
  const [isIdle, setIsIdle] = useState(false);
  const [isTouch, setIsTouch] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [lowPerformance, setLowPerformance] = useState(false);
  const [isClicked, setIsClicked] = useState(false);

  // Refs for direct DOM manipulation to bypass React state-trigger re-renders
  const cursorContainerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const faceGroupRef = useRef<SVGGElement>(null);
  const trailRefs = useRef<(HTMLDivElement | null)[]>([]);
  const nextParticleIdx = useRef(0);
  const lastParticleTime = useRef(0);

  const mouseRef = useRef({ x: 0, y: 0 });
  const idleTimerRef = useRef<NodeJS.Timeout | null>(null);
  const lastMoveRef = useRef<number>(Date.now());

  // Check touch and performance capabilities
  useEffect(() => {
    // Detect touch-only screen
    const touchCheck =
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0 ||
      window.matchMedia('(pointer: coarse)').matches;
    setIsTouch(touchCheck);

    // Detect prefers-reduced-motion
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(motionQuery.matches);
    const listener = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    motionQuery.addEventListener('change', listener);

    // Detect low-performance devices (e.g., old processors or battery saving)
    if (navigator.hardwareConcurrency && navigator.hardwareConcurrency < 4) {
      setLowPerformance(true);
    }

    return () => {
      motionQuery.removeEventListener('change', listener);
    };
  }, []);

  // Set html class to handle hide-default-cursor
  useEffect(() => {
    if (enabled && !isTouch) {
      document.documentElement.classList.add('custom-cursor-active');
    } else {
      document.documentElement.classList.remove('custom-cursor-active');
    }
    return () => {
      document.documentElement.classList.remove('custom-cursor-active');
    };
  }, [enabled, isTouch]);

  // Sparkle/Confetti creator on hover achievements (Direct DOM creation for peak animation performance)
  const triggerConfetti = (x: number, y: number) => {
    if (reducedMotion || isTouch || lowPerformance) return;
    const colors = ['#FFC107', '#FF5722', '#4CAF50', '#00BCD4', '#E91E63', '#818CF8', '#3B82F6'];
    for (let i = 0; i < 8; i++) {
      const el = document.createElement('div');
      el.style.position = 'fixed';
      el.style.top = '0';
      el.style.left = '0';
      el.style.width = `${Math.random() * 5 + 3}px`;
      el.style.height = `${Math.random() * 5 + 3}px`;
      el.style.borderRadius = '50%';
      el.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      el.style.pointerEvents = 'none';
      el.style.zIndex = '999998';
      
      // Set starting position
      el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(1)`;
      document.body.appendChild(el);

      const angle = Math.random() * Math.PI * 2;
      const distance = Math.random() * 30 + 15;
      const tx = Math.cos(angle) * distance;
      const ty = Math.sin(angle) * distance - 5; // slight upward drift

      // Force paint
      el.getBoundingClientRect();

      el.style.transition = 'transform 450ms cubic-bezier(0.1, 0.8, 0.25, 1), opacity 450ms cubic-bezier(0.1, 0.8, 0.25, 1)';
      el.style.transform = `translate3d(${x + tx}px, ${y + ty}px, 0) translate(-50%, -50%) scale(0.1)`;
      el.style.opacity = '0';

      setTimeout(() => {
        el.remove();
      }, 500);
    }
  };

  // Sparkle / confetti effect for achievements
  useEffect(() => {
    if (hoverType === 'achievement' && enabled && !isTouch) {
      triggerConfetti(mouseRef.current.x, mouseRef.current.y);
    }
  }, [hoverType, enabled, isTouch]);

  // Track Mouse movement and global hover detection
  useEffect(() => {
    if (!enabled || isTouch) return;

    const spawnTrailParticle = (x: number, y: number) => {
      const el = trailRefs.current[nextParticleIdx.current];
      if (el) {
        const angle = Math.random() * Math.PI * 2;
        const distance = Math.random() * 24 + 8;
        const vx = Math.cos(angle) * distance;
        const vy = Math.sin(angle) * distance + 5; // minor fall drift

        // Reset particle position instantly without transition
        el.style.transition = 'none';
        el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(2.8)`;
        el.style.opacity = '1.0';

        // Force a paint/reflow
        el.getBoundingClientRect();

        // Smooth fade-out and drift transition
        el.style.transition = 'transform 650ms cubic-bezier(0.1, 0.8, 0.25, 1), opacity 650ms cubic-bezier(0.1, 0.8, 0.25, 1)';
        el.style.transform = `translate3d(${x + vx}px, ${y + vy}px, 0) translate(-50%, -50%) scale(0.15)`;
        el.style.opacity = '0';

        nextParticleIdx.current = (nextParticleIdx.current + 1) % 24;
      }
    };

    let tiltTimeout: NodeJS.Timeout | null = null;

    const handleMouseMove = (e: MouseEvent) => {
      const x = e.clientX;
      const y = e.clientY;
      const dx = x - mouseRef.current.x;
      const dy = y - mouseRef.current.y;
      
      mouseRef.current = { x, y };
      setIsIdle(false);
      lastMoveRef.current = Date.now();

      // POSITION MANIPULATION: Instant DOM update of custom cursor wrapper bypasses React rendering pipeline!
      if (cursorContainerRef.current) {
        cursorContainerRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      }

      // Add direct 3D tilt
      if (innerRef.current && !reducedMotion && !lowPerformance) {
        const tiltX = Math.max(-16, Math.min(16, -dy * 0.45));
        const tiltY = Math.max(-16, Math.min(16, dx * 0.45));
        const roll = Math.max(-8, Math.min(8, dx * 0.15));
        
        innerRef.current.style.transform = `perspective(100px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) rotateZ(${roll}deg)`;
      }

      // 3D parallax shift inside the face/visor group
      if (faceGroupRef.current && !reducedMotion && !lowPerformance) {
        const shiftX = Math.max(-2.5, Math.min(2.5, dx * 0.12));
        const shiftY = Math.max(-2.5, Math.min(2.5, dy * 0.12));
        faceGroupRef.current.style.transform = `translate3d(${shiftX}px, ${shiftY}px, 0)`;
      }

      // Reset tilt and translation when mouse stops moving
      if (tiltTimeout) clearTimeout(tiltTimeout);
      tiltTimeout = setTimeout(() => {
        if (innerRef.current) {
          innerRef.current.style.transform = 'perspective(100px) rotateX(0deg) rotateY(0deg) rotateZ(0deg)';
        }
        if (faceGroupRef.current) {
          faceGroupRef.current.style.transform = 'translate3d(0, 0, 0)';
        }
      }, 120);

      // Reset idle timer
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      idleTimerRef.current = setTimeout(() => {
        if (Date.now() - lastMoveRef.current >= 2500) {
          setIsIdle(true);
        }
      }, 2500);

      // Create trail particle directly via CSS transitions pool if enabled
      if (trailEnabled && !lowPerformance && !reducedMotion) {
        const now = Date.now();
        // Emit particles twice as fast for high density (20ms instead of 40ms)
        if (now - lastParticleTime.current > 20) {
          lastParticleTime.current = now;
          spawnTrailParticle(x, y);
        }
      }
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target) return;

      if (
        target.closest('button') ||
        target.closest('[role="button"]') ||
        target.closest('select') ||
        target.closest('.clay-btn-indigo') ||
        target.closest('.clay-btn-blue') ||
        target.closest('.clay-btn-emerald') ||
        target.closest('.clay-btn-white') ||
        target.closest('.clay-btn-dark') ||
        target.closest('.clay-btn-dark-pronounced')
      ) {
        if (target.closest('[id*="quiz"]') || target.closest('[class*="quiz"]')) {
          setHoverType('quiz');
        } else if (
          target.closest('[id*="chat"]') ||
          target.closest('[class*="chat"]') ||
          target.closest('[id*="coach"]') ||
          target.closest('[class*="coach"]')
        ) {
          setHoverType('coach');
        } else {
          setHoverType('button');
        }
      } else if (target.closest('a')) {
        setHoverType('link');
      } else if (
        target.closest('input[type="text"]') ||
        target.closest('input[type="email"]') ||
        target.closest('input[type="password"]') ||
        target.closest('input[type="search"]') ||
        target.closest('input[type="number"]') ||
        target.closest('textarea')
      ) {
        setHoverType('input');
      } else if (
        target.closest('[id*="achievement"]') ||
        target.closest('[class*="achievement"]') ||
        target.closest('[id*="badge"]') ||
        target.closest('[class*="badge"]')
      ) {
        setHoverType('achievement');
      } else if (
        target.closest('[id*="chat"]') ||
        target.closest('[class*="chat"]') ||
        target.closest('[id*="coach"]') ||
        target.closest('[class*="coach"]')
      ) {
        setHoverType('coach');
      } else if (
        target.closest('.bg-white') ||
        target.closest('.bg-slate-50') ||
        target.closest('[id*="card"]') ||
        target.closest('[class*="card"]')
      ) {
        setHoverType('card');
      } else {
        setHoverType('none');
      }
    };

    const handleMouseDown = () => {
      setIsClicked(true);
    };

    const handleMouseUp = () => {
      setIsClicked(false);
    };

    // Initialize cursor listeners
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mouseover', handleMouseOver, { passive: true });
    window.addEventListener('mousedown', handleMouseDown, { passive: true });
    window.addEventListener('mouseup', handleMouseUp, { passive: true });

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseover', handleMouseOver);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    };
  }, [enabled, isTouch, trailEnabled, lowPerformance, reducedMotion]);

  if (!enabled || isTouch) return null;

  // Determine scale, eyes, visor color, sparkles, etc based on hover type
  let scale = 1.0;
  let headColor = 'stroke-[#4F46E5] dark:stroke-[#818CF8]';
  let visorColor = 'fill-[#0F172A] dark:fill-[#0F172A]'; // beautiful dark premium screen
  let glowColor = 'shadow-[0_0_15px_rgba(99,102,241,0.25)]';
  let eyesText = '•‿•';
  let showSparkle = false;
  let showLightning = false;
  let showChatBubble = false;
  let showPrecisionDot = false;

  // Magic stick specifics
  let wandFill = 'url(#wandGlowDefault)';
  let wandBorder = 'url(#wandNeonBorder)';

  switch (hoverType) {
    case 'button':
      scale = 1.15;
      eyesText = '^‿^'; // happy smile
      showSparkle = true;
      glowColor = 'shadow-[0_0_18px_rgba(6,185,129,0.5)]';
      wandFill = 'url(#wandGlowEmerald)';
      wandBorder = 'url(#wandNeonBorderEmerald)';
      break;
    case 'link':
      scale = 1.12;
      eyesText = '◕‿◕'; // interested gaze
      glowColor = 'shadow-[0_0_22px_rgba(139,92,246,0.45)]';
      wandFill = 'url(#wandGlowViolet)';
      wandBorder = 'url(#wandNeonBorderViolet)';
      break;
    case 'input':
      scale = 0.95;
      eyesText = '•̀ᴗ•́'; // smart/helping gaze
      showPrecisionDot = true; // assist text selection
      wandFill = 'url(#wandGlowAmber)';
      wandBorder = 'url(#wandNeonBorderAmber)';
      break;
    case 'quiz':
      scale = 1.18;
      eyesText = '★‿★'; // excited star eyes
      showLightning = true;
      glowColor = 'shadow-[0_0_20px_rgba(245,158,11,0.55)]';
      break;
    case 'coach':
      scale = 1.15;
      eyesText = 'o‿o';
      showChatBubble = true;
      glowColor = 'shadow-[0_0_20px_rgba(37,99,235,0.55)]';
      break;
    case 'achievement':
      scale = 1.22;
      eyesText = '☼‿☼';
      showSparkle = true;
      break;
    case 'card':
      scale = 1.06;
      eyesText = '•‿•';
      glowColor = 'shadow-[0_0_10px_rgba(99,102,241,0.2)]';
      break;
    default:
      scale = 1.0;
      eyesText = isIdle ? 'ᴗ_ᴗ' : '•‿•'; // sleeping/relaxed eyes if idle
      break;
  }

  // Click overrides eyes expression
  let currentEyesText = eyesText;
  if (isClicked) {
    currentEyesText = '>‿<';
  }

  return (
    <>
      {/* Background Cursor Trail particles pool */}
      {trailEnabled && !isTouch && !lowPerformance && !reducedMotion && (
        Array.from({ length: 24 }).map((_, i) => (
          <div
            key={i}
            ref={(el) => {
              trailRefs.current[i] = el;
            }}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              pointerEvents: 'none',
              zIndex: 999998,
              borderRadius: '50%',
              backgroundColor: cursorStyle === 'magic-stick' 
                ? (i % 3 === 0 ? '#FBBF24' : i % 3 === 1 ? '#F59E0B' : '#10B981') // Golden Magic & Emerald sparks
                : (i % 3 === 0 ? '#3B82F6' : i % 3 === 1 ? '#818CF8' : '#EC4899'), // Blue, Purple, & Pink vibrant particles
              boxShadow: cursorStyle === 'magic-stick'
                ? '0 0 12px #FBBF24, 0 0 24px rgba(251, 191, 36, 0.95), 0 0 2px #ffffff'
                : '0 0 12px #818CF8, 0 0 24px rgba(99, 102, 241, 0.95), 0 0 2px #ffffff',
              opacity: 0,
              width: '10px',
              height: '10px',
              transform: 'translate3d(0, 0, 0) translate(-50%, -50%) scale(0)',
              willChange: 'transform, opacity',
            }}
          />
        ))
      )}

      {/* Main Mascot/Music-Note Cursor Container (No CSS transitions on position to ensure instant tracking!) */}
      <div
        id="studpal-custom-mascot-cursor"
        ref={cursorContainerRef}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          transform: 'translate3d(-100px, -100px, 0) translate(-50%, -50%)', // initialized off-screen
          pointerEvents: 'none',
          zIndex: 999999,
          willChange: 'transform',
        }}
      >
        {/* Click scale squash container */}
        <div
          style={{
            transform: isClicked ? 'scale(0.82)' : `scale(${scale})`,
            transition: 'transform 120ms cubic-bezier(0.175, 0.885, 0.32, 1.275)',
          }}
          className={`relative p-1.5 ${glowColor} rounded-full`}
        >
          {/* Sparkle animations */}
          {showSparkle && !reducedMotion && (
            <span className="absolute -top-1 -right-1 text-amber-400 text-xs animate-bounce font-brand drop-shadow-sm">
              ✦
            </span>
          )}

          {/* Lightning sparkle */}
          {showLightning && !reducedMotion && (
            <span className="absolute -top-2 -left-1.5 text-yellow-400 text-xs animate-pulse font-brand drop-shadow-sm">
              ⚡
            </span>
          )}

          {/* Mini Coach Chat Bubble */}
          {showChatBubble && (
            <span className="absolute -top-3.5 right-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-[8px] font-black px-1.5 py-0.5 rounded-md shadow-md animate-bounce whitespace-nowrap">
              Coach! 💬
            </span>
          )}

          {/* Precision locator dot below the mascot when text input is focused */}
          {showPrecisionDot && (
            <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-1.5 h-3.5 bg-gradient-to-b from-indigo-500 to-blue-500 rounded-full opacity-90 animate-pulse shadow-sm" />
          )}

          {/* 3D Tilt Wrapper */}
          <div
            ref={innerRef}
            style={{
              transition: 'transform 180ms cubic-bezier(0.25, 0.8, 0.25, 1)',
              transformStyle: 'preserve-3d',
              willChange: 'transform',
            }}
          >
            {cursorStyle === 'magic-stick' ? (
              /* --- EXQUISITE 3D GLOWING MAGIC STICK CURSOR MODE --- */
              <svg
                width="32"
                height="32"
                viewBox="0 0 32 32"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className={`${isIdle && !reducedMotion ? 'animate-bounce' : ''}`}
                style={{
                  animationDuration: '2s',
                }}
              >
                <defs>
                  {/* Default gold glow gradient for wand tip */}
                  <radialGradient id="wandGlowDefault" cx="35%" cy="35%" r="65%">
                    <stop offset="0%" stopColor="#FFF59D" />
                    <stop offset="40%" stopColor="#FBC02D" />
                    <stop offset="100%" stopColor="#F57F17" />
                  </radialGradient>

                  {/* Hover button emerald glow gradient */}
                  <radialGradient id="wandGlowEmerald" cx="35%" cy="35%" r="65%">
                    <stop offset="0%" stopColor="#A7F3D0" />
                    <stop offset="40%" stopColor="#10B981" />
                    <stop offset="100%" stopColor="#047857" />
                  </radialGradient>

                  {/* Hover link violet glow gradient */}
                  <radialGradient id="wandGlowViolet" cx="35%" cy="35%" r="65%">
                    <stop offset="0%" stopColor="#DDD6FE" />
                    <stop offset="40%" stopColor="#8B5CF6" />
                    <stop offset="100%" stopColor="#6D28D9" />
                  </radialGradient>

                  {/* Hover input amber glow gradient */}
                  <radialGradient id="wandGlowAmber" cx="35%" cy="35%" r="65%">
                    <stop offset="0%" stopColor="#FDE68A" />
                    <stop offset="40%" stopColor="#F59E0B" />
                    <stop offset="100%" stopColor="#B45309" />
                  </radialGradient>

                  {/* Wand handle metallic gradient */}
                  <linearGradient id="wandHandle" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#4B5563" />
                    <stop offset="50%" stopColor="#1F2937" />
                    <stop offset="100%" stopColor="#111827" />
                  </linearGradient>

                  {/* Wand tip metal band */}
                  <linearGradient id="wandMetalBand" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#9CA3AF" />
                    <stop offset="50%" stopColor="#4B5563" />
                    <stop offset="100%" stopColor="#1F2937" />
                  </linearGradient>

                  {/* Neon borders for tip styling */}
                  <linearGradient id="wandNeonBorder" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FDE047" />
                    <stop offset="100%" stopColor="#EAB308" />
                  </linearGradient>
                  <linearGradient id="wandNeonBorderEmerald" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#34D399" />
                    <stop offset="100%" stopColor="#059669" />
                  </linearGradient>
                  <linearGradient id="wandNeonBorderViolet" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#C084FC" />
                    <stop offset="100%" stopColor="#7C3AED" />
                  </linearGradient>
                  <linearGradient id="wandNeonBorderAmber" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FBBF24" />
                    <stop offset="100%" stopColor="#D97706" />
                  </linearGradient>
                </defs>

                <g filter="drop-shadow(0px 2px 5px rgba(0,0,0,0.25))">
                  {/* The Wand Body / Shaft: Angled from bottom-left (5,27) to top-right (21,11) */}
                  <path
                    d="M 5,27 L 18,14"
                    stroke="url(#wandHandle)"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  {/* Glossy highlight on the handle */}
                  <path
                    d="M 6.5,25.5 L 16.5,15.5"
                    stroke="#D7CCC8"
                    strokeWidth="1"
                    strokeLinecap="round"
                    opacity="0.5"
                  />

                  {/* Silver metal collar band */}
                  <path
                    d="M 17,15 L 19,13"
                    stroke="url(#wandMetalBand)"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />

                  {/* Glowing Magic Wand Tip Capsule */}
                  <path
                    d="M 19,13 L 23,9"
                    stroke={wandFill}
                    strokeWidth="4"
                    strokeLinecap="round"
                  />

                  {/* Glowing Magic Star at the very tip */}
                  <path
                    d="M 24,8 L 25.5,5.5 L 28,4 L 25.5,2.5 L 24,0 L 22.5,2.5 L 20,4 L 22.5,5.5 Z"
                    fill={wandFill}
                    stroke={wandBorder}
                    strokeWidth="0.8"
                    transform="translate(1, 0) scale(0.9)"
                  />

                  {/* Subtle little sparkle sparkles around the tip */}
                  <circle cx="28" cy="10" r="1" fill="#FFF" opacity="0.8" className="animate-pulse" />
                  <circle cx="16" cy="6" r="1.2" fill="#FFF" opacity="0.6" className="animate-pulse" />
                </g>
              </svg>
            ) : (
              /* --- BEAUTIFUL 3D ROBOT MASCOT CURSOR MODE --- */
              <svg
                width="32"
                height="32"
                viewBox="0 0 32 32"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className={`${isIdle && !reducedMotion ? 'animate-bounce' : ''}`}
                style={{
                  animationDuration: '3s',
                }}
              >
                <defs>
                  {/* 3D sphere gradient for robot head */}
                  <radialGradient id="mascot3DHeadGrad" cx="35%" cy="35%" r="65%">
                    <stop offset="0%" stopColor="#FFFFFF" />
                    <stop offset="40%" stopColor="#EEF2F6" />
                    <stop offset="85%" stopColor="#CBD5E1" />
                    <stop offset="100%" stopColor="#94A3B8" />
                  </radialGradient>

                  {/* 3D metallic gradient for side bolts */}
                  <linearGradient id="boltGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#94A3B8" />
                    <stop offset="50%" stopColor="#475569" />
                    <stop offset="100%" stopColor="#1E293B" />
                  </linearGradient>

                  {/* Cyberpunk neon gradient border for visor */}
                  <linearGradient id="neonVisorBorder" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#818CF8" />
                    <stop offset="100%" stopColor="#4F46E5" />
                  </linearGradient>
                </defs>

                {/* Robot static body components: Side 3D cylinder bolts */}
                <rect x="2" y="14" width="2" height="5" rx="1" fill="url(#boltGrad)" />
                <rect x="28" y="14" width="2" height="5" rx="1" fill="url(#boltGrad)" />

                {/* 3D Sphere Head base casing */}
                <circle
                  cx="16"
                  cy="16"
                  r="12"
                  fill="url(#mascot3DHeadGrad)"
                  className={`${headColor}`}
                  strokeWidth="1.5"
                />

                {/* Static top glossy highlight layer for realistic glass dome reflection */}
                <ellipse cx="16" cy="7.5" rx="8" ry="2.5" fill="#FFFFFF" opacity="0.45" />

                {/* Moving Parallax Face Group (shifts inside helmet on mouse direction) */}
                <g
                  ref={faceGroupRef}
                  style={{
                    transition: 'transform 180ms cubic-bezier(0.25, 0.8, 0.25, 1)',
                    willChange: 'transform',
                  }}
                >
                  {/* Antennas wobble with movement */}
                  <path
                    d="M12 5 L8 1.5 M20 5 L24 1.5"
                    stroke="#4F46E5"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  {/* Glowing antenna tips */}
                  <circle cx="8" cy="1.5" r="1.5" fill="#10B981" />
                  <circle cx="24" cy="1.5" r="1.5" fill="#10B981" />

                  {/* Glossy inner visor screen */}
                  <rect
                    x="7"
                    y="10"
                    width="18"
                    height="12"
                    rx="5"
                    className={`${visorColor}`}
                    stroke="url(#neonVisorBorder)"
                    strokeWidth="1"
                  />

                  {/* Cyber neon cheeks */}
                  <circle cx="10" cy="18" r="1" fill="#F43F5E" opacity="0.8" />
                  <circle cx="22" cy="18" r="1" fill="#F43F5E" opacity="0.8" />

                  {/* Glowing screen glass shine diagonal overlay */}
                  <path
                    d="M8 11 L16 11 L12 21 L8 21 Z"
                    fill="#FFFFFF"
                    opacity="0.06"
                    pointerEvents="none"
                  />

                  {/* Face Expression Text centered in screen */}
                  <text
                    x="16"
                    y="18.5"
                    fill="#38BDF8"
                    fontSize="6.5"
                    fontWeight="900"
                    textAnchor="middle"
                    className="font-brand fill-sky-400 dark:fill-sky-300 select-none pointer-events-none tracking-normal"
                  >
                    {currentEyesText}
                  </text>
                </g>
              </svg>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
