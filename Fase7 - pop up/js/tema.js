/* ==========================================================
   tema.js - Tema claro/oscuro compartido por todas las páginas

   Qué hace:
   - Activa o desactiva la hoja alternativa estilos-oscuro.css.
   - Recuerda la elección (localStorage) para que se mantenga al
     cambiar de página y al volver a visitar el sitio.
   - Pone el texto correcto (ES/EN) en cualquier botón con
     data-accion="tema".

   Cómo se usa en el HTML:
   - <script src="js/tema.js"></script> en el <head>, DESPUÉS de los
     <link> de las hojas de estilo (así el tema se aplica antes de
     pintar y no hay parpadeo).
   - <button class="boton" data-accion="tema">Modo oscuro</button>
   ========================================================== */
(function () {
    'use strict';

    var CLAVE = 'sabor-tema';
    var TEXTOS = {
        es: { aOscuro: 'Modo oscuro', aClaro: 'Modo claro' },
        en: { aOscuro: 'Dark mode', aClaro: 'Light mode' }
    };

    var idioma = (document.documentElement.lang || 'es').slice(0, 2);
    var textos = TEXTOS[idioma] || TEXTOS.es;
    var hoja = document.querySelector('link[title="Tema oscuro"]');
    var oscuro = false;

    if (!hoja) {
        return;
    }

    function leerGuardado() {
        try { return localStorage.getItem(CLAVE); } catch (e) { return null; }
    }

    function guardar(valor) {
        try { localStorage.setItem(CLAVE, valor); } catch (e) { /* sin almacenamiento: no pasa nada */ }
    }

    function actualizarBotones() {
        var botones = document.querySelectorAll('[data-accion="tema"]');
        for (var i = 0; i < botones.length; i++) {
            botones[i].textContent = oscuro ? textos.aClaro : textos.aOscuro;
        }
    }

    function aplicar(valor) {
        oscuro = valor;
        // En Chrome, poner disabled = false en una hoja que ya figura como
        // activa no hace nada. Por eso se desactiva primero y luego se decide.
        hoja.disabled = true;
        hoja.disabled = !oscuro;
        actualizarBotones();
    }

    // Se aplica de inmediato (el <head> aún se está leyendo)
    aplicar(leerGuardado() === 'oscuro');

    // Cuando el HTML ya está listo, se conectan los botones
    document.addEventListener('DOMContentLoaded', function () {
        var botones = document.querySelectorAll('[data-accion="tema"]');
        for (var i = 0; i < botones.length; i++) {
            botones[i].addEventListener('click', function () {
                aplicar(!oscuro);
                guardar(oscuro ? 'oscuro' : 'claro');
            });
        }
        actualizarBotones();
    });
})();
