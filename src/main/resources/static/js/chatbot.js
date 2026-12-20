
document.addEventListener("DOMContentLoaded", function () {

    const toggle = document.getElementById("chatToggle");
    const close = document.getElementById("chatClose");
    const windowElement = document.getElementById("chatWindow");
    const form = document.getElementById("chatForm");
    const input = document.getElementById("chatInput");
    const messages = document.getElementById("chatMessages");
    const sendButton = document.getElementById("chatSend");

    // Stop if chatbot is not included on this page
    if (!toggle || !close || !windowElement ||
        !form || !input || !messages || !sendButton) {
        return;
    }

    // Open chat
    toggle.addEventListener("click", function () {
        windowElement.classList.add("open");
        windowElement.setAttribute("aria-hidden", "false");
        input.focus();
    });

    // Close chat
    close.addEventListener("click", function () {
        windowElement.classList.remove("open");
        windowElement.setAttribute("aria-hidden", "true");
    });

    // Add message safely
    function addMessage(message, sender) {

        const messageDiv = document.createElement("div");
        messageDiv.className = "message " + sender + "-message";

        const bubble = document.createElement("div");
        bubble.className = "message-bubble";

        // textContent prevents HTML/script injection
        bubble.textContent = message;

        messageDiv.appendChild(bubble);
        messages.appendChild(messageDiv);

        messages.scrollTop = messages.scrollHeight;

        return messageDiv;
    }

    // Send message
    form.addEventListener("submit", async function (event) {

        event.preventDefault();

        const question = input.value.trim();

        if (!question) return;

        addMessage(question, "user");

        input.value = "";
        input.disabled = true;
        sendButton.disabled = true;
        sendButton.textContent = "...";

        const loadingMessage = addMessage(
            "Please wait, checking FanSafe records...",
            "assistant"
        );

        try {

            const response = await fetch("/api/chat", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    message: question
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.reply || "Unable to process your request."
                );
            }

            loadingMessage.querySelector(".message-bubble")
                .textContent = data.reply || "No response received.";

        } catch (error) {

            loadingMessage.querySelector(".message-bubble")
                .textContent = error.message ||
                    "Unable to connect to FanSafe. Please try again.";

        } finally {

            input.disabled = false;
            sendButton.disabled = false;
            sendButton.textContent = "Send";
            input.focus();

        }
    });

});
