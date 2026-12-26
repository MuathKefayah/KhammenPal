import { STORIES } from "../data/stories.js";
import { useT } from "../lib/ctx.js";

export function Story({ word }) {
  const t = useT();
  const text = t.storyTitle && STORIES[word];
  return text ? <p className="story"><b>{t.storyTitle}</b>{text}</p> : null;
}
