// Layout and the accessible name are available immediately; CSS reveals the
// decorative letters without a React timer or changing the title's width.
export function TypedText({ text, className = "" }) {
  return (
    <span className={`typed-title ${className}`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(" ").map((word, i, words) => {
          const start = words.slice(0, i).reduce((n, part) => n + part.length + 1, 0);
          return <span key={i}>
            {i > 0 && " "}
            <span className="typed-word">
              {[...word].map((char, j) => (
                <span key={j} className="typed-char" style={{ "--char-delay": `${(start + j) * 23}ms` }}>{char}</span>
              ))}
            </span>
          </span>;
        })}
      </span>
    </span>
  );
}
