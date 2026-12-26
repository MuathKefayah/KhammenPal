import React, { useState } from "react";
import { Icon } from "./Icon.jsx";
import { useT } from "../lib/ctx.js";
import { storeLink } from "../lib/misc.js";

export function CopyRow({ label, value, icon, image, ios, q }) {
  const t = useT();
  const [copied, setCopied] = useState(false);
  const copy = async () => { try { await navigator.clipboard.writeText(value); setCopied(true); } catch {} };
  return (
    <div className="copyrow">
      {image ? (
        <a href={storeLink({ ios, q })} target="_blank" rel="noopener noreferrer" aria-label={label} className="applink">
          <img className="payicon" src={image} alt="" />
        </a>
      ) : <Icon name={icon} />}
      <div><small>{label}</small><span dir="ltr">{value}</span></div>
      <button onClick={copy}>{copied ? t.didCopy : t.copy}</button>
    </div>
  );
}
