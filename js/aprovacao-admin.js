/* Fila de aprovação — Preço Certo (admin) */
(function(){
'use strict';
var DB='https://precomercado-23f20-default-rtdb.europe-west1.firebasedatabase.app';
var caixa=document.createElement('section');
caixa.style.cssText='max-width:900px;margin:18px auto;padding:18px;background:#fff;border:2px solid #16a34a;border-radius:18px;font-family:system-ui,sans-serif';
caixa.innerHTML='<h2 style="color:#14532d;margin:0 0 4px">💡 Sugestões da comunidade</h2>'+
 '<p style="color:#4b5563;margin:0 0 12px">Toda a ajuda da comunidade chega aqui como sugestão. Corrige o que for preciso e aprova para adicionar, ou recusa.</p>'+
 '<div id="pc-fila">A carregar…</div>';
document.body.insertBefore(caixa,document.body.firstChild);
function esc(t){return String(t||'').replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function carregar(){
  fetch(DB+'/sugestoesProdutos.json').then(function(r){return r.json();}).then(function(dados){
    var fila=document.getElementById('pc-fila'); fila.innerHTML='';
    var pendentes=Object.keys(dados||{}).filter(function(id){return dados[id].estado==='pendente';});
    if(!pendentes.length){fila.innerHTML='<p>🎉 Nenhum produto à espera. Tudo aprovado!</p>';return;}
    pendentes.forEach(function(id){
      var p=dados[id], card=document.createElement('div');
      card.style.cssText='display:flex;gap:14px;align-items:center;border:1px solid #dcfce7;border-radius:14px;padding:12px;margin-bottom:10px';
      var inp='style="width:100%;box-sizing:border-box;padding:9px;border:1.5px solid #bbf7d0;border-radius:10px;margin-bottom:6px;font-size:.95rem"';
      card.innerHTML=(p.foto?'<img src="'+p.foto+'" style="width:72px;height:72px;object-fit:cover;border-radius:12px">':'<div style="font-size:2.4rem">🛒</div>')+
       '<div style="flex:1;min-width:180px">'+
       (p.origem==='correcao-preco'?'<div style="color:#d97706;font-weight:800;font-size:.82rem">✏️ Correção de preço da comunidade</div>':'')+
       '<input class="pc-ed-nome" '+inp+' value="'+esc(p.nome)+'" placeholder="Nome do produto">'+
       '<div style="display:flex;gap:6px"><input class="pc-ed-preco" '+inp+' inputmode="decimal" value="'+Number(p.preco).toFixed(2).replace('.',',')+'" placeholder="Preço €">'+
       '<input class="pc-ed-mercado" '+inp+' value="'+esc(p.mercado)+'" placeholder="Mercado"></div>'+
       '<div style="display:flex;gap:6px"><input class="pc-ed-marca" '+inp+' value="'+esc(p.marca||'')+'" placeholder="Marca">'+
       '<input class="pc-ed-cidade" '+inp+' value="'+esc(p.cidade||'')+'" placeholder="Cidade"></div>'+
       '<small>'+esc(p.pais||'')+(p.codigoBarras?' · Código: '+esc(p.codigoBarras):'')+'</small></div>';
      var aprovar=document.createElement('button'); aprovar.textContent='✅ Corrigir e aprovar';
      aprovar.style.cssText='background:#16a34a;color:#fff;border:none;border-radius:999px;padding:12px 16px;font-weight:900;cursor:pointer';
      aprovar.onclick=function(){
        aprovar.disabled=true; aprovar.textContent='A aprovar…';
        var corrigido=Object.assign({},p,{
          nome:card.querySelector('.pc-ed-nome').value.trim()||p.nome,
          preco:parseFloat(card.querySelector('.pc-ed-preco').value.replace(',','.'))||p.preco,
          mercado:card.querySelector('.pc-ed-mercado').value.trim()||p.mercado,
          marca:card.querySelector('.pc-ed-marca').value.trim(),
          cidade:card.querySelector('.pc-ed-cidade').value.trim(),
          estado:'aprovado',aprovadoEm:new Date().toISOString(),vistoEm:new Date().toISOString()});
        fetch(DB+'/produtosAprovados.json',{method:'POST',headers:{'Content-Type':'application/json'},
          body:JSON.stringify(corrigido)})
        .then(function(){return fetch(DB+'/sugestoesProdutos/'+id+'.json',{method:'PATCH',
          headers:{'Content-Type':'application/json'},body:JSON.stringify({estado:'aprovado'})});})
        .then(carregar).catch(function(){aprovar.disabled=false;aprovar.textContent='✅ Corrigir e aprovar';alert('Não consegui aprovar. Tenta de novo.');});
      };
      var recusar=document.createElement('button'); recusar.textContent='✕ Recusar';
      recusar.style.cssText='background:#fff;color:#dc2626;border:2px solid #fecaca;border-radius:999px;padding:10px 14px;font-weight:800;cursor:pointer';
      recusar.onclick=function(){
        fetch(DB+'/sugestoesProdutos/'+id+'.json',{method:'PATCH',headers:{'Content-Type':'application/json'},
          body:JSON.stringify({estado:'recusado'})}).then(carregar);
      };
      card.appendChild(aprovar); card.appendChild(recusar); fila.appendChild(card);
    });
  }).catch(function(){
    document.getElementById('pc-fila').textContent='Não consegui carregar a fila. Verifica a ligação e recarrega.';
  });
}
carregar();
})();
