import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { ChevronUp } from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';

export default function ScrollToTop() {
  const { pathname } = useLocation();
  const [isVisible, setIsVisible] = useState(false);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    mass: 0.25,
  });

  // Roll outer ring smoothly from 0deg to 360deg based on full document height
  const ringRotation = useTransform(smoothProgress, [0, 1], [0, 360]);

  // 1. Force instant scroll to top on route/pathname change
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;

    const timeout = setTimeout(() => {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }, 10);

    return () => clearTimeout(timeout);
  }, [pathname]);

  // 2. Show floating Scroll-To-Top button whenever user scrolls down on any page
  useEffect(() => {
    const toggleVisibility = () => {
      setIsVisible(window.scrollY > 80);
    };

    window.addEventListener('scroll', toggleVisibility, { passive: true });
    toggleVisibility();

    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  const scrollToTopSmooth = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.button
          type="button"
          onClick={scrollToTopSmooth}
          initial={{ opacity: 0, scale: 0.8, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: 20 }}
          transition={{ duration: 0.28 }}
          className="fixed bottom-6 right-6 z-50 h-13 w-13 rounded-full bg-transparent backdrop-blur-md hover:bg-accent/15 text-accent shadow-lg cursor-pointer flex items-center justify-center group focus:outline-none focus-visible:ring-2 focus-visible:ring-accent transition-colors duration-300"
          aria-label="Scroll back to top"
        >
          {/* Rolling dashed architectural ring driven by document height progress */}
          <motion.svg
            style={{ rotate: ringRotation }}
            viewBox="0 0 52 52"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <circle
              cx="26"
              cy="26"
              r="24"
              fill="none"
              stroke="rgba(239, 121, 41, 0.28)"
              strokeWidth="1.5"
              strokeDasharray="3 5"
            />
          </motion.svg>

          {/* Circular page-height progress arc */}
          <svg
            viewBox="0 0 52 52"
            className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
            aria-hidden="true"
          >
            <motion.circle
              cx="26"
              cy="26"
              r="21"
              fill="none"
              stroke="#EF7929"
              strokeWidth="2.5"
              strokeLinecap="round"
              style={{ pathLength: smoothProgress }}
            />
          </svg>

          <ChevronUp className="relative z-10 h-5 w-5 stroke-[2.75] transform group-hover:-translate-y-0.5 transition-transform duration-300" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
