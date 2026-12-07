// Calculadora de custo de obra com base no SINAPI/IBGE.
// Usa o objeto global DADOS (injetado na página pelo build) com o custo do m² por UF.
// REGRA: calcular() e formatar() são serializadas para o navegador; não referencie nada do módulo.

export default {
  slug: 'custo-obra',
  titulo: 'Calculadora de custo de obra por m²',
  resumo:
    'Estime quanto custa construir usando o custo médio do metro quadrado do SINAPI/IBGE do seu estado, com ajuste de padrão construtivo.',
  categoria: 'custos',
  campos: [
    { id: 'uf', rotulo: 'Estado', tipo: 'select', padrao: 'SP', opcoes: 'SINAPI' },
    { id: 'area', rotulo: 'Área a construir (m²)', tipo: 'number', padrao: 80, min: 5, step: 1 },
    {
      id: 'padrao',
      rotulo: 'Padrão construtivo',
      tipo: 'select',
      padrao: 'medio',
      opcoes: [
        { valor: 'popular', rotulo: 'Popular (0,85× o SINAPI)' },
        { valor: 'medio', rotulo: 'Médio (referência SINAPI)' },
        { valor: 'alto', rotulo: 'Alto padrão (1,30× o SINAPI)' }
      ]
    },
    {
      id: 'tipo',
      rotulo: 'O que incluir',
      tipo: 'select',
      padrao: 'total',
      opcoes: [
        { valor: 'total', rotulo: 'Material + mão de obra' },
        { valor: 'material', rotulo: 'Só material' },
        { valor: 'maoDeObra', rotulo: 'Só mão de obra' }
      ]
    },
    { id: 'margem', rotulo: 'Margem de segurança (%)', tipo: 'number', padrao: 10, min: 0, max: 40, step: 1 }
  ],
  calcular(v) {
    const uf = DADOS.ufs[v.uf];
    const base = v.tipo === 'material' ? uf.atual.material : v.tipo === 'maoDeObra' ? uf.atual.maoDeObra : uf.atual.total;
    const mult = v.padrao === 'popular' ? 0.85 : v.padrao === 'alto' ? 1.3 : 1;
    const custoM2 = base * mult;
    const custo = custoM2 * v.area * (1 + v.margem / 100);
    return { base, mult, custoM2, custo, nomeUf: uf.nome, mes: uf.mes };
  },
  formatar(v, r, fmt) {
    return {
      destaque: { rotulo: 'Custo estimado da obra', valor: fmt(r.custo, 2, 'moeda') },
      linhas: [
        { rotulo: 'Estado', valor: r.nomeUf },
        { rotulo: 'Referência SINAPI', valor: r.mes },
        { rotulo: 'Custo do m² no estado', valor: fmt(r.base, 2, 'moeda') },
        { rotulo: 'Fator de padrão', valor: '× ' + fmt(r.mult, 2) },
        { rotulo: 'Custo do m² aplicado', valor: fmt(r.custoM2, 2, 'moeda') },
        { rotulo: 'Área', valor: fmt(v.area, 0) + ' m²' },
        { rotulo: 'Margem de segurança', valor: v.margem + '%' }
      ],
      memoria: [
        'Custo do m² (' + r.nomeUf + ', ' + r.mes + ') = ' + fmt(r.base, 2, 'moeda'),
        'Com fator de padrão × ' + fmt(r.mult, 2) + ' = ' + fmt(r.custoM2, 2, 'moeda') + ' por m²',
        'Custo = ' + fmt(r.custoM2, 2, 'moeda') + ' × ' + fmt(v.area, 0) + ' m² = ' + fmt(r.custoM2 * v.area, 2, 'moeda'),
        'Com margem de ' + v.margem + '% = ' + fmt(r.custo, 2, 'moeda')
      ]
    };
  },
  tabela: null,
  faq: [
    {
      q: 'O que é o SINAPI?',
      a: 'É o Sistema Nacional de Pesquisa de Custos e Índices da Construção Civil, do IBGE em parceria com a Caixa. Ele publica mensalmente o custo médio do metro quadrado de construção em cada estado, separando material e mão de obra.'
    },
    {
      q: 'O valor calculado é o preço final da obra?',
      a: 'Não. O SINAPI é uma média de referência para construções residenciais. Não inclui terreno, projeto, licenças, fundações especiais, equipamentos e impostos. Use a margem de segurança.'
    },
    {
      q: 'Por que o padrão popular custa menos que o SINAPI?',
      a: 'O SINAPI usa um padrão de referência. Casas populares usam materiais mais simples e menos acabamentos, o que costuma reduzir o custo por m². O fator 0,85 é uma aproximação: confirme com um orçamento local.'
    },
    {
      q: 'De onde vêm os números?',
      a: 'Direto da API do IBGE (tabela 2296 do SIDRA), atualizada todo mês. A página de cada estado mostra a série dos últimos meses.'
    }
  ],
  produtos: [],
  aviso:
    'Estimativa de referência. O custo real varia com terreno, fundação, projeto, região e época. Peça orçamento a um profissional antes de decidir.',
  fontes: ['IBGE — SINAPI, tabela 2296 do SIDRA']
};
