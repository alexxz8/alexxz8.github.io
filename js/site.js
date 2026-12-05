// Código común a todas las páginas.

// Año del pie de página siempre actualizado
document.querySelectorAll(".year").forEach((el) => {
	el.textContent = new Date().getFullYear();
});
