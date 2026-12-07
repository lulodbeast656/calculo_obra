// Calculadora de telhado: área inclinada, telhas e madeiramento.

export default {
  slug: 'telhado',
  titulo: 'Calculadora de telhado',
  resumo:
    'Calcule a área real do telhado, a quantidade de telhas e uma estimativa de caibros e ripas a partir da planta e da inclinação.',
  categoria: 'materiais',
  campos: [
    { id: 'larguraPlanta', rotulo: 'Largura da planta (m)', tipo: 'number', padrao: 8, min: 1, step: 0.1 },
    { id: 'comprimentoPlanta', rotulo: 'Comprimento da planta (m)', tipo: 'number', padrao: 12, min: 1, step: 0.1 },
    {
      id: 'inclinacao',
      rotulo: 'Inclinação (%)',
      tipo: 'number',
      padrao: 30,
      min: 1,
      max: 100,
      step: 1,
      dica: 'Telha cerâmica costuma pedir de 25% a 40%. Metálica, de 5% a 15%.'
    },
    { id: 'beiral', rotulo: 'Beiral (m)', tipo: 'number', padrao: 0.5, min: 0, step: 0.1 },
    {
      id: 'telha',
      rotulo: 'Tipo de telha',
      tipo: 'select',
      padrao: '16',
      opcoes: [
        { valor: '16', rotulo: 'Cerâmica colonial (16 por m²)' },
        { valor: '16f', rotulo: 'Cerâmica francesa (16 por m²)' },
        { valor: '10', rotulo: 'Concreto (10 por m²)' },
        { valor: '1.05', rotulo: 'Fibrocimento ou metálica (1,05 m² por chapa)' },
        { valor: '3.5', rotulo: 'Shingle (3,5 por m²)' }
      ]
    },
    { id: 'perda', rotulo: 'Perda (%)', tipo: 'number', padrao: 5, min: 0, max: 20, step: 1 },
    { id: 'caibrosM2', rotulo: 'Caibros (m por m²)', tipo: 'number', padrao: 1.5, min: 0, step: 0.1 },
    { id: 'ripasM2', rotulo: 'Ripas (m por m²)', tipo: 'number', padrao: 3, min: 0, step: 0.1 }
  ],
  calcular(v) {
    const telhasPorM2 = v.telha === '16f' ? 16 : parseFloat(v.telha);
    const angulo = Math.atan(v.inclinacao / 100);
    const cos = Math.cos(angulo);
    const larguraTotal = v.larguraPlanta + 2 * v.beiral;
    const comprimentoTotal = v.comprimentoPlanta + 2 * v.beiral;
    const areaPlanta = v.larguraPlanta * v.comprimentoPlanta;
    const areaTelhado = (larguraTotal * comprimentoTotal) / cos;
    const areaComPerda = areaTelhado * (1 + v.perda / 100);
    const telhas = Math.ceil(areaComPerda * telhasPorM2);
    const cumeeiras = Math.ceil(larguraTotal / 0.4);
    const caibros = areaComPerda * v.caibrosM2;
    const ripas = areaComPerda * v.ripasM2;
    return { telhasPorM2, areaPlanta, areaTelhado, areaComPerda, telhas, cumeeiras, caibros, ripas, larguraTotal };
  },
  formatar(v, r, fmt) {
    return {
      destaque: { rotulo: 'Telhas necessárias', valor: r.telhas + ' un.' },
      linhas: [
        { rotulo: 'Área da planta', valor: fmt(r.areaPlanta, 2) + ' m²' },
        { rotulo: 'Área real do telhado', valor: fmt(r.areaTelhado, 2) + ' m²' },
        { rotulo: 'Área com perda', valor: fmt(r.areaComPerda, 2) + ' m²' },
        { rotulo: 'Cumeeiras (estimativa)', valor: r.cumeeiras + ' un.' },
        { rotulo: 'Caibros', valor: fmt(r.caibros, 1) + ' m lineares' },
        { rotulo: 'Ripas', valor: fmt(r.ripas, 1) + ' m lineares' }
      ],
      memoria: [
        'Inclinação de ' + v.inclinacao + '% → ângulo de ' + fmt((Math.atan(v.inclinacao / 100) * 180) / Math.PI, 1) + '°',
        'Área com beiral = (' + fmt(r.larguraTotal, 2) + ' × ' + fmt(v.comprimentoPlanta + 2 * v.beiral, 2) + ') ÷ cos(ângulo) = ' + fmt(r.areaTelhado, 2) + ' m²',
        'Com perda de ' + v.perda + '% = ' + fmt(r.areaComPerda, 2) + ' m²',
        'Telhas = ' + fmt(r.areaComPerda, 2) + ' × ' + fmt(r.telhasPorM2, 2) + ' = ' + r.telhas + ' un.'
      ]
    };
  },
  tabela: {
    titulo: 'Inclinação e consumo por tipo de telha',
    colunas: ['Tipo de telha', 'Inclinação usual', 'Consumo por m²'],
    linhas: [
      ['Cerâmica colonial', '25% a 40%', 'cerca de 16 telhas'],
      ['Cerâmica francesa', '30% a 45%', 'cerca de 16 telhas'],
      ['Concreto', '20% a 35%', 'cerca de 10 telhas'],
      ['Fibrocimento / metálica', '5% a 15%', '1,05 m² de chapa'],
      ['Shingle', 'a partir de 20%', 'cerca de 3,5 folhas']
    ]
  },
  faq: [
    {
      q: 'Como converto inclinação em graus?',
      a: 'Inclinação de 30% equivale a cerca de 16,7°. A calculadora faz a conversão automaticamente: basta informar a porcentagem.'
    },
    {
      q: 'A área do telhado é maior que a da planta?',
      a: 'Sim, por dois motivos: o beiral e a inclinação. Um telhado de 30% de inclinação tem cerca de 4% a mais de área que a planta.'
    },
    {
      q: 'O madeiramento calculado é confiável?',
      a: 'É uma estimativa para telhados simples de duas águas. Vãos grandes, telhados de quatro águas e estruturas de madeira exigem projeto de um profissional.'
    }
  ],
  produtos: [
    { nome: 'Telha cerâmica', termo: 'telha ceramica colonial' },
    { nome: 'Cumeeira', termo: 'cumeeira telha' },
    { nome: 'Caibro e ripa', termo: 'caibro ripa madeira telhado' }
  ],
  aviso:
    'Estimativa para telhados simples. Estrutura de madeira, fixação e ventilação devem ser dimensionadas por profissional habilitado.',
  fontes: ['Catálogos de fabricantes de telhas', 'Prática de execução de telhados residenciais']
};
