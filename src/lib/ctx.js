import React from "react";
import { LANGS } from "../i18n/langs.js";

export const LangContext = React.createContext(LANGS.ar);

export const useT = () => React.useContext(LangContext);
