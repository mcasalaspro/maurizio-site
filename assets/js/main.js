/* Site Maurizio Casalaspro: carrossel de depoimentos e formulário de contato. */
(function () {
  "use strict";

  var config = window.SITE_CONFIG || {};
  var reduzMovimento = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Preços e links de compra (vêm de assets/js/config.js) ---------- */
  var produtos = config.produtos || {};
  document.querySelectorAll("[data-preco-de]").forEach(function (el) {
    var p = produtos[el.getAttribute("data-preco-de")];
    if (p && p.preco) el.textContent = p.preco;
  });
  document.querySelectorAll("[data-comprar]").forEach(function (el) {
    var p = produtos[el.getAttribute("data-comprar")];
    if (!p || !p.link) return;
    el.setAttribute("href", p.link);
    if (p.link === "#") {
      el.addEventListener("click", function (e) { e.preventDefault(); });
    } else if (/^https?:/.test(p.link)) {
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener");
    }
  });
  /* "Separados, eles custam ...": soma dos 6 ebooks */
  var soma = document.querySelector("[data-soma-ebooks]");
  if (soma) {
    var total = 0, ok = true;
    document.querySelectorAll(".ebook [data-preco-de]").forEach(function (el) {
      var n = parseFloat(el.textContent.replace(/[^0-9,]/g, "").replace(",", "."));
      if (isNaN(n)) ok = false; else total += n;
    });
    if (ok && total > 0) soma.textContent = "R$ " + total.toFixed(2).replace(".", ",");
  }

  /* Ano no rodapé */
  var ano = document.getElementById("ano");
  if (ano) ano.textContent = String(new Date().getFullYear());

  /* ---------- Carrossel de depoimentos ---------- */
  var trilho = document.querySelector("[data-carrossel]");
  var controles = document.querySelector("[data-carrossel-controles]");
  if (trilho && controles) {
    var passo = function () {
      var cartao = trilho.querySelector(".depoimento");
      return cartao ? cartao.getBoundingClientRect().width + 16 : 356;
    };
    var mover = function (direcao) {
      var p = passo();
      trilho.scrollBy({ left: direcao * Math.max(p, trilho.clientWidth - p), behavior: reduzMovimento ? "auto" : "smooth" });
    };
    controles.querySelector("[data-anterior]").addEventListener("click", function () { mover(-1); });
    controles.querySelector("[data-proximo]").addEventListener("click", function () { mover(1); });
    /* Esconde as setas quando todos os depoimentos cabem na tela */
    var atualizarSetas = function () {
      controles.hidden = trilho.scrollWidth <= trilho.clientWidth + 4;
    };
    window.addEventListener("resize", atualizarSetas);
    window.addEventListener("load", atualizarSetas);
    atualizarSetas();
  }

  /* ---------- Formulário de contato ---------- */
  var form = document.getElementById("form-contato");
  if (!form) return;

  /* O mesmo código acompanha novas tentativas, para a planilha não gravar o contato duas vezes. */
  var idEnvio = Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  var area = form.querySelector("[name=area]");
  var grupoTipo = document.getElementById("grupo-tipo");
  var radios = grupoTipo.querySelectorAll("input[type=radio]");
  var botao = form.querySelector("button[type=submit]");
  var textoBotao = botao.textContent;
  var caixaErro = document.getElementById("form-erro");
  var sucesso = document.getElementById("form-sucesso");
  var PALESTRA = "Palestra para escola ou empresa";

  /* Palestra não precisa de "sessão avulsa ou plano" */
  var ajustarTipo = function () {
    var ehPalestra = area.value === PALESTRA;
    grupoTipo.hidden = ehPalestra;
    radios[0].required = !ehPalestra;
    if (ehPalestra) radios.forEach(function (r) { r.checked = false; });
  };
  area.addEventListener("change", ajustarTipo);

  /* Botões que já escolhem o assunto (ex.: "Pedir uma proposta" de palestra) */
  document.querySelectorAll("[data-area]").forEach(function (link) {
    link.addEventListener("click", function () {
      area.value = link.getAttribute("data-area");
      ajustarTipo();
    });
  });

  var mostrarErro = function (mensagem) {
    caixaErro.querySelector("p").textContent = mensagem;
    caixaErro.hidden = false;
  };

  form.addEventListener("submit", function (evento) {
    evento.preventDefault();
    caixaErro.hidden = true;
    if (!form.reportValidity()) return;

    var digitos = form.querySelector("[name=telefone]").value.replace(/\D/g, "");
    if (digitos.length < 10 || digitos.length > 15) {
      mostrarErro("Confira o telefone: use DDD e número, por exemplo (11) 90000-0000.");
      return;
    }

    var dados = new URLSearchParams(new FormData(form));
    dados.set("form", "contato");
    dados.set("id", idEnvio);
    dados.set("aceite", "Sim"); /* a caixa de autorização é obrigatória */

    botao.disabled = true;
    botao.textContent = "Enviando…";

    fetch(config.formulariosEndpoint, { method: "POST", body: dados })
      .then(function (resposta) { return resposta.json(); })
      .then(function (resultado) {
        if (resultado && resultado.ok && resultado.form === "contato") {
          form.hidden = true;
          sucesso.hidden = false;
          sucesso.focus();
        } else {
          mostrarErro((resultado && resultado.mensagem) || "Não foi possível enviar. Confira os campos e tente de novo.");
        }
      })
      .catch(function () {
        mostrarErro("Não foi possível enviar agora. Tente de novo em alguns minutos ou me chame no Instagram @mcasalaspro.");
      })
      .then(function () {
        botao.disabled = false;
        botao.textContent = textoBotao;
      });
  });
})();
