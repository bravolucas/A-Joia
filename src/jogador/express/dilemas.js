// Dilemas do Express: em alguns anos aparecem junto da janela de clubes. Cada escolha mostra
// o que pode ganhar e perder; quando há chance, ela aparece antes e o sorteio é da carreira
// (mesma carreira e mesma escolha, mesmo resultado).
import {rngExpress} from './motorAnual.js';
// ovr: permanente · fase: só na temporada · share: participação · risco: lesão · titulo: força do time
// torcida: carinho do clube · teto: potencial · holofote: propostas maiores no ano seguinte
// fica: só vale no clube atual · sair: só vale trocando de clube
const nada={texto:'Tudo segue igual',tom:'neutro'};
const DILEMAS=[
 {id:'nutricao',titulo:'Dieta nova',texto:'Uma nutricionista quer refazer sua alimentação do zero.',opcoes:[
  {id:'topar',nome:'Mudar tudo',resultados:[{p:.7,texto:'+4 OVR',tom:'bom',ovr:4},{p:.3,texto:'−2 OVR',tom:'ruim',ovr:-2}]},
  {id:'manter',nome:'Comer como sempre',resultados:[nada]}]},
 {id:'treino-extra',titulo:'Hora extra no CT',texto:'O preparador abre o campo para você depois do treino.',quando:c=>c.idade<=33,opcoes:[
  {id:'dobrar',nome:'Ficar até tarde',resultados:[{p:.7,texto:'Vaga de titular',extra:'+2 OVR',tom:'bom',papel:.86,ovr:2},{p:.3,texto:'Lesão',extra:'−1 OVR',tom:'ruim',lesao:true,ovr:-1}]},
  {id:'descansar',nome:'Ir para casa',resultados:[{texto:'Menos minutos',tom:'ruim',share:-.12}]}]},
 {id:'retiro',titulo:'Retiro na serra',texto:'Três semanas de treino isolado, sem celular e sem folga.',opcoes:[
  {id:'subir',nome:'Encarar o retiro',resultados:[{p:.6,texto:'+4 OVR',tom:'bom',ovr:4},{p:.4,texto:'−3 OVR',tom:'ruim',ovr:-3}]},
  {id:'ficar',nome:'Pré-temporada normal',resultados:[nada]}]},
 {id:'improviso',titulo:'Fora de posição',texto:'O time perdeu um titular e o técnico quer você na vaga dele.',quando:c=>c.posicao!=='GOL',opcoes:[
  {id:'aceitar',nome:'Quebrar o galho',resultados:[{p:.5,texto:'Titular no ano',extra:'+3 OVR',tom:'bom',papel:.88,ovr:3},{p:.5,texto:'Titular no ano',extra:'−1 OVR',tom:'misto',papel:.88,ovr:-1}]},
  {id:'negar',nome:'Só na minha',resultados:[{p:.5,texto:'+2 OVR',tom:'bom',ovr:2},{p:.5,texto:'−2 OVR',tom:'ruim',ovr:-2}]}]},
 {id:'concorrente',titulo:'Chegou reforço',texto:'O clube gastou alto em alguém da sua posição.',destino:true,opcoes:[
  {id:'brigar',nome:'Brigar pela vaga',fica:true,resultados:[{p:.5,texto:'Titular',tom:'bom',papel:.88,ovr:1},{p:.5,texto:'Banco',tom:'ruim',papel:.3}]},
  {id:'sair',nome:'Mudar de ares',sair:true,resultados:[{texto:'Novo clube',tom:'neutro'}]}]},
 {id:'aprendiz',titulo:'O garoto da base',texto:'Um menino de 17 anos treina ao seu lado e quer aprender.',quando:c=>c.idade>=29,destino:true,opcoes:[
  {id:'ensinar',nome:'Ser o professor',fica:true,resultados:[{texto:'Time mais forte',extra:'Menos minutos',tom:'misto',titulo:4,share:-.18}]},
  {id:'sair',nome:'Procurar outro lugar',sair:true,resultados:[{texto:'Novo clube',tom:'neutro'}]}]},
 {id:'crise',titulo:'Clube em crise',texto:'Salário atrasado e protesto no portão. Outro clube liga para você.',quando:c=>c.pos>8||c.rebaixado,destino:true,opcoes:[
  {id:'ficar',nome:'Ficar e segurar',fica:true,resultados:[{texto:'Torcida com você',extra:'Time mais fraco',tom:'misto',titulo:-4,papel:.86,torcida:14}]},
  {id:'sair',nome:'Sair agora',sair:true,resultados:[{texto:'Novo clube',tom:'neutro'}]}]},
 {id:'vaias',titulo:'Vaias no estádio',texto:'A arquibancada escolheu você como culpado do ano.',quando:c=>c.nota<6.6,destino:true,opcoes:[
  {id:'ficar',nome:'Calar o estádio',fica:true,resultados:[{p:.5,texto:'+3 OVR e aplausos',tom:'bom',ovr:3,torcida:16},{p:.5,texto:'−1 OVR na temporada',tom:'ruim',fase:-1,torcida:-15}]},
  {id:'sair',nome:'Recomeçar longe',sair:true,resultados:[{texto:'Novo clube',tom:'neutro'}]}]},
 {id:'saudade',titulo:'Saudade de casa',texto:'Sua mãe pergunta, toda ligação, quando você volta.',quando:c=>c.idade>=26&&c.fora,destino:'casa',opcoes:[
  {id:'ficar',nome:'Ainda não',resultados:[{texto:'−3 OVR na temporada',tom:'ruim',fase:-3}]},
  {id:'sair',nome:'Voltar ao país',sair:true,resultados:[{texto:'Mais perto da família',tom:'bom',ovr:1}]}]},
 {id:'faculdade',titulo:'Vestibular',texto:'Dá para estudar à noite e jogar no fim de semana?',quando:c=>c.idade<=24,opcoes:[
  {id:'estudar',nome:'Fazer a matrícula',resultados:[{texto:'+1 OVR pela maturidade',extra:'Menos minutos',tom:'misto',ovr:1,share:-.1}]},
  {id:'depois',nome:'Deixar para depois',resultados:[nada]}]},
 {id:'tatuagem',titulo:'Fechamento de braço',texto:'O tatuador do elenco tem horário na véspera do clássico.',opcoes:[
  {id:'fazer',nome:'Sentar na cadeira',resultados:[{p:.7,texto:'+2 OVR de confiança',tom:'bom',ovr:2},{p:.3,texto:'Inflamou: meses parado',tom:'ruim',lesao:true}]},
  {id:'fugir',nome:'Deixar quieto',resultados:[nada]}]},
 {id:'video',titulo:'Noites de vídeo',texto:'O analista oferece um dossiê de cada marcador do campeonato.',opcoes:[
  {id:'estudar',nome:'Virar a noite',resultados:[{p:.7,texto:'+1 OVR',tom:'bom',ovr:1},{p:.3,texto:'Cansaço: −1 OVR na temporada',tom:'ruim',fase:-1}]},
  {id:'instinto',nome:'Jogar no instinto',resultados:[nada]}]},
 {id:'churrasco',titulo:'Churrasco do elenco',texto:'Folga na segunda, treino na terça às oito.',opcoes:[
  {id:'ir',nome:'Só uma passada',resultados:[{p:.5,texto:'Grupo unido, time forte',tom:'bom',titulo:4},{p:.5,texto:'Vazou o vídeo: banco',tom:'ruim',share:-.2}]},
  {id:'dormir',nome:'Dormir cedo',resultados:[nada]}]},
 {id:'joelho',titulo:'Joelho reclamando',texto:'Dá para jogar com infiltração ou parar e tratar direito.',quando:c=>c.idade>=27,opcoes:[
  {id:'infiltrar',nome:'Infiltrar e jogar',resultados:[{p:.6,texto:'Temporada inteira',tom:'bom',papel:.88},{p:.4,texto:'−2 OVR',tom:'ruim',ovr:-2}]},
  {id:'tratar',nome:'Tratar com calma',resultados:[{texto:'+1 OVR',extra:'Menos minutos',tom:'misto',ovr:1,share:-.22}]}]},
 {id:'faixa',titulo:'A braçadeira',texto:'O capitão se aposentou e o vestiário olha para você.',quando:c=>c.idade>=25&&c.ovr>=c.forca,opcoes:[
  {id:'vestir',nome:'Assumir a faixa',fica:true,resultados:[{p:.65,texto:'Líder: time mais forte',tom:'bom',titulo:5,torcida:8},{p:.35,texto:'Pesou: −2 na temporada',tom:'ruim',fase:-2}]},
  {id:'passar',nome:'Indicar outro',resultados:[nada]}]},
 {id:'mundial',titulo:'Ano de Copa',texto:'A lista sai em maio. Falta uma temporada para convencer.',quando:c=>c.ano%4===2&&c.ovr>=70,opcoes:[
  {id:'tudo',nome:'Ir com tudo',resultados:[{p:.6,texto:'+4 OVR',tom:'bom',ovr:4},{p:.4,texto:'Lesão antes da lista',tom:'ruim',lesao:true}]},
  {id:'poupar',nome:'Dosar o ano',resultados:[{texto:'Menos minutos',extra:'Físico protegido',tom:'misto',share:-.1,risco:-.05}]}]},
 {id:'comemoracao',titulo:'Gol na casa do rival',texto:'O estádio inteiro vaia. A câmera está em você.',opcoes:[
  {id:'provocar',nome:'Mandar calar',resultados:[{p:.6,texto:'Torcida em êxtase',tom:'bom',torcida:12},{p:.4,texto:'Suspenso',extra:'Menos minutos',tom:'ruim',share:-.12,torcida:4}]},
  {id:'respeitar',nome:'Só apontar para o céu',resultados:[{texto:'Torcida queria mais',tom:'ruim',torcida:-3}]}]},
 {id:'reality',titulo:'Convite para reality',texto:'Três semanas confinado, câmera ligada até no banho.',opcoes:[
  {id:'entrar',nome:'Entrar na casa',resultados:[{p:.5,texto:'Fama: clubes maiores de olho',tom:'bom',holofote:5},{p:.5,texto:'Sem foco: −3 na temporada',tom:'ruim',fase:-3,torcida:-5}]},
  {id:'recusar',nome:'Assistir do sofá',resultados:[nada]}]},
 {id:'empresario',titulo:'Troca de empresário',texto:'O agente dos craques quer você na carteira dele.',opcoes:[
  {id:'trocar',nome:'Assinar com ele',resultados:[{p:.6,texto:'Propostas melhores no próximo ano',tom:'bom',holofote:6},{p:.4,texto:'Fama de mercenário',tom:'ruim',torcida:-12}]},
  {id:'manter',nome:'Ficar com o tio',resultados:[{texto:'Torcida gostou',tom:'bom',torcida:4}]}]},
 {id:'audio',titulo:'Áudio vazado',texto:'Sua opinião sobre o técnico está em todos os grupos.',opcoes:[
  {id:'desculpas',nome:'Pedir desculpas',resultados:[{p:.6,texto:'Página virada',tom:'bom',torcida:6},{p:.4,texto:'Banco de castigo',tom:'ruim',share:-.18}]},
  {id:'montagem',nome:'"É montagem"',resultados:[{p:.3,texto:'Colou!',tom:'bom',torcida:8},{p:.7,texto:'Ninguém acreditou',tom:'ruim',torcida:-14}]},
  {id:'sumir',nome:'Sumir das redes',resultados:[{texto:'−1 OVR na temporada',tom:'ruim',fase:-1}]}]},
 {id:'cartaz',titulo:'O menino do cartaz',texto:'"Troco meu lanche pela sua camisa." O estádio viu.',opcoes:[
  {id:'camisa',nome:'Entregar a camisa',resultados:[{texto:'Torcida emocionada',tom:'bom',torcida:9}]},
  {id:'treino',nome:'Levar ao treino',resultados:[{p:.7,texto:'+1 OVR e carinho da torcida',tom:'bom',ovr:1,torcida:13},{p:.3,texto:'Bronca do técnico',extra:'Menos minutos',tom:'ruim',share:-.12}]}]},
 {id:'penalti',titulo:'A bola é minha',texto:'Pênalti aos 44. O cobrador oficial já está com ela debaixo do braço.',quando:c=>c.posicao!=='GOL',opcoes:[
  {id:'bater',nome:'Tomar a bola',resultados:[{p:.6,texto:'No ângulo: +2 OVR',tom:'bom',ovr:2,torcida:8},{p:.4,texto:'Na arquibancada',tom:'ruim',torcida:-14}]},
  {id:'ceder',nome:'Deixar com o colega',resultados:[{texto:'Grupo unido, time forte',tom:'bom',titulo:3}]}]},
 {id:'salario',titulo:'Caixa vazio',texto:'O clube pede para você receber metade até dezembro.',opcoes:[
  {id:'aceitar',nome:'Aceitar o corte',fica:true,resultados:[{texto:'Amor à camisa',extra:'Time mais forte',tom:'bom',torcida:16,titulo:3}]},
  {id:'negar',nome:'Contrato é contrato',resultados:[{texto:'Torcida na bronca',tom:'ruim',torcida:-12}]}]},
 {id:'idioma',titulo:'Perdido na tradução',texto:'O técnico gritou algo. Metade do time riu.',quando:c=>c.fora,opcoes:[
  {id:'aula',nome:'Aula todo dia',resultados:[{texto:'Entrosado: vaga de titular',extra:'−1 OVR na temporada',tom:'misto',papel:.86,fase:-1}]},
  {id:'gestos',nome:'Na base do gesto',resultados:[{p:.4,texto:'Virou figurinha da torcida',tom:'bom',torcida:14},{p:.6,texto:'Banco',tom:'ruim',share:-.18}]}]},
 {id:'madrugada',titulo:'Só mais uma partida',texto:'São três da manhã e o seu time virtual está ganhando.',quando:c=>c.idade<=30,opcoes:[
  {id:'jogar',nome:'Ligar a transmissão',resultados:[{p:.4,texto:'Estourou: clubes de olho',tom:'bom',holofote:4,torcida:6},{p:.6,texto:'Sono: −2 na temporada',tom:'ruim',fase:-2}]},
  {id:'dormir',nome:'Desligar tudo',resultados:[{texto:'+1 OVR',tom:'bom',ovr:1}]}]},
 {id:'amuleto',titulo:'A chuteira da sorte',texto:'Ela abriu na sola. O patrocinador mandou um par novo.',opcoes:[
  {id:'costurar',nome:'Costurar a velha',resultados:[{p:.6,texto:'+2 OVR',tom:'bom',ovr:2},{p:.4,texto:'Torceu o pé: lesão',tom:'ruim',lesao:true}]},
  {id:'estrear',nome:'Estrear a nova',resultados:[{p:.5,texto:'+2 OVR',tom:'bom',ovr:2},{p:.5,texto:'−2 OVR',tom:'ruim',ovr:-2}]}]},
 {id:'documentario',titulo:'Câmeras no vestiário',texto:'Uma série quer filmar o ano inteiro, sem cortes.',opcoes:[
  {id:'abrir',nome:'Abrir a porta',resultados:[{p:.5,texto:'Sucesso: clubes de olho',tom:'bom',holofote:5,torcida:6},{p:.5,texto:'Grupo rachou, time fraco',tom:'ruim',titulo:-4}]},
  {id:'vetar',nome:'Vestiário é sagrado',resultados:[{texto:'Grupo fechado',tom:'bom',titulo:2}]}]},
 {id:'promessa',titulo:'Microfone aberto',texto:'"Este ano tem taça?" Setenta mil pessoas esperam a resposta.',opcoes:[
  {id:'prometer',nome:'"Pode cobrar!"',resultados:[{p:.45,texto:'Time inflamado',tom:'bom',titulo:6,torcida:10},{p:.55,texto:'Virou meme',tom:'ruim',torcida:-12}]},
  {id:'trabalho',nome:'"Só trabalho"',resultados:[{texto:'Resposta segura',tom:'neutro',torcida:1}]}]},
 {id:'escolinha',titulo:'Escolinha no bairro',texto:'O campinho onde você começou vai virar estacionamento.',quando:c=>c.idade>=22,opcoes:[
  {id:'comprar',nome:'Comprar o campinho',resultados:[{texto:'Torcida orgulhosa',extra:'−1 OVR na temporada',tom:'misto',torcida:15,fase:-1}]},
  {id:'doar',nome:'Doar as bolas',resultados:[{texto:'Belo gesto',tom:'bom',torcida:4}]}]},
 {id:'mentor',titulo:'O craque aposentado',texto:'Ele jogava na sua posição e aceita um último aluno.',quando:c=>c.idade<=26,opcoes:[
  {id:'aluno',nome:'Virar aluno dele',resultados:[{texto:'Potencial maior',extra:'Menos minutos',tom:'misto',teto:5,share:-.1}]},
  {id:'atalho',nome:'Só os truques',resultados:[{p:.5,texto:'+3 OVR',tom:'bom',ovr:3},{p:.5,texto:'−3 OVR',tom:'ruim',ovr:-3}]}]},
 {id:'carrinho',titulo:'Entrada criminosa',texto:'O zagueiro deles veio para quebrar. O juiz mandou seguir.',opcoes:[
  {id:'encarar',nome:'Levantar e encarar',resultados:[{p:.5,texto:'Torcida comprou a briga',tom:'bom',torcida:12},{p:.5,texto:'Suspenso',tom:'ruim',share:-.16}]},
  {id:'bola',nome:'Responder na bola',resultados:[{p:.45,texto:'+2 OVR',tom:'bom',ovr:2},{p:.55,texto:'Outra pancada: lesão',tom:'ruim',lesao:true}]},
  {id:'maca',nome:'Pedir a maca',resultados:[{texto:'Físico protegido',extra:'Vaias',tom:'misto',risco:-.05,torcida:-5}]}]},
 {id:'despedida',titulo:'Última dança',texto:'As pernas pedem para parar. O resto ainda não.',quando:c=>c.idade>=34,opcoes:[
  {id:'tudo',nome:'Gastar o que sobrou',resultados:[{p:.5,texto:'+10 OVR na temporada',tom:'bom',fase:10,torcida:10},{p:.5,texto:'−10 OVR na temporada',tom:'ruim',fase:-10}]},
  {id:'lider',nome:'Comandar do vestiário',resultados:[{texto:'Time mais forte',extra:'Menos minutos',tom:'misto',titulo:5,share:-.18}]}]},
 {id:'rival-liga',titulo:'O rival ligou',texto:'A notícia vazou antes de você atender.',opcoes:[
  {id:'misterio',nome:'Deixar no ar',resultados:[{texto:'Propostas melhores no próximo ano',extra:'Torcida desconfiada',tom:'misto',holofote:6,torcida:-12}]},
  {id:'desmentir',nome:'Beijar o escudo',fica:true,resultados:[{texto:'Torcida aos seus pés',tom:'bom',torcida:16}]}]},
 {id:'altitude',titulo:'Treino na altitude',texto:'Um mês a 3.600 metros. O ar falta até para amarrar a chuteira.',quando:c=>c.idade<=39,opcoes:[
  {id:'subir',nome:'Subir a montanha',resultados:[{p:.6,texto:'Fôlego novo: +5 OVR',tom:'bom',ovr:5},{p:.4,texto:'Voltou esgotado: −5 OVR',tom:'ruim',ovr:-5}]},
  {id:'nivel-do-mar',nome:'Ficar no nível do mar',resultados:[{p:.5,texto:'+1 OVR',tom:'bom',ovr:1},{p:.5,texto:'−1 OVR',tom:'ruim',ovr:-1}]}]},
 {id:'perna-ruim',titulo:'A perna ruim',texto:'O auxiliar esconde a sua chuteira boa. "Este ano, só com a outra."',quando:c=>c.idade<=28&&c.posicao!=='GOL',opcoes:[
  {id:'aprender',nome:'Treinar só com ela',resultados:[{texto:'+2 OVR para sempre',extra:'−2 OVR nesta temporada',tom:'misto',ovr:2,fase:-2}]},
  {id:'boa',nome:'Confiar na boa',resultados:[{texto:'+1 OVR para sempre',extra:'−1 OVR nesta temporada',tom:'misto',ovr:1,fase:-1}]}]},
 {id:'faltas',titulo:'Mil cobranças',texto:'Uma barreira de boneco, um balde de bolas e a luz do CT acesa.',quando:c=>c.posicao!=='GOL',opcoes:[
  {id:'mil',nome:'Bater as mil',resultados:[{p:.65,texto:'Pé calibrado: +3 OVR',tom:'bom',ovr:3},{p:.35,texto:'Virilha: −3 OVR',tom:'ruim',ovr:-3}]},
  {id:'cem',nome:'Cem está bom',resultados:[{p:.5,texto:'+1 OVR',tom:'bom',ovr:1},{p:.5,texto:'−1 OVR',tom:'ruim',ovr:-1}]}]},
 {id:'reflexo',titulo:'Bola de tênis',texto:'O preparador de goleiros trocou a bola. A máquina cospe a 160 por hora.',quando:c=>c.posicao==='GOL',opcoes:[
  {id:'encarar',nome:'Ficar na frente',resultados:[{p:.6,texto:'Reflexo de gato: +4 OVR',tom:'bom',ovr:4},{p:.4,texto:'Dedo quebrado: −4 OVR',tom:'ruim',ovr:-4}]},
  {id:'normal',nome:'Pedir a bola normal',resultados:[{texto:'−1 OVR',tom:'ruim',ovr:-1}]}]},
 {id:'penaltis-goleiro',titulo:'Caderno dos batedores',texto:'Quarenta cobradores, quarenta manias. O caderno pesa um quilo.',quando:c=>c.posicao==='GOL',opcoes:[
  {id:'decorar',nome:'Decorar tudo',resultados:[{p:.7,texto:'+5 OVR',tom:'bom',ovr:5},{p:.3,texto:'Pensou demais: −5 OVR na temporada',tom:'ruim',fase:-5}]},
  {id:'faro',nome:'Ir no faro',resultados:[{p:.4,texto:'Muralha: +3 OVR',tom:'bom',ovr:3},{p:.6,texto:'Sempre no canto errado: −3 OVR',tom:'ruim',ovr:-3}]}]},
 {id:'balanca',titulo:'A balança do CT',texto:'As férias foram ótimas. A balança discorda em quatro quilos.',opcoes:[
  {id:'radical',nome:'Cortar tudo já',resultados:[{p:.5,texto:'Voando: +5 OVR',tom:'bom',ovr:5},{p:.5,texto:'Sem força: −5 OVR',tom:'ruim',ovr:-5}]},
  {id:'aos-poucos',nome:'Perder aos poucos',resultados:[{texto:'+1 OVR',extra:'Menos minutos',tom:'misto',ovr:1,share:-.12}]},
  {id:'ignorar',nome:'A balança mente',resultados:[{texto:'−2 OVR',tom:'ruim',ovr:-2}]}]},
 {id:'musculos',titulo:'Cinco quilos de músculo',texto:'O preparador jura que você vai parar de cair no choque.',quando:c=>c.idade<=28,opcoes:[
  {id:'crescer',nome:'Entrar no plano',resultados:[{p:.65,texto:'Ninguém te derruba: +4 OVR',tom:'bom',ovr:4},{p:.35,texto:'Perdeu velocidade: −4 OVR',tom:'ruim',ovr:-4}]},
  {id:'leve',nome:'Continuar leve',resultados:[{p:.5,texto:'+2 OVR',tom:'bom',ovr:2},{p:.5,texto:'−2 OVR',tom:'ruim',ovr:-2}]}]},
 {id:'duelo',titulo:'O melhor da liga',texto:'Domingo ele está do outro lado. O técnico pergunta quem quer marcar.',opcoes:[
  {id:'eu',nome:'"Deixa comigo"',resultados:[{p:.5,texto:'Engoliu o craque: +4 OVR',tom:'bom',ovr:4,torcida:8},{p:.5,texto:'Virou vídeo dele: −3 OVR',tom:'ruim',ovr:-3,torcida:-4}]},
  {id:'dobra',nome:'Marcar em dupla',resultados:[{texto:'Time mais forte',tom:'bom',titulo:2}]}]},
 {id:'metodo',titulo:'O método secreto',texto:'Um preparador sem diploma, um galpão sem placa e muita promessa.',opcoes:[
  {id:'entrar',nome:'Entrar no galpão',resultados:[{p:.5,texto:'Funcionou: +7 OVR',tom:'bom',ovr:7},{p:.5,texto:'Era furada: −7 OVR',tom:'ruim',ovr:-7}]},
  {id:'ct',nome:'Ficar no CT',resultados:[{texto:'+2 OVR para sempre',extra:'−2 OVR nesta temporada',tom:'misto',ovr:2,fase:-2}]}]},
 {id:'teto',titulo:'"Já chegou no limite"',texto:'Os comentaristas concordam: daqui para a frente, só ladeira.',quando:c=>c.idade>=24&&c.idade<=31&&c.ovr>=c.forca,opcoes:[
  {id:'provar',nome:'Provar que não',resultados:[{p:.5,texto:'Calou a mesa: +4 OVR',tom:'bom',ovr:4,teto:2},{p:.5,texto:'A cabeça pesou: −3 OVR',tom:'ruim',ovr:-3}]},
  {id:'desligar',nome:'Desligar a TV',resultados:[{texto:'+1 OVR',tom:'bom',ovr:1}]}]},
 {id:'cabeca',titulo:'Cabeça cheia',texto:'O corpo está bom. É o resto que não entra em campo.',quando:c=>c.nota<6.6,opcoes:[
  {id:'ajuda',nome:'Procurar a psicóloga',resultados:[{texto:'+2 OVR',extra:'Menos minutos',tom:'misto',ovr:2,share:-.12}]},
  {id:'sozinho',nome:'Resolver sozinho',resultados:[{p:.35,texto:'Passou: +2 OVR',tom:'bom',ovr:2},{p:.65,texto:'Piorou: −3 OVR',tom:'ruim',ovr:-3}]}]},
 {id:'relogio',titulo:'Contra o relógio',texto:'O GPS do colete mostra: você corre menos que no ano passado.',quando:c=>c.idade>=30,opcoes:[
  {id:'pista',nome:'Treinar com velocista',resultados:[{p:.5,texto:'Pernas de garoto: +5 OVR',tom:'bom',ovr:5},{p:.5,texto:'Coxa estourada: −5 OVR',tom:'ruim',ovr:-5}]},
  {id:'atalhos',nome:'Pensar antes de correr',resultados:[{texto:'+1 OVR',extra:'Menos minutos',tom:'misto',ovr:1,share:-.1}]},
  {id:'colete',nome:'Esconder o colete',resultados:[{texto:'−2 OVR',tom:'ruim',ovr:-2}]}]}
];
// Eventos raros: no máximo um de cada grupo por carreira, no lugar do desafio do ano. Tudo vale só na temporada.
// suspenso: ano sem jogar · encerra: para nos primeiros jogos · legenda: frase mostrada quando o ano acontece
const RAROS=[
 {id:'personal',raro:'virada',titulo:'Personal temporário',texto:'Ele cobra caro, chega às cinco e só fica um ano.',opcoes:[
  {id:'contratar',nome:'Contratar',resultados:[{p:.6,texto:'+8 OVR na temporada',tom:'bom',fase:8,legenda:'Contratou um personal temporário e voou'},{p:.4,texto:'−5 OVR na temporada',tom:'ruim',fase:-5,legenda:'O personal temporário errou a mão'}]},
  {id:'grupo',nome:'Treinar com o grupo',resultados:[{texto:'+2 OVR na temporada',tom:'bom',fase:2}]}]},
 {id:'personal-estrelas',raro:'virada',titulo:'O personal das estrelas',texto:'Treinou três craques. Aceitou você por engano.',opcoes:[
  {id:'pacote',nome:'Fechar o pacote',resultados:[{p:.55,texto:'+8 OVR na temporada',tom:'bom',fase:8,torcida:6,legenda:'O personal das estrelas fez mais uma'},{p:.45,texto:'−5 OVR na temporada',tom:'ruim',fase:-5,legenda:'O treino era para outro corpo'}]},
  {id:'engano',nome:'Desfazer o engano',resultados:[{texto:'+2 OVR na temporada',tom:'bom',fase:2}]}]},
 {id:'personal-garagem',raro:'virada',titulo:'Personal de garagem',texto:'Pneu, corda e um cachorro que corre atrás de você.',opcoes:[
  {id:'cachorro',nome:'Encarar o cachorro',resultados:[{p:.65,texto:'+8 OVR na temporada',tom:'bom',fase:8,share:-.08,extra:'Menos minutos',legenda:'O personal de garagem deu certo'},{p:.35,texto:'−5 OVR na temporada',tom:'ruim',fase:-5,legenda:'O cachorro venceu'}]},
  {id:'academia',nome:'Voltar para a academia',resultados:[{texto:'+2 OVR na temporada',tom:'bom',fase:2}]}]},
 {id:'doping-vitamina',raro:'virada',titulo:'A vitamina do primo',texto:'O rótulo está em outro alfabeto. O primo garante.',opcoes:[
  {id:'tomar',nome:'Tomar',resultados:[{p:.5,texto:'+10 OVR na temporada',tom:'bom',fase:10,legenda:'A vitamina do primo funcionou, e ninguém perguntou'},{p:.5,texto:'Suspenso por 1 ano',tom:'ruim',suspenso:true,torcida:-12,legenda:'Caiu no antidoping: um ano fora'}]},
  {id:'lixo',nome:'Jogar no lixo',resultados:[nada]}]},
 {id:'doping-frasco',raro:'virada',titulo:'O frasco sem nome',texto:'Apareceu no seu armário. Ninguém viu quem deixou.',opcoes:[
  {id:'usar',nome:'Usar',resultados:[{p:.5,texto:'+10 OVR na temporada',tom:'bom',fase:10,legenda:'O frasco sem nome fez efeito'},{p:.5,texto:'Suspenso por 1 ano',tom:'ruim',suspenso:true,torcida:-12,legenda:'O frasco tinha nome no exame: um ano fora'}]},
  {id:'medico',nome:'Entregar ao médico',resultados:[{texto:'Torcida aplaudiu',tom:'bom',torcida:6}]}]},
 {id:'lendario-corpo',raro:'lendario',titulo:'O corpo esqueceu a idade',texto:'Você acordou sem dor. Isso não acontecia há dez anos.',opcoes:[
  {id:'aproveitar',nome:'Aproveitar',resultados:[{p:.5,texto:'+10 OVR na temporada',tom:'bom',fase:10,legenda:'Ano lendário: o corpo esqueceu a idade'},{p:.5,texto:'−5 OVR na temporada',tom:'ruim',fase:-5,legenda:'O corpo lembrou da idade'}]},
  {id:'desconfiar',nome:'Desconfiar',resultados:[{texto:'+2 OVR na temporada',tom:'bom',fase:2}]}]},
 {id:'lendario-camera',raro:'lendario',titulo:'Tudo em câmera lenta',texto:'Os garotos correm. Você já sabe onde a bola vai cair.',opcoes:[
  {id:'bola',nome:'Pedir a bola',resultados:[{p:.55,texto:'+10 OVR na temporada',tom:'bom',fase:10,legenda:'Ano lendário: jogou um segundo à frente'},{p:.45,texto:'−5 OVR na temporada',tom:'ruim',fase:-5,legenda:'Quem ficou em câmera lenta foi você'}]},
  {id:'simples',nome:'Jogar simples',resultados:[{texto:'+2 OVR na temporada',tom:'bom',fase:2}]}]},
 {id:'lendario-carta',raro:'lendario',titulo:'A carta do filho',texto:'"Queria ver você jogar igual aos vídeos."',opcoes:[
  {id:'jogar',nome:'Jogar por ele',resultados:[{p:.5,texto:'+10 OVR na temporada',tom:'bom',fase:10,torcida:10,legenda:'Ano lendário: igualzinho aos vídeos'},{p:.5,texto:'−5 OVR na temporada',tom:'ruim',fase:-5,legenda:'Os vídeos eram de outro tempo'}]},
  {id:'guardar',nome:'Guardar a carta',resultados:[{texto:'Torcida emocionada',tom:'bom',torcida:6}]}]},
 {id:'lendario-time',raro:'lendario',titulo:'O time é seu',texto:'O técnico rasgou o esquema e desenhou outro à sua volta.',opcoes:[
  {id:'assumir',nome:'Assumir',resultados:[{p:.5,texto:'+10 OVR na temporada',tom:'bom',fase:10,titulo:4,extra:'Time mais forte',legenda:'Ano lendário: o time jogou por você'},{p:.5,texto:'−5 OVR na temporada',tom:'ruim',fase:-5,legenda:'O esquema pesou nas pernas'}]},
  {id:'dividir',nome:'Dividir a conta',resultados:[{texto:'Time mais forte',tom:'bom',titulo:3}]}]},
 {id:'honra',raro:'despedida',titulo:'Despedida de honra',texto:'Última temporada. O estádio já sabe, e as pernas também.',opcoes:[
  {id:'tudo',nome:'Dar tudo',resultados:[{p:.6,texto:'+15 OVR na temporada',tom:'bom',fase:15,torcida:16,legenda:'Despedida de honra: um último ano gigante'},{p:.4,texto:'Lesão: fim antes da hora',tom:'ruim',lesao:true,encerra:true,legenda:'A lesão encerrou a carreira antes da hora'}]},
  {id:'poucos',nome:'Sair aos poucos',resultados:[{texto:'Torcida aplaudiu de pé',tom:'bom',torcida:8}]}]}
];
const GRUPOS_RAROS=[
 {id:'virada',chance:.2,quando:c=>c.idade>=25&&c.idade<=30&&c.ovr<70},
 {id:'lendario',chance:.15,quando:c=>c.idade>=35&&c.idade<=38&&c.ovr<=75},
 {id:'despedida',chance:.5,quando:c=>c.idade===39&&c.ovr<70}
];
function eventoRaro({perfil,ano,temporadas}){
 for(const g of GRUPOS_RAROS){
  const lista=RAROS.filter(d=>d.raro===g.id);
  if(!g.quando(perfil)||temporadas.some(t=>lista.some(d=>d.id===t.dilema?.id)))continue;
  const rng=rngExpress(`${perfil.codigo}|${ano}|raro|${g.id}`);
  if(rng()<g.chance)return lista[Math.floor(rng()*lista.length)];
 }
 return null;
}
export const DILEMAS_EXPRESS=[...DILEMAS,...RAROS];
/** Quando cabe, qual dilema e para qual clube. Puro: o mesmo estado dá a mesma resposta. */
export function dilemaExpress({estado,atual,nacional}){
 const {perfil,ano,temporadas}=estado,u=temporadas.at(-1);
 if(!u||!atual)return null;
 const raro=eventoRaro(estado);if(raro)return raro;
 if(perfil.idade<19||perfil.idade>37||u.dilema)return null;
 const rng=rngExpress(`${perfil.codigo}|${ano}|dilema-v1`);
 if(rng()>=.66)return null;
 const c={idade:perfil.idade,ovr:perfil.ovr,posicao:perfil.posicao,ano,forca:atual.forca,nota:u.nota??6.6,pos:u.posLiga??1,rebaixado:u.acesso==='Rebaixamento',fora:!nacional.includes(atual.liga)};
 const usados=temporadas.map(t=>t.dilema?.id).filter(Boolean),recentes=new Set(usados.slice(-5));
 const pool=DILEMAS.filter(d=>!recentes.has(d.id)&&(!d.quando||d.quando(c)));
 if(!pool.length)return null;
 // Situações ligadas ao momento da carreira pesam o dobro das avulsas.
 const pesos=pool.map(d=>(d.quando?2:1)/(1+usados.filter(id=>id===d.id).length));
 let r=rng()*pesos.reduce((a,b)=>a+b,0),i=0;while(i<pool.length-1&&r>=pesos[i])r-=pesos[i++];
 return pool[i];
}
export function resolverDilemaExpress({estado,dilema,opcao}){
 const o=dilema?.opcoes.find(x=>x.id===opcao);if(!o)return null;
 const r=rngExpress(`${estado.perfil.codigo}|${estado.ano}|dilema|${dilema.id}|${opcao}`)();
 let soma=0,k=0;for(;k<o.resultados.length-1;k++){soma+=o.resultados[k].p??1;if(r<soma)break;}
 return {opcao:o,indice:k,resultado:o.resultados[k]};
}
