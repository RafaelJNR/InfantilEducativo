// 1. Navegación entre secciones
function mostrarSeccion(tipo) {
    const mates = document.getElementById('sec-mates');
    const lengua = document.getElementById('sec-lengua');

    // Ocultar líneas de LeaderLine si existen
    const lineas = document.querySelectorAll('.leader-line');
    lineas.forEach(l => l.style.display = tipo === 'mates' ? 'block' : 'none');

    anime({
        targets: '#contenedor-principal',
        opacity: [1, 0],
        duration: 300,
        easing: 'easeInOutQuad',
        complete: () => {
            if (tipo === 'mates') {
                mates.style.display = 'block';
                lengua.style.display = 'none';
            } else {
                mates.style.display = 'none';
                lengua.style.display = 'block';
            }
            // Animación de entrada
            anime({
                targets: '#contenedor-principal',
                opacity: [0, 1],
                duration: 300
            });
        }
    });
}


