// utils/api/predictService.js

export async function predictCandleSignal(features) {
  try {
    const response = await fetch("http://localhost:8000/predict", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(features),
    });

    if (!response.ok) {
      throw new Error(`Server-Error: ${response.status}`);
    }

    const data = await response.json();
    return data.signal;
  } catch (error) {
    console.error("Fehler beim Predict Request:", error);
    throw error;
  }
}
