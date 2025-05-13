import "./App.css";

import Header from "./components/Header";
// import BasicChart from "./components/BasicChart.jsx";
import TradeReplayer from "./components/TradeReplayer.jsx";

function App() {
  return (
    <main className="container">
      <Header />
      {/* <BasicChart /> */}
      <TradeReplayer />
    </main>
  );
}

export default App;
