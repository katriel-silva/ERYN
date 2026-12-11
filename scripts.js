// Site da Eryn: links do WhatsApp com mensagem pronta, menu do celular e formulário.
(function () {
  var WA = "https://wa.me/5546988224523";
  var HELLO = "Oi! Vim pelo site da Eryn e quero entender como vocês podem ajudar meu negócio.";
  function wa(text) { return WA + "?text=" + encodeURIComponent(text); }

  // Cada botão com data-wa ganha a mensagem pronta (vazio = mensagem padrão).
  document.querySelectorAll("[data-wa]").forEach(function (a) {
    a.href = wa(a.getAttribute("data-wa") || HELLO);
  });

  // Menu do celular: abre e fecha.
  var btn = document.querySelector(".menu-btn");
  var menu = document.getElementById("menu-mobile");
  function setOpen(open) {
    menu.hidden = !open;
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    btn.classList.toggle("is-open", open);
  }
  btn.addEventListener("click", function () { setOpen(menu.hidden); });
  menu.querySelectorAll("a").forEach(function (a) {
    a.addEventListener("click", function () { setOpen(false); });
  });

  // Formulário: monta a mensagem e abre o WhatsApp.
  var form = document.getElementById("form-contato");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var nome = form.nome.value.trim();
    var negocio = form.negocio.value.trim();
    var msg = form.mensagem.value.trim();
    var texto = "Oi! Sou " + nome + (negocio ? ", da " + negocio : "") + ". " + msg;
    window.open(wa(texto), "_blank", "noopener");
  });
})();
