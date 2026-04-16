/* ============================================
   Employee Cards — B-grade Office Theme
   ============================================ */
(function(){
'use strict';

var EMPLOYEES = [
  {
    id:'product', name:'김상품', title:'상품만 보는 집착형',
    face:'\uD83E\uDD29', accent:'product',
    logs:[
      '\uC774\uAC74 \uC0C1\uD488 \uAE30\uC900\uC73C\uB85C \uBD10\uC57C \uD558\uB294\uB370...',
      '\uC0C1\uD488 \uCF54\uB4DC \uD655\uC778 \uC911;;',
      '\uCE74\uD0C8\uB85C\uADF8 \uC5F4\uC5B4\uBCF4\uB294 \uC911...',
      '\uC774 \uC0C1\uD488 \uAD6C\uC870\uAC00 \uC880 \uC774\uC0C1\uD55C\uB370',
      '\uC0C1\uD488\uBCC4 \uBE44\uAD50 \uC644\uB8CC!',
    ],
  },
  {
    id:'policy', name:'\uBC15\uADDC\uC815', title:'\uADDC\uC815\uCDA9',
    face:'\uD83E\uDDD0', accent:'policy',
    logs:[
      '\uADDC\uC815\uC0C1 \uC774\uAC74 \uC774\uB807\uAC8C \uCC98\uB9AC\uD574\uC57C \uD569\uB2C8\uB2E4',
      '\uC57D\uAD00 3\uC870 2\uD56D\uC5D0 \uC758\uD558\uBA74...',
      '\uACE0\uAC1D \uD504\uB85C\uD544 \uD655\uC778 \uC911...',
      '\uACC4\uC57D \uC870\uAC74 \uB300\uC870 \uC911...',
      '\uBD84\uC11D \uACB0\uACFC \uC815\uB9AC \uC644\uB8CC',
    ],
  },
  {
    id:'loss_ratio', name:'\uCD5C\uBE44\uAD00', title:'\uBD80\uC815\uC801\uC778 \uD604\uC2E4\uC8FC\uC758\uC790',
    face:'\uD83D\uDE29', accent:'loss',
    logs:[
      '\uC190\uD574\uC728 \uD130\uC9D1\uB2C8\uB2E4 \uC774\uAC70',
      '\uBD88\uAE38\uD55C \uC608\uAC10\uC774...',
      '\uB370\uC774\uD130\uAC00 \uC88B\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4',
      '\uC5ED\uC2DC\uB098... \uC608\uC0C1\uB300\uB85C \uB098\uC058\uAD70\uC694',
      '\uACB0\uB860: \uC704\uD5D8\uD569\uB2C8\uB2E4',
    ],
  },
  {
    id:'investment', name:'\uC7A5\uD22C\uC790', title:'\uD22C\uC790\uCDA9',
    face:'\uD83E\uDD11', accent:'invest',
    logs:[
      '\uC774 \uB3C8\uC774\uBA74 \uD22C\uC790\uD558\uC8E0?',
      '\uC218\uC775\uB960 \uACC4\uC0B0 \uC911...',
      'NAV \uC2DC\uACC4\uC5F4 \uBD84\uC11D \uC911...',
      '\uD3EC\uD2B8\uD3F4\uB9AC\uC624 \uBE44\uAD50 \uC911...',
      '\uD22C\uC790 \uAD00\uC810\uC73C\uB85C \uC815\uB9AC \uC644\uB8CC',
    ],
  },
  {
    id:'lazy', name:'\uC774\uADC0\uCC2E', title:'\uC77C\uD558\uAE30 \uC2EB\uC740 \uC9C1\uC6D0',
    face:'\uD83D\uDE34', accent:'lazy',
    logs:[
      '\uC544 \uADC0\uCC2E\uC740\uB370...',
      '\uC7A0\uAE50 \uD654\uC7A5\uC2E4 \uC880...',
      '\uCEE4\uD53C \uB9C8\uC2DC\uACE0 \uC62C\uAC8C\uC694',
      '\uBAB0?\uB8E8',
      '\uB370\uC774\uD130\uAC00 \uC788\uAE34 \uC788\uB294\uB370...',
      '\uC544 \uC774\uAC70 \uB0B4 \uD30C\uD2B8 \uC544\uB2CC\uB370',
      '\uB300\uCDA9 \uBD24\uC2B5\uB2C8\uB2E4 \uE349',
      '\u1109\u1173\u11AF\u1105\u1165\u11A8 \uC911...',
    ],
  },
];

var cardEls = {};
var logTimers = {};

function initCards(){
  var grid = document.getElementById('employeeGrid');
  if(!grid) return;
  grid.innerHTML = '';
  cardEls = {};
  clearTimers();

  EMPLOYEES.forEach(function(e, i){
    var card = document.createElement('div');
    card.className = 'emp-card';
    card.setAttribute('data-emp', e.id);
    card.style.animationDelay = (i * 0.1) + 's';

    card.innerHTML =
      '<div class="emp-top">' +
        '<div class="emp-face">' + e.face + '</div>' +
        '<div class="emp-info">' +
          '<div class="emp-name">' + e.name + '</div>' +
          '<div class="emp-title">' + e.title + '</div>' +
        '</div>' +
        '<span class="emp-status st-idle" data-st>\uB300\uAE30</span>' +
      '</div>' +
      '<div class="emp-log" data-log></div>' +
      '<div data-result></div>';

    grid.appendChild(card);
    cardEls[e.id] = {
      card: card,
      face: card.querySelector('.emp-face'),
      status: card.querySelector('[data-st]'),
      log: card.querySelector('[data-log]'),
      result: card.querySelector('[data-result]'),
      config: e,
    };
  });
}

function setAssigned(id){
  var el = cardEls[id]; if(!el) return;
  el.card.className = 'emp-card';
  el.card.setAttribute('data-emp', id);
  el.status.className = 'emp-status st-assigned';
  el.status.textContent = '\uBC30\uC815\uB428';
  addLog(id, '> \uC5C5\uBB34 \uBC1B\uC74C', id === 'lazy' ? 'lazy' : '');
}

function setWorking(id){
  var el = cardEls[id]; if(!el) return;
  el.card.className = 'emp-card active';
  el.card.setAttribute('data-emp', id);

  if(id === 'lazy'){
    el.status.className = 'emp-status st-slacking';
    el.status.textContent = '\uB531\uC9D3\uC911';
  } else {
    el.status.className = 'emp-status st-working';
    el.status.textContent = '\uBD84\uC11D\uC911';
  }
  el.log.innerHTML = '';
  el.result.innerHTML = '';
  startLogs(id);
}

function setDone(id, result){
  var el = cardEls[id]; if(!el) return;
  stopLogs(id);
  el.card.className = 'emp-card done';
  el.card.setAttribute('data-emp', id);
  el.status.className = 'emp-status st-done';
  el.status.textContent = '\uC644\uB8CC';
  addLog(id, '> \uC644\uB8CC!', 'ok');

  var s = (result && result.summary) || '\uC644\uB8CC';
  var h = '<div class="emp-result"><p class="emp-summary">' + esc(s) + '</p>';
  var m = result && (result.key_metrics || result.metrics);
  if(m && m.length){
    h += '<div class="emp-metrics">';
    m.slice(0,3).forEach(function(x){
      var t = typeof x === 'string' ? x : (x.name + ': ' + x.value);
      h += '<span class="emp-metric">' + esc(t) + '</span>';
    });
    h += '</div>';
  }
  h += '</div>';
  el.result.innerHTML = h;
}

function setSkipped(id){
  var el = cardEls[id]; if(!el) return;
  stopLogs(id);
  el.card.className = 'emp-card skip';
  el.card.setAttribute('data-emp', id);
  el.status.className = 'emp-status st-skip';
  el.status.textContent = '\uD328\uC2A4';
  el.log.innerHTML = '<div class="log-ln">> \uC624\uB298\uC740 \uB0B4 \uCC28\uB840 \uC544\uB2D8</div>';
}

function setError(id, msg){
  var el = cardEls[id]; if(!el) return;
  stopLogs(id);
  el.card.className = 'emp-card error';
  el.card.setAttribute('data-emp', id);
  el.status.className = 'emp-status st-error';
  el.status.textContent = '\uC624\uB958';
  el.result.innerHTML = '<span class="emp-summary" style="color:var(--red)">' + esc(msg||'\uC5D0\uB7EC') + '</span>';
}

function resetAll(){
  clearTimers();
  Object.keys(cardEls).forEach(function(id){
    var el = cardEls[id];
    el.card.className = 'emp-card';
    el.card.setAttribute('data-emp', id);
    el.status.className = 'emp-status st-idle';
    el.status.textContent = '\uB300\uAE30';
    el.log.innerHTML = '';
    el.result.innerHTML = '';
  });
}

// -- Logs --
function startLogs(id){
  var el = cardEls[id]; if(!el) return;
  var msgs = el.config.logs.slice();
  var idx = 0;
  var isLazy = id === 'lazy';

  function next(){
    if(idx >= msgs.length){
      if(!isLazy){
        addLog(id, '> \uC815\uB9AC\uD558\uB294 \uC911...', '');
      } else {
        addLog(id, '> zzZ...', 'lazy');
      }
      return;
    }
    addLog(id, msgs[idx], isLazy ? 'lazy' : '');
    idx++;
    var delay = isLazy ? (800 + Math.random() * 1500) : (400 + Math.random() * 500);
    logTimers[id] = setTimeout(next, delay);
  }
  logTimers[id] = setTimeout(next, isLazy ? 1000 : 200);
}

function stopLogs(id){
  if(logTimers[id]){clearTimeout(logTimers[id]);delete logTimers[id]}
}

function clearTimers(){
  Object.keys(logTimers).forEach(function(k){clearTimeout(logTimers[k])});
  logTimers = {};
}

function addLog(id, text, type){
  var el = cardEls[id]; if(!el) return;
  var ln = document.createElement('div');
  ln.className = 'log-ln' + (type === 'ok' ? ' log-ok' : '') + (type === 'lazy' ? ' log-lazy' : '') + (type === 'warn' ? ' log-warn' : '');
  ln.textContent = text;
  el.log.appendChild(ln);
  var all = el.log.querySelectorAll('.log-ln');
  if(all.length > 6 && all[0].parentNode) all[0].parentNode.removeChild(all[0]);
  el.log.scrollTop = el.log.scrollHeight;
}

function esc(s){var d=document.createElement('div');d.appendChild(document.createTextNode(s));return d.innerHTML}

window.BiCards = {
  EMPLOYEES: EMPLOYEES,
  initCards: initCards,
  setAssigned: setAssigned,
  setWorking: setWorking,
  setDone: setDone,
  setSkipped: setSkipped,
  setError: setError,
  resetAll: resetAll,
};
})();
