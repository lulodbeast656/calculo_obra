// Calculadora de ar-condicionado: carga térmica simplificada em BTUs.

export default {
  slug: 'btus',
  titulo: 'Calculadora de BTUs do ar-condicionado',
  resumo:
    'Descubra a capacidade ideal do ar-condicionado para o ambiente, considerando área, insolação, pessoas e equipamentos.',
  categoria: 'instalacoes',
  campos: [
    { id: 'largura', rotulo: 'Largura do ambiente (m)', tipo: 'number', padrao: 3.5, min: 1, step: 0.1 },
    { id: 'comprimento', rotulo: 'Comprimento do ambiente (m)', tipo: 'number', padrao: 4, min: 1, step: 0.1 },
    { id: 'peDireito', rotulo: 'Pé-direito (m)', tipo: 'number', padrao: 2.7, min: 2, step: 0.05 },
    { id: 'pessoas', rotulo: 'Pessoas no ambiente', tipo: 'number', padrao: 2, min: 0, step: 1 },
    { id: 'equipamentos', rotulo: 'Equipamentos que geram calor', tipo: 'number', padrao: 2, min: 0, step: 1, dica: 'TV, computador, geladeira, forno.' },
    {
      id: 'sol',
      rotulo: 'Incidência de sol',
      tipo: 'select',
      padrao: 'manha',
      opcoes: [
        { valor: 'nenhum', rotulo: 'Sem sol direto' },
        { valor: 'manha', rotulo: 'Sol da manhã' },
        { valor: 'tarde', rotulo: 'Sol da tarde' }
      ]
    }
  ],
  calcular(v) {
    const area = v.largura * v.comprimento;
    const baseM2 = v.sol === 'tarde' ? 800 : v.sol === 'manha' ? 700 : 600;
    const base = area * baseM2;
    const adicionalPessoas = v.pessoas * 600;
    const adicionalEquipamentos = v.equipamentos * 600;
    let total = base + adicionalPessoas + adicionalEquipamentos;
    let ajuste = 1;
    if (v.peDireito > 2.7) {
      ajuste = v.peDireito / 2.7;
      total = total * ajuste;
    }
    const capacidades = [7000, 9000, 12000, 18000, 24000, 30000, 36000, 48000, 60000];
    const comercial = capacidades.find((c) => c >= total) || 60000;
    return { area, baseM2, base, adicionalPessoas, adicionalEquipamentos, ajuste, total, comercial };
  },
  formatar(v, r, fmt) {
    return {
      destaque: { rotulo: 'Capacidade recomendada', valor: fmt(r.comercial, 0) + ' BTUs' },
      linhas: [
        { rotulo: 'Carga térmica calculada', valor: fmt(r.total, 0) + ' BTUs' },
        { rotulo: 'Área do ambiente', valor: fmt(r.area, 2) + ' m²' },
        { rotulo: 'Base por m²', valor: fmt(r.baseM2, 0) + ' BTUs/m²' },
        { rotulo: 'Acréscimo por pessoas', valor: fmt(r.adicionalPessoas, 0) + ' BTUs' },
        { rotulo: 'Acréscimo por equipamentos', valor: fmt(r.adicionalEquipamentos, 0) + ' BTUs' },
        { rotulo: 'Ajuste de pé-direito', valor: r.ajuste > 1 ? '× ' + fmt(r.ajuste, 2) : 'não aplicado' }
      ],
      memoria: [
        'Área = ' + fmt(v.largura, 2) + ' × ' + fmt(v.comprimento, 2) + ' = ' + fmt(r.area, 2) + ' m²',
        'Base = ' + fmt(r.area, 2) + ' m² × ' + fmt(r.baseM2, 0) + ' BTUs/m² = ' + fmt(r.base, 0) + ' BTUs',
        'Pessoas = ' + v.pessoas + ' × 600 = ' + fmt(r.adicionalPessoas, 0) + ' BTUs',
        'Equipamentos = ' + v.equipamentos + ' × 600 = ' + fmt(r.adicionalEquipamentos, 0) + ' BTUs',
        'Total = ' + fmt(r.total, 0) + ' BTUs → capacidade comercial de ' + fmt(r.comercial, 0) + ' BTUs'
      ]
    };
  },
  tabela: {
    titulo: 'Capacidades comerciais e área atendida',
    colunas: ['Capacidade', 'Área aproximada (sol da manhã)', 'Uso típico'],
    linhas: [
      ['7.000 BTUs', 'até 9 m²', 'quarto pequeno'],
      ['9.000 BTUs', 'até 12 m²', 'quarto ou sala pequena'],
      ['12.000 BTUs', 'até 16 m²', 'sala ou quarto casal'],
      ['18.000 BTUs', 'até 24 m²', 'sala grande'],
      ['24.000 BTUs', 'até 32 m²', 'sala ampla ou escritório'],
      ['30.000 BTUs', 'acima de 32 m²', 'ambientes comerciais']
    ]
  },
  faq: [
    {
      q: 'Esta calculadora substitui o projeto de climatização?',
      a: 'Não. É um método simplificado para uso residencial. Ambientes comerciais, salas de reunião, cozinhas quentes ou locais com grande carga térmica precisam de cálculo específico.'
    },
    {
      q: 'Inverter ou convencional?',
      a: 'O inverter consome menos energia em uso prolongado e mantém a temperatura estável. A capacidade em BTUs é a mesma; o que muda é o consumo e o preço.'
    },
    {
      q: 'E se a janela for grande ou o ambiente for no último andar?',
      a: 'Aumente a insolação para "sol da tarde" ou some um equipamento na conta. Lajes de cobertura sem isolamento aumentam bastante a carga térmica.'
    }
  ],
  produtos: [
    { nome: 'Ar-condicionado split 12.000 BTUs', termo: 'ar condicionado split 12000 btus inverter' },
    { nome: 'Ar-condicionado 9.000 BTUs', termo: 'ar condicionado 9000 btus' }
  ],
  aviso:
    'Método simplificado. Para dimensionamento preciso, principalmente em locais comerciais, consulte um profissional de climatização.',
  fontes: ['Método simplificado de carga térmica residencial', 'Catálogos de fabricantes de ar-condicionado']
};
