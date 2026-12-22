/* Pensamentos automáticos: frases, cálculo e gráfico. As mesmas regras estão em apps-script/Formularios.gs.
   Categorias: C catastrofização, D desesperança, Q desqualificação do positivo, G generalização excessiva,
   L leitura mental, P personalização, R rotulação, T tudo ou nada. */
window.ATQ = (() => {
  const FRASES = [['Não consigo fazer nada direito', 'T'], ['Eu falho em quase tudo', 'G'], ['Nada dá certo para mim', 'D'], ['Não terei um futuro bom', 'DC'], ['Não vou superar isso', 'C'], ['Sou um fracasso', 'R'], ['Nunca serei feliz', 'DT'], ['Sou uma pessoa inútil', 'RQ'], ['Não posso confiar em mim mesmo', 'PQ'], ['Sou uma decepção para os outros', 'LP'], ['Não consigo tomar decisões', 'TD'], ['Não consigo lidar com nada', 'CT'], ['Sou uma pessoa ruim', 'RP'], ['Não mereço ser amado', 'QR'], ['Não consigo me concentrar', 'D'], ['Sou um peso para os outros', 'PL'], ['Não consigo mudar', 'DT'], ['Sou uma pessoa fraca', 'RQ'], ['Não consigo ser feliz', 'D'], ['Não consigo me sentir bem', 'DC'], ['Sou incompetente', 'RT'], ['Não consigo relaxar', 'D'], ['Não consigo confiar em mim', 'PQ'], ['Não consigo me sentir satisfeito', 'Q'], ['Ninguém me ama', 'LG'], ['Não estou seguro em lugar nenhum', 'C'], ['Felicidade não é para mim', 'DR'], ['Não gosto de quem eu sou', 'QR'], ['Não me sinto bem com os outros', 'LP'], ['Minha vida não tem nada de bom', 'GQ']];
  const CATS = [['C', 'Catastrofização', 10], ['D', 'Desesperança', 19], ['Q', 'Desqualificação do Positivo', 16], ['G', 'Generalização Excessiva', 6], ['L', 'Leitura Mental', 8], ['P', 'Personalização', 12], ['R', 'Rotulação', 16], ['T', 'Tudo ou Nada', 12]];
  /* A 3ª frase vale no máximo 1 ponto, como estava configurado no formulário original. */
  const pontos = (resp, i) => i === 2 ? Math.min(1, resp - 1) : resp - 1;
  const calcular = r => r.some(x => x == null) ? null : CATS.map(([k, nome, max]) => ({ k, nome, pct: Math.round(FRASES.reduce((s, f, i) => s + (f[1].includes(k) ? pontos(r[i], i) : 0), 0) / max * 100) }));

  /* Ordem no gráfico escolhida para os nomes longos ficarem em cima e embaixo, onde cabem no celular. */
  const EIXOS = [['C', ['Catastrofização']], ['D', ['Desesperança']], ['R', ['Rotulação']], ['L', ['Leitura', 'Mental']], ['Q', ['Desqualificação', 'do Positivo']], ['P', ['Personalização']], ['T', ['Tudo ou', 'Nada']], ['G', ['Generalização', 'Excessiva']]];
  const svg = cats => {
    const R = 125, p = (r, i) => { const a = i * Math.PI / 4 - Math.PI / 2; return [r * Math.cos(a), r * Math.sin(a)]; }, l = r => EIXOS.map((_, i) => p(r, i).map(n => n.toFixed(1)).join(',')).join(' ');
    const pct = k => cats.find(c => c.k === k).pct, pts = EIXOS.map(([k], i) => p(R * pct(k) / 100, i));
    const nomes = EIXOS.map(([k, n], i) => {
      const [x, y] = p(R + 16, i), linhas = [...n, pct(k) + '%'], lado = Math.abs(x) < 1 ? 'middle' : x > 0 ? 'start' : 'end';
      const y0 = i === 0 ? y - 24 * (linhas.length - 1) + 2 : i === 4 ? y + 16 : y - 12 * (linhas.length - 1) + 7;
      return linhas.map((t, j) => `<text ${j === linhas.length - 1 ? 'class="p" ' : ''}x="${x.toFixed(1)}" y="${(y0 + j * 24).toFixed(1)}" text-anchor="${lado}">${t}</text>`).join('');
    }).join('');
    return `<svg class="mapa" viewBox="-272 -196 544 412" role="img" aria-label="Gráfico: ${cats.map(c => c.nome + ' ' + c.pct + '%').join(', ')}">` +
      [.25, .5, .75, 1].map(k => `<polygon class="anel" points="${l(R * k)}"/>`).join('') + EIXOS.map((_, i) => `<path class="anel" d="M0 0L${p(R, i).map(n => n.toFixed(1)).join(' ')}"/>`).join('') +
      `<polygon points="${pts.map(q => q.map(n => n.toFixed(1)).join(',')).join(' ')}" fill="#e9b64a" fill-opacity=".45" stroke="#d99a1f" stroke-width="3" stroke-linejoin="round"/>` +
      pts.map(q => `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="4.5" fill="#d99a1f"/>`).join('') + nomes + '</svg>';
  };
  return { FRASES, CATS, calcular, svg };
})();
