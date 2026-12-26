import { LANGS } from "../i18n/langs.js";
import { FLAGS } from "../lib/consts.jsx";

// إيموجي الأعلام ما بتظهر على ويندوز، فبنرسمها SVG
export function Flag({ code }) {
  return <span className="flag" role="img" aria-label={LANGS[code]?.name}>{FLAGS[code]}</span>;
}
