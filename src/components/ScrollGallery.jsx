import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function ScrollGallery({ children, className = '', ariaLabel = 'Galeri geser ke samping' }) {
  const trackRef = useRef(null);
  const [prevDisabled, setPrevDisabled] = useState(true);
  const [nextDisabled, setNextDisabled] = useState(true);

  const update = () => {
    const el = trackRef.current;
    if (!el) return;
    setPrevDisabled(el.scrollLeft <= 4);
    setNextDisabled(el.scrollLeft >= el.scrollWidth - el.clientWidth - 4);
  };

  useEffect(() => {
    update();
    const el = trackRef.current;
    if (!el) return;
    el.addEventListener('scroll', update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener('scroll', update);
      ro.disconnect();
    };
  }, []);

  useEffect(() => {
    const t = requestAnimationFrame(update);
    return () => cancelAnimationFrame(t);
  }, [children]);

  const nudge = (dir) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: 'smooth' });
  };

  return (
    <div className="sp-scroller">
      <button
        type="button"
        className="sp-scroller-arrow sp-scroller-arrow--prev"
        onClick={() => nudge(-1)}
        disabled={prevDisabled}
        aria-label="Geser galeri ke kiri"
      >
        <ChevronLeft size={22} />
      </button>
      <div ref={trackRef} className={`sp-galeri-scroll ${className}`} aria-label={ariaLabel}>
        {children}
      </div>
      <button
        type="button"
        className="sp-scroller-arrow sp-scroller-arrow--next"
        onClick={() => nudge(1)}
        disabled={nextDisabled}
        aria-label="Geser galeri ke kanan"
      >
        <ChevronRight size={22} />
      </button>
    </div>
  );
}
