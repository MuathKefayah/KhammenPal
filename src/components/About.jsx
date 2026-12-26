import { Contact } from "./Contact.jsx";
import { CopyRow } from "./CopyRow.jsx";
import { Flag } from "./Flag.jsx";
import { HowTo } from "./HowTo.jsx";
import { Section } from "./Section.jsx";
import { ShareGame } from "./ShareGame.jsx";
import { SupportForm } from "./SupportForm.jsx";
import { useT } from "../lib/ctx.js";
import { SUPPORT } from "../lib/icons.js";

export function About({ send, sendSupport }) {
  const t = useT();
  return (
    <>
      <Section icon="❓" title={t.howTitle}><HowTo /></Section>
      <Section icon="✉️" title={t.contact}><Contact send={send} /></Section>
      <Section icon="🤍" title={t.support}>
        <p>{t.supportText[0]}</p>
        <p>{t.supportText[1]}</p>
        {SUPPORT.map(m => <CopyRow key={m.label} {...m} />)}
        <p>{t.supportText[2]}</p>
        <SupportForm send={sendSupport} />
      </Section>
      <Section icon="ℹ️" title={t.about}>
        {t.aboutText.map(p => <p key={p}>{p}</p>)}
      </Section>
      <ShareGame />
      <p className="made">{t.made} <Flag code="ar" /></p>
    </>
  );
}
