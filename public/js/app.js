// API Base URL
const API_URL = window.location.origin + '/api';

// Estado global
let currentRegistroId = null;
let registrosData = [];

// ============ INICIALIZACIÓN ============
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Aplicación iniciada');
    console.log('📍 API URL:', API_URL);
    cargarRegistros();
    cargarEstadisticas();
    configurarEventListeners();
});

// ============ CONFIGURAR EVENT LISTENERS ============
function configurarEventListeners() {
    // Búsqueda
    document.getElementById('searchInput')?.addEventListener('input', filtrarRegistros);
    
    // Filtros
    document.getElementById('yearFilter')?.addEventListener('change', filtrarRegistros);
    document.getElementById('statusFilter')?.addEventListener('change', filtrarRegistros);
    document.getElementById('lawyerFilter')?.addEventListener('change', filtrarRegistros);
    
    // Limpiar filtros
    document.querySelector('.btn-limpiar')?.addEventListener('click', limpiarFiltros);
    
    // Nuevo registro
    document.querySelector('.btn-nuevo')?.addEventListener('click', () => {
        console.log('➕ Abriendo formulario de nuevo registro');
        currentRegistroId = null;
        limpiarFormulario();
        showDetail('nuevo');
    });
}

// ============ CARGAR REGISTROS ============
async function cargarRegistros() {
    try {
        console.log('📥 Cargando registros...');
        const response = await fetch(`${API_URL}/registros`);
        if (!response.ok) throw new Error('Error al cargar registros');
        
        registrosData = await response.json();
        console.log('✅ Registros cargados:', registrosData.length);
        renderizarTabla(registrosData);
    } catch (error) {
        console.error('❌ Error:', error);
        mostrarError('Error al cargar los registros');
    }
}

// ============ RENDERIZAR TABLA ============
function renderizarTabla(datos) {
    const tbody = document.querySelector('#registrosTable tbody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    if (datos.length === 0) {
        tbody.innerHTML = '<tr><td colspan="12" style="text-align: center; padding: 40px;">No hay registros para mostrar</td></tr>';
        return;
    }
    
    datos.forEach((registro, index) => {
        const tr = document.createElement('tr');
        tr.onclick = () => showDetail(registro.id);
        
        tr.innerHTML = `
            <td>${index + 1}</td>
            <td>${formatearFecha(registro.fecha_presentacion)}</td>
            <td>${formatearFecha(registro.fecha_reingreso) || '-'}</td>
            <td>${registro.abogado || '-'}</td>
            <td>${registro.kardex || '-'}</td>
            <td>${registro.solicitud || '-'}</td>
            <td>${registro.titulo || '-'}</td>
            <td>${registro.oficina_registral || '-'}</td>
            <td>${registro.tipo_registro || '-'}</td>
            <td>${registro.cliente || '-'}</td>
            <td>${formatearFecha(registro.fecha_estado)}</td>
            <td>${renderizarEstado(registro.estado)}</td>
        `;
        
        tbody.appendChild(tr);
    });
}

// ============ CARGAR ESTADÍSTICAS ============
async function cargarEstadisticas() {
    try {
        console.log('📊 Cargando estadísticas...');
        const response = await fetch(`${API_URL}/registros/stats/all`);
        if (!response.ok) throw new Error('Error al cargar estadísticas');
        
        const stats = await response.json();
        console.log('✅ Estadísticas cargadas:', stats);
        
        // Actualizar header con estadísticas
        document.querySelector('.stats').innerHTML = `
            <div class="stat-item">📊 Total: <strong>${stats.total}</strong></div>
            <div class="stat-item">📋 En Calificación: <strong>${stats.en_calificacion}</strong></div>
            <div class="stat-item">✅ Inscritos: <strong>${stats.inscritos}</strong></div>
            <div class="stat-item">👁️ Observados: <strong>${stats.observados}</strong></div>
            <div class="stat-item">💰 Liquidados: <strong>${stats.liquidados}</strong></div>
            <div class="stat-item">❌ Tachados: <strong>${stats.tachados}</strong></div>
        `;
    } catch (error) {
        console.error('❌ Error:', error);
    }
}

// ============ MOSTRAR DETALLE ============
async function showDetail(id) {
    currentRegistroId = id;
    
    // Ocultar lista, mostrar detalle
    document.querySelector('.list-view').classList.add('hidden');
    document.getElementById('detailView').classList.add('active');
    
    if (id === 'nuevo') {
        limpiarFormulario();
        document.querySelector('.detail-title').textContent = '➕ Nuevo Registro';
    } else {
        document.querySelector('.detail-title').textContent = '📋 Detalle del Registro';
        await cargarDatosRegistro(id);
        await cargarActividades(id);
    }
    
    window.scrollTo(0, 0);
}

// ============ CARGAR DATOS DEL REGISTRO ============
async function cargarDatosRegistro(id) {
    try {
        console.log('📥 Cargando registro ID:', id);
        const response = await fetch(`${API_URL}/registros/${id}`);
        if (!response.ok) throw new Error('Error al cargar registro');
        
        const registro = await response.json();
        console.log('✅ Registro cargado:', registro);
        
        // Llenar formulario
        document.getElementById('kardex').value = registro.kardex || '';
        document.getElementById('solicitud').value = registro.solicitud || '';
        document.getElementById('titulo').value = registro.titulo || '';
        document.getElementById('estado').value = registro.estado || 'EN CALIFICACION';
        document.getElementById('fechaPresentacion').value = registro.fecha_presentacion || '';
        document.getElementById('fechaReingreso').value = registro.fecha_reingreso || '';
        document.getElementById('fechaEstado').value = registro.fecha_estado || '';
        document.getElementById('fechaOfrecida').value = registro.fecha_ofrecida || '';
        document.getElementById('abogado').value = registro.abogado || '';
        document.getElementById('cliente').value = registro.cliente || '';
        document.getElementById('oficinaRegistral').value = registro.oficina_registral || '';
        document.getElementById('tipoRegistro').value = registro.tipo_registro || '';
        document.getElementById('telefono').value = registro.telefono || '';
        document.getElementById('correo').value = registro.correo || '';
        document.getElementById('hora').value = registro.hora || '';
        document.getElementById('observaciones').value = registro.observaciones || '';
        
    } catch (error) {
        console.error('❌ Error:', error);
        mostrarError('Error al cargar los datos del registro');
    }
}

// ============ CARGAR ACTIVIDADES ============
async function cargarActividades(registroId) {
    try {
        console.log('📥 Cargando actividades para registro:', registroId);
        const response = await fetch(`${API_URL}/actividades/registro/${registroId}`);
        
        if (!response.ok) {
            // Si no hay ruta de actividades, mostrar mensaje
            renderizarActividades([]);
            return;
        }
        
        const actividades = await response.json();
        renderizarActividades(actividades);
    } catch (error) {
        console.log('ℹ️ No hay endpoint de actividades configurado');
        renderizarActividades([]);
    }
}

// ============ RENDERIZAR ACTIVIDADES ============
function renderizarActividades(actividades) {
    const container = document.querySelector('.activity-log');
    if (!container) return;
    
    let html = '<div class="log-header">Registro de Actividades del Kardex</div>';
    
    if (actividades.length === 0) {
        html += '<div class="log-item"><div class="log-content">No hay actividades registradas</div></div>';
    } else {
        actividades.forEach(act => {
            const fecha = new Date(act.fecha_hora);
            html += `
                <div class="log-item">
                    <div class="log-date">
                        ${formatearFechaHora(fecha)}
                    </div>
                    <div class="log-content">
                        <div class="log-action">${act.detalle}</div>
                        <div class="log-details">Usuario: ${act.usuario || 'Sistema'}</div>
                    </div>
                </div>
            `;
        });
    }
    
    container.innerHTML = html;
}

// ============ GUARDAR CAMBIOS ============
async function saveChanges() {
    try {
        console.log('💾 Guardando cambios...');
        console.log('📝 Modo:', currentRegistroId === 'nuevo' ? 'CREAR' : 'ACTUALIZAR');
        
        const datos = {
            kardex: document.getElementById('kardex').value,
            solicitud: document.getElementById('solicitud').value,
            titulo: document.getElementById('titulo').value,
            estado: document.getElementById('estado').value,
            fecha_presentacion: document.getElementById('fechaPresentacion').value,
            fecha_reingreso: document.getElementById('fechaReingreso').value || null,
            fecha_estado: document.getElementById('fechaEstado').value,
            fecha_ofrecida: document.getElementById('fechaOfrecida').value || null,
            abogado: document.getElementById('abogado').value,
            cliente: document.getElementById('cliente').value,
            oficina_registral: document.getElementById('oficinaRegistral').value,
            tipo_registro: document.getElementById('tipoRegistro').value,
            telefono: document.getElementById('telefono').value || null,
            correo: document.getElementById('correo').value || null,
            hora: document.getElementById('hora').value || null,
            observaciones: document.getElementById('observaciones').value || null
        };
        
        console.log('📦 Datos a enviar:', datos);
        
        // Validación básica
        if (!datos.kardex || !datos.solicitud || !datos.fecha_presentacion || !datos.cliente) {
            mostrarError('Por favor complete los campos obligatorios: Kardex, Solicitud, Fecha de Presentación y Cliente');
            return;
        }
        
        let response;
        let url;
        
        if (currentRegistroId === 'nuevo') {
            // Crear nuevo registro
            url = `${API_URL}/registros`;
            console.log('🆕 POST a:', url);
            response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(datos)
            });
        } else {
            // Actualizar registro existente
            url = `${API_URL}/registros/${currentRegistroId}`;
            console.log('🔄 PUT a:', url);
            response = await fetch(url, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(datos)
            });
        }
        
        console.log('📡 Respuesta status:', response.status);
        
        if (!response.ok) {
            const errorData = await response.json();
            console.error('❌ Error del servidor:', errorData);
            throw new Error(errorData.error || 'Error al guardar');
        }
        
        const result = await response.json();
        console.log('✅ Resultado:', result);
        
        mostrarExito(result.message || '✅ Cambios guardados exitosamente');
        
        // Recargar datos
        await cargarRegistros();
        await cargarEstadisticas();
        
        // Si era nuevo, volver a la lista
        if (currentRegistroId === 'nuevo') {
            setTimeout(() => {
                hideDetail();
            }, 1000);
        }
        
    } catch (error) {
        console.error('❌ Error completo:', error);
        mostrarError('Error al guardar los cambios: ' + error.message);
    }
}

// ============ OCULTAR DETALLE ============
function hideDetail() {
    document.getElementById('detailView').classList.remove('active');
    document.querySelector('.list-view').classList.remove('hidden');
    window.scrollTo(0, 0);
}

// ============ CAMBIAR TAB ============
function switchTab(tabName) {
    // Remover clase active de todos los tabs
    document.querySelectorAll('.tab').forEach(tab => {
        tab.classList.remove('active');
    });
    
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    
    // Activar tab seleccionado
    event.target.classList.add('active');
    document.getElementById('tab-' + tabName).classList.add('active');
}

// ============ FILTRAR REGISTROS ============
function filtrarRegistros() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const yearFilter = document.getElementById('yearFilter').value;
    const statusFilter = document.getElementById('statusFilter').value;
    const lawyerFilter = document.getElementById('lawyerFilter').value;
    
    const filtrados = registrosData.filter(registro => {
        // Filtro de búsqueda
        const matchSearch = !searchTerm || 
            Object.values(registro).some(val => 
                val && val.toString().toLowerCase().includes(searchTerm)
            );
        
        // Filtro de año
        const matchYear = yearFilter === 'Todos' || 
            (registro.fecha_presentacion && 
             registro.fecha_presentacion.startsWith(yearFilter));
        
        // Filtro de estado
        const matchStatus = statusFilter === 'Todos' || 
            registro.estado === statusFilter;
        
        // Filtro de abogado
        const matchLawyer = lawyerFilter === 'Todas' || 
            registro.abogado === lawyerFilter;
        
        return matchSearch && matchYear && matchStatus && matchLawyer;
    });
    
    renderizarTabla(filtrados);
}

// ============ LIMPIAR FILTROS ============
function limpiarFiltros() {
    document.getElementById('searchInput').value = '';
    document.getElementById('yearFilter').selectedIndex = 0;
    document.getElementById('statusFilter').selectedIndex = 0;
    document.getElementById('lawyerFilter').selectedIndex = 0;
    renderizarTabla(registrosData);
}

// ============ LIMPIAR FORMULARIO ============
function limpiarFormulario() {
    document.getElementById('kardex').value = '';
    document.getElementById('solicitud').value = '';
    document.getElementById('titulo').value = '';
    document.getElementById('estado').value = 'EN CALIFICACION';
    document.getElementById('fechaPresentacion').value = '';
    document.getElementById('fechaReingreso').value = '';
    document.getElementById('fechaEstado').value = '';
    document.getElementById('fechaOfrecida').value = '';
    document.getElementById('abogado').value = '';
    document.getElementById('cliente').value = '';
    document.getElementById('oficinaRegistral').value = '';
    document.getElementById('tipoRegistro').value = '';
    document.getElementById('telefono').value = '';
    document.getElementById('correo').value = '';
    document.getElementById('hora').value = '';
    document.getElementById('observaciones').value = '';
}

// ============ UTILIDADES ============
function formatearFecha(fecha) {
    if (!fecha) return '-';
    try {
        const d = new Date(fecha);
        const day = String(d.getDate()).padStart(2, '0');
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const year = d.getFullYear();
        return `${day}/${month}/${year}`;
    } catch (e) {
        return '-';
    }
}

function formatearFechaHora(fecha) {
    try {
        const day = String(fecha.getDate()).padStart(2, '0');
        const month = String(fecha.getMonth() + 1).padStart(2, '0');
        const year = fecha.getFullYear();
        const hours = String(fecha.getHours()).padStart(2, '0');
        const minutes = String(fecha.getMinutes()).padStart(2, '0');
        return `${day}/${month}/${year}<br>${hours}:${minutes}`;
    } catch (e) {
        return '-';
    }
}

function renderizarEstado(estado) {
    const clases = {
        'EN CALIFICACION': 'status-en-calificacion',
        'INSCRITO': 'status-inscrito',
        'OBSERVADO': 'status-observado',
        'LIQUIDADO': 'status-liquidado',
        'TACHADO': 'status-tachado'
    };
    
    const clase = clases[estado] || 'status-en-calificacion';
    return `<span class="status-badge ${clase}">${estado}</span>`;
}

function mostrarExito(mensaje) {
    alert(mensaje);
}

function mostrarError(mensaje) {
    alert('❌ ' + mensaje);
}