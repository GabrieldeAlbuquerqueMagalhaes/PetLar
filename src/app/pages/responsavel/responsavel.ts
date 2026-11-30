import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PetService } from '../../services/pet.service';
@Component({selector:'app-responsavel', imports:[RouterLink],templateUrl:'./responsavel.html',styleUrl:'./responsavel.css'})
export class Responsavel { petService = inject(PetService); }
