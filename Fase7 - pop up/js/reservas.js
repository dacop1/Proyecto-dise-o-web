/* ==========================================================
   reservas.js - Ventana emergente de reserva de mesa

   Qué hace:
   - Al pulsar cualquier botón con data-accion="reservar" abre un
     <dialog> modal (se construye una sola vez, la primera vez).
   - El cliente elige una o varias de las 10 mesas (verde = libre,
     amarillo = elegida), el nombre, el día y la hora.
   - Valida los datos y muestra un resumen de la reserva.

   Notas:
   - Textos en español e inglés según <html lang>.
   - El restaurante abre de lunes a sábado de 13:00 a 00:00
     (como la tabla de horario), por eso no se puede reservar en
     domingo y las horas van de 13:00 a 23:30.
   - Es solo front-end: la reserva no se envía a ningún servidor.
   ========================================================== */
(function () {
    'use strict';

    var NUM_MESAS = 10;
    var PRIMERA_HORA = 13 * 60;       // minutos desde las 00:00
    var ULTIMA_HORA = 23 * 60 + 30;
    var PASO = 30;

    var TEXTOS = {
        es: {
            titulo: 'Reserva tu mesa',
            cerrar: 'Cerrar',
            intro: 'Elige tu mesa, el día, la hora y tu nombre.',
            mesas: 'Elige tu mesa',
            mesa: 'Mesa ',
            ayuda: 'Pulsa una mesa para elegirla (verde = libre, amarillo = elegida). Puedes elegir varias.',
            nombre: 'Nombre',
            fecha: 'Día',
            hora: 'Hora',
            elegirHora: 'Elige una hora',
            cancelar: 'Cancelar',
            confirmar: 'Confirmar reserva',
            errMesa: 'Elige al menos una mesa.',
            errNombre: 'Escribe tu nombre.',
            errFecha: 'Elige el día de la reserva.',
            errPasado: 'Ese día ya ha pasado. Elige otro.',
            errDomingo: 'Cerramos los domingos. Elige otro día.',
            errHora: 'Elige la hora de la reserva.',
            errHoraPasada: 'Esa hora ya ha pasado. Elige otra.',
            okTitulo: '¡Reserva confirmada!',
            okNombre: 'A nombre de',
            okFecha: 'Día',
            okHora: 'Hora',
            okMesas: 'Mesas',
            cerrarBoton: 'Cerrar',
            locale: 'es-ES'
        },
        en: {
            titulo: 'Book your table',
            cerrar: 'Close',
            intro: 'Choose your table, the day, the time and your name.',
            mesas: 'Choose your table',
            mesa: 'Table ',
            ayuda: 'Tap a table to choose it (green = free, yellow = chosen). You can choose several.',
            nombre: 'Name',
            fecha: 'Date',
            hora: 'Time',
            elegirHora: 'Choose a time',
            cancelar: 'Cancel',
            confirmar: 'Confirm booking',
            errMesa: 'Choose at least one table.',
            errNombre: 'Please enter your name.',
            errFecha: 'Choose the date of your booking.',
            errPasado: 'That day has already passed. Please choose another.',
            errDomingo: 'We are closed on Sundays. Please choose another day.',
            errHora: 'Choose the time of your booking.',
            errHoraPasada: 'That time has already passed. Please choose another.',
            okTitulo: 'Booking confirmed!',
            okNombre: 'Booked under',
            okFecha: 'Date',
            okHora: 'Time',
            okMesas: 'Tables',
            cerrarBoton: 'Close',
            locale: 'en-GB'
        }
    };

    var idioma = (document.documentElement.lang || 'es').slice(0, 2);
    var T = TEXTOS[idioma] || TEXTOS.es;

    var dialogo = null;
    var formulario, confirmacion, campoNombre, campoFecha, campoHora, zonaError;
    var botonesMesa = [];
    var mesasElegidas = [];

    /* ---------- Utilidades de fecha y hora ---------- */
    function dosDigitos(n) {
        return (n < 10 ? '0' : '') + n;
    }

    function hoyISO() {
        var d = new Date();
        return d.getFullYear() + '-' + dosDigitos(d.getMonth() + 1) + '-' + dosDigitos(d.getDate());
    }

    function horaActual() {
        var d = new Date();
        return dosDigitos(d.getHours()) + ':' + dosDigitos(d.getMinutes());
    }

    function aFecha(iso) {
        var p = iso.split('-');
        return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    }

    function opcionesDeHora() {
        var html = '<option value="">' + T.elegirHora + '</option>';
        for (var m = PRIMERA_HORA; m <= ULTIMA_HORA; m += PASO) {
            var hora = dosDigitos(Math.floor(m / 60)) + ':' + dosDigitos(m % 60);
            html += '<option value="' + hora + '">' + hora + '</option>';
        }
        return html;
    }

    /* ---------- Construcción del <dialog> ---------- */
    function crearDialogo() {
        var mesasHTML = '';
        for (var i = 1; i <= NUM_MESAS; i++) {
            mesasHTML += '<button type="button" class="mesa" aria-pressed="false" ' +
                'data-mesa="' + i + '" aria-label="' + T.mesa + i + '">' + i + '</button>';
        }

        dialogo = document.createElement('dialog');
        dialogo.className = 'reserva';
        dialogo.setAttribute('aria-labelledby', 'reserva-titulo');
        dialogo.innerHTML =
            '<div class="reserva__contenido">' +
                '<div class="reserva__cabecera">' +
                    '<h2 class="reserva__titulo" id="reserva-titulo">' + T.titulo + '</h2>' +
                    '<button type="button" class="reserva__cerrar" aria-label="' + T.cerrar + '">&times;</button>' +
                '</div>' +
                '<form class="reserva__formulario" novalidate>' +
                    '<p class="reserva__intro">' + T.intro + '</p>' +
                    '<fieldset class="reserva__mesas">' +
                        '<legend class="reserva__leyenda">' + T.mesas + '</legend>' +
                        '<div class="reserva__plano">' + mesasHTML + '</div>' +
                        '<p class="reserva__ayuda">' + T.ayuda + '</p>' +
                    '</fieldset>' +
                    '<div class="campo">' +
                        '<label class="campo__etiqueta" for="reserva-nombre">' + T.nombre + '</label>' +
                        '<input class="campo__control" id="reserva-nombre" type="text" maxlength="60" autocomplete="name">' +
                    '</div>' +
                    '<div class="reserva__fila">' +
                        '<div class="campo">' +
                            '<label class="campo__etiqueta" for="reserva-fecha">' + T.fecha + '</label>' +
                            '<input class="campo__control" id="reserva-fecha" type="date">' +
                        '</div>' +
                        '<div class="campo">' +
                            '<label class="campo__etiqueta" for="reserva-hora">' + T.hora + '</label>' +
                            '<select class="campo__control" id="reserva-hora">' + opcionesDeHora() + '</select>' +
                        '</div>' +
                    '</div>' +
                    '<p class="reserva__error" role="alert"></p>' +
                    '<div class="reserva__acciones">' +
                        '<button type="button" class="boton boton--secundario" data-cerrar>' + T.cancelar + '</button>' +
                        '<button type="submit" class="boton">' + T.confirmar + '</button>' +
                    '</div>' +
                '</form>' +
                '<div class="reserva__confirmacion" hidden>' +
                    '<h2 class="reserva__titulo">' + T.okTitulo + '</h2>' +
                    '<dl class="reserva__datos">' +
                        '<dt class="reserva__termino">' + T.okNombre + '</dt><dd class="reserva__valor" data-dato="nombre"></dd>' +
                        '<dt class="reserva__termino">' + T.okFecha + '</dt><dd class="reserva__valor" data-dato="fecha"></dd>' +
                        '<dt class="reserva__termino">' + T.okHora + '</dt><dd class="reserva__valor" data-dato="hora"></dd>' +
                        '<dt class="reserva__termino">' + T.okMesas + '</dt><dd class="reserva__valor" data-dato="mesas"></dd>' +
                    '</dl>' +
                    '<div class="reserva__acciones">' +
                        '<button type="button" class="boton" data-cerrar>' + T.cerrarBoton + '</button>' +
                    '</div>' +
                '</div>' +
            '</div>';
        document.body.appendChild(dialogo);

        formulario = dialogo.querySelector('.reserva__formulario');
        confirmacion = dialogo.querySelector('.reserva__confirmacion');
        campoNombre = dialogo.querySelector('#reserva-nombre');
        campoFecha = dialogo.querySelector('#reserva-fecha');
        campoHora = dialogo.querySelector('#reserva-hora');
        zonaError = dialogo.querySelector('.reserva__error');
        botonesMesa = Array.prototype.slice.call(dialogo.querySelectorAll('.mesa'));

        // Elegir / quitar mesas
        botonesMesa.forEach(function (boton) {
            boton.addEventListener('click', function () {
                alternarMesa(boton);
            });
        });

        // Cerrar: botón ×, botones "Cancelar/Cerrar" y clic en el fondo oscuro
        dialogo.querySelector('.reserva__cerrar').addEventListener('click', cerrar);
        var cierres = dialogo.querySelectorAll('[data-cerrar]');
        for (var i = 0; i < cierres.length; i++) {
            cierres[i].addEventListener('click', cerrar);
        }
        dialogo.addEventListener('click', function (e) {
            if (e.target === dialogo) { cerrar(); }   // solo el fondo (::backdrop)
        });

        formulario.addEventListener('submit', enviar);
    }

    /* ---------- Mesas ---------- */
    function alternarMesa(boton) {
        var numero = Number(boton.getAttribute('data-mesa'));
        var posicion = mesasElegidas.indexOf(numero);
        var elegida = posicion === -1;

        if (elegida) {
            mesasElegidas.push(numero);
        } else {
            mesasElegidas.splice(posicion, 1);
        }
        boton.classList.toggle('mesa--elegida', elegida);
        boton.setAttribute('aria-pressed', String(elegida));
        zonaError.textContent = '';
    }

    /* ---------- Abrir, cerrar y reiniciar ---------- */
    function reiniciar() {
        formulario.reset();
        mesasElegidas = [];
        botonesMesa.forEach(function (boton) {
            boton.classList.remove('mesa--elegida');
            boton.setAttribute('aria-pressed', 'false');
        });
        zonaError.textContent = '';
        campoFecha.min = hoyISO();
        confirmacion.hidden = true;
        formulario.hidden = false;
    }

    function abrir() {
        if (!dialogo) { crearDialogo(); }
        reiniciar();
        if (typeof dialogo.showModal === 'function') {
            dialogo.showModal();
        } else {
            dialogo.setAttribute('open', '');
        }
    }

    function cerrar() {
        if (typeof dialogo.close === 'function') {
            dialogo.close();
        } else {
            dialogo.removeAttribute('open');
        }
    }

    /* ---------- Validación y confirmación ---------- */
    function validar() {
        var fecha = campoFecha.value;
        if (!mesasElegidas.length) { return { mensaje: T.errMesa, campo: botonesMesa[0] }; }
        if (!campoNombre.value.trim()) { return { mensaje: T.errNombre, campo: campoNombre }; }
        if (!fecha) { return { mensaje: T.errFecha, campo: campoFecha }; }
        if (fecha < hoyISO()) { return { mensaje: T.errPasado, campo: campoFecha }; }
        if (aFecha(fecha).getDay() === 0) { return { mensaje: T.errDomingo, campo: campoFecha }; }
        if (!campoHora.value) { return { mensaje: T.errHora, campo: campoHora }; }
        if (fecha === hoyISO() && campoHora.value <= horaActual()) { return { mensaje: T.errHoraPasada, campo: campoHora }; }
        return null;
    }

    function enviar(e) {
        e.preventDefault();
        var error = validar();
        if (error) {
            zonaError.textContent = error.mensaje;
            error.campo.focus();
            return;
        }

        var fechaLarga = aFecha(campoFecha.value).toLocaleDateString(T.locale, {
            weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
        });
        // textContent (no innerHTML): así el nombre escrito nunca se interpreta como HTML
        confirmacion.querySelector('[data-dato="nombre"]').textContent = campoNombre.value.trim();
        confirmacion.querySelector('[data-dato="fecha"]').textContent = fechaLarga;
        confirmacion.querySelector('[data-dato="hora"]').textContent = campoHora.value;
        confirmacion.querySelector('[data-dato="mesas"]').textContent =
            mesasElegidas.slice().sort(function (a, b) { return a - b; }).join(', ');

        formulario.hidden = true;
        confirmacion.hidden = false;
        confirmacion.querySelector('[data-cerrar]').focus();
    }

    /* ---------- Botones que abren la ventana ---------- */
    document.addEventListener('click', function (e) {
        if (e.target.closest && e.target.closest('[data-accion="reservar"]')) {
            abrir();
        }
    });
})();
