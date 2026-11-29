// Dados de demonstração.
// Quando o back-end estiver pronto, eles passam a vir da API e este arquivo pode ser apagado.
import { Candidato, Conversa, Pet, Responsavel, Resposta, Solicitacao } from '../models';

export const RESPONSAVEIS: Responsavel[] = [
  { id: 'patas', nome: 'ONG Patas do Bem', tipo: 'ONG', verificado: true, adocoes: 128 },
  { id: 'abrigo', nome: 'Abrigo Lar Feliz', tipo: 'Abrigo', verificado: true, adocoes: 64 },
  { id: 'carla', nome: 'Carla', tipo: 'Pessoa física', verificado: true, adocoes: 2 },
  { id: 'rafael', nome: 'Rafael', tipo: 'Pessoa física', verificado: false, adocoes: 0 }
];

export const PETS: Pet[] = [
  {
    id: 'mel', nome: 'Mel', especie: 'Gato', sexo: 'Fêmea', idade: '2 anos', fase: 'adulto', porte: 'Pequeno',
    raca: 'SRD', peso: '3,8 kg', bairro: 'Vila Mariana', cidade: 'São Paulo', distancia: '2,4 km',
    compatibilidade: 92, responsavelId: 'patas', novo: false,
    fotos: ['1514888286974-6c03e2ca1dba', '1495360010541-f48722b34f7d', '1526336024174-e58f5cdd8e13'],
    caracteristicas: ['Carinhosa', 'Calma', 'Gosta de colo'],
    historia: 'Mel foi encontrada ainda filhote numa caixa de papelão perto de uma feira. Hoje é a gata mais tranquila do abrigo: adora janela com sol, colo no fim da tarde e um cantinho só dela.',
    saude: [{ nome: 'Vacinada', valor: 'sim' }, { nome: 'Castrada', valor: 'sim' }, { nome: 'Vermifugada', valor: 'sim' }, { nome: 'Microchip', valor: 'não sei' }],
    convivencia: [{ nome: 'Cães', valor: 'atenção' }, { nome: 'Gatos', valor: 'sim' }, { nome: 'Crianças', valor: 'sim' }, { nome: 'Apartamento', valor: 'sim' }],
    fatores: [
      { nome: 'Moradia', nivel: 'ok', texto: 'Apartamento telado combina com o perfil dela' },
      { nome: 'Outros animais', nivel: 'ok', texto: 'Convive bem com gatos' },
      { nome: 'Tempo sozinha', nivel: 'ok', texto: 'Fica bem até 8h sozinha' },
      { nome: 'Energia', nivel: 'atencao', texto: 'Prefere uma casa tranquila' }
    ]
  },
  {
    id: 'thor', nome: 'Thor', especie: 'Cão', sexo: 'Macho', idade: '3 anos', fase: 'adulto', porte: 'Médio',
    raca: 'SRD caramelo', peso: '17 kg', bairro: 'Pinheiros', cidade: 'São Paulo', distancia: '4,1 km',
    compatibilidade: 87, responsavelId: 'carla', novo: true,
    fotos: ['1543466835-00a7907e9de1', '1587300003388-59208cc962cb', '1561037404-61cd46aa615b'],
    caracteristicas: ['Brincalhão', 'Sociável', 'Ama passeios'],
    historia: 'Thor é o típico caramelo de coração enorme. Foi resgatado de uma rodovia e hoje vive em lar temporário com a Carla. Aprende comandos rápido e é louco por bolinhas.',
    saude: [{ nome: 'Vacinado', valor: 'sim' }, { nome: 'Castrado', valor: 'sim' }, { nome: 'Vermifugado', valor: 'sim' }, { nome: 'Microchip', valor: 'sim' }],
    convivencia: [{ nome: 'Cães', valor: 'sim' }, { nome: 'Gatos', valor: 'não testado' }, { nome: 'Crianças', valor: 'sim' }, { nome: 'Apartamento', valor: 'atenção' }],
    fatores: [
      { nome: 'Moradia', nivel: 'atencao', texto: 'Precisa de 2 passeios por dia em apartamento' },
      { nome: 'Outros animais', nivel: 'ok', texto: 'Adora outros cães' },
      { nome: 'Crianças', nivel: 'ok', texto: 'Paciente com crianças' },
      { nome: 'Atividade', nivel: 'ok', texto: 'Sua rotina de corrida combina' }
    ]
  },
  {
    id: 'luna', nome: 'Luna', especie: 'Gato', sexo: 'Fêmea', idade: '8 meses', fase: 'filhote', porte: 'Pequeno',
    raca: 'SRD', peso: '2,6 kg', bairro: 'Centro', cidade: 'Guarulhos', distancia: '11 km',
    compatibilidade: 95, responsavelId: 'abrigo', novo: true,
    fotos: ['1574158622682-e40e69881006', '1513360371669-4adf3dd7dff8', '1596854407944-bf87f6fdd49e'],
    caracteristicas: ['Curiosa', 'Brincalhona', 'Sociável'],
    historia: 'Luna chegou ao abrigo com os irmãos e foi a última a ficar. Curiosa, investiga cada sacola que aparece e dorme de barriga para cima quando confia.',
    saude: [{ nome: 'Vacinada', valor: 'sim' }, { nome: 'Castrada', valor: 'sim' }, { nome: 'Vermifugada', valor: 'sim' }, { nome: 'Microchip', valor: 'não' }],
    convivencia: [{ nome: 'Cães', valor: 'sim' }, { nome: 'Gatos', valor: 'sim' }, { nome: 'Crianças', valor: 'sim' }, { nome: 'Apartamento', valor: 'sim' }],
    fatores: [
      { nome: 'Moradia', nivel: 'ok', texto: 'Apartamento com telas' },
      { nome: 'Outros animais', nivel: 'ok', texto: 'Já convive com cães e gatos' },
      { nome: 'Experiência', nivel: 'ok', texto: 'Você já teve gatos' },
      { nome: 'Tempo sozinha', nivel: 'ok', texto: 'Boa adaptação à rotina' }
    ]
  },
  {
    id: 'bento', nome: 'Bento', especie: 'Cão', sexo: 'Macho', idade: '7 anos', fase: 'idoso', porte: 'Grande',
    raca: 'SRD', peso: '28 kg', bairro: 'Mooca', cidade: 'São Paulo', distancia: '6,8 km',
    compatibilidade: 78, responsavelId: 'patas', novo: false,
    fotos: ['1558788353-f76d92427f16', '1477884213360-7e9d7dcc1e48', '1505628346881-b72b27e84530'],
    caracteristicas: ['Tranquilo', 'Leal', 'Educado'],
    historia: 'Bento viveu anos com uma família que precisou se mudar para o exterior. Ele é calmo, anda bem na guia e só quer um sofá e alguém para acompanhar.',
    saude: [{ nome: 'Vacinado', valor: 'sim' }, { nome: 'Castrado', valor: 'sim' }, { nome: 'Vermifugado', valor: 'sim' }, { nome: 'Microchip', valor: 'sim' }],
    convivencia: [{ nome: 'Cães', valor: 'sim' }, { nome: 'Gatos', valor: 'atenção' }, { nome: 'Crianças', valor: 'sim' }, { nome: 'Apartamento', valor: 'sim' }],
    fatores: [
      { nome: 'Moradia', nivel: 'ok', texto: 'Se adapta bem a espaços menores' },
      { nome: 'Outros animais', nivel: 'conversar', texto: 'Converse sobre seu gato' },
      { nome: 'Cuidados', nivel: 'atencao', texto: 'Consultas semestrais pela idade' },
      { nome: 'Energia', nivel: 'ok', texto: 'Ritmo calmo como o seu' }
    ]
  },
  {
    id: 'nina', nome: 'Nina', especie: 'Cão', sexo: 'Fêmea', idade: '4 anos', fase: 'adulto', porte: 'Pequeno',
    raca: 'Pug', peso: '8 kg', bairro: 'Centro', cidade: 'Osasco', distancia: '14 km',
    compatibilidade: 84, responsavelId: 'rafael', novo: false,
    fotos: ['1517849845537-4d257902454a', '1583511655857-d19b40a7a54e'],
    caracteristicas: ['Grudada', 'Engraçada', 'Dorminhoca'],
    historia: 'Nina ronca, segue a gente pela casa e acha que é do tamanho de um labrador. Precisa de cuidado com calor por ser braquicefálica.',
    saude: [{ nome: 'Vacinada', valor: 'sim' }, { nome: 'Castrada', valor: 'sim' }, { nome: 'Vermifugada', valor: 'sim' }, { nome: 'Microchip', valor: 'não sei' }],
    convivencia: [{ nome: 'Cães', valor: 'sim' }, { nome: 'Gatos', valor: 'sim' }, { nome: 'Crianças', valor: 'atenção' }, { nome: 'Apartamento', valor: 'sim' }],
    fatores: [
      { nome: 'Moradia', nivel: 'ok', texto: 'Ideal para apartamento' },
      { nome: 'Clima', nivel: 'atencao', texto: 'Evitar passeios no calor' },
      { nome: 'Crianças', nivel: 'conversar', texto: 'Prefere crianças maiores' },
      { nome: 'Tempo sozinha', nivel: 'ok', texto: 'Fica bem algumas horas' }
    ]
  },
  {
    id: 'simba', nome: 'Simba', especie: 'Gato', sexo: 'Macho', idade: '1 ano', fase: 'adulto', porte: 'Médio',
    raca: 'SRD laranja', peso: '4,5 kg', bairro: 'Santana', cidade: 'São Paulo', distancia: '8,2 km',
    compatibilidade: 89, responsavelId: 'abrigo', novo: true,
    fotos: ['1573865526739-10659fec78a5', '1543852786-1cf6624b9987', '1592194996308-7b43878e84a6'],
    caracteristicas: ['Falante', 'Brincalhão', 'Independente'],
    historia: 'Simba conversa. Muito. Mia para pedir comida, para dar bom dia e para avisar que a porta está fechada. Ótimo companheiro para quem trabalha de casa.',
    saude: [{ nome: 'Vacinado', valor: 'sim' }, { nome: 'Castrado', valor: 'sim' }, { nome: 'Vermifugado', valor: 'sim' }, { nome: 'Microchip', valor: 'sim' }],
    convivencia: [{ nome: 'Cães', valor: 'não testado' }, { nome: 'Gatos', valor: 'sim' }, { nome: 'Crianças', valor: 'sim' }, { nome: 'Apartamento', valor: 'sim' }],
    fatores: [
      { nome: 'Moradia', nivel: 'ok', texto: 'Apartamento telado' },
      { nome: 'Rotina', nivel: 'ok', texto: 'Home office é perfeito' },
      { nome: 'Outros animais', nivel: 'conversar', texto: 'Nunca conviveu com cães' },
      { nome: 'Energia', nivel: 'ok', texto: 'Brincadeiras curtas diárias' }
    ]
  },
  {
    id: 'pipoca', nome: 'Pipoca', especie: 'Cão', sexo: 'Fêmea', idade: '5 meses', fase: 'filhote', porte: 'Médio',
    raca: 'SRD', peso: '7 kg', bairro: 'Butantã', cidade: 'São Paulo', distancia: '5,5 km',
    compatibilidade: 73, responsavelId: 'carla', novo: true,
    fotos: ['1601758228041-f3b2795255f1', '1530281700549-e82e7bf110d6', '1537151625747-768eb6cf92b2'],
    caracteristicas: ['Energética', 'Curiosa', 'Aprendendo'],
    historia: 'Pipoca pula. Em tudo. Está aprendendo a fazer as necessidades no lugar certo e precisa de uma família paciente com fase de filhote.',
    saude: [{ nome: 'Vacinada', valor: 'parcial' }, { nome: 'Castrada', valor: 'não' }, { nome: 'Vermifugada', valor: 'sim' }, { nome: 'Microchip', valor: 'não' }],
    convivencia: [{ nome: 'Cães', valor: 'sim' }, { nome: 'Gatos', valor: 'sim' }, { nome: 'Crianças', valor: 'sim' }, { nome: 'Apartamento', valor: 'atenção' }],
    fatores: [
      { nome: 'Energia', nivel: 'atencao', texto: 'Muita energia para pouco tempo livre' },
      { nome: 'Tempo sozinha', nivel: 'conversar', texto: 'Filhotes não devem ficar 8h sozinhos' },
      { nome: 'Crianças', nivel: 'ok', texto: 'Ótima com crianças' },
      { nome: 'Experiência', nivel: 'ok', texto: 'Você já teve cães' }
    ]
  },
  {
    id: 'frida', nome: 'Frida', especie: 'Gato', sexo: 'Fêmea', idade: '9 anos', fase: 'idoso', porte: 'Pequeno',
    raca: 'SRD', peso: '3,2 kg', bairro: 'Lapa', cidade: 'São Paulo', distancia: '7,0 km',
    compatibilidade: 81, responsavelId: 'patas', novo: false,
    fotos: ['1518791841217-8f162f1e1131', '1596854407944-bf87f6fdd49e'],
    caracteristicas: ['Serena', 'Observadora', 'Doce'],
    historia: 'Frida tem três patinhas e nenhuma pressa. Perdeu a pata traseira num acidente, se adaptou perfeitamente e escolhe a dedo quem merece um ronronar.',
    saude: [{ nome: 'Vacinada', valor: 'sim' }, { nome: 'Castrada', valor: 'sim' }, { nome: 'Vermifugada', valor: 'sim' }, { nome: 'Microchip', valor: 'sim' }],
    convivencia: [{ nome: 'Cães', valor: 'não' }, { nome: 'Gatos', valor: 'sim' }, { nome: 'Crianças', valor: 'atenção' }, { nome: 'Apartamento', valor: 'sim' }],
    fatores: [
      { nome: 'Moradia', nivel: 'ok', texto: 'Casa sem muitas escadas' },
      { nome: 'Cuidados', nivel: 'atencao', texto: 'Check-up anual por idade' },
      { nome: 'Outros animais', nivel: 'ok', texto: 'Gosta de outros gatos' },
      { nome: 'Energia', nivel: 'ok', texto: 'Casa calma é ideal' }
    ]
  }
];

// o que o usuário preencheu no questionário (é isso que o responsável recebe)
export const MINHAS_RESPOSTAS: Resposta[] = [
  { pergunta: 'Moradia', resposta: 'Apartamento próprio, 68 m², janelas teladas' },
  { pergunta: 'Pessoas na casa', resposta: '2 adultos, nenhuma criança, todos de acordo' },
  { pergunta: 'Outros animais', resposta: '1 gata castrada de 5 anos, sociável' },
  { pergunta: 'Rotina', resposta: 'Trabalho híbrido, fica no máximo 6h sozinho' },
  { pergunta: 'Experiência', resposta: 'Já tive 2 gatos e 1 cão' }
];

export const CANDIDATOS: Candidato[] = [
  {
    id: 'ana', nome: 'Ana', idade: 29, cidade: 'São Paulo · Vila Mariana', verificado: true, petId: 'thor',
    compatibilidade: 91, data: 'hoje, 09:12', status: 'analise', foto: '1494790108377-be9c29b29330',
    mensagem: 'Oi! Me apaixonei pelo Thor. Corro 3x por semana no parque e sonho com um parceiro de trilha. Moro com meu namorado e temos tempo de sobra para ele.',
    respostas: [
      { pergunta: 'Moradia', resposta: 'Casa alugada com quintal, contrato permite pets' },
      { pergunta: 'Pessoas na casa', resposta: '2 adultos, todos de acordo' },
      { pergunta: 'Outros animais', resposta: 'Nenhum no momento' },
      { pergunta: 'Rotina', resposta: 'Home office 4 dias, fica até 4h sozinho' },
      { pergunta: 'Experiência', resposta: 'Cresceu com cães' }
    ],
    pontosBons: ['Rotina ativa combina com a energia do Thor', 'Quintal e home office'],
    pontosAtencao: ['Primeiro cão como tutora adulta']
  },
  {
    id: 'joao', nome: 'João', idade: 34, cidade: 'São Paulo · Pinheiros', verificado: true, petId: 'thor',
    compatibilidade: 84, data: 'ontem, 18:40', status: 'analise', foto: '1500648767791-00dcc994a43e',
    mensagem: 'Tenho uma cadela de 5 anos muito sociável e acho que o Thor seria um ótimo irmão para ela.',
    respostas: [
      { pergunta: 'Moradia', resposta: 'Apartamento próprio, 90 m²' },
      { pergunta: 'Pessoas na casa', resposta: '1 adulto e 1 criança de 9 anos' },
      { pergunta: 'Outros animais', resposta: '1 cadela castrada, 5 anos' },
      { pergunta: 'Rotina', resposta: 'Presencial, fica até 7h sozinho' },
      { pergunta: 'Experiência', resposta: 'Tutor há 10 anos' }
    ],
    pontosBons: ['Experiência longa com cães', 'Já tem uma cadela sociável'],
    pontosAtencao: ['7h sozinho é bastante para um cão jovem']
  },
  {
    id: 'bia', nome: 'Beatriz', idade: 41, cidade: 'Osasco', verificado: false, petId: 'pipoca',
    compatibilidade: 76, data: '2 dias atrás', status: 'analise', foto: '1438761681033-6461ffad8d80',
    mensagem: 'Minhas filhas pedem um cachorro há anos e a Pipoca parece perfeita para crescer com elas.',
    respostas: [
      { pergunta: 'Moradia', resposta: 'Casa própria com quintal' },
      { pergunta: 'Pessoas na casa', resposta: '2 adultos e 2 crianças (6 e 10 anos)' },
      { pergunta: 'Outros animais', resposta: 'Nenhum' },
      { pergunta: 'Rotina', resposta: 'Sempre tem alguém em casa' },
      { pergunta: 'Experiência', resposta: 'Primeiro pet' }
    ],
    pontosBons: ['Sempre há alguém em casa', 'Quintal amplo'],
    pontosAtencao: ['Primeiro pet da família', 'Perfil ainda não verificado']
  }
];

export const SOLICITACOES: Solicitacao[] = [
  { petId: 'luna', status: 'aceita', etapa: 4, data: '20 out', proximoPasso: 'Encontro marcado: confirme depois que acontecer' },
  { petId: 'thor', status: 'aceita', etapa: 3, data: '24 out', proximoPasso: 'Combinar o encontro no chat' },
  { petId: 'mel', status: 'analise', etapa: 1, data: 'hoje', proximoPasso: 'Aguardando a ONG analisar' },
  { petId: 'bento', status: 'recusada', etapa: 1, data: '12 out', proximoPasso: 'Encerrada' }
];

export const CONVERSAS: Conversa[] = [
  {
    id: 'c-thor', petId: 'thor', nome: 'Carla', naoLidas: 2, status: 'Conversa liberada',
    mensagens: [
      { de: 'sistema', texto: 'Carla aceitou sua solicitação para conhecer o Thor. A conversa foi liberada.' },
      { de: 'outro', texto: 'Oi, Miguel! Adorei suas respostas, principalmente a parte dos passeios 😄', hora: '10:31' },
      { de: 'eu', texto: 'Oi, Carla! Fiquei muito feliz. O Thor parece incrível nas fotos.', hora: '10:35' },
      { de: 'outro', texto: 'Ele é ainda mais bobão pessoalmente. Quer marcar para conhecer ele no sábado?', hora: '10:41' }
    ]
  },
  {
    id: 'c-luna', petId: 'luna', nome: 'Abrigo Lar Feliz', naoLidas: 0, status: 'Encontro marcado',
    mensagens: [
      { de: 'sistema', texto: 'Abrigo Lar Feliz aceitou sua solicitação para conhecer a Luna.' },
      { de: 'outro', texto: 'Olá! Confirmamos a visita para quinta às 15h aqui no abrigo.', hora: 'ontem' },
      { de: 'eu', texto: 'Perfeito, estarei lá! Posso levar a caixa de transporte?', hora: 'ontem' },
      { de: 'outro', texto: 'Pode sim! Só lembrando que a adoção é formalizada pelo termo 😊', hora: 'ontem' }
    ]
  }
];
