// Formulario de contacto: valida en el navegador y envía el mensaje a Formspree
// (https://formspree.io), que lo reenvía a tu correo. El endpoint está en el
// atributo action del <form> en contact.html.

document.addEventListener("DOMContentLoaded", () => {
	const form = document.getElementById("contact-form");
	const status = document.getElementById("form-status");
	const button = document.getElementById("submit-field");

	// Textos en el idioma de la página (<html lang="en"> o <html lang="es">)
	const TEXT = {
		en: {
			nameShort: "Please enter your name.",
			nameLong: "Name is too long.",
			emailEmpty: "Please enter your email.",
			emailBad: "Please enter a valid email.",
			msgShort: "The message must have at least 10 characters.",
			msgLong: "The message is too long (max 2000).",
			fix: "Please fix the highlighted fields.",
			sending: "Sending...",
			send: "Send message",
			ok: "Thanks! Your message has been sent.",
			fail: "Sorry, the message couldn't be sent. ",
			network: "Network error. Please check your connection and try again.",
		},
		es: {
			nameShort: "Escribe tu nombre.",
			nameLong: "El nombre es demasiado largo.",
			emailEmpty: "Escribe tu email.",
			emailBad: "Escribe un email válido.",
			msgShort: "El mensaje debe tener al menos 10 caracteres.",
			msgLong: "El mensaje es demasiado largo (máx. 2000).",
			fix: "Revisa los campos marcados.",
			sending: "Enviando...",
			send: "Enviar mensaje",
			ok: "¡Gracias! Tu mensaje se ha enviado.",
			fail: "Lo siento, no se ha podido enviar el mensaje. ",
			network: "Error de red. Comprueba tu conexión e inténtalo de nuevo.",
		},
	};
	const t = TEXT[document.documentElement.lang] || TEXT.en;

	const fields = {
		"name-field": (v) =>
			v.length < 2 ? t.nameShort :
			v.length > 60 ? t.nameLong : "",
		"email-field": (v) =>
			v === "" ? t.emailEmpty :
			!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? t.emailBad : "",
		"message-field": (v) =>
			v.length < 10 ? t.msgShort :
			v.length > 2000 ? t.msgLong : "",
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
			setStatus(t.fix, "err");
			form.querySelector(".invalid")?.focus();
			return;
		}

		button.disabled = true;
		button.textContent = t.sending;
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
				setStatus(t.ok, "ok");
			} else {
				const data = await response.json().catch(() => ({}));
				const detail = data.errors ? data.errors.map((e) => e.message).join(", ") : "";
				setStatus(t.fail + detail, "err");
			}
		} catch (err) {
			setStatus(t.network, "err");
		} finally {
			button.disabled = false;
			button.textContent = t.send;
		}
	});
});
