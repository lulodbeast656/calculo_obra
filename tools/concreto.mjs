// Calculadora de concreto: volume e consumo de materiais por traço.

export default {
  slug: 'concreto',
  titulo: 'Calculadora de concreto por m³',
  resumo:
    'Calcule o volume de concreto e o consumo de cimento, areia, brita e água para laje, piso, viga ou pilar.',
  categoria: 'materiais',
  campos: [
    { id: 'comprimento', rotulo: 'Comprimento (m)', tipo: 'number', padrao: 5, min: 0.1, step: 0.1 },
    { id: 'largura', rotulo: 'Largura (m)', tipo: 'number', padrao: 4, min: 0.1, step: 0.1 },
    { id: 'altura', rotulo: 'Altura ou espessura (m)', tipo: 'number', padrao: 0.1, min: 0.01, step: 0.01, dica: 'Laje de 10 cm = 0,10.' },
    { id: 'quantidade', rotulo: 'Quantidade de peças iguais', tipo: 'number', padrao: 1, min: 1, step: 1 },
    {
      id: 'traco',
      rotulo: 'Traço (cimento : areia : brita)',
      tipo: 'select',
      padrao: '1:2:3',
      opcoes: [
        { valor: '1:2:3', rotulo: '1 : 2 : 3 — uso geral' },
        { valor: '1:2.5:3.5', rotulo: '1 : 2,5 : 3,5 — mais econônico' },
        { valor: '1:3:4', rotulo: '1 : 3 : 4 — concreto magro' }
      ]
    },
    { id: 'perda', rotulo: 'Perda (%)', tipo: 'number', padrao: 5, min: 0, max: 20, step: 1 }
  ],
  calcular(v) {
    const partes = String(v.traco).split(':').map(Number);
    const soma = partes[0] + partes[1] + partes[2];
    const volume = v.comprimento * v.largura * v.altura * v.quantidade;
    const volumeComPerda = volume * (1 + v.perda / 100);
    // Volume seco de materiais ≈ 1,47 m³ para cada 1 m³ de concreto pronto.
    const volumeSeco = volumeComPerda * 1.47;
    const cimentoM3 = (partes[0] / soma) * volumeSeco;
    const areiaM3 = (partes[1] / soma) * volumeSeco;
    const britaM3 = (partes[2] / soma) * volumeSeco;
    const cimentoKg = cimentoM3 * 1400;
    const sacos = Math.ceil(cimentoKg / 50);
    const agua = volumeComPerda * 180;
    return { volume, volumeComPerda, cimentoKg, sacos, areiaM3, britaM3, agua };
  },
  formatar(v, r, fmt) {
    return {
      destaque: { rotulo: 'Cimento', valor: r.sacos + ' saco(s) de 50 kg' },
      linhas: [
        { rotulo: 'Volume de concreto', valor: fmt(r.volume, 2) + ' m³' },
        { rotulo: 'Volume com perda', valor: fmt(r.volumeComPerda, 2) + ' m³' },
        { rotulo: 'Cimento', valor: fmt(r.cimentoKg, 0) + ' kg' },
        { rotulo: 'Areia média', valor: fmt(r.areiaM3, 2) + ' m³' },
        { rotulo: 'Brita', valor: fmt(r.britaM3, 2) + ' m³' },
        { rotulo: 'Água (estimativa)', valor: fmt(r.agua, 0) + ' L' }
      ],
      memoria: [
        'Volume = ' + fmt(v.comprimento, 2) + ' × ' + fmt(v.largura, 2) + ' × ' + fmt(v.altura, 2) + ' × ' + v.quantidade + ' = ' + fmt(r.volume, 2) + ' m³',
        'Com perda de ' + v.perda + '% = ' + fmt(r.volumeComPerda, 2) + ' m³',
        'Volume seco de materiais = ' + fmt(r.volumeComPerda, 2) + ' × 1,47 = ' + fmt(r.volumeComPerda * 1.47, 2) + ' m³',
        'Cimento = (' + v.traco + ') → ' + fmt(r.cimentoKg, 0) + ' kg ÷ 50 kg = ' + r.sacos + ' saco(s)'
      ]
    };
  },
  tabela: {
    titulo: 'Consumo aproximado por m³ de concreto',
    colunas: ['Traço', 'Cimento', 'Areia', 'Brita'],
    linhas: [
      ['1 : 2 : 3', 'cerca de 7 sacos de 50 kg', '0,49 m³', '0,74 m³'],
      ['1 : 2,5 : 3,5', 'cerca de 6 sacos de 50 kg', '0,53 m³', '0,74 m³'],
      ['1 : 3 : 4', 'cerca de 5 sacos de 50 kg', '0,55 m³', '0,74 m³']
    ]
  },
  faq: [
    {
      q: 'Posso usar este cálculo para concreto estrutural?',
      a: 'Não. Estrutura exige projeto com resistência definida (fck) e traço dosado em laboratório. Esta calculadora serve para obras simples, como calçadas, contrapiso e blocos de fundação sem função estrutural.'
    },
    {
      q: 'Por que 1,47 m³ de materiais secos para 1 m³ de concreto?',
      a: 'Porque os vazios entre os grãos de areia e brita fazem o volume final encolher. O fator 1,47 é uma média usada em obras; o valor real varia com a granulometria e a umidade.'
    },
    {
      q: 'Vale a pena pedir concreto usinado?',
      a: 'Acima de 3 m³, geralmente sim: o usinado vem com traço controlado e reduz o trabalho de betoneira. Compare o preço por m³ com o custo dos materiais e da mão de obra.'
    }
  ],
  produtos: [
    { nome: 'Cimento CP-II 50 kg', termo: 'cimento 50kg' },
    { nome: 'Areia média', termo: 'areia media saco' },
    { nome: 'Brita', termo: 'brita saco 20kg' }
  ],
  aviso:
    'Estimativa para concreto não estrutural. Para laje, viga ou pilar, contrate projeto e concreto com resistência especificada.',
  fontes: ['Tabelas de traços de concreto de uso corrente em obra', 'Prática de betonagem residencial']
};
