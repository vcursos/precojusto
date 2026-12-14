/* País e idioma PT/ES — Preço Certo */
(function(){
'use strict';
var pais=localStorage.getItem('pcPais'); /* 'Espanha' | 'Portugal' */
var ES={
 'Início':'Inicio','Histórico':'Historial','Favoritos':'Favoritos','Carrinho':'Carrito','Administrador':'Administrador',
 'Pesquisar por Código de Barras':'Buscar por código de barras',
 'Compara preços nos supermercados da Europa e poupa':'Compara precios en los supermercados de Europa y ahorra',
 'Funciona com produtos dos mercados da Europa: Mercadona, Lidl, Aldi, Carrefour, Continente e mais':'Funciona con productos de los supermercados de Europa: Mercadona, Lidl, Aldi, Carrefour y más',
 'Mercado':'Supermercado','Marca':'Marca','Categoria':'Categoría','Histórico de Pesquisa':'Historial de búsqueda',
 'Nenhum histórico de pesquisa encontrado.':'No hay historial de búsqueda.',
 'Produtos Disponíveis':'Productos disponibles','Adicionados Recentemente':'Añadidos recientemente',
 'Categorias principais':'Categorías principales','Escolha uma categoria para ver os produtos relacionados':'Elige una categoría para ver los productos',
 '➕ Adicionar produto e ajudar a comunidade':'➕ Añadir producto y ayudar a la comunidad',
 '🤝 Adicionados pela comunidade':'🤝 Añadidos por la comunidad',
 '🧺 Comparar a cesta toda':'🧺 Comparar toda la cesta',
 'Junta os produtos da tua lista e vê em que mercado a cesta sai mais barata.':'Añade los productos de tu lista y mira en qué supermercado sale más barata la cesta.',
 '✓ Ainda vale':'✓ Sigue valiendo','✗ Mudou':'✗ Cambió',
 'Acesso ao':'Acceso a','Preço Certo':'Precio Certo'
};
function traduzir(){
  if(pais!=='Espanha')return;
  document.documentElement.lang='es';
  var walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  var nos=[]; while(walker.nextNode())nos.push(walker.currentNode);
  nos.forEach(function(n){
    var t=n.nodeValue.trim();
    if(ES[t])n.nodeValue=n.nodeValue.replace(t,ES[t]);
  });
}
function escolher(p){localStorage.setItem('pcPais',p);location.reload();}
if(!pais){
  var ov=document.createElement('div');
  ov.style.cssText='position:fixed;inset:0;z-index:999998;background:linear-gradient(160deg,#14532d,#16a34a);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;font-family:system-ui,sans-serif;padding:24px;text-align:center';
  ov.innerHTML='<div style="font-size:3rem">🛒</div><h1 style="color:#fff;margin:0">Preço Certo</h1>'+
   '<p style="color:#dcfce7;margin:0">Onde fazes as compras? · ¿Dónde haces la compra?</p>';
  [['🇪🇸 España','Espanha'],['🇵🇹 Portugal','Portugal']].forEach(function(op){
    var b=document.createElement('button'); b.textContent=op[0];
    b.style.cssText='width:min(320px,90%);padding:18px;border:none;border-radius:999px;background:#fff;color:#14532d;font-weight:900;font-size:1.2rem;cursor:pointer';
    b.onclick=function(){escolher(op[1]);};
    ov.appendChild(b);
  });
  document.body.appendChild(ov);
}else{
  var troca=document.createElement('button');
  troca.textContent=pais==='Espanha'?'🇪🇸 ES':'🇵🇹 PT';
  troca.title='Mudar país / Cambiar país';
  troca.style.cssText='position:fixed;right:12px;bottom:12px;z-index:99990;background:#14532d;color:#fff;border:none;border-radius:999px;padding:10px 14px;font-weight:900;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.25)';
  troca.onclick=function(){escolher(pais==='Espanha'?'Portugal':'Espanha');};
  document.body.appendChild(troca);
  traduzir(); setTimeout(traduzir,800); setTimeout(traduzir,2000);
}
})();
