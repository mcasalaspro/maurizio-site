/* ÚNICO LUGAR para mudar preços, links de compra e o endereço do formulário.
   Vale para o site principal e para as páginas do livro, dos ebooks e do Jogo dos Hábitos.
   - preco: aparece em todos os lugares onde o produto mostra o preço.
   - link: destino de todos os botões de compra daquele produto.
     Enquanto o checkout não existir, deixe "#": o botão aparece, mas não leva a lugar nenhum.
   - emBreve: true mostra a tarja "Em breve" na capa e troca o botão de compra por "Em breve"
     (assets/js/em-breve.js). Quando o produto ficar pronto, apague o emBreve.
   - formulariosEndpoint: endereço da planilha Feedback_Livro, usado pelos formulários de terapia,
     Roda da Vida e pensamentos automáticos (apps-script/Formularios.gs).
   - formEndpoint: endereço do Apps Script (passo 3 do README), terminando em /exec. */
window.SITE_CONFIG = {
  formEndpoint: "",
  formulariosEndpoint: "https://script.google.com/macros/s/AKfycbyy9p3yn6ekAeg92Nm95y0d3eBpXPBjUih1VRSMOR-nPTTLJA-A-pB2Rm_byEUD5qKIaQ/exec",

  produtos: {
    "educando-alem-do-diagnostico": { preco: "R$ 79,90", link: "#" },
    "menos-tela-mais-familia":      { preco: "R$ 29,90", link: "#" },
    "guia-de-estilos-parentais":    { preco: "R$ 29,90", link: "#", emBreve: true },
    "controle-e-autocontrole":      { preco: "R$ 29,90", link: "#", emBreve: true },
    "habitos-e-virtudes":           { preco: "R$ 29,90", link: "#", emBreve: true },
    "casal-em-sintonia":            { preco: "R$ 29,90", link: "#", emBreve: true },
    "o-primeiro-celular":           { preco: "R$ 29,90", link: "#", emBreve: true },
    "combo-ebooks":                 { preco: "R$ 99,90", link: "#" },
    "jogo-dos-habitos-amazon":      { preco: "", link: "https://amzn.to/3TUBsKi" },
    "jogo-dos-habitos-literare":    { preco: "R$ 86,90", link: "https://loja.literarebooks.com.br/infanto-juvenil/jogo-dos-habitos" }
  }
};
