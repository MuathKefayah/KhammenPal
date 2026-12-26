export function Avatar({ name, size = 34 }) {
  let h = 0;
  for (const ch of name || "?") h = (h * 31 + ch.codePointAt(0)) % 360;
  return <i className="av" aria-hidden="true" style={{ width: size, height: size, fontSize: size * 0.45, background: `hsl(${h} 45% 42%)` }}>{[...(name || "?")][0].toUpperCase()}</i>;
}
