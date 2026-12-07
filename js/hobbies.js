// Página de Hobbies: animación de escritura y carrusel de imágenes.
// El carrusel se puede pasar haciendo clic en una imagen, con la rueda del
// ratón, con las flechas del teclado o deslizando con el dedo en el móvil.

document.addEventListener("DOMContentLoaded", () => {
	// ---------- Animación de escritura ----------
	// Mide el ancho real del texto para que el cursor termine pegado a la última letra.
	const typing = document.querySelector(".typing-effect");
	if (typing) {
		const measure = () => {
			typing.style.setProperty("--typing-width", typing.scrollWidth + 4 + "px");
			typing.style.setProperty("--steps", typing.textContent.trim().length); // un paso por letra
		};
		measure();
		typing.style.animation = "none"; // reinicia la animación con el ancho ya calculado
		void typing.offsetWidth;
		typing.style.animation = "";
		if (document.fonts) document.fonts.ready.then(measure);
	}

	// ---------- Carrusel ----------
	const carousel = document.querySelector(".carousel");
	const track = document.querySelector(".track");
	const slides = [...document.querySelectorAll(".slide")];
	if (!track || slides.length === 0) return;

	let current = -1;

	function center(index, smooth = true) {
		const slide = slides[index];
		const left = slide.offsetLeft + slide.offsetWidth / 2 - track.clientWidth / 2;
		track.scrollTo({ left, behavior: smooth ? "smooth" : "auto" });
	}

	function select(index, { scroll = true, smooth = true } = {}) {
		index = Math.min(Math.max(index, 0), slides.length - 1);
		if (index !== current) {
			slides[current]?.classList.remove("active");
			slides[index].classList.add("active");
			current = index;
		}
		if (scroll) center(index, smooth);
	}

	// Clic en una imagen
	slides.forEach((slide, i) => {
		slide.querySelector("button").addEventListener("click", () => select(i));
	});

	// Rueda del ratón / touchpad: un paso por gesto
	const COOLDOWN = 450;  // ms entre pasos
	const THRESHOLD = 30;  // desplazamiento mínimo acumulado (los touchpads envían pasos pequeños)
	let locked = false;
	let accumulated = 0;

	carousel.addEventListener("wheel", (event) => {
		event.preventDefault();
		if (locked) return;

		const delta = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
		accumulated += delta;
		if (Math.abs(accumulated) < THRESHOLD) return;

		select(current + (accumulated > 0 ? 1 : -1));
		accumulated = 0;
		locked = true;
		setTimeout(() => { locked = false; }, COOLDOWN);
	}, { passive: false });

	// Flechas del teclado
	document.addEventListener("keydown", (event) => {
		if (event.key === "ArrowRight") select(current + 1);
		if (event.key === "ArrowLeft") select(current - 1);
	});

	// Deslizar (dedo en el móvil o arrastrando con el ratón):
	// las imágenes siguen el gesto y al soltar se centra la más cercana
	const SWIPE_MIN = 40; // px mínimos para contar como deslizamiento
	let drag = null;      // { x, scroll } al empezar el gesto
	let dragged = false;  // evita que el gesto se cuente también como clic

	function nearestToCenter() {
		const middle = track.scrollLeft + track.clientWidth / 2;
		let nearest = 0;
		let best = Infinity;
		slides.forEach((slide, i) => {
			const d = Math.abs(slide.offsetLeft + slide.offsetWidth / 2 - middle);
			if (d < best) { best = d; nearest = i; }
		});
		return nearest;
	}

	track.addEventListener("pointerdown", (event) => {
		if (event.button !== 0) return;
		drag = { x: event.clientX, scroll: track.scrollLeft };
		dragged = false;
	});

	window.addEventListener("pointermove", (event) => {
		if (!drag) return;
		const dx = event.clientX - drag.x;
		if (Math.abs(dx) > 5) dragged = true;
		if (dragged) {
			track.scrollLeft = drag.scroll - dx;
			track.classList.add("dragging");
		}
	});

	function endDrag(event) {
		if (!drag) return;
		const dx = event.clientX - drag.x;
		drag = null;
		track.classList.remove("dragging");
		if (!dragged) return;

		let target = nearestToCenter();
		// un deslizamiento corto también pasa a la siguiente imagen
		if (target === current && Math.abs(dx) >= SWIPE_MIN) target += dx < 0 ? 1 : -1;
		select(target);
	}

	window.addEventListener("pointerup", endDrag);
	window.addEventListener("pointercancel", endDrag);

	// tras arrastrar, el clic que lanza el navegador no debe cambiar de imagen
	track.addEventListener("click", (event) => {
		if (dragged) {
			event.stopPropagation();
			event.preventDefault();
			dragged = false;
		}
	}, true);

	// que el navegador no intente arrastrar la imagen como archivo
	track.addEventListener("dragstart", (event) => event.preventDefault());

	// Al cambiar el tamaño de la ventana, recentra la imagen activa
	window.addEventListener("resize", () => center(current, false));

	// Empieza con la imagen del medio seleccionada
	select(Math.floor(slides.length / 2), { smooth: false });
});
