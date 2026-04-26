async function sendMessage() {
    const input = document.getElementById("userInput");
    const message = input.value.trim();
    if (!message) return;

    addMessage(message, "user-message");
    input.value = "";

    addMessage("Typing...", "bot-message");

    const reply = await getBotResponse(message);

    document.querySelector(".bot-message:last-child").remove();
    addMessage(reply, "bot-message");
}

function addMessage(text, className) {
    const msgDiv = document.createElement("div");
    msgDiv.className = className;
    msgDiv.innerText = text;
    document.getElementById("messages").appendChild(msgDiv);
}

async function getBotResponse(message) {
    try {
        const response = await fetch("/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ message })
        });

        const data = await response.json();

        if (!response.ok || data.error) {
            return "If you are unsafe, please call 100 or 181 immediately.";
        }

        return data.text || "I'm here for you.";
    } catch (error) {
        console.error("Chatbot request failed:", error);
        return "The counselling bot is unavailable right now. Please ensure the backend server and Ollama are running.";
    }
}

document.getElementById("userInput").addEventListener("keydown", event => {
    if (event.key === "Enter") {
        event.preventDefault();
        sendMessage();
    }
});