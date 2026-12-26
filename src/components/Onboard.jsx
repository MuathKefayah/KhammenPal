import React, { useState } from "react";
import { Modal } from "./Modal.jsx";
import { useT } from "../lib/ctx.js";

export function Onboard({ onDone }) {
  const t = useT();
  const [i, setI] = useState(0);
  const s = t.onb.steps[i], last = i === t.onb.steps.length - 1;
  const demo = [["hit", t.onb.d[0]], ["near", t.onb.d[1]], ["miss", t.onb.d[2]]];
  return (
    <Modal onClose={onDone} cls="onb">
      <div className="onb-ic" aria-hidden="true">{s.i}</div>
      <h2>{s.t}</h2>
      <p>{s.x}</p>
      {i === 1 && <div className="onb-demo">{demo.map(([k, l]) => <span key={k}><i className={"dtile " + k}>{l[0]}</i>{l.slice(2)}</span>)}</div>}
      <div className="onb-dots" aria-hidden="true">{t.onb.steps.map((_, j) => <b key={j} className={j === i ? "on" : ""} />)}</div>
      <button className="primary" onClick={() => (last ? onDone() : setI(i + 1))}>{last ? t.onb.start : t.onb.next}</button>
      {!last && <button className="ghost" onClick={onDone}>{t.onb.skip}</button>}
    </Modal>
  );
}
