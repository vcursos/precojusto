/* Comparar a cesta toda — Preço Certo */
(function(){
'use strict';
var DB='https://precomercado-23f20-default-rtdb.europe-west1.firebasedatabase.app';
var cesta=[]; try{cesta=JSON.parse(localStorage.getItem('pcCesta')||'[]');}catch(e){}
var produtos={}; /* chave -> {nome, foto, precos:{mercado:preco}} */
var sec=document.createElement('section');
sec.style.cssText='max-width:1120px;margin:14px auto;padding:16px;background:#fff;border-radius:18px;box-shadow:0 8px 24px rgba(20,83,45,.10);font-family:system-ui,sans-serif';
sec.innerHTML='<h2 style="color:#14532d;margin:0 0 4px">🧺 Comparar a cesta toda</h2>'+
 '<p style="color:#4b5563;margin:0 0 10px">Junta os produtos da tua lista e vê em que mercado a cesta sai mais barata.</p>'+
 '<div id="pc-cesta-produtos" style="display:flex;flex-wrap:wrap;gap:8px"></div>'+
 '<div id="pc-cesta-lista" style="margin-top:12px"></div>'+
 '<div id="pc-cesta-totais" style="margin-top:10px"></div>';
var alvo=document.querySelector('.recent-products-section')||document.querySelector('main');
if(alvo&&alvo.parentNode)alvo.parentNode.insertBefore(sec,alvo); else document.body.appendChild(sec);
function eur(v){return v.toFixed(2).replace('.',',')+' €';}
function guardar(){try{localStorage.setItem('pcCesta',JSON.stringify(cesta));}catch(e){}}
function desenhar(){
  var lista=document.getElementById('pc-cesta-lista'), tot=document.getElementById('pc-cesta-totais');
  if(!cesta.length){lista.innerHTML='<p style="color:#6b7280">A cesta está vazia. Toca num produto acima para juntar.</p>';tot.innerHTML='';return;}
  lista.innerHTML='<strong>A tua cesta ('+cesta.length+'):</strong> ';
  cesta.forEach(function(chave,i){
    var chip=document.createElement('button');
    chip.textContent=(produtos[chave]?produtos[chave].nome:chave)+' ✕';
    chip.style.cssText='background:#dcfce7;border:none;border-radius:999px;padding:7px 12px;margin:2px;font-weight:700;color:#14532d;cursor:pointer';
    chip.onclick=function(){cesta.splice(i,1);guardar();desenhar();};
    lista.appendChild(chip);
  });
  var mercados={};
  cesta.forEach(function(chave){
    var p=produtos[chave]; if(!p)return;
    Object.keys(p.precos).forEach(function(m){
      if(!mercados[m])mercados[m]={total:0,tem:0};
      mercados[m].total+=p.precos[m]; mercados[m].tem++;
    });
  });
  var nomes=Object.keys(mercados).sort(function(a,b){
    var ma=mercados[a],mb=mercados[b];
    if((mb.tem===cesta.length)!==(ma.tem===cesta.length))return (mb.tem===cesta.length)?1:-1;
    return ma.total-mb.total;
  });
  tot.innerHTML='';
  nomes.forEach(function(m,i){
    var completo=mercados[m].tem===cesta.length;
    var linha=document.createElement('div');
    linha.style.cssText='display:flex;justify-content:space-between;padding:12px 14px;border-radius:12px;margin-bottom:8px;font-weight:800;'+
      (i===0&&completo?'background:#14532d;color:#fff':'background:#f0fdf4;color:#14532d');
    linha.innerHTML='<span>'+(i===0&&completo?'🏆 ':'')+m+(completo?'':' <small>(faltam '+(cesta.length-mercados[m].tem)+' produtos)</small>')+'</span><span>'+eur(mercados[m].total)+'</span>';
    tot.appendChild(linha);
  });
  if(nomes.length>1&&mercados[nomes[0]].tem===cesta.length&&mercados[nomes[1]].tem===cesta.length){
    var poup=document.createElement('p');
    poup.style.cssText='color:#16a34a;font-weight:900;text-align:center;margin:6px 0 0';
    poup.textContent='💰 Poupas '+eur(mercados[nomes[1]].total-mercados[nomes[0]].total)+' comprando no '+nomes[0];
    tot.appendChild(poup);
  }
}
fetch(DB+'/produtosAprovados.json').then(function(r){return r.json();}).then(function(dados){
  Object.values(dados||{}).filter(function(p){var pc=localStorage.getItem('pcPais');return !pc||!p.pais||p.pais===pc;}).forEach(function(p){
    var chave=p.codigoBarras||p.nome.toLowerCase();
    if(!produtos[chave])produtos[chave]={nome:p.nome,foto:p.foto,precos:{}};
    var atual=produtos[chave].precos[p.mercado];
    if(atual===undefined||p.preco<atual)produtos[chave].precos[p.mercado]=Number(p.preco);
  });
  var caixa=document.getElementById('pc-cesta-produtos');
  var chaves=Object.keys(produtos);
  if(!chaves.length){caixa.innerHTML='<p style="color:#6b7280">Ainda não há produtos aprovados. Adiciona o primeiro e aprova no admin.</p>';}
  chaves.forEach(function(chave){
    var b=document.createElement('button');
    b.textContent='➕ '+produtos[chave].nome;
    b.style.cssText='background:#fff;border:2px solid #16a34a;color:#14532d;border-radius:999px;padding:9px 14px;font-weight:800;cursor:pointer';
    b.onclick=function(){cesta.push(chave);guardar();desenhar();};
    caixa.appendChild(b);
  });
  cesta=cesta.filter(function(c){return produtos[c];}); guardar(); desenhar();
}).catch(function(){desenhar();});
})();
