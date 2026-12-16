/* Páginas de ebook: preço e link de compra, animações, carrossel de páginas, lightbox e barra fixa.
   Baseado na página do Menos tela, mais família. Preços e links ficam em assets/js/config.js. */
(function () {
  const config = window.SITE_CONFIG || {};
  const produtos = config.produtos || {};
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function safeUrl(url) {
    if (!url || url === "#") return "#";
    try {
      const parsed = new URL(url, window.location.href);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") return parsed.href;
    } catch (err) {
      return "#";
    }
    return "#";
  }
  function aplicarLink(el, url) {
    const destino = safeUrl(url);
    el.href = destino;
    if (destino === "#") {
      el.addEventListener("click", (event) => event.preventDefault());
    } else if (!destino.startsWith(window.location.origin)) {
      el.target = "_blank";
      el.rel = "noopener";
    }
  }

  /* Produto desta página */
  const atual = produtos[document.body.dataset.produto] || {};
  document.querySelectorAll(".js-price").forEach((el) => {
    if (atual.preco) el.textContent = atual.preco;
  });
  document.querySelectorAll(".js-buy").forEach((el) => aplicarLink(el, atual.link));

  /* Outros produtos citados na página (coleção, combo) */
  document.querySelectorAll("[data-preco-de]").forEach((el) => {
    const p = produtos[el.dataset.precoDe];
    if (p && p.preco) el.textContent = p.preco;
  });
  document.querySelectorAll("[data-comprar]").forEach((el) => {
    const p = produtos[el.dataset.comprar];
    aplicarLink(el, p ? p.link : "#");
  });

  if (reduce || !("IntersectionObserver" in window)) {
    document.querySelectorAll(".rv").forEach((el) => el.classList.add("in"));
  } else {
    document.documentElement.classList.add("reveal");
    const reveal = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in");
          reveal.unobserve(entry.target);
        });
      },
      { threshold: 0.16, rootMargin: "0px 0px -8% 0px" }
    );
    document.querySelectorAll(".rv").forEach((el) => reveal.observe(el));
  }

  document.querySelectorAll("[data-accordion]").forEach((group) => {
    group.querySelectorAll("details").forEach((item) => {
      item.addEventListener("toggle", () => {
        if (!item.open) return;
        group.querySelectorAll("details").forEach((other) => {
          if (other !== item) other.open = false;
        });
      });
    });
  });

  const sticky = document.querySelector("[data-sticky]");
  const hero = document.querySelector(".hero");
  const offer = document.querySelector("#oferta");
  let stickyFrame = 0;
  function updateSticky() {
    stickyFrame = 0;
    if (!sticky || !hero || !offer) return;
    if (window.innerWidth > 960) {
      sticky.classList.remove("on");
      sticky.setAttribute("aria-hidden", "true");
      return;
    }
    const offerRect = offer.getBoundingClientRect();
    const pastHero = hero.getBoundingClientRect().bottom < 24;
    const offerVisible = offerRect.top < window.innerHeight * 0.82 && offerRect.bottom > 64;
    const show = pastHero && !offerVisible;
    sticky.classList.toggle("on", show);
    sticky.setAttribute("aria-hidden", show ? "false" : "true");
  }
  function onScroll() {
    if (stickyFrame) return;
    stickyFrame = window.requestAnimationFrame(updateSticky);
  }
  updateSticky();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", updateSticky);

  function drawLeaders() {
    const stage = document.querySelector(".stage");
    const svg = document.querySelector(".leaders");
    if (!stage || !svg) return;
    if (window.innerWidth < 960) {
      svg.innerHTML = "";
      return;
    }
    const rect = stage.getBoundingClientRect();
    const device = stage.querySelector(".tablet");
    if (!device || rect.width === 0) return;
    const cor = getComputedStyle(document.body).getPropertyValue("--accent").trim() || "#db5d25";
    svg.setAttribute("viewBox", "0 0 " + rect.width + " " + rect.height);
    const deviceRect = device.getBoundingClientRect();
    let markup = "";
    stage.querySelectorAll("[data-pin]").forEach((el) => {
      const parts = el.dataset.pin.split(",");
      const px = Number(parts[0]);
      const py = Number(parts[1]);
      const box = el.getBoundingClientRect();
      const fromRight = el.classList.contains("c1") || el.classList.contains("c2");
      const x1 = (fromRight ? box.right : box.left) - rect.left;
      const y1 = box.top + 18 - rect.top;
      const x2 = deviceRect.left - rect.left + deviceRect.width * px;
      const y2 = deviceRect.top - rect.top + deviceRect.height * py;
      markup +=
        '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 +
        '" stroke="' + cor + '" stroke-width="1.25" />' +
        '<circle cx="' + x2 + '" cy="' + y2 + '" r="3.5" fill="' + cor + '" />';
    });
    svg.innerHTML = markup;
  }
  drawLeaders();
  window.addEventListener("resize", drawLeaders);
  if ("ResizeObserver" in window) {
    const stage = document.querySelector(".stage");
    if (stage) new ResizeObserver(drawLeaders).observe(stage);
  }

  const viewport = document.querySelector("[data-gallery]");
  const track = viewport ? viewport.querySelector(".track") : null;
  if (viewport && track) {
    const originals = [...track.querySelectorAll(".card")];
    const anchor = originals[0];
    originals.forEach((node) => {
      const before = node.cloneNode(true);
      before.dataset.clone = "1";
      before.tabIndex = -1;
      before.setAttribute("aria-hidden", "true");
      track.insertBefore(before, anchor);
    });
    originals.forEach((node) => {
      const after = node.cloneNode(true);
      after.dataset.clone = "1";
      after.tabIndex = -1;
      after.setAttribute("aria-hidden", "true");
      track.appendChild(after);
    });

    const count = originals.length;
    let correcting = false;

    function jumpToReal() {
      const firstReal = track.querySelector(".card:not([data-clone])");
      if (!firstReal) return;
      viewport.scrollLeft =
        firstReal.getBoundingClientRect().left -
        viewport.getBoundingClientRect().left +
        viewport.scrollLeft;
    }

    function normalize() {
      if (correcting) return;
      const cards = [...track.children];
      const viewLeft = viewport.getBoundingClientRect().left;
      let best = 0;
      let bestDist = Infinity;
      cards.forEach((el, index) => {
        const dist = Math.abs(el.getBoundingClientRect().left - viewLeft);
        if (dist < bestDist) {
          bestDist = dist;
          best = index;
        }
      });
      let shift = 0;
      if (best < count) shift = count;
      else if (best >= count * 2) shift = -count;
      if (!shift) return;
      const current = cards[best].getBoundingClientRect().left;
      const dest = cards[best + shift].getBoundingClientRect().left;
      correcting = true;
      viewport.scrollLeft += dest - current;
      correcting = false;
    }

    requestAnimationFrame(jumpToReal);
    if ("onscrollend" in window) {
      viewport.addEventListener("scrollend", normalize);
    } else {
      let timer = 0;
      viewport.addEventListener("scroll", () => {
        window.clearTimeout(timer);
        timer = window.setTimeout(normalize, 140);
      }, { passive: true });
    }

    document.querySelectorAll("[data-gal]").forEach((button) => {
      button.addEventListener("click", () => {
        const cards = [...track.children];
        if (cards.length < 2) return;
        const stride = cards[1].getBoundingClientRect().left - cards[0].getBoundingClientRect().left;
        const dir = Number(button.dataset.gal);
        viewport.scrollBy({ left: dir * stride, behavior: reduce ? "auto" : "smooth" });
      });
    });

    const dialog = document.querySelector(".lightbox");
    const lightImg = dialog.querySelector("img");
    const lightCap = dialog.querySelector(".lightbox-cap");
    track.addEventListener("click", (event) => {
      const card = event.target.closest(".card");
      if (!card) return;
      const image = card.querySelector("img");
      lightImg.src = card.dataset.full;
      lightImg.alt = image ? image.alt : "";
      const name = card.querySelector(".card-name");
      const cap = card.querySelector(".card-cap");
      lightCap.textContent = (name ? name.textContent : "") + (cap ? " — " + cap.textContent : "");
      dialog.showModal();
    });
    dialog.querySelector(".lightbox-close").addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (event) => {
      if (!dialog.querySelector(".lightbox-frame").contains(event.target)) dialog.close();
    });
  }

  const band = document.querySelector(".band");
  if (band && !reduce && "IntersectionObserver" in window) {
    const watch = new IntersectionObserver(
      ([entry]) => band.classList.toggle("play", entry.isIntersecting),
      { threshold: 0.25 }
    );
    watch.observe(band);
  } else if (band && !reduce) {
    band.classList.add("play");
  }

  const frames = [...document.querySelectorAll(".rotator img")];
  if (frames.length && !reduce) {
    let index = 0;
    let timer = 0;
    const root = document.querySelector(".final");
    function tick() {
      index = (index + 1) % frames.length;
      frames.forEach((img, i) => img.classList.toggle("on", i === index));
    }
    function start() {
      window.clearInterval(timer);
      if (document.hidden) return;
      timer = window.setInterval(tick, 4600);
    }
    function stop() {
      window.clearInterval(timer);
    }
    if (root && "IntersectionObserver" in window) {
      const watch = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) start();
        else stop();
      }, { threshold: 0.2 });
      watch.observe(root);
    } else {
      start();
    }
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stop();
      else start();
    });
  }
})();
