// 2. Funcionalidad de Lengua (Web Speech API)
function hablarPalabra() {

    const texto = document.getElementById('input-palabra').value;
    if (texto !== "") {
        const mensaje = new SpeechSynthesisUtterance(texto);
        mensaje.lang = 'es-ES';
        mensaje.rate = 0.6; 
        mensaje.pitch = 1.8; // Voz más infantil
        window.speechSynthesis.speak(mensaje);

        // Animación de la palabra
        anime({
            targets: '#input-palabra',
            translateX: [0, -10, 10, -10, 10, 0],
            duration: 400
        });
    }

}