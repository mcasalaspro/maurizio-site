/* Tarja "Em breve": vale para todo produto com emBreve: true em assets/js/config.js.
   Põe a tarja na capa (cards, estantes, página do próprio ebook) e troca o botão de compra
   por "Em breve", sem link. Quando o ebook ficar pronto, basta tirar o emBreve do config.js. */
(function () {
  var produtos = (window.SITE_CONFIG || {}).produtos || {};
  function emBreve(id) { return !!(produtos[id] && produtos[id].emBreve); }

  /* faixa = true: capa pequena, faixa reta embaixo em vez da fita no canto */
  function tarja(caixa, faixa) {
    if (!caixa || caixa.querySelector(".tarja-em-breve")) return;
    caixa.classList.add("tem-tarja");
    var t = document.createElement("span");
    t.className = "tarja-em-breve" + (faixa ? " tarja-em-breve--faixa" : "");
    t.textContent = "Em breve";
    caixa.appendChild(t);
  }
  /* Envolve uma imagem solta para a tarja ficar presa à capa. */
  function tarjaNaImagem(img, faixa) {
    if (!img) return;
    var pai = img.parentNode;
    if (pai.classList.contains("tarja-capa")) return tarja(pai, faixa);
    var caixa = document.createElement("span");
    caixa.className = "tarja-capa";
    pai.insertBefore(caixa, img);
    caixa.appendChild(img);
    tarja(caixa, faixa);
  }
  function semCompra(botao) {
    botao.textContent = "Em breve";
    botao.removeAttribute("href");
    botao.removeAttribute("target");
    botao.setAttribute("aria-disabled", "true");
    botao.classList.add("btn-em-breve");
  }
  function idDoLink(href) {
    /* "../ebooks/x/", "../x/index.html" ou "ebooks/x/" -> "x" */
    var m = /([^/]+)\/(index\.html)?$/.exec(href || "");
    return m ? m[1] : "";
  }

  /* Página principal: cards dos ebooks */
  document.querySelectorAll(".ebook").forEach(function (card) {
    var comprar = card.querySelector("[data-comprar]");
    if (!comprar || !emBreve(comprar.getAttribute("data-comprar"))) return;
    card.classList.add("is-em-breve");
    tarja(card.querySelector(".ebook__capa"), true);
    semCompra(comprar);
  });

  /* Estantes "A coleção" nas páginas do livro e dos ebooks */
  document.querySelectorAll(".shelf-item").forEach(function (item) {
    var capa = item.querySelector(".shelf-cover");
    if (capa && emBreve(idDoLink(capa.getAttribute("href")))) tarja(capa, true);
  });

  /* "Do mesmo autor" no Jogo dos Hábitos */
  document.querySelectorAll(".obra").forEach(function (obra) {
    if (emBreve(idDoLink(obra.getAttribute("href")))) tarjaNaImagem(obra.querySelector("img"), true);
  });

  /* Página do próprio ebook */
  var atual = document.body.getAttribute("data-produto");
  if (!emBreve(atual)) return;
  document.body.classList.add("is-em-breve");
  tarjaNaImagem(document.querySelector(".hero-visual .tablet img"));
  tarjaNaImagem(document.querySelector(".offer-visual img"), true);
  document.querySelectorAll(".js-buy").forEach(semCompra);
  /* Sem compra ainda: tira o "Pagamento no checkout" da nota embaixo do botão */
  document.querySelectorAll(".pay-note").forEach(function (nota) {
    nota.textContent = "Entrega digital, sem frete";
  });
  var aviso = document.querySelector(".aviso p");
  var nome = aviso && aviso.querySelector("strong");
  if (nome) {
    aviso.textContent = "Em breve: ";
    aviso.appendChild(nome);
    aviso.appendChild(document.createTextNode(", entrega digital"));
  }
})();
