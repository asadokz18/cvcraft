export default function AuthHeading({ title, text }) {
  return (
    <div className="mb-8">
      <h1 className="text-3xl font-extrabold">{title}</h1>
      {text && <p className="mt-2 text-ink-500 dark:text-ink-300">{text}</p>}
    </div>
  );
}
