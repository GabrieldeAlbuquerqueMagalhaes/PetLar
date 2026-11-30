// Formato dos dados do Pet Lar.
// Uma "interface" diz quais campos cada coisa tem e de que tipo.

export interface Pet {
  id: string;
  nome: string;
  especie: string;
  sexo: string;
  idade: string;
  fase: string;
  porte: string;
  raca: string;
  peso: string;
  bairro: string;
  cidade: string;
  distancia: string;
  compatibilidade: number | null;
  responsavelNome?: string;
  isOrganization?: boolean;
  isAdopted?: boolean;
  responsavelId: string;
  novo: boolean;
  fotos: string[];
  caracteristicas: string[];
  historia: string;
  saude: Item[];
  convivencia: Item[];
  fatores: Fator[];
}

export interface Item {
  nome: string;
  valor: string;   // 'sim', 'não', 'não sei', 'atenção'...
}

// um motivo da compatibilidade: "Moradia — compatível — Apartamento telado..."
export interface Fator {
  nome: string;
  nivel: 'ok' | 'atencao' | 'conversar';
  texto: string;
}

export interface Responsavel {
  id: string;
  nome: string;
  tipo: 'ONG' | 'Abrigo' | 'Pessoa física';
  verificado: boolean;
  adocoes: number;
}

export interface Candidato {
  id: string;
  nome: string;
  idade: number;
  cidade: string;
  verificado: boolean;
  petId: string;
  compatibilidade: number;
  data: string;
  status: 'analise' | 'aceita' | 'recusada';
  foto: string;
  mensagem: string;
  respostas: Resposta[];
  pontosBons: string[];
  pontosAtencao: string[];
}

export interface Resposta {
  pergunta: string;
  resposta: string;
}

export interface Solicitacao {
  petId: string;
  status: 'analise' | 'aceita' | 'recusada' | 'concluida';
  etapa: number;           // posição na lista ETAPAS
  data: string;
  proximoPasso: string;
}

export interface Conversa {
  id: string;
  petId: string;
  nome: string;            // com quem é a conversa
  foto?: string;
  naoLidas: number;
  status: string;
  bloqueada?: boolean;     // o "?" quer dizer que o campo é opcional
  mensagens: Mensagem[];
}

export interface Mensagem {
  de: 'eu' | 'outro' | 'sistema';
  texto: string;
  hora?: string;
  encontro?: boolean;      // é um cartão de "encontro marcado"?
}

export const ETAPAS = ['Interesse', 'Análise', 'Conexão', 'Conversa', 'Encontro', 'Termo', 'Novo lar'];
