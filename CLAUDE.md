# Método Feminino — contexto do projeto

Produto low-ticket (R$37) de 21 dias para firmar o braço ("tchauzinho") de mulheres 35–60+. Venda via Meta Ads → quiz → checkout Cakto. Responder sempre em português informal, direto e honesto.

## Onde está cada coisa
- `metodo-feminino/` — site publicado no Vercel (projeto `metodo-feminino`, team `team_tV5UuN7z8piN8EbvfoNHPFue`). Publicar com `create_deployment` (gitSource github edwargas96-rgb/Atelie-de-Natal, branch `claude/clever-ride-xng7b6`, sha do último commit, target production).
  - `index.html`, `perguntas.js` (roteiro e CONFIG do quiz; checkout = https://pay.cakto.com.br/32wqok7_1387605 com cupom MEAMO (97→37) aplicado via ?coupon=), `quiz.js`, `style.css` — quiz 4P's com VSL no carregamento, resultado com IMC, carrossel de bônus girando, sugestão do order bump ("Complete seu plano"), cartão de presente com cupom MEAMO e garantia incondicional de 7 dias.
  - `demo/` — demo do app dentro do quiz (Dia 1 aberto, dias 2–21 e bônus borrados com cadeado). Evento Pixel `DemoApp`.
  - `personagem/` — página que gera o vídeo `assets/aula1-musculo-dormindo.mp4`.
  - `app/` — ÁREA DA ALUNA (https://metodo-feminino.vercel.app/app/): `login.html` (código por e-mail), `index.html` (app gamificado com abas Treino/Receitas/Bônus/Perfil; texto do exercício em cima e aula embaixo; cronômetro de descanso acima das abas; botão "Baixar o app" no Perfil = PWA com `manifest.webmanifest`, ícones e `sw.js`), `aulas.js` (aulas passo a passo), `personagem.js` (boneca de frente), `nuvem.js` (Supabase), `supabase.js` (lib local; carregada depois da tela pronta), `bonus.html?b=` (4 bônus), `treinos/dia-01..21.mp4`, `boneca/` (peças recortadas da boneca).
- `previas/` — cópias de trabalho (app-gamificado, area-aluna com `treino.html` que gera os vídeos de treino).
- Scripts de gravação (Playwright + ffmpeg) ficam fora do repo; os vídeos de treino são gravados de `area/treino.html?dia=N`.

## Boneca das aulas (regra fixa)
- Montada com peças PNG recortadas das folhas que a dona gerou no ChatGPT (`boneca/l-*` de lado, `boneca/f-*` de frente).
- TODAS as peças na mesma escala do desenho (braço ~0,9 da escala do tronco). Nunca esticar braço/perna para caber no esqueleto: ajustar o esqueleto às peças.
- Anatomia real: braço sobe pela frente, nunca gira por trás.
- Exercícios de lado usam `AULAS` em aulas.js; de frente (círculos, lateral, desenvolvimento, abraço) usam `FRENTE` + personagem.js. Conferir um quadro de cada exercício antes de publicar.

## Supabase (conta nobilexcd, projeto `metodo-feminino`, id `wzsydnijxuxmcgcchjri`, sa-east-1)
- Tabelas: `alunas` (email, nome, status ativa/bloqueada, pedido), `progresso` (user_id, dados jsonb — RLS só a própria aluna ativa), `webhook_log`, `config` (chave `cakto_token`, sem acesso público).
- Funções: `aluna_ativa(email)` (login checa antes de mandar código), `sou_aluna()`.
- Edge function `cakto-webhook` (verify_jwt false, token na URL `?t=`). Já testada com os 3 eventos da Cakto (aprovada libera; refund/chargeback bloqueiam). URL já cadastrada na Cakto.
- Receitas (order bump, checkout avulso https://pay.cakto.com.br/36wc937_1389648): webhook grava `acessos(email, produto)`; produto com "receita" no nome → `receitas`, senão `metodo` (+ `alunas`). Reembolso das receitas não bloqueia o login. Tabela `receitas(dia, arquivo)` só lê quem tem `tem_receitas()`. Imagens em `app/receitas/` (r01-<hash>.webp completas, previa-01.webp borradas).
- Login: `signInWithOtp` + `verifyOtp` (código de 6 dígitos). Progresso sincroniza na nuvem via `nuvem.js`.

## Desempenho (testar sempre num celular fraco simulado: CPU 4x, 4G 1,6 Mbps/150 ms)
- Medição atual do app: treino aparece em ~1,15 s na 1ª vez, ~0,3–0,45 s ao reabrir, animação 60 fps.
- Regras: nada de lib de terceiros bloqueando a 1ª tela (supabase.js entra depois); fontes com media=print/onload; imagens de `app/boneca|receitas|treinos` com cache de 30 dias (vercel.json); `sw.js` = rede primeiro para páginas/JS, cache primeiro para imagens, nunca cacheia .mp4; registro do SW só após o load. Ao mudar imagens, trocar o nome do arquivo (cache immutable).

## Feito e testado
- Login por código funcionando (e-mail chega, código entra). Webhook da Cakto testado com aprovada/reembolso/chargeback e por produto (Método × Receitas).

## Pendências
1. Confirmar com uma compra real do Método + order bump se a Cakto manda o bump no mesmo aviso ou separado (olhar `webhook_log`) e se `?coupon=MEAMO` e `?email=` funcionam no checkout.
2. Domínio próprio (ainda não informado; nobilex.com.br é só o registrador) → e-mail pelo Resend (SPF/DKIM na Nobilex) + domínio no Vercel. Sem isso o e-mail do código usa o envio padrão do Supabase (limite baixo, pode cair no spam) — não abrir vendas assim.
3. Link de checkout do Grupo VIP R$14,90/mês (`window.VIP_LINK` no app).
4. Upsell ainda não definido. Meta Pixel ainda não instalado.
