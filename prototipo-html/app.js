'use strict';

// ---- Datos ficticios (en la versión Angular vendrán de Firebase) ----
const tarifas = [
  { id: 't30', nombre: '30 minutos', minutos: 30, precio: 0.5 },
  { id: 't60', nombre: '1 hora', minutos: 60, precio: 1 },
  { id: 't120', nombre: '2 horas', minutos: 120, precio: 1.75 },
];
const plazas = [
  { id: 'c01', nombre: 'Plaza C-01 · Zona Centro', apertura: '08:00', cierre: '18:00' },
  { id: 'c02', nombre: 'Plaza C-02 · Zona Centro', apertura: '08:00', cierre: '18:00' },
];
const PASO = 30; // minutos entre un inicio y el siguiente
const PLACA = /^([A-Z]{3}-?\d{3,4}|[A-Z]{2}-?\d{3}[A-Z])$/i;

const $ = (id) => document.getElementById(id);
let reservas = []; // { id, plazaId, tarifa, inicio: Date, fin: Date }
let franjaElegida = null;

// ---- Utilidades de fecha ----
const aMinutos = (hora) => { const [h, m] = hora.split(':').map(Number); return h * 60 + m; };
const crearFecha = (fecha, minutos) => new Date(`${fecha}T${String(Math.floor(minutos / 60)).padStart(2, '0')}:${String(minutos % 60).padStart(2, '0')}:00`);
const hhmm = (d) => d.toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit', hour12: false });
const hoyISO = (suma = 0) => { const d = new Date(); d.setDate(d.getDate() + suma); return d.toLocaleDateString('en-CA'); };

// Regla central: hay solapamiento si nuevoInicio < finExistente && nuevoFin > inicioExistente
const haySolape = (ini, fin, o) => ini < o.fin && fin > o.inicio;

// ---- Catálogo con filtro ----
function mostrarTarifas(texto = '') {
  const lista = tarifas.filter((t) => t.nombre.toLowerCase().includes(texto.toLowerCase()));
  $('lista-tarifas').innerHTML = lista.length
    ? lista.map((t) => `<article class="tarjeta"><h3>${t.nombre}</h3><p>Duración: ${t.minutos} min</p><p class="precio">$${t.precio.toFixed(2)}</p></article>`).join('')
    : '<p>No se encontraron tarifas.</p>';
}

// ---- Disponibilidad ----
function mostrarFranjas() {
  const tarifa = tarifas.find((t) => t.id === $('tarifa').value);
  const plaza = plazas.find((p) => p.id === $('plaza').value);
  const fecha = $('fecha').value;
  franjaElegida = null;
  if (!tarifa || !plaza || !fecha) { $('franjas').innerHTML = ''; return; }

  let html = '';
  for (let m = aMinutos(plaza.apertura); m + tarifa.minutos <= aMinutos(plaza.cierre); m += PASO) {
    const inicio = crearFecha(fecha, m);
    const fin = crearFecha(fecha, m + tarifa.minutos);
    const ocupada = reservas.some((r) => r.plazaId === plaza.id && haySolape(inicio, fin, r));
    const pasada = inicio <= new Date();
    html += `<button type="button" class="franja" data-m="${m}" ${ocupada || pasada ? 'disabled' : ''}>${hhmm(inicio)} – ${hhmm(fin)}</button>`;
  }
  $('franjas').innerHTML = html || '<p>Sin horarios para esta combinación.</p>';
}

// ---- Mis reservas ----
function mostrarReservas() {
  const mias = reservas.filter((r) => !r.ajena);
  $('lista-reservas').innerHTML = mias.length
    ? mias.map((r) => `<li><span><strong>${r.tarifa}</strong> · ${r.plazaNombre}<br>${r.inicio.toLocaleDateString('es-EC')} ${hhmm(r.inicio)} – ${hhmm(r.fin)} · ${r.placa}</span><button class="btn" type="button" data-cancelar="${r.id}">Cancelar</button></li>`).join('')
    : '<li>Aún no tienes reservas.</li>';
}

function mensaje(texto, tipo) {
  $('mensaje').textContent = texto;
  $('mensaje').className = tipo;
}

// ---- Inicio ----
document.addEventListener('DOMContentLoaded', () => {
  $('tarifa').innerHTML = tarifas.map((t) => `<option value="${t.id}">${t.nombre}</option>`).join('');
  $('plaza').innerHTML = plazas.map((p) => `<option value="${p.id}">${p.nombre}</option>`).join('');
  $('fecha').min = hoyISO();
  $('fecha').value = hoyISO(1);

  // Reserva de ejemplo ya ocupada: mañana de 10:00 a 10:30 en la plaza C-01
  const f = hoyISO(1);
  reservas.push({ id: 0, plazaId: 'c01', plazaNombre: plazas[0].nombre, tarifa: '30 minutos', placa: 'XYZ-9999', inicio: crearFecha(f, 600), fin: crearFecha(f, 630), ajena: true });

  mostrarTarifas();
  mostrarFranjas();
  mostrarReservas();

  $('boton-menu').addEventListener('click', () => {
    const abierto = $('menu').classList.toggle('abierto');
    $('boton-menu').setAttribute('aria-expanded', String(abierto));
  });
  $('buscar').addEventListener('input', (e) => mostrarTarifas(e.target.value));
  ['tarifa', 'plaza', 'fecha'].forEach((id) => $(id).addEventListener('change', mostrarFranjas));

  $('franjas').addEventListener('click', (e) => {
    const boton = e.target.closest('.franja');
    if (!boton || boton.disabled) return;
    document.querySelectorAll('.franja').forEach((b) => b.classList.remove('seleccionada'));
    boton.classList.add('seleccionada');
    franjaElegida = Number(boton.dataset.m);
  });

  $('form-reserva').addEventListener('submit', (e) => {
    e.preventDefault();
    const placa = $('placa').value.trim();
    const placaValida = PLACA.test(placa);
    $('error-placa').hidden = placaValida;
    $('placa').classList.toggle('invalido', !placaValida);
    if (franjaElegida === null) return mensaje('Elige un horario disponible.', 'mal');
    if (!placaValida) return mensaje('Revisa la placa.', 'mal');

    const tarifa = tarifas.find((t) => t.id === $('tarifa').value);
    const plaza = plazas.find((p) => p.id === $('plaza').value);
    const inicio = crearFecha($('fecha').value, franjaElegida);
    const fin = crearFecha($('fecha').value, franjaElegida + tarifa.minutos);

    // Se vuelve a comprobar justo antes de guardar
    if (reservas.some((r) => r.plazaId === plaza.id && haySolape(inicio, fin, r))) {
      mostrarFranjas();
      return mensaje('Ese horario ya fue ocupado. Elige otro.', 'mal');
    }
    reservas.push({ id: Date.now(), plazaId: plaza.id, plazaNombre: plaza.nombre, tarifa: tarifa.nombre, placa: placa.toUpperCase(), inicio, fin });
    mensaje('Reserva confirmada.', 'ok');
    $('form-reserva').reset();
    $('fecha').value = hoyISO(1);
    mostrarFranjas();
    mostrarReservas();
  });

  $('lista-reservas').addEventListener('click', (e) => {
    const id = e.target.dataset.cancelar;
    if (id === undefined) return;
    reservas = reservas.filter((r) => String(r.id) !== id); // cancelar libera el horario
    mostrarReservas();
    mostrarFranjas();
  });
});