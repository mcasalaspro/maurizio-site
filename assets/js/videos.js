/* Vídeos verticais das páginas de produto.
   data-auto: toca sem som e em repetição só enquanto aparece na tela (e nunca para quem prefere menos movimento).
   Os demais só carregam quando a pessoa aperta play. */
(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var autos = document.querySelectorAll("video[data-auto]");
  if (!autos.length) return;
  if (reduce || !("IntersectionObserver" in window)) {
    autos.forEach(function (v) { v.removeAttribute("autoplay"); });
    return;
  }
  var obs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) {
        if (v.preload === "none") v.preload = "auto";
        var p = v.play();
        if (p && p.catch) p.catch(function () {});
      } else if (!v.paused) {
        v.pause();
      }
    });
  }, { threshold: 0.45 });
  autos.forEach(function (v) {
    v.muted = true;
    obs.observe(v);
    /* Se a pessoa ligar o som, o vídeo deixa de pausar sozinho ao rolar a página */
    v.addEventListener("volumechange", function () {
      if (!v.muted) obs.unobserve(v);
    });
  });
})();
