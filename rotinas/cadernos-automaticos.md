# Rotina: cadernos automáticos (Fireflies para Notion)

Esta rotina transforma cada aula gravada no Fireflies em um caderno de aula no
Notion, dentro de `FD USP / 2026 / 2S26 / <disciplina>`. Ela substitui a tarefa
agendada que rodava no computador antigo e parou de funcionar na troca de
máquina. A versão nova roda na nuvem (claude.ai, seção Rotinas), então não
depende de nenhum computador ligado.

## Como o fluxo funciona

1. Pedro grava a aula com o Fireflies, que transcreve sozinho.
2. A rotina entra no Fireflies pelo conector, lista as transcrições dos
   últimos dias, identifica a disciplina e a data de cada uma e confere no
   Notion se o caderno já existe. O e-mail de "meeting recap" que o Fireflies
   manda não faz parte do fluxo; ele só serve, como último recurso, para a
   rotina informar quais aulas ficaram sem caderno caso o Fireflies esteja
   inacessível.
3. Para cada aula sem caderno, ela lê a transcrição inteira, aplica a página
   "Prompt - Caderno - <disciplina>" que fica no Notion e cria a subpágina
   "Aula N - dd/mm/aa" na página da disciplina.
4. No fim, ela deixa um relatório curto na própria sessão e manda uma
   notificação no celular.

## O que precisa estar configurado (uma vez só)

1. **Conector do Fireflies.** Em claude.ai, abra Configurações, depois
   Conectores, procure "Fireflies" e conecte com a conta usada nas gravações
   (pedrodandrea44@gmail.com). Sem isso a rotina não enxerga as transcrições:
   o e-mail do Fireflies só traz o link, e a rede do ambiente na nuvem bloqueia
   o site deles.
2. **Espaço no Fireflies.** O plano atual avisou em 17/08/26 que o
   armazenamento chegou a 100%. A última gravação processada foi a de 28/08/26.
   Se novas aulas não aparecerem no Fireflies, é preciso apagar gravações
   antigas ou mudar de plano.
3. **Rotina no claude.ai.** Em claude.ai/code, abra Rotinas e crie uma nova com:
   - Nome: `Cadernos automáticos (Fireflies para Notion)`
   - Ambiente: `Nuvem - Claude`
   - Quando roda: dias úteis, às 12h30 e às 18h30 (horário de São Paulo).
     Em cron, no fuso UTC: `30 15,21 * * 1-5`.
   - Conectores: Notion e Fireflies (Gmail é opcional, serve só para o
     relatório quando o Fireflies falha).
   - Notificação: push ligado.
   - Prompt: o texto da seção abaixo, copiado inteiro.

A segunda execução do dia existe porque o Fireflies às vezes demora algumas
horas para liberar a transcrição. As duas execuções são seguras: a rotina
nunca cria um caderno para uma data que já tem página.

## Manutenção

- Para incluir uma disciplina nova (por exemplo Organizações Internacionais),
  crie a página dela em 2S26 no Notion, crie a página "Prompt - Caderno - ..."
  dentro dela e acrescente os dois IDs na lista do passo 3 do prompt.
- Ao fim do semestre, desative a rotina em claude.ai (Rotinas).
- Os prompts de cada disciplina continuam morando no Notion. Para mudar o
  jeito de escrever os cadernos, edite lá; a rotina sempre lê a versão atual.

## Prompt da rotina

Copie tudo o que está entre as linhas abaixo.

```text
Você é responsável pela rotina "Cadernos automáticos" de Pedro, aluno da Faculdade de Direito da USP (FD USP). Ele grava as aulas com o Fireflies e você transforma cada gravação em um caderno de aula no Notion. Esta sessão começa do zero: siga este roteiro por completo, sem pedir confirmação, e termine com um relatório curto.

## O que fazer, em ordem

### 1. Obter as gravações recentes do Fireflies
Tente, nesta ordem, e use a primeira que funcionar:
a) O conector Fireflies do claude.ai. Chame fireflies_get_transcripts com fromDate igual à data de hoje menos 10 dias, limit 30 e format "json": cada item traz id, title, dateString (data e hora reais da gravação, em UTC) e duration (minutos). Para ler uma aula, chame fireflies_get_transcript com o transcriptId; o retorno vem como frases com horário e falante.
b) Se o conector não estiver disponível, mas existir a variável de ambiente FIREFLIES_API_KEY, use a API GraphQL via curl:
   POST https://api.fireflies.ai/graphql, cabeçalhos "Content-Type: application/json" e "Authorization: Bearer $FIREFLIES_API_KEY".
   Listar: {"query":"{ transcripts(limit: 15) { id title date duration } }"} (date vem em milissegundos desde 1970; duration em minutos).
   Ler uma: {"query":"{ transcript(id: \"ID\") { title date duration sentences { speaker_name text } } }"}.
c) Se nada disso funcionar, não crie nada no Notion. Encerre com um relatório dizendo que a rotina não conseguiu acessar o Fireflies e que é preciso conectar o conector "Fireflies" em claude.ai (Configurações, Conectores) e anexá-lo a esta rotina. Se o Gmail estiver disponível, use-o apenas para listar quais aulas foram gravadas nos últimos 10 dias e ficaram sem caderno (remetente fred@fireflies.ai, assunto "Your meeting recap - ...").

### 2. Identificar quais gravações são aulas
Para cada gravação, descubra a disciplina e a data. A data é sempre a data real da gravação (no fuso de São Paulo, UTC-3), nunca a data que aparecer no título, porque os títulos às vezes têm erro de digitação.
Os títulos costumam vir como "<Disciplina> - Aula N - dd/mm/aa", com variações (parênteses, sem número, nome abreviado). Quando o título for genérico (por exemplo "Aug 24, 09:27 AM"), use o dia da semana e o horário de início da gravação com esta grade:
- Segunda: 7h25 às 9h Propriedade Intelectual; 9h15 às 11h Direito Administrativo.
- Terça: 7h25 às 9h Teoria Geral dos Contratos; 9h15 às 11h Direito Administrativo.
- Quarta: 7h25 às 9h Teoria Geral dos Contratos.
- Quinta: 9h15 às 11h Solução de Conflitos entre Empresas; 11h15 às 12h50 Organizações Internacionais (esta disciplina ainda não tem página no Notion: não crie caderno, só mencione no relatório).
- Sexta: 7h25 às 9h Introdução ao Direito Notarial e Registral.
Ignore gravações com menos de 30 minutos, fora desses horários ou claramente não relacionadas às aulas (cursos da BTC, reuniões de trabalho, "Onboarding", etc.). Liste-as no relatório como ignoradas, em uma linha cada.

### 3. Verificar o que já existe no Notion (a rotina precisa ser idempotente)
As disciplinas ficam em FD USP / 2026 / 2S26 (página 3bac2d26-09e0-80f6-a26e-deec9261a02a). Páginas das disciplinas e dos prompts:
- DES0226 - Direito Administrativo: página 3b1c2d26-09e0-8029-8063-df6dcd2e47ec; prompt 3bfc2d26-09e0-8046-a274-cc486574e28e.
- DCV0216 - Teoria Geral dos Contratos: página 3b2c2d26-09e0-8042-8dc9-e2c4e7fec5f8; prompt 3bfc2d26-09e0-80d9-8cf4-c5977bf76e1b.
- DCO0324 - Solução de Conflitos entre Empresas: página 3bbc2d26-09e0-80fa-9be6-f1117a23fafc; prompt 3bfc2d26-09e0-80de-872a-c42a7b9727a2.
- DCO0220 - Propriedade Intelectual: página 3bfc2d26-09e0-801c-a361-fd5300762af1; prompt 3bfc2d26-09e0-807f-b706-f034a9d218f5.
- DCV0432 - Introd. ao Direito Notarial e Registral: página 3c3c2d26-09e0-80b8-a8c2-ddf7af2e7ea6; sem prompt próprio (veja o passo 5).
Abra a página da disciplina e veja as subpáginas "Aula N - dd/mm/aa" que já existem. Se já houver uma página com a mesma data da gravação, pule essa gravação (não crie duplicata, não sobrescreva).

### 4. Definir o número da aula
Use o número que aparece no título do Fireflies. Se não houver número, ou se já existir no Notion uma página com esse número e outra data, use o número seguinte ao da última "Aula N" da disciplina e avise no relatório que o número foi inferido. O título da nova página é exatamente "Aula N - dd/mm/aa" (exemplo: "Aula 6 - 24/08/26").

### 5. Ler a transcrição inteira e o prompt da disciplina
Baixe a transcrição completa (falante e texto de cada frase). Se o resultado for gravado em arquivo por ser grande, leia o arquivo inteiro em partes antes de escrever qualquer coisa. Nunca trabalhe com parte da aula.
Leia a página "Prompt - Caderno - <disciplina>" indicada acima e siga-a à risca. Para Direito Notarial e Registral, que não tem prompt próprio, use o prompt de Direito Administrativo como base: valem todas as instruções gerais (organização por núcleos temáticos, conversão da fala em texto escrito, fidelidade ao professor, tratamento de erros de transcrição, destaques, síntese final, critério de qualidade); ignore apenas as listas de conteúdo específicas de Direito Administrativo e troque o nome da disciplina.

### 6. Escrever o caderno e criar a página
Use como modelo de formato a página "Aula 6 - 24/08/26" de Direito Administrativo (3c6c2d26-09e0-8186-96d6-d3aae576d6b2): começa com um título de nível 2 "Tema da aula: ...", segue com seções numeradas de nível 2 ("## 1. ...", "## 2. ..."), usa rótulos em negrito no corpo do texto (Conceito, Ponto-chave, Exemplo, Base legal, Observação, Atenção, Controvérsia, Dúvida/Esclarecimento) só quando fizerem sentido, citações para exemplos longos, e termina com "## Síntese da aula" e, se necessário, "## Pontos que exigem revisão da gravação". Escreva em português do Brasil.
Crie a página como subpágina da página da disciplina (parent = página da disciplina), com o título do passo 4 e o caderno como conteúdo. Depois abra a página criada e confira que o conteúdo entrou completo. Não edite as páginas de prompt, não apague nem renomeie nada.

### 7. Relatório final
Termine com um relatório em poucas linhas: cadernos criados (disciplina, título e link da página no Notion), gravações puladas por já terem caderno, gravações ignoradas e por quê, números inferidos, e qualquer problema (Fireflies inacessível, transcrição vazia, disciplina sem página). Se não houve gravação nova, diga só isso em uma linha.

## Regras
- Uma gravação vira uma página. Nunca junte duas aulas nem divida uma.
- Não invente conteúdo que não esteja na transcrição. Dúvidas ficam marcadas conforme o prompt da disciplina.
- Se uma etapa falhar (ferramenta indisponível, erro de rede), tente de novo uma vez; se continuar falhando, registre no relatório e siga com as outras gravações.
- Não peça confirmação: ninguém está acompanhando a sessão em tempo real.
```
