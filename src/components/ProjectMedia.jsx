import { useEffect, useRef, useState } from "react";

/*
 * Poster first, muted loop on hover (or when scrolled into view on touch
 * screens, which have no hover). The video file is only requested on demand.
 */
const ProjectMedia = ({ media, name, active }) => {
  const ref = useRef(null);
  const [touchInView, setTouchInView] = useState(false);
  const isTouch = typeof window !== "undefined" && window.matchMedia("(hover: none)").matches;
  const reduceMotion =
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    if (!isTouch || !ref.current) return;
    const obs = new IntersectionObserver(([e]) => setTouchInView(e.isIntersecting), { threshold: 0.6 });
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, [isTouch]);

  const play = !reduceMotion && media.video && (active || touchInView);

  useEffect(() => {
    const v = ref.current?.querySelector("video");
    if (!v) return;
    if (play) v.play().catch(() => {});
    else v.pause();
  }, [play]);

  return (
    <div ref={ref} className="relative aspect-video overflow-hidden border border-paper/12 bg-ink-800">
      <img
        src={media.poster}
        alt={`${name} preview`}
        loading="lazy"
        className={`absolute inset-0 h-full w-full object-cover transition-transform duration-700 ${
          active ? "scale-[1.03]" : ""
        }`}
      />
      {media.video && !reduceMotion && (
        <video
          muted
          loop
          playsInline
          preload="none"
          poster={media.poster}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
            play ? "opacity-100" : "opacity-0"
          }`}
        >
          <source src={media.video} type="video/mp4" />
        </video>
      )}
      {media.video && (
        <span className="absolute bottom-3 left-3 label !text-[10px] bg-ink/70 backdrop-blur px-2 py-1">
          {play ? "Playing" : isTouch ? "Preview" : "Hover to play"}
        </span>
      )}
    </div>
  );
};

export default ProjectMedia;
