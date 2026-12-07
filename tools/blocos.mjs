// Calculadora de blocos de alvenaria.

export default {
  slug: 'blocos',
  titulo: 'Calculadora de blocos por m²',
  resumo:
    'Calcule quantos blocos e quanto de argamassa comprar para levantar uma parede de alvenaria.',
  categoria: 'materiais',
  campos: [
    { id: 'comprimento', rotulo: 'Comprimento da parede (m)', tipo: 'number', padrao: 6, min: 0.5, step: 0.1 },
    { id: 'altura', rotulo: 'Altura da parede (m)', tipo: 'number', padrao: 2.7, min: 0.5, step: 0.05 },
    {
      id: 'tipoBloco',
      rotulo: 'Tipo de bloco',
      tipo: 'select',
      padrao: '12.5',
      opcoes: [
        { valor: '12.5', rotulo: '9 × 19 × 39 cm (12,5 por m²)' },
        { valor: '12.5b', rotulo: '14 × 19 × 39 cm (12,5 por m²)' },
        { valor: '12.5c', rotulo: '19 × 19 × 39 cm (12,5 por m²)' },
        { valor: '25', rotulo: '19 × 19 × 19 cm (25 por m²)' }
      ]
    },
    { id: 'perda', rotulo: 'Perda (%)', tipo: 'number', padrao: 5, min: 0, max: 20, step: 1 },
    {
      id: 'argamassaKgM2',
      rotulo: 'Argamassa de assentamento (kg por m²)',
      tipo: 'number',
      padrao: 18,
      min: 5,
      step: 1,
      dica: 'Média de 15 a 20 kg/m² para blocos de 19 cm de altura com junta de 1 cm.'
    }
  ],
  calcular(v) {
    const blocosPorM2 = v.tipoBloco === '12.5b' || v.tipoBloco === '12.5c' ? 12.5 : parseFloat(v.tipoBloco);
    const area = v.comprimento * v.altura;
    const areaComPerda = area * (1 + v.perda / 100);
    const blocos = Math.ceil(areaComPerda * blocosPorM2);
    const argamassa = areaComPerda * v.argamassaKgM2;
    const sacos = Math.ceil(argamassa / 50);
    return { blocosPorM2, area, areaComPerda, blocos, argamassa, sacos };
  },
  formatar(v, r, fmt) {
    return {
      destaque: { rotulo: 'Blocos necessários', valor: r.blocos + ' un.' },
      linhas: [
        { rotulo: 'Área da parede', valor: fmt(r.area, 2) + ' m²' },
        { rotulo: 'Área com perda', valor: fmt(r.areaComPerda, 2) + ' m²' },
        { rotulo: 'Blocos por m²', valor: fmt(r.blocosPorM2, 1) + ' un./m²' },
        { rotulo: 'Argamassa', valor: fmt(r.argamassa, 0) + ' kg' },
        { rotulo: 'Sacos de 50 kg', valor: r.sacos + ' saco(s)' }
      ],
      memoria: [
        'Área = ' + fmt(v.comprimento, 2) + ' × ' + fmt(v.altura, 2) + ' = ' + fmt(r.area, 2) + ' m²',
        'Com perda de ' + v.perda + '% = ' + fmt(r.areaComPerda, 2) + ' m²',
        'Blocos = ' + fmt(r.areaComPerda, 2) + ' × ' + fmt(r.blocosPorM2, 1) + ' = ' + r.blocos + ' un.',
        'Argamassa = ' + fmt(r.areaComPerda, 2) + ' × ' + fmt(v.argamassaKgM2, 0) + ' kg/m² = ' + fmt(r.argamassa, 0) + ' kg'
      ]
    };
  },
  tabela: {
    titulo: 'Blocos por m² e consumo de argamassa',
    colunas: ['Bloco', 'Unidades por m²', 'Argamassa por m²'],
    linhas: [
      ['9 × 19 × 39 cm', '12,5', 'cerca de 14 kg'],
      ['14 × 19 × 39 cm', '12,5', 'cerca de 18 kg'],
      ['19 × 19 × 39 cm', '12,5', 'cerca de 24 kg'],
      ['19 × 19 × 19 cm', '25', 'cerca de 20 kg']
    ]
  },
  faq: [
    {
      q: 'Por que 12,5 blocos por m²?',
      a: 'Um bloco de 19 × 39 cm com junta de 1 cm ocupa 20 × 40 cm, ou seja, 0,08 m². Dividindo 1 m² por 0,08 m², chega-se a 12,5 blocos.'
    },
    {
      q: 'Os vãos de portas e janelas entram na conta?',
      a: 'Não. Informe o comprimento total da parede e desconte depois os vãos, ou calcule a parede em trechos separados.'
    },
    {
      q: 'Bloco de concreto ou cerâmico?',
      a: 'O consumo por m² é o mesmo para blocos de mesma face. A diferença está no peso, no isolamento e no preço. Bloco estrutural exige projeto.'
    }
  ],
  produtos: [
    { nome: 'Bloco cerâmico 14×19×39', termo: 'bloco ceramico 14x19x39' },
    { nome: 'Bloco de concreto', termo: 'bloco concreto 19x19x39' },
    { nome: 'Argamassa de assentamento', termo: 'argamassa assentamento bloco 50kg' }
  ],
  aviso:
    'Consumos médios para alvenaria de vedação. Alvenaria estrutural exige projeto e blocos com resistência especificada.',
  fontes: ['Tabelas de consumo de alvenaria', 'Prática de assentamento de blocos']
};
