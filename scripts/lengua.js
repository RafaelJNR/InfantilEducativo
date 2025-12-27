// Configuración del Reconocimiento de Voz
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const reconocimiento = Recognition ? new Recognition() : null;

if (reconocimiento) {
    reconocimiento.lang = 'es-ES';
    reconocimiento.continuous = false;

    reconocimiento.onresult = (event) => {
        const palabraEscuchada = event.results[0][0].transcript.toLowerCase().replace(/[.,]/g, "");
        document.getElementById('input-palabra').value = palabraEscuchada;
        hablar("He escuchado: " + palabraEscuchada); // Reutilizamos tu función de voz
        deletrearPalabra(); // Iniciamos el deletreo automáticamente
    };
}

function escucharVoz() {
    if (!reconocimiento) {
        alert("Tu navegador no soporta el reconocimiento de voz.");
        return;
    }
    reconocimiento.start();
    document.getElementById('btn-micro').style.backgroundColor = "var(--color-error)";
    
    reconocimiento.onend = () => {
        document.getElementById('btn-micro').style.backgroundColor = "white";
    };
}

function deletrearPalabra() {
    const texto = document.getElementById('input-palabra').value.toUpperCase();
    const contenedor = document.getElementById('contenedor-deletreo');
    
    if (texto === "") return;

    // Limpiar deletreo anterior
    contenedor.innerHTML = "";
    const letras = texto.split("");

    letras.forEach((letra, index) => {
        const span = document.createElement('span');
        span.innerText = letra;
        span.className = 'display-infantil'; // Reutilizamos tu estilo CSS
        span.style.margin = "0";
        span.style.opacity = "0";
        span.style.display = "inline-flex";
        contenedor.appendChild(span);

        // Programamos el sonido y la animación de cada letra
        setTimeout(() => {
            span.style.opacity = "1";
            hablar(letra); // Dice la letra
            
            // Animación de salto para la letra actual
            anime({
                targets: span,
                translateY: [-20, 0],
                scale: [1.5, 1],
                duration: 500,
                easing: 'easeOutBack'
            });
        }, index * 600); // 600ms entre letra y letra
    });
}

// 2. Funcionalidad de Lengua (Web Speech API)
function hablarPalabra() {

    const texto = document.getElementById('input-palabra').value;
    if (texto !== "") {
        const mensaje = new SpeechSynthesisUtterance(texto);
        mensaje.lang = 'es-ES';
        mensaje.rate = 0.7; 
        mensaje.pitch = 1.5; // Voz más infantil
        window.speechSynthesis.speak(mensaje);

        // Animación de la palabra
        anime({
            targets: '#input-palabra',
            translateX: [0, -10, 10, -10, 10, 0],
            duration: 400
        });
    }

}