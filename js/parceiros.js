/* =====================================================================
   PROGRAMA DE PARCEIROS — Eduardo Marinho Corretor
   ---------------------------------------------------------------------
   Link de cada parceiro:  https://eduardomarinhocorretor.com.br/?ref=CODIGO
   (funciona em qualquer página, ex.: /farol-dos-abrolhos/?ref=CODIGO)

   O que este arquivo faz:
   1. Guarda o código do parceiro no celular do visitante por 90 dias.
   2. Em TODA mensagem de WhatsApp que o visitante mandar pelo site,
      acrescenta no final: "🤝 Indicação do parceiro: NOME (CÓDIGO)".
   3. Avisa a planilha do Google (contador) cada vez que alguém entra
      pelo link de um parceiro e quando toca no WhatsApp.
      Nada de nome, telefone ou dado pessoal do visitante é enviado.

   PARA CADASTRAR UM PARCEIRO: acrescente uma linha na lista abaixo,
   no formato  codigo:"Nome do parceiro",  (código sem espaço nem acento).
   Um código que não estiver na lista também funciona: aparece só o código.
   ===================================================================== */
(function(){
  var PARCEIROS = {
    clauves: "Clauves",
    davi: "Davi Catalunia",
    simone: "Simone",
    aldeci: "Aldeci",
    liliam: "Liliam",
    lilian: "Liliam",  // mesmo parceiro (grafia com n)
    teste: "Parceiro de teste"
  };

  /* Endereço da planilha (Google Apps Script). Vazio = contador desligado. */
  var PLANILHA = "https://script.google.com/macros/s/AKfycbyGveWpPeOlyCz1eD5dR0Ag8rRejsfBbFgNabe_7BZBPVnkCUiD4kSWlxWXEYlnGdVtqA/exec";

  var DIAS = 90, CHAVE = "parceiro_ref", VISITANTE = "parceiro_vid";
  var ls = {
    get: function(k){ try{ return localStorage.getItem(k) }catch(e){ return null } },
    set: function(k,v){ try{ localStorage.setItem(k,v) }catch(e){} }
  };
  function limpa(c){ return String(c||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9_-]/g,"").slice(0,40) }
  function idVisitante(){
    var v = ls.get(VISITANTE);
    if(!v){ v = Math.random().toString(36).slice(2,10) + Date.now().toString(36); ls.set(VISITANTE,v) }
    return v;
  }
  function avisa(evento, codigo){
    if(!PLANILHA || !codigo) return;
    var q = "?e="+encodeURIComponent(evento)+"&ref="+encodeURIComponent(codigo)+"&v="+encodeURIComponent(idVisitante())+
            "&p="+encodeURIComponent(location.pathname)+"&l="+encodeURIComponent(document.documentElement.lang||"");
    try{
      if(navigator.sendBeacon && navigator.sendBeacon(PLANILHA+q)) return;
      fetch(PLANILHA+q,{method:"GET",mode:"no-cors",keepalive:true});
    }catch(e){}
  }

  /* 1. Chegou pelo link de um parceiro? */
  var url = new URL(location.href), novo = limpa(url.searchParams.get("ref"));
  if(novo){
    ls.set(CHAVE, JSON.stringify({c:novo, t:Date.now()}));
    avisa("entrada", novo);
    url.searchParams.delete("ref");
    try{ history.replaceState(null, "", url.pathname + (url.search || "") + url.hash) }catch(e){}
  }

  function atual(){
    try{
      var d = JSON.parse(ls.get(CHAVE) || "null");
      if(d && d.c && Date.now() - d.t < DIAS*864e5) return d.c;
    }catch(e){}
    return null;
  }

  /* 2. Marca o parceiro em todas as mensagens de WhatsApp do site */
  function marca(a){
    var c = atual(); if(!c) return;
    var href = a.getAttribute("href") || "";
    if(!/wa\.me\/|api\.whatsapp\.com/.test(href) || href.indexOf("%F0%9F%A4%9D")>=0) return;
    var nome = PARCEIROS[c] ? PARCEIROS[c] + " (" + c.toUpperCase() + ")" : c.toUpperCase();
    var en = (document.documentElement.lang||"").indexOf("en")===0;
    var linha = "\n\n🤝 " + (en ? "Partner referral: " : "Indicação do parceiro: ") + nome;
    var u;
    try{ u = new URL(href, location.href) }catch(e){ return }
    var texto = (u.searchParams.get("text") || "") + linha;
    u.searchParams.delete("text");
    var resto = u.searchParams.toString();
    a.setAttribute("href", u.origin + u.pathname + "?" + (resto ? resto + "&" : "") + "text=" + encodeURIComponent(texto));
    avisa("whatsapp", c);
  }
  /* "captura": roda antes de o link abrir, inclusive nos botões criados pelo mapa de lotes */
  ["click","auxclick"].forEach(function(t){
    document.addEventListener(t, function(e){
      var a = e.target && e.target.closest && e.target.closest("a[href]");
      if(a) marca(a);
    }, true);
  });
})();
