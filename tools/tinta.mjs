// Calculadora de tinta.
// REGRA: as funções calcular() e formatar() são serializadas para o navegador.
// Não use nada fora delas (imports, constantes do módulo) — só os parâmetros.

export default {
  slug: 'tinta',
  titulo: 'Calculadora de tinta por m²',
  resumo:
    'Descubra quantos litros e quantas latas de tinta comprar para pintar um cômodo, descontando portas e janelas e considerando o teto.',
  categoria: 'materiais',
  campos: [
    { id: 'largura', rotulo: 'Largura do cômodo (m)', tipo: 'number', padrao: 4, min: 0.5, step: 0.1 },
    { id: 'comprimento', rotulo: 'Comprimento do cômodo (m)', tipo: 'number', padrao: 5, min: 0.5, step: 0.1 },
    { id: 'peDireito', rotulo: 'Pé-direito (m)', tipo: 'number', padrao: 2.7, min: 2, step: 0.05 },
    { id: 'portas', rotulo: 'Portas (unidades)', tipo: 'number', padrao: 1, min: 0, step: 1 },
    { id: 'janelas', rotulo: 'Janelas (unidades)', tipo: 'number', padrao: 1, min: 0, step: 1 },
    {
      id: 'teto',
      rotulo: 'Pintar o teto?',
      tipo: 'select',
      padrao: 'nao',
      opcoes: [
        { valor: 'nao', rotulo: 'Não' },
        { valor: 'sim', rotulo: 'Sim' }
      ]
    },
    { id: 'demaos', rotulo: 'Número de demãos', tipo: 'number', padrao: 2, min: 1, max: 5, step: 1 },
    {
      id: 'rendimento',
      rotulo: 'Rendimento da tinta (m² por litro, por demão)',
      tipo: 'number',
      padrao: 10,
      min: 1,
      step: 0.5,
      dica: 'Confira no rótulo da lata. Tintas comuns rendem de 8 a 12 m²/L por demão.'
    }
  ],
  calcular(v) {
    const areaParedes = 2 * (v.largura + v.comprimento) * v.peDireito;
    const desconto = v.portas * 1.89 + v.janelas * 1.2;
    const areaParedesLiquida = Math.max(0, areaParedes - desconto);
    const areaTeto = v.teto === 'sim' ? v.largura * v.comprimento : 0;
    const areaTotal = areaParedesLiquida + areaTeto;
    const litros = (areaTotal * v.demaos) / v.rendimento;
    const litrosComMargem = litros * 1.1;
    return { areaParedes, desconto, areaParedesLiquida, areaTeto, areaTotal, litros, litrosComMargem };
  },
  formatar(v, r, fmt) {
    let resto = r.litrosComMargem;
    const n18 = Math.floor(resto / 18);
    resto -= n18 * 18;
    const n36 = Math.floor(resto / 3.6);
    resto -= n36 * 3.6;
    const n09 = Math.ceil(resto / 0.9);
    const partes = [];
    if (n18 > 0) partes.push(n18 + ' lata(s) de 18 L');
    if (n36 > 0) partes.push(n36 + ' lata(s) de 3,6 L');
    if (n09 > 0) partes.push(n09 + ' lata(s) de 0,9 L');
    return {
      destaque: { rotulo: 'Tinta necessária (com 10% de margem)', valor: fmt(r.litrosComMargem, 1) + ' L' },
      linhas: [
        { rotulo: 'Área de parede a pintar', valor: fmt(r.areaParedesLiquida, 2) + ' m²' },
        { rotulo: 'Área de teto', valor: fmt(r.areaTeto, 2) + ' m²' },
        { rotulo: 'Área total', valor: fmt(r.areaTotal, 2) + ' m²' },
        { rotulo: 'Consumo sem margem', valor: fmt(r.litros, 1) + ' L' },
        { rotulo: 'Compra sugerida', valor: partes.join(' + ') || '—' },
        { rotulo: 'Só lata de 18 L', valor: Math.ceil(r.litrosComMargem / 18) + ' lata(s)' },
        { rotulo: 'Só galão de 3,6 L', valor: Math.ceil(r.litrosComMargem / 3.6) + ' galão(ões)' }
      ],
      memoria: [
        'Perímetro = 2 × (' + fmt(v.largura, 2) + ' + ' + fmt(v.comprimento, 2) + ') = ' + fmt(2 * (v.largura + v.comprimento), 2) + ' m',
        'Área de parede = perímetro × pé-direito = ' + fmt(r.areaParedes, 2) + ' m²',
        'Desconto de aberturas = ' + v.portas + ' porta(s) × 1,89 m² + ' + v.janelas + ' janela(s) × 1,20 m² = ' + fmt(r.desconto, 2) + ' m²',
        'Área total = ' + fmt(r.areaTotal, 2) + ' m²',
        'Litros = área × demãos ÷ rendimento = ' + fmt(r.areaTotal, 2) + ' × ' + v.demaos + ' ÷ ' + fmt(v.rendimento, 1) + ' = ' + fmt(r.litros, 1) + ' L',
        'Com 10% de margem = ' + fmt(r.litrosComMargem, 1) + ' L'
      ]
    };
  },
  tabela: {
    titulo: 'Rendimento de referência por tipo de tinta',
    colunas: ['Tipo de tinta', 'Rendimento por demão', 'Lata de 18 L cobre (2 demãos)'],
    linhas: [
      ['Econômica', '8 m²/L', 'cerca de 72 m²'],
      ['Standard', '10 m²/L', 'cerca de 90 m²'],
      ['Premium', '12 m²/L', 'cerca de 108 m²']
    ]
  },
  faq: [
    {
      q: 'Quantas demãos devo considerar?',
      a: 'Duas demãos é o padrão para parede nova ou troca de cor forte. Para retoque sobre a mesma cor, uma demão costuma bastar.'
    },
    {
      q: 'Por que a calculadora soma 10% de margem?',
      a: 'Para cobrir desperdício de rolo, recortes e a diferença entre o rendimento de catálogo e o rendimento real em parede porosa.'
    },
    {
      q: 'Preciso de fundo preparador?',
      a: 'Em parede nova, reboco recente ou quando a tinta anterior está esfarelando, sim. O fundo não entra nesta conta: compre uma lata separada.'
    },
    {
      q: 'A área da porta e da janela é descontada?',
      a: 'Sim. Consideramos 1,89 m² por porta (0,90 × 2,10) e 1,20 m² por janela (1,20 × 1,00). Se as suas forem maiores, informe o valor real na mão.'
    }
  ],
  produtos: [
    { nome: 'Tinta látex para parede', termo: 'tinta latex parede 18l' },
    { nome: 'Rolo e bandeja de pintura', termo: 'kit rolo pintura bandeja' },
    { nome: 'Fita crepe e lixa', termo: 'fita crepe lixa pintura' }
  ],
  aviso:
    'O rendimento muda conforme a marca, a cor e a porosidade da parede. Confira sempre o rótulo do produto antes de comprar.',
  fontes: ['Rótulos de fabricantes de tinta', 'Prática de mercado de pintura residencial']
};
