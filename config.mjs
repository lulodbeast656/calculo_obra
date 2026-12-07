// Configuração central do site. Troque aqui antes de publicar.

export const site = {
  nome: 'Calcula Obra',
  slogan: 'Calculadoras de obra e reforma, com dados oficiais',
  // URL final do site (sem barra no fim). Usada em canonical, sitemap e links.
  url: process.env.SITE_URL || 'https://calcula-obra.pages.dev',
  // Subpasta quando o site é publicado em um repositório de projeto do GitHub Pages
  // (ex.: '/calc-obra' para https://seuusuario.github.io/calc-obra/). Vazio para domínio raiz.
  base: process.env.SITE_BASE || '',
  email: 'contato@calculaobra.com.br',
  // Token do Google Search Console (método "tag HTML"). Preencha com o valor que
  // o Google informar em search.google.com/search-console → Verificar propriedade.
  googleVerificacao: process.env.GOOGLE_VERIFICACAO || '',
  // ID de editor do Google AdSense (formato ca-pub-0000000000000000).
  adsenseId: process.env.ADSENSE_ID || '',
  ufPadrao: 'SP',
  // Ano de referência exibido nos títulos das páginas de dados.
  ano: 2026
};

// Programas de afiliados.
// amazonTag: preencha com a sua tag do Amazon Associados (ex.: 'calculaobra-20').
// Sem a tag os links funcionam, mas não geram comissão.
export const afiliados = {
  amazonTag: 'lulodbeast656-20',
  // Mercado Livre e Shopee exigem link gerado no painel do afiliado.
  // Use {termo} como marcação do produto; o link de busca abaixo serve só como fallback.
  mlModelo: 'https://lista.mercadolivre.com.br/{termo}',
  shopeeModelo: 'https://shopee.com.br/search?keyword={termo}',
  // Texto obrigatório de identificação de publicidade (CONAR / Portaria SENACON 3/2026).
  aviso:
    'Esta página contém links de parceria. Se você comprar por eles, podemos receber uma comissão, sem custo extra para você.',
  // Declaração exigida pelo Acordo Operacional do Programa de Associados Amazon.
  avisoAmazon: 'Como associado da Amazon, ganho comissões de compras qualificadas.'
};

export const categorias = {
  materiais: { nome: 'Materiais', descricao: 'Quantidade de tinta, piso, drywall, blocos, argamassa, concreto e telhas.' },
  instalacoes: { nome: 'Instalações', descricao: 'Ar-condicionado e iluminação: dimensionamento rápido.' },
  custos: { nome: 'Custos', descricao: 'Custo de construção por m² com base no SINAPI/IBGE.' }
};
