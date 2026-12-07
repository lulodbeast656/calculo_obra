// Calculadora de piso e revestimento.

export default {
  slug: 'piso',
  titulo: 'Calculadora de piso por m²',
  resumo:
    'Calcule quantas peças e caixas de piso ou porcelanato comprar, com perda de assentamento, argamassa e rejunte.',
  categoria: 'materiais',
  campos: [
    { id: 'largura', rotulo: 'Largura da área (m)', tipo: 'number', padrao: 4, min: 0.5, step: 0.1 },
    { id: 'comprimento', rotulo: 'Comprimento da área (m)', tipo: 'number', padrao: 5, min: 0.5, step: 0.1 },
    { id: 'pecaLargura', rotulo: 'Largura da peça (cm)', tipo: 'number', padrao: 60, min: 5, step: 1 },
    { id: 'pecaComprimento', rotulo: 'Comprimento da peça (cm)', tipo: 'number', padrao: 60, min: 5, step: 1 },
    {
      id: 'perda',
      rotulo: 'Perda de assentamento (%)',
      tipo: 'number',
      padrao: 10,
      min: 0,
      max: 30,
      step: 1,
      dica: '10% para assentamento reto; 15% a 20% para paginação diagonal ou recortes.'
    },
    { id: 'pecasPorCaixa', rotulo: 'Peças por caixa', tipo: 'number', padrao: 3, min: 1, step: 1, dica: 'Vem na embalagem do produto.' },
    { id: 'rodape', rotulo: 'Rodapé a instalar (m)', tipo: 'number', padrao: 0, min: 0, step: 0.5 },
    { id: 'argamassaKgM2', rotulo: 'Argamassa (kg por m²)', tipo: 'number', padrao: 4, min: 1, step: 0.5, dica: 'Média de 3 a 5 kg/m² para piso interno.' },
    { id: 'rejunteKgM2', rotulo: 'Rejunte (kg por m²)', tipo: 'number', padrao: 0.35, min: 0, step: 0.05, dica: 'Varia com a largura da junta.' }
  ],
  calcular(v) {
    const area = v.largura * v.comprimento;
    const areaComPerda = area * (1 + v.perda / 100);
    const areaPeca = (v.pecaLargura / 100) * (v.pecaComprimento / 100);
    const pecasPiso = Math.ceil(areaComPerda / areaPeca);
    const pecasRodape = v.rodape > 0 ? Math.ceil((v.rodape * (1 + v.perda / 100)) / (v.pecaComprimento / 100)) : 0;
    const pecas = pecasPiso + pecasRodape;
    const caixas = Math.ceil(pecas / v.pecasPorCaixa);
    const argamassa = areaComPerda * v.argamassaKgM2;
    const rejunte = areaComPerda * v.rejunteKgM2;
    return { area, areaComPerda, areaPeca, pecasPiso, pecasRodape, pecas, caixas, argamassa, rejunte };
  },
  formatar(v, r, fmt) {
    return {
      destaque: { rotulo: 'Caixas necessárias', valor: r.caixas + ' caixa(s)' },
      linhas: [
        { rotulo: 'Área do ambiente', valor: fmt(r.area, 2) + ' m²' },
        { rotulo: 'Área com perda', valor: fmt(r.areaComPerda, 2) + ' m²' },
        { rotulo: 'Peças de piso', valor: r.pecasPiso + ' un.' },
        { rotulo: 'Peças para rodapé', valor: r.pecasRodape + ' un.' },
        { rotulo: 'Total de peças', valor: r.pecas + ' un.' },
        { rotulo: 'Argamassa', valor: fmt(r.argamassa, 1) + ' kg (' + Math.ceil(r.argamassa / 20) + ' saco(s) de 20 kg)' },
        { rotulo: 'Rejunte', valor: fmt(r.rejunte, 2) + ' kg' }
      ],
      memoria: [
        'Área = ' + fmt(v.largura, 2) + ' × ' + fmt(v.comprimento, 2) + ' = ' + fmt(r.area, 2) + ' m²',
        'Área com perda de ' + v.perda + '% = ' + fmt(r.areaComPerda, 2) + ' m²',
        'Área de cada peça = ' + fmt(v.pecaLargura / 100, 2) + ' × ' + fmt(v.pecaComprimento / 100, 2) + ' = ' + fmt(r.areaPeca, 3) + ' m²',
        'Peças de piso = ' + fmt(r.areaComPerda, 2) + ' ÷ ' + fmt(r.areaPeca, 3) + ' = ' + r.pecasPiso + ' un.',
        'Caixas = ' + r.pecas + ' peças ÷ ' + v.pecasPorCaixa + ' = ' + r.caixas + ' caixa(s)'
      ]
    };
  },
  tabela: {
    titulo: 'Formatos mais vendidos e peças por m²',
    colunas: ['Formato', 'Peças por m²', 'Observação'],
    linhas: [
      ['45 × 45 cm', 'cerca de 5', 'piso cerâmico simples'],
      ['60 × 60 cm', 'cerca de 3', 'porcelanato mais comum'],
      ['80 × 80 cm', 'cerca de 2', 'ambientes amplos'],
      ['20 × 120 cm', 'cerca de 5', 'paginação em régua, mais perda']
    ]
  },
  faq: [
    {
      q: 'Qual perda devo usar?',
      a: '10% para assentamento reto em ambiente retangular. Use 15% a 20% quando houver paginação diagonal, muitos recortes ou peça de formato alongado.'
    },
    {
      q: 'Comprar da mesma lote importa?',
      a: 'Sim. Peças de lotes diferentes podem ter diferença de tonalidade. Compre tudo de uma vez e guarde uma caixa sobrando para futuros reparos.'
    },
    {
      q: 'O rodapé entra na conta da argamassa?',
      a: 'Não. A argamassa é calculada só sobre a área de piso. O rodapé é contado em peças, porque normalmente é cortado da própria peça.'
    }
  ],
  produtos: [
    { nome: 'Porcelanato 60×60', termo: 'porcelanato 60x60' },
    { nome: 'Argamassa para piso', termo: 'argamassa assentamento piso 20kg' },
    { nome: 'Rejunte', termo: 'rejunte piso' }
  ],
  aviso:
    'Os consumos de argamassa e rejunte são médias. O valor correto depende da peça, da junta e do fabricante: confira a ficha técnica.',
  fontes: ['Fichas técnicas de fabricantes de revestimento', 'Prática de assentamento residencial']
};
