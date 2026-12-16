/* faq.js · acordeão acessível (h3 > button[aria-expanded][aria-controls] + painel com id).
   Sem JavaScript, os painéis ficam abertos (não há atributo hidden no HTML).
   Teclado: Enter e Espaço (nativos do botão); setas, Home e End movem o foco entre as perguntas.
   data-faq-exclusive no container: abre uma pergunta por vez. */
(function () {
  'use strict';
  function init(root) {
    var buttons = Array.prototype.slice.call(root.querySelectorAll('.t-faq__btn[aria-controls]'));
    if (!buttons.length) return;
    var exclusive = root.hasAttribute('data-faq-exclusive');
    function setState(btn, open) {
      var panel = document.getElementById(btn.getAttribute('aria-controls'));
      if (!panel) return;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) { panel.removeAttribute('hidden'); } else { panel.setAttribute('hidden', ''); }
    }
    buttons.forEach(function (btn) {
      setState(btn, btn.getAttribute('data-faq-open') === 'true');
      btn.addEventListener('click', function () {
        var open = btn.getAttribute('aria-expanded') !== 'true';
        if (open && exclusive) buttons.forEach(function (other) { if (other !== btn) setState(other, false); });
        setState(btn, open);
      });
      btn.addEventListener('keydown', function (e) {
        var i = buttons.indexOf(btn), t = null;
        if (e.key === 'ArrowDown') t = buttons[(i + 1) % buttons.length];
        else if (e.key === 'ArrowUp') t = buttons[(i - 1 + buttons.length) % buttons.length];
        else if (e.key === 'Home') t = buttons[0];
        else if (e.key === 'End') t = buttons[buttons.length - 1];
        if (t) { e.preventDefault(); t.focus(); }
      });
    });
  }
  function ready() { Array.prototype.forEach.call(document.querySelectorAll('.t-faq'), init); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
})();
