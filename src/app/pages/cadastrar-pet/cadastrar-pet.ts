import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PetService } from '../../services/pet.service';

// Cadastro de pet em etapas.
// Os campos aceitam "não sei", e nada pede preço: adoção não é venda.
@Component({
  selector: 'app-cadastrar-pet',
  imports: [RouterLink],
  templateUrl: './cadastrar-pet.html',
  styleUrl: './cadastrar-pet.css'
})
export class CadastrarPet {
  petService = inject(PetService);

  etapas = ['Informações', 'Fotos', 'Saúde', 'Personalidade', 'Revisão'];
  etapa = signal(0);
  enviado = signal(false);

  // os dados que a pessoa vai preenchendo
  nome = signal('');
  especie = signal('Cão');
  sexo = signal('Macho');
  porte = signal('Médio');
  escolhidas = signal<string[]>(['Carinhoso']);

  saude = [
    { pergunta: 'Vacinação em dia', resposta: signal('Sim') },
    { pergunta: 'Castração', resposta: signal('Sim') },
    { pergunta: 'Vermifugação', resposta: signal('Não sei') },
    { pergunta: 'Convive com outros cães', resposta: signal('Sim') },
    { pergunta: 'Convive com gatos', resposta: signal('Não sei') },
    { pergunta: 'Bom para apartamento', resposta: signal('Sim') }
  ];
  opcoesSaude = ['Sim', 'Não', 'Não sei'];

  caracteristicas = ['Carinhoso', 'Brincalhão', 'Calmo', 'Energético', 'Independente', 'Tímido', 'Sociável', 'Protetor'];

  // até 3 características: se já tem 3, não deixa marcar mais
  marcar(c: string) {
    const lista = this.escolhidas();
    if (lista.includes(c)) {
      this.escolhidas.set(lista.filter(x => x !== c));
    } else if (lista.length < 3) {
      this.escolhidas.set([...lista, c]);
    }
  }

  avancar() {
    if (this.etapa() === this.etapas.length - 1) {
      this.petService.cadastrar(this.nome(), this.especie());   // aparece em "Meus pets" como "em análise"
      this.enviado.set(true);
    } else {
      this.etapa.set(this.etapa() + 1);
    }
  }

  voltar() {
    this.etapa.set(this.etapa() - 1);
  }
}
