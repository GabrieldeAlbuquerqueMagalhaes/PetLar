import { describe, it, expect, vi } from 'vitest';
import { validCpf, normalizeCpf } from './identity.service';
import { fromMobilePet, conversationId } from './mobile-schema';
import { uploadPhoto, cloudinaryConfig } from './photo.service';

describe('Integração com o aplicativo', () => {
  it('preserva dono, foto e situação dos anúncios do celular sem inventar compatibilidade', () => {
    const pet=fromMobilePet('p1',{name:'Luna',ownerId:'owner',ownerName:'Pessoa',species:'Cachorro',
      imageUrl:'https://res.cloudinary.com/v0vzfsoo/image/upload/example.jpg',isOrganization:true,isAdopted:true});
    expect(pet.nome).toBe('Luna');expect(pet.responsavelId).toBe('owner');expect(pet.especie).toBe('Cão');
    expect(pet.fotos[0]).toContain('/v0vzfsoo/');expect(pet.isAdopted).toBe(true);expect(pet.compatibilidade).toBeNull();
  });
  it('reutiliza a identificação de conversa independente da ordem e do pet',()=>{
    expect(conversationId('z-user','a-user')).toBe('direct_a-user_z-user');
    expect(conversationId('a-user','z-user')).toBe(conversationId('z-user','a-user'));
  });
  it('confere os dígitos do CPF, inclusive com pontuação, sem aceitar caracteres arbitrários',()=>{
    expect(validCpf('123.456.789-09')).toBe(true);expect(normalizeCpf('123.456.789-09')).toBe('12345678909');
    for(const value of ['11111111111','12345678900','1234567890','abc12345678909'])expect(validCpf(value)).toBe(false);
  });
  it('não envia arquivo inválido ao Cloudinary',async()=>{
    const request=vi.fn();
    await expect(uploadPhoto(new File(['text'],'doc.txt',{type:'text/plain'}),request)).rejects.toThrow('até 5 MB');
    expect(request).not.toHaveBeenCalled();
  });
  it('usa o preset do celular e exige retorno da conta correta',async()=>{
    const request=vi.fn().mockResolvedValue({ok:true,json:async()=>({secure_url:'https://res.cloudinary.com/v0vzfsoo/image/upload/test.jpg'})});
    const file=new File(['photo'],'photo.png',{type:'image/png'});
    expect(await uploadPhoto(file,request)).toContain('/v0vzfsoo/');
    expect(request.mock.calls[0][1].body.get('upload_preset')).toBe(cloudinaryConfig.uploadPreset);
    request.mockResolvedValue({ok:true,json:async()=>({secure_url:'https://evil.example/image.jpg'})});
    await expect(uploadPhoto(file,request)).rejects.toThrow('inválida');
  });
});
