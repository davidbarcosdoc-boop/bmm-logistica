---
name: bmm-logistica
description: Orientações de produto, UX, arquitetura e fluxo de desenvolvimento do BMM Logística (Barcos Mogi Mirim). Use ao implementar, revisar ou planejar qualquer alteração neste projeto.
---

# Skill: BMM Logística — Barcos Mogi Mirim

## Objetivo e contexto

O **BMM Logística** é um sistema interno de controle de pedidos, embarcações, coletas e fretes da empresa **Barcos Mogi Mirim**. O nome do projeto é **BMM Logística** (repositório `bmm-logistics-flow`).

Esta skill consolida as decisões de produto, regras de interface, fluxos operacionais, dados de catálogo e práticas de desenvolvimento estabelecidas durante o trabalho com o usuário. Trate as decisões explícitas aqui como requisitos, não como sugestões.

## Regras obrigatórias de trabalho

1. **Não gerar imagens para este projeto.** Imagens ou capturas enviadas pelo usuário são referências visuais/funcionais. Não criar logos, ilustrações, mockups ou imagens geradas.
2. **Alterar o projeto diretamente no GitHub.** Não responder apenas com trechos de código quando o usuário solicitou uma mudança no sistema.
3. Trabalhar na branch **`develop`**. A branch **`main` deve permanecer intacta**, exceto quando o usuário autorizar explicitamente.
4. Antes de alterar um arquivo, buscar sua versão mais recente em `develop` e usar o SHA atual no update. Não reutilizar SHA antigo.
5. Fazer commits objetivos e descritivos. Informar ao usuário o commit criado e a branch alterada.
6. **Não afirmar que o Lovable está sincronizado, que o preview foi validado ou que o build passou sem verificar isso de fato.** GitHub e Lovable podem estar dessincronizados. Conferir o estado atual antes de declarar sincronização.
7. Não apagar nem sobrescrever dados reais para resolver problemas de interface. Preservar pedidos e dados existentes ao migrar catálogos ou estruturas.
8. Não presumir persistência em Supabase quando a implementação estiver usando seed/store/localStorage. Verificar o fluxo real antes de prometer gravação no banco.
9. Ao fazer mudanças de formulário, revisar também o objeto montado no salvamento, tipos, store e persistência: um campo visível não significa necessariamente que ele esteja sendo salvo.
10. Manter respostas em português, diretas e objetivas, com resumo do que mudou, commit e confirmação de que `main` foi preservada.

## Princípios de UX e produto

- Interface minimalista, funcional e orientada à operação diária.
- Priorizar clareza, leitura rápida e poucos passos.
- Evitar poluição visual, gráficos, indicadores automáticos, percentuais, KPIs e totais financeiros que não tenham sido solicitados.
- Não adicionar painéis, contadores, abas com contagens ou métricas por iniciativa própria.
- Reproduzir a estrutura das planilhas/referências do usuário quando solicitado.
- Em tabelas, respeitar os nomes, ordem e separação das colunas definidos pelo usuário; centralizar cabeçalhos e valores quando essa decisão estiver em vigor.
- Não “corrigir” medidas, nomes ou valores fornecidos pelo usuário por parecerem estranhos. Preservar os dados exatamente e perguntar apenas se houver ambiguidade que impeça a implementação.
- Não introduzir campos extras, automações ou comportamentos não pedidos.

## Estrutura operacional e navegação

### Menu lateral

A navegação principal deve ser unificada entre os perfis, conforme a decisão de produto atual. Ordem:

1. Dashboard
2. Pedidos
3. Barcos Prontos
4. Fretes Fechados
5. Transportadoras
6. Motoristas Parceiros

Rotas correspondentes registradas:
- Dashboard: `/dashboard`
- Pedidos: `/pedidos`
- Barcos Prontos: `/coletas`
- Fretes Fechados: `/transportes`
- Transportadoras: `/transportadoras`
- Motoristas Parceiros: `/motoristas`

Ao mexer em permissões, sidebar ou navegação mobile, conferir `src/lib/nav.ts`. A unificação da navegação não significa remover o controle de acesso: conferir as permissões de rota para cada perfil.

### Dashboard

A tela foi simplificada para ser operacional:
- Sem gráficos.
- Sem cards de KPI ou contagens automáticas.
- Sem somas financeiras automáticas.
- Sem seletor de período.
- Sem comparações automáticas como frete acima do estimado.
- Manter filtros operacionais, alertas de atenção necessários (ex.: atrasos/ocorrências abertas) e lista de envios.

### Estoque

A tela de estoque deve ser uma fila operacional simples:
- Remover cards de métricas como “Aguardando Preparação”, “Em Preparação”, “Prontos”, “Aguardando Coleta” e “Coletados Hoje”.
- Remover abas com contagens.
- Manter a lista/fila de itens e ações apropriadas ao estado de cada pedido.

### Tabela de Pedidos

Estrutura aprovada:
**ID | Data do Pedido | Prazo de Entrega | Cliente | Contato | Barco | Destino | Valor da NFe | Valor do Frete | Ações**

- Destino deve ser apresentado como cidade e UF.
- NFe e frete são valores distintos.
- Não reintroduzir colunas Transportadora, Motorista ou Status nessa tabela sem pedido explícito.
- Cabeçalhos e valores centralizados.

### Tabela de Transportadoras / Fretes

A tela foi transformada em uma tabela de fretes, não em um painel de métricas agregadas de transportadoras.

Estrutura aprovada:
**ID | Transportadora | Contato | Motorista | Contato | Destino | Valor Fechado | Status | Ações**

- Não exibir contagens automáticas de fretes em andamento/concluídos.
- Não usar status Ativa/Inativa da transportadora como status do frete.
- Usar o status do pedido/frete.
- Cabeçalhos e valores centralizados.
- Manter versão mobile enxuta.

## Fluxo “Novo Pedido”

O wizard tem **6 etapas**, nesta ordem:
1. Pedido
2. Embarcação
3. Destino
4. Transporte
5. Valores
6. Observações

Ao alterar a ordem ou a quantidade de etapas, revisar todos os condicionais por índice, indicadores de progresso, navegação anterior/próxima e salvamento final.

### Etapa 1 — Pedido: Dados para faturamento

Título interno: **Dados para faturamento**.

Campos e ordem exata atualmente solicitados:
1. Cliente
2. CPF/CNPJ
3. I/E
4. Endereço
5. Bairro
6. Cidade
7. UF
8. CEP
9. Contato 1
10. Contato 2
11. Email
12. Forma de Pagamento

Regras:
- UF deve ser um seletor de estados.
- Forma de pagamento oferece:
  - À vista
  - Entrada 30% + 10x sem juros
  - Entrada 50% + 12x sem juros
  - 6x sem juros
  - 12x com juros
  - Boleto 30 dias
  - Editável
- Ao selecionar “Editável” na forma de pagamento, mostrar um campo para informar a forma de pagamento personalizada.
- Ao salvar, usar o texto personalizado preenchido; se estiver vazio, manter “Editável” como fallback.
- Não remover campos da lista nem alterar a ordem sem pedido explícito.

### Etapa 2 — Embarcação: catálogo oficial

O seletor deve usar o catálogo de modelos de `src/lib/seed.ts`. Os modelos normais preenchem automaticamente comprimento, largura, altura e peso. A opção **Editável** permite escrever o nome do barco e preencher manualmente todas as dimensões e o peso.

A opção editável deve ser única e ficar no final:
- Nome exibido: **Editável**
- Ao selecionar, abrir uma nova linha/campo **Nome do barco**.
- Comprimento, Largura, Altura e Peso ficam livres para edição.
- Não manter variantes individuais com “Personalizado” no nome nem “Zara Especial”.
- Não recriar várias opções personalizadas por família.

#### Catálogo e medidas fornecidas pelo usuário

Unidades: comprimento/largura/altura em metros; peso em kg. Preservar valores exatamente como abaixo.

| Modelo | Comprimento | Largura | Altura | Peso |
|---|---:|---:|---:|---:|
| Amazonas 300 | 3,00 | 1,10 | 0,40 | 30 |
| Amazonas 350 | 3,50 | 1,12 | 0,40 | 40 |
| Amazonas 400 | 4,00 | 1,16 | 0,40 | 45 |
| Amazonas 420 | 4,20 | 1,40 | 0,40 | 65 |
| Amazonas 420 SP | 4,20 | 1,40 | 0,52 | 60 |
| Amazonas 420 S | 4,20 | 1,50 | 0,52 | 75 |
| Amazonas 500 | 5,00 | 1,40 | 0,52 | 90 |
| Amazonas 500 SP | 5,00 | 1,40 | 0,52 | 85 |
| Amazonas 500 S | 5,00 | 1,50 | 0,52 | 105 |
| Amazonas 500 b.40 | 5,00 | 1,30 | 0,40 | 80 |
| Amazonas 600 | 6,00 | 1,40 | 0,52 | 105 |
| Amazonas 600 SP | 6,00 | 1,40 | 0,52 | 95 |
| Amazonas 600 S | 6,00 | 1,50 | 0,52 | 120 |
| Amazonas 600 b.40 | 6,00 | 1,30 | 0,40 | 90 |
| Zara 500 | 5,00 | 5,00 | 1,45 | 105 |
| Zara 600 | 6,00 | 6,00 | 1,45 | 130 |
| Chata 300 | 3,00 | 1,10 | 0,40 | 42 |
| Chata 350 | 3,50 | 1,12 | 0,40 | 48 |
| Chata 400 | 4,00 | 1,16 | 0,40 | 55 |
| Chata 500 | 5,00 | 1,28 | 0,40 | 80 |
| Chata 600 | 6,00 | 1,30 | 0,40 | 90 |
| Mirim 300 | 3,00 | 1,10 | 0,40 | 30 |
| Mirim 350 | 3,50 | 1,12 | 0,40 | 40 |
| Mirim 400 | 4,00 | 1,16 | 0,40 | 45 |
| Mirim 500 | 5,00 | 1,28 | 0,40 | 70 |
| Mirim 600 | 6,00 | 1,28 | 0,40 | 85 |
| Sargo 420 | 4,20 | 1,30 | 0,52 | 65 |
| Sargo 500 | 5,00 | 1,40 | 0,52 | 80 |
| Sargo 600 | 6,00 | 1,40 | 0,52 | 95 |
| Marine 420 | 4,20 | 1,22 | 0,45 | 60 |
| Marine 500 | 5,00 | 1,30 | 0,45 | 75 |
| Marine 600 | 6,00 | 1,30 | 0,45 | 85 |
| Mandi 420 | 4,20 | 1,50 | 0,56 | 75 |
| Mandi 500 | 5,00 | 1,50 | 0,56 | 95 |
| Mandi 600 | 6,00 | 1,50 | 0,56 | 115 |
| Robalo 420 | 4,20 | 1,50 | 0,62 | 80 |
| Robalo 420 Plat | 4,20 | 1,50 | 0,62 | 85 |
| Robalo 500 | 5,00 | 1,55 | 0,62 | 95 |
| Robalo 500 Plat | 5,00 | 1,55 | 0,62 | 105 |
| Robalo 600 | 6,00 | 1,55 | 0,62 | 120 |
| Robalo 600 Plat | 6,00 | 1,55 | 0,62 | 130 |
| Piramirim 400 b.40 | 4,00 | 1,06 | 0,40 | 45 |
| Piramirim 500 b.35 | 5,00 | 1,16 | 0,40 | 55 |
| Piramirim 500 b.40 | 5,00 | 1,16 | 0,40 | 60 |
| Piramirim 600 b.35 | 6,00 | 1,16 | 0,40 | 75 |
| Piramirim 600 b.40 | 6,00 | 1,16 | 0,40 | 80 |
| Campineiro 400 | 4,00 | 1,06 | 0,40 | 45 |
| Campineiro 500 | 5,00 | 1,16 | 0,40 | 65 |
| Campineiro 600 | 6,00 | 1,16 | 0,40 | 75 |

Observações importantes:
- Os valores de Zara (largura 5,00 e 6,00) foram informados explicitamente pelo usuário; não “corrigir”.
- Campineiro foi corrigido pelo usuário: 400 = 4,00 / 1,06 / 0,40 / 45; 500 = 5,00 / 1,16 / 0,40 / 65; 600 = 6,00 / 1,16 / 0,40 / 75.
- “Mandi Personalidade” apareceu numa tabela antiga, mas foi substituído pelo único item genérico “Editável”.
- A antiga tabela continha itens personalizados por família; foram removidos.

### Etapa 3 — Destino: cópia independente do faturamento

Campos mostrados na etapa Destino:
- Endereço
- UF
- CEP
- Responsável
- Contato

Comportamento obrigatório:
- Iniciar os valores do destino com os dados equivalentes da etapa Pedido/faturamento, para evitar digitação duplicada.
- Criar estado separado para os campos de destino.
- Alterar qualquer campo na etapa Destino **não pode alterar** os dados da etapa Pedido.
- Alterar os dados de faturamento não deve ser sobrescrito por uma edição feita no destino.
- Ao salvar, usar os dados próprios de destino quando preenchidos e fazer fallback para os dados de faturamento quando vazios.
- Atenção ao fallback em inputs controlados: usar `value={destinoCampo || campoFaturamento}` pode fazer a tela parecer preenchida, mas é preciso garantir que a edição cria o valor no estado separado e o salvamento lê esse estado sem mutar faturamento.
- Se houver seleção de cliente cadastrado, preencher os dados de faturamento e inicializar os campos de destino com uma cópia dos dados do cliente. Não compartilhar referências mutáveis.

### Etapa 4 — Transporte

Campos e ordem:
1. Transportadora
2. Motorista
3. Contato
4. Veículo
5. Placa
6. ANTT
7. Data de coleta
8. Previsão de entrega

Regras:
- Remover o campo Horário da interface.
- Transportadora e Motorista são campos de texto editáveis, começam em branco e aceitam digitação livre.
- Manter os registros cadastrados como sugestões na lista de autocompletar.
- Ao escolher uma transportadora cadastrada, guardar o ID correspondente e filtrar as sugestões de motoristas para aquela transportadora.
- Se o nome digitado não corresponder exatamente a um registro, preservar o texto digitado e permitir continuar.
- Ao escolher motorista existente, preencher automaticamente Contato, Veículo e Placa com os dados cadastrados, sem impedir edição manual posterior.
- Não inserir opções artificiais como “Selecione uma transportadora” ou “Selecione um motorista” dentro da lista de sugestões.
- O usuário pediu que a lista sugerida seja aberta/alinhada à direita, em vez de centralizada no campo. A implementação anterior usa `datalist` HTML e uma tentativa de alinhamento do indicador nativo via CSS; esse comportamento pode variar por navegador. **Não afirmar que o popup nativo de sugestões pode ser posicionado com precisão por CSS.** Se for necessário garantir alinhamento à direita, implementar um dropdown customizado acessível, ancorado ao campo e alinhado à direita, sem alterar a regra de digitação livre.
- A seleção de transportadora deve limpar os campos associados ao motorista quando houver troca, mas não apagar o texto livre da transportadora recém digitado.
- A seleção de motorista deve preencher os dados conhecidos sem sobrescrever manualmente valores já digitados quando não houver cadastro correspondente.

### Etapa 5 — Valores

Campos operacionais atuais incluem:
- Valor estimado
- Valor fechado

Não reintroduzir cálculos, percentuais ou comparativos visuais desnecessários. Preservar o comportamento existente até que o usuário solicite alteração.

### Etapa 6 — Observações

Manter os campos de observação/orientação existentes conforme a implementação atual. Não adicionar gráficos, resumos automáticos ou novos painéis sem solicitação.

## Arquivos e áreas conhecidas

- `src/lib/nav.ts`: menu lateral, navegação mobile e permissões.
- `src/lib/seed.ts`: dados iniciais, catálogo de embarcações e registros de demonstração.
- `src/routes/pedidos.novo.tsx`: wizard Novo Pedido e suas seis etapas.
- `src/components/pedido.tsx`: tabela de pedidos.
- `src/routes/transportadoras.tsx`: tabela operacional de fretes/transportadoras.
- `src/routes/estoque.tsx`: fila operacional de estoque.
- `src/lib/store.tsx`: estado e persistência local; verificar migrações de localStorage.
- `src/types.ts` (ou tipos equivalentes): contratos de dados; localizar antes de editar.
- `public/logo-mogi-mirim.png`: logo oficial já fornecido. Reutilizar o asset original; nunca redesenhar ou gerar substituto.

## Persistência, migrações e dados locais

- O sistema já teve dados iniciais de seed e persistência local via localStorage. Um catálogo novo pode não aparecer se o app priorizar dados antigos persistidos.
- Quando atualizar catálogo de seed, verificar como o store inicializa dados persistidos. Se necessário, migrar somente o catálogo mestre preservando pedidos e outros dados locais.
- Não limpar todo o localStorage como solução genérica.
- Verificar se o modelo Editável com dimensões zero é excluído da geração de pedidos fictícios; dados de demonstração não devem receber modelo editável automaticamente.
- Novos campos de faturamento, destino ou transporte precisam ser rastreados até o objeto salvo e a camada de persistência. Se o tipo `Pedido` ou schema Supabase não tiver o campo, informar/implementar a migração necessária em vez de alegar persistência.

## Processo recomendado para cada solicitação

1. Identificar a tela, etapa e comportamento exatos solicitados.
2. Consultar o arquivo atual em `develop`; nunca confiar cegamente em trechos antigos ou na memória.
3. Verificar dependências: tipos, seed, store, componentes compartilhados, permissões e objeto de salvamento.
4. Fazer a alteração mínima que atende ao pedido, preservando decisões anteriores.
5. Revisar estados iniciais, edição manual, seleção de sugestões, fallback, salvamento e dados existentes.
6. Criar commit na `develop`.
7. Quando aplicável, verificar o resultado no Lovable/preview; separar claramente “commit criado” de “preview validado”.
8. Responder em português com resumo breve, SHA do commit e confirmação de que `main` não foi alterada.

## Repositório e ambientes

- Repositório atual: `davidbarcosdoc-boop/bmm-logistica` (`https://github.com/davidbarcosdoc-boop/bmm-logistica.git`)
- Branch de desenvolvimento: `develop`
- Branch protegida por decisão de trabalho: `main` (não alterar sem autorização)
- Fluxo de ambientes: alterações feitas diretamente no GitHub; **Lovable** usado apenas como espelho visual do repositório (sem gastar créditos do Lovable) e **Supabase** a ser criado e conectado após fechamento completo da ideia/UI.

IDs/URLs e branches devem ser verificados ao executar ações. Não presumir que Lovable e GitHub estão sincronizados só porque já estiveram sincronizados anteriormente.
