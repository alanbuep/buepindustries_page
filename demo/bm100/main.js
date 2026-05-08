console.log("Bienvenido")

const FRONTEND_VERSION = "1.0.0";

let tensionFiltrada = null;
let corrienteFiltrada = null;
let primerTiempo = null;
let tiempoAcumulado = 0;

const calibracionDefault = {
    tension: {
        a6: 0, a5: 0, a4: 0,
        a3: 1.4766,
        a2: -8.8957,
        a1: 117.076,
        a0: 11.2654
    },
    corriente: {
        a6: 0, a5: 0, a4: 0,
        a3: -0.5249,
        a2: 1.5884,
        a1: 15.6552,
        a0: 1.2328
    }
};

let calibracion = calibracionDefault;

// Clase datos
class Datos {
    constructor() {
        this.rawTension = [];
        this.rawCorriente = [];
        this.rawTemperatura = [];
        this.rawPosicion = [];
        this.rawTiempo = [];
        this.fileName = "";
    }

    // Método para agregar datos
    agregarDatos(tension, corriente, temperatura, posicion, tiempo) {
        this.rawTension.push(tension);
        this.rawCorriente.push(corriente);
        this.rawTemperatura.push(temperatura);
        this.rawPosicion.push(posicion);
        this.rawTiempo.push(tiempo);
    }

    // Método para ver los datos
    verDatos() {
        console.log('Tensión:', this.rawTension);
        console.log('Corriente:', this.rawCorriente);
        console.log('Temperatura:', this.rawTemperatura);
        console.log('Posición:', this.rawPosicion);
        console.log('Tiempo:', this.rawTiempo);
    }

    // Método para calcular el valor máximo de los datos
    calcularMaximoTensionRaw() {
        const numerosTension = this.rawTension.map(Number);
        const maximoTension = Math.max(...numerosTension);

        console.log('Máximo de Tensión:', maximoTension);
        return maximoTension;
    }

    // Método para calcular el valor máximo de los datos filtrados
    calcularMaximoTensionFiltered() {
        const numerosTension = this.filteredTension.map(Number);
        const maximoTension = Math.max(...numerosTension);

        console.log('Máximo de Tensión:', maximoTension);
        return maximoTension;
    }

    // Método para calcular el valor máximo de los datos
    calcularMaximoCorrienteRaw() {
        const numerosCorriente = this.rawCorriente.map(Number);
        const maximoCorriente = Math.max(...numerosCorriente);

        console.log('Máximo de Corriente:', maximoCorriente);
        return maximoCorriente;
    }

    // Método para calcular el valor máximo de los datos filtrados
    calcularMaximoCorrienteFiltered() {
        const numerosCorriente = this.filteredCorriente.map(Number);
        const maximoCorriente = Math.max(...numerosCorriente);

        console.log('Máximo de Corriente:', maximoCorriente);
        return maximoCorriente;
    }

    // Método para calcular el valor máximo de los datos
    calcularMaximoTemperaturaRaw() {
        const numerosTemperatura = this.rawTemperatura.map(Number);
        const maximoTemperatura = Math.max(...numerosTemperatura);

        console.log('Máximo de Temperatura:', maximoTemperatura);
        return maximoTemperatura;
    }

    // Método para calcular el valor máximo de los datos filtrados
    calcularMaximoTemperaturaFiltered() {
        const numerosTemperatura = this.filteredTemperatura.map(Number);
        const maximoTemperatura = Math.max(...numerosTemperatura);

        console.log('Máximo de Temperatura:', maximoTemperatura);
        return maximoTemperatura;
    }

    // Método para eliminar los datos
    eliminarDatos() {
        this.rawTension = [];
        this.rawCorriente = [];
        this.rawTemperatura = [];
        this.rawPosicion = [];
        this.rawTiempo = [];
    }

    // Método para cambiar nombre
    cambiarFileName(filename) {
        this.fileName = filename;
    }

    // Método para ver nombre
    verFileName() {
        console.log(this.fileName);
    }

    // Método para generar el archivo CSV
    generarRawCSV() {
        let csvContent = "Voltaje(V),Corriente(A),Temperatura(°C),Posicion,Tiempo(ms)\n";

        for (let i = 0; i < this.rawTension.length; i++) {
            csvContent += `${this.rawTension[i]},${this.rawCorriente[i]},${this.rawTemperatura[i]},${this.rawPosicion[i]},${this.rawTiempo[i]}\n`;
        }

        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8" });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = this.fileName || "datos.csv";
        link.click();
    }
}

const datos = new Datos();

// =====================================================
// MODO DEMO — Mock WebSocket para landing page
// Reemplaza la conexión real al ESP32 por datos simulados
// =====================================================
const IS_DEMO = true;
const DEMO_FILE_NAME = 'demo-bm100.txt';

class MockSocket {
    constructor() {
        this.readyState = 0;
        this._listeners = { open: [], close: [], message: [], error: [] };
        this._streamInterval = null;
        setTimeout(() => {
            this.readyState = 1;
            this._dispatch('open', { type: 'open' });
        }, 600);
    }
    addEventListener(type, fn) {
        if (!this._listeners[type]) this._listeners[type] = [];
        this._listeners[type].push(fn);
    }
    removeEventListener(type, fn) {
        if (!this._listeners[type]) return;
        this._listeners[type] = this._listeners[type].filter(l => l !== fn);
    }
    _dispatch(type, ev) {
        if (typeof this[`on${type}`] === 'function') {
            try { this[`on${type}`](ev); } catch (e) { console.error('[mock] handler error', e); }
        }
        (this._listeners[type] || []).forEach(fn => {
            try { fn(ev); } catch (e) { console.error('[mock] listener error', e); }
        });
    }
    send(msg) {
        if (msg === 'ping') return;
        let cmd;
        try { cmd = JSON.parse(msg); } catch { return; }
        setTimeout(() => this._handle(cmd), 200);
    }
    close() {
        this._stopStream();
        this.readyState = 3;
        this._dispatch('close', { type: 'close' });
    }
    _respond(payload) {
        if (this.readyState !== 1) return;
        this._dispatch('message', { data: JSON.stringify(payload) });
    }
    _handle(cmd) {
        switch (cmd.command) {
            case 'storage':
                this._respond({ command: 'storage', storageSD: { totalSpace: 14828, freeSpace: 14512, usedSpace: 316 } });
                break;
            case 'list':
            case 'listPaginated':
                this._respond({
                    command: cmd.command,
                    page: cmd.page || 1,
                    totalFiles: 1,
                    files: [{ item: 1, filename: DEMO_FILE_NAME }]
                });
                break;
            case 'delete':
                this._respond({ command: 'deleted', result: [{ file: cmd.filename, status: 'notDeleted' }] });
                break;
            case 'getVersion':
                this._respond({ command: 'version', version: '12-demo' });
                break;
            case 'setWifi':
                this._respond({ command: 'setWifi', status: 'success' });
                break;
            case 'scanWifi':
                this._respond({
                    command: 'scanWifi',
                    networks: [
                        { ssid: 'Buep_Lab', rssi: -42, encryption: 'WPA2' },
                        { ssid: 'Planta_Industrial', rssi: -67, encryption: 'WPA2' },
                        { ssid: 'BM100-AP', rssi: -55, encryption: 'WPA2' }
                    ]
                });
                break;
            case 'saveCalibration':
                this._respond({ command: 'saveCalibration', status: 'success' });
                break;
            case 'on':
                this._respond({ status: 'measurementStarted', filename: cmd.filename });
                setTimeout(() => this._respond({ status: 'measurementFinished' }), 4000);
                break;
            case 'testTension':
            case 'testCorriente':
                this._startStream(cmd.command);
                break;
            case 'testTemperatura':
                this._respond({ command: 'testTemperatura', message: 24.5 + Math.random() * 1.5 });
                break;
            case 'testPosicion':
                this._respond({ command: 'testPosicion', message: Math.round(Math.random() * 100) });
                break;
            case 'stopTest':
                this._stopStream();
                break;
        }
    }
    _startStream(command) {
        this._stopStream();
        this._streamInterval = setInterval(() => {
            const value = Math.round(2300 + Math.random() * 400);
            this._respond({ command, message: value });
        }, 600);
    }
    _stopStream() {
        if (this._streamInterval) {
            clearInterval(this._streamInterval);
            this._streamInterval = null;
        }
    }
}
MockSocket.CONNECTING = 0;
MockSocket.OPEN = 1;
MockSocket.CLOSING = 2;
MockSocket.CLOSED = 3;
window.WebSocket = MockSocket;

const ESP32_URL = window.location.hostname;
const ESP32_WS_URL = 'mock://demo-bm100';

function connectWebSocket() {
    if (IS_DEMO) console.log('[DEMO] BM100 mock WebSocket activo');
    mostrarLoader('connectionLoader', 'Conectando al BM100...', true);
    const socket = new MockSocket();

    socket.onopen = () => {
        document.getElementById("state").textContent = IS_DEMO ? "Conectado · DEMO" : "Conectado";
        document.getElementById("state").style.color = IS_DEMO ? "#10b981" : "green";
        mostrarLoader('connectionLoader', 'Conectando al BM100 ...', false);
        cargarCalibracion().then(() => {
            if (IS_DEMO) {
                setTimeout(() => getFile(DEMO_FILE_NAME), 1200);
            }
        });
        setInterval(() => {
            if (socket.readyState === WebSocket.OPEN) {
                socket.send("ping");
            }
        }, 30000);
    };

    socket.onmessage = (event) => {
        console.log("Mensaje recibido del BM100:", event.data);
        try {
            const data = JSON.parse(event.data);
            //handleMessage(data);
            manejarMensaje(data);
        } catch (error) {
            console.error("Error al procesar mensaje WebSocket:", error.message);
        }
    };

    socket.onclose = () => {
        console.log("Conexión WebSocket cerrada. Intentando reconectar en 5 segundos...");
        document.getElementById("state").textContent = "Desconectado";
        document.getElementById("state").style.color = "red";
        mostrarLoader('connectionLoader', 'Conectando al BM100...', false);
        setTimeout(connectWebSocket, 5000); // Reintentar cada 5 segundos
    };

    socket.onerror = (error) => {
        console.error("Error en WebSocket:", error);
        document.getElementById("state").textContent = "Error de conexión";
        document.getElementById("state").style.color = "red";
        mostrarLoader('connectionLoader', 'Conectando al BM100...', false);
    };

    return socket;
}

// Inicializar WebSocket
let socket = connectWebSocket();

function mostrarLoader(contenedorId, mensaje, show = true) {
    const contenedor = document.getElementById(contenedorId);
    if (!contenedor) return;
    contenedor.style.display = show ? 'flex' : 'none';
    if (show) {
        contenedor.innerHTML = `
            <div class="loader"></div>
            <span class="measurement-subtitle">${mensaje}</span>
        `;
    }
}

// WebSocket Event Handlers
socket.addEventListener('open', (event) => {
    console.log('Conexión abierta');
    actualizarEstadoConexion(true);
    socket.send(JSON.stringify({ command: 'storage' }));
});

socket.addEventListener('close', (event) => {
    console.log('Conexión cerrada');
    actualizarEstadoConexion(false);
});

// Actualizar estado de conexión
function actualizarEstadoConexion(conectado) {
    const contenedor = document.getElementById("state");
    contenedor.classList.toggle("conectado", conectado);
    contenedor.classList.toggle("desconectado", !conectado);
    contenedor.innerHTML = conectado ? "<strong>Conexión establecida</strong>" : "<strong>Conexión no establecida</strong>";
}

// Manejar mensajes recibidos
function manejarMensaje(data) {
    if (data.command === "storage") {
        mostrarInformacionMemoria(data.storageSD);
    } else if (data.command === "deleted") {
        manejarEliminacionArchivo(data);
    } else if (data.command === 'list') {
        mostrarListaArchivos(data.files, data.page || 1, data.totalFiles || data.files.length);
    } else if (data.command === 'listPaginated') {
        mostrarListaArchivos(data.files, data.page, data.totalFiles);
    } else if (data.command === 'testTension') {
        console.log('Mostrando tensión:', data.message);
        mostrarTension(data.message);
    } else if (data.command === 'testCorriente') {
        console.log('Mostrando corriente:', data.message);
        mostrarCorriente(data.message);
    } else if (data.command === 'testTemperatura') {
        console.log('Mostrando temperatura:', data.message);
        mostrarTemperatura(data.message);
    } else if (data.command === 'testPosicion') {
        console.log('Mostrando posición:', data.message);
        mostrarPosicion(data.message);
    } else if (data.status === "measurementFinished") {
        document.getElementById("miAplicacion").innerHTML = `<h2 class="measurement-title">Medición finalizada</h2>`;
        toggleNavegacion(true);
    } else if (data.status === "measurementStarted") {
        toggleNavegacion(false);
        const filename = data.filename;
        const contenedor = document.getElementById("miAplicacion");
        contenedor.innerHTML = `
            <h2 class="measurement-title">Realizando medición en: ${filename}</h2>
            <div class="button-group">
            <button id="stop" class="button button-stop">Finalizar Medición</button>
            </div>
            `;
        document.getElementById("stop").addEventListener("click", stopMedicion);
    } else if (data.command === "setWifi") {
        if (saveLoader) mostrarLoader('saveLoader', 'Guardando...', false);
        if (data.status === "success") {
            alert("Credenciales guardadas correctamente.");
        } else {
            alert("Error al guardar las credenciales.");
        }
    } else if (data.command === "scanWifi") {
        const scanWifiButton = document.getElementById("scanWifi");
        const scanLoader = document.getElementById("scanLoader");
        const ssidSelect = document.getElementById("ssid");

        if (scanWifiButton) scanWifiButton.disabled = false;
        if (scanLoader) mostrarLoader('scanLoader', 'Escaneando...', false);

        if (ssidSelect) {
            ssidSelect.innerHTML = '<option value="">Seleccione una red WiFi</option>';
            if (data.networks && Array.isArray(data.networks)) {
                data.networks.forEach(network => {
                    const option = document.createElement("option");
                    option.value = network.ssid;
                    option.text = `${network.ssid} (${network.rssi} dBm, ${network.encryption})`;
                    ssidSelect.appendChild(option);
                });
            } else {
                ssidSelect.innerHTML = '<option value="">No se encontraron redes</option>';
            }
        }
    } else if (data.command === "saveCalibration") {
        if (data.status === "success") {
            alert("Calibración guardada correctamente en la SD.");
            cargarCalibracion().then(() => {
                console.log("Calibración cargada con éxito");
            });
        } else {
            alert("Error al guardar calibración en la SD.");
        }
    } else if (data.status === "error") {
        alert("Error al guardar las credenciales.");
    } else if (data.command === "version") {
        const firmwareVersion = data.version || "Desconocida";
        document.getElementById("firmwareVersion").innerText = `Firmware: v${firmwareVersion}`;
    }
}

// Mostrar información de la memoria
function mostrarInformacionMemoria(memoria) {
    const graphDiv = document.getElementById("graph");
    if (graphDiv) {
        graphDiv.remove();
    }
    mostrarLoader("miAplicacion", "Cargando...");
    const contenedorInfo = document.getElementById("miAplicacion");
    contenedorInfo.innerHTML = `
        <h3 class="measurement-subtitle">Tamaño de la memoria: ${memoria.totalSpace} MB</h3>
        <h3 class="measurement-subtitle">Espacio disponible: ${memoria.freeSpace} MB</h3>
        <h3 class="measurement-subtitle">Espacio utilizado: ${memoria.usedSpace} MB</h3>
    `;
}

// Manejar eliminación de archivo
function manejarEliminacionArchivo(data) {
    if (data.result && data.result.length > 0) {
        const resultado = data.result[0];
        const file = resultado.file;

        if (resultado.status === "deleted") {
            listFiles();
            alert(`Archivo "${file}" eliminado con éxito`);
        } else if (resultado.status === "notDeleted") {
            const contenedorInfo = document.getElementById("miAplicacion");
            const mensaje = `Error al eliminar: ${file}`;
            contenedorInfo.innerHTML = `<h3 class="measurement-subtitle">${mensaje}</h3>`;
        } else {
            const contenedorInfo = document.getElementById("miAplicacion");
            const mensaje = `Archivo: ${file} no encontrado`;
            contenedorInfo.innerHTML = `<h3 class="measurement-subtitle">${mensaje}</h3>`;
        }
    } else {
        const contenedorInfo = document.getElementById("miAplicacion");
        const mensaje = 'Error desconocido al eliminar el archivo';
        contenedorInfo.innerHTML = `<h3 class="measurement-subtitle">${mensaje}</h3>`;
    }
}

// Mostrar lista de archivos paginada
function mostrarListaArchivos(files, page, totalFiles) {
    console.log("mostrarListaArchivos:", { files, page, totalFiles, perPage });
    const fileList = document.getElementById('miAplicacion');
    let itemsHTML = `<h3 class="measurement-subtitle">Archivos almacenados:</h3>`;

    if (files.length === 0) {
        itemsHTML += `<p>No hay archivos en esta página.</p>`;
    } else {
        for (let file of files) {
            itemsHTML += `
                <div class="card">
                    <div class="item">
                        <p>${file.item}</p>
                    </div>
                    <div class="name-buttons">
                        <div class="name">
                            <p>${file.filename}</p>
                        </div>
                        <div class="buttons-list">
                            <button class="analysis-button button" onclick="getFile('${file.filename}')">Analizar</button>
                            <button class="delete-button button" onclick="deleteFile('${file.filename}')">Eliminar</button>
                        </div>
                    </div>
                </div>
            `;
        }
    }

    const totalPages = Math.ceil(totalFiles / perPage);
    console.log("Total páginas calculadas:", totalPages);

    itemsHTML += `
        <div class="pagination">
            <button onclick="prevPage()" ${page <= 1 ? 'disabled' : ''}>Anterior</button>
            <span>Página ${page} de ${totalPages}</span>
            <button onclick="nextPage()" ${page >= totalPages || files.length === 0 ? 'disabled' : ''}>Siguiente</button>
        </div>
    `;

    fileList.innerHTML = itemsHTML;
}

function listarArchivosPaginado(page = 1) {
    if (socket.readyState !== WebSocket.OPEN) {
        console.error("WebSocket no está conectado");
        alert("Error: No hay conexión con el servidor");
        return;
    }
    const message = JSON.stringify({
        command: "listPaginated",
        page,
        perPage
    });
    console.log("Enviando mensaje WebSocket:", message);
    socket.send(message);
}

function nextPage() {
    console.log("nextPage llamado, currentPage antes:", currentPage);
    currentPage++;
    listarArchivosPaginado(currentPage);
}

function prevPage() {
    console.log("prevPage llamado, currentPage antes:", currentPage);
    if (currentPage > 1) {
        currentPage--;
        listarArchivosPaginado(currentPage);
    }
}

//Paginacion
let currentPage = 1;
const perPage = 7;

// Botones
document.getElementById("inicio").addEventListener("click", function () {
    try {
        if (socket.readyState === WebSocket.OPEN) {
            // Enviar comando "storage"
            socket.send(JSON.stringify({ command: 'storage' }));
        } else {
            console.error("WebSocket no está abierto. Estado:", socket.readyState);
            alert("Error: No hay conexión con el servidor. Por favor, revisa la conexión.");
        }
    } catch (error) {
        console.error("Error al procesar el botón Inicio:", error);
        alert("Error al enviar el comando. Por favor, intenta de nuevo.");
    }
});
document.getElementById("medicion").addEventListener("click", menuMedicion);
document.getElementById("list").addEventListener("click", listFiles);
document.getElementById("settings").addEventListener("click", settings);

// Mostrar menú de medición
function menuMedicion() {
    const graphDiv = document.getElementById("graph");
    if (graphDiv) {
        graphDiv.remove();
    }
    const contenedor = document.getElementById("miAplicacion")
    contenedor.innerHTML = `<div class="input-group">
    <input type="text" id="filename" class="input-field" placeholder="Nombre del archivo">
    </div>
    <div class="button-group">
        <button id="start" class="button button-start">Iniciar Medición</button>
    </div>
    `
    document.getElementById("start").addEventListener("click", startMedicion);
}

// Iniciar medición
function startMedicion() {
    let filename = document.getElementById('filename').value.trim() || 'measurement';
    // Limpiar caracteres no válidos del nombre base
    filename = filename.replace(/[^a-zA-Z0-9_-]/g, '');
    // Si el nombre queda vacío después de la limpieza, usar 'measurement'
    if (filename === '') {
        filename = 'measurement';
    }
    // Obtener la fecha y hora local
    const now = new Date();
    // Formatear los componentes con dos dígitos
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0'); // Meses son 0-11, sumamos 1
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    // Construir el nombre del archivo
    filename += `-${year}-${month}-${day}_${hours}-${minutes}-${seconds}`;
    socket.send(JSON.stringify({ command: 'on', filename: filename }));
}

// Finalizar medición
function stopMedicion() {
    socket.send(JSON.stringify({ command: 'off' }));
}

// Funcion settings, ajustes wifi
function settings() {
    // Eliminar el contenedor #graph si existe
    const graphDiv = document.getElementById("graph");
    if (graphDiv) {
        graphDiv.remove();
    }
    const contenedor = document.getElementById("miAplicacion");
    contenedor.innerHTML = `
        <div class="app-content">
            <h2 class="measurement-title">Configuración</h2>
            <!-- Sección de configuración de WiFi -->
            <h3 class="measurement-subtitle">Configuración de WiFi</h3>
            <div class="input-group">
                <button id="scanWifi" class="button button-scan">Escanear Redes WiFi</button>
                <div id="scanLoader" class="loader-container" style="display: none;">
                    <div class="loader"></div>
                    <span class="measurement-subtitle">Escaneando...</span>
                </div>
            </div>
            <div class="input-group">
                <select id="ssid" class="input-field">
                    <option value="">Seleccione una red WiFi</option>
                </select>
            </div>
            <div class="input-group">
                <input type="password" id="password" class="input-field" placeholder="Contraseña">
                <button id="togglePassword" class="button button-toggle">Mostrar</button>
            </div>
            <div class="button-group">
                <button id="saveWifi" class="button button-save">Guardar</button>
                <div id="saveLoader" class="loader-container" style="display: none;">
                    <div class="loader"></div>
                    <span class="measurement-subtitle">Guardando...</span>
                </div>
            </div>
            <!-- Sección de prueba de sensores -->
            <h3 class="measurement-subtitle">Prueba de sensores</h3>
            <div class="button-group">
                <button id="testVoltage" class="button blue">Probar Tensión</button>
                <button id="testCurrent" class="button blue">Probar Corriente</button>
                <button id="testTemperature" class="button blue">Probar Temperatura</button>
                <button id="testPosition" class="button blue">Probar Posición</button>
                <button id="stopTest" class="button red">Detener Prueba</button>
            </div>
            <div id="sensorData" class="sensor-data"></div>
            <!-- Sección de calibración -->
            <h3 class="measurement-subtitle">Calibración</h3>
            <div id="calibrationForm">
                Cargando calibración...
            </div>
            <div class="button-group">
                <button id="saveCalibration" class="button button-save">Guardar Calibración</button>
                <div id="saveCalibrationLoader" class="loader-container" style="display: none;">
                    <div class="loader"></div>
                    <span class="measurement-subtitle">Guardando...</span>
                </div>
            </div>
            <!-- Sección de versiones -->
            <h3 class="measurement-subtitle">Versiones</h3>
            <div id="versionInfo" class="version-info">
                <p>Frontend: v${FRONTEND_VERSION}</p>
                <p id="firmwareVersion">Firmware: Cargando...</p>
            </div>
        </div>
    `;

    // Evento para toggle de contraseña
    document.getElementById('togglePassword').addEventListener('click', function () {
        const passwordField = document.getElementById('password');
        const toggleButton = document.getElementById('togglePassword');
        if (passwordField.type === 'password') {
            passwordField.type = 'text';
            toggleButton.textContent = 'Ocultar';
        } else {
            passwordField.type = 'password';
            toggleButton.textContent = 'Mostrar';
        }
    });

    // Evento para escanear redes WiFi
    document.getElementById('scanWifi').addEventListener('click', () => {
        const scanWifiButton = document.getElementById('scanWifi');
        const scanLoader = document.getElementById('scanLoader');
        if (scanWifiButton) scanWifiButton.disabled = true;
        if (scanLoader) mostrarLoader('scanLoader', 'Escaneando...', true);

        const data = {
            command: "scanWifi"
        };
        socket.send(JSON.stringify(data));
        const ssidSelect = document.getElementById('ssid');
        if (ssidSelect) {
            ssidSelect.innerHTML = '<option value="">Escaneando...</option>';
        }
    });

    // Evento para guardar las credenciales WiFi
    document.getElementById("saveWifi").addEventListener("click", () => {
        const ssid = document.getElementById("ssid").value;
        const password = document.getElementById("password").value;

        if (!ssid || !password) {
            alert("Por favor, seleccione una red WiFi e ingrese la contraseña.");
            return;
        }

        // Enviar los datos a la ESP32 a través de WebSocket
        const data = {
            command: "setWifi",
            ssid: ssid,
            password: password
        };

        socket.send(JSON.stringify(data));
    });

    // Solicitar la versión del firmware al cargar la sección
    socket.send(JSON.stringify({ command: "getVersion" }));

    // Eventos para probar sensores
    const sensors = [
        { id: 'testVoltage', command: 'testTension' },
        { id: 'testCurrent', command: 'testCorriente' },
        { id: 'testTemperature', command: 'testTemperatura' },
        { id: 'testPosition', command: 'testPosicion' }
    ];
    let activeSensor = null;

    sensors.forEach(sensor => {
        document.getElementById(sensor.id).addEventListener('click', () => {
            if (activeSensor && activeSensor !== sensor.command) {
                alert(`Solo puedes probar un sensor a la vez. Detén la prueba de ${activeSensor} primero.`);
                return;
            }
            activeSensor = sensor.command;
            const data = {
                command: sensor.command
            };
            toggleTest(false);
            toggleNavegacion(false);
            socket.send(JSON.stringify(data));
        });
    });

    // Evento para detener la prueba
    document.getElementById('stopTest').addEventListener('click', () => {
        activeSensor = null;
        const data = {
            command: "stopTest"
        };
        socket.send(JSON.stringify(data));
        // Limpiar el contenedor sensorData
        document.getElementById('sensorData').innerHTML = '';
        toggleTest(true);
        toggleNavegacion(true);
    });

    mostrarFormularioCalibracion(calibracion);

    // --- Guardar calibración en la ESP32 ---
    document.getElementById("saveCalibration").addEventListener("click", () => {
        const formData = new FormData(document.getElementById("formCalibration"));
        const calibracionNueva = { tension: {}, corriente: {} };
        formData.forEach((valor, key) => {
            const [tipo, coef] = key.split("_");
            calibracionNueva[tipo][coef] = parseFloat(valor);
        });

        socket.send(JSON.stringify({ command: "saveCalibration", data: calibracionNueva }));
        alert("Calibración enviada al BM100.");
    });
}

function mostrarFormularioCalibracion(calibracion) {
    let html = `<form id="formCalibration" class="calibration-form">`;

    const nombresVisibles = {
        tension: "Tensión",
        corriente: "Corriente"
    };

    ["tension", "corriente"].forEach(tipo => {
        html += `<div class="calibration-group">
                    <h4>${nombresVisibles[tipo]}</h4>
                    <div class="equation-row">`;
        for (let i = 6; i >= 0; i--) {
            const coef = `a${i}`;
            html += `
                <div class="equation-term">
                    <label for="${tipo}_${coef}">${coef}</label>
                    <input type="number" step="any" id="${tipo}_${coef}" name="${tipo}_${coef}" value="${calibracion[tipo][coef]}" class="input-field calibration-input">
                    <span class="equation-symbol">${i > 0 ? `x<sup>${i}</sup> +` : ''}</span>
                </div>`;
        }
        html += `</div></div>`;
    });

    html += `</form>`;
    document.getElementById("calibrationForm").innerHTML = html;
}

// Alternar habilitación de botones de navegación
function toggleNavegacion(enabled) {
    document.getElementById("inicio").disabled = !enabled;
    document.getElementById("medicion").disabled = !enabled;
    document.getElementById("list").disabled = !enabled;
    document.getElementById("settings").disabled = !enabled;
}

// Alternar habilitación de botones de test
function toggleTest(enabled) {
    document.getElementById("testVoltage").disabled = !enabled;
    document.getElementById("testCurrent").disabled = !enabled;
    document.getElementById("testTemperature").disabled = !enabled;
    document.getElementById("testPosition").disabled = !enabled;
}

// Código para el menú hamburguesa
document.addEventListener('DOMContentLoaded', () => {
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.querySelector('.nav-menu');

    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    // Cerrar menú al hacer clic en un botón de navegación
    const navButtons = document.querySelectorAll('.nav-button');
    navButtons.forEach(button => {
        button.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });
});

// Listar archivos en la SD con paginación
async function listFiles() {
    const graphDiv = document.getElementById("graph");
    if (graphDiv) {
        graphDiv.remove();
    }
    mostrarLoader("miAplicacion", "Cargando...");
    currentPage = 1; // Asegurarse de empezar desde la primera página
    listarArchivosPaginado(currentPage);
}

// Obtener archivo
async function getFile(filename) {
    mostrarLoader('miAplicacion', 'Cargando archivo...');
    try {
        const url = IS_DEMO ? `measurements/${filename}` : `http://${ESP32_URL}/measurements/${filename}`;
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const text = await response.text();
        datos.eliminarDatos();
        datos.cambiarFileName(filename);
        processData(text);
    } catch (error) {
        console.error('Error al obtener el archivo:', error);
        mostrarLoader("miAplicacion", "Error al cargar los datos");
    }
}

// Eliminar archivo
function deleteFile(filename) {
    if (confirm(`¿Estás seguro de que deseas eliminar el archivo "${filename}"?`)) {
        socket.send(JSON.stringify({ command: 'delete', filename: filename }));
    }
}

// Mostrar datos de tensión
function mostrarTension(value) {
    const tensionADC = convertirADC(value);
    const converted = convertirTension(value);
    document.getElementById('sensorData').innerHTML = `
        <div class="sensor-info">
            <p><strong>Tensión:</strong> ${converted} V</p>
            <p><strong>Tensión ADC:</strong> ${tensionADC} (V)</p>
        </div>
    `;
}

// Mostrar datos de corriente
function mostrarCorriente(value) {
    const tensionADC = convertirADC(value);
    const converted = convertirCorriente(value);
    document.getElementById('sensorData').innerHTML = `
        <div class="sensor-info">
            <p><strong>Corriente:</strong> ${converted} A</p>
            <p><strong>Tensión ADC:</strong> ${tensionADC} (V)</p>
        </div>
    `;
}

// Mostrar datos de temperatura
function mostrarTemperatura(value) {
    document.getElementById('sensorData').innerHTML = `
        <div class="sensor-info">
            <p><strong>Temperatura:</strong> ${value.toFixed(2)} °C</p>
        </div>
    `;
}

// Mostrar datos de posición
function mostrarPosicion(value) {
    document.getElementById('sensorData').innerHTML = `
        <div class="sensor-info">
            <p><strong>Posición:</strong> ${value} </p>
        </div>
    `;
}

//Funcion convertir ADC a valores reales
function convertirADC(adcValue) {
    return 3.3 * (adcValue / 4095);
    car
}

// Conversión genérica usando polinomio hasta grado 6
function aplicarPolinomio(coefs, x) {
    let result = 0;
    for (let i = 0; i <= 6; i++) {
        result += (Number(coefs[`a${i}`]) * Math.pow(x, i));
    }
    return result;
}

// Función para convertir ADC a tensión
function convertirTension(adcValue) {
    if (adcValue < 50) return 0;
    const voltaje = convertirADC(adcValue);
    const tension = aplicarPolinomio(calibracion.tension, voltaje);
    return Math.round(tension);
}

// Función para convertir ADC a corriente
function convertirCorriente(adcValue) {
    if (adcValue < 50) return 0;
    const voltajeCorriente = convertirADC(adcValue);
    const corriente = aplicarPolinomio(calibracion.corriente, voltajeCorriente);
    return Math.round(corriente);
}

async function cargarCalibracion() {
    console.log("🔄 Iniciando carga de calibración desde calibracion.json...");

    try {
        const response = await fetch(`calibracion.json?nocache=${Date.now()}`);
        console.log("📡 Respuesta recibida:", response);

        if (!response.ok) {
            console.warn("❌ Error al obtener calibracion.json:", response.statusText);
            throw new Error('No se pudo cargar calibracion.json');
        }

        const data = await response.json();
        console.log("📦 Contenido JSON recibido:", data);

        const tensionValida = validarBloque(data.tension);
        const corrienteValida = validarBloque(data.corriente);

        console.log("✅ Validación de bloques:");
        console.log("  - Tensión:", tensionValida ? "válida" : "inválida");
        console.log("  - Corriente:", corrienteValida ? "válida" : "inválida");

        calibracion = {
            tension: tensionValida ? data.tension : calibracionDefault.tension,
            corriente: corrienteValida ? data.corriente : calibracionDefault.corriente
        };

        console.log("🧪 Calibración aplicada:", calibracion);
    } catch (err) {
        console.warn("⚠️ Usando calibración por defecto:", err.message);
        calibracion = calibracionDefault;
    }
}

function validarBloque(bloque) {
    const coeficientes = ["a6", "a5", "a4", "a3", "a2", "a1", "a0"];
    return (
        bloque &&
        typeof bloque === "object" &&
        coeficientes.every(c => typeof bloque[c] === "number")
    );
}

// Función para aplicar filtro de media móvil
function filtroMediaMovil(datoCrudo, datoFiltradoAnterior) {
    if (datoFiltradoAnterior === null) {
        return datoCrudo;
    }
    const alpha = 0.15;
    return Math.round((alpha * datoCrudo) + ((1 - alpha) * datoFiltradoAnterior));
}

function convertirTiempo(tiempo) {
    if (primerTiempo === null) {
        primerTiempo = tiempo;
    }
    return (tiempo - primerTiempo);
}


// Funcion de procesamiento de datos
function processData(data) {
    let lines = data.split('\n');
    // Reiniciar valores filtrados y tiempos al procesar un nuevo archivo
    tensionFiltrada = null;
    corrienteFiltrada = null;
    primerTiempo = null;
    tiempoAcumulado = 0;
    // Saltar la primera línea (encabezado)
    for (let i = 1; i < lines.length; i++) {
        let line = lines[i];
        if (line.trim() === '') {
            continue;
        }
        let columns = line.split(',');
        if (columns.length === 5) {
            let tensionCruda = convertirTension(Number(columns[0]));
            let corrienteCruda = convertirCorriente(Number(columns[1]));
            let temperatura = Number(columns[2]);
            let posicion = Number(columns[3]);
            let tiempoRelativo = convertirTiempo(Number(columns[4]));

            // Aplicar filtro de media móvil a cada variable
            tensionFiltrada = filtroMediaMovil(tensionCruda, tensionFiltrada);
            corrienteFiltrada = filtroMediaMovil(corrienteCruda, corrienteFiltrada);

            // Agregar datos filtrados
            datos.agregarDatos(tensionFiltrada, corrienteFiltrada, temperatura, posicion, tiempoRelativo);
        } else {
            console.error("Error en el formato de la línea:", line);
        }
    }

    console.log("Datos cargados");
    createConfigMenu();
}

// Crear el menú de configuración
function createConfigMenu() {
    const menuContainer = document.getElementById('miAplicacion');
    menuContainer.innerHTML = `
        <div class="app-content">
            <div class="config-menu">
                <h2 class="measurement-title">Analizando archivo: ${datos.fileName}</h2>
                <div class="card-menu">
                    <div class="downloadContainer">
                        <p class="downloadText measurement-subtitle">Descargar CSV de datos:</p>
                        <img id="downloadCSV" src="solar--file-download-outline.svg" alt="Icono de descarga" class="downloadIcon">
                    </div>
                    <h4 class="measurement-subtitle">Graficar:</h4>
                    <div class="buttons-list">
                        <button class="button-graph button blue" id="graphRawVolt"><span class="color-dot voltage-dot"></span>Graficar Tensión</button>
                        <button class="button-graph button green" id="graphRawCurrent"><span class="color-dot current-dot"></span>Graficar Corriente</button>
                        <button class="button-graph button red" id="graphRawTemp"><span class="color-dot temperature-dot"></span>Graficar Temperatura</button>
                        <button class="button-graph button purple" id="graphRawPos"><span class="color-dot position-dot"></span>Graficar Posición</button>
                        <button class="button-graph button" id="graphRawAll"><span class="color-dot all-dot"></span>Graficar juntas</button>
                    </div>
                    <h3 class="measurement-subtitle">Valores máximos:</h3>
                    <div>
                        <p class="values">El valor máximo de tensión es: ${datos.calcularMaximoTensionRaw()} V</p>
                        <p class="values">El valor máximo de corriente es: ${datos.calcularMaximoCorrienteRaw()} A</p>
                        <p class="values">El valor máximo de temperatura es: ${datos.calcularMaximoTemperaturaRaw()} °C</p>
                    </div>
                </div>
            </div>
        </div>`;
    document.getElementById("downloadCSV").addEventListener("click", () => { datos.generarRawCSV(); });
    document.getElementById("graphRawVolt").addEventListener("click", () => { graphRawVolt(datos.rawTension); });
    document.getElementById("graphRawCurrent").addEventListener("click", () => { graphRawCurrent(datos.rawCorriente); });
    document.getElementById("graphRawTemp").addEventListener("click", () => { graphRawTemp(datos.rawTemperatura); });
    document.getElementById("graphRawPos").addEventListener("click", () => { graphRawPos(datos.rawPosicion); });
    document.getElementById("graphRawAll").addEventListener("click", () => {
        graphRawAll([
            { name: 'Tensión', values: datos.rawTension },
            { name: 'Corriente', values: datos.rawCorriente },
            { name: 'Temperatura', values: datos.rawTemperatura },
            { name: 'Posición', values: datos.rawPosicion }
        ]);
    });
}

// Función auxiliar para preparar el div del gráfico
function prepareGraphDiv() {
    let graphDiv = document.getElementById("graph");
    if (!graphDiv) {
        graphDiv = document.createElement("div");
        graphDiv.id = "graph";
        document.querySelector('.app-content').appendChild(graphDiv); // Insertar en .app-content
        console.log("Contenedor #graph creado dinámicamente dentro de .app-content");
    } else {
        graphDiv.innerHTML = '';
    }
    graphDiv.style.display = "block";
    // Forzar tamaño del contenedor
    const appContent = document.querySelector('.app-content');
    graphDiv.style.width = `${appContent.offsetWidth}px`;
    graphDiv.style.height = `${appContent.offsetHeight}px`;
    return graphDiv;
}

// Funcion graficar datos Raw con Plotly
function graphRawVolt(yValues) {
    if (typeof Plotly === 'undefined') {
        console.error('Plotly no está cargado. Agrega <script src="https://cdn.plot.ly/plotly-2.24.1.min.js"></script> en tu HTML.');
        return;
    }


    // Verificar si el contenedor #graph ya existe
    const graphDiv = prepareGraphDiv();

    // Validar datos
    if (!yValues.length || !datos.rawTiempo.length) {
        console.error("Datos insuficientes para graficar");
        document.getElementById("miAplicacion").innerHTML = `<h3 class="measurement-subtitle">Error: No hay datos para graficar</h3>`;
        return;
    }

    // Preparar datos (tiempo en segundos, valor)
    const x = datos.rawTiempo.map(t => t / 1000); // convertir a segundos
    const y = yValues;

    // Definir traza de la serie
    const trace = {
        x: x,
        y: y,
        mode: 'lines',
        line: { color: 'blue', width: 2 },
        hovertemplate: '%{y:.2f} V<br>%{x:.2f}s<extra></extra>', // tooltip con unidad
        showlegend: false
    };

    // Layout corregido
    const layout = {
        autosize: true,
        width: graphDiv.offsetWidth,
        height: graphDiv.offsetHeight,
        paper_bgcolor: '#1e1e1e',
        plot_bgcolor: '#1e1e1e',
        font: { color: '#d1ecf1', family: 'Arial, sans-serif' },

        margin: { l: 80, r: 40, t: 40, b: 80 }, // 👈 SOLO acá van los márgenes

        xaxis: {
            title: 'Tiempo (s)',
            color: '#d1ecf1',
            gridcolor: '#444',
            zeroline: true,
            zerolinecolor: '#d1ecf1',
            zerolinewidth: 1,
            tickformat: '.1f',
            automargin: true
        },
        yaxis: {
            title: 'Tensión (V)',
            color: '#d1ecf1',
            gridcolor: '#444',
            zeroline: true,
            zerolinecolor: '#d1ecf1',
            zerolinewidth: 1,
            automargin: true
        }
    };

    // Configuración de Plotly
    const config = {
        responsive: true,
        displaylogo: false,
        modeBarButtonsToRemove: ['lasso2d', 'select2d'],
        toImageButtonOptions: {  // ¡Nueva sección para mejorar la descarga!
            format: 'png',  // O 'svg' para vectorial (mejor calidad escalable)
            filename: 'grafico_tension',  // Nombre del archivo descargado
            height: 800,  // Altura en píxeles (ajusta a tu preferencia)
            width: 1200,  // Ancho en píxeles
            scale: 3  // Multiplicador de resolución (3x = alta calidad, prueba 2-4)
        }
    };

    // Dibujar gráfico
    Plotly.newPlot(graphDiv, [trace], layout, config);

    // Mantener responsive al redimensionar
    try {
        if (graphDiv._plotResizeObserver) {
            graphDiv._plotResizeObserver.disconnect();
        }
        const ro = new ResizeObserver(() => {
            Plotly.Plots.resize(graphDiv);
        });
        ro.observe(graphDiv);
        graphDiv._plotResizeObserver = ro;
    } catch (e) {
        console.warn('ResizeObserver no disponible', e);
    }
}
// Funcion graficar datos de Corriente con Plotly
function graphRawCurrent(yValues) {
    if (typeof Plotly === 'undefined') {
        console.error('Plotly no está cargado. Agrega <script src="https://cdn.plot.ly/plotly-2.24.1.min.js"></script> en tu HTML.');
        return;
    }

    // Verificar si el contenedor #graph ya existe
    const graphDiv = prepareGraphDiv();

    // Validar datos
    if (!yValues.length || !datos.rawTiempo.length) {
        console.error("Datos insuficientes para graficar");
        document.getElementById("miAplicacion").innerHTML = `<h3 class="measurement-subtitle">Error: No hay datos para graficar</h3>`;
        return;
    }

    // Preparar datos (tiempo en segundos, valor)
    const x = datos.rawTiempo.map(t => t / 1000); // convertir a segundos
    const y = yValues;

    // Definir traza de la serie (corriente)
    const trace = {
        x: x,
        y: y,
        mode: 'lines',
        line: { color: 'green', width: 2 },
        hovertemplate: '%{y:.2f} A<br>%{x:.2f}s<extra></extra>', // tooltip con unidad
        showlegend: false
    };

    // Layout del gráfico
    const layout = {
        autosize: true,
        width: graphDiv.offsetWidth,
        height: graphDiv.offsetHeight,
        paper_bgcolor: '#1e1e1e',
        plot_bgcolor: '#1e1e1e',
        font: { color: '#d1ecf1', family: 'Arial, sans-serif' },

        margin: { l: 80, r: 40, t: 40, b: 80 }, // márgenes corregidos

        xaxis: {
            title: 'Tiempo (s)',
            color: '#d1ecf1',
            gridcolor: '#444',
            zeroline: true,
            zerolinecolor: '#d1ecf1',
            zerolinewidth: 1,
            tickformat: '.1f',
            automargin: true
        },
        yaxis: {
            title: 'Corriente (A)',
            color: '#d1ecf1',
            gridcolor: '#444',
            zeroline: true,
            zerolinecolor: '#d1ecf1',
            zerolinewidth: 1,
            automargin: true
        }
    };

    // Configuración de Plotly
    const config = {
        responsive: true,
        displaylogo: false,
        modeBarButtonsToRemove: ['lasso2d', 'select2d'],
        toImageButtonOptions: {  // ¡Nueva sección para mejorar la descarga!
            format: 'png',  // O 'svg' para vectorial (mejor calidad escalable)
            filename: 'grafico_corriente',  // Nombre del archivo descargado
            height: 800,  // Altura en píxeles (ajusta a tu preferencia)
            width: 1200,  // Ancho en píxeles
            scale: 3  // Multiplicador de resolución (3x = alta calidad, prueba 2-4)
        }
    };

    // Dibujar gráfico
    Plotly.newPlot(graphDiv, [trace], layout, config);

    // Mantener responsive al redimensionar
    try {
        if (graphDiv._plotResizeObserver) {
            graphDiv._plotResizeObserver.disconnect();
        }
        const ro = new ResizeObserver(() => {
            Plotly.Plots.resize(graphDiv);
        });
        ro.observe(graphDiv);
        graphDiv._plotResizeObserver = ro;
    } catch (e) {
        console.warn('ResizeObserver no disponible', e);
    }
}
// Funcion graficar datos de Temperatura con Plotly
function graphRawTemp(yValues) {
    if (typeof Plotly === 'undefined') {
        console.error('Plotly no está cargado. Agrega <script src="https://cdn.plot.ly/plotly-2.24.1.min.js"></script> en tu HTML.');
        return;
    }

    // Verificar si el contenedor #graph ya existe
    const graphDiv = prepareGraphDiv();

    // Validar datos
    if (!yValues.length || !datos.rawTiempo.length) {
        console.error("Datos insuficientes para graficar");
        document.getElementById("miAplicacion").innerHTML = `<h3 class="measurement-subtitle">Error: No hay datos para graficar</h3>`;
        return;
    }

    // Preparar datos (tiempo en segundos, valor)
    const x = datos.rawTiempo.map(t => t / 1000); // convertir a segundos
    const y = yValues;

    // Definir traza de la serie (temperatura)
    const trace = {
        x: x,
        y: y,
        mode: 'lines',
        line: { color: 'red', width: 2 },
        hovertemplate: '%{y:.2f} °C<br>%{x:.2f}s<extra></extra>', // tooltip con unidad
        showlegend: false
    };

    // Layout del gráfico
    const layout = {
        autosize: true,
        width: graphDiv.offsetWidth,
        height: graphDiv.offsetHeight,
        paper_bgcolor: '#1e1e1e',
        plot_bgcolor: '#1e1e1e',
        font: { color: '#d1ecf1', family: 'Arial, sans-serif' },

        margin: { l: 80, r: 40, t: 40, b: 80 }, // márgenes corregidos

        xaxis: {
            title: 'Tiempo (s)',
            color: '#d1ecf1',
            gridcolor: '#444',
            zeroline: true,
            zerolinecolor: '#d1ecf1',
            zerolinewidth: 1,
            tickformat: '.1f',
            automargin: true
        },
        yaxis: {
            title: 'Temperatura (°C)',
            color: '#d1ecf1',
            gridcolor: '#444',
            zeroline: true,
            zerolinecolor: '#d1ecf1',
            zerolinewidth: 1,
            automargin: true
        }
    };

    // Configuración de Plotly
    const config = {
        responsive: true,
        displaylogo: false,
        modeBarButtonsToRemove: ['lasso2d', 'select2d'],
        toImageButtonOptions: {  // ¡Nueva sección para mejorar la descarga!
            format: 'png',  // O 'svg' para vectorial (mejor calidad escalable)
            filename: 'grafico_temperatura',  // Nombre del archivo descargado
            height: 800,  // Altura en píxeles (ajusta a tu preferencia)
            width: 1200,  // Ancho en píxeles
            scale: 3  // Multiplicador de resolución (3x = alta calidad, prueba 2-4)
        }
    };

    // Dibujar gráfico
    Plotly.newPlot(graphDiv, [trace], layout, config);

    // Mantener responsive al redimensionar
    try {
        if (graphDiv._plotResizeObserver) {
            graphDiv._plotResizeObserver.disconnect();
        }
        const ro = new ResizeObserver(() => {
            Plotly.Plots.resize(graphDiv);
        });
        ro.observe(graphDiv);
        graphDiv._plotResizeObserver = ro;
    } catch (e) {
        console.warn('ResizeObserver no disponible', e);
    }
}
// Funcion graficar datos de Posición con Plotly
function graphRawPos(yValues) {
    if (typeof Plotly === 'undefined') {
        console.error('Plotly no está cargado. Agrega <script src="https://cdn.plot.ly/plotly-2.24.1.min.js"></script> en tu HTML.');
        return;
    }

    // Verificar si el contenedor #graph ya existe
    const graphDiv = prepareGraphDiv();

    // Validar datos
    if (!yValues.length || !datos.rawTiempo.length) {
        console.error("Datos insuficientes para graficar");
        document.getElementById("miAplicacion").innerHTML = `<h3 class="measurement-subtitle">Error: No hay datos para graficar</h3>`;
        return;
    }

    // Preparar datos (tiempo en segundos, valor escalado *100)
    const x = datos.rawTiempo.map(t => t / 1000);
    const y = yValues.map(v => v * 100);

    // Definir traza de la serie (posición)
    const trace = {
        x: x,
        y: y,
        mode: 'lines',
        line: { color: 'white', width: 2 },
        hovertemplate: '%{y:.2f}<br>%{x:.2f}s<extra></extra>', // tooltip sin unidad, solo valor
        showlegend: false
    };

    // Layout del gráfico
    const layout = {
        autosize: true,
        width: graphDiv.offsetWidth,
        height: graphDiv.offsetHeight,
        paper_bgcolor: '#1e1e1e',
        plot_bgcolor: '#1e1e1e',
        font: { color: '#d1ecf1', family: 'Arial, sans-serif' },

        margin: { l: 80, r: 40, t: 40, b: 80 },

        xaxis: {
            title: 'Tiempo (s)',
            color: '#d1ecf1',
            gridcolor: '#444',
            zeroline: false,
            tickformat: '.1f',
            automargin: true
        },
        yaxis: {
            title: 'Posición (%)',
            color: '#d1ecf1',
            gridcolor: '#444',
            zeroline: false,
            automargin: true
        }
    };

    // Configuración de Plotly
    const config = {
        responsive: true,
        displaylogo: false,
        modeBarButtonsToRemove: ['lasso2d', 'select2d'],
        toImageButtonOptions: {  // ¡Nueva sección para mejorar la descarga!
            format: 'png',  // O 'svg' para vectorial (mejor calidad escalable)
            filename: 'grafico_posicion',  // Nombre del archivo descargado
            height: 800,  // Altura en píxeles (ajusta a tu preferencia)
            width: 1200,  // Ancho en píxeles
            scale: 3  // Multiplicador de resolución (3x = alta calidad, prueba 2-4)
        }
    };

    // Dibujar gráfico
    Plotly.newPlot(graphDiv, [trace], layout, config);

    // Mantener responsive al redimensionar
    try {
        if (graphDiv._plotResizeObserver) {
            graphDiv._plotResizeObserver.disconnect();
        }
        const ro = new ResizeObserver(() => {
            Plotly.Plots.resize(graphDiv);
        });
        ro.observe(graphDiv);
        graphDiv._plotResizeObserver = ro;
    } catch (e) {
        console.warn('ResizeObserver no disponible', e);
    }
}

// Función graficar todas las variables con Plotly
function graphRawAll(variables) {
    if (typeof Plotly === 'undefined') {
        console.error('Plotly no está cargado. Agrega <script src="https://cdn.plot.ly/plotly-2.24.1.min.js"></script> en tu HTML.');
        return;
    }

    // Verificar si el contenedor #graph ya existe
    const graphDiv = prepareGraphDiv();

    // Validar que haya datos
    if (!datos.rawTiempo?.length || !variables.some(v => v.values?.length)) {
        console.error("Datos insuficientes para graficar");
        document.getElementById("miAplicacion").innerHTML =
            `<h3 class="measurement-subtitle">Error: No hay datos para graficar</h3>`;
        return;
    }

    const x = datos.rawTiempo.map(t => t / 1000); // tiempo en segundos

    // Colores y unidades
    const colors = {
        'Tensión': 'blue',
        'Corriente': 'green',
        'Temperatura': 'red',
        'Posición': 'white',
    };

    const unidades = {
        'Tensión': 'V',
        'Corriente': 'A',
        'Temperatura': '°C',
        'Posición': '%',
    };

    // Crear trazas para cada variable
    const traces = variables.map(variable => {
        const { name, values } = variable;
        if (!values?.length) return null;

        const y = name === 'Posición'
            ? values.map(v => v * 100)
            : values;

        return {
            x: x,
            y: y,
            mode: 'lines',
            line: { color: colors[name] || 'gray', width: 2 },
            name: name,
            hovertemplate: `%{y:.2f} ${unidades[name] || ''}<br>%{x:.2f}s<extra>${name}</extra>`
        };
    }).filter(Boolean);

    // Layout
    const layout = {
        autosize: true,
        width: graphDiv.offsetWidth,
        height: graphDiv.offsetHeight,
        paper_bgcolor: '#1e1e1e',
        plot_bgcolor: '#1e1e1e',
        font: { color: '#d1ecf1', family: 'Arial, sans-serif' },

        margin: { l: 80, r: 40, t: 40, b: 80 },

        xaxis: {
            title: 'Tiempo (s)',
            color: '#d1ecf1',
            gridcolor: '#444',
            zeroline: true,
            zerolinecolor: '#d1ecf1',
            zerolinewidth: 1,
            tickformat: '.1f',
            automargin: true
        },
        yaxis: {
            title: 'Valores',
            color: '#d1ecf1',
            gridcolor: '#444',
            zeroline: true,
            zerolinecolor: '#d1ecf1',
            zerolinewidth: 1,
            automargin: true
        }
    };

    // Configuración
    const config = {
        responsive: true,
        displaylogo: false,
        modeBarButtonsToRemove: ['lasso2d', 'select2d'],
        toImageButtonOptions: {  // ¡Nueva sección para mejorar la descarga!
            format: 'png',  // O 'svg' para vectorial (mejor calidad escalable)
            filename: 'grafico_todas_variables',  // Nombre del archivo descargado
            height: 800,  // Altura en píxeles (ajusta a tu preferencia)
            width: 1200,  // Ancho en píxeles
            scale: 3  // Multiplicador de resolución (3x = alta calidad, prueba 2-4)
        }
    };

    // Dibujar
    Plotly.newPlot(graphDiv, traces, layout, config);

    // Mantener responsive al redimensionar
    try {
        if (graphDiv._plotResizeObserver) {
            graphDiv._plotResizeObserver.disconnect();
        }
        const ro = new ResizeObserver(() => {
            Plotly.Plots.resize(graphDiv);
        });
        ro.observe(graphDiv);
        graphDiv._plotResizeObserver = ro;
    } catch (e) {
        console.warn('ResizeObserver no disponible', e);
    }
}