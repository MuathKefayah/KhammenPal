import { useT } from "../lib/ctx.js";

export function Features() {
  const t = useT();
  return (
    <ul className="feat">
      {t.feat.items.map(([icon, title, text]) => (
        <li key={title}><span className="fi" aria-hidden="true">{icon}</span><div><strong>{title}</strong><p>{text}</p></div></li>
      ))}
    </ul>
  );
}
