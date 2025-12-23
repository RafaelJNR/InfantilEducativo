
/**
 * Define los colores asociados a cada regleta
 */

// Diccionario de colores oficiales Cuisenaire
const coloresRegletas = {
    1: '#FFFFFF', 2: '#E52E2D', 3: '#92C947', 4: '#E93E91', 5: '#FFDE00',
    6: '#00A651', 7: '#000000', 8: '#8E562E', 9: '#3E54A3', 10: '#F68D2E'
};

let numeros = []; // Guardaremos hasta 4 números
let operaciones = []; // Guardaremos los signos (+ o -)
let numeroActual = "";
let ramasArbol = [];
let ultimoOperandoFijo = null;
let ultimaOperacionFija = null;
let permitirAcumulativo = false;

function presionarNumero(num) {
    if (numeros.length >= 4 && numeroActual === "") {
        hablarNumero("¡Ya hay cuatro números!");
        return;
    }
    numeroActual += num;
    actualizarDisplay();
    hablarNumero(num);
}

function seleccionarOperacion(op) {
    if (numeroActual === "" && numeros.length === 0) return;
    
    if (numeroActual !== "") {
        numeros.push(parseInt(numeroActual));
        numeroActual = "";
    }
    
    if (numeros.length < 4) {
        operaciones.push(op);
        hablarNumero(op === '+' ? 'más' : 'menos');
    }
    actualizarDisplay();
}

function actualizarDisplay() {
    let texto = "";
    for (let i = 0; i < numeros.length; i++) {
        texto += numeros[i] + " " + (operaciones[i] || "") + " ";
    }
    texto += numeroActual;
    document.getElementById('resultado-arbol').innerText = texto || "?";
}
function resolverOperacion() {
    // 1. Si hay un número escribiéndose, lo añadimos al array
    if (numeroActual !== "") {
        numeros.push(parseInt(numeroActual));
        numeroActual = "";
    }

    // 2. Lógica de Operando Fijo (Solo si el array tiene 1 número y viene de una pareja)
    if (numeros.length === 1 && permitirAcumulativo && ultimoOperandoFijo !== null) {
        numeros.push(ultimoOperandoFijo);
        operaciones.push(ultimaOperacionFija);
    }

    // Si no hay al menos dos elementos, no se puede operar
    if (numeros.length < 2) return;

    // 3. Determinar si la operación actual permite repetición (solo si son exactamente 2)
    if (numeros.length === 2) {
        permitirAcumulativo = true;
        ultimoOperandoFijo = numeros[1];
        ultimaOperacionFija = operaciones[0];
    } else {
        permitirAcumulativo = false; // Operaciones de 3 o 4 números no se repiten
    }

    // 4. Calcular el resultado
    let resultado = numeros[0];
    for (let i = 0; i < operaciones.length; i++) {
        if (operaciones[i] === '+') resultado += numeros[i+1];
        else resultado -= numeros[i+1];
    }

    if (resultado < 0) {
        hablarNumero("¡Uy! No podemos quitar tanto.");
        permitirAcumulativo = false;
        return;
    }

    // 5. Clonamos los datos actuales para la animación y la voz
    // Esto evita el error de "55 son 10" porque enviamos las operaciones separadas
    const copiaNumeros = [...numeros];
    const copiaOperaciones = [...operaciones];

    mostrarAnimacionMultiple(copiaNumeros, copiaOperaciones, resultado);

    // 6. Preparamos el estado para la siguiente operación acumulativa
    // El resultado actual será el primer número de la siguiente pulsación de "="
    numeros = [resultado];
    operaciones = [];
}

function mostrarAnimacionMultiple(listaNums, listaOps, res) {
    const escenario = document.getElementById('escenario-mates');
    const display = document.getElementById('resultado-arbol');

    // Limpieza de regletas anteriores
    document.querySelectorAll('.contenedor-regletas-trabajo').forEach(f => f.remove());
    ramasArbol.forEach(r => r.remove());

    const contenedor = document.createElement('div');
    contenedor.className = 'contenedor-regletas-trabajo';
    escenario.appendChild(contenedor);

    const filaSuma = document.createElement('div');
    filaSuma.className = 'fila-regletas';
    
    listaNums.forEach(n => {
        filaSuma.appendChild(crearRegleta(n));
    });

    const filaRes = document.createElement('div');
    filaRes.className = 'fila-regletas fila-inferior';
    filaRes.appendChild(crearRegleta(res));

    contenedor.appendChild(filaSuma);
    contenedor.appendChild(filaRes);

    anime({
        targets: '.regleta',
        scale: [0, 1],
        opacity: [0, 1],
        delay: anime.stagger(150),
        duration: 800,
        easing: 'easeOutBack',
        complete: () => {
            display.innerText = res;
            // Pasamos los arrays clonados para que la voz no falle
            hablarResultadoLargo(listaNums, listaOps, res);
        }
    });
}

function hablarResultadoLargo(lista, listaOps, res) {
    let frase = "";
    for (let i = 0; i < lista.length; i++) {
        frase += lista[i];
        // Si no es el último número, añadimos el nombre de la operación
        if (i < lista.length - 1) {
            const op = listaOps[i];
            frase += (op === '+' ? " más " : " menos ");
        }
    }
    frase += " son " + res;
    
    const voz = new SpeechSynthesisUtterance(frase);
    voz.lang = 'es-ES';
    voz.rate = 0.7; // Velocidad pausada para distinguir bien cada número
    window.speechSynthesis.speak(voz);
}

// Asegúrate de resetear el acumulativo también al limpiar
function limpiarMates() {
    numeros = [];
    operaciones = [];
    numeroActual = "";
    ultimoOperandoFijo = null;
    ultimaOperacionFija = null;
    permitirAcumulativo = false;

    const display = document.getElementById('resultado-arbol');
    if (display) display.innerText = "?";

    document.querySelectorAll('.contenedor-regletas-trabajo').forEach(c => c.remove());
    ramasArbol.forEach(l => { try { l.remove(); } catch (e) {} });
    ramasArbol = [];

    hablarNumero("Limpiamos todo");
}

/**
 * Función centralizada para la locución de datos sueltos
 */
function hablarNumero(data) {
    const voz = new SpeechSynthesisUtterance(data.toString());
    voz.lang = 'es-ES';
    voz.rate = 0.8;
    voz.pitch = 1.2; // Un toque ligeramente más agudo/infantil
    window.speechSynthesis.speak(voz);
}

/**
 * Función que narra el resultado final de la operación
 */
function hablarResultadoCompleto(n1, n2, res) {
    const operacionTexto = operacionActual === '+' ? 'más' : 'menos';
    const frase = `${n1} ${operacionTexto} ${n2}, son ${res}`;
    
    const mensaje = new SpeechSynthesisUtterance(frase);
    mensaje.lang = 'es-ES';
    mensaje.rate = 0.6; // Velocidad lenta para aprendizaje
    mensaje.pitch = 1.2;
    window.speechSynthesis.speak(mensaje);
}

/**
 * Crea visualmente una regleta con su color y tamaño proporcional
 */
function crearRegleta(valor) {
    const regleta = document.createElement('div');
    regleta.className = 'regleta';
    
    // Color según el número (o naranja si es > 10)
    const color = coloresRegletas[valor] || coloresRegletas[10];
    
    regleta.style.backgroundColor = color;
    regleta.style.width = (valor * 30) + "px"; // 30px por unidad
    regleta.style.height = "30px";
    regleta.innerText = valor;
    
    // Ajuste de contraste de texto
    regleta.style.color = (valor === 7 || valor === 9) ? 'white' : 'black';
    
    return regleta;
}

/**
 * Muestra las regletas una tras otra y añade la regleta de comprobación debajo
 */
function mostrarAnimacionArbol(n1, n2, res) {
    const escenario = document.getElementById('escenario-mates');
    const display = document.getElementById('resultado-arbol');

    // Limpiar elementos previos (regletas y líneas)
    document.querySelectorAll('.contenedor-regletas-trabajo').forEach(f => f.remove());
    ramasArbol.forEach(r => r.remove());

    // Contenedor principal para organizar las dos filas
    const contenedorPrincipal = document.createElement('div');
    contenedorPrincipal.className = 'contenedor-regletas-trabajo';
    escenario.appendChild(contenedorPrincipal);

    // FILA 1: La suma (n1 + n2)
    const filaSuma = document.createElement('div');
    filaSuma.className = 'fila-regletas fila-superior';
    
    const r1 = crearRegleta(n1);
    const r2 = crearRegleta(n2);
    filaSuma.appendChild(r1);
    filaSuma.appendChild(r2);

    // FILA 2: El resultado (Comprobación)
    const filaResultado = document.createElement('div');
    filaResultado.className = 'fila-regletas fila-inferior';
    
    const rRes = crearRegleta(res);
    filaResultado.appendChild(rRes);

    contenedorPrincipal.appendChild(filaSuma);
    contenedorPrincipal.appendChild(filaResultado);

    // Animación secuencial
    const tl = anime.timeline({
        easing: 'easeOutQuart'
    });

    // 1. Aparecen las regletas de la suma
    tl.add({
        targets: [r1, r2],
        width: [0, (el) => el.style.width],
        opacity: [0, 1],
        delay: anime.stagger(200),
        duration: 800
    })
    // 2. Aparece la regleta de abajo para comprobar
    .add({
        targets: rRes,
        width: [0, (el) => el.style.width],
        opacity: [0, 1],
        duration: 1000,
        begin: () => {
            // Hablar mientras aparece la comprobación
            hablarResultadoCompleto(n1, n2, res);
        }
    });

    // Conectar el conjunto al display
    if (typeof LeaderLine !== 'undefined') {
        setTimeout(() => {
            const linea = new LeaderLine(rRes, display, {
                color: 'var(--color-mates-secundario)',
                size: 4,
                path: 'straight',
                endPlug: 'none'
            });
            ramasArbol.push(linea);
            display.innerText = res;
        }, 1500);
    }
}