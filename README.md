# Clínica Bot · Laboratório de agenda e recepção

Protótipo independente, em português do Brasil, para experimentar ferramentas administrativas de um agente de recepção com aprovação humana. Agenda, equipe e solicitações são inventadas. Não contém código copiado do sistema privado da clínica, nem integrações de produção.

## Experimentar

1. Abra `dist/index.html` em um navegador, inclusive sem servidor. O histórico é temporário e desaparece ao recarregar.
2. Escolha **Pessoa fictícia 01** e proponha 08:30. A proposta entra na fila, sem reservar o horário.
3. Como recepção, aprove. O resultado passa a **Confirmado** e o horário sai da lista. Você também pode recusar ou encaminhar uma solicitação administrativa à recepção.
4. Para conferir conflito, proponha o mesmo horário para as pessoas fictícias 01 e 03 **antes** de aprovar. A recepção consegue confirmar a primeira; a segunda recebe um aviso, sem reserva duplicada.

## Código e verificação

Com Node.js 22 ou superior:

```sh
node build.cjs
node --test tests/*.cjs
```

Sem dependências npm. `build.cjs` gera um HTML portátil de `pagina.html`, `ui.js` e `agenda.js`. O simulador não faz requisições externas.

- Interface do agente em `agenda.js`: `listar_horarios`, `propor_horario`, `encaminhar_recepcao`. Somente IDs da fixture e opções administrativas predefinidas são aceitos; campos extras são recusados.
- Decisão humana em uma interface separada: aprovar, recusar ou resolver. A interface humana no mesmo navegador **não** é uma barreira de autenticação; ela demonstra a divisão que o backend real deve impor.
- O histórico registra ator, ação e ID fictício. Ele não é armazenamento de auditoria de produção.
- Não há agente de IA conectado. Não há autenticação, persistência, WhatsApp, Medplum, prontuário, cobrança, diagnóstico ou orientação médica.

## Próximo passo técnico

Em um ambiente de testes separado, ligar as ferramentas a um backend que valide identidade e permissões, fixe qual clínica e solicitação cada chamada pode acessar, bloqueie dupla reserva em transação no banco e exija aprovação da recepção em uma rota distinta. Testar apenas com fixtures sintéticas. Este projeto não afirma conformidade regulatória, adoção externa ou prontidão clínica.

## Por que uma demo em português do Brasil?

Na [TIC Saúde 2025](https://cetic.br/pt/noticia/uso-de-inteligencia-artificial-avanca-na-saude-brasileira-mas-ainda-se-concentra-em-tarefas-operacionais/), 34% dos estabelecimentos de saúde ofereciam agendamento de consultas online e 18% usavam IA. A demo permite experimentar uma aplicação administrativa desse tipo, em português, sem dados reais e com a equipe decidindo o que é confirmado. Esses percentuais são do setor, não do uso do Clínica Bot.

## Licença

Código sob [licença MIT](LICENSE). A demonstração não contém arquivos ou histórico do sistema privado da clínica.
