Objetivo geral do programa
O sistema simula uma urna eletrônica completa para uso educativo (escolas, simulações de eleição, grêmios estudantis ou treinamentos). Seu propósito principal é permitir que qualquer pessoa crie uma eleição fictícia do zero, cadastre candidatos com foto e informações, realize a votação de forma realista (como em uma urna oficial brasileira), registre cada voto de maneira automática e, ao final, gere um relatório completo de resultados com totais e porcentagens.
Tudo é projetado para ser simples, intuitivo e didático: não exige conhecimento técnico, funciona em qualquer computador Windows e mantém o foco na experiência real de uma eleição (cadastro → votação → apuração).
O programa não controla eleitores (qualquer pessoa pode votar várias vezes), não registra quem votou nem quando, e não exige senha ou login. É uma ferramenta puramente demonstrativa e educativa.
Fluxo completo e passos detalhados do que acontece
1. Início da aplicação

O programa abre diretamente na tela principal.
Exibe o nome da eleição atual (se já existir) e estatísticas básicas: data de criação, data do último voto e total de votos já computados.
Mostra botões grandes e claros para as ações principais.

2. Criação ou configuração da eleição (primeira vez)

Ao clicar no botão “Eleição”, o sistema pergunta o nome da eleição.
Registra automaticamente a data atual como data de criação.
A eleição passa para o estado “ativa”.
Agora os botões de cadastro e votação ficam habilitados.

3. Cadastro de candidatos

O usuário pode adicionar quantos candidatos quiser.
Para cada candidato, preenche:
Número (qualquer número inteiro entre 00 à 99 obrigatoriamente 2 dígitos)
Nome completo
Informação adicional (Opcional) (cargo, partido, lema, etc.)
Foto (escolhida de qualquer imagem do computador)

O sistema verifica automaticamente:
Se o número já existe
Se o nome já existe

Se tudo estiver correto, salva o candidato e a foto associada.
O cadastro pode ser editado ou excluído a qualquer momento (antes de iniciar a votação).

4. Início da votação

Na tela principal, o usuário clica em “Iniciar Votação”.
O sistema bloqueia qualquer alteração nos candidatos (nome, número ou foto) a partir desse momento.
Insere automaticamente dois candidatos especiais: “Branco” (número 8) e “Nulo” (número 9).
Abre a tela da urna em modo tela cheia (sem bordas, sem distrações).

5. Processo de votação (dentro da urna)

A tela mostra apenas:
Um grande espaço para a foto do candidato
Nome e informação do candidato
Um display grande com o número digitado

O eleitor pode digitar o número:
Usando o teclado físico do computador (qualquer tecla numérica)
Ou clicando nos botões virtuais grandes (0 a 9)
Essa opção é escolhida antes de iniciar a votação

Enquanto digita:
O sistema busca instantaneamente o candidato.
Se encontrar, exibe imediatamente a foto, nome e informação.
Se não encontrar, mostra “Número errado”.

Opções disponíveis na urna:
Branco: botão dedicado (ou número especial) → exibe “VOTO EM BRANCO”
Corrige: apaga tudo que foi digitado e reinicia a tela
Confirma: registra o voto de forma definitiva

Ao confirmar:
O voto é somado imediatamente ao total do candidato (ou ao branco/nulo)
Emite um som de confirmação
A tela limpa automaticamente para o próximo voto após 5 segundos
Não há necessidade de fechar e reabrir a urna

O eleitor pode votar quantas vezes quiser (não há limite nem controle de eleitor).

6. Encerramento da votação

Na tela principal, o usuário clica em “Encerrar Eleição”.
O sistema pergunta se realmente deseja encerrar (confirmação de segurança).
Após confirmação:
A eleição passa para estado “encerrada”
Bloqueia novas votações
Habilita o botão de relatório


7. Geração do relatório de resultados

Ao clicar em “Imprimir Relatório”:
O sistema calcula automaticamente:
Total de votos
Votos por candidato
Porcentagem de cada um
Identifica se houve empate

Gera um arquivo PDF bonito e organizado na pasta “Meus Documentos\ApertaQuem”
O PDF inclui:
Nome da eleição
Data de início e fim
Tabela com todos os candidatos ordenados por votos
Total de votos e porcentagens
Rodapé com data e hora da apuração


O usuário pode optar por abrir o PDF imediatamente no leitor padrão.

8. Nova eleição

Depois de encerrada, o usuário pode clicar novamente em “Nova Eleição”.
O sistema apaga todos os candidatos, votos e fotos antigas.
Reinicia todo o processo do zero.

Resumo do ciclo completo

Cria eleição + nome
Cadastra candidatos + fotos
Inicia votação (bloqueia alterações)
Vota quantas vezes quiser (urna em tela cheia)
Encerra eleição
Gera relatório PDF com resultados detalhados
(Opcional) Inicia nova eleição do zero

Todo o processo é projetado para ser rápido, visual e realista, exatamente como uma eleição de verdade, mas em escala pequena e educativa. O sistema cuida sozinho de salvar, contar e calcular tudo — o usuário só precisa interagir com botões e digitar números.