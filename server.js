const express = require("express");
const app = express();
const PORT = process.env.PORT || 3000;

function interpretarDado(numero) {
  if (numero === 1)  return { nivel: "desastre absoluto", emoji: "💀", tono: "catastrófico y dramático" };
  if (numero <= 4)   return { nivel: "muy mala idea", emoji: "❌", tono: "negativo y advertidor" };
  if (numero <= 7)   return { nivel: "dudoso", emoji: "😬", tono: "escéptico y con reservas" };
  if (numero <= 10)  return { nivel: "neutral", emoji: "🎲", tono: "ambiguo e incierto" };
  if (numero <= 13)  return { nivel: "prometedor", emoji: "🤔", tono: "levemente optimista" };
  if (numero <= 16)  return { nivel: "bueno", emoji: "✅", tono: "positivo con cuidado" };
  if (numero <= 19)  return { nivel: "excelente", emoji: "🌟", tono: "muy positivo y entusiasta" };
  return { nivel: "crítico natural", emoji: "👑", tono: "épico y legendario" };
}

app.get("/d20", async (req, res) => {
  const { pregunta, usuario } = req.query;

  if (!pregunta) {
    return res.send("Uso: ?pregunta=llamo a mi ex&usuario=Pepito");
  }

  // El servidor genera el número — una sola tirada, siempre consistente
  const num = Math.floor(Math.random() * 20) + 1;
  const { nivel, emoji, tono } = interpretarDado(num);
  const nombreUsuario = usuario || "el usuario";

  const prompt = `Eres el oráculo del dado D20 en un chat de Twitch. Responde en español, máximo 150 caracteres, con humor y jerga de streamer.

${nombreUsuario} preguntó: "${pregunta}"
Sacó un ${num}/20 en el dado. Resultado: ${nivel}.

Responde con tono ${tono}. Sé breve y gracioso. No repitas el número, ya se muestra en el chat.`;

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-haiku-4-5-20251001",
        max_tokens: 100,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    const data = await response.json();

    if (data.error) {
      console.error("API Error:", data.error);
      return res.send(`${emoji} El oráculo está ocupado, intenta de nuevo.`);
    }

    const respuestaIA = data.content?.[0]?.text?.trim() || "El oráculo guarda silencio...";

    // El servidor arma el mensaje completo — número y respuesta siempre coinciden
    res.send(`${nombreUsuario} lanzó un D20 y sacó: ${num} ${emoji} ${respuestaIA}`);

  } catch (err) {
    console.error("Error:", err);
    res.send("El oráculo falló su tirada de percepción... PauseChamp");
  }
});

app.get("/", (req, res) => res.send("Servidor D20 activo 🎲"));

app.listen(PORT, () => console.log(`Servidor corriendo en puerto ${PORT}`));
