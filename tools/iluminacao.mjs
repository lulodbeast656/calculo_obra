// Calculadora de iluminação: método dos lumens.

export default {
  slug: 'iluminacao',
  titulo: 'Calculadora de iluminação',
  resumo:
    'Calcule quantas lâmpadas e quantos lúmens são necessários para iluminar um ambiente com o nível recomendado.',
  categoria: 'instalacoes',
  campos: [
    { id: 'largura', rotulo: 'Largura do ambiente (m)', tipo: 'number', padrao: 4, min: 1, step: 0.1 },
    { id: 'comprimento', rotulo: 'Comprimento do ambiente (m)', tipo: 'number', padrao: 5, min: 1, step: 0.1 },
    {
      id: 'ambiente',
      rotulo: 'Tipo de ambiente',
      tipo: 'select',
      padrao: '150',
      opcoes: [
        { valor: '150', rotulo: 'Sala de estar (150 lux)' },
        { valor: '150q', rotulo: 'Quarto (150 lux)' },
        { valor: '300', rotulo: 'Cozinha (300 lux)' },
        { valor: '300b', rotulo: 'Banheiro (300 lux)' },
        { valor: '500', rotulo: 'Escritório ou loja (500 lux)' },
        { valor: '100', rotulo: 'Corredor ou garagem (100 lux)' }
      ]
    },
    { id: 'fluxoLampada', rotulo: 'Fluxo de cada lâmpada (lúmens)', tipo: 'number', padrao: 800, min: 50, step: 50, dica: 'Lâmpada LED de 9 W tem cerca de 800 lúmens.' },
    { id: 'perda', rotulo: 'Margem de segurança (%)', tipo: 'number', padrao: 20, min: 0, max: 50, step: 5, dica: 'Cobre reflexão das paredes, móveis e depreciação da lâmpada.' }
  ],
  calcular(v) {
    const lux = v.ambiente === '150q' ? 150 : v.ambiente === '300b' ? 300 : parseFloat(v.ambiente);
    const area = v.largura * v.comprimento;
    const lumensNecessarios = area * lux * (1 + v.perda / 100);
    const lampadas = Math.ceil(lumensNecessarios / v.fluxoLampada);
    const potenciaWatts = lumensNecessarios / 90;
    return { lux, area, lumensNecessarios, lampadas, potenciaWatts };
  },
  formatar(v, r, fmt) {
    return {
      destaque: { rotulo: 'Lâmpadas necessárias', valor: r.lampadas + ' unidade(s)' },
      linhas: [
        { rotulo: 'Área do ambiente', valor: fmt(r.area, 2) + ' m²' },
        { rotulo: 'Nível recomendado', valor: fmt(r.lux, 0) + ' lux' },
        { rotulo: 'Fluxo total necessário', valor: fmt(r.lumensNecessarios, 0) + ' lúmens' },
        { rotulo: 'Fluxo de cada lâmpada', valor: fmt(v.fluxoLampada, 0) + ' lúmens' },
        { rotulo: 'Potência total estimada (LED)', valor: fmt(r.potenciaWatts, 0) + ' W' }
      ],
      memoria: [
        'Área = ' + fmt(v.largura, 2) + ' × ' + fmt(v.comprimento, 2) + ' = ' + fmt(r.area, 2) + ' m²',
        'Lúmens = ' + fmt(r.area, 2) + ' m² × ' + fmt(r.lux, 0) + ' lux = ' + fmt(r.area * r.lux, 0) + ' lúmens',
        'Com margem de ' + v.perda + '% = ' + fmt(r.lumensNecessarios, 0) + ' lúmens',
        'Lâmpadas = ' + fmt(r.lumensNecessarios, 0) + ' ÷ ' + fmt(v.fluxoLampada, 0) + ' = ' + r.lampadas + ' unidade(s)'
      ]
    };
  },
  tabela: {
    titulo: 'Níveis de iluminância recomendados',
    colunas: ['Ambiente', 'Lux recomendados', 'Observação'],
    linhas: [
      ['Sala de estar', '100 a 200', 'luz geral difusa'],
      ['Quarto', '100 a 150', 'luz geral + leitura'],
      ['Cozinha', '300', 'bancada e preparo'],
      ['Banheiro', '200 a 300', 'espelho com luz frontal'],
      ['Escritório', '500', 'leitura e tela'],
      ['Corredor / garagem', '75 a 150', 'circulação']
    ]
  },
  faq: [
    {
      q: 'O que é lux?',
      a: 'É a quantidade de luz que chega em um metro quadrado. Um ambiente de 20 m² com 150 lux precisa de 3.000 lúmens no total.'
    },
    {
      q: 'Lúmens ou watts?',
      a: 'Para iluminar, o que importa é o fluxo luminoso em lúmens. Os watts indicam consumo. Uma LED de 9 W (800 lm) equivale a uma incandescente de 60 W.'
    },
    {
      q: 'Preciso de quantos pontos de luz?',
      a: 'O número de lâmpadas calculado pode ser distribuído em menos pontos usando lâmpadas mais fortes, ou em mais pontos usando lâmpadas mais fracas. Evite deixar o ambiente com uma única fonte muito forte.'
    }
  ],
  produtos: [
    { nome: 'Lâmpada LED 9 W', termo: 'lampada led 9w bivolt' },
    { nome: 'Luminária de teto', termo: 'luminaria teto plafon led' }
  ],
  aviso:
    'Cálculo pelo método dos lumens, sem considerar o pé-direito e a refletância das superfícies. Para projetos de iluminação, consulte um profissional.',
  fontes: ['Recomendações de iluminância para ambientes internos', 'Catálogos de fabricantes de lâmpadas LED']
};
