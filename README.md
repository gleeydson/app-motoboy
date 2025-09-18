# App Motoboy - Plano de Produto e Arquitetura

## Objetivo do Aplicativo
Aplicativo mobile para motofretistas registrarem corridas, ganhos e custos de combustível, extraindo relatórios por empresa e período para apoiar decisões financeiras rápidas.

## Personas e Cenários
- **Motoboy autônomo**: atua para diferentes empresas de entrega, precisa saber qual parceria rende mais e controlar combustível.
- **Parceira fixa (ex.: restaurante)**: acompanha entregador, solicita comprovantes de entregas e ganhos compartilhados.

## Estado Atual do Repositório
- Projeto Expo (React Native) estruturado manualmente com Expo Router, Zustand e persistência em SQLite.
- Telas iniciais implementadas: visão geral, cadastro de empresa, registro de entregas, registro de combustível e relatório financeiro.
- Dados de empresas, entregas e abastecimentos são salvos em SQLite e carregados na inicialização.

## Como Rodar o Projeto (após instalar dependências)
1. Requisitos: Node 18+, npm 10+, Expo CLI (`npm install -g expo-cli`, opcional).
2. Instalar dependências: `npm install`.
3. Iniciar o app: `npm run start` e escolher Android/iOS/Web conforme desejar.
4. Para desenvolvimento em dispositivo físico, usar Expo Go ou build dev client.

> Observação: como o projeto foi criado manualmente, rode `npm install` antes de abrir no Expo para gerar `node_modules`.

## Estrutura de Pastas
- `app/`: rotas e telas (Expo Router).
- `src/store/`: estado global com Zustand.
- `src/services/`: funções de agregação e futuras integrações.
- `src/utils/`: utilidades para datas, moeda e geração de IDs.
- `assets/`: placeholder para ícones e imagens.

## Conjunto de Funcionalidades
1. **Cadastro de empresas parceiras**: nome, valor pago por corrida, cor identificadora, observações.
2. **Registro diário de ganhos**: seleção da empresa, número de entregas, valor por entrega (pré-preenchido), total calculado automaticamente, observação opcional.
3. **Histórico e gráficos**: visão por dia/semana/mês, gráfico de pizza por empresa, gráfico de barras por período.
4. **Controle de combustível**: data, posto, valor abastecido, litros, KM atual, cálculo automático de km/l e custo por km.
5. **Relatórios financeiros**: totais por empresa, gasto com combustível, lucro líquido estimado, exportação em PDF ou compartilhamento via WhatsApp.
6. **Configurações**: definição de metas semanais/mensais, backup manual/local.

## Fluxo Principal do Usuário
1. **Onboarding**: apresentação rápida + registro da primeira empresa.
2. **Dashboard**: cards com ganhos do dia, comparativo vs meta e gasto de combustível no mês.
3. **Fluxo de corridas**: botão "Registrar entregas" → escolher empresa → informar quantidade → salvar (app registra data/hora).
4. **Fluxo de combustível**: botão "Registrar abastecimento" → preencher dados → ver cálculo automático.
5. **Relatórios**: filtro por período → gerar resumo → opção de exportar/compartilhar.

## Modelo de Dados Local (SQLite/AsyncStorage)
- **companies**: id (UUID), name, default_fee_per_delivery, color_hex, notes, created_at, updated_at.
- **earnings_entries**: id, company_id (FK), deliveries_count, fee_per_delivery, total_amount, entry_date, notes, created_at.
- **fuel_logs**: id, amount_spent, liters, current_km, km_per_liter, cost_per_km, refuel_date, station_name.
- **daily_metrics** (view/materialized cálculo): entry_date, total_earnings, total_deliveries, fuel_cost, net_income.

## Arquitetura Técnica Recomendada
- **Plataforma**: React Native com Expo (SDK 52+), permitindo builds Android/iOS com um único código.
- **Estado global**: Zustand ou Jotai para simplicidade, com React Query para sincronização e cache quando houver backend.
- **Persistência local**: Expo SQLite + camada Data Access Objects; fallback inicial com Expo FileSystem para backup JSON.
- **UI Kit**: Tamagui ou NativeWind + componentes próprios, seguindo design responsivo.
- **Gráficos**: Victory Native ou Recharts (expo dev client) para visualizações.
- **Exportação**: `expo-print` para PDF, `expo-sharing` para WhatsApp e outros meios.
- **Testes**: Jest + React Native Testing Library para componentes; Zod para validar formulários.

### Backend (Fase Posterior)
- API serverless (Supabase/Hasura ou Firebase) para sincronização e autenticação opcional.
- Sincronização incremental via background tasks (`expo-task-manager`) quando online.

## Telas Previstas
- Splash/Onboarding
- Cadastro de Empresa
- Dashboard (ganhos + metas)
- Registrar Entregas
- Histórico de Ganhos (tabs dia/semana/mês)
- Gráfico por Empresa
- Registrar Abastecimento
- Relatório Financeiro (com filtro e exportação)
- Configurações/Backup

## Roadmap Sugerido
1. **MVP (Sem backend)**
   - Estrutura de dados local, cadastro de empresas, registro de entregas, dashboard diário.
   - Registro de combustível com cálculos automáticos.
   - Gráficos básicos e relatório mensal dentro do app.
2. **Iteração 2**
   - Exportar PDF/WhatsApp, metas semanais, backup JSON.
3. **Iteração 3**
   - Autenticação opcional, sincronização na nuvem, histórico avançado.

## Métricas de Sucesso
- Motoboy registra dados em pelo menos 5 dias consecutivos.
- Variação de ganhos por empresa conhecida em menos de 1 minuto.
- Redução de 10% no gasto de combustível após 1 mês (meta indicativa).

## Próximos Passos Técnicos
- Adicionar camadas de repository/DAO para evoluir a persistência SQLite (edição e exclusão).
- Criar componentes visuais consistentes (cards, botões, lista de entregas) para evitar duplicação de estilos.
- Evoluir gráficos (Victory Native) já iniciados e implementar exportação em PDF/WhatsApp.
- Escrever testes unitários para agregadores (`src/services/aggregations.ts`) e store.
- Preparar protótipo de UI (Figma) e validar fluxo com motoboys.
