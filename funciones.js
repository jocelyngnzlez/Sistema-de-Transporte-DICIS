let pasajeros = [];
let registrosConductor = [];
let viajesRealizados = 0;

let buses = {
    'Bus 1': { estado: 'Disponible', conductor: null },
    'Bus 2': { estado: 'Disponible', conductor: null },
    'Bus 3': { estado: 'Disponible', conductor: null },
    'Bus 4': { estado: 'Disponible', conductor: null },
    'Bus 5': { estado: 'Disponible', conductor: null },
    'Bus 6': { estado: 'Disponible', conductor: null },
    'Bus 7': { estado: 'Disponible', conductor: null },
    'Bus 8': { estado: 'Disponible', conductor: null }
};

function showScreen(role, btn) {
    document.querySelectorAll('.role-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    document.querySelectorAll('.screen').forEach(screen => screen.classList.remove('active'));
    document.getElementById(role).classList.add('active');

    if (role === 'administrador') actualizarPanelAdmin();
}

function registrarPasajero() {
    const nombre = document.getElementById('nombrePasajero').value;
    const parada = document.getElementById('paradaPasajero').value;

    if (!nombre || !parada) {
        mostrarAlerta('confirmacionPasajero', 'Por favor completa todos los campos', 'danger');
        return;
    }

    const pasajero = {
        id: Date.now(),
        nombre,
        parada,
        hora: new Date().toLocaleTimeString(),
        estado: 'Esperando'
    };

    pasajeros.push(pasajero);
    mostrarAlerta('confirmacionPasajero', `✅ ¡Registro exitoso! Estás en la parada: ${parada}`, 'success');
    actualizarInfoPasajero();

    document.getElementById('nombrePasajero').value = '';
    document.getElementById('paradaPasajero').value = '';
}

function actualizarInfoPasajero() {
    const total = pasajeros.filter(p => p.estado === 'Esperando').length;
    document.getElementById('totalEsperando').textContent = total;
    document.getElementById('posicionFila').textContent = total || '-';

    let tiempo = total >= 50 ? '5-10 minutos' : total >= 30 ? '10-15 minutos' : '15-20 minutos';
    document.getElementById('tiempoEstimado').textContent = tiempo;
}

function registrarLlegada() {
    const conductor = document.getElementById('nombreConductor').value;
    const bus = document.getElementById('numeroBus').value;
    if (!conductor) return alert('Por favor ingresa tu nombre');

    const registro = { tipo: 'Llegada', conductor, bus, hora: new Date().toLocaleTimeString() };
    registrosConductor.push(registro);
    buses[bus].estado = 'En Parada';
    buses[bus].conductor = conductor;

    mostrarHistorialConductor();
    document.getElementById('paradaActual').textContent = `${bus} - En Parada (Esperando pasajeros)`;
    mostrarAlerta('historialConductor', `✅ Llegada registrada: ${bus}`, 'success', true);
}

function registrarSalida() {
    const conductor = document.getElementById('nombreConductor').value;
    const bus = document.getElementById('numeroBus').value;
    if (!conductor) return alert('Por favor ingresa tu nombre');

    const registro = { tipo: 'Salida', conductor, bus, hora: new Date().toLocaleTimeString() };
    registrosConductor.push(registro);
    buses[bus].estado = 'En Ruta';
    viajesRealizados++;

    const pasajerosAbordados = pasajeros.filter(p => p.estado === 'Esperando').length;
    pasajeros = pasajeros.map(p => p.estado === 'Esperando' ? { ...p, estado: 'Abordado' } : p);

    mostrarHistorialConductor();
    document.getElementById('paradaActual').textContent = `${bus} - En Ruta`;
    mostrarAlerta('historialConductor', `🚀 Salida registrada: ${bus} - ${pasajerosAbordados} pasajeros`, 'success', true);
    actualizarInfoPasajero();
}

function mostrarHistorialConductor() {
    const historial = document.getElementById('historialConductor');
    const ultimos = registrosConductor.slice(-5).reverse();
    let html = '<div class="info-card"><h3>📋 Últimos Registros</h3>';
    ultimos.forEach(r => html += `<p>⏰ ${r.hora} - ${r.tipo} de ${r.bus}</p>`);
    historial.innerHTML = html + '</div>';
}

function actualizarPanelAdmin() {
    const esperando = pasajeros.filter(p => p.estado === 'Esperando').length;
    document.getElementById('totalPasajerosAdmin').textContent = esperando;
    document.getElementById('busesActivos').textContent = Object.values(buses).filter(b => b.estado === 'En Ruta').length;
    document.getElementById('viajesHoy').textContent = viajesRealizados;

    let alertas = '';
    if (esperando >= 80)
        alertas = `<div class="alert alert-danger">⚠️ ${esperando} pasajeros esperando. Enviar 2 autobuses.</div>`;
    else if (esperando >= 50)
        alertas = `<div class="alert alert-warning">⚠️ ${esperando} pasajeros esperando. Enviar 1 autobús.</div>`;
    else
        alertas = `<div class="alert alert-success">✅ Servicio normal. ${esperando} pasajeros esperando.</div>`;
    document.getElementById('alertasAdmin').innerHTML = alertas;

    const paradas = {};
    pasajeros.filter(p => p.estado === 'Esperando').forEach(p => {
        paradas[p.parada] = (paradas[p.parada] || 0) + 1;
    });

    let lista = '';
    for (const [parada, count] of Object.entries(paradas)) {
        lista += `<div class="parada-item"><strong>${parada}</strong>
                  <span style="background:#667eea;color:white;padding:5px 15px;border-radius:20px;">
                  ${count} pasajero${count>1?'s':''}</span></div>`;
    }
    document.getElementById('listaParadas').innerHTML = lista || '<p style="text-align:center;color:#999;">No hay pasajeros</p>';
}

function enviarBus(cantidad) {
    const esperando = pasajeros.filter(p => p.estado === 'Esperando').length;
    if (esperando < 30) return alert('⚠️ No hay suficientes pasajeros para enviar un autobús (mínimo 30)');

    viajesRealizados += cantidad;
    pasajeros = pasajeros.map(p => p.estado === 'Esperando' ? { ...p, estado: 'Asignado' } : p);
    mostrarAlerta('alertasAdmin', `✅ ${cantidad} autobús(es) enviado(s)`, 'success');

    setTimeout(() => {
        actualizarPanelAdmin();
        actualizarInfoPasajero();
    }, 500);
}

function mostrarAlerta(elementId, mensaje, tipo, append = false) {
    const elemento = document.getElementById(elementId);
    const alerta = `<div class="alert
