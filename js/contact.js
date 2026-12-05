// Formulario de contacto: valida en el navegador y envía el mensaje a Formspree
// (https://formspree.io), que lo reenvía a tu correo. El endpoint está en el
// atributo action del <form> en contact.html.

document.addEventListener("DOMContentLoaded", () => {
	const form = document.getElementById("contact-form");
	const status = document.getElementById("form-status");
	const button = document.getElementById("submit-field");

	const fields = {
		"name-field": (v) =>
			v.length < 2 ? "Please enter your name." :
			v.length > 60 ? "Name is too long." : "",
		"email-field": (v) =>
			v === "" ? "Please enter your email." :
			!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "Please enter a valid email." : "",
		"message-field": (v) =>
			v.length < 10 ? "The message must have at least 10 characters." :
			v.length > 2000 ? "The message is too long (max 2000)." : "",
	};

	function validate(id) {
		const input = document.getElementById(id);
		const msg = fields[id](input.value.trim());
		const error = form.querySelector(`.error[data-for="${id}"]`);
		error.textContent = msg;
		input.classList.toggle("invalid", msg !== "");
		input.classList.toggle("valid", msg === "");
		return msg === "";
	}

	// Revalida un campo en cuanto el usuario lo corrige
	Object.keys(fields).forEach((id) => {
		const input = document.getElementById(id);
		input.addEventListener("blur", () => { if (input.value) validate(id); });
		input.addEventListener("input", () => {
			if (input.classList.contains("invalid")) validate(id);
		});
	});

	function setStatus(text, type) {
		status.textContent = text;
		status.className = type || "";
	}

	form.addEventListener("submit", async (event) => {
		event.preventDefault();

		const ok = Object.keys(fields).map(validate).every(Boolean);
		if (!ok) {
			setStatus("Please fix the highlighted fields.", "err");
			form.querySelector(".invalid")?.focus();
			return;
		}

		button.disabled = true;
		button.textContent = "Sending...";
		setStatus("");

		try {
			const response = await fetch(form.action, {
				method: "POST",
				body: new FormData(form),
				headers: { Accept: "application/json" },
			});

			if (response.ok) {
				form.reset();
				form.querySelectorAll(".valid").forEach((el) => el.classList.remove("valid"));
				setStatus("Thanks! Your message has been sent.", "ok");
			} else {
				const data = await response.json().catch(() => ({}));
				const detail = data.errors ? data.errors.map((e) => e.message).join(", ") : "";
				setStatus("Sorry, the message couldn't be sent. " + detail, "err");
			}
		} catch (err) {
			setStatus("Network error. Please check your connection and try again.", "err");
		} finally {
			button.disabled = false;
			button.textContent = "Send message";
		}
	});
});
