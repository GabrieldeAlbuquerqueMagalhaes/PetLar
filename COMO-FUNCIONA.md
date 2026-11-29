# Como o front-end do Pet Lar funciona

Projeto em Angular 22. Para rodar: `npm start` e abrir http://localhost:4200

## 1. Pastas

```
src/
  index.html          a única página HTML do site (só tem <app-root>)
  styles.css          cores, fontes e peças usadas em todas as telas (botões, modais...)
  app/
    app.routes.ts     mapa do site: qual tela aparece em cada endereço
    models.ts         o "formato" dos dados (Pet, Candidato, Conversa...)
    services/
      dados.ts           dados de demonstração (vão ser trocados pelo back-end)
      pet.service.ts     pets, favoritos e pets cadastrados
      adocao.service.ts  solicitações, candidatos, conversas e as etapas da adoção
      usuario.service.ts nome, cidade e quanto do perfil está completo
      aviso.service.ts   a mensagem rápida que aparece embaixo e some sozinha
    shared/           peças usadas em mais de uma tela
      logo/           o gato da marca
      anel/           o anel de porcentagem de compatibilidade
      fatores/        a lista "por que combina"
      card-pet/       o cartão do pet (Explorar, Favoritos e Início)
      perfil-pet/     o painel com o perfil completo
      quero-conhecer/ o fluxo de enviar interesse
      conexao/        a tela de comemoração ("Temos uma conexão", "Novo lar")
      denuncia/       a janela de denunciar um pet ou uma conversa
    pages/            uma pasta por tela
      inicio/         página inicial (landing, para quem ainda não entrou)
      entrar/         login e criar conta
      layout/         barra lateral + barras do celular
      home/           tela "Início" depois de entrar
      descobrir/  explorar/  favoritos/  solicitacoes/  mensagens/
      responsavel/  cadastrar-pet/  questionario/  perfil/
```

Cada componente tem 3 arquivos: `.ts` (lógica), `.html` (estrutura) e `.css` (visual).

## 2. O caminho de uma tela

```
index.html → App → <router-outlet> → app.routes.ts escolhe a tela
```

As telas do app ficam dentro do `Layout`, então todas ganham a barra lateral.
A página inicial e a tela de entrar ficam fora dele, por isso não têm barra lateral.

## 3. Os conceitos que aparecem no código

| Conceito | Onde ver | O que é |
| --- | --- | --- |
| **Componente** | qualquer pasta de `pages/` ou `shared/` | uma peça da tela com lógica, HTML e CSS |
| **`signal`** | `descobrir.ts`: `indicePet = signal(0)` | um valor que a tela "observa": mudou, a tela atualiza sozinha |
| **`computed`** | `questionario.ts`: `porcentagem = computed(...)` | um valor calculado a partir de outros signals |
| **`input()`** | `card-pet.ts`: `pet = input.required<Pet>()` | informação que entra no componente: `<app-card-pet [pet]="p" />` |
| **`output()`** | `perfil-pet.ts`: `fechar = output()` | aviso que sai do componente: `(fechar)="..."` |
| **`@if` / `@for`** | todos os `.html` | mostrar ou esconder / repetir para cada item da lista |
| **Serviço** | `services/` | guarda os dados e as regras; todas as telas usam o mesmo |
| **`inject()`** | `petService = inject(PetService)` | pede o serviço para o Angular |
| **Rotas** | `app.routes.ts` | troca de tela sem recarregar a página (SPA) |
| **`private`** | `adocao.service.ts` | função que só o próprio serviço usa; as telas não chamam |

### Exemplo completo: abrir o perfil de um pet em Explorar

1. `explorar.ts` tem `petAberto = signal<Pet | null>(null)` (nenhum pet aberto).
2. No HTML, o cartão avisa quando é clicado: `<app-card-pet [pet]="pet" (abrir)="petAberto.set(pet)" />`.
3. O signal muda, e este `@if` passa a mostrar o painel:
   `@if (petAberto(); as pet) { <app-perfil-pet [pet]="pet" (fechar)="petAberto.set(null)" /> }`
4. Ao fechar, o painel avisa `(fechar)`, o signal volta para `null` e o painel some.

Todos os modais do projeto funcionam desse mesmo jeito (denúncia, marcar encontro, termo...).

## 4. As partes novas, uma por uma

### A barra lateral que abre com o mouse (igual Instagram)

É **só CSS**, sem nenhuma linha de TypeScript (`layout.css`):

```css
.barra-lateral { width: 80px; overflow: hidden; transition: width .3s; }  /* fechada: só ícones */
.barra-lateral:hover { width: 270px; }                                     /* mouse em cima: abre */
.nome { opacity: 0; }                                                      /* nomes invisíveis */
.barra-lateral:hover .nome { opacity: 1; }                                 /* aparecem quando abre */
```

- `:hover` = "quando o mouse está em cima".
- `transition` faz a largura crescer devagar em vez de pular.
- `overflow: hidden` esconde os nomes que não cabem nos 80px.
- `:focus-within` faz o mesmo para quem navega com a tecla Tab (acessibilidade).
- A barra fica **por cima** do conteúdo (`position: fixed`), então a tela não se mexe quando ela abre.

### O aviso rápido (`aviso.service.ts`)

Qualquer tela pode mostrar uma mensagem que some sozinha:

```ts
aviso = inject(AvisoService);
this.aviso.mostrar('Pet salvo nos favoritos');
```

O serviço guarda o texto num signal e o apaga depois de 2,8 segundos com `setTimeout`.
O `app.html` mostra o aviso com `@if (aviso.texto())`, então ele aparece em qualquer tela.

### O usuário (`usuario.service.ts`)

Guarda o nome e quanto do perfil está completo. A tela **Entrar** troca o nome,
o **Questionário** troca a porcentagem, e o **Início** e o **Perfil** só mostram.
Como todos usam o mesmo serviço, mudou em um lugar, muda em todos.

### Entrar (`entrar/`)

Duas abas (Entrar e Criar conta). A função `validar()` confere os campos e devolve
a mensagem de erro, ou `''` se estiver tudo certo. Depois manda para `/inicio`.
Ainda não confere senha de verdade: isso é trabalho do back-end.

### A jornada completa da adoção (`adocao.service.ts`)

Cada solicitação tem uma `etapa` (de 0 a 6) que segue a lista `ETAPAS` do `models.ts`:

| Etapa | O que acontece | Função |
| --- | --- | --- |
| 0 → 1 Interesse / Análise | a pessoa clica em "Quero conhecer" | `enviarSolicitacao` |
| 2 → 3 Conexão / Conversa | o responsável aceita e o chat é liberado | `aceitarCandidato` / `simularAceite` |
| 4 Encontro | os dois marcam data, hora e local no chat | `marcarEncontro` |
| 5 Termo | a pessoa confirma que o encontro aconteceu | `confirmarEncontro` |
| 6 Novo lar | a pessoa lê e aceita o termo de adoção | `aceitarTermo` |

Todas usam a mesma função de ajuda:

```ts
private atualizarSolicitacao(petId: string, mudancas: Partial<Solicitacao>) { ... }
```

`Partial<Solicitacao>` quer dizer "só alguns campos da solicitação". Assim dá para mudar só
a etapa, ou só o status, sem repetir o resto.

### Denúncia e bloqueio (`shared/denuncia/`)

Aparece no perfil do pet, no feed e no menu (⋮) do chat. O botão de enviar só liga depois
de escolher um motivo. Bloquear uma conversa esconde o campo de digitar e conta no Perfil.

### A tela de comemoração reaproveitada (`shared/conexao/`)

O mesmo componente mostra "Temos uma conexão!" e "Bem-vindo ao novo lar!".
Só mudam os `input()` (fotos, título, texto e botão).

## 5. As regras do projeto que estão no código

- "Quero conhecer" **não adota**: só cria uma solicitação (`enviarSolicitacao`).
- A conversa **só existe depois do aceite** (`aceitarCandidato` e `simularAceite` criam a conversa).
- Não existe botão de "rejeitar" no feed: o pet não é um produto para ser descartado.
- O responsável vê só as respostas do formulário; CPF, endereço e documentos não aparecem.
- A compatibilidade sempre vem explicada pelos fatores (compatível, atenção, conversar).
- A adoção só termina depois do encontro **e** do termo aceito.
- Quem denunciou nunca é revelado.

## 6. Ligando com o back-end depois

As telas nunca leem os dados direto: elas pedem para os **serviços**.
Então, quando a API estiver pronta, só os serviços mudam. Exemplo em `pet.service.ts`:

```ts
// hoje
pets = PETS;

// com o back-end (usando o HttpClient do Angular)
http = inject(HttpClient);
pets = signal<Pet[]>([]);
carregar() {
  this.http.get<Pet[]>('http://localhost:8080/api/pets').subscribe(lista => this.pets.set(lista));
}
```

E em `app.config.ts` é preciso adicionar `provideHttpClient()`.

## 7. Para a apresentação (uns 2 minutos)

> O front-end foi feito em Angular 22. Cada parte da tela é um componente, e as telas ficam
> separadas em pastas. Os dados e as regras ficam nos serviços, que depois vão se comunicar com
> o back-end.
>
> Usamos signals para o estado: quando um valor muda, como o pet que aparece no feed, a tela
> se atualiza sozinha.
>
> A interface segue a identidade da marca, com as cores tiradas da logo, e foi pensada para
> celular e computador: no computador tem uma barra lateral que abre quando passa o mouse,
> como no Instagram, e no celular uma barra embaixo, como nos aplicativos do iPhone.
>
> O fluxo principal é: a pessoa descobre um pet, vê por que ele combina com ela, clica em
> "Quero conhecer", o responsável recebe as respostas e decide. Se aceitar, aparece a tela
> "Temos uma conexão" e o chat é liberado. Pelo chat eles marcam o encontro e, depois dele,
> a pessoa aceita o termo de adoção. Aí o pet ganha um novo lar.

## 8. Perguntas que podem aparecer

**Por que Angular?** É um framework completo (rotas, formulários, comunicação com API) e usa
TypeScript, que avisa erros antes de rodar.

**O que é um signal?** Um valor que avisa quem depende dele quando muda. A tela se atualiza
sozinha e só onde precisa.

**Por que separar em serviços?** Para as telas não dependerem de onde os dados vêm. Hoje vêm
de um arquivo; amanhã, da API, sem mexer nas telas.

**Como a barra lateral abre sozinha?** Com `:hover` no CSS: quando o mouse está em cima, a
largura muda de 80px para 270px e o `transition` faz a animação.

**O login é de verdade?** Ainda não. A tela valida os campos, mas quem confere e-mail e senha
é o back-end.

**Os dados são reais?** Não, são de demonstração (`dados.ts`). As fotos vêm do site Unsplash.

**Funciona no celular?** Sim. O CSS usa `@media` para mudar o layout em telas pequenas.
