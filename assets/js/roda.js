/* Roda da Vida: afirmações, cálculo, desenho do mapa e PDF. As mesmas regras estão em apps-script/Formularios.gs. */
window.Roda = (() => {
  const AREAS = [
    ['Relacionamentos', 'Relacionamentos', '#d9734e', 'A qualidade das suas conexões com família, amigos e pessoas queridas.', ['Sinto-me realizado(a) em meus relacionamentos pessoais e amizades.', 'Sinto-me apoiado(a) e conectado(a) aos meus entes queridos.', 'Comunico-me de forma aberta e resolvo conflitos de maneira eficaz em meus relacionamentos.', 'Tenho uma rede de apoio social forte e confiável.']],
    ['Carreira', 'Carreira', '#e9b64a', 'Sua satisfação e progresso no trabalho ou na sua trajetória profissional.', ['Sinto-me satisfeito(a) com meu progresso na carreira ou crescimento profissional.', 'Sinto-me desafiado(a) e motivado(a) no meu trabalho.', 'Estou alcançando meus objetivos profissionais.', 'Tenho um plano claro para avançar na minha carreira ou negócio.']],
    ['Finanças', 'Finanças', '#93a155', 'O quão seguro, estável e bem gerenciado está o seu dinheiro e seus recursos.', ['Sinto-me financeiramente estável e seguro(a).', 'Gerencio de forma eficaz minhas economias e investimentos.', 'Sinto-me confortável com minha situação atual de endividamento.', 'Tenho um plano financeiro ou orçamento estabelecido.']],
    ['Saúde', 'Saúde', '#3f9c8f', 'Seu condicionamento físico, níveis de energia e bem-estar geral.', ['Sinto-me satisfeito(a) com minha saúde física e meu condicionamento físico.', 'Gerencio bem meu sono e meus níveis de energia.', 'Mantenho uma alimentação equilibrada e nutritiva.', 'Pratico exercícios físicos ou algum tipo de movimento com regularidade.']],
    ['Diversão', 'Diversão', '#f0935a', 'O tempo que você dedica para relaxar, se divertir e aproveitar hobbies.', ['Pratico regularmente hobbies e atividades que me trazem alegria.', 'Priorizo momentos de relaxamento e lazer na minha rotina.', 'Mantenho um equilíbrio saudável entre trabalho e vida pessoal.', 'Faço pausas regulares ou tiro férias para recarregar as energias.']],
    ['Crescimento', 'Crescimento', '#4f86b8', 'Seu desenvolvimento pessoal, aprendizado e autoaperfeiçoamento.', ['Sou comprometido(a) com o desenvolvimento pessoal e o autoaperfeiçoamento.', 'Costumo aprender novas habilidades ou adquirir novos conhecimentos.', 'Saio da minha zona de conforto em busca de crescimento pessoal.', 'Tenho mentores ou guias que apoiam minha jornada de crescimento.']],
    ['Ambiente', 'Ambiente', '#b98a4e', 'O quanto o seu entorno é acolhedor, confortável e inspirador.', ['Sinto-me confortável e feliz em meu lar e ambiente de trabalho.', 'Meu ambiente influencia positivamente meu humor e minha produtividade.', 'Mantenho meu espaço de vida e/ou trabalho organizado e sem acúmulo de bagunça.', 'Tomo medidas para tornar meu ambiente mais sustentável e saudável.']],
    ['Espiritual ou Religião', 'Espiritual', '#8b76b8', 'Seu senso de propósito, significado e conexão interior, ajudando você a se manter centrado(a) em meio às mudanças da vida.', ['Tenho um forte senso de propósito ou significado na vida.', 'Sinto-me conectado(a) a algo maior do que eu mesmo(a).', 'Pratico regularmente atenção plena (mindfulness), meditação ou oração.', 'Meus valores e crenças orientam minhas decisões e ações.']]
  ].map(([nome, curto, cor, desc, itens]) => ({ nome, curto, cor, desc, itens }));

  const FAIXAS = {
    A: { titulo: 'Pontuação geral baixa', lema: 'Precisa de melhorias', texto: ['“Toda grande transformação começa com a consciência.”', 'Os resultados da sua Roda da Vida mostram áreas que precisam de mais foco e equilíbrio. Não encare isso como um retrocesso: este é o seu ponto de partida para uma melhoria real e duradoura. Pequenos passos consistentes podem levar a mudanças poderosas.'] },
    B: { titulo: 'Pontuação geral média', lema: 'Equilibrado(a), mas pode melhorar', texto: ['Você está encontrando o seu ritmo. Agora é hora de ajustá-lo com mais precisão.', 'Seus resultados indicam um bom nível de equilíbrio, com algumas áreas prontas para receber atenção extra. Com um pouco mais de foco, você pode melhorar sua qualidade de vida.'] },
    C: { titulo: 'Pontuação geral alta', lema: 'Vivendo em Harmonia', texto: ['Você vive um momento de harmonia, e isso transparece naturalmente.', 'Os resultados da sua Roda da Vida revelam um forte alinhamento e um equilíbrio saudável nas principais áreas da sua vida. Continue fazendo o que funciona, mantenha a vontade de aprender e siga evoluindo: sua jornada de crescimento está claramente dando frutos.'] }
  };

  /* resp: 32 números de 1 a 10, ou null onde não houve resposta. */
  const calcular = resp => {
    const areas = AREAS.map((a, i) => {
      const r = resp.slice(i * 4, i * 4 + 4);
      if (r.some(x => x == null)) return { ...a, pct: null, nivel: 'Incompleta' };
      const pct = Math.round(r.reduce((s, x) => s + x, 0) / 40 * 100);
      return { ...a, pct, nivel: pct <= 25 ? 'Baixo' : pct <= 75 ? 'Médio' : 'Alto' };
    });
    const completo = !resp.some(x => x == null), geral = completo ? resp.reduce((s, x) => s + x, 0) : null;
    return { areas, geral, faixa: !completo ? null : geral <= 80 ? 'A' : geral <= 240 ? 'B' : 'C' };
  };

  const RAIO = 150, pol = (r, g) => [r * Math.cos(g), r * Math.sin(g)];
  const angulos = i => [i * Math.PI / 4 - Math.PI / 2, (i + 1) * Math.PI / 4 - Math.PI / 2];
  const setor = (r, i) => {
    const [a, b] = angulos(i), [x, y] = pol(r, a), [u, v] = pol(r, b);
    return `M0 0L${x.toFixed(1)} ${y.toFixed(1)}A${r} ${r} 0 0 1 ${u.toFixed(1)} ${v.toFixed(1)}Z`;
  };
  /* opcoes.atual e opcoes.feitas: roda do andamento, que mostra onde a pessoa está sem revelar notas. */
  const svg = (areas, o = {}) => {
    const andamento = o.atual != null;
    const corpo = areas.map((a, i) => {
      const [g1, g2] = angulos(i), m = (g1 + g2) / 2, [x, y] = pol(RAIO + 18, m), lado = Math.cos(m) > 0 ? 'start' : 'end';
      const fatia = andamento
        ? `<path d="${setor(RAIO, i)}" fill="${a.cor}" fill-opacity="${i === o.atual ? 1 : i < o.atual ? .5 : .1}"/>`
        : a.pct == null ? '' : `<path d="${setor(RAIO * a.pct / 100, i)}" fill="${a.cor}"/>`;
      return fatia + `<text x="${x.toFixed(1)}" y="${(y + (andamento ? 7 : -2)).toFixed(1)}" text-anchor="${lado}">${a.curto}</text>` +
        (andamento ? '' : `<text class="p" x="${x.toFixed(1)}" y="${(y + 21).toFixed(1)}" text-anchor="${lado}">${a.pct == null ? '—' : a.pct + '%'}</text>`);
    }).join('');
    const aneis = [.25, .5, .75, 1].map(k => `<circle class="anel" r="${RAIO * k}"/>`).join('');
    const eixos = areas.map((a, i) => { const [x, y] = pol(RAIO, angulos(i)[0]); return `<path class="anel" d="M0 0L${x.toFixed(1)} ${y.toFixed(1)}"/>`; }).join('');
    const rotulo = andamento ? 'Roda da Vida com oito áreas' : 'Roda da Vida: ' + areas.map(a => a.nome + ' ' + (a.pct == null ? 'incompleta' : a.pct + '%')).join(', ');
    return `<svg class="mapa" viewBox="-298 -196 596 392" role="img" aria-label="${rotulo}">${aneis}${corpo}${eixos}</svg>`;
  };

  /* ---------- PDF ---------- */
  const base = new URL('.', document.currentScript.src).href;
  let lib = null;
  const carregar = () => lib || (lib = (async () => {
    if (!window.jspdf) await new Promise((ok, erro) => { const s = document.createElement('script'); s.src = base + 'vendor/jspdf.umd.min.js'; s.onload = ok; s.onerror = erro; document.head.append(s); });
    const fontes = await Promise.all(['literata-600', 'montserrat-400', 'montserrat-600'].map(async f => {
      const r = await fetch(base + '../fonts/pdf/' + f + '.ttf'); if (!r.ok) throw new Error(f);
      return [f, btoa(String.fromCharCode(...new Uint8Array(await r.arrayBuffer())))];
    }));
    return fontes;
  })().catch(e => { lib = null; throw e; }));

  const pdf = async ({ nome, data, resp }) => {
    const fontes = await carregar(), d = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4', compress: true }), r = calcular(resp);
    fontes.forEach(([f, b]) => { d.addFileToVFS(f + '.ttf', b); d.addFont(f + '.ttf', f, 'normal'); });
    const L = 'literata-600', N = 'montserrat-400', B = 'montserrat-600', TINTA = '#12263a', SUAVE = '#3f5468';
    const t = (txt, x, y, f, tam, cor, o) => { d.setFont(f, 'normal').setFontSize(tam).setTextColor(cor); d.text(txt, x, y, o); };
    /* Letras que a fonte não tem (emoji, por exemplo) saem do nome para não virar rabisco. */
    const limpo = nome.replace(/[^\u0020-\u007e\u00a0-\u00ff\u2013\u2014\u2018-\u201d]/g, '').trim().slice(0, 60);
    const topo = sub => {
      d.setFillColor('#0d2135').rect(0, 0, 210, 40, 'F'); d.setFillColor('#e9b64a').rect(0, 40, 210, 1.2, 'F');
      t('Roda da Vida', 18, 20, L, 26, '#f3ead8'); t(sub, 18, 30, N, 11, '#e9b64a');
    };
    const rodape = () => { t('Este resultado serve para reflexão e não é diagnóstico.', 18, 284, N, 8.5, SUAVE); t('Maurizio Casalaspro · Filosofia Clínica Integral · www.mauriziocasalaspro.com.br', 18, 289, N, 8.5, SUAVE); };
    const sub = [limpo, window.Form.dataBr(data)].filter(Boolean).join(' · ');

    topo(sub);
    const cx = 105, cy = 100, R = 41;
    r.areas.forEach((a, i) => {
      const [g1, g2] = angulos(i);
      if (a.pct) {
        const rr = R * a.pct / 100, pts = [[0, 0]];
        for (let k = 0; k <= 24; k++) pts.push(pol(rr, g1 + (g2 - g1) * k / 24));
        d.setFillColor(a.cor).lines(pts.slice(1).map((p, k) => [p[0] - pts[k][0], p[1] - pts[k][1]]), cx, cy, [1, 1], 'F', true);
      }
    });
    d.setDrawColor('#b9b0a0').setLineWidth(.2);
    [.25, .5, .75, 1].forEach(k => d.circle(cx, cy, R * k, 'S'));
    r.areas.forEach((a, i) => {
      const [g1, g2] = angulos(i), [x, y] = pol(R, g1), m = (g1 + g2) / 2, [u, v] = pol(R + 5, m), al = { align: Math.cos(m) > 0 ? 'left' : 'right' };
      d.line(cx, cy, cx + x, cy + y);
      t(a.nome, cx + u, cy + v, B, 11, TINTA, al); t(a.pct == null ? 'incompleta' : a.pct + '% · ' + a.nivel, cx + u, cy + v + 5, N, 10, SUAVE, al);
    });
    let y = 160;
    if (r.faixa) {
      const f = FAIXAS[r.faixa];
      t(`${r.geral} de 320`, 18, y, L, 22, TINTA); t(`${f.titulo}: “${f.lema}”`, 18, y + 8, B, 11.5, TINTA); y += 16;
      f.texto.forEach(p => { d.setFont(N, 'normal').setFontSize(10.5); const ls = d.splitTextToSize(p, 174); t(ls, 18, y, N, 10.5, TINTA, { lineHeightFactor: 1.4 }); y += ls.length * 5.2 + 2.5; });
    } else { t('Resultado incompleto', 18, y, L, 18, TINTA); t('A pontuação geral só é calculada com as 32 respostas.', 18, y + 8, N, 10.5, TINTA); y += 16; }
    y += 5;
    r.areas.forEach((a, i) => {
      const x = i % 2 ? 110 : 18, yy = y + Math.floor(i / 2) * 13;
      t(a.nome, x, yy, B, 10, TINTA); t(a.pct == null ? '—' : a.pct + '%', x + 82, yy, N, 10, SUAVE, { align: 'right' });
      d.setFillColor('#eee7da').roundedRect(x, yy + 2, 82, 2.6, 1.3, 1.3, 'F');
      if (a.pct) d.setFillColor(a.cor).roundedRect(x, yy + 2, Math.max(2.6, 82 * a.pct / 100), 2.6, 1.3, 1.3, 'F');
    });
    rodape();

    d.addPage(); topo('Suas respostas, de 1 (não concordo) a 10 (concordo)'); y = 52;
    r.areas.forEach((a, i) => {
      d.setFillColor(a.cor).circle(20, y - 1.4, 1.7, 'F'); t(a.nome, 24, y, B, 11, TINTA); y += 5.6;
      a.itens.forEach((it, k) => { const v = resp[i * 4 + k]; t(it, 24, y, N, 9, TINTA); t(v == null ? '—' : String(v), 192, y, B, 9.5, TINTA, { align: 'right' }); y += 5; });
      y += 3.4;
    });
    rodape();
    const arq = 'Roda da Vida' + (limpo ? ' - ' + limpo.replace(/[^\p{L}\d ._-]/gu, '') : '') + ' - ' + data + '.pdf';
    return { doc: d, arquivo: arq };
  };
  return { AREAS, FAIXAS, calcular, svg, pdf };
})();
