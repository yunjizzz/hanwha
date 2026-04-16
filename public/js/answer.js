/* ============================================
   Answer Rendering — 인력사무소 Theme
   ============================================ */
(function(){
'use strict';

var NAMES = {
  product: '\uAE40\uC0C1\uD488',
  policy: '\uBC15\uADDC\uC815',
  loss_ratio: '\uCD5C\uBE44\uAD00',
  investment: '\uC7A5\uD22C\uC790',
  lazy: '\uC774\uADC0\uCC2E',
};

function renderAnswer(data){
  var section = document.getElementById('bossResult');
  var body = document.getElementById('answerBody');
  var badge = document.getElementById('confidenceBadge');
  if(!section || !body || !badge) return;

  section.classList.remove('hidden');

  var md = (data && data.answer) || '';
  if(typeof marked !== 'undefined' && marked.parse){
    body.innerHTML = marked.parse(md);
  } else {
    body.innerHTML = '<p>' + esc(md) + '</p>';
  }

  var c = (data && data.confidence) ? data.confidence.toLowerCase() : 'medium';
  var labels = { high:'\u2B50 \uB192\uC74C', medium:'\uD83D\uDCA1 \uBCF4\uD1B5', low:'\u26A0\uFE0F \uB0AE\uC74C' };
  badge.textContent = '\uC2E0\uB8B0\uB3C4: ' + (labels[c] || c);
  badge.className = 'conf-badge conf-' + c;
}

function renderCitations(cits){
  var section = document.getElementById('citationsSection');
  var list = document.getElementById('citationsList');
  if(!section || !list) return;
  if(!cits || !cits.length){ section.style.display = 'none'; return; }

  section.style.display = 'block';
  list.innerHTML = '';

  cits.forEach(function(c){
    var row = document.createElement('div');
    row.className = 'cit-row';

    var src = c.researcher ? (NAMES[c.researcher] || c.researcher) : (c.source || 'Source');
    var d = c.data_rows || c.data || c.relevant_rows || [];
    var ds = typeof d === 'string' ? d : JSON.stringify(d, null, 2);

    row.innerHTML =
      '<div class="cit-header">' +
        '<span class="cit-source">' + esc(src) + '</span>' +
        '<span class="cit-toggle">\u25BC</span>' +
      '</div>' +
      '<div class="cit-detail"><pre class="cit-data">' + esc(ds) + '</pre></div>';

    row.addEventListener('click', function(){ row.classList.toggle('expanded'); });
    list.appendChild(row);
  });
}

function showRefused(reason){
  var s = document.getElementById('refusedResult');
  var r = document.getElementById('refusedReason');
  if(!s || !r) return;
  s.classList.remove('hidden');
  r.textContent = reason;
}

function hideRefused(){
  var s = document.getElementById('refusedResult');
  if(s) s.classList.add('hidden');
}

function hideAnswer(){
  var s = document.getElementById('bossResult');
  if(s) s.classList.add('hidden');
  var c = document.getElementById('citationsSection');
  if(c) c.style.display = 'none';
}

function esc(s){var d=document.createElement('div');d.appendChild(document.createTextNode(s));return d.innerHTML}

window.BiAnswer = {
  renderAnswer: renderAnswer,
  renderCitations: renderCitations,
  showRefused: showRefused,
  hideRefused: hideRefused,
  hideAnswer: hideAnswer,
};
})();
