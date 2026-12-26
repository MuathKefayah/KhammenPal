export const Section = ({ icon, title, children }) => (
  <details className="section">
    <summary><span aria-hidden="true">{icon}</span>{title}</summary>
    <div>{children}</div>
  </details>
);
