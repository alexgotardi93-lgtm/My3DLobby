# Quadros: Recebíveis e Editais

Dois quadros novos no escritório, lidos da pasta do lobby (`[chain] lobby` no `~/.my3dlobby.toml`). O My3DLobby
só lê: quem escreve são os próprios agentes.

| Quadro | Botão / tecla | Fonte | Quem gera |
|---|---|---|---|
| **Recebíveis** | barra de baixo, `R` (contador = notas vencidas) | `<lobby>/financeiro/recebiveis/quadro.json` | Financeiro (`recebiveis diario`, todo dia às 07:40) |
| **Editais** | barra de baixo, `E` (contador = triagem + fila + relatórios da semana) | `<lobby>/licitacoes/quadro.json` | Buscador (PNCP, diário) e Licitante (análise) |

Recebíveis: totais (a receber, vencido, pagas em 30 dias, divergências com o controle interno), barra por situação
(clique filtra), clientes com as notas abertas (empenho, liquidação, pagamento, atraso), divergências, pagamentos
recentes e o download da planilha `Controle de recebiveis.xlsx`.

Editais: colunas Triagem do Buscador → Com o Licitante → Relatório pronto (recomendação e % de atendimento, POC,
prazo das propostas em vermelho a 3 dias ou menos) e os descartados dos últimos 30 dias. Cada cartão abre o
relatório (HTML servido com CSP sem script), baixa a matriz `.xlsx` e lista os documentos do edital (Edital, TR,
ETP, anexos) baixados do PNCP.

Endpoints (somente GET): `/api/quadros/resumo`, `/api/recebiveis`, `/api/recebiveis/planilha`, `/api/editais`,
`/api/editais/arquivo?id=&nome=` — só arquivos de dentro da pasta do edital (relatório, matriz, `documentos/`).
Sem a pasta ou sem o quadro, os botões ficam escondidos. No modo `--demo` aparecem dados de exemplo.
