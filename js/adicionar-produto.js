/* Preço Certo — utilizadores a adicionar produtos (2026-12-15)
   Envia para a fila de aprovação (Firebase: sugestoesProdutos, estado pendente).
   Não publica direto: o Luís aprova no admin. Sem tocar no resto do app. */
(function(){
  var DB='https://precomercado-23f20-default-rtdb.europe-west1.firebasedatabase.app';
  function el(id){return document.getElementById(id);}
  var css=document.createElement('style');
  css.textContent='.pc-add-btn{display:block;width:100%;margin:14px 0;padding:16px;border:none;border-radius:999px;'+
   'background:#f59e0b;color:#fff;font-size:1.1rem;font-weight:900;cursor:pointer;box-shadow:0 8px 20px rgba(245,158,11,.35)}'+
   '.pc-modal{position:fixed;inset:0;z-index:300;background:rgba(10,30,18,.55);display:none;align-items:flex-end;justify-content:center}'+
   '.pc-modal.aberto{display:flex}.pc-caixa{background:#fff;width:100%;max-width:560px;max-height:92vh;overflow:auto;'+
   'border-radius:22px 22px 0 0;padding:20px 18px 28px;box-sizing:border-box}'+
   '.pc-caixa h3{margin:0 0 4px;color:#14532d;font-size:1.35rem}.pc-caixa p{margin:0 0 14px;color:#5b6b60}'+
   '.pc-caixa label{display:block;font-weight:700;color:#14532d;margin:12px 0 5px;font-size:.92rem}'+
   '.pc-caixa input,.pc-caixa select{width:100%;box-sizing:border-box;padding:13px 14px;border:2px solid #dcebe0;'+
   'border-radius:14px;font-size:1rem;background:#fff}'+
   '.pc-dupla{display:grid;grid-template-columns:1fr 1fr;gap:10px}'+
   '.pc-enviar{width:100%;margin-top:18px;padding:16px;border:none;border-radius:999px;background:#16a34a;color:#fff;'+
   'font-size:1.08rem;font-weight:900;cursor:pointer}.pc-fechar{width:100%;margin-top:10px;padding:13px;border:none;'+
   'border-radius:999px;background:#eef4ef;color:#14532d;font-weight:800;cursor:pointer}'+
   '.pc-foto{width:100%;border-radius:14px;margin-top:8px;display:none}.pc-estado{margin-top:12px;font-weight:700;text-align:center}';
  document.head.appendChild(css);
  var btn=document.createElement('button');
  btn.className='pc-add-btn'; btn.type='button';
  btn.textContent='➕ Adicionar produto e ajudar a comunidade';
  var ancora=document.querySelector('.barcode-info-section');
  if(ancora&&ancora.parentNode) ancora.parentNode.insertBefore(btn,ancora.nextSibling);
  else document.body.appendChild(btn);
  var modal=document.createElement('div');
  modal.className='pc-modal';
  modal.innerHTML='<div class="pc-caixa"><h3>➕ Adicionar produto</h3>'+
   '<p>Primeiro lê o código de barras: preenche quase tudo sozinho, só falta o preço.</p>'+'<button class="pc-enviar" id="pc-scan" type="button" style="background:#14532d;margin:0 0 6px;font-size:1.2rem;padding:18px">📷 Ler código de barras</button>'+
   '<label>Nome do produto *</label><input id="pc-nome" placeholder="Ex.: Leite meio-gordo 1L">'+
   '<div class="pc-dupla"><div><label>Marca</label><input id="pc-marca" placeholder="Ex.: Pingo Doce"></div>'+
   '<div><label>Categoria</label><select id="pc-cat"><option>Mercearia</option><option>Bebidas</option><option>Laticínios</option>'+
   '<option>Carne e peixe</option><option>Frutas e legumes</option><option>Congelados</option><option>Limpeza</option>'+
   '<option>Higiene</option><option>Outros</option></select></div></div>'+
   '<div class="pc-dupla"><div><label>Mercado *</label><select id="pc-mercado"><option>Mercadona</option><option>Lidl</option>'+
   '<option>Aldi</option><option>Carrefour</option><option>Continente</option><option>Pingo Doce</option><option>Alcampo</option>'+
   '<option>DIA</option><option>Eroski</option><option>Outro</option></select></div>'+
   '<div><label>Preço (€) *</label><input id="pc-preco" inputmode="decimal" placeholder="1,29"></div></div>'+
   '<div class="pc-dupla"><div><label>Cidade</label><input id="pc-cidade" placeholder="Ex.: Oviedo"></div>'+
   '<div><label>País</label><select id="pc-pais"><option>Espanha</option><option>Portugal</option><option>Outro</option></select></div></div>'+
   '<label>Código de barras</label><div id="pc-cam"></div><input id="pc-codigo" inputmode="numeric" placeholder="Ou escreve o código: 8410000000000">'+
   '<label>Foto do produto</label><input id="pc-foto-in" type="file" accept="image/*" capture="environment">'+
   '<img class="pc-foto" id="pc-foto" alt="">'+
   '<button class="pc-enviar" id="pc-enviar" type="button">Enviar para aprovação</button>'+
   '<button class="pc-fechar" id="pc-fechar" type="button">Cancelar</button>'+
   '<div class="pc-estado" id="pc-estado"></div></div>';
  document.body.appendChild(modal);
  var fotoDados='';
  setInterval(function(){
    var nav=document.querySelector('.main-nav'); if(!nav)return;
    nav.style.visibility=modal.classList.contains('aberto')?'hidden':'visible';
  },400);
  btn.onclick=function(){modal.classList.add('aberto');};
  fetch(DB+'/produtosAprovados.json').then(function(r){return r.json();}).then(function(dados){
    var lista=Object.keys(dados||{}).map(function(id){var p=dados[id];p._id=id;return p;}).filter(function(p){var pc=localStorage.getItem('pcPais');return !pc||!p.pais||p.pais===pc;});
    if(!lista.length)return;
    var sec=document.createElement('section');
    sec.style.cssText='max-width:1120px;margin:14px auto;padding:16px;background:#fff;border-radius:18px;box-shadow:0 8px 24px rgba(20,83,45,.10)';
    sec.innerHTML='<h2 style="color:#14532d;margin:0 0 10px">🤝 Adicionados pela comunidade</h2>';
    var grelha=document.createElement('div');
    grelha.style.cssText='display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px';
    lista.slice(-12).reverse().forEach(function(p){
      var c=document.createElement('div');
      c.style.cssText='border:1px solid #dcfce7;border-radius:14px;padding:10px;text-align:center';
      c.innerHTML=(p.foto?'<img src="'+p.foto+'" style="width:100%;height:90px;object-fit:cover;border-radius:10px">':'<div style="font-size:2.2rem">🛒</div>')+
       '<div style="font-weight:800;color:#14532d;margin-top:6px"></div>'+
       '<div style="color:#16a34a;font-weight:900;font-size:1.1rem">'+Number(p.preco).toFixed(2).replace('.',',')+' €</div>'+
       '<small></small>';
      c.children[1].textContent=p.nome;
      c.children[3].textContent=p.mercado+(p.cidade?' · '+p.cidade:'');
      var quando=p.vistoEm||p.criadoEm||p.aprovadoEm;
      var dias=quando?Math.floor((Date.now()-new Date(quando).getTime())/86400000):null;
      var fresco=document.createElement('div');
      fresco.style.cssText='font-size:.78rem;margin-top:4px;color:'+(dias!==null&&dias>14?'#dc2626':'#6b7280');
      fresco.textContent=dias===null?'':(dias<=0?'👀 visto hoje':dias===1?'👀 visto ontem':'👀 visto há '+dias+' dias')+
        (p.confirmacoes?' · ✓ '+p.confirmacoes:'');
      c.appendChild(fresco);
      var botoes=document.createElement('div');
      botoes.style.cssText='display:flex;gap:6px;margin-top:8px';
      var sim=document.createElement('button'); sim.textContent='✓ Ainda vale';
      sim.style.cssText='flex:1;background:#16a34a;color:#fff;border:none;border-radius:999px;padding:8px 4px;font-weight:800;font-size:.8rem;cursor:pointer';
      sim.onclick=function(){
        sim.disabled=true;
        fetch(DB+'/produtosAprovados/'+p._id+'.json',{method:'PATCH',headers:{'Content-Type':'application/json'},
          body:JSON.stringify({vistoEm:new Date().toISOString(),confirmacoes:(p.confirmacoes||0)+1})})
        .then(function(){fresco.textContent='👀 visto hoje · ✓ '+((p.confirmacoes||0)+1);sim.textContent='✓ Confirmado';})
        .catch(function(){sim.disabled=false;});
      };
      var nao=document.createElement('button'); nao.textContent='✗ Mudou';
      nao.style.cssText='flex:1;background:#fff;color:#dc2626;border:2px solid #fecaca;border-radius:999px;padding:6px 4px;font-weight:800;font-size:.8rem;cursor:pointer';
      nao.onclick=function(){
        var novo=prompt('Qual é o preço novo (€)?','');
        if(!novo)return;
        var valor=parseFloat(String(novo).replace(',','.'));
        if(!(valor>0)){alert('Preço inválido.');return;}
        fetch(DB+'/sugestoesProdutos.json',{method:'POST',headers:{'Content-Type':'application/json'},
          body:JSON.stringify(Object.assign({},p,{_id:undefined,preco:valor,estado:'pendente',
            criadoEm:new Date().toISOString(),origem:'correcao-preco'}))})
        .then(function(){nao.textContent='✓ Enviado';nao.disabled=true;
          alert('Obrigado! O preço novo vai para aprovação.');});
      };
      botoes.appendChild(sim); botoes.appendChild(nao); c.appendChild(botoes);
      grelha.appendChild(c);
    });
    sec.appendChild(grelha);
    var alvo=document.querySelector('.recent-products-section')||document.querySelector('main');
    if(alvo&&alvo.parentNode)alvo.parentNode.insertBefore(sec,alvo);
  }).catch(function(){});
  el('pc-fechar').onclick=function(){modal.classList.remove('aberto');};
  modal.addEventListener('click',function(e){if(e.target===modal)modal.classList.remove('aberto');});
  el('pc-foto-in').onchange=function(){
    var f=this.files&&this.files[0]; if(!f)return;
    var img=new Image();
    img.onload=function(){
      var esc=Math.min(1,800/Math.max(img.width,img.height));
      var c=document.createElement('canvas');
      c.width=Math.round(img.width*esc); c.height=Math.round(img.height*esc);
      c.getContext('2d').drawImage(img,0,0,c.width,c.height);
      fotoDados=c.toDataURL('image/jpeg',0.72);
      var p=el('pc-foto'); p.src=fotoDados; p.style.display='block';
    };
    img.src=URL.createObjectURL(f);
  };

  function preencherDoCodigo(codigo){
    el('pc-codigo').value=codigo;
    var estado=el('pc-estado'); estado.textContent='🔎 A procurar o produto…';
    fetch('https://world.openfoodfacts.org/api/v2/product/'+encodeURIComponent(codigo)+
      '.json?fields=product_name,product_name_pt,product_name_es,brands,quantity,image_front_small_url,categories')
    .then(function(r){return r.json();})
    .then(function(d){
      var pr=d&&d.product;
      if(pr){
        var nome=pr.product_name_pt||pr.product_name_es||pr.product_name||'';
        if(nome) el('pc-nome').value=nome+(pr.quantity?' '+pr.quantity:'');
        if(pr.brands) el('pc-marca').value=pr.brands.split(',')[0].trim();
        if(pr.image_front_small_url){fotoDados=pr.image_front_small_url;
          var f=el('pc-foto');f.src=fotoDados;f.style.display='block';}
        estado.textContent='✅ Produto encontrado! Só falta o preço e o mercado.';
      }else{
        estado.textContent='Código lido. Produto novo: escreve o nome e o preço.';
      }
      el('pc-preco').focus();
    })
    .catch(function(){estado.textContent='Código lido. Escreve o nome e o preço.';el('pc-preco').focus();});
  }
  function pararCam(stream){if(stream)stream.getTracks().forEach(function(t){t.stop();});
    el('pc-cam').innerHTML='';}
  el('pc-scan').onclick=function(){
    var estado=el('pc-estado');
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){
      estado.textContent='Câmara não disponível aqui. Escreve o código.';return;}
    navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}})
    .then(function(stream){
      var v=document.createElement('video');
      v.setAttribute('playsinline','');v.muted=true;v.srcObject=stream;
      v.style.cssText='width:100%;height:100%;object-fit:cover';
      var pop=document.createElement('div');
      pop.style.cssText='position:fixed;inset:0;z-index:999999;background:#111;display:flex;flex-direction:column';
      pop.innerHTML='<div style="background:#22384f;color:#fff;padding:18px 16px;display:flex;align-items:center;justify-content:space-between;border-bottom:3px solid #0ea5e9"><span style="font-weight:800;font-size:1.25rem">Scanner de Código de Barras</span><button id="pc-scan-x" style="background:rgba(239,68,68,.18);border:2px solid #ef4444;color:#ef4444;border-radius:10px;width:46px;height:46px;font-size:1.2rem;font-weight:900">✕</button></div>';
      var moldura=document.createElement('div');
      moldura.style.cssText='position:relative;flex:1;margin:0 18px;border:3px solid #22c55e;border-radius:18px;overflow:hidden';
      moldura.appendChild(v);
      var mira=document.createElement('div');
      mira.style.cssText='position:absolute;left:7%;right:7%;top:24%;height:52%;pointer-events:none';
      [['top:0;left:0','border-top:5px solid #0ea5e9;border-left:5px solid #0ea5e9;border-top-left-radius:16px'],
       ['top:0;right:0','border-top:5px solid #0ea5e9;border-right:5px solid #0ea5e9;border-top-right-radius:16px'],
       ['bottom:0;left:0','border-bottom:5px solid #0ea5e9;border-left:5px solid #0ea5e9;border-bottom-left-radius:16px'],
       ['bottom:0;right:0','border-bottom:5px solid #0ea5e9;border-right:5px solid #0ea5e9;border-bottom-right-radius:16px']
      ].forEach(function(c){var d=document.createElement('div');
        d.style.cssText='position:absolute;width:52px;height:52px;'+c[0]+';'+c[1];mira.appendChild(d);});
      var linha=document.createElement('div');
      linha.style.cssText='position:absolute;left:4%;right:4%;height:3px;background:#ef4444;border-radius:3px;box-shadow:0 0 12px #ef4444;animation:pc-linha 1.6s ease-in-out infinite alternate';
      if(!document.getElementById('pc-linha-css')){
        var st=document.createElement('style');st.id='pc-linha-css';
        st.textContent='@keyframes pc-linha{from{top:6%}to{top:92%}}';
        document.head.appendChild(st);}
      mira.appendChild(linha);moldura.appendChild(mira);
      pop.appendChild(moldura);
      var instr=document.createElement('div');
      instr.textContent='Posicione o código de barras dentro da área destacada, sobre a linha vermelha';
      instr.style.cssText='color:#e5e7eb;text-align:center;padding:14px 22px 4px;font-size:1.02rem';
      pop.appendChild(instr);
      var botoes=document.createElement('div');
      botoes.style.cssText='display:flex;gap:12px;padding:14px 16px 20px';
      var flash=document.createElement('button');flash.textContent='⚡ Flash';
      flash.style.cssText='flex:1;padding:15px;border:2px solid #0ea5e9;border-radius:12px;background:rgba(14,165,233,.15);color:#38bdf8;font-weight:800;font-size:1rem';
      var ligado=false;
      flash.onclick=function(){ligado=!ligado;
        try{stream.getVideoTracks()[0].applyConstraints({advanced:[{torch:ligado}]});}catch(e){}};
      var fechar=document.createElement('button');fechar.textContent='⏹ Parar';
      fechar.style.cssText='flex:1;padding:15px;border:2px solid #ef4444;border-radius:12px;background:rgba(239,68,68,.15);color:#f87171;font-weight:800;font-size:1rem';
      fechar.onclick=function(){pararCam(stream);};
      botoes.appendChild(flash);botoes.appendChild(fechar);pop.appendChild(botoes);
      var x=pop.querySelector('#pc-scan-x'); if(x)x.onclick=function(){pararCam(stream);};
      el('pc-cam').innerHTML='';el('pc-cam').appendChild(pop);v.play();
      estado.textContent='📷 Aponta para o código de barras…';
      var feito=false;
      function achou(codigo){if(feito)return;feito=true;
        try{var ctx=new (window.AudioContext||window.webkitAudioContext)();
          var o=ctx.createOscillator(),g=ctx.createGain();
          o.frequency.value=1568;o.connect(g);g.connect(ctx.destination);
          g.gain.setValueAtTime(0.25,ctx.currentTime);
          o.start();o.stop(ctx.currentTime+0.18);}catch(e){}
        if(navigator.vibrate)navigator.vibrate(120);
        pararCam(stream);preencherDoCodigo(codigo);}
      if('BarcodeDetector' in window){
        var det=new BarcodeDetector({formats:['ean_13','ean_8','upc_a','upc_e','code_128']});
        var iv=setInterval(function(){
          if(feito){clearInterval(iv);return;}
          det.detect(v).then(function(codes){
            if(codes&&codes.length){clearInterval(iv);achou(codes[0].rawValue);}
          }).catch(function(){});
        },350);
        setTimeout(function(){if(!feito){clearInterval(iv);pararCam(stream);
          estado.textContent='Não li o código. Tenta de novo ou escreve-o.';}},30000);
      }else if(window.Quagga){
        Quagga.init({inputStream:{type:'LiveStream',target:v,
          constraints:{facingMode:'environment'}},
          decoder:{readers:['ean_reader','ean_8_reader','upc_reader','code_128_reader']}},
        function(err){if(err){pararCam(stream);
          estado.textContent='Não consegui abrir o leitor. Escreve o código.';return;}
          Quagga.start();});
        Quagga.onDetected(function(res){
          var code=res&&res.codeResult&&res.codeResult.code;
          if(code){try{Quagga.stop();}catch(e){}achou(code);}
        });
      }else{
        pararCam(stream);
        estado.textContent='Leitor não disponível neste navegador. Escreve o código.';
      }
    })
    .catch(function(){estado.textContent='Sem permissão para a câmara. Escreve o código.';});
  };
  el('pc-codigo').addEventListener('change',function(){
    var c=this.value.trim(); if(c.length>=8) preencherDoCodigo(c);
  });
  el('pc-enviar').onclick=function(){
    var nome=el('pc-nome').value.trim();
    var preco=parseFloat(el('pc-preco').value.replace(',','.'));
    var estado=el('pc-estado');
    if(!nome||!(preco>0)){estado.textContent='⚠️ Escreve o nome do produto e o preço.';return;}
    var registo={nome:nome,marca:el('pc-marca').value.trim(),categoria:el('pc-cat').value,
      mercado:el('pc-mercado').value,preco:preco,cidade:el('pc-cidade').value.trim(),
      pais:el('pc-pais').value,codigoBarras:el('pc-codigo').value.trim(),
      foto:fotoDados||'',estado:'pendente',criadoEm:new Date().toISOString(),origem:'utilizador'};
    estado.textContent='A enviar…';
    fetch(DB+'/sugestoesProdutos.json',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify(registo)})
    .then(function(r){if(!r.ok)throw new Error(r.status);return r.json();})
    .then(function(){
      estado.textContent='✅ Obrigado! Produto enviado para aprovação.';
      setTimeout(function(){modal.classList.remove('aberto');estado.textContent='';},1600);
    })
    .catch(function(){
      try{var k='pcSugestoesPendentes';var a=JSON.parse(localStorage.getItem(k)||'[]');
        a.push(registo);localStorage.setItem(k,JSON.stringify(a));}catch(e){}
      estado.textContent='📴 Sem ligação ao servidor. Guardado no telemóvel para enviar depois.';
    });
  };
})();
