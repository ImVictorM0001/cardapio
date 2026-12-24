(function(){
"use strict";
var L, carrinho=[], tipo=null, pag=null;
var $=function(s){return document.querySelector(s)};
var brl=function(v){return "R$ "+(+v||0).toFixed(2).replace(".",",")};
var SB="https://kxlzvelosohiserjgtde.supabase.co", SK="sb_publishable_3sJkFXqIOZwuAI713JQuVg_7uVZMkny";
var esc=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};

function aberto(){
  if(L.pausada) return false;
  if(!L.horarios) return null;
  var d=new Date(), dia=d.getDay(), min=d.getHours()*60+d.getMinutes();
  var p=function(h){var a=h.split(":");return +a[0]*60+ +a[1]};
  function dentro(h,m,ontem){
    if(!h) return false;
    var a=p(h[0]), b=p(h[1]);
    if(b<=a){ return ontem ? m<b : m>=a; }
    return !ontem && m>=a && m<b;
  }
  return dentro(L.horarios[dia],min,false) || dentro(L.horarios[(dia+6)%7],min,true);
}

function render(){
  document.title=L.nome+" | Cardápio";
  document.documentElement.style.setProperty("--cor",L.cor||"#d9480f");
  var ab=aberto(), h="";
  if(L.demo) h+='<div style="background:#fff3bf;color:#5c4400;font-size:13px;padding:9px 14px;text-align:center">Demonstração feita para <b>'+esc(L.nome)+'</b> · itens e preços ilustrativos. Faça um pedido de teste: ele chega no WhatsApp da loja.</div>';
  if(L.exemplo) h+='<div style="background:#fff3bf;color:#5c4400;font-size:13px;padding:9px 14px;text-align:center">Cardápio em montagem: os itens abaixo ainda são de exemplo.</div>';
  h+='<header class="topo"><div class="wrap"><h1>'+esc(L.nome)+'</h1>';
  if(L.descricao) h+='<p>'+esc(L.descricao)+'</p>';
  if(L.endereco) h+='<p>📍 '+esc(L.endereco)+'</p>';
  if(ab!==null) h+='<span class="status'+(ab?'':' fechado')+'"><i></i>'+(ab?'Aberto agora':(L.pausada?'Pedidos pausados no momento':'Fechado agora'+(L.textoHorario?' · '+esc(L.textoHorario):'')))+'</span>';
  h+='</div></header><nav class="abas">';
  L.categorias.forEach(function(c,i){h+='<a href="#c'+i+'"'+(i?'':' class="on"')+'>'+esc(c.nome)+'</a>'});
  h+='</nav><main class="wrap">';
  L.categorias.forEach(function(c,i){
    h+='<section class="cat" id="c'+i+'"><h2>'+esc(c.nome)+'</h2>';
    c.itens.forEach(function(it,j){
      h+='<div class="item'+(it.esgotado?' esg':'')+'" data-c="'+i+'" data-i="'+j+'"><div class="info"><h3>'+esc(it.nome)+'</h3>';
      if(it.desc) h+='<p>'+esc(it.desc)+'</p>';
      h+='<div class="preco">'+(it.esgotado?'Esgotado':brl(it.preco))+'</div></div>';
      var q=qtdItem(i,j); if(q) h+='<span class="qt">'+q+'</span>';
      if(it.foto) h+='<img loading="lazy" src="'+esc(it.foto)+'" alt="">';
      h+='</div>';
    });
    h+='</section>';
  });
  h+='<div class="rod">Pedidos enviados direto para o WhatsApp da loja.<br>Cardápio por <a href="'+esc(L.creditoUrl||"../")+'">CardápioZap</a></div></main>';
  h+='<div class="barra" id="barra"><button id="verCarrinho"><span id="bQtd"></span><span>Ver pedido</span><span id="bTot"></span></button></div>';
  h+='<div class="fundo" id="fundo"><div class="folha" id="folha"></div></div>';
  document.body.innerHTML=h;
  document.querySelectorAll(".item:not(.esg)").forEach(function(el){el.onclick=function(){abrirItem(+el.dataset.c,+el.dataset.i)}});
  $("#verCarrinho").onclick=abrirCarrinho;
  $("#fundo").onclick=function(e){if(e.target.id==="fundo")fechar()};
  abasScroll(); barra();
}

function qtdItem(c,i){return carrinho.filter(function(x){return x.c===c&&x.i===i}).reduce(function(s,x){return s+x.q},0)}
function unit(x){var it=L.categorias[x.c].itens[x.i];return (x.a||[]).reduce(function(s,k){return s+it.adicionais[k].preco},it.preco)}
function nomesAd(x){var it=L.categorias[x.c].itens[x.i];return (x.a||[]).map(function(k){return it.adicionais[k].nome})}
function subtotal(){return carrinho.reduce(function(s,x){return s+x.q*unit(x)},0)}
function barra(){
  var n=carrinho.reduce(function(s,x){return s+x.q},0);
  $("#barra").style.display=n?"block":"none";
  $("#bQtd").textContent=n+(n>1?" itens":" item");
  $("#bTot").textContent=brl(subtotal());
}
function abrir(html){$("#folha").innerHTML=html;$("#fundo").style.display="flex";document.body.style.overflow="hidden"}
function fechar(){$("#fundo").style.display="none";document.body.style.overflow=""}

function abrirItem(c,i){
  var it=L.categorias[c].itens[i], q=1;
  var h='<button class="x" id="x">×</button><h2>'+esc(it.nome)+'</h2>';
  if(it.foto) h+='<img class="grande" src="'+esc(it.foto)+'" alt="">';
  h+='<p class="d">'+esc(it.desc||"")+'</p>';
  var ads=it.adicionais||[];
  if(ads.length){h+='<label>Adicionais</label>';ads.forEach(function(a,k){h+='<label class="ad"><input type="checkbox" data-k="'+k+'"><span>'+esc(a.nome)+'</span><b>+ '+brl(a.preco)+'</b></label>'})}
  h+='<label for="obs">Alguma observação?</label><textarea id="obs" placeholder="Ex.: sem cebola, ponto da carne..."></textarea>';
  h+='<div class="qtd"><button id="m">−</button><span id="q">1</span><button id="p">+</button></div>';
  h+='<button class="btn" id="add">Adicionar · '+brl(it.preco)+'</button>';
  abrir(h);
  var marc=function(){return [].slice.call(document.querySelectorAll(".ad input:checked")).map(function(e){return +e.dataset.k})};
  var upd=function(){$("#q").textContent=q;$("#add").textContent="Adicionar · "+brl(unit({c:c,i:i,a:marc()})*q)};
  document.querySelectorAll(".ad input").forEach(function(e){e.onchange=upd});
  $("#x").onclick=fechar;
  $("#m").onclick=function(){if(q>1){q--;upd()}};
  $("#p").onclick=function(){q++;upd()};
  $("#add").onclick=function(){
    carrinho.push({c:c,i:i,q:q,a:marc(),obs:$("#obs").value.trim()});
    fechar(); render();
  };
}

function abrirCarrinho(){
  var h='<button class="x" id="x">×</button><h2>Seu pedido</h2><div style="margin-top:10px">';
  carrinho.forEach(function(x,k){
    var it=L.categorias[x.c].itens[x.i];
    h+='<div class="linha"><div>'+x.q+'× '+esc(it.nome)+(x.a&&x.a.length?'<small>+ '+esc(nomesAd(x).join(', '))+'</small>':'')+(x.obs?'<small>'+esc(x.obs)+'</small>':'')+'</div><div style="text-align:right;white-space:nowrap">'+brl(unit(x)*x.q)+'<br><button class="rm" data-k="'+k+'">remover</button></div></div>';
  });
  h+='</div>';
  var modos=[]; if(L.entrega!==false) modos.push("Entrega"); if(L.retirada!==false) modos.push("Retirada");
  if(modos.length===1) tipo=modos[0];
  h+='<label>Como quer receber?</label><div class="opcoes" id="tipo">';
  modos.forEach(function(m){h+='<button data-v="'+m+'"'+(tipo===m?' class="on"':'')+'>'+m+'</button>'});
  h+='</div>';
  h+='<label for="nome">Seu nome</label><input id="nome" autocomplete="name">';
  h+='<div id="endBox" class="'+(tipo==="Entrega"?'':'oculto')+'"><label for="end">Endereço (rua, número, bairro, referência)</label><textarea id="end" autocomplete="street-address"></textarea></div>';
  h+='<label>Pagamento</label><div class="opcoes" id="pag">';
  (L.pagamentos||["Pix","Cartão","Dinheiro"]).forEach(function(m){h+='<button data-v="'+esc(m)+'"'+(pag===m?' class="on"':'')+'>'+esc(m)+'</button>'});
  h+='</div><div id="trocoBox" class="'+(pag==="Dinheiro"?'':'oculto')+'"><label for="troco">Troco para quanto?</label><input id="troco" inputmode="decimal" placeholder="Ex.: 50"></div>';
  h+='<div class="sub"><span>Subtotal</span><span>'+brl(subtotal())+'</span></div>';
  h+='<div class="sub" id="taxaL"></div><div class="tot"><span>Total</span><span id="totL"></span></div>';
  h+='<div class="erro" id="erro"></div><button class="btn zap" id="enviar">Enviar pedido no WhatsApp</button>';
  abrir(h);
  var totais=function(){
    var t=(tipo==="Entrega"&&L.taxaEntrega)?L.taxaEntrega:0;
    $("#taxaL").innerHTML=tipo==="Entrega"?'<span>Entrega</span><span>'+(L.taxaEntrega?brl(L.taxaEntrega):esc(L.textoTaxa||"a combinar"))+'</span>':'';
    $("#totL").textContent=brl(subtotal()+t);
  };
  totais();
  $("#x").onclick=fechar;
  document.querySelectorAll(".rm").forEach(function(b){b.onclick=function(){carrinho.splice(+b.dataset.k,1);render();if(carrinho.length)abrirCarrinho()}});
  document.querySelectorAll("#tipo button").forEach(function(b){b.onclick=function(){tipo=b.dataset.v;document.querySelectorAll("#tipo button").forEach(function(o){o.classList.toggle("on",o===b)});$("#endBox").className=tipo==="Entrega"?"":"oculto";totais()}});
  document.querySelectorAll("#pag button").forEach(function(b){b.onclick=function(){pag=b.dataset.v;document.querySelectorAll("#pag button").forEach(function(o){o.classList.toggle("on",o===b)});$("#trocoBox").className=pag==="Dinheiro"?"":"oculto"}});
  $("#enviar").onclick=enviar;
}

function enviar(){
  var nome=$("#nome").value.trim(), end=$("#end").value.trim(), erro="";
  var st=subtotal();
  if(!tipo) erro="Escolha entrega ou retirada.";
  else if(!nome) erro="Informe seu nome.";
  else if(tipo==="Entrega"&&!end) erro="Informe o endereço.";
  else if(!pag) erro="Escolha a forma de pagamento.";
  else if(L.pedidoMinimo&&st<L.pedidoMinimo) erro="Pedido mínimo: "+brl(L.pedidoMinimo)+".";
  $("#erro").textContent=erro; if(erro) return;
  var t=(tipo==="Entrega"&&L.taxaEntrega)?L.taxaEntrega:0, m="*Novo pedido — "+L.nome+"*\n\n";
  carrinho.forEach(function(x){var it=L.categorias[x.c].itens[x.i];m+=x.q+"x "+it.nome+" — "+brl(unit(x)*x.q)+"\n";if(x.a&&x.a.length)m+="   + "+nomesAd(x).join(", ")+"\n";if(x.obs)m+="   _Obs: "+x.obs+"_\n"});
  m+="\nSubtotal: "+brl(st)+"\n";
  if(tipo==="Entrega") m+="Entrega: "+(L.taxaEntrega?brl(t):(L.textoTaxa||"a combinar"))+"\n";
  m+="*Total: "+brl(st+t)+"*\n\n";
  m+="Cliente: "+nome+"\n"+tipo+(tipo==="Entrega"?": "+end:"")+"\nPagamento: "+pag;
  var tr=$("#troco").value.trim(); if(pag==="Dinheiro"&&tr) m+=" (troco para R$ "+tr+")";
  window.location.href="https://wa.me/"+L.whatsapp+"?text="+encodeURIComponent(m);
}

function abasScroll(){
  var abas=document.querySelectorAll(".abas a"), secs=document.querySelectorAll(".cat");
  abas.forEach(function(a){a.onclick=function(e){e.preventDefault();var s=document.querySelector(a.getAttribute("href"));window.scrollTo({top:s.offsetTop-56,behavior:"smooth"})}});
  window.onscroll=function(){
    var y=window.scrollY+80, at=0;
    secs.forEach(function(s,k){if(s.offsetTop<=y)at=k});
    abas.forEach(function(a,k){var on=k===at;if(on!==a.classList.contains("on")){a.classList.toggle("on",on);if(on)a.scrollIntoView({inline:"center",block:"nearest"})}});
  };
}

function falha(t){document.body.innerHTML='<p style="padding:40px;text-align:center">'+t+'</p>'}
function numero(v){v=+v;return isFinite(v)&&v>0?v:0}
// Dados vindos do painel: normaliza tudo antes de usar
function deLoja(r){
  var d=r.dados||{}, o={};
  ["descricao","endereco","cor","horarios","textoHorario","textoTaxa","pagamentos","entrega","retirada","pausada"].forEach(function(k){o[k]=d[k]});
  o.nome=r.nome; o.exemplo=!!d.demo; o.whatsapp=String(d.whatsapp||"").replace(/\D/g,"");
  o.taxaEntrega=numero(d.taxaEntrega); o.pedidoMinimo=numero(d.pedidoMinimo); o.creditoUrl="/";
  if(!Array.isArray(o.pagamentos)||!o.pagamentos.length) delete o.pagamentos;
  o.categorias=(Array.isArray(d.categorias)?d.categorias:[]).map(function(c){return {nome:c.nome||"",itens:(c.itens||[]).map(function(i){
    return {nome:i.nome||"",desc:i.desc||"",preco:numero(i.preco),foto:/^https:\/\//.test(i.foto||"")?i.foto:"",esgotado:!!i.esgotado,
      adicionais:(i.adicionais||[]).map(function(a){return {nome:a.nome||"",preco:numero(a.preco)}})}})}}).filter(function(c){return c.itens.length});
  return o;
}
function json(u,o){return fetch(u,o||{cache:"no-cache"}).then(function(r){if(!r.ok)throw 0;return r.json()})}
function doBanco(slug){
  return json(SB+"/rest/v1/lojas?select=slug,nome,dados&slug=eq."+encodeURIComponent(slug),{headers:{apikey:SK}})
    .catch(function(){return json("/dados/lojas.json").then(function(l){var h=new Date().toISOString();return l.filter(function(x){return x.slug===slug&&x.ativa_ate>h})}).catch(function(){return []})})
    .then(function(l){return l.length?deLoja(l[0]):null});
}
function daDemo(slug){return json("/demo/lojas.json").then(function(d){var x=slug==="_t"?null:d[slug];if(!x)return null;return x.t&&d._t?Object.assign({},d._t[x.t],x):x})}
var chave=new URLSearchParams(location.search).get("l")||(window.CZ_SLUG?decodeURIComponent(location.pathname.split("/").filter(Boolean).pop()||"").toLowerCase():null);
var p=!chave?json("loja.json"):/^[a-z0-9-]+$/.test(chave)?doBanco(chave).then(function(x){return x||daDemo(chave)}):Promise.resolve(null);
p.then(function(d){if(!d)return falha("Este cardápio não está disponível.");L=d;render()}).catch(function(){falha("Não foi possível carregar o cardápio.")});
})();
