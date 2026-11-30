import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
@Component({selector:'app-privacidade',imports:[RouterLink],template:`
<main class="pagina" style="max-width:780px;margin:auto;padding:24px"><section class="cartao" style="padding:24px">
<h1>Privacidade e identificação</h1>
<p>O PetLar usa Firebase para contas e dados, e Cloudinary para fotos. Nome público, foto de perfil e anúncios podem ser vistos por outras contas. Fotos enviadas não devem conter documentos pessoais.</p>
<h2>CPF</h2><p>O CPF e o nome completo são usados para identificar a conta e apoiar a análise de denúncias. Esses dados ficam em uma área privada, acessível à própria pessoa e à administração autorizada. Não usamos CPF em fotos, URLs, anúncios ou mensagens.</p>
<p>Você pode não fornecer o CPF e continuar navegando e denunciando. Publicar pets e entrar em contato para adoção exige esse cadastro. Não há consulta à Receita Federal ou verificação documental automática.</p>
<h2>Denúncias</h2><p>Registramos a conta denunciante, a conta denunciada, o anúncio quando houver, motivo, descrição e data. Esses registros não são públicos. Uma denúncia é uma alegação a ser analisada, não uma confirmação de culpa ou um registro policial.</p>
<h2>Correção e exclusão</h2><p>Para solicitar acesso, correção ou exclusão dos seus dados, entre em contato com a administração em <a href="mailto:petlarADM@gmail.com">petlarADM@gmail.com</a>. A solicitação deve ser analisada, inclusive quanto à necessidade de preservar registros relacionados a uma apuração ou obrigação legal. Não envie seu CPF por conversa pública.</p>
<a class="botao botao-claro" routerLink="/perfil">Voltar ao perfil</a>
</section></main>`})
export class Privacidade {}
