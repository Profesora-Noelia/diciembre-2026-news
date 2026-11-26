/**
 * scripts.js
 * Carga dinámica de plantillas (.tpl) + carrusel accesible de videos de Drive (Ed. 4)
 */

function cargarTexto(idContenedor, rutaArchivo) {
    return fetch(rutaArchivo)
        .then(respuesta => {
            if (!respuesta.ok) {
                throw new Error(`No se pudo cargar: ${respuesta.status}`);
            }
            return respuesta.text();
        })
        .then(datos => {
            const contenedor = document.getElementById(idContenedor);
            if (contenedor) {
                // Elimina cualquier script inyectado externamente por servidores locales
                const htmlLimpio = datos.replace(/<!-- Code injected by live-server -->[\s\S]*?<\/script>/gi, '');
                contenedor.innerHTML = htmlLimpio;
            }
        })
        .catch(error => {
            console.error(`Error al cargar el archivo ${rutaArchivo}:`, error);
            const contenedor = document.getElementById(idContenedor);
            if (contenedor) {
                contenedor.innerHTML = `
                    <p style="color:#1D6D86;padding:10px;background-color:#E8EEF2;border-left:4px solid #153A4C;">
                        [Área de desarrollo] El texto se cargará aquí cuando el archivo
                        <strong>${rutaArchivo}</strong> sea creado.
                    </p>`;
            }
        });
}

function initCarousels() {
    document.querySelectorAll('.ux-carousel').forEach(carousel => {
        const slides = Array.from(carousel.querySelectorAll('.carousel-slide'));
        const tabs = Array.from(carousel.querySelectorAll('.carousel-tab'));
        const prevBtn = carousel.querySelector('.carousel-btn.prev');
        const nextBtn = carousel.querySelector('.carousel-btn.next');
        const counter = carousel.querySelector('.carousel-counter');
        let currentIndex = 0;

        function goToSlide(index) {
            if (index < 0 || index >= slides.length) return;

            // Detener reproducción del iframe que deja de estar visible
            const currentIframe = slides[currentIndex].querySelector('iframe');
            if (currentIframe && index !== currentIndex) {
                const src = currentIframe.src;
                currentIframe.src = src;
            }

            currentIndex = index;

            slides.forEach((slide, i) => {
                const isActive = i === currentIndex;
                slide.classList.toggle('active', isActive);
                slide.hidden = !isActive;
            });

            tabs.forEach((tab, i) => {
                const isActive = i === currentIndex;
                tab.classList.toggle('active', isActive);
                tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
            });

            if (counter) {
                const totalVideos = slides.length - 1;
                counter.textContent = currentIndex === 0
                    ? `Introducción · ${totalVideos} videos`
                    : `Video ${currentIndex} de ${totalVideos}`;
            }

            if (prevBtn) prevBtn.disabled = currentIndex === 0;
            if (nextBtn) nextBtn.disabled = currentIndex === slides.length - 1;
        }

        tabs.forEach((tab, i) => {
            tab.addEventListener('click', () => goToSlide(i));
        });

        if (prevBtn) {
            prevBtn.addEventListener('click', () => goToSlide(currentIndex - 1));
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => goToSlide(currentIndex + 1));
        }

        carousel.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') goToSlide(currentIndex - 1);
            if (e.key === 'ArrowRight') goToSlide(currentIndex + 1);
        });
    });
}

document.addEventListener('DOMContentLoaded', () => {
    Promise.all([
        cargarTexto('texto-notas', 'textos/notas.tpl'),
        cargarTexto('texto-finales', 'textos/finales.tpl'),
        cargarTexto('texto-mejora', 'textos/mejora.tpl'),
        cargarTexto('texto-protagonistas', 'textos/protagonistas.tpl'),
        cargarTexto('texto-loqueviene', 'textos/loqueviene.tpl'),
    ]).then(() => {
        initCarousels();
    });
});