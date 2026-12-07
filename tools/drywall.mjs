// Calculadora de drywall (gesso acartonado).

export default {
  slug: 'drywall',
  titulo: 'Calculadora de drywall',
  resumo:
    'Calcule quantas placas de drywall, perfis, parafusos, massa e fita comprar para parede, forro ou os dois.',
  categoria: 'materiais',
  campos: [
    { id: 'largura', rotulo: 'Largura do ambiente (m)', tipo: 'number', padrao: 3, min: 0.5, step: 0.1 },
    { id: 'comprimento', rotulo: 'Comprimento do ambiente (m)', tipo: 'number', padrao: 4, min: 0.5, step: 0.1 },
    { id: 'peDireito', rotulo: 'Pé-direito (m)', tipo: 'number', padrao: 2.7, min: 2, step: 0.05 },
    {
      id: 'tipo',
      rotulo: 'O que será feito?',
      tipo: 'select',
      padrao: 'parede',
      opcoes: [
        { valor: 'parede', rotulo: 'Parede' },
        { valor: 'forro', rotulo: 'Forro' },
        { valor: 'ambos', rotulo: 'Parede e forro' }
      ]
    },
    {
      id: 'placa',
      rotulo: 'Tamanho da placa',
      tipo: 'select',
      padrao: '2.4',
      opcoes: [
        { valor: '1.8', rotulo: '1,20 × 1,80 m' },
        { valor: '2.4', rotulo: '1,20 × 2,40 m' },
        { valor: '3.0', rotulo: '1,20 × 3,00 m' }
      ]
    },
    { id: 'perda', rotulo: 'Perda (%)', tipo: 'number', padrao: 10, min: 0, max: 30, step: 1 },
    {
      id: 'perfisM2',
      rotulo: 'Perfis metálicos (m lineares por m²)',
      tipo: 'number',
      padrao: 2,
      min: 0.5,
      step: 0.1,
      dica: 'Média de 1,8 a 2,2 m/m² somando guias e montantes.'
    },
    { id: 'parafusosM2', rotulo: 'Parafusos por m²', tipo: 'number', padrao: 25, min: 5, step: 1 },
    { id: 'massaKgM2', rotulo: 'Massa para juntas (kg por m²)', tipo: 'number', padrao: 0.5, min: 0, step: 0.05 },
    { id: 'fitaM2', rotulo: 'Fita para juntas (m por m²)', tipo: 'number', padrao: 1.5, min: 0, step: 0.1 }
  ],
  calcular(v) {
    const areaParede = 2 * (v.largura + v.comprimento) * v.peDireito;
    const areaForro = v.largura * v.comprimento;
    const area =
      (v.tipo === 'parede' || v.tipo === 'ambos' ? areaParede : 0) + (v.tipo === 'forro' || v.tipo === 'ambos' ? areaForro : 0);
    const areaComPerda = area * (1 + v.perda / 100);
    const areaPlaca = 1.2 * parseFloat(v.placa);
    const placas = Math.ceil(areaComPerda / areaPlaca);
    const perfis = areaComPerda * v.perfisM2;
    const parafusos = Math.ceil(areaComPerda * v.parafusosM2);
    const massa = areaComPerda * v.massaKgM2;
    const fita = areaComPerda * v.fitaM2;
    return { areaParede, areaForro, area, areaComPerda, areaPlaca, placas, perfis, parafusos, massa, fita };
  },
  formatar(v, r, fmt) {
    return {
      destaque: { rotulo: 'Placas de drywall', valor: r.placas + ' placa(s)' },
      linhas: [
        { rotulo: 'Área total', valor: fmt(r.area, 2) + ' m²' },
        { rotulo: 'Área com perda', valor: fmt(r.areaComPerda, 2) + ' m²' },
        { rotulo: 'Área de cada placa', valor: fmt(r.areaPlaca, 2) + ' m²' },
        { rotulo: 'Perfis metálicos', valor: fmt(r.perfis, 1) + ' m lineares' },
        { rotulo: 'Parafusos', valor: r.parafusos + ' un.' },
        { rotulo: 'Massa para juntas', valor: fmt(r.massa, 1) + ' kg' },
        { rotulo: 'Fita para juntas', valor: fmt(r.fita, 1) + ' m' }
      ],
      memoria: [
        'Área de parede = 2 × (' + fmt(v.largura, 2) + ' + ' + fmt(v.comprimento, 2) + ') × ' + fmt(v.peDireito, 2) + ' = ' + fmt(r.areaParede, 2) + ' m²',
        'Área de forro = ' + fmt(v.largura, 2) + ' × ' + fmt(v.comprimento, 2) + ' = ' + fmt(r.areaForro, 2) + ' m²',
        'Área considerada = ' + fmt(r.area, 2) + ' m²',
        'Com perda de ' + v.perda + '% = ' + fmt(r.areaComPerda, 2) + ' m²',
        'Placas = ' + fmt(r.areaComPerda, 2) + ' ÷ ' + fmt(r.areaPlaca, 2) + ' = ' + r.placas + ' placa(s)'
      ]
    };
  },
  tabela: {
    titulo: 'Consumos de referência por m² de drywall',
    colunas: ['Item', 'Consumo médio', 'Observação'],
    linhas: [
      ['Placas', '1 placa a cada 2,16 a 2,88 m²', 'depende do tamanho escolhido'],
      ['Guias e montantes', '1,8 a 2,2 m lineares', 'montantes a cada 60 cm'],
      ['Parafusos', '20 a 30 un.', 'ponta-agulha para estrutura metálica'],
      ['Massa para juntas', '0,4 a 0,6 kg', 'duas ou três demãos'],
      ['Fita', '1,2 a 1,8 m', 'fita telada ou de papel']
    ]
  },
  faq: [
    {
      q: 'Drywall aguenta peso de TV ou armário?',
      a: 'Somente com reforço: buchas específicas para drywall e, para cargas pesadas, reforço de madeira ou metal dentro da estrutura. Isso não entra nesta calculadora.'
    },
    {
      q: 'Preciso de isolamento acústico?',
      a: 'Para quarto, sala de TV ou escritório, vale preencher a estrutura com lã de rocha ou lã de vidro. A área de isolamento é a mesma área calculada aqui.'
    },
    {
      q: 'Forro de drywall precisa de estrutura diferente?',
      a: 'Sim: usa perfis de forro e pendurais, com espaçamento definido pelo projeto. A quantidade de perfil por m² costuma ser maior que a da parede.'
    }
  ],
  produtos: [
    { nome: 'Placa de drywall', termo: 'placa drywall gesso acartonado' },
    { nome: 'Perfis metálicos', termo: 'perfil montante drywall' },
    { nome: 'Massa e fita para juntas', termo: 'massa fita drywall' }
  ],
  aviso:
    'Os consumos por m² são médias de obra. Estruturas com vãos grandes, reforços ou pé-direito alto pedem projeto de um profissional.',
  fontes: ['Catálogos de fabricantes de drywall', 'Prática de montagem de sistemas construtivos a seco']
};
