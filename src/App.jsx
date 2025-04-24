import { useState } from "react";
import "./App.css";

import Header from "./components/Header";
import BasicChart from "./components/BasicChart.jsx";
import SignalTester from "./components/SignalTester";

function App() {
  // eslint-disable-next-line no-unused-vars
  const [candles, setCandles] = useState([]);
  const [selectedCandle, setSelectedCandle] = useState(null);

  return (
    <main className="container">
      <Header />
      <BasicChart onSelect={setSelectedCandle} onLoad={setCandles} />
      <SignalTester candle={selectedCandle} />
    </main>
  );
}

export default App;
