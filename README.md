# Calcula Obra — site de calculadoras de construção

Site estático, sem dependências, que publica calculadoras de obra e reforma e páginas de custo de construção por estado com dados oficiais do IBGE (SINAPI).

## O que tem aqui

| Pasta | Conteúdo |
|---|---|
| `tools/` | Uma calculadora por arquivo. Cada uma define campos, fórmula, tabela, FAQ e produtos |
| `lib/layout.mjs` | Montagem das páginas (cabeçalho, rodapé, blocos, JSON-LD) |
| `build.mjs` | Gera o site completo em `dist/` |
| `scripts/sinapi.mjs` | Baixa o custo do m² por estado na API do IBGE |
| `scripts/testar.mjs` | Testa as 10 calculadoras com valores conhecidos |
| `scripts/servir.mjs` | Servidor local para conferir o resultado |
| `data/sinapi.json` | Dados do IBGE (gerado; não precisa versionar) |
| `dist/` | Site pronto para publicar |

## Como rodar

```powershell
cd D:\tiktok\calc-obra
node scripts/sinapi.mjs     # baixa os dados do IBGE
node build.mjs              # gera dist/
node scripts/testar.mjs     # confere as calculadoras
node scripts/servir.mjs     # abre em http://localhost:4173
```

## Como adicionar uma calculadora

1. Copie `tools/tinta.mjs` para `tools/minha-ferramenta.mjs`.
2. Ajuste `slug`, `titulo`, `resumo`, `categoria`, `campos`, `calcular`, `formatar`, `tabela`, `faq`, `produtos`, `aviso` e `fontes`.
3. **Regra importante:** `calcular()` e `formatar()` são serializadas para o navegador. Elas não podem usar nada de fora delas — só os parâmetros (`v`, `r`, `fmt`) e objetos globais como `DADOS`.
4. Rode `node build.mjs` e `node scripts/testar.mjs`.

O `formatar` recebe `fmt(numero, casas, 'moeda')`, que formata no padrão brasileiro.

## Publicação no GitHub Pages (custo zero)

1. Crie um repositório **público** no GitHub (o plano gratuito só publica repositórios públicos) e envie esta pasta.
2. No repositório: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Em **Settings → Secrets and variables → Actions → Variables**, crie:

| Variável | Valor |
|---|---|
| `SITE_URL` | `https://<seuusuario>.github.io` |
| `SITE_BASE` | `/<nome-do-repo>` — deixe vazio se o repositório se chamar `<seuusuario>.github.io` |

4. O workflow `.github/workflows/pages.yml` publica a cada push e republica todo mês com os dados novos do IBGE, rodando os testes antes.

Sem essas variáveis o site publica com a URL padrão de `config.mjs`. Para testar localmente com subpasta:

```powershell
$env:SITE_URL="https://seuusuario.github.io"; $env:SITE_BASE="/calc-obra"; node build.mjs
```

Se um dia quiser domínio próprio, basta apontar o DNS para o GitHub Pages e trocar `SITE_URL` e `SITE_BASE` (vazio).

## Monetização

Edite `config.mjs`:

- `afiliados.amazonTag`: sua tag do Amazon Associados.
- `afiliados.mlModelo` e `afiliados.shopeeModelo`: Mercado Livre e Shopee exigem link gerado no painel do afiliado; os links de busca são apenas fallback.
- `site.url`, `site.nome` e `site.email`: identidade do site.

O aviso de publicidade aparece no rodapé de todas as páginas e junto aos links de compra.

## Licença

Proprietária: todos os direitos reservados. Ninguém pode copiar, modificar, revender ou reutilizar o código, as fórmulas ou os textos sem autorização por escrito. Os detalhes estão em `LICENSE`.

O repositório é público porque o GitHub Pages gratuito só publica repositórios públicos. Isso significa que o código fica visível, mas a licença torna qualquer reutilização ou revenda ilegal sem sua permissão.

## Fontes dos dados

- Custo do m² por estado: IBGE, SINAPI, tabela 2296 do SIDRA (variáveis 48, 2119 e 2120).
- Consumos de material: médias de fichas técnicas de fabricantes e prática de obra. São editáveis em cada calculadora.

## Limites

As calculadoras são estimativas de referência. Não substituem projeto técnico, orçamento ou profissional habilitado. Dimensionamento elétrico e estrutural exige projeto.
