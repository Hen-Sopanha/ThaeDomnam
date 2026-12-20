// Headline block shared by every page: the finding as the title, details underneath
export default function PageHeader({ title, children }) {
  return (
    <header className="bulletin__head">
      <h1>{title}</h1>
      {children}
    </header>
  );
}
