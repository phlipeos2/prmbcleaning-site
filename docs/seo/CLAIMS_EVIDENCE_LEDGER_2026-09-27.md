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

## Registro de 07/12/2026 — área de atendimento (substitui as áreas anteriores)

- Alegação: a PRMB atende o Wasatch Front de Bountiful (norte) a American Fork (sul), mais Park City. Cidades dentro da área: Bountiful, Woods Cross, North Salt Lake, Salt Lake City, South Salt Lake, Millcreek, Holladay, Murray, Cottonwood Heights, Midvale, Taylorsville, West Valley City, West Jordan, South Jordan, Sandy, Draper, Riverton, Herriman, Bluffdale, Lehi, Highland, Alpine, American Fork e Park City.
- Fonte da evidência: decisão do proprietário em 07/12/2026.
- Responsável PRMB que verificou: proprietário (Phelipe).
- Canais autorizados: site (páginas, meta descriptions, JSON-LD `areaServed`), llms.txt, GBP (área de serviço), diretórios.
- Restrições: **Provo e Ogden saíram de todo o site**; Heber City e Tooele não fazem parte da área. O validador (`scripts/validate-seo.mjs`) agora bloqueia Provo, Ogden, Heber e Tooele em páginas e no llms.txt (só o `_redirects` poderia citar caminhos antigos). Sandy, Draper e Lehi deixaram de ser bloqueados. Nenhuma página afirma escritório ou endereço numa cidade (negócio de área de serviço). A restrição de área do registro de Airbnb acima ("Salt Lake City, Park City, Provo, Ogden") fica substituída por esta.

## Registro de 07/12/2026 — páginas de cidade (/locations/)

- Alegação: páginas para Salt Lake City, Sandy, Draper, South Jordan, West Jordan, Murray, Lehi, American Fork, Bountiful e Park City, mais o índice `/locations/`.
- Fonte da evidência: decisão do proprietário em 07/12/2026 (área acima).
- Restrições: o contexto local (South Towne, Dimple Dell, Little Cottonwood Canyon, SunCrest, Corner Canyon, Daybreak, Jordan Landing, Silicon Slopes, Traverse Mountain, American Fork Canyon, Meadows, east bench, Fashion Place, Sugar House, Downtown, The Avenues, Deer Valley, Canyons Village, Kimball Junction) é só geografia neutra; nenhuma página diz que já atendemos um cliente naquela cidade, não cita cliente, não traz estatística inventada. A frase das "more than 70 apartment turnovers for a Utah property management company" (registro abaixo de turnover) entre as páginas de cidade aparece só na de Sandy, sem dizer a cidade do cliente (continua também na página de turnover de apartamento).

## Registro de 07/12/2026 — preços "a partir de"

- Alegação: preços iniciais publicados em `/pricing`, nas páginas de serviço e nas páginas de cidade.
- Fonte da evidência: decisão do proprietário em 07/12/2026 ("em torno dos concorrentes", delegado ao Claude), com base em `docs/ENGENHARIA_REVERSA_CONCORRENTES_2026-12-07.md` (Clean Casa US$ 150/218, Sparkling US$ 250, Tidy a partir de US$ 149, Sun Ray US$ 150–350 por turnover).
- Valores aprovados: limpeza padrão de casa a partir de US$ 150 por visita; limpeza pesada (deep) a partir de US$ 250; move-in/move-out a partir de US$ 200; troca de hóspede Airbnb/temporada a partir de US$ 150 por turnover; pós-obra e comercial: orçamento por projeto após visita ou descrição/fotos; turnover de apartamento para administradoras: por unidade, com base nas horas, valores sob consulta (sem número publicado).
- Canais autorizados: site (texto visível + `Offer`/`PriceSpecification` com `minPrice` e `priceCurrency` USD no JSON-LD das páginas de casa, deep, move e Airbnb, e `OfferCatalog` em `/pricing`), llms.txt.
- Restrições: sempre dizer que o preço final é confirmado no orçamento antes de agendar; nunca "free quote"/"free estimate"; nenhum desconto por recorrência ou garantia de preço; sem preço por hora publicado para apartamentos.

## Registro de 16/12/2026 — ajuste de títulos e textos pelas buscas do Search Console

- Motivo: buscas com impressões perto da 1ª página (90 dias até 15/12): "vacation rental turnover cleaning" (pos. 20,8), "office cleaning" (9,0), "commercial cleaning services" (12,4), "deep cleaning commercial" (9,6), "post construction cleaning" (21,7), "unit turn cleaning services" (67,7), "property management cleaning services" (89,2).
- Mudanças: títulos/H1 com "turnover", "office", "Salt Lake City" e "unit turn"; seção Park City/Salt Lake City na página de Airbnb (só geografia neutra já aprovada); lista de cidades com links na página comercial (Taylorsville e Midvale estão na área de 07/12); FAQ de deep clean comercial avulso (= serviço "one-time" já publicado); FAQ "property management companies" na página de turnover.
- Nenhuma alegação nova: sem cliente, sem estatística, sem promessa de noite/fim de semana, mesmo dia só como característica das reservas.

## Registro de 22/12/2026 — 4 páginas de cidade novas e 3 guias (/guides/)

- Páginas: `/locations/taylorsville-ut`, `/locations/cottonwood-heights-ut`, `/locations/holladay-ut`, `/locations/herriman-ut`; `/guides/`, `/guides/house-cleaning-cost-salt-lake-city`, `/guides/move-out-cleaning-checklist-utah`, `/guides/airbnb-turnover-checklist-park-city`.
- Fonte: pedido do proprietário em 22/12/2026. As 4 cidades já estavam na área aprovada em 07/12. Preços: só os "a partir de" aprovados em 07/12, sem preço por hora (o validador agora bloqueia preço por hora nos guias).
- Contexto local conferido em 22/12: Taylorsville (Redwood Road x 5400 South, I-215, Bangerter, campus da SLCC), Cottonwood Heights (entre os dois cânions, Fort Union Boulevard; aluguel por temporada exige licença e tem limite de zona, página da prefeitura), Holladay (casas mais antigas e lotes arborizados; Holladay Hills no antigo Cottonwood Mall), Herriman (incorporada em 1999, crescimento rápido, Olympia, Herriman Towne Center). Nenhuma página diz que já atendemos cliente na cidade.
- Depósito de aluguel: Utah Code 57-17-3 (versão em vigor desde 07/05/2025) e página dos tribunais de Utah, lidos em 22/12/2026: usos permitidos incluem limpeza; 30 dias após desocupar e devolver a posse; lista escrita das deduções; aviso do inquilino e 5 dias úteis. O texto diz que não é aconselhamento jurídico e que limpeza não garante o depósito. **Reler a lei a cada 6 meses.**
