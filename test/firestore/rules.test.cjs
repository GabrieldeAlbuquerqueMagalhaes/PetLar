'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {before, after, beforeEach, test} = require('node:test');
const {initializeTestEnvironment, assertSucceeds, assertFails} = require('@firebase/rules-unit-testing');
const {doc, setDoc, updateDoc, getDoc, collection, query, where, getDocs,
  writeBatch, serverTimestamp, increment, deleteDoc, Timestamp} = require('firebase/firestore');

let env;
const pet = {ownerId: 'owner', ownerName: 'Ana', name: 'Luna', species: 'Gato',
  breed: 'SRD', age: '2 anos', gender: 'Fêmea', location: 'São Paulo',
  latitude: null, longitude: null, description: 'Carinhosa', imageUrl: ''};
const conversation = {memberIds: ['adopter', 'owner'],
  memberNames: {adopter: 'João', owner: 'Ana'}, petId: 'luna', petName: 'Luna'};
const db = (uid) => env.authenticatedContext(uid).firestore();

const acceptance = () => ({userId: 'owner', name: 'Ana', version: '2026-11-29',
  scope: 'account', acceptedAt: serverTimestamp()});
const acceptancePath = 'users/owner/termsAcceptances/2026-11-29';

test('aceite pertence à conta, é privado e não pode ser reescrito ou apagado', async () => {
  const reference = doc(db('owner'), acceptancePath);
  await assertFails(setDoc(doc(db('adopter'), acceptancePath), acceptance()));
  await assertSucceeds(setDoc(reference, acceptance()));
  await assertSucceeds(getDoc(reference));
  await assertFails(getDoc(doc(db('adopter'), acceptancePath)));
  await assertFails(getDoc(doc(env.unauthenticatedContext().firestore(), acceptancePath)));
  await assertFails(updateDoc(reference, {name: 'Outro nome'}));
  await assertFails(deleteDoc(reference));
});

test('aceite exige versão atual, data do servidor e não simula uma adoção', async () => {
  const reference = doc(db('owner'), acceptancePath);
  await assertFails(setDoc(reference, {...acceptance(), acceptedAt: Timestamp.fromMillis(1)}));
  await assertFails(setDoc(reference, {...acceptance(), userId: 'adopter'}));
  await assertFails(setDoc(reference, {...acceptance(), scope: 'adoption'}));
  await assertFails(setDoc(reference, {...acceptance(), animal: 'Luna'}));
  await assertFails(setDoc(reference, {...acceptance(), version: 'old'}));
  await assertFails(setDoc(doc(db('owner'), 'users/owner/termsAcceptances/old'), {...acceptance(), version: 'old'}));
  await assertSucceeds(setDoc(reference, acceptance()));
});

test('curtidas públicas expõem somente ids e só o dono pode alterar', async () => {
  await assertSucceeds(setDoc(doc(db('owner'), 'publicReactions/owner'), {likedPetIds: ['luna']}));
  await assertSucceeds(getDoc(doc(db('adopter'), 'publicReactions/owner')));
  await assertFails(setDoc(doc(db('adopter'), 'publicReactions/owner'), {likedPetIds: []}));
  await assertFails(setDoc(doc(db('owner'), 'publicReactions/owner'), {likedPetIds: [], email: 'private@example.com'}));
  await assertFails(getDoc(doc(env.unauthenticatedContext().firestore(), 'publicReactions/owner')));
});

before(async () => {
  env = await initializeTestEnvironment({projectId: 'demo-petlar-tests',
    firestore: {host: '127.0.0.1', port: 18080,
      rules: fs.readFileSync(path.resolve(__dirname, '../../firestore.rules'), 'utf8')}});
});
after(async () => { await env?.cleanup(); });
beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (context) => {
    const seed = context.firestore();
    await setDoc(doc(seed, 'pets/luna'), pet);
    await setDoc(doc(seed, 'conversations/room'), conversation);
    for (const uid of ['owner', 'adopter']) {
      await setDoc(doc(seed, 'users/' + uid), {name: uid});
      await setDoc(doc(seed, 'privateIdentities/' + uid), {userId: uid, cpf: '12345678909', fullName: 'Pessoa de teste'});
    }
  });
});

test('CPF privado exige dígitos válidos, aviso e data do servidor', async () => {
  const reference = doc(db('new-user'), 'privateIdentities/new-user');
  const identity = {userId: 'new-user', cpf: '12345678909', fullName: 'Pessoa de teste',
    noticeVersion: '2026-11-29', acknowledgedAt: serverTimestamp(), createdAt: serverTimestamp()};
  for (const cpf of ['11111111111','12345678900','abc','123.456.789-09']) {
    await assertFails(setDoc(reference, {...identity, cpf}));
  }
  await assertFails(setDoc(reference, {...identity, userId:'owner'}));
  await assertFails(setDoc(reference, {...identity, acknowledgedAt: Timestamp.fromMillis(1)}));
  await assertFails(setDoc(reference, {...identity, verified: true}));
  await assertSucceeds(setDoc(reference, identity));
  await assertSucceeds(getDoc(reference));
  await assertFails(updateDoc(reference, {cpf:'11144477735'}));
  await assertFails(deleteDoc(reference));
});

test('somente dono e admin por claim consultam CPF', async () => {
  await assertFails(getDoc(doc(db('adopter'), 'privateIdentities/owner')));
  await assertFails(getDocs(collection(db('adopter'), 'privateIdentities')));
  await assertFails(getDoc(doc(env.unauthenticatedContext().firestore(), 'privateIdentities/owner')));
  await assertSucceeds(getDoc(doc(db('owner'), 'privateIdentities/owner')));
  const admin = env.authenticatedContext('admin',{admin:true}).firestore();
  await assertSucceeds(getDoc(doc(admin, 'privateIdentities/owner')));
  await assertSucceeds(setDoc(doc(db('stranger'),'users/stranger'),{admin:true,cpf:'12345678909'}));
  await assertFails(getDoc(doc(db('stranger'),'privateIdentities/owner')));
});

test('sem CPF navega mas não publica, altera pet, inicia chat ou envia mensagem', async () => {
  await env.withSecurityRulesDisabled(async context => {
    await deleteDoc(doc(context.firestore(),'privateIdentities/adopter'));
  });
  await assertSucceeds(getDoc(doc(db('adopter'),'pets/luna')));
  await assertFails(setDoc(doc(db('adopter'),'pets/no-cpf'),{...pet,ownerId:'adopter'}));
  await assertFails(setDoc(doc(db('adopter'),'conversations/new'),conversation));
  await assertFails(send('adopter','blocked'));
  await assertSucceeds(getDocs(collection(db('adopter'),'conversations/room/messages')));
  await env.withSecurityRulesDisabled(async context => {
    await deleteDoc(doc(context.firestore(),'privateIdentities/owner'));
  });
  await assertFails(updateDoc(doc(db('owner'),'pets/luna'),{isAdopted:true}));
});

test('denúncia não exige CPF e não expõe autor nem CPF ao denunciado', async () => {
  const reporter = db('reporter');
  const report = {reporterId:'reporter',targetUserId:'owner',petId:'luna',reason:'Maus-tratos',
    description:'Relato fictício para teste de acesso.',status:'open',createdAt:serverTimestamp()};
  await assertSucceeds(setDoc(doc(reporter,'reports/example'),report));
  await assertSucceeds(getDoc(doc(reporter,'reports/example')));
  await assertFails(getDoc(doc(db('owner'),'reports/example')));
  await assertFails(getDoc(doc(reporter,'privateIdentities/owner')));
  await assertFails(updateDoc(doc(reporter,'reports/example'),{status:'closed'}));
  await assertFails(deleteDoc(doc(reporter,'reports/example')));
  const admin=env.authenticatedContext('admin',{admin:true}).firestore();
  await assertSucceeds(getDoc(doc(admin,'reports/example')));
  await assertSucceeds(updateDoc(doc(admin,'reports/example'),{status:'reviewing',reviewedAt:serverTimestamp()}));
});

test('denúncia recusa autor forjado, alvo próprio, pet de terceiro e campos privados', async () => {
  const reporter=db('reporter');
  const report={reporterId:'reporter',targetUserId:'owner',petId:'luna',reason:'Maus-tratos',
    description:'Relato fictício para teste de acesso.',status:'open',createdAt:serverTimestamp()};
  for (const change of [{reporterId:'adopter'},{targetUserId:'reporter'},{targetUserId:'adopter'},
    {cpf:'12345678909'},{status:'closed'},{description:'curto'}]) {
    await assertFails(setDoc(doc(reporter,'reports/invalid'),{...report,...change}));
  }
});

test('usuário autenticado lista pets e visitante não lê', async () => {
  await assertSucceeds(getDoc(doc(db('adopter'), 'pets/luna')));
  await assertFails(getDoc(doc(env.unauthenticatedContext().firestore(), 'pets/luna')));
});
test('tutor publica com coordenadas opcionais e coordenadas inválidas são negadas', async () => {
  await assertSucceeds(setDoc(doc(db('owner'), 'pets/new'), pet));
  await assertFails(setDoc(doc(db('owner'), 'pets/invalid'), {...pet, latitude: 200, longitude: 0}));
});
test('outro usuário não altera pet e tutor não transfere propriedade', async () => {
  await assertFails(updateDoc(doc(db('adopter'), 'pets/luna'), {name: 'Outro'}));
  await assertFails(updateDoc(doc(db('owner'), 'pets/luna'), {ownerId: 'adopter'}));
  await assertSucceeds(updateDoc(doc(db('owner'), 'pets/luna'), {description: 'Atualizada'}));
});
test('favoritos e tokens pertencem exclusivamente à conta', async () => {
  await assertSucceeds(setDoc(doc(db('adopter'), 'users/adopter'), {favoritePetIds: ['luna']}));
  await assertFails(getDoc(doc(db('owner'), 'users/adopter')));
  await assertFails(setDoc(doc(db('owner'), 'users/adopter'), {favoritePetIds: []}));
});
test('interessado abre conversa somente com o tutor real', async () => {
  await assertSucceeds(setDoc(doc(db('adopter'), 'conversations/new'), conversation));
  await assertFails(setDoc(doc(db('adopter'), 'conversations/fake'),
    {...conversation, memberIds: ['adopter', 'stranger'], memberNames: {adopter: 'A', stranger: 'B'}}));
});
test('membro recupera conversa sem apagar contadores; estranho não lista', async () => {
  await assertSucceeds(setDoc(doc(db('adopter'), 'conversations/room'), conversation, {merge: true}));
  await assertSucceeds(getDocs(query(collection(db('adopter'), 'conversations'), where('memberIds', 'array-contains', 'adopter'))));
  await assertFails(getDoc(doc(db('stranger'), 'conversations/room')));
});
test('membros e pet da conversa não podem ser trocados', async () => {
  await assertFails(updateDoc(doc(db('adopter'), 'conversations/room'), {memberIds: ['adopter', 'stranger']}));
  await assertFails(updateDoc(doc(db('adopter'), 'conversations/room'), {petId: 'different'}));
});

async function send(sender, id, text = 'Olá', claimedSender = sender) {
  const store = db(sender);
  const batch = writeBatch(store);
  const message = {id, senderId: claimedSender, senderName: 'Pessoa', text, timestamp: serverTimestamp()};
  batch.set(doc(store, 'conversations/room/messages/' + id), message);
  const other = sender === 'owner' ? 'adopter' : 'owner';
  batch.update(doc(store, 'conversations/room'), {lastMessage: message, updatedAt: serverTimestamp(),
    ['unreadCounts.' + sender]: 0, ['unreadCounts.' + other]: increment(1)});
  return batch.commit();
}
test('mensagem, resumo e não lidas são gravados juntos pelos dois membros', async () => {
  await assertSucceeds(send('adopter', 'one'));
  await assertSucceeds(send('owner', 'two'));
  await assertSucceeds(getDocs(collection(db('adopter'), 'conversations/room/messages')));
});
test('mensagem com remetente falso, vazia ou longa é recusada', async () => {
  await assertFails(send('adopter', 'fake', 'Olá', 'owner'));
  await assertFails(send('adopter', 'empty', ''));
  await assertFails(send('adopter', 'long', 'a'.repeat(4001)));
});
test('resumo falso e mensagem isolada são recusados', async () => {
  await assertFails(updateDoc(doc(db('adopter'), 'conversations/room'), {
    lastMessage: {id: 'fake', senderId: 'adopter', text: 'falso', timestamp: serverTimestamp()},
    updatedAt: serverTimestamp(), unreadCounts: {adopter: 0, owner: 1}}));
  await assertFails(setDoc(doc(db('adopter'), 'conversations/room/messages/orphan'), {
    id: 'orphan', senderId: 'adopter', senderName: 'João', text: 'Olá', timestamp: serverTimestamp()}));
});
test('leitura zera apenas o contador da própria conta', async () => {
  await assertSucceeds(send('adopter', 'one'));
  await assertFails(updateDoc(doc(db('adopter'), 'conversations/room'), {'unreadCounts.owner': 0}));
  await assertSucceeds(updateDoc(doc(db('owner'), 'conversations/room'), {'unreadCounts.owner': 0}));
});


test('admin por claim lista usuários e conversas, campo de perfil não concede acesso', async () => {
  const admin = env.authenticatedContext('admin', {admin: true}).firestore();
  await assertSucceeds(getDocs(collection(admin, 'users')));
  await assertSucceeds(getDocs(collection(admin, 'conversations')));
  await assertSucceeds(setDoc(doc(db('stranger'), 'users/stranger'), {admin: true}));
  await assertFails(getDocs(collection(db('stranger'), 'users')));
  await assertFails(getDocs(collection(db('stranger'), 'conversations')));
  await assertFails(updateDoc(doc(admin, 'pets/luna'), {name: 'Sem função'}));
});
