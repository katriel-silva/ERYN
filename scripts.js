/* ════════════════════════════════════════
   ERYN — Consultoria & Tecnologia
   scripts.js

   Índice:
   1. Preferência de "reduzir movimento"
   2. Animação de entrada ao rolar (reveal)
   3. Rolagem: botão do WhatsApp e linha do "Como funciona"
   3b. Mini animações dos serviços (só rodam quando visíveis)
   4. Perguntas frequentes (accordion)
   5. Vitrine do hero: painel + celular trocam juntos por exemplo
   6. Horizonte do topo (brilho e vitrine reagem à rolagem)
   7. Formulário de contato (abre o WhatsApp com a mensagem pronta)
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
   5. VITRINE DO HERO (PAINEL + CELULAR)
   Cada aba (Barbearia, Loja, Restaurante, Empresa) é uma "cena".
   Ao trocar de cena, mudam JUNTOS:
     - o painel do computador (menu, números, lista e gráfico)
     - a conversa do celular, mensagem por mensagem
   São EXEMPLOS fictícios, não clientes reais.

   Para editar um exemplo, mexa no objeto CENAS abaixo.
   Conversa (msgs):
     de:    'cliente' (balão da esquerda) ou 'negocio' (da direita)
     texto: o que está escrito no balão
     card:  opcional, um cartãozinho dentro do balão { titulo, sub }
     hora:  horário que aparece no canto do balão
   Painel (painel):
     menu:    itens do menu lateral (o primeiro fica marcado)
     ola:     frase de boas-vindas
     cards:   três números { rotulo, numero, sub } (o primeiro é o verde escuro)
     lista:   { titulo, linhas: [hora/código, texto, situação, ok?] }
              ok = true → selo verde; false → selo bege (pendente)
     grafico: { titulo, barras: alturas em %, hoje: posição da barra escura }
────────────────────────────────────── */
(function () {
  var CENAS = {
    barbearia: {
      inicial: 'B',
      nome: 'Barbearia',
      aviso: 'Novo agendamento: amanhã, 15h30',
      painel: {
        menu: ['Início', 'Agenda', 'Clientes', 'Serviços', 'Mensagens'],
        ola: 'Boa noite! Aqui está o resumo de hoje.',
        cards: [
          { rotulo: 'Agendamentos hoje', numero: '12', sub: '3 novos desde ontem' },
          { rotulo: 'Respondidas sozinhas', numero: '38', sub: 'fora do horário: 9' },
          { rotulo: 'Lembretes enviados', numero: '11', sub: 'nenhuma falta hoje' }
        ],
        lista: {
          titulo: 'Próximos horários',
          linhas: [
            ['14:00', 'Corte e barba', 'confirmado', true],
            ['15:30', 'Corte', 'confirmado', true],
            ['16:00', 'Sobrancelha', 'aguardando', false]
          ]
        },
        grafico: { titulo: 'Agendamentos na semana', barras: [45, 62, 54, 78, 70, 92, 36], hoje: 5 }
      },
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
      painel: {
        menu: ['Início', 'Pedidos', 'Catálogo', 'Estoque', 'Clientes'],
        ola: 'Bom dia! Aqui está o resumo de hoje.',
        cards: [
          { rotulo: 'Pedidos pelo catálogo', numero: '7', sub: '2 chegaram agora' },
          { rotulo: 'Respondidas sozinhas', numero: '26', sub: 'fora do horário: 6' },
          { rotulo: 'Para separar', numero: '3', sub: '1 para retirada' }
        ],
        lista: {
          titulo: 'Últimos pedidos',
          linhas: [
            ['#312', 'Conjunto moletom', 'separado', true],
            ['#311', 'Vestido floral', 'enviado', true],
            ['#310', 'Body manga longa', 'a pagar', false]
          ]
        },
        grafico: { titulo: 'Vendas na semana', barras: [38, 52, 47, 60, 84, 96, 58], hoje: 4 }
      },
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
      painel: {
        menu: ['Início', 'Pedidos', 'Cardápio', 'Reservas', 'Mensagens'],
        ola: 'Boa noite! Veja como foi o dia.',
        cards: [
          { rotulo: 'Respondidas sozinhas', numero: '54', sub: 'depois das 22h: 11' },
          { rotulo: 'Pedidos hoje', numero: '23', sub: '8 pelo cardápio online' },
          { rotulo: 'Reservas domingo', numero: '6', sub: '2 novas hoje' }
        ],
        lista: {
          titulo: 'Pedidos de hoje',
          linhas: [
            ['11:42', 'Marmita média (2x)', 'entregue', true],
            ['12:05', 'Feijoada completa', 'entregue', true],
            ['19:30', 'Executivo frango', 'preparando', false]
          ]
        },
        grafico: { titulo: 'Pedidos na semana', barras: [30, 44, 50, 58, 72, 100, 88], hoje: 3 }
      },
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
      painel: {
        menu: ['Início', 'Pedidos', 'Financeiro', 'Equipe', 'Relatórios'],
        ola: 'Bom dia! Aqui está a operação de hoje.',
        cards: [
          { rotulo: 'Consultas automáticas', numero: '112', sub: '6h da equipe livres' },
          { rotulo: 'Pedidos faturados', numero: '37', sub: '5 desde ontem' },
          { rotulo: 'Notas enviadas', numero: '29', sub: 'direto no WhatsApp' }
        ],
        lista: {
          titulo: 'Pedidos em andamento',
          linhas: [
            ['4821', 'Sai amanhã cedo', 'faturado', true],
            ['4818', 'Entrega até 17h', 'em rota', true],
            ['4815', 'No estoque', 'separando', false]
          ]
        },
        grafico: { titulo: 'Pedidos na semana', barras: [66, 74, 70, 82, 90, 40, 18], hoje: 4 }
      },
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

  // Partes do painel do computador (podem não existir em versões antigas do HTML)
  var pmLogo   = document.getElementById('pm-logo');
  var pmMenu   = document.getElementById('pm-menu');
  var pmMain   = document.getElementById('pm-main');
  var pmOla    = document.getElementById('pm-ola');
  var pmCards  = document.getElementById('pm-cards');
  var pmListaT = document.getElementById('pm-lista-titulo');
  var pmLista  = document.getElementById('pm-lista');
  var pmGrafT  = document.getElementById('pm-grafico-titulo');
  var pmGraf   = document.getElementById('pm-grafico');
  var primeiraVez = true;   // na 1ª vez as barras esperam a vitrine aparecer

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

  // Cria um elemento com classe e texto (textContent evita injetar HTML)
  function el(tag, classe, texto) {
    var e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto !== undefined) e.textContent = texto;
    return e;
  }

  // Monta o painel do computador com os dados da cena
  function montarPainel(cena) {
    var p = cena.painel;
    if (!p || !pmMain) return;

    // Logo do painel = nome do negócio (o mesmo do celular)
    pmLogo.textContent = cena.nome;

    // Menu lateral: o primeiro item fica marcado
    pmMenu.innerHTML = '';
    p.menu.forEach(function (item, i) {
      pmMenu.appendChild(el('span', 'pm-item' + (i === 0 ? ' ativo' : ''), item));
    });

    pmOla.textContent = p.ola;

    // Três números; o primeiro é o cartão verde escuro
    pmCards.innerHTML = '';
    p.cards.forEach(function (c, i) {
      var card = el('div', 'pm-card' + (i === 0 ? ' pm-card-destaque' : ''));
      card.appendChild(el('small', '', c.rotulo));
      card.appendChild(el('strong', '', c.numero));
      card.appendChild(el('em', '', c.sub));
      pmCards.appendChild(card);
    });

    // Lista (horários, pedidos...) com o selo de situação
    pmListaT.textContent = p.lista.titulo;
    pmLista.innerHTML = '';
    p.lista.linhas.forEach(function (l) {
      var linha = el('div', 'pm-linha');
      linha.appendChild(el('span', '', l[0]));
      linha.appendChild(document.createTextNode(l[1]));
      linha.appendChild(el('i', l[3] ? 'ok' : '', l[2]));
      pmLista.appendChild(linha);
    });

    // Gráfico: barras novas para a animação de "crescer" rodar de novo
    pmGrafT.textContent = p.grafico.titulo;
    pmGraf.innerHTML = '';
    var atrasoBase = primeiraVez ? 1.0 : 0.15;   // segundos
    p.grafico.barras.forEach(function (h, i) {
      var barra = el('span', i === p.grafico.hoje ? 'hoje' : '');
      barra.style.setProperty('--h', h + '%');
      barra.style.animationDelay = (atrasoBase + i * 0.06) + 's';
      pmGraf.appendChild(barra);
    });

    // Troca suave: some e reaparece (menos na primeira vez)
    if (!primeiraVez && !semMovimento) {
      pmMain.classList.remove('trocando');
      void pmMain.offsetWidth;          // força o navegador a reiniciar a animação
      pmMain.classList.add('trocando');
    }
    primeiraVez = false;
  }

  // Atualiza cabeçalho, painel e abas para a cena escolhida
  function prepararCena(chave) {
    var cena = CENAS[chave];
    montarPainel(cena);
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


/* ──────────────────────────────────────
   7. FORMULÁRIO DE CONTATO
   O site não tem servidor, então o formulário não "envia" nada.
   Ele junta as respostas numa frase e abre o WhatsApp da Eryn
   com essa mensagem já escrita: a pessoa só aperta enviar.
────────────────────────────────────── */
(function () {
  var form = document.getElementById('form-contato');
  if (!form) return;

  var WHATSAPP = '5546988224523';   // número da Eryn (55 + DDD + número)
  var nome    = document.getElementById('f-nome');
  var negocio = document.getElementById('f-negocio');
  var precisa = document.getElementById('f-precisa');
  var erro    = document.getElementById('f-erro');

  // Marca o campo como válido/inválido (o CSS pinta a borda de vermelho)
  function marcar(campo) {
    var vazio = campo.value.trim() === '';
    campo.setAttribute('aria-invalid', vazio ? 'true' : 'false');
    return !vazio;
  }

  // Ao digitar, tira o vermelho do campo
  [nome, negocio].forEach(function (campo) {
    campo.addEventListener('input', function () {
      if (campo.value.trim() !== '') campo.setAttribute('aria-invalid', 'false');
    });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();   // impede o navegador de recarregar a página

    // Os dois campos de texto são obrigatórios
    var ok = marcar(nome) & marcar(negocio);   // & (e não &&) para marcar os dois
    erro.hidden = !!ok;
    if (!ok) {
      (nome.value.trim() === '' ? nome : negocio).focus();
      return;
    }

    var texto = 'Oi! Sou ' + nome.value.trim() +
                ', do(a) ' + negocio.value.trim() +
                '. Tenho interesse em: ' + precisa.value + '.';

    // encodeURIComponent transforma espaços e acentos num formato que cabe no link
    var link = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(texto);

    // Abre numa aba nova; se o navegador bloquear, abre na mesma aba.
    // (Não usamos a opção 'noopener' aqui porque com ela o window.open
    //  sempre devolve null e a gente não saberia se a aba abriu.)
    var aba = window.open(link, '_blank');
    if (aba) aba.opener = null;          // a aba nova não controla esta página
    else window.location.href = link;
  });
}());
