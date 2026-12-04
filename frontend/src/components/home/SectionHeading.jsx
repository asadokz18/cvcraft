export default function SectionHeading({ eyebrow, title, text, center = true }) {
  return (
    <div className={`max-w-2xl ${center ? 'mx-auto text-center' : ''}`}>
      {eyebrow && <p className="text-sm font-bold uppercase tracking-[.18em] text-cobalt-600 dark:text-cobalt-300">{eyebrow}</p>}
      <h2 className="mt-3 text-3xl font-extrabold leading-tight sm:text-4xl">{title}</h2>
      {text && <p className="mt-4 text-ink-500 dark:text-ink-300">{text}</p>}
    </div>
  );
}
