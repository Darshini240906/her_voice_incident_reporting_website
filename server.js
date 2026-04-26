const express = require("express");
const { fetch } = require("undici");
const cors = require("cors");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

const rawOllamaHost = process.env.OLLAMA_HOST || "http://127.0.0.1:11434";
const OLLAMA_HOST = rawOllamaHost.startsWith("http")
    ? rawOllamaHost
    : `http://${rawOllamaHost}`;
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || "mistral";

app.post("/chat", async (req, res) => {
    const message = String(req.body.message || "").trim();

    if (!message) {
        return res.status(400).json({ error: "Message is required." });
    }

    const prompt = `You are a compassionate counselling assistant for women facing harassment, abuse, or unsafe situations. Respond with empathy, safety guidance, and practical next steps. Encourage contacting trusted authorities or emergency services when the situation is urgent. Do not provide medical or legal advice. User: ${message}`;

    try {
        const response = await fetch(`${OLLAMA_HOST}/v1/completions`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                model: OLLAMA_MODEL,
                prompt,
                max_tokens: 250,
                temperature: 0.7,
                top_p: 0.9,
                stop: ["User:", "Assistant:"]
            })
        });

        const data = await response.json();
        const text = data?.choices?.[0]?.text?.trim() || "I'm here for you. Please share more when you can.";

        res.json({ text });
    } catch (error) {
        console.error("Chat backend error:", error);
        res.status(500).json({ error: "Something went wrong." });
    }
});

app.listen(3000, () => console.log("Server running on port 3000"));