import { useEffect, useRef, useState } from 'react';

// Scroll කරද්දී පේන්න ආවම fade + slide up වෙනවා
export default function Reveal({ children, delay = 0, className = '', as: Tag = 'div', ...rest }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // IntersectionObserver නැත්නම්, හෝ element එක screen එකට වඩා උස නම් (threshold එක කවදාවත් නොවැදිය හැකි නිසා) කෙලින්ම පෙන්නනවා
    if (!('IntersectionObserver' in window) || el.getBoundingClientRect().height > window.innerHeight * 1.1) {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setShown(true); io.disconnect(); }
    }, { threshold: 0, rootMargin: '0px 0px -30px 0px' });
    io.observe(el);
    // අවසාන ආරක්ෂාව: තත්පර 2.5කට පස්සේ කොහොමත් පෙන්නනවා (content එක කවදාවත් හැංගිලා ඉන්න එපා)
    const t = setTimeout(() => setShown(true), 2500);
    return () => { io.disconnect(); clearTimeout(t); };
  }, []);

  return (
    <Tag ref={ref} className={`reveal ${shown ? 'reveal-in' : ''} ${className}`} style={{ transitionDelay: shown ? `${delay}ms` : '0ms' }} {...rest}>
      {children}
    </Tag>
  );
}
