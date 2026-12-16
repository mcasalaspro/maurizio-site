/**
 * Formulário de contato do site Maurizio Casalaspro.
 *
 * O que faz: cada envio do site vira uma linha na planilha (aba "Contatos")
 * e você recebe um e-mail com os dados e um link direto para o WhatsApp da pessoa.
 *
 * Como instalar: veja o passo 3 do README.md.
 * Depois de alterar este código, publique uma NOVA VERSÃO:
 * Implantar > Gerenciar implantações > lápis (editar) > Versão: Nova versão > Implantar.
 */

var CONFIG = {
  ABA: 'Contatos',
  // Deixe vazio para receber no e-mail da conta Google dona da planilha,
  // ou escreva outro endereço entre as aspas.
  EMAIL_AVISO: '',
  // Envios feitos em menos tempo que isso (desde que a página abriu) são tratados como robô.
  TEMPO_MINIMO_MS: 3000,
  // Bloqueia envios repetidos do mesmo telefone por este número de minutos.
  BLOQUEIO_REPETIDO_MIN: 10,
  // Mesmo texto da caixa de autorização do site (fica registrado na planilha).
  TEXTO_CONSENTIMENTO: 'Autorizo o uso destes dados para que Maurizio Casalaspro entre em contato comigo sobre o atendimento.',
  // Usado pela função opcional apagarContatosAntigos().
  MESES_GUARDAR: 24
};

var CABECALHO = [
  'Recebido em', 'Nome', 'Telefone', 'O que procura', 'Tipo de atendimento',
  'Como conheceu', 'Quem indicou', 'Consentimento', 'Página'
];

/** Recebe os envios do site. */
function doPost(e) {
  var p = (e && e.parameter) || {};

  // Armadilha para robôs: o campo "site" fica escondido para pessoas.
  if (p.site) return resposta_(true);
  // Preenchido rápido demais: provavelmente robô.
  if (Number(p.t || 0) < CONFIG.TEMPO_MINIMO_MS) return resposta_(true);

  var dados = {
    nome: limpar_(p.nome, 120),
    telefone: limpar_(p.telefone, 30),
    area: limpar_(p.area, 80),
    tipo: limpar_(p.tipo, 40),
    origem: limpar_(p.origem, 60),
    indicacao: limpar_(p.indicacao, 120),
    pagina: limpar_(p.pagina, 300)
  };
  var digitos = dados.telefone.replace(/\D/g, '');

  if (!dados.nome || !dados.area || !dados.origem) {
    return resposta_(false, 'Preencha nome, o que você procura e como me conheceu.');
  }
  if (digitos.length < 10 || digitos.length > 15) {
    return resposta_(false, 'Confira o telefone: use DDD e número, por exemplo (11) 90000-0000.');
  }
  if (p.consentimento !== 'sim') {
    return resposta_(false, 'Para eu entrar em contato, marque a autorização de uso dos dados.');
  }

  // Evita linhas duplicadas quando a pessoa clica várias vezes.
  var cache = CacheService.getScriptCache();
  var chave = 'tel_' + digitos;
  if (cache.get(chave)) return resposta_(true);
  cache.put(chave, '1', CONFIG.BLOQUEIO_REPETIDO_MIN * 60);

  var agora = new Date();
  var trava = LockService.getScriptLock();
  trava.waitLock(10000);
  try {
    obterAba_().appendRow([
      agora,
      protegerCelula_(dados.nome),
      protegerCelula_(dados.telefone),
      protegerCelula_(dados.area),
      protegerCelula_(dados.tipo || '—'),
      protegerCelula_(dados.origem),
      protegerCelula_(dados.indicacao || '—'),
      'Sim: ' + CONFIG.TEXTO_CONSENTIMENTO,
      protegerCelula_(dados.pagina)
    ]);
  } finally {
    trava.releaseLock();
  }

  try {
    enviarAviso_(dados, digitos, agora);
  } catch (erro) {
    // O contato já está salvo na planilha; o e-mail é só um aviso.
    console.error('Falha ao enviar o e-mail de aviso: ' + erro);
  }

  return resposta_(true);
}

/** Abrir o endereço do App da Web no navegador mostra esta mensagem (teste rápido). */
function doGet() {
  return ContentService.createTextOutput('Formulário do site ativo.');
}

/**
 * Rode UMA VEZ pelo editor (botão Executar) antes de publicar.
 * Cria a aba "Contatos" com o cabeçalho e pede as autorizações do Google.
 */
function configurar() {
  var planilha = SpreadsheetApp.getActiveSpreadsheet();
  PropertiesService.getScriptProperties().setProperty('PLANILHA_ID', planilha.getId());
  obterAba_();
  var cota = MailApp.getRemainingDailyQuota();
  Logger.log('Tudo pronto. Aba "' + CONFIG.ABA + '" criada. E-mails de aviso disponíveis hoje: ' + cota);
}

/**
 * OPCIONAL (LGPD): apaga contatos com mais de CONFIG.MESES_GUARDAR meses.
 * Para rodar sozinho todo mês: Acionadores (ícone de relógio) > Adicionar acionador >
 * função apagarContatosAntigos > Baseado no tempo > Temporizador mensal.
 */
function apagarContatosAntigos() {
  var aba = obterAba_();
  var limite = new Date();
  limite.setMonth(limite.getMonth() - CONFIG.MESES_GUARDAR);
  var ultima = aba.getLastRow();
  if (ultima < 2) return;
  var datas = aba.getRange(2, 1, ultima - 1, 1).getValues();
  for (var i = datas.length - 1; i >= 0; i--) {
    var data = datas[i][0];
    if (data instanceof Date && data < limite) aba.deleteRow(i + 2);
  }
}

/* ---------- Funções internas ---------- */

function obterAba_() {
  var id = PropertiesService.getScriptProperties().getProperty('PLANILHA_ID');
  var planilha = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
  var aba = planilha.getSheetByName(CONFIG.ABA) || planilha.insertSheet(CONFIG.ABA);
  if (aba.getLastRow() === 0) {
    aba.appendRow(CABECALHO);
    aba.setFrozenRows(1);
    aba.getRange(1, 1, 1, CABECALHO.length).setFontWeight('bold');
    aba.getRange('A:A').setNumberFormat('dd/MM/yyyy HH:mm');
  }
  return aba;
}

function enviarAviso_(dados, digitos, quando) {
  var para = CONFIG.EMAIL_AVISO || Session.getEffectiveUser().getEmail();
  var numeroWhats = digitos.length <= 11 ? '55' + digitos : digitos;
  var linkWhats = 'https://wa.me/' + numeroWhats;
  var data = Utilities.formatDate(quando, 'America/Sao_Paulo', 'dd/MM/yyyy HH:mm');

  var linhas = [
    ['Nome', dados.nome],
    ['Telefone', dados.telefone],
    ['O que procura', dados.area],
    ['Tipo de atendimento', dados.tipo || '—'],
    ['Como conheceu', dados.origem],
    ['Quem indicou', dados.indicacao || '—'],
    ['Recebido em', data]
  ];

  var texto = 'Novo contato pelo site\n\n' +
    linhas.map(function (l) { return l[0] + ': ' + l[1]; }).join('\n') +
    '\n\nResponder no WhatsApp: ' + linkWhats;

  var html = '<div style="font-family:Arial,sans-serif;font-size:15px;color:#111">' +
    '<h2 style="margin:0 0 16px">Novo contato pelo site</h2>' +
    '<table cellpadding="6" style="border-collapse:collapse">' +
    linhas.map(function (l) {
      return '<tr><td style="color:#5E4A3C"><b>' + escapar_(l[0]) + '</b></td><td>' + escapar_(l[1]) + '</td></tr>';
    }).join('') +
    '</table>' +
    '<p style="margin-top:20px"><a href="' + linkWhats + '" style="background:#E8B04B;color:#000;padding:12px 20px;border-radius:999px;text-decoration:none;font-weight:bold">Responder no WhatsApp</a></p>' +
    '</div>';

  MailApp.sendEmail({
    to: para,
    subject: 'Novo contato pelo site: ' + dados.nome + ' (' + dados.area + ')',
    body: texto,
    htmlBody: html,
    name: 'Site Maurizio Casalaspro'
  });
}

function resposta_(ok, mensagem) {
  return ContentService
    .createTextOutput(JSON.stringify({ ok: ok, mensagem: mensagem || '' }))
    .setMimeType(ContentService.MimeType.JSON);
}

function limpar_(valor, maximo) {
  return String(valor || '').replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, maximo);
}

/* Impede que um texto começando com = + - @ vire fórmula na planilha. */
function protegerCelula_(valor) {
  return /^[=+\-@]/.test(valor) ? "'" + valor : valor;
}

function escapar_(valor) {
  return String(valor)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
