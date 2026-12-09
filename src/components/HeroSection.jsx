import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowRight, ChevronDown } from "lucide-react";
import desktopBuildingVideo from "../assets/desktop-building-scrub.mp4";
import mobileBuildingVideo from "../assets/mobile-building-scrub.mp4";

// Video finishes at 78% of pinned scroll; hero content reveals over the completed building frame
const VIDEO_COMPLETE_PROGRESS = 0.78;
// Lower smoothing factor (0.07 per frame) creates a slower, weighted scroll-scrub glide
const SCRUB_SMOOTHING = 0.07;

export default function HeroSection({
  title = "Building Strong Foundations for the Future",
  subtitle = "Quora Builders is a premier construction firm setting new standards in residential, commercial, and industrial development. We combine innovative architecture with durable craftsmanship.",
  height = "h-[280vh] md:h-[360vh]",
}) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const targetTimeRef = useRef(0.02);
  const scrubTimeRef = useRef(0.02);
  const rafIdRef = useRef(null);
  const hasPrimedRef = useRef(false);

  const [isContentInteractive, setIsContentInteractive] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= 768 : true
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 768px)");
    const handleMediaChange = () => {
      hasPrimedRef.current = false;
      setIsDesktop(mediaQuery.matches);
    };
    mediaQuery.addEventListener("change", handleMediaChange);
    return () => mediaQuery.removeEventListener("change", handleMediaChange);
  }, []);

  const activeVideoSrc = isDesktop ? desktopBuildingVideo : mobileBuildingVideo;

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 80px", "end end"],
  });

  // Weighted spring lag so UI fades/slides stay smoothly synced with slower video scrub
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 26,
    mass: 0.45,
  });

  // Content & readability overlay reveal ONLY after video finishes (scroll >= 78%), gliding downward with scroll
  const overlayOpacity = useTransform(smoothProgress, [0, 0.78, 0.88], [0, 0, 1]);
  const contentOpacity = useTransform(smoothProgress, [0, 0.8, 0.9], [0, 0, 1]);
  const contentY = useTransform(smoothProgress, [0.78, 0.88, 1], [-32, 0, 60]);

  // Scroll-triggered indicator: appears once video finishes, then glides to bottom on further scroll
  const rawIndicatorY = useTransform(smoothProgress, [0.8, 0.99], [0, 92]);
  const scrollIndicatorY = useSpring(rawIndicatorY, {
    stiffness: 180,
    damping: 26,
    mass: 0.4,
  });
  const scrollIndicatorColor = useTransform(
    smoothProgress,
    [0.8, 0.95],
    ["rgba(255, 255, 255, 0.75)", "rgba(11, 25, 44, 0.85)"]
  );

  // Smooth rAF video scrubbing with 0.15 trailing inertia so discrete wheel ticks glide effortlessly
  const startScrubLoop = useCallback(() => {
    if (rafIdRef.current !== null) return;

    const tick = () => {
      const video = videoRef.current;
      if (!video || !Number.isFinite(video.duration) || video.duration <= 0) {
        rafIdRef.current = null;
        return;
      }

      const target = targetTimeRef.current;
      const diff = target - scrubTimeRef.current;

      if (Math.abs(diff) > 0.005) {
        scrubTimeRef.current += diff * SCRUB_SMOOTHING;
      } else {
        scrubTimeRef.current = target;
      }

      if (
        !video.seeking &&
        Math.abs(scrubTimeRef.current - video.currentTime) > 0.012
      ) {
        video.currentTime = scrubTimeRef.current;
      }

      const remaining = Math.abs(target - scrubTimeRef.current);
      const videoLag = Math.abs(target - video.currentTime);
      if (video.seeking || remaining > 0.005 || videoLag > 0.02) {
        rafIdRef.current = window.requestAnimationFrame(tick);
      } else {
        rafIdRef.current = null;
      }
    };

    rafIdRef.current = window.requestAnimationFrame(tick);
  }, []);

  const syncProgressToTarget = useCallback(
    (progress) => {
      const video = videoRef.current;
      if (!video || video.readyState < 1 || !Number.isFinite(video.duration)) {
        return;
      }
      const videoProgress = Math.min(
        1,
        Math.max(0, progress / VIDEO_COMPLETE_PROGRESS)
      );
      // Keep minimum frame > 0 so mobile Safari/Chrome never reverts to an unpainted blank frame at scroll top
      const minFrame = Math.min(0.02, video.duration);
      targetTimeRef.current = Math.max(minFrame, videoProgress * video.duration);
      startScrubLoop();
    },
    [startScrubLoop]
  );

  // Immediately prime & paint the first visible video frame on initial load (without requiring scroll)
  const primeInitialFrame = useCallback(() => {
    const video = videoRef.current;
    if (!video || video.readyState < 1 || !Number.isFinite(video.duration)) {
      return;
    }

    const minFrame = Math.min(0.02, video.duration);
    const videoProgress = Math.min(
      1,
      Math.max(0, scrollYProgress.get() / VIDEO_COMPLETE_PROGRESS)
    );
    const target = Math.max(minFrame, videoProgress * video.duration);

    video.pause();
    if (!hasPrimedRef.current || Math.abs(video.currentTime - target) > 0.01) {
      video.currentTime = target;
    }
    targetTimeRef.current = target;
    scrubTimeRef.current = target;
    hasPrimedRef.current = true;
  }, [scrollYProgress]);

  // Unlock iOS Safari programmatic video.currentTime scrubbing on mount (muted) + touchstart fallback
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const tryMutedUnlock = () => {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.then === "function") {
        playPromise
          .then(() => {
            video.pause();
            primeInitialFrame();
          })
          .catch(() => {
            // Fall back to first touch unlock when browser restricts autoplay (e.g., iOS Low Power Mode)
          });
      }
    };

    if (video.readyState >= 2) {
      tryMutedUnlock();
    }

    window.addEventListener("touchstart", tryMutedUnlock, {
      once: true,
      passive: true,
    });

    return () => {
      window.removeEventListener("touchstart", tryMutedUnlock);
    };
  }, [primeInitialFrame]);

  // Handle cached metadata & clean up any pending rAF tick on unmount
  useEffect(() => {
    const video = videoRef.current;
    if (video && video.readyState >= 1) {
      primeInitialFrame();
    }

    return () => {
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, [primeInitialFrame]);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    syncProgressToTarget(latest);

    const interactive = latest >= 0.81;
    setIsContentInteractive((prev) => (prev === interactive ? prev : interactive));
  });

  const handleLoadedMetadata = () => {
    primeInitialFrame();
  };

  const handleLoadedData = () => {
    primeInitialFrame();
  };

  const handleInitialPlay = () => {
    if (!hasPrimedRef.current) {
      primeInitialFrame();
    }
  };

  const handleScrollDown = () => {
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const navbarHeight = window.innerWidth >= 1024 ? 112 : 84;

    window.scrollTo({
      top: Math.max(0, window.scrollY + rect.bottom - navbarHeight),
      behavior: "smooth",
    });
  };

  const wordsToAccent = ["Strong", "Future", "Foundations"];

  return (
    <section
      ref={containerRef}
      className={`relative w-full ${height} bg-primary pt-1 lg:pt-8`}
    >
      {/* Full viewport height below fixed navbar on mobile (84px) & desktop (112px) */}
      <div className="sticky top-[84px] flex h-[calc(100dvh-84px)] min-h-[560px] w-full items-center overflow-hidden bg-primary lg:top-[112px] lg:h-[calc(100vh-112px)]">
        {/* Scroll-scrubbed architectural transformation video */}
        <div className="absolute inset-0 z-0 h-full w-full overflow-hidden bg-primary">
          <video
            ref={videoRef}
            src={activeVideoSrc}
            autoPlay
            muted
            playsInline
            preload="auto"
            onLoadedMetadata={handleLoadedMetadata}
            onLoadedData={handleLoadedData}
            onCanPlay={handleLoadedData}
            onPlay={handleInitialPlay}
            aria-hidden="true"
            className="h-full w-full object-cover object-center"
          />

          {/* Readability gradient revealed after video finishes */}
          <motion.div
            style={{ opacity: overlayOpacity }}
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-primary/90 via-primary/70 to-primary/30"
          />
          <motion.div
            style={{ opacity: overlayOpacity }}
            className="pointer-events-none absolute inset-0 bg-black/20"
          />
        </div>

        {/* Decorative blur circles (fade in with final hero content) */}
        <motion.div
          style={{ opacity: overlayOpacity }}
          className="pointer-events-none absolute inset-0 z-0"
        >
          <motion.div
            animate={{ y: [0, -20, 0], opacity: [0.35, 0.55, 0.35] }}
            transition={{ duration: 6, repeat: Infinity }}
            className="absolute right-10 top-28 hidden h-52 w-52 rounded-full bg-accent/20 blur-3xl lg:block"
          />

          <motion.div
            animate={{ y: [0, 18, 0], opacity: [0.25, 0.45, 0.25] }}
            transition={{ duration: 7, repeat: Infinity }}
            className="absolute bottom-20 left-10 hidden h-44 w-44 rounded-full bg-white/10 blur-3xl md:block"
          />
        </motion.div>

        {/* Original hero content sizing & layout, shown once the video finishes */}
        <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pt-0 pb-24 sm:px-6 md:pt-8 md:pb-20 lg:px-8">
          <motion.div
            style={{ opacity: contentOpacity, y: contentY }}
            className={`max-w-4xl ${isContentInteractive ? "pointer-events-auto" : "pointer-events-none"
              }`}
          >
            <div className="mb-4 flex items-center gap-3 sm:mb-6">
              <span className="h-1 w-10 rounded-full bg-accent sm:w-12" />
              <span className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-accent sm:text-sm">
                Welcome to Quora Builders
              </span>
            </div>

            <h1 className="max-w-4xl text-[38px] font-black leading-[1.05] tracking-tight text-white sm:text-5xl md:text-6xl lg:text-7xl xl:text-[82px]">
              {title.split(" ").map((word, index) => (
                <span
                  key={index}
                  className={wordsToAccent.includes(word) ? "text-accent" : ""}
                >
                  {word}{" "}
                </span>
              ))}
            </h1>

            <p className="mt-5 max-w-2xl text-sm font-medium leading-7 text-white/75 sm:text-base md:text-lg">
              {subtitle}
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-4">
              <Link
                to="/projects"
                className="group inline-flex w-full items-center justify-center gap-2 rounded-sm border-2 border-accent bg-accent px-6 py-3.5 text-sm font-black text-primary shadow-lg transition-all duration-300 hover:-translate-y-1 hover:bg-accent-hover hover:border-accent-hover hover:shadow-accent/30 sm:w-auto sm:px-8"
              >
                <span>View Projects</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>

              <Link
                to="/contact"
                className="inline-flex w-full items-center justify-center rounded-sm border-2 border-white/80 bg-white/5 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:bg-white/15 hover:border-white sm:w-auto sm:px-8"
              >
                Contact Us
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Bottom fade */}
        <div className="pointer-events-none absolute bottom-0 left-0 right-0 z-10 h-22 sm:h-30 md:h-18 bg-gradient-to-t from-neutral-light to-transparent" />

        {/* Scroll indicator: hidden while video plays, fades in after completion and glides down */}
        <motion.div
          style={{ y: scrollIndicatorY, opacity: contentOpacity }}
          className={`absolute bottom-[15%] md:bottom-26 left-1/2 z-20 -translate-x-1/2 ${isContentInteractive ? "pointer-events-auto" : "pointer-events-none"
            }`}
        >
          <motion.button
            type="button"
            style={{ color: scrollIndicatorColor }}
            animate={{ y: [0, 8, 0] }}
            transition={{ repeat: Infinity, duration: 2 }}
            onClick={handleScrollDown}
            className="flex flex-col items-center cursor-pointer transition-opacity duration-300 hover:opacity-100"
          >
            <span className="mb-1 text-[10px] font-semibold uppercase tracking-wider sm:text-xs">
              Scroll Down
            </span>
            <ChevronDown className="h-4 w-4" />
          </motion.button>
        </motion.div>
      </div>
    </section>
  );
}
