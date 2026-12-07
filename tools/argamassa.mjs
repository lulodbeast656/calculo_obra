// Calculadora de argamassa por tipo de aplicação.

export default {
  slug: 'argamassa',
  titulo: 'Calculadora de argamassa',
  resumo:
    'Calcule quantos quilos e sacos de argamassa comprar para assentar piso, revestir parede, rebocar ou rejuntar.',
  categoria: 'materiais',
  campos: [
    { id: 'area', rotulo: 'Área de aplicação (m²)', tipo: 'number', padrao: 20, min: 0.5, step: 0.5 },
    {
      id: 'tipo',
      rotulo: 'Tipo de aplicação',
      tipo: 'select',
      padrao: '4',
      opcoes: [
        { valor: '4', rotulo: 'Assentamento de piso (4 kg/m²)' },
        { valor: '4.5', rotulo: 'Assentamento de revestimento em parede (4,5 kg/m²)' },
        { valor: '15', rotulo: 'Reboco ou emboço com 1 cm (15 kg/m²)' },
        { valor: '5', rotulo: 'Chapisco (5 kg/m²)' },
        { valor: '0.35', rotulo: 'Rejunte (0,35 kg/m²)' }
      ]
    },
    { id: 'perda', rotulo: 'Perda (%)', tipo: 'number', padrao: 10, min: 0, max: 30, step: 1 }
  ],
  calcular(v) {
    const kgM2 = parseFloat(v.tipo);
    const areaComPerda = v.area * (1 + v.perda / 100);
    const kg = areaComPerda * kgM2;
    const sacos20 = Math.ceil(kg / 20);
    const sacos50 = Math.ceil(kg / 50);
    return { kgM2, areaComPerda, kg, sacos20, sacos50 };
  },
  formatar(v, r, fmt) {
    return {
      destaque: { rotulo: 'Argamassa necessária', valor: fmt(r.kg, 1) + ' kg' },
      linhas: [
        { rotulo: 'Área informada', valor: fmt(v.area, 2) + ' m²' },
        { rotulo: 'Área com perda', valor: fmt(r.areaComPerda, 2) + ' m²' },
        { rotulo: 'Consumo', valor: fmt(r.kgM2, 2) + ' kg/m²' },
        { rotulo: 'Sacos de 20 kg', valor: r.sacos20 + ' saco(s)' },
        { rotulo: 'Sacos de 50 kg', valor: r.sacos50 + ' saco(s)' }
      ],
      memoria: [
        'Área com perda de ' + v.perda + '% = ' + fmt(r.areaComPerda, 2) + ' m²',
        'Argamassa = ' + fmt(r.areaComPerda, 2) + ' × ' + fmt(r.kgM2, 2) + ' kg/m² = ' + fmt(r.kg, 1) + ' kg',
        'Sacos de 20 kg = ' + fmt(r.kg, 1) + ' ÷ 20 = ' + r.sacos20 + ' saco(s)'
      ]
    };
  },
  tabela: {
    titulo: 'Consumo médio de argamassa por aplicação',
    colunas: ['Aplicação', 'Consumo por m²', 'Observação'],
    linhas: [
      ['Assentamento de piso', '3 a 5 kg', 'depende do tamanho da peça e do verso'],
      ['Revestimento de parede', '4 a 5 kg', 'peças de até 60 cm'],
      ['Chapisco', '4 a 6 kg', 'camada de 3 a 5 mm'],
      ['Reboco / emboço', '14 a 16 kg por cm', 'espessura define o consumo'],
      ['Rejunte', '0,2 a 0,5 kg', 'varia com a largura da junta']
    ]
  },
  faq: [
    {
      q: 'Reboco de 2 cm consome o dobro?',
      a: 'Sim. O consumo de reboco é proporcional à espessura: 2 cm consomem cerca de 30 kg/m². Ajuste o valor de consumo na mão ou calcule em duas etapas.'
    },
    {
      q: 'Posso usar a mesma argamassa para piso e parede?',
      a: 'Não. Argamassa de assentamento de piso é diferente da de revestimento de parede, e ambas diferem do reboco. Confira a indicação na embalagem.'
    },
    {
      q: 'Por que 10% de perda?',
      a: 'Para cobrir o material que fica na desempenadeira, no balde e nas juntas. Em obras com mão de obra inexperiente, use 15%.'
    }
  ],
  produtos: [
    { nome: 'Argamassa para piso 20 kg', termo: 'argamassa assentamento piso 20kg' },
    { nome: 'Argamassa para reboco', termo: 'argamassa reboco 20kg' },
    { nome: 'Rejunte', termo: 'rejunte 1kg' }
  ],
  aviso:
    'Consumos médios. O valor exato depende da peça, da espessura da camada e do produto: confira a ficha técnica do fabricante.',
  fontes: ['Fichas técnicas de fabricantes de argamassa', 'Prática de revestimento e assentamento']
};
