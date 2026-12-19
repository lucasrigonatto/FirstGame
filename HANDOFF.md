# Lumenvale — handoff detalhado

Documento para continuar o projeto com outra IA ou com o próprio autor.
Ele descreve **o que existe hoje no código**, **o que foi verificado**, **o que ainda não existe** e **a ordem sugerida daqui para frente**.

Data do estado: 19 de dezembro de 2026.
Repositório local: `C:\Users\lucas\lumenvale`
Branch: `master`
Único commit: `d657581` — `Add the playable Havenbrook town and field slice.`
Working tree no momento deste handoff: limpa, antes deste arquivo.

---

## 1. O que é o projeto

**Lumenvale** é um ARPG isométrico no navegador, em Three.js + TypeScript.

A ideia original mistura três referências clássicas, sem copiar nomes, mapas, monstros ou arte:

- **MU Online:** asas/auras visíveis, itens `+0..+15` com brilho crescente, invasão em ondas, buffs de party, dano alto e rápido, reset/prestígio.
- **Ragnarok Online:** classes com evolução, cartas que dropam de monstros e encaixam em equipamento, cidades com NPCs e lojas, MVP raro com anúncio, visual colorido e leve.
- **Old School RuneScape:** skills separadas que sobem com o uso, coleta em nós do mundo, economia de itens, quests curtas, grind simples.

Nome de trabalho antigo: **Aetherfall**. Foi trocado para **Lumenvale**.
A vila inicial se chama **Havenbrook**.

Direção de arte pedida: fantasia clara, colorida, aconchegante. Tudo procedural. Sem assets externos nesta etapa.

O plano original foi dividido em prompts:

1. Mundo e cidade
2. Combate e classes
3. Skills OSRS e economia
4. Personagens Tripo3D + rig
5. VFX com referência em vídeo
6. Mini-MVP e invasão

**Só o Prompt 1 foi implementado.**

---

## 2. Como rodar

Pré-requisitos vistos nesta máquina:

- Node `v22.22.1`
- npm `10.9.4`

```bash
cd C:\Users\lucas\lumenvale
npm install
npm run dev
```

O Vite sobe em `http://localhost:5173/`.

Outros scripts:

```bash
npm run build    # tsc && vite build
npm run preview
```

Controles atuais:

- `WASD`: andar relativo à câmera
- Clique esquerdo no chão: andar até o ponto
- Roda do mouse: zoom

Build de produção já foi executado com sucesso. O bundle JS ficou em ~589 kB minificado / ~150 kB gzip, quase todo Three.js. O Vite avisou chunk acima de 500 kB. Isso é esperado nesta fase e ainda não foi tratado com code-splitting.

---

## 3. Stack e restrições técnicas

| Item | Valor |
| --- | --- |
| Bundler | Vite `^8.4.3` (instalado `8.4.4`) |
| Linguagem | TypeScript `~7.0.2` |
| 3D | Three.js `^0.187.0` |
| Tipos | `@types/three` `^0.187.0` |
| Template | Vite `vanilla-ts` |
| Módulo | `"type": "module"` |
| HTML | `#game` em tela cheia |
| Assets 3D | nenhum GLB/GLTF ainda |
| Áudio | nenhum |
| Save | nenhum |
| Multiplayer | nenhum, e o plano manda não começar por WebSocket/Colyseus |

`tsconfig.json` importante para quem for editar:

- `verbatimModuleSyntax: true` → tipos precisam de `import type`
- `erasableSyntaxOnly: true` → sem `enum`; usar union ou objeto `as const`
- `allowImportingTsExtensions: true` → imports locais usam `.ts`
- `noUnusedLocals` e `noUnusedParameters` ligados
- `strict` não está explícito no arquivo gerado pelo template atual, mas o código foi escrito de forma estrita

Three.js addons usados:

- `three/addons/renderers/CSS2DRenderer.js` para name tags HTML sobre o mundo

---

## 4. Arquitetura atual

O jogo é um loop único em `src/scene.ts`. Não há ECS, state machine global, nem pasta de sistemas de combate/inventário.

```
index.html
  src/main.ts          bootstrap
  src/style.css        HUD, name tags, marcador de quest
  src/scene.ts         renderer, câmera, luz, input, loop
  src/world.ts         constantes e tipos compartilhados
  src/collision.ts     bloqueio e deslize 2D no plano XZ
  src/player.ts        cápsula do jogador, WASD, click-to-move
  src/npc.ts           NPCs placeholder e lista da vila
  src/nametag.ts       CSS2DObject com nome e "!"
  src/town.ts          Havenbrook procedural
  src/field.ts         campo, rio, lagoa, pinheiros, rochas
  src/textures.ts      texturas canvas procedurais
```

Skills de método, copiadas do repositório público MengTo/Skills, em `.muse/skills/`:

- `game-vfx`
- `character-rig`
- `aaa-realism-persistence`
- `build-isometric-arpg`
- `build-game-camera-controls`
- `author-game-levels`
- `site-3d-game-structures`
- `test-playable-web-games`

Essas skills são referência de método. A ideia do jogo é original. Não copiar o ARPG Alderford do Meng To.

Contrato atual de um pedaço de mundo:

```ts
type WorldBuild = {
  group: THREE.Group;
  obstacles: Obstacle[];
  update: (time: number, dt: number) => void;
};
```

`town.ts` e `field.ts` devolvem isso. `scene.ts` junta os obstáculos numa lista só e passa para o jogador.

---

## 5. Sistema de coordenadas e escala

- Three.js padrão: **Y para cima**, chão no plano `Y = 0`
- **+Z** aponta para o sul, na direção do portão e do campo
- **-Z** aponta para o norte da vila, onde ficam as barracas
- **+X** é leste, lado da forja
- **-X** é oeste, lado da estalagem

O mundo jogável é **plano**. Não há rampa, ponte elevada, interior ou segundo andar. Isso segue a skill `author-game-levels`: colisão, navegação e movimento ficam no mesmo plano.

Limites de caminhada em `WORLD_BOUNDS`:

- `minX: -68`, `maxX: 68`
- `minZ: -30`, `maxZ: 96`

Jogador:

- raio de colisão `0.42`
- velocidade `7.4` unidades/segundo
- spawn em `(0, 0, 11.5)`, um pouco ao sul da fonte

Vila:

- meia-largura `TOWN_HALF = 22`
- portão sul em `GATE_Z = 22`
- meia-abertura do portão `GATE_HALF_WIDTH = 3.4`

---

## 6. Câmera, render e luz

Arquivo: `src/scene.ts`

Renderer:

- `WebGLRenderer` com antialias
- pixel ratio limitado a 2
- sombras `PCFSoftShadowMap`
- `outputColorSpace = SRGBColorSpace`

Câmera:

- `OrthographicCamera`
- yaw fixo de **45°** (`Math.PI / 4`)
- pitch **0.58 rad** (~33°)
- distância de offset **42**
- near `0.1`, far `220`
- follow suave do ponto de olhar com `1 - exp(-6 * dt)`
- o olhar fica em `y = 1.1` sobre o jogador
- zoom pela roda: `viewSize` começa em **15**, multiplica por `1.08` ou `0.92`, clamp **9..30**
- frustum: `left/right = ±viewSize * aspect`, `top/bottom = ±viewSize`

A câmera **não** orbita, **não** faz lock-on, **não** treme, **não** trata oclusão de prédio/árvore.

Luz:

- hemisphere `0xbfe7ff` / `0x6aa34a`, intensidade `1.05`
- sol direcional `0xfff1d0`, intensidade `1.55`, posição `(28, 42, 18)`
- sombra 2048, frustum ortográfico `-50..50`
- fundo e fog: `0x8fd4f5`, fog de 70 a 140

Luzes locais existentes:

- 4 lampiões na praça, cada um com `PointLight` `0xffc56a`
- 1 luz de fogo na forja, `PointLight` `0xff8a3a`, intensidade oscilando

Não há pós-processamento, bloom, tone mapping customizado nem quality tiers.

---

## 7. Input e movimento

Arquivo: `src/scene.ts` + `src/player.ts` + `src/collision.ts`

Teclado:

- usa `event.code`: `KeyW`, `KeyA`, `KeyS`, `KeyD`
- `W` anda na direção frontal da câmera projetada no chão
- `S` anda para trás
- `A`/`D` andam para os lados da câmera
- qualquer tecla de movimento cancela o destino do clique

Clique:

- só botão esquerdo
- raycast contra o plano `Y = 0`, não contra meshes
- grava um `moveTarget`
- mostra um anel amarelo no destino
- o anel some quando o jogador chega a menos de ~0.45 de distância (`dx² + dz² < 0.2`)

Movimento:

- o jogador sempre anda em linha reta até o alvo ou na direção das teclas
- velocidade constante, sem aceleração
- o corpo gira com `atan2(dir.x, dir.z)`
- durante o andar, corpo/cabeça/cabelo fazem um bob senoidal pequeno
- `dt` do loop é limitado a `0.05`

Colisão:

- obstáculos `aabb` ou `circle`
- o jogador é um círculo no XZ
- `resolveMove` tenta o passo direto
- se o passo direto não sair do lugar, tenta desviar em ±0.55, ±1.1, ±1.65 rad
- isso **não é pathfinding**. Funciona para contornar o rio até o vau na maior parte dos casos, mas pode falhar em cantos, becos e cliques atrás de prédios
- NPCs, fonte, prédios, muralha, árvores, rochas, rio e lagoa bloqueiam
- lampiões **não** bloqueiam
- o vau do rio é um vão caminhável em `|x| < 3.3`

Não existe:

- clique em NPC
- clique em monstro
- hover/cursor contextual
- touch/mobile
- pause
- remapeamento de teclas

---

## 8. Jogador atual

Arquivo: `src/player.ts`

Placeholder procedural, ainda sem classe, HP, arma ou animação de verdade:

- cápsula verde `0x2f9e78`
- cabeça bege
- cabelo castanho em semi-esfera
- name tag **Você**
- sombra projetada

Não existe:

- inventário
- equipamento
- stats
- nível
- morte
- ataque
- interação com NPC

---

## 9. NPCs atuais

Arquivo: `src/npc.ts`

Todos são o mesmo placeholder: cápsula colorida + cabeça + cabelo. Ficam parados, com um bob vertical mínimo. Cada um vira obstáculo circular de raio `0.55`.

| Nome | Posição (x, z) | Cor da túnica | Quest `!` | Papel pretendido, ainda não jogável |
| --- | --- | --- | --- | --- |
| Anciã Rowan | `(0, 5.4)` | `0x6b4ea3` | sim | quest inicial da vila |
| Mira | `(-11.2, -6.4)` | `0xd46a8a` | não | estalagem |
| Torren | `(10.6, -4.8)` | `0x8a4b2a` | sim | ferreiro / forja |
| Lila | `(-4.6, -11.4)` | `0x2f8f8a` | não | barraca oeste |
| Pim | `(4.8, -11.6)` | `0xd0892a` | não | barraca leste |
| Guarda Bren | `(2.8, 19.4)` | `0x3d5f8a` | não | portão sul |

O `!` é só visual. Não há diálogo, aceite de quest, loja nem fala.

Name tags:

- HTML via `CSS2DRenderer`
- overlay sem pointer events
- jogador em verde escuro
- NPCs em marrom escuro
- marcador dourado `!` com animação de sobe-e-desce

---

## 10. Havenbrook — o que foi construído

Arquivo: `src/town.ts`

Chão:

- círculo de paralelepípedo/cobble com textura canvas, raio `21.6`, `y = 0.02`
- a praça é circular; os cantos dentro da muralha quadrada ficam com grama do campo por baixo

Muralha:

- pedra `0xb7aa98`, altura `2.4`, espessura `0.7`
- fecha norte, oeste, leste e sul
- abertura sul no portão
- duas torres `1.4 x 3.6 x 1.4` nas laterais do portão
- tudo isso entra na colisão

Fonte no centro `(0, 0)`:

- bacia de pedra
- água cilíndrica translúcida
- coluna e tigela superior
- 10 gotas animadas caindo
- obstáculo circular raio `2.55`

Estalagem:

- prédio em `(-13.2, -8.4)`, tamanho `8.2 x 6.6`, parede `3.4`
- telhado vermelho `0xc44536`
- porta e duas janelas na face `+Z`
- placa dourada sem texto
- Mira fica na frente
- não há interior

Forja:

- prédio em `(12.4, -7.2)`, tamanho `7.2 x 6.2`, parede `3.1`
- telhado marrom `0x5a463c`
- chaminé
- brasa emissiva
- bigorna
- 14 bolhas de fumaça subindo e sumindo
- luz de fogo oscilando
- Torren fica na frente
- a colisão usa o AABB do prédio inteiro, então o jogador não entra na área da bigorna/fogo

Barracas:

- oeste `(-5.2, -13.2)`, toldo vermelho/creme, Lila
- leste `(5.4, -13.2)`, toldo azul/creme, Pim
- balcão de madeira, 4 postes, 3 caixas coloridas de “mercadoria”

Lampiões em `(-8, 8)`, `(8, 8)`, `(-8, -2)`, `(8, -2)`.

Texturas da vila, geradas em canvas a cada load:

- cobble
- reboco
- listras do toldo

Como usam `Math.random()`, o desenho muda a cada refresh.

---

## 11. Campo — o que foi construído

Arquivo: `src/field.ts`

Chão:

- plano de grama `240 x 240`, centro `(0, 0, 30)`, textura canvas com manchas, lâminas e florzinhas
- caminho de terra `3.4 x 52` em `(0, 0.03, 46)`, saindo do portão para o sul

Rio:

- faixa de água `90 x 6.2` em `z = 48`
- margens bege em `z = 44.7` e `z = 51.3`
- vau de pedra `5.2 x 6.4` em `(0, 48)`
- a água sobe/desce 0.01 em seno, só visual
- colisão: dois AABBs, oeste `x -46..-3.3` e leste `x 3.3..46`, `z 45.1..50.9`
- o jogador não entra na água; atravessa só pelo vau

Lagoa de pesca, ainda só visual:

- círculo de água em `(16.5, 64)`, raio visual `5.4`
- 3 anéis de ondulação expandindo e sumindo
- obstáculo circular raio `5.5`
- não há pesca, clique especial nem peixe

Pinheiros, 17 no total, cada um tronco + 3 cones, escala variável:

```
(-18,30,1.1) (-22,36,0.9) (-16,40,1.2) (-26,58,1)
(-20,70,1.15) (-12,78,0.95) (22,32,1.05) (26,38,0.88)
(20,54,1.2) (28,60,1) (24,74,1.1) (10,82,0.92)
(-8,86,1.05) (32,46,0.8) (-32,44,0.85) (6,28,0.7) (-7,27,0.75)
```

Cada pinheiro bloqueia com círculo `0.55 * scale`.

Rochas, 7 no total. `ore = true` ganha um cristal laranja. Ainda não são nós de mineração clicáveis:

| x | z | scale | minério |
| --- | --- | --- | --- |
| -14 | 58 | 1.2 | sim |
| -16.4 | 60.2 | 0.9 | sim |
| -12.2 | 61 | 0.8 | não |
| -18 | 66 | 1.1 | sim |
| 8 | 72 | 1 | não |
| -4 | 76 | 0.85 | sim |
| 28 | 68 | 1.15 | não |

Cada rocha bloqueia com círculo `0.7 * scale`.

Não há monstros no campo.

---

## 12. HUD atual

Arquivos: `src/scene.ts`, `src/style.css`

Canto superior esquerdo:

- título **Lumenvale**
- subtítulo **Vila de Havenbrook · campo além do portão**

Canto inferior esquerdo:

- `WASD ou clique no chão para andar`
- `Roda do mouse para zoom`

Não há:

- orbes de HP/MP
- barra de XP
- hotbar
- inventário
- painel de skills
- ouro
- minimapa
- diálogo
- banner de MVP/invasão
- números de dano

---

## 13. O que foi verificado de verdade

Verificação feita no navegador interno, com o Vite em `localhost:5173`:

- a página abre com título Lumenvale
- 1 canvas WebGL
- 7 name tags: 6 NPCs + jogador
- 2 marcadores `!`
- spawn na praça, fonte, estalagem, barracas, forja, muralha e portão visíveis
- clique no caminho sul tira o jogador da vila pelo portão
- clique na água do rio faz o jogador parar na margem; posição medida `z ≈ 44.74`, coerente com o AABB do rio e o raio `0.42`
- clique no lado sul do rio, fora do vau, conseguiu atravessar com o desvio de steering
- lagoa, ondulação, pinheiros e rochas aparecem no campo
- `D` move o jogador
- roda/wheel altera o zoom
- fumaça da forja aparece ao chegar perto
- `npm run build` passou

O que **não** foi verificado de forma completa:

- mobile/touch
- viewport estreito
- reduced motion
- sessão longa / vazamento de memória
- todos os cantos da muralha
- clique atrás de cada prédio
- gamepad
- build publicado em host

---

## 14. Limitações e dívidas técnicas conhecidas

Estas coisas existem e funcionam no nível atual, mas vão atrapalhar as próximas etapas se forem ignoradas.

1. **Não há loop de jogo.** Dá para andar. Não dá para lutar, coletar, falar, comprar ou progredir.
2. **Quest `!` é enfeite.** Rowan e Torren não abrem diálogo.
3. **Nós de mineração e pesca são só cenário.**
4. **Click-to-move não tem pathfinding.** Steering local resolve alguns bloqueios e falha em outros.
5. **Câmera não trata oclusão.** Árvore ou prédio pode cobrir o jogador.
6. **Personagens são cápsulas.** Sem rig, arma, asa ou animação de ataque.
7. **Texturas mudam a cada reload** por causa de `Math.random()`.
8. **Colisão da forja/estalagem é o prédio inteiro.** Interiores e interação na porta ainda não existem.
9. **Obstáculos são estáticos.** Quando houver monstros, a lista precisa deixar de ser montada uma vez só no boot.
10. **Não há testes automatizados.**
11. **Não há fixtures de review** (`?debug=...`) recomendadas pelas skills de ARPG/QA.
12. **Não há áudio.**
13. **Não há save.**
14. **HUD é mínimo.** Combate e skills vão exigir uma camada de UI de verdade.
15. **`scene.ts` já concentra input, câmera, HUD e loop.** Combate, inventário e quests não devem continuar inchando esse arquivo.
16. **Direção de arte ainda é blockout procedural.** Serve para jogar o espaço, não para o visual final.

---

## 15. O que o plano pede e ainda não foi feito

### Prompt 2 — Combate e classes

Pedido original:

- clique esquerdo com ataque melee e hitbox em arco
- números de dano, hit pause, screen shake
- hotbar `1-4`:
  - `1` Power Slash, arco luminoso estilo MU
  - `2` Fire Bolt
  - `3` Heal
  - `4` buff com aura e asas no jogador
- orbes de HP/MP nos cantos inferiores
- barra de XP
- pilar de luz no level-up
- classe inicial **Novice**
- no nível 5, escolher **Swordsman**, **Mage** ou **Archer**
- a classe muda stats e a skill `1`
- inimigos no campo: slimes originais (não copiar Poring), lobos, goblins
- aggro, perseguição, respawn
- drop raro de carta a 1%, inventário, socket na arma, ícone no tooltip

Estado: **nada disso existe.**
Conflito a resolver: hoje o clique esquerdo só anda. Combate no mesmo botão precisa de regra clara, por exemplo clique no chão anda e clique no monstro ataca.

### Prompt 3 — Skills OSRS e economia

Pedido original:

- skills com XP e nível próprios: Combat, Mining, Fishing, Cooking, Smithing
- mineração: clicar rocha, golpe de picareta, drop de minério, nó esgota e respawna
- pesca: clicar lagoa, espera com boia, peixe
- culinária: peixe na fogueira, chance de queimar em nível baixo
- forja: fundir barra, craftar espada, enhance `+1..+15` com brilho MU (branco, azul, ouro, aura vermelha)
- ouro, venda em NPC, inventário em grade, drag para equipar
- painel de skills no estilo OSRS

Estado: **nada disso existe.** As rochas, a lagoa e a forja já estão no mapa como âncoras visuais.

### Prompt 4 — Modelos e rig

Pedido original:

- gerar no Tripo3D: herói/heroína, slime, lobo, goblin, ferreiro, estalajadeira
- exportar GLB para `public/models/`
- carregar com GLTFLoader
- rig em partes, socket de arma
- idle/walk/attack/hit/death procedurais
- pés no chão
- slime com squash and stretch
- asas em mesh separado, flap, glow conforme enhance

Estado: **nada disso existe.** Não há pasta `public/models/`. Os placeholders atuais devem ser trocados um a um.

### Prompt 5 — VFX

Pedido original:

- referência em vídeo curto de cada magia
- extrair frames
- recriar em Three.js com timing de dano testado
- Power Slash com rastro, Fire Bolt com partículas, pilar de level-up, aura de asas

Estado: **nada disso existe.** A skill `game-vfx` já está em `.muse/skills/game-vfx/SKILL.md`.

### Prompt 6 — Mini-MVP e invasão

Pedido original:

- mini-MVP a cada 5 minutos no campo
- anúncio no mapa
- barra grande de HP
- AoE telegrafado
- drop raro garantido
- invasão: ondas de goblins no portão, contador e baú

Estado: **nada disso existe.**

### Depois da v1, também não feito

- segunda cidade
- bioma de neve/deserto
- party com bots
- save em `localStorage`
- deploy Netlify/Vercel/GitHub Pages
- multiplayer de verdade

---

## 16. Loop jogável alvo da v1

O plano define este loop. Hoje só o começo espacial existe: nascer na cidade e andar até o campo.

```
Nascer na cidade
  -> pegar quest com NPC
  -> sair para o campo
  -> matar monstros (carta rara)
  -> coletar minério / peixe
  -> voltar, forjar / vender
  -> subir skill
  -> enfrentar mini-MVP
```

Qualquer próxima etapa deve aproximar esse loop, sem abrir um segundo mapa, party ou multiplayer.

---

## 17. Ordem sugerida daqui para frente

A skill `build-isometric-arpg` pede fatia vertical jogável, nesta ordem:

1. movimento, câmera, colisão
2. um verbo de combate
3. um inimigo
4. uma recompensa
5. um objetivo

O item 1 já está feito, com as dívidas da seção 14.

Sugestão prática para a próxima sessão:

### Etapa A — base para sistemas

Antes de encher a tela de skill:

- criar um estado de jogo serializável: posição, HP, classe, inventário vazio
- separar input de “andar” e “agir”
- criar um registro de entidades com id estável
- expor fixtures simples, por exemplo `?spawn=field` e `?spawn=forge`
- decidir a regra do clique esquerdo

### Etapa B — Prompt 2 mínimo, não o pacote inteiro de uma vez

Fatia jogável recomendada:

1. um slime original no campo
2. clique no slime = ataque melee
3. número de dano + morte + respawn
4. XP e level-up simples
5. só depois hotbar, 3 classes, carta e asas

Isso entrega combate de verdade sem esperar inventário completo.

### Etapa C — primeira quest curta

- clique na Anciã Rowan
- diálogo simples
- objetivo: matar N slimes ou chegar no campo e voltar
- o `!` passa a significar alguma coisa

### Etapa D — Prompt 3 em cima dos nós que já existem

- minerar as rochas com cristal
- pescar na lagoa
- vender para Lila ou Pim
- forjar com Torren
- painel de skills

### Etapa E — visual

- só depois de o loop acima estar jogável: GLB, rig, VFX, mini-MVP, invasão

Não começar por:

- multiplayer
- segunda cidade
- Tripo3D de todos os personagens
- polish AAA de água/grama

---

## 18. Regras para a próxima IA

1. Trabalhar em `C:\Users\lucas\lumenvale`, não na home do usuário.
2. Manter nomes originais. Não usar Poring, Prontera, Glast Heim, nomes de skills/itens de MU/RO/OSRS.
3. Não copiar o jogo Alderford. Usar as skills só como método.
4. Continuar procedural até a etapa de modelos.
5. Preservar a câmera isométrica, o follow e o zoom, a menos que o usuário peça mudança.
6. Manter o mundo no plano `Y = 0` enquanto o level design atual valer.
7. Não inventar multiplayer agora.
8. Jogar no navegador depois de mudar movimento, combate, UI ou mapa. Screenshot parado não basta.
9. Commit só quando o usuário pedir. O plano original pedia commit a cada etapa funcionando; confirmar com o usuário antes de gravar.
10. Não colocar segredo, token ou senha em arquivo.
11. Se for adicionar combate, o dano tem que nascer da simulação, não da animação. Efeito visual consome o evento de hit.
12. Trocar placeholder por GLB um personagem por vez.
13. Ler `.muse/skills/build-isometric-arpg/SKILL.md` e `.muse/skills/test-playable-web-games/SKILL.md` antes de expandir o loop.
14. Para VFX, ler `.muse/skills/game-vfx/SKILL.md`. Para modelo/rig, `.muse/skills/character-rig/SKILL.md`. Para polish visual, `.muse/skills/aaa-realism-persistence/SKILL.md`.

---

## 19. Mapa rápido de arquivos para edição

| Quero mudar... | Começar por |
| --- | --- |
| câmera, zoom, luz, loop, clique no chão | `src/scene.ts` |
| velocidade, spawn, WASD, destino do clique | `src/player.ts` |
| bloqueio, deslize, steering | `src/collision.ts` |
| limites, raio, constantes | `src/world.ts` |
| prédios, fonte, muralha, forja | `src/town.ts` |
| grama, rio, lagoa, árvores, rochas | `src/field.ts` |
| lista e visual dos NPCs | `src/npc.ts` |
| name tag / `!` | `src/nametag.ts`, `src/style.css` |
| texturas procedurais | `src/textures.ts` |
| HUD visual | `src/style.css`, HTML criado em `src/scene.ts` |

Quando combate, inventário, quest e skills entrarem, criar arquivos novos. Não concentrar isso em `scene.ts`.

Sugestão de arquivos futuros, ainda inexistentes:

- `src/game-state.ts`
- `src/combat.ts`
- `src/enemies.ts`
- `src/inventory.ts`
- `src/skills.ts`
- `src/quests.ts`
- `src/ui.ts`
- `src/loot.ts`

---

## 20. Checklist de aceite da etapa atual

Use isto para saber se o Prompt 1 continua intacto depois de qualquer mudança:

- [ ] o jogo abre em `npm run dev`
- [ ] câmera isométrica segue o jogador
- [ ] zoom in/out funciona e respeita o clamp
- [ ] WASD anda relativo à câmera
- [ ] clique no chão anda até o ponto
- [ ] o jogador não atravessa muralha, prédio, fonte, NPC, árvore, rocha, rio ou lagoa
- [ ] o portão sul continua aberto
- [ ] o vau continua sendo o cruzamento do rio
- [ ] os 6 NPCs aparecem com nome
- [ ] Rowan e Torren mostram `!`
- [ ] fonte, fumaça da forja e ondulação da lagoa continuam animadas
- [ ] `npm run build` passa

---

## 21. Resumo de uma frase

Lumenvale hoje é um blockout jogável de Havenbrook e do campo sul: câmera isométrica, andar, colisão, NPCs e cenário procedural. Combate, classes, skills, economia, quests, modelos, VFX, MVP e invasão ainda são plano, não código.
