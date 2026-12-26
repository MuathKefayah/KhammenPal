import { ICONS } from "../lib/icons.js";

export const Icon = ({ name }) => (
  <svg className={`payicon ${name}`} viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[name]} /></svg>
);
