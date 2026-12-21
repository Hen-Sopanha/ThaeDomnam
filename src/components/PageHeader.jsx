// Headline block shared by every page: the finding as the title, details underneath.
// `aside` (optional) sits beside the text, e.g. the province map on the Dashboard.
export default function PageHeader({ title, className, aside, children }) {
  const classes = ['bulletin__head', className, aside && 'bulletin__head--aside'].filter(Boolean).join(' ');
  if (!aside) {
    return (
      <header className={classes}>
        <h1>{title}</h1>
        {children}
      </header>
    );
  }
  return (
    <header className={classes}>
      <div className="bulletin__text">
        <h1>{title}</h1>
        {children}
      </div>
      {aside}
    </header>
  );
}
