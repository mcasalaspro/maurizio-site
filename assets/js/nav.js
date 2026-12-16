/* Menu do site nas páginas de produto: botão "Menu" no celular e lista de ebooks. */
(function () {
  var nav = document.querySelector("[data-nav]");
  if (!nav) return;
  var botao = nav.querySelector(".site-nav-toggle");
  var listas = nav.querySelectorAll(".nav-drop");

  if (botao) {
    botao.addEventListener("click", function () {
      var aberto = nav.classList.toggle("aberto");
      botao.setAttribute("aria-expanded", aberto ? "true" : "false");
    });
  }

  /* Fecha a lista de ebooks ao clicar fora ou apertar Esc */
  document.addEventListener("click", function (e) {
    listas.forEach(function (d) {
      if (d.open && !d.contains(e.target)) d.open = false;
    });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    listas.forEach(function (d) {
      if (d.open) {
        d.open = false;
        d.querySelector("summary").focus();
      }
    });
    if (nav.classList.contains("aberto") && botao) {
      nav.classList.remove("aberto");
      botao.setAttribute("aria-expanded", "false");
      botao.focus();
    }
  });

  /* Ao escolher um item no celular, fecha o menu */
  nav.querySelectorAll(".site-nav-menu a").forEach(function (a) {
    a.addEventListener("click", function () {
      nav.classList.remove("aberto");
      if (botao) botao.setAttribute("aria-expanded", "false");
    });
  });
})();
