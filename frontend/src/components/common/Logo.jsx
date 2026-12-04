import { Link } from 'react-router-dom';

/** CVCraft mark: circular profile emblem with cobalt-gold brand ring and mini CV badge. */
export function LogoMark({ size = 38, className = '' }) {
  const badge = Math.max(14, Math.round(size * 0.42));
  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full p-[2.5px] shadow-sm ${className}`}
      style={{
        width: size,
        height: size,
        background: 'linear-gradient(135deg, #3346D3 0%, #6366F1 55%, #FFD84D 100%)',
      }}
      aria-hidden="true"
    >
      <span className="h-full w-full overflow-hidden rounded-full bg-white ring-1 ring-white/90">
        <img
          src="/logo-avatar.jpg"
          alt=""
          className="h-full w-full object-cover object-[50%_18%]"
        />
      </span>
      <svg
        width={badge}
        height={badge}
        viewBox="0 0 24 24"
        className="absolute -bottom-0.5 -right-0.5 drop-shadow-sm"
      >
        <circle cx="12" cy="12" r="11" fill="#3346D3" stroke="#ffffff" strokeWidth="2" />
        <path d="M8 6.5h5.5L16.5 9.5v8a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1v-10a1 1 0 0 1 1-1z" fill="#ffffff" />
        <rect x="8.8" y="12.5" width="6.2" height="2" rx="0.6" fill="#FFD84D" />
        <path d="M8.8 10.2h3.5M8.8 16.2h5.2" stroke="#121A33" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    </span>
  );
}

export default function Logo({ to = '/', size = 38, light = false, className = '', showText = true }) {
  return (
    <Link to={to} className={`group inline-flex items-center gap-2.5 ${className}`} aria-label="CVCraft home">
      <LogoMark size={size} className="transition-transform duration-300 group-hover:scale-105" />
      {showText && (
        <span className={`font-display text-[1.45rem] font-extrabold leading-none tracking-tight ${light ? 'text-white' : 'text-ink dark:text-white'}`}>
          CV<span className={light ? 'text-marker' : 'text-cobalt-500 dark:text-cobalt-300'}>Craft</span>
        </span>
      )}
    </Link>
  );
}
