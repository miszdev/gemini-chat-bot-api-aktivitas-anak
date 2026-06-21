(() => {
	// === DOM references (looked up once) ===
	const chatForm = document.getElementById("chat-form");
	const userInput = document.getElementById("user-input");
	const chatBox = document.getElementById("chat-box");
	const submitButton = chatForm.querySelector('button[type="submit"]');

	// === State ===
	// Full conversation history sent on every request so Gemini keeps context
	// across turns. Each successful exchange appends one entry.
	const conversation = [];

	// Reference to the active "Thinking..." bubble so we can replace it
	// (instead of appending a duplicate) when the response arrives.
	let pendingPlaceholder = null;

	// === Helpers ===

	// Format a Date as "HH:MM" (24h, locale-independent).
	function formatTime(date) {
		const h = String(date.getHours()).padStart(2, "0");
		const m = String(date.getMinutes()).padStart(2, "0");
		return `${h}:${m}`;
	}

	// Append a message bubble and scroll it into view.
	// textContent (not innerHTML) keeps user input safe from XSS.
	function appendMessage(text, role) {
		const el = document.createElement("div");
		el.classList.add("message", `${role}-message`);

		const bubble = document.createElement("div");
		bubble.classList.add("bubble");

		const textSpan = document.createElement("span");
		textSpan.classList.add("message-text");
		textSpan.textContent = text;
		bubble.appendChild(textSpan);

		const timeSpan = document.createElement("span");
		timeSpan.classList.add("timestamp");
		timeSpan.textContent = formatTime(new Date());
		bubble.appendChild(timeSpan);

		el.appendChild(bubble);

		chatBox.appendChild(el);
		chatBox.scrollTop = chatBox.scrollHeight;
		return el;
	}

	function showThinking() {
		pendingPlaceholder = appendMessage("Thinking...", "bot");
		pendingPlaceholder.classList.add("thinking");
	}

	// Swap the "Thinking..." bubble's text for the final bot text.
	// Only the message text is replaced — the timestamp stays put so it
	// reflects when the request was sent, not when the reply landed.
	// Falls back to a new bubble if the placeholder is gone.
	function resolveThinking(text) {
		if (pendingPlaceholder) {
			const textSpan = pendingPlaceholder.querySelector(".message-text");
			if (textSpan) textSpan.textContent = text;
			pendingPlaceholder.classList.remove("thinking");
			pendingPlaceholder = null;
		} else {
			appendMessage(text, "bot");
		}
	}

	// Block duplicate submits while a request is in flight.
	function setFormDisabled(disabled) {
		userInput.disabled = disabled;
		submitButton.disabled = disabled;
	}

	// === API ===
	async function sendConversation() {
		let response;
		try {
			response = await fetch("/api/chat", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ conversation }),
			});
		} catch (_) {
			// Network failure, DNS error, CORS rejection, offline, etc.
			throw new Error("Network request failed.");
		}

		if (!response.ok) {
			// Non-2xx (e.g. Gemini API error surfaced by the backend).
			throw new Error(`Server responded with ${response.status}.`);
		}

		try {
			return await response.json();
		} catch (_) {
			// 2xx but body wasn't valid JSON.
			throw new Error("Response was not valid JSON.");
		}
	}

	// === Submit handler ===
	chatForm.addEventListener("submit", async (event) => {
		event.preventDefault();

		const text = userInput.value.trim();
		if (!text) return; // ignore empty / whitespace-only submits

		// 1. Show the user's bubble and record the turn.
		appendMessage(text, "user");
		conversation.push({ role: "user", text });

		// 2. Reset UI for the pending request.
		userInput.value = "";
		setFormDisabled(true);
		showThinking();

		try {
			const data = await sendConversation();
			const reply =
				data && typeof data.result === "string" ? data.result.trim() : "";

			if (reply) {
				resolveThinking(reply);
				conversation.push({ role: "model", text: reply });
			} else {
				// 200 OK but no usable `result` payload.
				resolveThinking("Sorry, no response received.");
			}
		} catch (_) {
			// Network, HTTP, or parse failure.
			resolveThinking("Failed to get response from server.");
		} finally {
			setFormDisabled(false);
			userInput.focus();
		}
	});

	// === Starter chips ===
	// Pre-fill the input with a suggested prompt when a chip is clicked.
	document.querySelectorAll(".chip").forEach((chip) => {
		chip.addEventListener("click", () => {
			userInput.value = chip.dataset.prompt;
			userInput.focus();
		});
	});
})();
