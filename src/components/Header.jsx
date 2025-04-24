export default function Header() {
  return (
    <div className="header">
      <div className="logo-title">
        <img
          src="/src/assets/chart-logo.png"
          alt="chartWhisperer logo"
          className="logo-img"
        />
        <h1 className="title">chartWhisperer</h1>
      </div>
      <p className="subtitle">
        Deine Plattform zur Mustererkennung & Kursanalyse
      </p>
    </div>
  );
}
