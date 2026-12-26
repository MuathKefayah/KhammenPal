// كل ما كانت المحاولات أقل، الاحتفال أكبر
export const Confetti = ({ tries = 6 }) => {
  const n = 28 + Math.max(0, 6 - tries) * 14;
  return (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: n }, (_, i) => (
        <i key={i} style={{
          left: `${(i * 37 + (i % 5) * 7) % 100}%`, animationDelay: `${0.9 + (i % 9) * 0.07}s`,
          "--dx": `${((i * 53) % 9 - 4) * 14}px`, width: `${6 + (i % 3) * 2}px`, height: `${10 + (i % 4) * 3}px`,
          borderRadius: i % 4 === 0 ? "50%" : "2px", background: `var(${["--gold", "--hit", "--fg", "--near"][i % 4]})`,
        }} />
      ))}
    </div>
  );
};
