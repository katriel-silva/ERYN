/* ════════════════════════════════════════
   ERYN — Consultoria & Tecnologia
   scripts.js

   Índice:
   1. Preferência de "reduzir movimento"
   2. Animação de entrada ao rolar (reveal)
   3. Rolagem: botão do WhatsApp e linha do "Como funciona"
   3b. Mini animações dos serviços (só rodam quando visíveis)
   4. Perguntas frequentes (accordion)
   5. Celular demonstrativo do hero (conversas animadas)
   6. Horizonte do topo (brilho e vitrine reagem à rolagem)
════════════════════════════════════════ */


/* ──────────────────────────────────────
   1. REDUZIR MOVIMENTO
   Se a pessoa ativou essa opção no celular/computador,
   as animações ficam desligadas (o CSS também respeita isso).
────────────────────────────────────── */
var semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;


/* ──────────────────────────────────────
   2. REVEAL — aparecer ao rolar
   Cada .reveal começa invisível (CSS) e ganha .visible
   quando entra na tela. Irmãos dentro do mesmo pai entram
   em sequência (--atraso), em vez de todos de uma vez.
────────────────────────────────────── */
(function () {
  var itens = document.querySelectorAll('.reveal');

  // Calcula o atraso de cada item pela posição entre os irmãos .reveal
  itens.forEach(function (el) {
    var irmaos = Array.prototype.filter.call(el.parentElement.children, function (c) {
      return c.classList.contains('reveal');
    });
    var i = irmaos.indexOf(el);
    el.style.setProperty('--atraso', Math.min(i * 0.08, 0.4) + 's');
  });

  // Navegador antigo sem IntersectionObserver: mostra tudo
  if (!('IntersectionObserver' in window) || semMovimento) {
    itens.forEach(function (el) { el.classList.add('visible'); });
    return;
  }

  var observador = new IntersectionObserver(function (entradas) {
    entradas.forEach(function (entrada) {
      if (!entrada.isIntersecting) return;
      entrada.target.classList.add('visible');
      observador.unobserve(entrada.target);   // anima uma vez só
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  itens.forEach(function (el) { observador.observe(el); });
}());


/* ──────────────────────────────────────
   3. COISAS QUE DEPENDEM DA ROLAGEM
   Tudo roda dentro de um requestAnimationFrame para não pesar:
   a) Botão do WhatsApp: aparece depois que sai do topo
   b) "Como funciona": a linha verde cresce e os números acendem
────────────────────────────────────── */
(function () {
  var hero      = document.getElementById('inicio');
  var waBotao   = document.querySelector('.wa-float');
  var passos    = document.getElementById('passos');
  var listaPassos = passos ? passos.querySelectorAll('.passo') : [];
  var agendado  = false;

  function atualizar() {
    agendado = false;
    var alturaTela = window.innerHeight;

    // a) Botão flutuante: aparece quando 60% do hero já passou
    if (waBotao && hero) {
      waBotao.classList.toggle('show', window.scrollY > hero.offsetHeight * 0.6);
    }

    // b) Linha do tempo: progresso de 0 a 1 conforme a lista passa
    //    pela "linha de leitura" (60% da altura da tela)
    if (passos) {
      var linhaLeitura = alturaTela * 0.6;
      var r = passos.getBoundingClientRect();
      var p = (linhaLeitura - r.top) / r.height;
      p = Math.max(0, Math.min(1, p));
      passos.style.setProperty('--progresso', p.toFixed(3));

      // Cada número acende quando o seu centro cruza a linha de leitura
      listaPassos.forEach(function (passo) {
        var n = passo.querySelector('.passo-n').getBoundingClientRect();
        passo.classList.toggle('ativo', n.top + n.height / 2 < linhaLeitura);
      });
    }
  }

  function agendar() {
    if (agendado) return;
    agendado = true;
    window.requestAnimationFrame(atualizar);
  }

  window.addEventListener('scroll', agendar, { passive: true });
  window.addEventListener('resize', agendar);
  atualizar();
}());


/* ──────────────────────────────────────
   3b. MINI ANIMAÇÕES DOS SERVIÇOS
   Cada cartão (.bx) ganha .ativo enquanto está visível na tela.
   O CSS só deixa as animações rodarem com .ativo, então elas
   não gastam bateria quando ninguém está vendo.
────────────────────────────────────── */
(function () {
  var cartoes = document.querySelectorAll('.bx');
  if (!cartoes.length || semMovimento) return;

  if (!('IntersectionObserver' in window)) {
    cartoes.forEach(function (c) { c.classList.add('ativo'); });
    return;
  }

  var vigia = new IntersectionObserver(function (entradas) {
    entradas.forEach(function (e) {
      e.target.classList.toggle('ativo', e.isIntersecting);
    });
  }, { threshold: 0.25 });

  cartoes.forEach(function (c) { vigia.observe(c); });
}());


/* ──────────────────────────────────────
   4. PERGUNTAS FREQUENTES
   Clique abre a resposta (classe .open → CSS anima a altura)
   e fecha a que estava aberta. aria-expanded informa leitores de tela.
────────────────────────────────────── */
(function () {
  var botoes = document.querySelectorAll('.faq-btn');

  botoes.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var resposta   = document.getElementById(btn.getAttribute('aria-controls'));
      var estavaAberta = btn.getAttribute('aria-expanded') === 'true';

      // Fecha todas
      botoes.forEach(function (b) {
        b.setAttribute('aria-expanded', 'false');
        document.getElementById(b.getAttribute('aria-controls')).classList.remove('open');
      });

      // Abre a clicada (se estava fechada)
      if (!estavaAberta) {
        btn.setAttribute('aria-expanded', 'true');
        resposta.classList.add('open');
      }
    });
  });
}());


/* ──────────────────────────────────────
   5. CELULAR DEMONSTRATIVO
   Mostra, mensagem por mensagem, como seria o atendimento
   automático em três tipos de negócio. São EXEMPLOS fictícios.

   Para editar um exemplo, mexa no objeto CENAS abaixo:
     de:    'cliente' (balão da esquerda) ou 'negocio' (da direita)
     texto: o que está escrito no balão
     card:  opcional, um cartãozinho dentro do balão { titulo, sub }
     hora:  horário que aparece no canto do balão
────────────────────────────────────── */
(function () {
  var CENAS = {
    barbearia: {
      inicial: 'B',
      nome: 'Barbearia',
      aviso: 'Novo agendamento: amanhã, 15h30',
      msgs: [
        { de: 'cliente', texto: 'Oi! Tem horário amanhã à tarde?', hora: '19:42' },
        { de: 'negocio', texto: 'Oi! Amanhã tenho 14h, 15h30 e 17h. Qual fica melhor pra você?', hora: '19:42' },
        { de: 'cliente', texto: '15h30, pode ser', hora: '19:43' },
        { de: 'negocio', texto: 'Fechado: corte amanhã às 15h30. Te mando um lembrete uma hora antes.', hora: '19:43' }
      ]
    },
    loja: {
      inicial: 'L',
      nome: 'Loja',
      aviso: 'Novo pedido recebido pelo catálogo',
      msgs: [
        { de: 'cliente', card: { titulo: 'Pedido pelo catálogo', sub: 'Conjunto moletom, tamanho 4' }, texto: 'Quero esse!', hora: '10:15' },
        { de: 'negocio', texto: 'Ótima escolha! O tamanho 4 está em pronta entrega. Pode confirmar o endereço?', hora: '10:15' },
        { de: 'cliente', texto: 'Rua das Palmeiras, 120', hora: '10:16' },
        { de: 'negocio', texto: 'Anotado! Seu pedido já foi separado.', hora: '10:16' }
      ]
    },
    restaurante: {
      inicial: 'R',
      nome: 'Restaurante',
      aviso: 'Respondido às 23h, sem ninguém online',
      msgs: [
        { de: 'cliente', texto: 'Vocês abrem domingo?', hora: '23:10' },
        { de: 'negocio', texto: 'Abrimos sim! Domingo, das 11h às 14h30. Quer ver o cardápio?', hora: '23:10' },
        { de: 'cliente', texto: 'Quero', hora: '23:11' },
        { de: 'negocio', card: { titulo: 'Cardápio de domingo', sub: 'Toque para abrir' }, texto: 'Também dá pra fazer o pedido por lá.', hora: '23:11' }
      ]
    },
    empresa: {
      inicial: 'D',
      nome: 'Distribuidora',
      aviso: 'Consulta resolvida sem ocupar a equipe',
      msgs: [
        { de: 'cliente', texto: 'Bom dia! Qual o status do pedido 4821?', hora: '08:31' },
        { de: 'negocio', texto: 'Bom dia! O pedido 4821 foi faturado hoje às 8h e sai para entrega amanhã cedo.', hora: '08:31' },
        { de: 'cliente', texto: 'Consegue me mandar a nota?', hora: '08:32' },
        { de: 'negocio', card: { titulo: 'Nota fiscal 4821.pdf', sub: 'Documento, 1 página' }, texto: 'Aqui está. Qualquer coisa é só chamar.', hora: '08:32' }
      ]
    }
  };
  var ORDEM = ['barbearia', 'loja', 'restaurante', 'empresa'];

  var chat     = document.getElementById('demo-chat');
  var nomeEl   = document.getElementById('demo-nome');
  var avEl     = document.getElementById('demo-av');
  var toast    = document.getElementById('demo-toast');
  var toastTxt = document.getElementById('demo-toast-txt');
  var abas     = document.querySelectorAll('.demo-tab');
  if (!chat) return;

  var rodada = 0;          // muda a cada troca de cena; cancela timers antigos
  var automatico = true;   // passa sozinho de cena até a pessoa clicar numa aba
  var atual = 0;

  // Espera X milissegundos, mas "desiste" se a cena mudou no meio
  function esperar(ms, minhaRodada) {
    return new Promise(function (resolve, reject) {
      setTimeout(function () {
        if (minhaRodada !== rodada) reject('cancelado');
        else resolve();
      }, ms);
    });
  }

  // Monta um balão de mensagem (textContent evita injetar HTML)
  function criarBalao(m) {
    var el = document.createElement('div');
    el.className = 'msg ' + (m.de === 'cliente' ? 'msg-cliente' : 'msg-negocio');

    if (m.card) {
      var card = document.createElement('span');
      card.className = 'msg-card';
      var b = document.createElement('b');
      b.textContent = m.card.titulo;
      card.appendChild(b);
      card.appendChild(document.createTextNode(m.card.sub));
      el.appendChild(card);
    }

    el.appendChild(document.createTextNode(m.texto));

    var hora = document.createElement('span');
    hora.className = 'msg-hora';
    hora.textContent = m.hora;
    el.appendChild(hora);
    return el;
  }

  // "Digitando..." com três pontinhos
  function criarDigitando(de) {
    var el = document.createElement('div');
    el.className = 'typing' + (de === 'cliente' ? ' cliente' : '');
    el.innerHTML = '<i></i><i></i><i></i>';
    return el;
  }

  // Atualiza cabeçalho e abas para a cena escolhida
  function prepararCena(chave) {
    var cena = CENAS[chave];
    nomeEl.textContent = cena.nome;
    avEl.textContent = cena.inicial;
    toastTxt.textContent = cena.aviso;
    toast.classList.remove('show');
    chat.innerHTML = '';
    abas.forEach(function (aba) {
      aba.setAttribute('aria-selected', aba.dataset.cena === chave ? 'true' : 'false');
      aba.tabIndex = aba.dataset.cena === chave ? 0 : -1;
    });
  }

  // Toca a cena: mensagem por mensagem, depois o aviso no topo
  function tocar(indice) {
    rodada++;
    var minhaRodada = rodada;
    atual = indice;
    var chave = ORDEM[indice];
    var cena = CENAS[chave];
    prepararCena(chave);

    // Sem animação: mostra a conversa inteira de uma vez
    if (semMovimento) {
      cena.msgs.forEach(function (m) { chat.appendChild(criarBalao(m)); });
      toast.classList.add('show');
      return;
    }

    var passo = esperar(500, minhaRodada);

    cena.msgs.forEach(function (m) {
      passo = passo.then(function () {
        var digitando = criarDigitando(m.de);
        chat.appendChild(digitando);
        // O "negócio" responde rápido; o cliente leva um pouco mais
        return esperar(m.de === 'negocio' ? 1100 : 900, minhaRodada).then(function () {
          digitando.remove();
          chat.appendChild(criarBalao(m));
          return esperar(m.de === 'negocio' ? 1300 : 700, minhaRodada);
        }, function (motivo) {
          digitando.remove();
          throw motivo;
        });
      });
    });

    passo
      .then(function () {
        toast.classList.add('show');
        return esperar(4500, minhaRodada);
      })
      .then(function () {
        // Passa para a próxima cena só se a pessoa não escolheu uma
        if (automatico) tocar((atual + 1) % ORDEM.length);
      })
      .catch(function () { /* cena trocada no meio: ignora */ });
  }

  // Clique nas abas: escolhe a cena e para a troca automática
  abas.forEach(function (aba, i) {
    aba.addEventListener('click', function () {
      automatico = false;
      tocar(ORDEM.indexOf(aba.dataset.cena));
    });

    // Setas do teclado navegam entre as abas
    aba.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var prox = (i + (e.key === 'ArrowRight' ? 1 : -1) + abas.length) % abas.length;
      abas[prox].focus();
      abas[prox].click();
    });
  });

  tocar(0);
}());


/* ──────────────────────────────────────
   6. HORIZONTE DO TOPO
   Enquanto a pessoa rola o topo, --nascer vai de 0 a 1:
   o brilho do horizonte aumenta e a vitrine (painel + celular)
   sobe um pouquinho, como se estivesse "nascendo".
────────────────────────────────────── */
(function () {
  var hero = document.getElementById('inicio');
  if (!hero || semMovimento) return;
  var agendado = false;

  function atualizar() {
    agendado = false;
    var p = window.scrollY / (hero.offsetHeight * 0.6);
    p = Math.max(0, Math.min(1, p));
    hero.style.setProperty('--nascer', p.toFixed(3));
  }

  window.addEventListener('scroll', function () {
    if (agendado) return;
    agendado = true;
    window.requestAnimationFrame(atualizar);
  }, { passive: true });
  atualizar();
}());
