# CineForge Studio

Editor de vídeo profissional que roda inteiro no navegador e pode ser publicado no GitHub Pages. Nada é enviado para servidor: os vídeos ficam no computador de quem edita.

Interface em português do Brasil (com inglês, francês, tcheco, turco, vietnamita e chinês disponíveis em *Configurações do projeto → Editor → Idioma*).

## O que tem

- Linha do tempo com várias faixas de vídeo, áudio, títulos e gráficos
- Cortar, aparar, dividir, excluir com fechamento, marcadores, quadros-chave
- Transições, efeitos, correção de cor (rodas, curvas, LUT), máscaras, chroma key
- Mixagem de áudio com efeitos, redução de ruído, detecção de batidas
- Legendas (SRT, WebVTT e outros formatos)
- Exportação MP4 (H.264/H.265), WebM, ProRes, áudio e sequência de imagens, com WebCodecs e aceleração por hardware
- Salvamento automático no navegador (IndexedDB)

## Desempenho em projetos enormes

Medido numa máquina virtual sem GPU (renderização por software), com uma linha do tempo de 60 faixas e 30.000 clipes. Valores medianos por quadro, antes e depois das otimizações deste repositório:

| Ação | Antes | Depois |
|---|---|---|
| Arrastar um clipe | 552 ms | 46 ms |
| Zoom na linha do tempo | 398 ms | 69 ms |
| Rolagem horizontal | 77 ms | 18 ms |
| Selecionar todos os clipes | 5,2 s | 1,0 s |
| Dividir um clipe | 1,35 s | 0,22 s |

O que mudou:

- **Faixas virtualizadas na vertical:** faixas fora da tela mantêm a altura, mas não montam clipes (antes todas as faixas desenhavam seus clipes).
- **Busca de áudio vinculado indexada por tempo:** antes, cada clipe visível percorria todos os clipes do projeto.
- **Um índice de parceiros por faixa:** o índice de J/L-cuts era reconstruído para cada clipe.
- **Seleção sem custo quadrático:** selecionar tudo comparava cada clipe com todos os outros.
- **Duração do projeto e verificações de áudio guardadas por faixa:** só a faixa editada é recalculada.
- **Rótulo de camada da prévia adiado:** não é recalculado a cada movimento enquanto você arrasta.

## Rodar no seu computador

Requer Node.js 22 e pnpm 11.

```bash
pnpm install
pnpm --filter @openreel/core build:wasm
pnpm dev
```

## Publicar no GitHub Pages

O workflow `.github/workflows/pages.yml` compila o editor a cada push na `main`. A publicação só acontece quando o repositório é público e, em *Settings → Pages*, a origem está em **GitHub Actions**. O endereço fica `https://<usuário>.github.io/<repositório>/`.

As funções de IA (opcionais) chamam a OpenAI, a Anthropic ou a ElevenLabs direto do navegador com a chave que cada pessoa informa no editor.

## Licença

O CineForge Studio tem **licença dupla**:

- **[PolyForm Noncommercial 1.0.0](LICENSE)** (grátis): uso pessoal, estudo, pesquisa, hobby e uso por escolas, universidades, ONGs e órgãos públicos, inclusive com modificações.
- **[Licença comercial](COMMERCIAL-LICENSE.md)** (paga): necessária para qualquer uso por empresas ou com fins lucrativos, como vender, hospedar como serviço pago, incluir em outro produto ou usar dentro de uma empresa.

## Créditos

Baseado no [OpenReel Video](https://github.com/Augani/openreel-video), de Augustus Otu e colaboradores. O código original do OpenReel continua sob a licença MIT, cujo aviso está em [LICENSE-OpenReel](LICENSE-OpenReel) e é publicado junto com o site em `LICENSE-OpenReel.txt`. As licenças acima valem para o que o CineForge Studio acrescenta.

O README original do OpenReel está em [docs/openreel/README-openreel.md](docs/openreel/README-openreel.md).
