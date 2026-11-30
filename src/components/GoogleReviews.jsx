import { useEffect, useRef, useState } from "react";

// Module-level guard so the Elfsight script is only injected once across client-side navigation
let elfsightScriptLoaded = false;

function loadElfsightScript() {
  if (
    elfsightScriptLoaded ||
    document.querySelector('script[src*="elfsight.com"]') ||
    document.querySelector('script[src*="elfsightcdn.com"]')
  ) {
    elfsightScriptLoaded = true;
    return;
  }
  elfsightScriptLoaded = true;
  const script = document.createElement("script");
  script.src = "https://static.elfsight.com/platform/platform.js";
  script.async = true;
  document.body.appendChild(script);
}

export default function GoogleReviews({
  widgetId = "0749d319-698e-497a-9a01-f2b10aae7743",
}) {
  const containerRef = useRef(null);
  const [isIntersecting, setIsIntersecting] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let observer;

    // Viewport intersection observer with 300px buffer
    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          const [entry] = entries;
          if (entry.isIntersecting) {
            setIsIntersecting(true);
            loadElfsightScript();
            observer.disconnect();
          }
        },
        { rootMargin: "300px" }
      );
      observer.observe(el);
    } else {
      // Fallback for environments lacking IntersectionObserver
      setIsIntersecting(true);
      loadElfsightScript();
    }

    // Fallback timer: load after 4000ms idle time to prioritize critical path
    const fallbackTimer = setTimeout(() => {
      setIsIntersecting(true);
      loadElfsightScript();
      if (observer) observer.disconnect();
    }, 4000);

    return () => {
      clearTimeout(fallbackTimer);
      if (observer) observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="w-full min-h-[420px] relative flex flex-col justify-center items-center"
    >
      {/* Skeleton placeholder while loading to prevent Cumulative Layout Shift (CLS) */}
      {!isIntersecting && (
        <div className="w-full min-h-[420px] bg-neutral-100/70 rounded-2xl animate-pulse flex flex-col items-center justify-center p-8 border border-neutral-200/60">
          <div className="w-48 h-6 bg-neutral-200/80 rounded mb-4" />
          <div className="w-64 h-4 bg-neutral-200/60 rounded mb-8" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl">
            <div className="h-44 bg-neutral-200/60 rounded-xl" />
            <div className="h-44 bg-neutral-200/60 rounded-xl hidden md:block" />
            <div className="h-44 bg-neutral-200/60 rounded-xl hidden md:block" />
          </div>
        </div>
      )}

      {isIntersecting && (
        <div
          className={`elfsight-app-${widgetId} w-full min-h-[420px]`}
          data-elfsight-app-lazy
        />
      )}
    </div>
  );
}
