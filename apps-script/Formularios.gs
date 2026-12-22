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
 * 4. Implantar > Gerenciar implantações > lápis > Versão: Nova versão > Implantar.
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
  if (!p.form) return doPostLivro(e); // formulário do livro, sem mudança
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
  return { valores: [nome, f_limpar_(p.fone, 30), '', geral, res].concat(pct, r, ['Sim']), mapa: mapa, assunto: 'Roda da Vida: ' + nome, aviso: nome + ' respondeu a Roda da Vida. O mapa está na planilha, aba Roda da Vida.' };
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
    assunto: parou ? 'URGENTE: ' + nome + ' parou o questionário e pediu contato' : 'Pensamentos automáticos: ' + nome,
    aviso: parou ? 'A pessoa tocou em "Não estou bem, quero parar" e pediu para avisar você. Ela viu os telefones de emergência.\n\nNome: ' + nome + '\nWhatsApp: ' + fone : nome + ' respondeu o questionário. O resultado está na planilha, aba Pensamentos.'
  };
}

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
