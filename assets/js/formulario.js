/* Peças comuns dos formulários: rascunho, envio para a planilha e aviso de crise. */
window.Form = (() => {
  const $ = i => document.getElementById(i);
  const all = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const URL_ENVIO = (window.SITE_CONFIG || {}).formulariosEndpoint || '';
  const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10);

  /* A planilha já conhece os formulários novos? Enquanto o código dela não for atualizado,
     nada é enviado, para uma resposta não cair na aba errada. */
  const pergunta = async () => {
    try { return (await (await fetch(URL_ENVIO + '?status=1')).json()).formularios || []; } catch (e) { return []; }
  };
  let prontos = pergunta();
  const pronto = async f => {
    if ((await prontos).includes(f)) return true;
    prontos = pergunta();
    return (await prontos).includes(f);
  };

  /* Envia e só aceita se a planilha confirmar que gravou neste formulário. */
  const enviar = async (form, dados) => {
    if (!await pronto(form)) throw new Error('planilha não atualizada');
    const corta = new AbortController(), t = setTimeout(() => corta.abort(), 30000);
    try {
      const r = await (await fetch(URL_ENVIO, { method: 'POST', body: new URLSearchParams({ form, ...dados }), signal: corta.signal })).json();
      if (!r.ok || r.form !== form) throw new Error('não gravou');
    } finally { clearTimeout(t); }
  };

  /* O rascunho some quando a aba é fechada: são respostas pessoais, às vezes em aparelho compartilhado. */
  const rascunho = chave => ({
    ler() { try { return JSON.parse(sessionStorage.getItem(chave)); } catch (e) { return null; } },
    gravar(v) { try { sessionStorage.setItem(chave, JSON.stringify(v)); } catch (e) {} },
    apagar() { try { sessionStorage.removeItem(chave); } catch (e) {} }
  });

  const semAcento = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const emCrise = t => /suicid|me matar|se matar|me mato|(tirar|acabar com|por fim [aà]) (a )?(minha|sua|propria) (propria )?vida|(quero|queria|vontade de|penso em|pensa em|quer) morrer|nao (quero|quer|aguento) mais viver|autoles|auto-les|automutil|me cort(o|ar|ando)|se cort(a|ar|ando)|me machuc(o|ar)|se machuc(a|ar)|violencia|abus(o|ada|ado) sexual|estupr|me (bate|agride|agrediu|ameaca)|(em|corr\w+) perigo|(fala|falou|falando) em (se matar|morrer)/.test(semAcento(t));
  const CRISE = '<p><b>Sinto muito que você esteja passando por isso. Sua segurança vem primeiro.</b></p><p>Se há risco agora, ligue para o SAMU (<a href="tel:192">192</a>) ou vá ao pronto-socorro mais próximo. Se houver violência, ligue para a Polícia (<a href="tel:190">190</a>). Para conversar com alguém, o CVV atende pelo <a href="tel:188">188</a>.</p><p>Se puder, fique perto de alguém de confiança.</p>';

  const foneOk = t => { const d = t.replace(/\D/g, ''); return d.length >= 10 && d.length <= 15; };
  const hoje = () => { const d = new Date(); return d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0'); };
  const dataBr = s => s.replace(/^(\d{4})(\d\d)(\d\d)$/, '$3/$2/$1');
  /* O link da planilha traz as respostas depois do #, parte do endereço que o navegador não envia a nenhum servidor. */
  const doLink = n => {
    const m = /^#r=(\d{8})\.([0-9A-]+)\.(.*)$/.exec(location.hash);
    if (!m || m[2].length !== n) return null;
    let nome = ''; try { nome = decodeURIComponent(m[3]); } catch (e) {}
    return { data: m[1], nome, resp: [...m[2]].map(c => c === '-' ? null : c === 'A' ? 10 : Number(c)) };
  };
  return { $, all, esc, novoId, pronto, enviar, rascunho, emCrise, CRISE, foneOk, hoje, dataBr, doLink };
})();
