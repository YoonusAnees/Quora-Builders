import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ArrowRight, Crown, HardHat } from 'lucide-react';

// Desktop radial positioning classes around the centered Founder card
const OUTER_RADIAL_POSITIONS = [
  'top-0 left-1/2 -translate-x-1/2 w-[240px] xl:w-[270px]', // 1: Top-Center (Quality Assurance)
  'top-[245px] left-0 w-[235px] xl:w-[265px]', // 2: Mid-Left
  'top-[245px] right-0 w-[235px] xl:w-[265px]', // 3: Mid-Right
  'bottom-0 left-[3%] xl:left-[5%] w-[240px] xl:w-[270px]', // 4: Bottom-Left
  'bottom-0 right-[3%] xl:right-[5%] w-[240px] xl:w-[270px]', // 5: Bottom-Right
];

// Mobile/Tablet radial positioning classes for circular profile nodes around centered Founder circle
const MOBILE_RADIAL_POSITIONS = [
  'top-1 left-1/2 -translate-x-1/2', // 1: Top-Center
  'top-[110px] sm:top-[125px] left-1 sm:left-8', // 2: Mid-Left
  'top-[110px] sm:top-[125px] right-1 sm:right-8', // 3: Mid-Right
  'bottom-1 left-[7%] sm:left-[15%]', // 4: Bottom-Left
  'bottom-1 right-[7%] sm:right-[15%]', // 5: Bottom-Right
];

/**
 * Minimal, subtle Three.js interactive particle backdrop responding gently to pointer movement.
 */
function SimpleThreeBackdrop({ hubRef }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    const hubEl = hubRef.current;
    if (!container || !hubEl) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'low-power',
      });
    } catch {
      return undefined;
    }

    const width = container.clientWidth || 1000;
    const height = container.clientHeight || 820;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, 8);

    const count = 90;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 15;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 11;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 4 - 1;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const material = new THREE.PointsMaterial({
      color: 0xffb200,
      size: 0.05,
      transparent: true,
      opacity: 0.3,
    });
    const points = new THREE.Points(geometry, material);
    scene.add(points);

    let pointerX = 0;
    let pointerY = 0;
    let isVisible = true;
    let rafId = 0;

    const handlePointerMove = (e) => {
      const rect = hubEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const handlePointerLeave = () => {
      pointerX = 0;
      pointerY = 0;
    };

    hubEl.addEventListener('pointermove', handlePointerMove);
    hubEl.addEventListener('pointerleave', handlePointerLeave);

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = entry.contentRect.width;
      const h = entry.contentRect.height;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry ? entry.isIntersecting : true;
      },
      { threshold: 0.02 }
    );
    intersectionObserver.observe(hubEl);

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!isVisible) return;

      points.rotation.y += (pointerX * 0.14 - points.rotation.y) * 0.04;
      points.rotation.x += (-pointerY * 0.1 - points.rotation.x) * 0.04;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      hubEl.removeEventListener('pointermove', handlePointerMove);
      hubEl.removeEventListener('pointerleave', handlePointerLeave);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [hubRef]);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none z-0"
    />
  );
}

function getBoxEdgePoint(rect, containerRect, targetX, targetY) {
  const cx = rect.left - containerRect.left + rect.width / 2;
  const cy = rect.top - containerRect.top + rect.height / 2;
  const hw = rect.width / 2;
  const hh = rect.height / 2;
  const dx = targetX - cx;
  const dy = targetY - cy;

  if (dx === 0 && dy === 0) return { x: cx, y: cy };
  const scale = 1 / Math.max(Math.abs(dx) / (hw || 1), Math.abs(dy) / (hh || 1));
  return {
    x: cx + dx * scale,
    y: cy + dy * scale,
  };
}

/**
 * Simple Founder-centered "Meet Our Team" network with clean dotted connecting
 * lines and subtle interactive Three.js background.
 */
export default function TeamOrgNetwork({ team = [], onOpenProfile }) {
  const [activeIndex, setActiveIndex] = useState(null);
  const [svgLines, setSvgLines] = useState([]);
  const [svgBounds, setSvgBounds] = useState({ width: 0, height: 0 });
  const [mobileSvgLines, setMobileSvgLines] = useState([]);
  const [mobileSvgBounds, setMobileSvgBounds] = useState({ width: 0, height: 0 });

  const hubRef = useRef(null);
  const mobileHubRef = useRef(null);
  const desktopCardRefs = useRef([]);
  const mobileCircleRefs = useRef([]);

  const founder = team[0];
  const outerMembers = team.slice(1, 6);

  const recomputeLines = useCallback(() => {
    const container = hubRef.current;
    const founderEl = desktopCardRefs.current[0];
    if (container && founderEl) {
      const containerRect = container.getBoundingClientRect();
      const fRect = founderEl.getBoundingClientRect();
      if (fRect.width && fRect.height) {
        const fxCenter = fRect.left - containerRect.left + fRect.width / 2;
        const fyCenter = fRect.top - containerRect.top + fRect.height / 2;

        const lines = [];
        for (let i = 1; i < team.length; i++) {
          const el = desktopCardRefs.current[i];
          if (!el) continue;
          const r = el.getBoundingClientRect();
          if (!r.width || !r.height) continue;

          const mxCenter = r.left - containerRect.left + r.width / 2;
          const myCenter = r.top - containerRect.top + r.height / 2;

          const startPt = getBoxEdgePoint(fRect, containerRect, mxCenter, myCenter);
          const endPt = getBoxEdgePoint(r, containerRect, fxCenter, fyCenter);

          lines.push({
            index: i,
            x1: startPt.x,
            y1: startPt.y,
            x2: endPt.x,
            y2: endPt.y,
          });
        }

        setSvgBounds({ width: containerRect.width, height: containerRect.height });
        setSvgLines(lines);
      }
    }

    const mobileContainer = mobileHubRef.current;
    const mobileFounderEl = mobileCircleRefs.current[0];
    if (mobileContainer && mobileFounderEl) {
      const mContainerRect = mobileContainer.getBoundingClientRect();
      const mfRect = mobileFounderEl.getBoundingClientRect();
      if (mfRect.width && mfRect.height) {
        const mfx = mfRect.left - mContainerRect.left + mfRect.width / 2;
        const mfy = mfRect.top - mContainerRect.top + mfRect.height / 2;
        const fRadius = mfRect.width / 2;

        const mLines = [];
        for (let i = 1; i < team.length; i++) {
          const el = mobileCircleRefs.current[i];
          if (!el) continue;
          const r = el.getBoundingClientRect();
          if (!r.width || !r.height) continue;

          const mx = r.left - mContainerRect.left + r.width / 2;
          const my = r.top - mContainerRect.top + r.height / 2;
          const mRadius = r.width / 2;

          const dx = mx - mfx;
          const dy = my - mfy;
          const dist = Math.hypot(dx, dy) || 1;
          const ux = dx / dist;
          const uy = dy / dist;

          mLines.push({
            index: i,
            x1: mfx + ux * fRadius,
            y1: mfy + uy * fRadius,
            x2: mx - ux * mRadius,
            y2: my - uy * mRadius,
          });
        }

        setMobileSvgBounds({ width: mContainerRect.width, height: mContainerRect.height });
        setMobileSvgLines(mLines);
      }
    }
  }, [team.length]);

  useLayoutEffect(() => {
    recomputeLines();
    const observer = new ResizeObserver(recomputeLines);
    if (hubRef.current) observer.observe(hubRef.current);
    if (mobileHubRef.current) observer.observe(mobileHubRef.current);
    window.addEventListener('resize', recomputeLines);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', recomputeLines);
    };
  }, [recomputeLines]);

  const renderMemberCard = (person, index, isFounderCard = false, attachDesktopRef = false) => {
    const isActive = activeIndex === index;

    return (
      <div
        ref={
          attachDesktopRef
            ? (el) => {
                desktopCardRefs.current[index] = el;
              }
            : undefined
        }
        onMouseEnter={() => setActiveIndex(index)}
        onMouseLeave={() => setActiveIndex(null)}
        className={`relative rounded-xl overflow-hidden transition-colors duration-200 flex flex-col justify-between ${
          isFounderCard
            ? 'bg-[#0f223d] border-2 border-accent shadow-lg'
            : `bg-[#0d1c33] border ${
                isActive ? 'border-accent' : 'border-white/15 hover:border-accent/60'
              } shadow-md`
        }`}
      >
        <div className={isFounderCard ? 'p-4 sm:p-5 pb-3' : 'p-3.5 sm:p-4 pb-2.5'}>
          <div className="flex items-center gap-3">
            <div
              className={`shrink-0 rounded-full overflow-hidden border-2 ${
                isFounderCard ? 'w-16 h-16 sm:w-20 sm:h-20 border-accent' : 'w-14 h-14 border-accent/60'
              }`}
            >
              <img
                src={person.image}
                alt={`${person.name} - ${person.role} at Quora Builders`}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover object-top"
              />
            </div>

            <div className="min-w-0 flex-1">
              <span
                className={`inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full mb-1 ${
                  isFounderCard
                    ? 'bg-accent text-primary'
                    : 'bg-primary text-accent border border-accent/30'
                }`}
              >
                {isFounderCard && <Crown className="w-2.5 h-2.5" />}
                <span>{isFounderCard ? 'Founder' : person.badge}</span>
              </span>
              <p className="text-accent font-semibold text-[10px] uppercase tracking-wider truncate">
                {person.role}
              </p>
              <h3
                className={`${
                  isFounderCard ? 'text-base sm:text-lg' : 'text-sm sm:text-base'
                } font-bold text-white leading-tight`}
              >
                {person.name}
              </h3>
            </div>
          </div>

          <div className="mt-2.5 inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-gray-300 bg-white/5 px-2 py-0.5 rounded">
            <HardHat className="w-3 h-3 text-accent shrink-0" />
            <span className="truncate">{person.experience}</span>
          </div>

          <p
            className={`mt-2 text-gray-300 leading-relaxed ${
              isFounderCard ? 'text-xs' : 'text-[11px] line-clamp-3'
            }`}
          >
            {person.description}
          </p>
        </div>

        <div className={isFounderCard ? 'px-4 sm:px-5 pb-4' : 'px-3.5 sm:px-4 pb-3.5'}>
          <button
            type="button"
            onClick={() => {
              if (typeof onOpenProfile === 'function') {
                onOpenProfile(person);
              }
            }}
            className={`w-full py-2 text-[11px] font-bold rounded-lg transition-colors cursor-pointer flex items-center justify-center space-x-1.5 ${
              isFounderCard
                ? 'bg-accent hover:bg-accent-hover text-primary'
                : 'bg-white/10 hover:bg-accent text-white hover:text-primary'
            }`}
          >
            <span>View Role & Profile</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <section
      id="meet-our-team"
      className="py-16 sm:py-20 bg-[#07111f] text-white relative overflow-hidden border-t border-primary-light/30"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <p className="text-accent uppercase tracking-[0.2em] text-xs font-bold mb-2">
            Our People
          </p>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white">
            Meet Our <span className="text-accent">Team</span>
          </h2>
          <p className="text-gray-300 text-xs sm:text-sm leading-relaxed mt-3">
            Centered around our Founder, our Quality Assurance, Project Management, Site Engineering, and Architectural leads work together on every build.
          </p>
        </div>

        {/* Team Hub Container */}
        <div ref={hubRef} className="relative">
          <SimpleThreeBackdrop hubRef={hubRef} />

          {/* Desktop Simple Dotted Lines + Dots Connecting Founder to Every Team Member */}
          {svgLines.length > 0 && svgBounds.width > 0 && (
            <svg
              aria-hidden="true"
              width={svgBounds.width}
              height={svgBounds.height}
              viewBox={`0 0 ${svgBounds.width} ${svgBounds.height}`}
              className="hidden lg:block absolute inset-0 pointer-events-none z-[25]"
            >
              {svgLines.map((line) => {
                const isHighlighted = activeIndex === 0 || activeIndex === line.index;
                return (
                  <g key={line.index}>
                    <line
                      x1={line.x1}
                      y1={line.y1}
                      x2={line.x2}
                      y2={line.y2}
                      stroke={isHighlighted ? '#FFB200' : 'rgba(255, 178, 0, 0.5)'}
                      strokeWidth={isHighlighted ? 2.2 : 1.5}
                      strokeDasharray="5 5"
                      strokeLinecap="round"
                    />
                    <circle
                      cx={line.x1}
                      cy={line.y1}
                      r="4"
                      fill="#FFB200"
                      stroke="#07111f"
                      strokeWidth="1.5"
                    />
                    <circle
                      cx={line.x2}
                      cy={line.y2}
                      r="4"
                      fill="#FFB200"
                      stroke="#07111f"
                      strokeWidth="1.5"
                    />
                  </g>
                );
              })}
            </svg>
          )}

          {/* Desktop Radial Layout: Founder Centered, Others Spread & Connected */}
          <div className="hidden lg:block relative h-[960px] xl:h-[980px] w-full z-10">
            {founder && (
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[275px] xl:w-[300px] z-20">
                {renderMemberCard(founder, 0, true, true)}
              </div>
            )}

            {outerMembers.map((person, idx) => {
              const memberIndex = idx + 1;
              const posClass = OUTER_RADIAL_POSITIONS[idx] || '';
              return (
                <div key={person.role + memberIndex} className={`absolute ${posClass} z-10`}>
                  {renderMemberCard(person, memberIndex, false, true)}
                </div>
              );
            })}
          </div>

          {/* Mobile & Tablet Layout: Profile Circles Connected Around Founder (Tap to View Profile) */}
          <div className="lg:hidden relative z-10">
            <div ref={mobileHubRef} className="relative h-[400px] sm:h-[440px] max-w-lg mx-auto">
              {/* Mobile Dotted SVG Connection Lines & Dots */}
              {mobileSvgLines.length > 0 && mobileSvgBounds.width > 0 && (
                <svg
                  aria-hidden="true"
                  width={mobileSvgBounds.width}
                  height={mobileSvgBounds.height}
                  viewBox={`0 0 ${mobileSvgBounds.width} ${mobileSvgBounds.height}`}
                  className="absolute inset-0 pointer-events-none z-10"
                >
                  {mobileSvgLines.map((line) => (
                    <g key={line.index}>
                      <line
                        x1={line.x1}
                        y1={line.y1}
                        x2={line.x2}
                        y2={line.y2}
                        stroke="rgba(255, 178, 0, 0.55)"
                        strokeWidth="1.6"
                        strokeDasharray="4 4"
                        strokeLinecap="round"
                      />
                      <circle
                        cx={line.x1}
                        cy={line.y1}
                        r="3"
                        fill="#FFB200"
                        stroke="#07111f"
                        strokeWidth="1"
                      />
                      <circle
                        cx={line.x2}
                        cy={line.y2}
                        r="3"
                        fill="#FFB200"
                        stroke="#07111f"
                        strokeWidth="1"
                      />
                    </g>
                  ))}
                </svg>
              )}

              {/* Centered Founder Profile Circle */}
              {founder && (
                <button
                  type="button"
                  onClick={() => onOpenProfile?.(founder)}
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center cursor-pointer group focus:outline-none"
                >
                  <div
                    ref={(el) => {
                      mobileCircleRefs.current[0] = el;
                    }}
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border-[3px] border-accent shadow-lg transition-transform duration-200 group-active:scale-95"
                  >
                    <img
                      src={founder.image}
                      alt={`${founder.name} - ${founder.role}`}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <span className="mt-1.5 bg-accent text-primary text-[9px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full shadow">
                    Founder
                  </span>
                </button>
              )}

              {/* Surrounding Team Profile Circles */}
              {outerMembers.map((person, idx) => {
                const memberIndex = idx + 1;
                const posClass = MOBILE_RADIAL_POSITIONS[idx] || '';
                return (
                  <button
                    key={person.role + memberIndex}
                    type="button"
                    onClick={() => onOpenProfile?.(person)}
                    className={`absolute ${posClass} z-20 flex flex-col items-center cursor-pointer group focus:outline-none`}
                  >
                    <div
                      ref={(el) => {
                        mobileCircleRefs.current[memberIndex] = el;
                      }}
                      className="w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden border-2 border-accent/70 bg-[#0d1c33] shadow-md transition-transform duration-200 group-hover:border-accent group-active:scale-95"
                    >
                      <img
                        src={person.image}
                        alt={`${person.name} - ${person.role}`}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <span className="mt-1 bg-[#0d1c33]/95 border border-white/15 text-white text-[9px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap shadow">
                      {person.role}
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="text-center text-[11px] text-gray-400 mt-4">
              Tap any profile circle to view full role & details
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
