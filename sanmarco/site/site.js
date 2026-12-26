/* Site de exemplo do Pastificio San Marco (S112): menu, conversa animada e botão flutuante. Carrega com defer. */
(function(){var b=document.querySelector('.abre'),p=document.getElementById('painel');if(!b)return;b.addEventListener('click',function(){var a=p.classList.toggle('aberto');b.setAttribute('aria-expanded',a?'true':'false');});p.querySelectorAll('a').forEach(function(x){x.addEventListener('click',function(){p.classList.remove('aberto');b.setAttribute('aria-expanded','false');});});})();
(function(){if(!document.documentElement.classList.contains('anima'))return;var z=document.querySelector('.zap');if(!z)return;var bs=z.querySelectorAll('.bolha');var o=new IntersectionObserver(function(es){if(!es[0].isIntersecting)return;o.disconnect();bs.forEach(function(e,i){setTimeout(function(){e.classList.add('chegou')},250+i*700)});},{threshold:.35});o.observe(z);})();
/* Botão flutuante do WhatsApp que trava no rodapé: marca da Ativaleads (Operador, 26/11/2026).
   Comportamento do site da Labate (S48): quando a vaga do rodapé sobe até a altura do flutuante, ele some e fica o do rodapé,
   que rola com a página; subindo, o flutuante volta. Na troca o botão desliza do centro de um até o centro do outro
   (sem deslize com "reduzir movimento"). Sem script os dois aparecem.

   Esta versão NÃO mede a página ao carregar: usa IntersectionObserver. A primeira (leitura de getBoundingClientRect no
   carregamento e a cada mudança de tamanho do corpo) tirou 1 ponto de desempenho do PageSpeed da Martinelli no celular
   ("reflow forçado"), medido em 26/11/2026.

   Para usar: troque FLUTUA e VAGA pelas classes do site (ex.: 'flutua' e 'rodape-vaga'). As classes de estado são
   FLUTUA + '--parado' e VAGA + '--espera', as duas com visibility:hidden no CSS. */
(function () {
  var F = 'flutua', V = 'rodape-vaga';
  var f = document.querySelector('.' + F), v = document.querySelector('.' + V);
  if (!f || !v || !('IntersectionObserver' in window)) return;
  var calmo = matchMedia('(prefers-reduced-motion: reduce)'), primeira = true, obs = null, pend = false;
  // A página abre no topo: flutuante à vista e vaga à espera, sem medir nada.
  v.classList.add(V + '--espera');
  function desliza(parado) {
    if (calmo.matches) return;
    var de = parado ? f : v, para = parado ? v : f, a = de.getBoundingClientRect(), b = para.getBoundingClientRect();
    var dx = (a.left + a.right) / 2 - (b.left + b.right) / 2;
    if (Math.abs(dx) < 1) return;
    para.style.transition = 'none'; para.style.transform = 'translateX(' + dx + 'px)';
    void para.offsetWidth;
    para.style.transition = 'transform .28s ease'; para.style.transform = '';
    setTimeout(function () { para.style.transition = ''; }, 300);
  }
  function troca(parado) {
    var antes = !v.classList.contains(V + '--espera');
    if (parado !== antes && !primeira) desliza(parado);
    f.classList.toggle(F + '--parado', parado);
    v.classList.toggle(V + '--espera', !parado);
    primeira = false;
  }
  function arma() {
    pend = false;
    if (obs) obs.disconnect();
    var cs = getComputedStyle(f);
    if (cs.display === 'none') { f.classList.remove(F + '--parado'); v.classList.remove(V + '--espera'); return; }
    // A linha de troca é o topo do flutuante: a janela de observação termina ali.
    var linha = Math.round(parseFloat(cs.bottom) + f.offsetHeight);
    obs = new IntersectionObserver(function (es) {
      var e = es[es.length - 1];
      troca(e.boundingClientRect.top <= e.rootBounds.bottom + 0.5);
    }, { rootMargin: '0px 0px -' + linha + 'px 0px', threshold: [0, 1] });
    obs.observe(v);
  }
  function pede() { if (!pend) { pend = true; requestAnimationFrame(arma); } }
  // Arma só depois que a página carregou e o navegador ficou livre; reavalia quando a largura muda (celular × computador).
  function depois() { (window.requestIdleCallback || function (fn) { setTimeout(fn, 200); })(arma); }
  if (document.readyState === 'complete') depois(); else addEventListener('load', depois);
  addEventListener('resize', pede);
})();
