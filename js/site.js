// Código común a todas las páginas.

// Año del pie de página siempre actualizado
document.querySelectorAll(".year").forEach((el) => {
	el.textContent = new Date().getFullYear();
});

// Idioma: la web tiene una página por idioma (index.html / index-es.html...).
// Al elegir EN o ES se recuerda la elección, y en la siguiente visita a una
// página en el otro idioma se abre directamente la versión elegida.
const LANG_KEY = "lang";
const pageLang = document.documentElement.lang;

document.querySelectorAll(".lang-switch a").forEach((link) => {
	link.addEventListener("click", () => {
		try { localStorage.setItem(LANG_KEY, link.hreflang); } catch (e) { /* modo privado */ }
	});
});

try {
	const saved = localStorage.getItem(LANG_KEY);
	const other = document.querySelector(`.lang-switch a[hreflang="${saved}"]`);
	if (saved && saved !== pageLang && other) location.replace(other.href);
} catch (e) { /* sin localStorage: se queda en la página actual */ }
