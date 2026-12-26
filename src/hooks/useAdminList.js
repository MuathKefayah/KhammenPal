import React, { useEffect, useState } from "react";

export function useAdminList(api, name) {
  const [rows, setRows] = useState(undefined);
  const [code, setCode] = useState("");
  useEffect(() => api?.[name]((r, c) => { setRows(r); setCode(c ?? ""); }), [api, name]);
  return [rows, code];
}
