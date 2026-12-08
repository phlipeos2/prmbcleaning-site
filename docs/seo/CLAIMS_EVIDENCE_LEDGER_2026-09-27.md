# PRMB Cleaning — ledger de alegações e evidências

Data: 27 de setembro de 2026
Regra: uma afirmação pública é ampliada somente quando houver evidência privada verificável, responsável e data de revisão.

## Alegações que exigem validação

| Alegação atualmente visível ou reutilizável | Onde aparece | Evidência registrada | Tratamento até validar |
|---|---|---|---|
| Licensed & insured | Homepage | Não encontrada no projeto | Não copiar para GBP/citações; solicitar documento vigente ou substituir por linguagem neutra |
| Eco-friendly products / safe for family, pets and staff | Homepage e legado | Não encontrada | Não amplificar; confirmar produtos/processo ou remover |
| Satisfaction guaranteed / return at no charge | Homepage | Não encontrada | Confirmar política escrita ou usar compromisso neutro com comunicação e escopo |
| Reply within 24 hours / immediate assistance | Homepage | Não encontrada | Tratar como objetivo operacional, não promessa, até medir |
| Medical/dental/healthcare facility cleaning | Homepage/serviços/legado | Não encontrada | Não publicar como especialidade sem histórico e requisitos comprovados |
| Restaurant cleaning | Homepage/legado | Não encontrada | Não publicar como especialidade sem histórico comprovado |
| Window cleaning | Homepage e `llms.txt` | Serviço não confirmado | Remover de expansão/IA até confirmar capacidade e escopo |
| Post-event / garage cleaning | Homepage ou `llms.txt` | Serviço não confirmado | Não criar página/post até validação |
| 18 cidades / all Utah | Homepage/schema/legado | Área rentável não documentada | Não ampliar; alinhar após confirmação da base e tempo máximo de deslocamento |
| 5,0 de 9 reviews | Homepage/schema | Confirmado em 27/09/2026 | Usar com data de corte ou revisar mensalmente; evitar `no exceptions/no filtering` |
| Free estimate | Site/GBP | Prática publicada, mas política interna não anexada | Manter somente se o proprietário confirmar que toda estimativa é gratuita |

## Estado de tratamento no checkpoint D15 — 11/10/2026

- Os claims P0 de licença/seguro, produtos ecológicos, garantia, resposta rápida, setores sensíveis, serviços não confirmados, “all Utah” e orçamento gratuito foram removidos ou neutralizados nas páginas publicáveis durante o lote de 28/09 e permanecem bloqueados pelo validador.
- A auditoria D15 encontrou a frase ambígua `5.0★, every time` no CTA final. Ela poderia ser lida como promessa de resultado/nota futura, não apenas como histórico.
- A frase foi substituída localmente por `Request availability for your home or business in our listed Utah service areas.` e o padrão antigo entrou no bloqueio automatizado.
- Esta correção não altera layout/design e ainda não foi publicada; segue o gate de confirmação do próximo deploy.
- As linhas históricas acima continuam como ledger de evidência: nenhuma alegação volta a ser usada sem a evidência mínima definida.

## Evidência mínima aceita

- licença/seguro: documento vigente, emissor, número e validade guardados privadamente;
- produtos/ambiental: nome do produto, ficha técnica e procedimento real;
- garantia: política escrita com escopo, prazo, exclusões e responsável;
- serviço/setor: invoice/work order ou histórico verificável, escopo e responsável;
- área: histórico de jobs, custo/tempo de deslocamento e capacidade recorrente;
- tempo de resposta: dado operacional medido por pelo menos 30 dias;
- avaliação: contagem pública verificada e data de corte.

Não armazenar neste arquivo números privados de apólice, endereço, documentos de identidade, nomes de clientes ou dados de acesso.

## Linguagem neutra pronta

| Tema | Substituição segura até prova |
|---|---|
| Licença/seguro | `Ask us about the documentation relevant to your cleaning scope.` |
| Produtos | `Product preferences and surface requirements are confirmed during the quote.` |
| Garantia | `If something does not match the agreed scope, contact us so we can review it.` |
| Tempo de resposta | `Call, text or use the form to request availability and a quote.` |
| Setores especiais | `Commercial cleaning scope is confirmed for each facility before scheduling.` |
| Área | `Serving listed Utah communities; request availability for your address.` |

## Aprovação

Antes de publicar ou manter uma alegação sensível, preencher:

- Alegação:
- Fonte da evidência:
- Validade/data:
- Responsável PRMB que verificou:
- Canais autorizados: site / GBP / diretórios / posts / anúncios:
- Restrições ou texto exato aprovado:

## Registro de 07/12/2026 — serviço Airbnb / aluguel por temporada

- Alegação: PRMB Cleaning oferece limpeza de troca de hóspedes (Airbnb, VRBO e aluguel por temporada).
- Fonte da evidência: confirmação do proprietário em 07/12/2026 ("fazemos sempre"); o Instagram da empresa já anunciava "Airbnb cleaning available".
- Responsável PRMB que verificou: proprietário (Phelipe).
- Canais autorizados: site (`/services/airbnb-vacation-rental-cleaning`), GBP (serviço), llms.txt.
- Restrições: sem promessa de horário garantido, preço, lavanderia ou reposição incluídos; mesmo dia só "quando a janela e o tamanho permitem"; áreas apenas as já listadas (Salt Lake City, Park City, Provo, Ogden).

## Registro de 07/12/2026 — turnover de apartamento para administradoras

- Alegação: "Since August 2026 we have completed more than 70 apartment turnovers for a Utah property management company", com limpeza completa e retoque (touch-up), pedido por SMS e uma invoice por unidade.
- Fonte da evidência: planilha de conciliação da PRMB (73 invoices em 13/11/2026, das quais 1 de escritório; PDFs na pasta SANDSTONE do proprietário).
- Restrições: nunca nomear o cliente; sem preço por hora publicado até decisão do proprietário.
