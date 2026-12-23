// Keep the complete title in the DOM (and its final layout) from first paint.
// A short CSS reveal retains the terminal feel without re-rendering each letter.
export function TypedText({ text, className = "" }) {
  return <span className={`typed-title ${className}`}>{text}</span>;
}
