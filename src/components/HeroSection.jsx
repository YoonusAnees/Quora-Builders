import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRight, ChevronDown } from "lucide-react";
import desktopBuildingVideo from "../assets/desktop-building-scrub.mp4";
import mobileBuildingVideo from "../assets/mobile-building-scrub.mp4";

gsap.registerPlugin(ScrollTrigger);

// Video finishes at 78% of pinned scroll; hero content reveals over the completed building frame
const VIDEO_COMPLETE_PROGRESS = 0.78;
// Lower smoothing factor (0.045 per frame) creates a slower, weighted cinematic scroll-scrub glide
const SCRUB_SMOOTHING = 0.045;

export default function HeroSection({
  title = "Building Strong Foundations for the Future",
  subtitle = "Quora Builders is a premier construction firm setting new standards in residential, commercial, and industrial development. We combine innovative architecture with durable craftsmanship.",
  height = "h-[400vh] md:h-[520vh]",
}) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const overlayPrimaryRef = useRef(null);
  const overlayBlackRef = useRef(null);
  const blurWrapperRef = useRef(null);
  const blurTopRef = useRef(null);
  const blurBottomRef = useRef(null);
  const contentRef = useRef(null);
  const scrollIndicatorWrapperRef = useRef(null);
  const scrollIndicatorBtnRef = useRef(null);

  const targetTimeRef = useRef(0.02);
  const scrubTimeRef = useRef(0.02);
  const scrollProgressRef = useRef(0);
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

  // Smooth rAF video scrubbing with 0.07 trailing inertia so discrete wheel ticks glide effortlessly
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
      Math.max(0, scrollProgressRef.current / VIDEO_COMPLETE_PROGRESS)
    );
    const target = Math.max(minFrame, videoProgress * video.duration);

    video.pause();
    if (!hasPrimedRef.current || Math.abs(video.currentTime - target) > 0.01) {
      video.currentTime = target;
    }
    targetTimeRef.current = target;
    scrubTimeRef.current = target;
    hasPrimedRef.current = true;
  }, []);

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
  }, [activeVideoSrc, primeInitialFrame]);

  // Handle cached metadata & clean up any pending rAF tick on video switch or unmount
  useEffect(() => {
    hasPrimedRef.current = false;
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
  }, [activeVideoSrc, primeInitialFrame]);

  // GSAP ScrollTrigger & post-video reveal choreography (scoped for React 19 Strict Mode cleanup)
  useGSAP(
    () => {
      gsap.set(
        [
          overlayPrimaryRef.current,
          overlayBlackRef.current,
          blurWrapperRef.current,
        ],
        { opacity: 0 }
      );
      gsap.set(contentRef.current, { opacity: 0, y: -32 });
      gsap.set(scrollIndicatorWrapperRef.current, { opacity: 0, y: 0 });
      gsap.set(scrollIndicatorBtnRef.current, {
        color: "rgba(255, 255, 255, 0.75)",
      });

      // Continuous subtle float on decorative ambient blur circles
      gsap.fromTo(
        blurTopRef.current,
        { y: 0, opacity: 0.35 },
        {
          y: -20,
          opacity: 0.55,
          duration: 3,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        }
      );

      gsap.fromTo(
        blurBottomRef.current,
        { y: 0, opacity: 0.25 },
        {
          y: 18,
          opacity: 0.45,
          duration: 3.5,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        }
      );

      // Gentle continuous vertical bounce on the scroll-down chevron button
      gsap.fromTo(
        scrollIndicatorBtnRef.current,
        { y: 0 },
        {
          y: 8,
          duration: 1,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        }
      );

      // Normalized 0..1 timeline aligned with scroll milestones after video finishes
      const revealTimeline = gsap.timeline({ paused: true });
      revealTimeline.to({}, { duration: 1 }, 0);

      revealTimeline.to(
        [
          overlayPrimaryRef.current,
          overlayBlackRef.current,
          blurWrapperRef.current,
        ],
        { opacity: 1, duration: 0.1, ease: "none" },
        0.78
      );

      revealTimeline.to(
        contentRef.current,
        { y: 0, duration: 0.1, ease: "none" },
        0.78
      );

      revealTimeline.to(
        [contentRef.current, scrollIndicatorWrapperRef.current],
        { opacity: 1, duration: 0.1, ease: "none" },
        0.8
      );

      revealTimeline.to(
        scrollIndicatorWrapperRef.current,
        { y: 92, duration: 0.19, ease: "none" },
        0.8
      );

      revealTimeline.to(
        scrollIndicatorBtnRef.current,
        { color: "rgba(11, 25, 44, 0.85)", duration: 0.15, ease: "none" },
        0.8
      );

      ScrollTrigger.create({
        trigger: containerRef.current,
        start: "top 80px",
        end: "bottom bottom",
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const progress = self.progress;
          scrollProgressRef.current = progress;
          syncProgressToTarget(progress);

          gsap.to(revealTimeline, {
            progress,
            duration: 0.55,
            ease: "power2.out",
            overwrite: "auto",
          });

          const interactive = progress >= 0.81;
          setIsContentInteractive((prev) =>
            prev === interactive ? prev : interactive
          );
        },
      });
    },
    { scope: containerRef, dependencies: [activeVideoSrc] }
  );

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
            key={activeVideoSrc}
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
          <div
            ref={overlayPrimaryRef}
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-primary/90 via-primary/70 to-primary/30"
          />
          <div
            ref={overlayBlackRef}
            className="pointer-events-none absolute inset-0 bg-black/20"
          />
        </div>

        {/* Decorative blur circles (fade in with final hero content) */}
        <div
          ref={blurWrapperRef}
          className="pointer-events-none absolute inset-0 z-0"
        >
          <div
            ref={blurTopRef}
            className="absolute right-10 top-28 hidden h-52 w-52 rounded-full bg-accent/20 blur-3xl lg:block"
          />

          <div
            ref={blurBottomRef}
            className="absolute bottom-20 left-10 hidden h-44 w-44 rounded-full bg-white/10 blur-3xl md:block"
          />
        </div>

        {/* Original hero content sizing & layout, shown once the video finishes */}
        <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pt-0 pb-24 sm:px-6 md:pt-8 md:pb-20 lg:px-8">
          <div
            ref={contentRef}
            className={`max-w-4xl ${
              isContentInteractive ? "pointer-events-auto" : "pointer-events-none"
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
          </div>
        </div>

        {/* Bottom fade */}
        <div className="pointer-events-none absolute bottom-0 left-0 right-0 z-10 h-22 sm:h-30 md:h-13 bg-gradient-to-t from-neutral-light to-transparent" />

        {/* Scroll indicator: hidden while video plays, fades in after completion and glides down */}
        <div
          ref={scrollIndicatorWrapperRef}
          className={`absolute bottom-[15%] md:bottom-26 left-1/2 z-20 -translate-x-1/2 ${
            isContentInteractive ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <button
            ref={scrollIndicatorBtnRef}
            type="button"
            onClick={handleScrollDown}
            className="flex flex-col items-center cursor-pointer transition-opacity duration-300 hover:opacity-100"
          >
            <span className="mb-1 text-[10px] font-semibold uppercase tracking-wider sm:text-xs">
              Scroll Down
            </span>
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
