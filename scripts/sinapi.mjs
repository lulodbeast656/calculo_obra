// Busca na API do IBGE (SIDRA, tabela 2296) o custo médio do m² por estado
// e grava data/sinapi.json. Uso: node scripts/sinapi.mjs
//
// Tabela 2296 — SINAPI: custo médio do metro quadrado por Unidade da Federação.
// Variáveis usadas:
//   48   = custo médio m² (moeda corrente)
//   2119 = componente material
//   2120 = componente mão de obra

import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const MESES = 13;

// Código IBGE da UF → sigla.
const SIGLAS = {
  11: 'RO', 12: 'AC', 13: 'AM', 14: 'RR', 15: 'PA', 16: 'AP', 17: 'TO',
  21: 'MA', 22: 'PI', 23: 'CE', 24: 'RN', 25: 'PB', 26: 'PE', 27: 'AL', 28: 'SE', 29: 'BA',
  31: 'MG', 32: 'ES', 33: 'RJ', 35: 'SP',
  41: 'PR', 42: 'SC', 43: 'RS',
  50: 'MS', 51: 'MT', 52: 'GO', 53: 'DF'
};
const URL = `https://apisidra.ibge.gov.br/values/t/2296/n3/all/v/48,2119,2120/p/last%20${MESES}?formato=json`;

async function buscar() {
  const resposta = await fetch(URL);
  if (!resposta.ok) throw new Error(`IBGE respondeu ${resposta.status}`);
  return resposta.json();
}

function numero(valor) {
  const n = Number(String(valor).replace(',', '.'));
  return Number.isFinite(n) ? n : null;
}

async function main() {
  console.log('Consultando SINAPI/IBGE ...');
  const bruto = await buscar();
  const registros = bruto.slice(1);

  const mesesMap = new Map();
  const ufs = {};

  for (const r of registros) {
    const siglaUf = SIGLAS[r.D1C];
    if (!siglaUf) continue; // ignora agregados sem código de UF
    const codigoUf = siglaUf;
    const nomeUf = r.D1N;
    const codigoMes = r.D3C;
    const nomeMes = r.D3N;
    const variavel = Number(r.D2C);
    const valor = numero(r.V);

    if (!codigoUf || !codigoMes) continue;
    mesesMap.set(codigoMes, nomeMes);

    const uf = (ufs[codigoUf] ||= { nome: nomeUf, serie: {} });
    const ponto = (uf.serie[codigoMes] ||= {});
    if (variavel === 48) ponto.total = valor;
    if (variavel === 2119) ponto.material = valor;
    if (variavel === 2120) ponto.maoDeObra = valor;
  }

  const meses = [...mesesMap.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([codigo, nome]) => ({ codigo, nome }));

  // Remove pontos incompletos e estados sem o mês mais recente.
  const ultimo = meses[meses.length - 1].codigo;
  const ufsLimpos = {};
  for (const [codigo, uf] of Object.entries(ufs)) {
    if (!uf.serie[ultimo] || uf.serie[ultimo].total === null) {
      console.log(`  aviso: ${uf.nome} sem dados para o mês ${ultimo} — ignorado`);
      continue;
    }
    for (const mes of meses) {
      const p = uf.serie[mes];
      if (!p || p.total === null || p.material === null || p.maoDeObra === null) delete uf.serie[mes];
    }
    ufsLimpos[codigo] = uf;
  }

  const saida = { atualizadoEm: new Date().toISOString(), fonte: 'IBGE — SINAPI (SIDRA, tabela 2296)', meses, ufs: ufsLimpos };
  const pasta = path.join(raiz, 'data');
  await mkdir(pasta, { recursive: true });
  await writeFile(path.join(pasta, 'sinapi.json'), JSON.stringify(saida, null, 2), 'utf8');

  const exemplo = Object.entries(ufsLimpos)[0];
  console.log(`Gravado data/sinapi.json: ${Object.keys(ufsLimpos).length} estados, ${meses.length} meses.`);
  console.log(`Referência mais recente: ${meses[meses.length - 1].nome}`);
  if (exemplo) console.log(`Exemplo: ${exemplo[1].nome} = R$ ${exemplo[1].serie[ultimo].total}/m²`);
}

main().catch((erro) => {
  console.error('Falha ao buscar dados do IBGE:', erro.message);
  process.exit(1);
});
