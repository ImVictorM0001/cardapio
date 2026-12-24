(function(){
"use strict";
if(window.top!==window.self){document.body.textContent="Abra o painel em cardapiozap.online/painel";return}
var URLB="https://kxlzvelosohiserjgtde.supabase.co", KEY="sb_publishable_3sJkFXqIOZwuAI713JQuVg_7uVZMkny";
var ZAP="5589994464611", PAGAR="https://checkout.purincash.com/checkout/7dmtl4uw", SITE="https://cardapiozap.online/";
var sb=supabase.createClient(URLB,KEY), loja=null, D=null, aba="cardapio", sujo=false, salvando=false, versao=0;
var DIAS=["Domingo","Segunda","Terça","Quarta","Quinta","Sexta","Sábado"];
var $=function(s,r){return (r||document).querySelector(s)}, $$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var esc=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
var brl=function(v){return "R$ "+(+v||0).toFixed(2).replace(".",",")};
var din=function(v){return (+v||0).toFixed(2).replace(".",",")};
// "1.234,50", "29,90" e "29.90" viram número; texto inválido vira null
function num(t){t=String(t).replace(/[R$\s]/g,"");if(t.indexOf(",")>=0)t=t.replace(/\./g,"").replace(",",".");if(t==="")return 0;var v=+t;return isFinite(v)&&v>=0&&v<100000?Math.round(v*100)/100:null}
var tAviso;function aviso(t){var a=$("#aviso");a.textContent=t;a.style.display="block";clearTimeout(tAviso);tAviso=setTimeout(function(){a.style.display="none"},3200)}
function zapLink(t){return "https://wa.me/"+ZAP+"?text="+encodeURIComponent(t)}
window.addEventListener("beforeunload",function(e){if(sujo){e.preventDefault();e.returnValue=""}});

/* ---------- entrada e cadastro ---------- */
function topo(n){return '<header class="t"><div class="w"><a class="marca" href="/">Cardápio<span>Zap</span></a><div class="n">'+esc(n||"")+'</div></div></header>'}
function telaEntrar(){
  $("#app").innerHTML=topo()+'<main class="w"><form class="cx" id="f"><h1>Entrar no painel</h1><label for="em">E-mail</label><input id="em" type="email" autocomplete="username" required><label for="se">Senha</label><input id="se" type="password" autocomplete="current-password" required><div class="erro" id="er" role="alert"></div><button class="b cheio">Entrar</button><p style="margin-top:14px" class="dica">Ainda não tem conta? <button type="button" class="link" id="ir">Criar meu cardápio grátis</button><br>Esqueceu a senha? <a class="link" href="'+zapLink("Oi! Esqueci a senha do meu painel CardápioZap.")+'">Fale com a gente</a></p></form></main>';
  $("#ir").onclick=function(){location.hash="criar"};
  $("#f").onsubmit=function(e){e.preventDefault();var b=$("#f .b");b.disabled=true;$("#er").textContent="";
    sb.auth.signInWithPassword({email:$("#em").value.trim(),password:$("#se").value}).then(function(r){
      if(r.error){b.disabled=false;$("#er").textContent=r.error.status===400?"E-mail ou senha incorretos.":"Não foi possível entrar. Tente de novo em instantes.";return}
      location.hash="";carregar()})};
}
function telaCriar(){
  $("#app").innerHTML=topo()+'<main class="w"><form class="cx" id="f"><h1>Crie seu cardápio digital</h1><p class="dica" style="margin-top:8px">7 dias grátis, sem cartão. Se gostar, custa R$ 29,90 por mês.</p>'+
  '<label for="no">Nome da loja</label><input id="no" maxlength="80" required autocomplete="organization"><label for="ti">O que você vende?</label><select id="ti"><option value="lanche">Lanches e hambúrguer</option><option value="marmita">Marmita e comida caseira</option><option value="acai">Açaí e sorvete</option><option value="outro">Outra coisa</option></select>'+
  '<label for="za">WhatsApp que recebe os pedidos (com DDD)</label><input id="za" type="tel" inputmode="tel" autocomplete="tel-national" placeholder="89 99999-9999" required><label for="em">E-mail</label><input id="em" type="email" autocomplete="username" required><label for="se">Crie uma senha (8 caracteres ou mais)</label><input id="se" type="password" minlength="8" maxlength="72" autocomplete="new-password" required>'+
  '<div class="erro" id="er" role="alert"></div><button class="b cheio">Criar meu cardápio</button><p style="margin-top:14px" class="dica">Já tem conta? <button type="button" class="link" id="ir">Entrar</button></p></form></main>';
  $("#ir").onclick=function(){location.hash="entrar"};
  $("#f").onsubmit=function(e){e.preventDefault();var b=$("#f .b");b.disabled=true;b.textContent="Criando…";$("#er").textContent="";
    var em=$("#em").value.trim(),se=$("#se").value;
    var volta=function(t){b.disabled=false;b.textContent="Criar meu cardápio";$("#er").textContent=t};
    fetch(URLB+"/functions/v1/cadastro",{method:"POST",headers:{"Content-Type":"application/json",apikey:KEY},body:JSON.stringify({nome:$("#no").value,tipo:$("#ti").value,whatsapp:$("#za").value,email:em,senha:se})})
    .then(function(r){return r.json().then(function(j){return {ok:r.ok,j:j}})})
    .then(function(r){if(!r.ok)return volta(r.j.erro||"Não foi possível criar.");
      return sb.auth.signInWithPassword({email:em,password:se}).then(function(x){location.hash=x.error?"entrar":"";if(!x.error)carregar()})})
    .catch(function(){volta("Sem conexão. Tente de novo.")})};
}

/* ---------- carregar e salvar ---------- */
function carregar(){
  sb.auth.getSession().then(function(s){
    if(!s.data.session) return rota();
    return sb.from("lojas").select("id,slug,nome,dados,plano,ativa_ate").maybeSingle().then(function(r){
      if(r.error){$("#app").innerHTML=topo()+'<p class="carregando">Não foi possível carregar sua loja.<br><br><button class="b" id="de">Tentar de novo</button></p>';$("#de").onclick=carregar;return}
      if(!r.data){$("#app").innerHTML=topo()+'<p class="carregando">Esta conta não tem loja.<br><br><button class="b" id="sa">Sair</button></p>';$("#sa").onclick=sair;return}
      loja=r.data; D=loja.dados||{}; D.categorias=D.categorias||[]; D.horarios=D.horarios||{}; D.categorias.forEach(function(c){c.itens=c.itens||[]}); sujo=false; pinta();
    })}).catch(function(){$("#app").innerHTML=topo()+'<p class="carregando">Sem conexão. Recarregue a página.</p>'});
}
function rota(){if(location.hash==="#criar")telaCriar();else telaEntrar()}
window.onhashchange=function(){if(!loja)rota()};
function sair(){sujo=false;sb.auth.signOut().then(function(){loja=null;D=null;location.hash="entrar";rota()})}
function mudou(){sujo=true;versao++;barra()}
function barra(){var b=$("#salvar");if(!b)return;b.style.display=sujo||salvando?"block":"none";$("#bs").disabled=salvando;$("#bs").textContent=salvando?"Salvando…":"Salvar"}
function salvar(){
  if(salvando)return;
  if(!/^\d{12,13}$/.test(D.whatsapp||"")){aba="loja";pinta();return aviso("Confira o WhatsApp da loja, com DDD.")}
  if((loja.nome||"").trim().length<2){aba="loja";pinta();return aviso("Informe o nome da loja.")}
  salvando=true;var v=versao;delete D.demo;barra();
  sb.from("lojas").update({nome:loja.nome.trim(),dados:D}).eq("id",loja.id).select("id").then(function(r){
    salvando=false;
    if(r.error||!r.data||!r.data.length){barra();return aviso("Não salvou. Confira sua internet e tente de novo.")}
    if(v===versao)sujo=false;barra();aviso("Salvo! Já está no seu cardápio.");
  }).catch(function(){salvando=false;barra();aviso("Não salvou. Confira sua internet e tente de novo.")});
}

/* ---------- painel ---------- */
function dias(){return Math.ceil((new Date(loja.ativa_ate)-Date.now())/864e5)}
function faixa(){
  var d=dias();
  if(d<=0) return '<div class="faixa fim"><div class="w">Seu cardápio está fora do ar. <button class="link" data-aba="plano">Assine para voltar</button></div></div>';
  if(loja.plano==="teste") return '<div class="faixa"><div class="w">Teste grátis: '+(d===1?"último dia":"faltam "+d+" dias")+'. <button class="link" data-aba="plano">Assinar</button></div></div>';
  return "";
}
function pinta(){
  var y=window.scrollY, nomes={cardapio:"Cardápio",loja:"Loja",divulgar:"Divulgar",plano:"Plano"};
  $("#app").innerHTML=topo(loja.nome)+faixa()+'<nav class="abas"><div class="w">'+Object.keys(nomes).map(function(k){return '<button data-aba="'+k+'"'+(k===aba?' class="on" aria-current="page"':'')+'>'+nomes[k]+'</button>'}).join("")+'</div></nav><main class="w" id="m"></main><div class="salvar" id="salvar"><div class="w lin"><span>Você tem mudanças não salvas.</span><button class="b" id="bs">Salvar</button></div></div>';
  $$("[data-aba]").forEach(function(b){b.onclick=function(){aba=b.dataset.aba;pinta();window.scrollTo(0,0)}});
  $("#bs").onclick=salvar; barra();
  ({cardapio:vCardapio,loja:vLoja,divulgar:vDivulgar,plano:vPlano})[aba](); window.scrollTo(0,y);
}
function mover(l,i,d){var j=i+d;if(j<0||j>=l.length)return;var t=l[i];l[i]=l[j];l[j]=t;mudou();pinta()}

function vCardapio(){
  var h=D.demo?'<div class="cx"><h2>Comece por aqui</h2><p class="dica">Colocamos itens de exemplo. Toque em cada um para trocar nome, preço e foto, ou apague o que não usar. Depois, toque em Salvar.</p></div>':"";
  h+='<label class="cx chk"><input type="checkbox" id="pa"'+(D.pausada?" checked":"")+'><span>Pausar pedidos agora<br><span class="dica">O cardápio aparece como fechado, mesmo no horário.</span></span></label>';
  D.categorias.forEach(function(c,i){
    h+='<section class="cx"><div class="catT"><h2>'+esc(c.nome)+'</h2><button class="b s p" data-ec="'+i+'">Editar</button></div>';
    c.itens.forEach(function(t,j){h+='<div class="it'+(t.esgotado?" esg":"")+'"><button class="abre" data-c="'+i+'" data-i="'+j+'">'+(t.foto?'<img src="'+esc(t.foto)+'" alt="">':'<span class="sf"></span>')+'<span><b>'+esc(t.nome)+'</b><small>'+brl(t.preco)+(t.adicionais&&t.adicionais.length?" · "+t.adicionais.length+(t.adicionais.length>1?" adicionais":" adicional"):"")+'</small></span></button><label class="esgB"><input type="checkbox" data-esg="'+i+','+j+'"'+(t.esgotado?" checked":"")+'>Esgotado</label></div>'});
    h+='<button class="b s p" style="margin-top:10px" data-ni="'+i+'">+ Adicionar item</button></section>'});
  h+='<button class="b s cheio" id="nc">+ Nova categoria</button>';
  $("#m").innerHTML=h;
  $("#pa").onchange=function(){D.pausada=this.checked;mudou()};
  $$(".abre").forEach(function(b){b.onclick=function(){fItem(+b.dataset.c,+b.dataset.i)}});
  $$("[data-ni]").forEach(function(b){b.onclick=function(){fItem(+b.dataset.ni,-1)}});
  $$("[data-ec]").forEach(function(b){b.onclick=function(){fCat(+b.dataset.ec)}});
  $$("[data-esg]").forEach(function(b){b.onchange=function(){var p=b.dataset.esg.split(",");D.categorias[p[0]].itens[p[1]].esgotado=b.checked;mudou();b.closest(".it").classList.toggle("esg",b.checked)}});
  $("#nc").onclick=function(){fCat(-1)};
}
var foco;
function folha(h){foco=document.activeElement;$("#folhaBox").innerHTML='<div class="fund"><div class="folha" role="dialog" aria-modal="true"><button class="fx" aria-label="Fechar">×</button>'+h+'</div></div>';document.body.style.overflow="hidden";$(".fx").onclick=fecha;$(".fund").onclick=function(e){if(e.target===this)fecha()};var i=$(".folha input");if(i)i.focus()}
function fecha(){$("#folhaBox").innerHTML="";document.body.style.overflow="";if(foco&&foco.isConnected)foco.focus()}
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&$(".fund"))fecha()});
// Apagar pede um segundo toque no mesmo botão
function apagar(b,f){var ok=false;b.onclick=function(){if(ok)return f();ok=true;b.textContent="Toque de novo para apagar";setTimeout(function(){ok=false;if(b.isConnected)b.textContent="Apagar"},3000)}}

function fCat(i){
  var c=D.categorias[i]||{nome:"",itens:[]}, novo=i<0;
  folha('<h2>'+(novo?"Nova categoria":"Editar categoria")+'</h2><label for="cn">Nome</label><input id="cn" maxlength="60" value="'+esc(c.nome)+'" placeholder="Ex.: Bebidas"><div class="erro" id="ce" role="alert"></div><button class="b cheio" id="ok">Pronto</button>'+(novo?"":'<div class="lin" style="margin-top:12px"><button class="b s p" id="su">↑ Subir</button><button class="b s p" id="de">↓ Descer</button><span class="g"></span><button class="b x p" id="ap">Apagar</button></div><p class="dica" style="margin-top:8px">Apagar a categoria também apaga os itens dela.</p>'));
  $("#ok").onclick=function(){var n=$("#cn").value.trim();if(!n)return $("#ce").textContent="Dê um nome para a categoria.";c.nome=n;if(novo)D.categorias.push(c);fecha();mudou();pinta()};
  if(!novo){$("#su").onclick=function(){fecha();mover(D.categorias,i,-1)};$("#de").onclick=function(){fecha();mover(D.categorias,i,1)};apagar($("#ap"),function(){D.categorias.splice(i,1);fecha();mudou();pinta()})}
}
function fItem(ci,ii){
  var novo=ii<0, t=novo?{nome:"",desc:"",preco:0}:D.categorias[ci].itens[ii], foto=t.foto||"", ads=(t.adicionais||[]).map(function(a){return {nome:a.nome,preco:din(a.preco)}}), enviando=false;
  folha('<h2>'+(novo?"Novo item":"Editar item")+'</h2><label for="in">Nome</label><input id="in" maxlength="80" value="'+esc(t.nome)+'"><label for="ip">Preço (R$)</label><input id="ip" inputmode="decimal" value="'+(novo?"":din(t.preco))+'" placeholder="0,00"><label for="id">Descrição</label><textarea id="id" maxlength="300">'+esc(t.desc)+'</textarea>'+
  '<label for="fi">Foto</label><div class="foto" id="ft"></div><input id="fi" type="file" accept="image/*"><label>Categoria</label><select id="ic" aria-label="Categoria">'+D.categorias.map(function(c,k){return '<option value="'+k+'"'+(k===ci?" selected":"")+'>'+esc(c.nome)+'</option>'}).join("")+'</select>'+
  '<label>Adicionais pagos</label><p class="dica">Ex.: bacon, ovo, leite ninho.</p><div id="al"></div><button class="b s p" style="margin-top:8px" id="na">+ Adicional</button><div class="erro" id="ie" role="alert"></div><button class="b cheio" id="ok">Pronto</button>'+(novo?"":'<div class="lin" style="margin-top:12px"><button class="b s p" id="su">↑ Subir</button><button class="b s p" id="de">↓ Descer</button><span class="g"></span><button class="b x p" id="ap">Apagar</button></div>'));
  function pf(){$("#ft").innerHTML=foto?'<img src="'+esc(foto)+'" alt="Foto do item"><button class="b s p" id="tf">Remover foto</button>':"";if(foto)$("#tf").onclick=function(){foto="";pf()}}
  function le(){$$("#al .ad").forEach(function(r,k){ads[k]={nome:$("[data-n]",r).value,preco:$("[data-p]",r).value}})}
  function pa(){$("#al").innerHTML=ads.map(function(a,k){return '<div class="ad"><input data-n maxlength="50" aria-label="Nome do adicional" placeholder="Nome" value="'+esc(a.nome)+'"><input data-p inputmode="decimal" aria-label="Preço do adicional" placeholder="0,00" value="'+esc(a.preco)+'"><button data-r="'+k+'" aria-label="Remover adicional">×</button></div>'}).join("");$$("#al [data-r]").forEach(function(b){b.onclick=function(){le();ads.splice(+b.dataset.r,1);pa()}})}
  pf();pa();
  $("#na").onclick=function(){le();ads.push({nome:"",preco:""});pa();var u=$$("#al [data-n]").pop();u.focus()};
  $("#fi").onchange=function(){var f=this.files[0],inp=this;if(!f)return;enviando=true;$("#ok").disabled=true;$("#ie").textContent="Enviando foto…";
    subirFoto(f).then(function(u){foto=u;if($("#ft"))pf();if($("#ie"))$("#ie").textContent=""}).catch(function(m){if($("#ie"))$("#ie").textContent=typeof m==="string"?m:"Não foi possível enviar a foto. Tente outra."}).then(function(){enviando=false;inp.value="";if($("#ok"))$("#ok").disabled=false})};
  $("#ok").onclick=function(){
    if(enviando)return; le(); var n=$("#in").value.trim(),p=num($("#ip").value),er=$("#ie");
    if(!n)return er.textContent="Dê um nome para o item."; if(p===null)return er.textContent="Confira o preço. Exemplo: 25,90."; if(p===0)return er.textContent="Informe o preço do item.";
    var la=[];for(var k=0;k<ads.length;k++){if(!ads[k].nome.trim())continue;var ap=num(ads[k].preco);if(ap===null)return er.textContent="Confira o preço do adicional "+ads[k].nome+".";la.push({nome:ads[k].nome.trim(),preco:ap})}
    t.nome=n;t.preco=p;t.desc=$("#id").value.trim();t.foto=foto;t.adicionais=la; var alvo=+$("#ic").value;
    if(novo)D.categorias[alvo].itens.push(t);else if(alvo!==ci){D.categorias[ci].itens.splice(ii,1);D.categorias[alvo].itens.push(t)}
    fecha();mudou();pinta()};
  if(!novo){var l=D.categorias[ci].itens;$("#su").onclick=function(){fecha();mover(l,ii,-1)};$("#de").onclick=function(){fecha();mover(l,ii,1)};apagar($("#ap"),function(){l.splice(ii,1);fecha();mudou();pinta()})}
}
// Reduz a foto no próprio celular antes de enviar
function subirFoto(f){
  return new Promise(function(ok,no){var u=URL.createObjectURL(f),i=new Image();i.onload=function(){URL.revokeObjectURL(u);ok(i)};i.onerror=function(){URL.revokeObjectURL(u);no("Esse arquivo não é uma foto que o navegador consiga abrir.")};i.src=u})
  .then(function(i){var m=800,e=Math.min(1,m/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement("canvas");c.width=Math.max(1,Math.round(i.naturalWidth*e));c.height=Math.max(1,Math.round(i.naturalHeight*e));var x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);
    return new Promise(function(ok){c.toBlob(ok,"image/jpeg",.78)})})
  .then(function(b){if(!b||b.size>400000)throw "Foto grande demais. Tente outra.";
    return sb.auth.getUser().then(function(r){if(r.error)throw r.error;var n=r.data.user.id+"/"+Date.now()+"-"+Math.random().toString(36).slice(2,8)+".jpg";
      return sb.storage.from("fotos").upload(n,b,{contentType:"image/jpeg",cacheControl:"31536000"}).then(function(x){if(x.error)throw x.error;return sb.storage.from("fotos").getPublicUrl(n).data.publicUrl})})});
}

function vLoja(){
  var z=(D.whatsapp||"").replace(/^55/,""), pg=D.pagamentos||[];
  var h='<section class="cx"><h2>Dados da loja</h2><label for="ln">Nome</label><input id="ln" maxlength="80" value="'+esc(loja.nome)+'"><label for="ld">Frase curta</label><input id="ld" maxlength="120" value="'+esc(D.descricao)+'"><label for="lz">WhatsApp que recebe os pedidos</label><input id="lz" type="tel" inputmode="tel" value="'+esc(z)+'"><label for="le">Endereço</label><input id="le" maxlength="160" value="'+esc(D.endereco)+'"><label for="lc">Cor do cardápio</label><input id="lc" type="color" value="'+(/^#[0-9a-f]{6}$/i.test(D.cor||"")?D.cor:"#d9480f")+'"></section>';
  h+='<section class="cx"><h2>Entrega e pagamento</h2><label class="chk"><input type="checkbox" id="en"'+(D.entrega!==false?" checked":"")+'>Faço entrega</label><label class="chk"><input type="checkbox" id="re"'+(D.retirada!==false?" checked":"")+'>Cliente pode retirar</label><div class="duas"><div><label for="tx">Taxa de entrega (R$)</label><input id="tx" inputmode="decimal" value="'+din(D.taxaEntrega)+'"></div><div><label for="pm">Pedido mínimo (R$)</label><input id="pm" inputmode="decimal" value="'+din(D.pedidoMinimo)+'"></div></div><p class="dica" style="margin-top:6px">Com taxa 0, o cliente vê o texto abaixo.</p><label for="tt">Texto da taxa</label><input id="tt" maxlength="60" placeholder="a combinar" value="'+esc(D.textoTaxa)+'"><label>Formas de pagamento</label>'+["Pix","Cartão","Dinheiro"].map(function(p){return '<label class="chk"><input type="checkbox" data-pg="'+p+'"'+(pg.indexOf(p)>=0?" checked":"")+'>'+p+'</label>'}).join("")+'</section>';
  h+='<section class="cx"><h2>Horários</h2><p class="dica">Se fechar depois da meia-noite, coloque a hora de fechar normalmente. Exemplo: 18:00 até 01:00.</p>'+DIAS.map(function(n,d){var a=D.horarios[d];return '<div class="dia"><label class="chk"><input type="checkbox" data-d="'+d+'"'+(a?" checked":"")+'>'+n.slice(0,3)+'</label><input type="time" aria-label="'+n+' abre" data-a="'+d+'" value="'+(a?a[0]:"18:00")+'"'+(a?"":" disabled")+'><input type="time" aria-label="'+n+' fecha" data-f="'+d+'" value="'+(a?a[1]:"23:00")+'"'+(a?"":" disabled")+'></div>'}).join("")+'</section>';
  h+='<section class="cx"><h2>Minha conta</h2><form id="fs"><label for="ns">Nova senha (8 caracteres ou mais)</label><input id="ns" type="password" minlength="8" maxlength="72" autocomplete="new-password" required><button class="b s p" style="margin-top:10px">Trocar senha</button></form><button class="link" id="sair" style="margin-top:14px">Sair do painel</button></section>';
  $("#m").innerHTML=h;
  var liga=function(id,f){$("#"+id).oninput=function(){f(this.value,this);mudou()}};
  liga("ln",function(v){loja.nome=v});liga("ld",function(v){D.descricao=v});liga("le",function(v){D.endereco=v});liga("lc",function(v){D.cor=v});liga("tt",function(v){D.textoTaxa=v});
  liga("lz",function(v){v=v.replace(/\D/g,"");D.whatsapp=v.length===10||v.length===11?"55"+v:v});
  [["tx","taxaEntrega"],["pm","pedidoMinimo"]].forEach(function(p){$("#"+p[0]).onchange=function(){var v=num(this.value);if(v===null){this.value=din(D[p[1]]);return aviso("Valor inválido. Exemplo: 5,00.")}D[p[1]]=v;this.value=din(v);mudou()}});
  $("#en").onchange=$("#re").onchange=function(){if(!$("#en").checked&&!$("#re").checked){this.checked=true;return aviso("Deixe entrega ou retirada ligada.")}D.entrega=$("#en").checked;D.retirada=$("#re").checked;mudou()};
  $$("[data-pg]").forEach(function(c){c.onchange=function(){var l=$$("[data-pg]:checked").map(function(x){return x.dataset.pg});if(!l.length){c.checked=true;return aviso("Deixe pelo menos uma forma de pagamento.")}D.pagamentos=l;mudou()}});
  $$(".dia").forEach(function(r,d){var c=$("[data-d]",r),a=$("[data-a]",r),f=$("[data-f]",r);c.onchange=a.onchange=f.onchange=function(){a.disabled=f.disabled=!c.checked;D.horarios[d]=c.checked&&a.value&&f.value?[a.value,f.value]:null;delete D.textoHorario;mudou()}});
  $("#fs").onsubmit=function(e){e.preventDefault();sb.auth.updateUser({password:$("#ns").value}).then(function(r){aviso(r.error?"Não foi possível trocar a senha. Saia, entre de novo e tente.":"Senha trocada.");if(!r.error)$("#ns").value=""})};
  $("#sair").onclick=function(){if(sujo){aviso("Salve suas mudanças antes de sair.");return}sair()};
}

function vDivulgar(){
  var u=SITE+loja.slug;
  $("#m").innerHTML='<section class="cx"><h2>Seu link</h2><p class="url">'+esc(u.replace("https://",""))+'</p><div class="lin" style="flex-wrap:wrap"><button class="b" id="co">Copiar link</button><a class="b s" target="_blank" rel="noopener" href="'+esc(u)+'">Ver cardápio</a></div></section><section class="cx"><h2>QR code</h2><p class="dica">Imprima para o balcão, as mesas ou a sacola.</p><div class="qr" id="qr">Gerando…</div></section><section class="cx"><h2>Onde colocar</h2><p class="dica">Na bio do Instagram, no status e na mensagem de saudação do WhatsApp Business.</p><label for="ms">Mensagem pronta</label><textarea id="ms" readonly>Oi! Veja nosso cardápio e faça seu pedido por aqui: '+esc(u)+'</textarea><button class="b s p" id="cm" style="margin-top:8px">Copiar mensagem</button></section>';
  var cp=function(t){(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){aviso("Copiado!")}).catch(function(){aviso("Não copiou. Segure o texto e copie.")})};
  $("#co").onclick=function(){cp(u)};$("#cm").onclick=function(){cp($("#ms").value)};
  var faz=function(){if(!$("#qr"))return;var q=qrcode(0,"M");q.addData(u);q.make();var s=q.createDataURL(12,24);$("#qr").innerHTML='<img alt="QR code do cardápio" src="'+s+'"><br><a class="b s p" download="qrcode-'+esc(loja.slug)+'.gif" href="'+s+'">Baixar QR code</a>'};
  if(window.qrcode)faz();else{var s=document.createElement("script");s.src="/assets/qrcode.js";s.onload=faz;s.onerror=function(){$("#qr").textContent="Não foi possível gerar agora."};document.head.appendChild(s)}
}
function vPlano(){
  var d=dias(),dt=new Date(loja.ativa_ate).toLocaleDateString("pt-BR");
  $("#m").innerHTML='<section class="cx"><h2>'+(d<=0?"Seu acesso venceu":loja.plano==="teste"?"Teste grátis":"Plano ativo")+'</h2><p class="dica">'+(d<=0?"Venceu em ":"Vale até ")+dt+'. Seus itens ficam guardados.</p><p class="preco" style="margin-top:14px">R$ 29,90<small> por mês</small></p><p class="dica">Sem comissão por pedido e sem fidelidade.</p><a class="b cheio" target="_blank" rel="noopener" href="'+PAGAR+'">Pagar com Pix ou cartão</a><p class="dica" style="margin-top:12px">Depois de pagar, avise no WhatsApp para liberarmos seu mês.</p><a class="b s cheio" style="margin-top:8px" target="_blank" rel="noopener" href="'+zapLink("Oi! Paguei a mensalidade do CardápioZap. Minha loja: "+loja.nome+" ("+loja.slug+")")+'">Já paguei, avisar</a></section>';
}
carregar();
})();
