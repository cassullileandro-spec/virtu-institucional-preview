/* PRÉVIA: nenhum formulário envia nada e nenhuma aba do WhatsApp abre. */
document.addEventListener('submit', e => {
  e.preventDefault(); e.stopImmediatePropagation();
  const ok = document.querySelector('#ok, .form-ok, [data-form-ok]');
  if (ok) { ok.hidden = false; ok.textContent = 'Prévia: envio desativado.'; }
}, true);
const _abrir = window.open;
window.open = function (u, ...r) { return /wa\.me|whatsapp/i.test(String(u)) ? null : _abrir.call(this, u, ...r); };
