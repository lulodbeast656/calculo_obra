// Testes das calculadoras. Uso: node scripts/testar.mjs
// Verifica os resultados com valores conhecidos e confere que as funções
// continuam funcionando depois de serializadas para o navegador.

import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const raiz = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

function reconstruir(fn) {
  return (0, eval)('(function ' + fn.toString() + ')');
}

function perto(a, b, tolerancia = 0.01) {
  return Math.abs(a - b) <= tolerancia;
}

const CASOS = [
  {
    slug: 'tinta',
    entrada: { largura: 4, comprimento: 5, peDireito: 2.7, portas: 1, janelas: 1, teto: 'nao', demaos: 2, rendimento: 10 },
    esperado: { areaTotal: 45.51, litrosComMargem: 10.01 }
  },
  {
    slug: 'piso',
    entrada: { largura: 4, comprimento: 5, pecaLargura: 60, pecaComprimento: 60, perda: 10, pecasPorCaixa: 3, rodape: 0, argamassaKgM2: 4, rejunteKgM2: 0.35 },
    esperado: { areaComPerda: 22, pecas: 62, caixas: 21 }
  },
  {
    slug: 'drywall',
    entrada: { largura: 3, comprimento: 4, peDireito: 2.7, tipo: 'parede', placa: '2.4', perda: 10, perfisM2: 2, parafusosM2: 25, massaKgM2: 0.5, fitaM2: 1.5 },
    esperado: { area: 37.8, placas: 15 }
  },
  {
    slug: 'concreto',
    entrada: { comprimento: 5, largura: 4, altura: 0.1, quantidade: 1, traco: '1:2:3', perda: 5 },
    esperado: { volume: 2, sacos: 15, areiaM3: 1.03 }
  },
  {
    slug: 'telhado',
    entrada: { larguraPlanta: 8, comprimentoPlanta: 12, inclinacao: 30, beiral: 0.5, telha: '16', perda: 5, caibrosM2: 1.5, ripasM2: 3 },
    esperado: { areaTelhado: 122.15, telhas: 2053 }
  },
  {
    slug: 'btus',
    entrada: { largura: 3.5, comprimento: 4, peDireito: 2.7, pessoas: 2, equipamentos: 2, sol: 'manha' },
    esperado: { total: 12200, comercial: 18000 }
  },
  {
    slug: 'iluminacao',
    entrada: { largura: 4, comprimento: 5, ambiente: '150', fluxoLampada: 800, perda: 20 },
    esperado: { lumensNecessarios: 3600, lampadas: 5 }
  },
  {
    slug: 'blocos',
    entrada: { comprimento: 6, altura: 2.7, tipoBloco: '12.5', perda: 5, argamassaKgM2: 18 },
    esperado: { area: 16.2, blocos: 213, sacos: 7 }
  },
  {
    slug: 'argamassa',
    entrada: { area: 20, tipo: '4', perda: 10 },
    esperado: { kg: 88, sacos20: 5 }
  },
  {
    slug: 'custo-obra',
    entrada: { uf: 'SP', area: 80, padrao: 'medio', tipo: 'total', margem: 10 },
    esperado: { custo: 176490.16 },
    dados: { ufs: { SP: { nome: 'São Paulo', mes: 'outubro 2026', atual: { total: 2005.57, material: 1132.31, maoDeObra: 873.26 } } } }
  }
];

let falhas = 0;

function verificar(nome, obtido, esperado, contexto) {
  for (const [chave, valor] of Object.entries(esperado)) {
    const real = obtido[chave];
    const ok = perto(real, valor, Math.max(0.02, Math.abs(valor) * 0.001));
    if (!ok) {
      falhas++;
      console.log(`  FALHA ${contexto} ${nome}.${chave}: esperado ${valor}, obtido ${real}`);
    }
  }
}

const arquivos = (await readdir(path.join(raiz, 'tools'))).filter((a) => a.endsWith('.mjs'));
const ferramentas = {};
for (const arquivo of arquivos) {
  const mod = await import(pathToFileURL(path.join(raiz, 'tools', arquivo)).href);
  ferramentas[mod.default.slug] = mod.default;
}

for (const caso of CASOS) {
  const f = ferramentas[caso.slug];
  if (!f) {
    falhas++;
    console.log(`  FALHA: ferramenta ${caso.slug} não encontrada`);
    continue;
  }

  if (caso.dados) globalThis.DADOS = caso.dados;
  const direto = f.calcular(caso.entrada);
  verificar(caso.slug, direto, caso.esperado, '(direto)');

  // Mesma função, reconstruída a partir do texto serializado (como no navegador).
  const calc = reconstruir(f.calcular);
  const fmt = reconstruir(f.formatar);
  if (caso.dados) globalThis.DADOS = caso.dados;
  const serializado = calc(caso.entrada);
  verificar(caso.slug, serializado, caso.esperado, '(serializado)');

  const saida = fmt(caso.entrada, serializado, (n, c) => Number(n).toFixed(c === undefined ? 2 : c));
  if (!saida || !saida.destaque || !saida.destaque.valor || !Array.isArray(saida.linhas) || !saida.linhas.length) {
    falhas++;
    console.log(`  FALHA ${caso.slug}: formatar() não devolveu destaque e linhas`);
  } else {
    console.log(`  ok ${caso.slug}: ${saida.destaque.valor}`);
  }
}

// Confere o site gerado, se existir.
try {
  const html = await readFile(path.join(raiz, 'dist', 'tinta', 'index.html'), 'utf8');
  const precisa = ['window.FERRAMENTA', '/assets/calc.js', 'id="form"', 'id="resultado"'];
  for (const termo of precisa) {
    if (!html.includes(termo)) {
      falhas++;
      console.log(`  FALHA dist/tinta/index.html não contém "${termo}"`);
    }
  }
  console.log('  ok dist/tinta/index.html');
} catch {
  console.log('  aviso: dist/ ainda não gerado — rode "npm run build"');
}

console.log(falhas === 0 ? '\nTodos os testes passaram.' : `\n${falhas} falha(s).`);
process.exit(falhas === 0 ? 0 : 1);
