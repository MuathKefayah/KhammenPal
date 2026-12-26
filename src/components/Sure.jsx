import React, { useState } from "react";

export function Sure({ label, onYes }) {
  const [ask, setAsk] = useState(false);
  return ask
    ? <button className="danger" onClick={() => { setAsk(false); onYes(); }} onBlur={() => setAsk(false)} autoFocus>تأكيد؟</button>
    : <button className="ghost small" onClick={() => setAsk(true)}>{label}</button>;
}
