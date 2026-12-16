/* Fale conosco · mensagens de erro nos campos (etapa 7).
   Só valida e orienta. Nada é enviado por aqui; se estiver tudo certo, o envio segue para o pages.js (passagem para o WhatsApp). */
(function () {
  var form = document.getElementById('inquiry-form');
  if (!form) return;
  var MSG = {
    obrigatorio: 'Preencha este campo para continuar.',
    email: 'Confira o endereço de e-mail informado.',
    tel: 'Informe um telefone com DDD.'
  };
  function erroDe(campo) {
    var v = campo.value.trim();
    if (campo.required && !v) return MSG.obrigatorio;
    if (!v) return '';
    if (campo.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return MSG.email;
    if (campo.type === 'tel') {
      var d = v.replace(/\D/g, '');
      if (d.length >= 12 && d.indexOf('55') === 0) d = d.slice(2);
      if (d.length < 10 || d.length > 11 || /^(\d)\1+$/.test(d)) return MSG.tel;
    }
    return '';
  }
  function mostrar(campo, texto) {
    var p = document.getElementById('err-' + campo.id);
    if (!p) return;
    p.textContent = texto;
    p.hidden = !texto;
    if (texto) campo.setAttribute('aria-invalid', 'true'); else campo.removeAttribute('aria-invalid');
  }
  var campos = Array.prototype.slice.call(form.querySelectorAll('input[id],textarea[id]')).filter(function (c) {
    return document.getElementById('err-' + c.id);
  });
  campos.forEach(function (c) {
    c.addEventListener('blur', function () { if (c.value.trim() || c.hasAttribute('aria-invalid')) mostrar(c, erroDe(c)); });
    c.addEventListener('input', function () { if (c.hasAttribute('aria-invalid')) mostrar(c, erroDe(c)); });
  });
  /* captura no documento: roda antes do pages.js e impede o envio enquanto houver erro */
  document.addEventListener('submit', function (e) {
    if (e.target !== form) return;
    var primeiro = null;
    campos.forEach(function (c) {
      var t = erroDe(c);
      mostrar(c, t);
      if (t && !primeiro) primeiro = c;
    });
    if (primeiro) {
      e.preventDefault();
      e.stopImmediatePropagation();
      primeiro.focus();
    }
  }, true);
})();
