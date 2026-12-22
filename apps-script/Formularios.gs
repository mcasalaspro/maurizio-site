/**
 * Formulários de contato (página inicial), terapia, Roda da Vida e pensamentos automáticos.
 * Tudo cai na MESMA planilha do formulário do livro, com uma aba para cada um.
 *
 * COMO INSTALAR (na planilha Feedback_Livro, em Extensões > Apps Script):
 * 1. No código que já existe, troque só dois nomes:
 *      function doPost(   vira   function doPostLivro(
 *      function doGet(    vira   function doGetLivro(
 * 2. Crie um arquivo novo (+ > Script) chamado Formularios, cole este código e salve.
 * 3. Escolha a função configurarFormularios, clique em Executar e autorize.
 * 4. Avisos no Telegram (opcional): em Configurações do projeto > Propriedades do script, crie TELEGRAM_TOKEN
 *    com o token do bot, mande um "oi" para o bot e execute a função conectarTelegram.
 *    Nunca escreva o token neste arquivo: o repositório do site é público.
 * 5. Implantar > Gerenciar implantações > lápis > Versão: Nova versão > Implantar.
 */

var F_SITE = 'https://www.mauriziocasalaspro.com.br/';
// E-mail que recebe os avisos. Vazio = conta Google dona da planilha.
var F_EMAIL = '';
// false desliga os avisos de Roda da Vida e pensamentos automáticos. Os de terapia e de crise sempre chegam.
var F_AVISAR_QUESTIONARIOS = true;

var F_AREAS = ['Relacionamentos', 'Carreira', 'Finanças', 'Saúde', 'Diversão', 'Crescimento', 'Ambiente', 'Espiritual ou Religião'];
var F_AFIRMACOES = ['Realizado nos relacionamentos', 'Apoiado e conectado', 'Comunico e resolvo conflitos', 'Rede de apoio', 'Progresso na carreira', 'Desafiado e motivado', 'Alcançando objetivos', 'Plano de carreira', 'Estável e seguro', 'Economias e investimentos', 'Endividamento', 'Plano financeiro', 'Saúde e condicionamento', 'Sono e energia', 'Alimentação', 'Exercícios', 'Hobbies', 'Relaxamento e lazer', 'Trabalho e vida pessoal', 'Pausas e férias', 'Desenvolvimento pessoal', 'Novas habilidades', 'Fora da zona de conforto', 'Mentores ou guias', 'Lar e trabalho', 'Humor e produtividade', 'Espaço organizado', 'Sustentável e saudável', 'Propósito', 'Algo maior', 'Meditação ou oração', 'Valores e crenças'];
var F_FRASES = [['Não consigo fazer nada direito', 'T'], ['Eu falho em quase tudo', 'G'], ['Nada dá certo para mim', 'D'], ['Não terei um futuro bom', 'DC'], ['Não vou superar isso', 'C'], ['Sou um fracasso', 'R'], ['Nunca serei feliz', 'DT'], ['Sou uma pessoa inútil', 'RQ'], ['Não posso confiar em mim mesmo', 'PQ'], ['Sou uma decepção para os outros', 'LP'], ['Não consigo tomar decisões', 'TD'], ['Não consigo lidar com nada', 'CT'], ['Sou uma pessoa ruim', 'RP'], ['Não mereço ser amado', 'QR'], ['Não consigo me concentrar', 'D'], ['Sou um peso para os outros', 'PL'], ['Não consigo mudar', 'DT'], ['Sou uma pessoa fraca', 'RQ'], ['Não consigo ser feliz', 'D'], ['Não consigo me sentir bem', 'DC'], ['Sou incompetente', 'RT'], ['Não consigo relaxar', 'D'], ['Não consigo confiar em mim', 'PQ'], ['Não consigo me sentir satisfeito', 'Q'], ['Ninguém me ama', 'LG'], ['Não estou seguro em lugar nenhum', 'C'], ['Felicidade não é para mim', 'DR'], ['Não gosto de quem eu sou', 'QR'], ['Não me sinto bem com os outros', 'LP'], ['Minha vida não tem nada de bom', 'GQ']];
var F_CATEGORIAS = [['C', 'Catastrofização', 10], ['D', 'Desesperança', 19], ['Q', 'Desqualificação do Positivo', 16], ['G', 'Generalização Excessiva', 6], ['L', 'Leitura Mental', 8], ['P', 'Personalização', 12], ['R', 'Rotulação', 16], ['T', 'Tudo ou Nada', 12]];

// Uma aba por formulário. A última coluna (Código) evita gravar a mesma resposta duas vezes.
var F_FORMS = {
  contato: { aba: 'Contatos', colunas: ['Data', 'Nome', 'WhatsApp', 'O que procura', 'Tipo de atendimento', 'Como conheceu', 'Quem indicou', 'Autorizou o uso dos dados', 'Código'], largas: [], montar: f_contato_ },
  terapia: { aba: 'Terapia', colunas: ['Data', 'Situação', 'Nome', 'WhatsApp', 'Atendimento para', 'Idade do filho', 'Temas', 'O que trouxe e o que quer mudar', 'Tratamento psiquiátrico ou neurológico', 'Plano de interesse', 'Falar sobre pagamento', 'Aceitou os combinados', 'Aceitou a gravação', 'Autorizou o uso dos dados', 'Observações', 'Código'], largas: [8], montar: f_terapia_ },
  roda: { aba: 'Roda da Vida', colunas: ['Data', 'Nome', 'WhatsApp', 'Mapa', 'Pontos (até 320)', 'Resultado'].concat(F_AREAS.map(function (a) { return a + ' %'; }), F_AFIRMACOES, ['Autorizou o uso dos dados', 'Código']), largas: [], link: 4, montar: f_roda_ },
  atq: { aba: 'Pensamentos', colunas: ['Data', 'Nome', 'WhatsApp', 'Mapa', 'Situação'].concat(F_CATEGORIAS.map(function (c) { return c[1] + ' %'; }), F_FRASES.map(function (x) { return x[0]; }), ['Autorizou o uso dos dados', 'Código']), largas: [], link: 4, montar: f_atq_ }
};

function doGet(e) {
  if (e && e.parameter && e.parameter.status) return f_json_({ ok: true, formularios: Object.keys(F_FORMS) });
  return typeof doGetLivro === 'function' ? doGetLivro(e) : ContentService.createTextOutput('Formulários ativos.');
}

function doPost(e) {
  var p = (e && e.parameter) || {};
  if (!p.form) { // formulário do livro, sem mudança
    var saida = doPostLivro(e);
    try { f_avisarLivro_(p, saida); } catch (erro) { console.error('A resposta do livro foi gravada, mas o aviso falhou.'); }
    return saida;
  }
  var def = Object.prototype.hasOwnProperty.call(F_FORMS, p.form) ? F_FORMS[p.form] : null;
  if (!def) return f_json_({ ok: false });
  if (p.site) return f_json_({ ok: true, form: p.form }); // armadilha para robôs
  if (!p.id || p.aceite !== 'Sim' || !f_limpar_(p.nome, 120)) return f_json_({ ok: false });

  var r = def.montar(p);
  if (!r) return f_json_({ ok: false });
  var trava = LockService.getScriptLock();
  trava.waitLock(20000);
  try {
    var aba = f_aba_(def), n = def.colunas.length, id = f_limpar_(p.id, 40), ultima = aba.getLastRow();
    if (ultima > 1 && aba.getRange(2, n, ultima - 1, 1).createTextFinder(id).matchEntireCell(true).findNext()) return f_json_({ ok: true, form: p.form });
    var linha = [new Date()].concat(r.valores, [id]);
    aba.getRange(ultima + 1, 1, 1, n).setValues([linha.map(f_celula_)]);
    if (r.mapa) aba.getRange(ultima + 1, def.link).setRichTextValue(SpreadsheetApp.newRichTextValue().setText('Abrir mapa').setLinkUrl(r.mapa).build());
    if (r.crise) aba.getRange(ultima + 1, 1, 1, n).setBackground('#f6c9bd');
    SpreadsheetApp.flush();
  } finally {
    trava.releaseLock();
  }
  f_telegram_(r.assunto + '\n\n' + r.resumo);
  try {
    if (r.aviso && (r.sempre || F_AVISAR_QUESTIONARIOS)) MailApp.sendEmail({ to: F_EMAIL || Session.getEffectiveUser().getEmail(), subject: r.assunto, body: r.aviso, name: 'Formulários do site' });
  } catch (erro) {
    console.error('A resposta foi gravada, mas o e-mail de aviso falhou: ' + erro);
  }
  return f_json_({ ok: true, form: p.form });
}

/** Rode uma vez pelo editor: cria as abas e pede as autorizações. */
function configurarFormularios() {
  Object.keys(F_FORMS).forEach(function (k) { var d = F_FORMS[k]; f_aba_(d).getRange(1, 1, 1, d.colunas.length).setValues([d.colunas]); });
  Logger.log('Tudo pronto. Abas criadas. E-mails de aviso disponíveis hoje: ' + MailApp.getRemainingDailyQuota());
}

/* ---------- Cada formulário ---------- */

function f_contato_(p) {
  var c = function (k, m) { return f_limpar_(p[k], m || 120); };
  var nome = c('nome'), fone = c('telefone', 30), dig = fone.replace(/\D/g, '');
  if (dig.length < 10 || dig.length > 15 || !c('area') || !c('origem')) return null;
  var v = [nome, fone, c('area'), c('tipo') || 'não informado', c('origem'), c('indicacao') || 'não informado', 'Sim'];
  var rot = F_FORMS.contato.colunas;
  return {
    valores: v, sempre: true, assunto: 'Novo contato pelo site: ' + nome,
    resumo: f_linhas_([['WhatsApp', f_wa_(fone)], ['Procura', c('area')], ['Atendimento', c('tipo')], ['Conheceu por', c('origem')], ['Indicação de', c('indicacao')]]),
    aviso: v.map(function (x, i) { return rot[i + 1] + ': ' + x; }).join('\n') +
      '\n\nResponder no WhatsApp: https://wa.me/' + (dig.length <= 11 ? '55' + dig : dig)
  };
}

function f_terapia_(p) {
  var c = function (k, m) { return f_limpar_(p[k], m || 200); };
  var fone = c('fone', 30), dig = fone.replace(/\D/g, '');
  if (dig.length < 10 || dig.length > 15) return null;
  var crise = p.situacao === 'CRISE', nome = c('nome', 120);
  var ou = function (v) { return v || 'não informado'; };
  var v = [c('situacao', 40), nome, fone, ou(c('para')), c('idade', 40), ou(c('tema', 400)), ou(c('objetivo', 3000)), ou(c('tratamento', 400)), ou(c('plano')), ou(c('pagamento', 10)), c('termos', 700), c('gravacao', 10), 'Sim', ''];
  var rot = F_FORMS.terapia.colunas;
  return {
    valores: v, crise: crise, sempre: true,
    // Dados de saúde e o relato ficam só na planilha e no e-mail.
    resumo: f_linhas_([['WhatsApp', f_wa_(fone)], ['Para', c('para')], ['Idade', c('idade', 40)], ['Temas', c('tema', 400)], ['Plano', c('plano')], ['Falar sobre pagamento', c('pagamento', 10)], ['Situação', c('situacao', 40)]]),
    assunto: (crise ? 'URGENTE, possível crise: ' : 'Interesse em terapia: ') + nome,
    aviso: (crise ? 'A pessoa escreveu algo que pode indicar crise. Ela viu os telefones de emergência e NÃO recebeu o link de agendamento.\n\n' : '') +
      v.slice(0, 13).map(function (x, i) { return rot[i + 1] + ': ' + x; }).join('\n') +
      '\n\nResponder no WhatsApp: https://wa.me/' + (dig.length <= 11 ? '55' + dig : dig)
  };
}

function f_roda_(p) {
  var r = f_respostas_(p.respostas, 32, 10);
  if (!r) return null;
  var nome = f_limpar_(p.nome, 80), pct = F_AREAS.map(function (a, i) {
    var q = r.slice(i * 4, i * 4 + 4);
    return q.indexOf('') >= 0 ? '' : Math.round(f_soma_(q) / 40 * 100);
  });
  var geral = r.indexOf('') >= 0 ? '' : f_soma_(r);
  var res = geral === '' ? 'Incompleto' : geral <= 80 ? 'A – Baixa' : geral <= 240 ? 'B – Média' : 'C – Alta';
  var mapa = f_mapa_('roda-da-vida/', r, nome);
  return { valores: [nome, f_limpar_(p.fone, 30), '', geral, res].concat(pct, r, ['Sim']), mapa: mapa, assunto: 'Roda da Vida: ' + nome,
    resumo: f_linhas_([['WhatsApp', f_wa_(f_limpar_(p.fone, 30))], ['Resultado', res + (geral === '' ? '' : ' (' + geral + ' de 320)')]].concat(F_AREAS.map(function (a, i) { return [a, pct[i] === '' ? '' : pct[i] + '%']; }))),
    aviso: nome + ' respondeu a Roda da Vida. O mapa está na planilha, aba Roda da Vida.' };
}

function f_atq_(p) {
  var nome = f_limpar_(p.nome, 80), fone = f_limpar_(p.fone, 30), parou = p.situacao === 'Parou';
  var r = parou ? f_vazias_(30) : f_respostas_(p.respostas, 30, 3);
  if (!r) return null;
  var ok = r.indexOf('') < 0, pct = F_CATEGORIAS.map(function (c) {
    if (!ok) return '';
    // A 3ª frase vale no máximo 1 ponto, como no formulário original.
    return Math.round(f_soma_(r.map(function (x, i) { return F_FRASES[i][1].indexOf(c[0]) < 0 ? 0 : i === 2 ? Math.min(1, x - 1) : x - 1; })) / c[2] * 100);
  });
  return {
    valores: [nome, fone, '', parou ? 'PAROU, PEDIU CONTATO' : ok ? 'Completo' : 'Incompleto'].concat(pct, r, ['Sim']),
    mapa: parou ? '' : f_mapa_('pensamentos-automaticos/', r, nome), crise: parou, sempre: parou,
    // O resultado é dado de saúde: fica só na planilha.
    resumo: f_linhas_([['WhatsApp', f_wa_(fone)], ['Situação', parou ? 'parou e pediu contato' : ok ? 'completo' : 'incompleto']]) + '\nO resultado está na planilha, aba Pensamentos.',
    assunto: parou ? 'URGENTE: ' + nome + ' parou o questionário e pediu contato' : 'Pensamentos automáticos: ' + nome,
    aviso: parou ? 'A pessoa tocou em "Não estou bem, quero parar" e pediu para avisar você. Ela viu os telefones de emergência.\n\nNome: ' + nome + '\nWhatsApp: ' + fone : nome + ' respondeu o questionário. O resultado está na planilha, aba Pensamentos.'
  };
}

/* ---------- Telegram ---------- */

/** Rode uma vez, depois de guardar TELEGRAM_TOKEN e mandar um "oi" para o bot. Liga os avisos à sua conversa. */
function conectarTelegram() {
  var props = PropertiesService.getScriptProperties();
  if (!props.getProperty('TELEGRAM_TOKEN')) throw new Error('Crie a propriedade TELEGRAM_TOKEN em Configurações do projeto > Propriedades do script.');
  // Só o formato é conferido e mostrado, nunca o token.
  if (!/^\d+:[\w-]{30,}$/.test(props.getProperty('TELEGRAM_TOKEN').trim())) throw new Error('O valor de TELEGRAM_TOKEN não tem o formato de um token (números, dois-pontos e letras, sem aspas nem espaços).');
  var r = f_bot_('getUpdates', {});
  if (!r.ok) throw new Error(r.permissao ? 'Falta a permissão do Google para se conectar a um serviço externo. Execute de novo e marque essa permissão.' : r.error_code ? 'O Telegram recusou o token (erro ' + r.error_code + '). Cole de novo o token mais recente do @BotFather.' : 'Não consegui falar com o Telegram. Tente de novo.');
  var chats = {};
  r.result.forEach(function (u) { if (u.message && u.message.chat.type === 'private') chats[u.message.chat.id] = u.message.chat; });
  var ids = Object.keys(chats);
  if (!ids.length) throw new Error('Mande um "oi" para o bot no Telegram e execute de novo.');
  if (ids.length > 1) throw new Error('Mais de uma pessoa escreveu para o bot. Crie a propriedade TELEGRAM_CHAT com o seu número: ' + ids.map(function (i) { return i + ' = ' + chats[i].first_name; }).join('; '));
  props.setProperty('TELEGRAM_CHAT', ids[0]);
  if (!f_telegram_('Tudo certo! Os avisos dos formulários do site vão chegar aqui.')) throw new Error('A mensagem de teste não saiu.');
  Logger.log('Telegram conectado à conversa de ' + chats[ids[0]].first_name + '.');
}

function f_bot_(metodo, dados) {
  var url = 'https://api.telegram.org/bot' + String(PropertiesService.getScriptProperties().getProperty('TELEGRAM_TOKEN')).trim() + '/' + metodo;
  try {
    return JSON.parse(UrlFetchApp.fetch(url, { method: 'post', contentType: 'application/json', payload: JSON.stringify(dados), muteHttpExceptions: true }).getContentText());
  } catch (erro) {
    return { ok: false, permissao: /permiss|authoriz|autoriz/i.test(String(erro)) }; // sem detalhes no registro: a mensagem do erro traz o token
  }
}

// Sem token ou conversa, não faz nada. Uma falha aqui nunca impede a gravação.
function f_telegram_(texto) {
  try {
    var props = PropertiesService.getScriptProperties(), chat = props.getProperty('TELEGRAM_CHAT');
    if (!chat || !props.getProperty('TELEGRAM_TOKEN')) return false;
    var r = f_bot_('sendMessage', { chat_id: chat, text: texto.slice(0, 4000), link_preview_options: { is_disabled: true } });
    if (!r.ok) console.error('O aviso no Telegram falhou.');
    return r.ok;
  } catch (erro) {
    console.error('O aviso no Telegram falhou.');
    return false;
  }
}

function f_avisarLivro_(p, saida) {
  if (p.site || !JSON.parse(saida.getContent()).ok) return;
  var cache = CacheService.getScriptCache(), chave = 'tg_' + String(p.id || '').slice(0, 40);
  if (p.id && cache.get(chave)) return; // reenvio da mesma resposta
  var c = function (k) { return f_limpar_(p[k], 500); };
  f_telegram_('Opinião sobre o livro: ' + (f_limpar_(p.nome, 120) || 'anônimo') + '\n\n' + f_linhas_([['Recomendaria', c('nota') === '' ? '' : c('nota') + ' de 10'], ['Quanto leu', c('lido')], ['Mais útil', c('melhor')], ['Incomodou', c('incomodo')], ['Dúvida', c('duvida')], ['Mudaria', c('critica')], ['O que ficou', c('ficou')]]));
  if (p.id) cache.put(chave, '1', 21600);
}

function f_linhas_(pares) { return pares.filter(function (x) { return x[1]; }).map(function (x) { return x[0] + ': ' + x[1]; }).join('\n'); }

function f_wa_(fone) { var d = fone.replace(/\D/g, ''); return d ? 'https://wa.me/' + (d.length <= 11 ? '55' + d : d) : ''; }

/* ---------- Funções internas ---------- */

function f_vazias_(n) { var a = []; while (a.length < n) a.push(''); return a; }
function f_soma_(a) { return a.reduce(function (s, x) { return s + x; }, 0); }

function f_respostas_(txt, n, max) {
  var a = String(txt || '').split(',').map(function (x) { return x === '' ? '' : Number(x); });
  if (a.length !== n) return null;
  return a.every(function (x) { return x === '' || (x % 1 === 0 && x >= 1 && x <= max); }) ? a : null;
}

// As respostas vão depois do #, parte do endereço que o navegador não envia a nenhum servidor.
function f_mapa_(pagina, r, nome) {
  return F_SITE + pagina + '#r=' + Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'yyyyMMdd') + '.' + r.map(function (x) { return x === '' ? '-' : x === 10 ? 'A' : x; }).join('') + '.' + encodeURIComponent(nome);
}

function f_aba_(def) {
  var plan = SpreadsheetApp.getActiveSpreadsheet();
  if (!plan) throw new Error('Abra o Apps Script pela planilha: Extensões > Apps Script.');
  var aba = plan.getSheetByName(def.aba) || plan.insertSheet(def.aba, plan.getNumSheets()), n = def.colunas.length;
  if (aba.getLastRow() === 0) {
    if (aba.getMaxColumns() < n) aba.insertColumnsAfter(aba.getMaxColumns(), n - aba.getMaxColumns());
    aba.getRange(1, 1, 1, n).setValues([def.colunas]).setFontWeight('bold').setBackground('#0d2135').setFontColor('#f3ead8').setWrap(true).setVerticalAlignment('middle');
    aba.setFrozenRows(1);
    aba.getRange('A2:A').setNumberFormat('dd/MM/yyyy HH:mm');
    aba.setColumnWidths(1, n, 120);
    def.largas.forEach(function (c) { aba.setColumnWidth(c, 380); });
    aba.getRange(2, 1, aba.getMaxRows() - 1, n).setWrap(true).setVerticalAlignment('top');
    aba.hideColumns(n);
  }
  return aba;
}

function f_limpar_(v, max) { return String(v == null ? '' : v).replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, ' ').trim().slice(0, max); }

// Texto que começa com = + - @ nunca vira fórmula.
function f_celula_(v) { return typeof v === 'string' && /^[=+\-@']/.test(v) ? "'" + v : v; }

function f_json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
