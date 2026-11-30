import { PETS } from '../../services/dados';
import { Component, OnDestroy, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PetService } from '../../services/pet.service';
import { Logo } from '../../shared/logo/logo';

// Página inicial (landing page): apresenta o Pet Lar para quem ainda não entrou.
@Component({
  selector: 'app-inicio',
  imports: [Logo, RouterLink],
  templateUrl: './inicio.html',
  styleUrl: './inicio.css'
})
export class Inicio implements OnDestroy {
  petService = inject(PetService);

  // os 4 primeiros pets aparecem no celular do topo
  pets = PETS.slice(0, 4);
  // a faixa que rola usa a lista duas vezes, para o movimento não ter "buraco"
  faixa = [...PETS, ...PETS];

  indice = signal(0);
  pet = computed(() => this.pets[this.indice()]);
  enviado = signal(false);

  passoMatch = signal(0);   // qual cartão da seção "O match" está aceso

  passos = [
    { icone: 'explore', titulo: 'Descubra', texto: 'Veja os pets perto de você e deslize para ver mais fotos.' },
    { icone: 'favorite', titulo: 'Quero conhecer', texto: 'Converse com o responsável sobre os cuidados do pet.' },
    { icone: 'assignment_turned_in', titulo: 'Análise', texto: 'Troquem informações sobre os cuidados necessários.' },
    { icone: 'chat_bubble', titulo: 'Conexão', texto: 'Continue a conversa pelo site ou aplicativo.' },
    { icone: 'calendar_month', titulo: 'Encontro', texto: 'Vocês combinam um encontro em local público.' },
    { icone: 'home', titulo: 'Novo lar', texto: 'Combinem os cuidados e uma entrega responsável.' }
  ];

  perguntas = [
    { pergunta: 'A Pet Lar cobra alguma coisa?', resposta: 'Não. A plataforma só faz a ponte entre as pessoas e não existe preço ou pagamento pelo animal. Anúncio com venda disfarçada pode ser denunciado.' },
    { pergunta: 'Posso adotar e também divulgar um pet?', resposta: 'Sim. A mesma conta pode adotar, divulgar e até representar uma ONG.' },
    { pergunta: 'O responsável vê todos os meus dados?', resposta: 'Não. Ele vê só o necessário para avaliar: primeiro nome, cidade e as respostas do questionário. CPF, endereço e documentos ficam protegidos.' },
    { pergunta: 'Enviar “Quero conhecer” já é adotar?', resposta: 'Não. É o começo de um processo: análise, conversa, encontro e termo. A adoção só termina quando os dois lados confirmam.' }
  ];

  // os timers: um troca o pet do celular, o outro acende os cartões do match
  timerPets = setInterval(() => this.proximoPet(), 3000);
  timerMatch = setInterval(() => this.passoMatch.set((this.passoMatch() + 1) % 3), 2800);

  irPara(id: string) { document.getElementById(id)?.scrollIntoView({behavior:'smooth'}); }
  proximoPet() {
    this.indice.set((this.indice() + 1) % this.pets.length);
    this.enviado.set(false);
  }

  // quando sai da página, para os timers (senão eles continuam rodando escondidos)
  ngOnDestroy() {
    clearInterval(this.timerPets);
    clearInterval(this.timerMatch);
  }
}
