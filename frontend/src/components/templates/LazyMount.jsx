import { useEffect, useRef, useState } from 'react';

/** Mounts children only once they scroll near the viewport (keeps template grids fast). */
export default function LazyMount({ children, placeholder = null, className = '', rootMargin = '300px' }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(typeof IntersectionObserver === 'undefined');
  useEffect(() => {
    if (visible || !ref.current) return undefined;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisible(true); io.disconnect(); } }, { rootMargin });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [visible, rootMargin]);
  return <div ref={ref} className={className}>{visible ? children : placeholder}</div>;
}
