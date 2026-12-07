// Gerador do site estático. Uso: node build.mjs
// Lê as ferramentas em tools/, os dados em data/sinapi.json e escreve tudo em dist/.

import { readdir, mkdir, writeFile, readFile, rm, cp } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { site, categorias } from './config.mjs';
import {
  pagina,
  paginaLegal,
  corpoFerramenta,
  corpoHome,
  corpoCategoria,
  scriptFerramenta,
  jsonLdFerramenta,
  esc,
  slugificar,
  absoluto
} from './lib/layout.mjs';

const raiz = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(raiz, 'dist');
const hoje = new Date().toISOString().slice(0, 10);

const paginas = []; // { url, prioridade }

async function carregarFerramentas() {
  const pasta = path.join(raiz, 'tools');
  const arquivos = (await readdir(pasta)).filter((a) => a.endsWith('.mjs'));
  const lista = [];
  for (const arquivo of arquivos) {
    const mod = await import(pathToFileURL(path.join(pasta, arquivo)).href);
    lista.push(mod.default);
  }
  return lista.sort((a, b) => a.titulo.localeCompare(b.titulo, 'pt-BR'));
}

async function carregarSinapi() {
  const caminho = path.join(raiz, 'data', 'sinapi.json');
  if (!existsSync(caminho)) return null;
  return JSON.parse(await readFile(caminho, 'utf8'));
}

function prepararDados(sinapi) {
  const meses = sinapi.meses.map((m) => m.codigo);
  const ufs = {};
  for (const [sigla, uf] of Object.entries(sinapi.ufs)) {
    const ultimo = meses[meses.length - 1];
    const anterior = meses[meses.length - 2];
    const atual = uf.serie[ultimo];
    const ant = uf.serie[anterior];
    if (!atual) continue;
    const variacao = ant ? ((atual.total - ant.total) / ant.total) * 100 : null;
    const historico = meses
      .map((codigo, i) => {
        const v = uf.serie[codigo];
        const anteriorMes = i > 0 ? uf.serie[meses[i - 1]] : null;
        return {
          mes: sinapi.meses[i].nome,
          total: v?.total ?? null,
          material: v?.material ?? null,
          maoDeObra: v?.maoDeObra ?? null,
          variacao: anteriorMes && v ? ((v.total - anteriorMes.total) / anteriorMes.total) * 100 : null
        };
      })
      .filter((h) => h.total !== null);
    ufs[sigla] = {
      nome: uf.nome,
      mes: sinapi.meses[meses.length - 1].nome,
      atual,
      anterior: ant || null,
      variacao,
      historico
    };
  }
  return ufs;
}

function moeda(valor) {
  const partes = valor.toFixed(2).split('.');
  partes[0] = partes[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return 'R$ ' + partes[0] + ',' + partes[1];
}

async function escrever(caminhoRelativo, conteudo) {
  const destino = path.join(dist, caminhoRelativo);
  await mkdir(path.dirname(destino), { recursive: true });
  await writeFile(destino, conteudo, 'utf8');
}

function registrar(url, prioridade = '0.7') {
  paginas.push({ url, prioridade });
}

async function gerarFerramenta(ferramenta, ufs) {
  const canonical = absoluto(`/${ferramenta.slug}/`);
  const precisaDados = ferramenta.campos.some((c) => c.opcoes === 'SINAPI');
  let campos = ferramenta.campos;
  let dados = null;

  if (precisaDados) {
    if (!ufs) {
      console.log(`  ignorada: ${ferramenta.slug} (sem data/sinapi.json — rode "npm run dados")`);
      return;
    }
    const opcoes = Object.entries(ufs)
      .sort((a, b) => a[1].nome.localeCompare(b[1].nome, 'pt-BR'))
      .map(([sigla, u]) => ({ valor: sigla, rotulo: `${u.nome} (${moeda(u.atual.total)}/m²)` }));
    campos = ferramenta.campos.map((c) => (c.opcoes === 'SINAPI' ? { ...c, opcoes, padrao: site.ufPadrao } : c));
    dados = {
      ufs: Object.fromEntries(
        Object.entries(ufs).map(([sigla, u]) => [
          sigla,
          { nome: u.nome, mes: u.mes, atual: u.atual }
        ])
      )
    };
  }

  const ferramentaFinal = { ...ferramenta, campos };
  const html = pagina({
    titulo: `${ferramenta.titulo} — ${site.nome}`,
    descricao: ferramenta.resumo,
    canonical,
    corpo: corpoFerramenta(ferramentaFinal),
    dados,
    scripts: [scriptFerramenta(ferramentaFinal)],
    jsonLd: jsonLdFerramenta(ferramenta, canonical)
  });
  await escrever(path.join(ferramenta.slug, 'index.html'), html);
  registrar(canonical, '0.9');
}

async function gerarPaginasUf(ferramenta, ufs) {
  if (!ufs) return;
  for (const [sigla, uf] of Object.entries(ufs)) {
    const slug = `custo-de-obra-${slugificar(sigla)}`;
    const canonical = absoluto(`/${slug}/`);
    const h1 = `Custo de construção por m² em ${uf.nome} (SINAPI ${site.ano})`;
    const variacaoTexto =
      uf.variacao === null
        ? ''
        : ` Na variação mensal, o custo ${uf.variacao >= 0 ? 'subiu' : 'caiu'} ${Math.abs(uf.variacao).toFixed(2).replace('.', ',')}% em relação ao mês anterior.`;
    const introducao = `Em ${uf.mes}, o custo médio do metro quadrado de construção em ${uf.nome} foi de ${moeda(uf.atual.total)}, sendo ${moeda(uf.atual.material)} de material e ${moeda(uf.atual.maoDeObra)} de mão de obra, segundo o SINAPI/IBGE.${variacaoTexto}`;

    const linhasHistorico = uf.historico
      .slice()
      .reverse()
      .map(
        (h) =>
          `<tr><td>${esc(h.mes)}</td><td>${moeda(h.total)}</td><td>${moeda(h.material)}</td><td>${moeda(h.maoDeObra)}</td><td>${h.variacao === null ? '—' : h.variacao.toFixed(2).replace('.', ',') + '%'}</td></tr>`
      )
      .join('');

    const extra = `
<section class="bloco">
  <h2>Série histórica do SINAPI em ${esc(uf.nome)}</h2>
  <div class="tabela-wrap">
    <table>
      <thead><tr><th>Mês</th><th>Custo total</th><th>Material</th><th>Mão de obra</th><th>Variação</th></tr></thead>
      <tbody>${linhasHistorico}</tbody>
    </table>
  </div>
  <p class="nota">Fonte: IBGE, SINAPI (tabela 2296 do SIDRA). Valores em reais correntes.</p>
</section>`;

    const campos = ferramenta.campos.map((c) =>
      c.opcoes === 'SINAPI'
        ? { ...c, padrao: sigla, opcoes: [{ valor: sigla, rotulo: uf.nome }] }
        : c
    );
    const ferramentaFinal = { ...ferramenta, campos };
    const dados = { ufs: { [sigla]: { nome: uf.nome, mes: uf.mes, atual: uf.atual } } };

    const html = pagina({
      titulo: `${h1} — ${site.nome}`,
      descricao: introducao,
      canonical,
      corpo: corpoFerramenta(ferramentaFinal, { tituloH1: h1, introducao, extra }),
      dados,
      scripts: [scriptFerramenta(ferramentaFinal, { uf: sigla })],
      jsonLd: jsonLdFerramenta(ferramenta, canonical, h1)
    });
    await escrever(path.join(slug, 'index.html'), html);
    registrar(canonical, '0.8');
  }
}

async function main() {
  console.log('Gerando site em dist/ ...');
  await rm(dist, { recursive: true, force: true });
  await mkdir(dist, { recursive: true });

  const ferramentas = await carregarFerramentas();
  const sinapi = await carregarSinapi();
  const ufs = sinapi ? prepararDados(sinapi) : null;
  if (!ufs) console.log('  aviso: data/sinapi.json não encontrado — páginas por estado não serão geradas.');

  const ferramentasPublicadas = [];

  for (const ferramenta of ferramentas) {
    const precisaDados = ferramenta.campos.some((c) => c.opcoes === 'SINAPI');
    if (precisaDados && !ufs) continue;
    await gerarFerramenta(ferramenta, ufs);
    ferramentasPublicadas.push(ferramenta);
    if (ferramenta.slug === 'custo-obra') await gerarPaginasUf(ferramenta, ufs);
  }

  // Home
  const home = pagina({
    titulo: `${site.nome} — ${site.slogan}`,
    descricao: 'Calculadoras gratuitas de obra e reforma: tinta, piso, drywall, concreto, telhado, ar-condicionado, iluminação e custo de construção por estado.',
    canonical: absoluto('/'),
    corpo: corpoHome(ferramentasPublicadas, ufs || {})
  });
  await escrever('index.html', home);
  registrar(absoluto('/'), '1.0');

  // Categorias
  for (const [chave, cat] of Object.entries(categorias)) {
    const lista = ferramentasPublicadas.filter((f) => f.categoria === chave);
    if (lista.length === 0) continue;
    const canonical = absoluto(`/categoria/${chave}/`);
    const html = pagina({
      titulo: `${cat.nome} — ${site.nome}`,
      descricao: cat.descricao,
      canonical,
      corpo: corpoCategoria(chave, lista)
    });
    await escrever(path.join('categoria', chave, 'index.html'), html);
    registrar(canonical, '0.8');
  }

  // Páginas legais
  for (const chave of ['sobre', 'contato', 'privacidade', 'termos', 'aviso-afiliados']) {
    const canonical = absoluto(`/${chave}/`);
    await escrever(path.join(chave, 'index.html'), paginaLegal(chave, canonical));
    registrar(canonical, '0.3');
  }

  // Sitemap e robots
  const itens = paginas
    .map(
      (p) =>
        `  <url>\n    <loc>${esc(p.url)}</loc>\n    <lastmod>${hoje}</lastmod>\n    <priority>${p.prioridade}</priority>\n  </url>`
    )
    .join('\n');
  await escrever('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${itens}\n</urlset>\n`);
  await escrever('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${absoluto('/sitemap.xml')}\n`);

  // Assets
  await cp(path.join(raiz, 'assets'), path.join(dist, 'assets'), { recursive: true });

  // Arquivos soltos na raiz (ex.: googleXXXX.html para verificação do Search Console)
  const publico = path.join(raiz, 'public');
  if (existsSync(publico)) {
    await cp(publico, dist, { recursive: true });
    console.log('Arquivos de public/ copiados para a raiz do site.');
  }

  console.log(`Pronto: ${paginas.length} páginas em dist/`);
  if (ufs) console.log(`Dados SINAPI: ${Object.keys(ufs).length} estados, referência ${Object.values(ufs)[0].mes}`);
}

main().catch((erro) => {
  console.error('Falha ao gerar o site:', erro);
  process.exit(1);
});
