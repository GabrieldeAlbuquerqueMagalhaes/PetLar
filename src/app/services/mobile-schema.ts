import { Pet } from '../models';

export function fromMobilePet(id: string, data: Record<string, any>): Pet {
  const images = Array.isArray(data['images']) ? data['images'].filter((v: unknown) => typeof v === 'string') : [];
  const image = typeof data['imageUrl'] === 'string' ? data['imageUrl'] : '';
  return {
    id, nome: data['name'] || 'Pet', especie: data['species'] === 'Cachorro' ? 'Cão' : data['species'] || 'Outro',
    sexo: data['gender'] || 'Não informado', idade: data['age'] || 'Não informada',
    fase: data['lifeStage'] || 'nao-informada', porte: data['size'] || 'Não informado',
    raca: data['breed'] || 'Não informada', peso: data['weight'] || 'Não informado',
    bairro: data['location'] || 'Local não informado', cidade: '', distancia: '',
    compatibilidade: null, responsavelId: data['ownerId'] || '',
    responsavelNome: data['ownerName'] || 'Responsável', isOrganization: data['isOrganization'] === true,
    isAdopted: data['isAdopted'] === true, novo: false,
    fotos: Array.from(new Set([image, ...images].filter(Boolean))),
    caracteristicas: Array.isArray(data['traits']) ? data['traits'] : [],
    historia: data['description'] || '', saude: Array.isArray(data['health']) ? data['health'] : [],
    convivencia: [], fatores: [],
  };
}

export function conversationId(a: string, b: string) {
  return 'direct_' + [a, b].sort().join('_');
}
