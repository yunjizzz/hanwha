/* ============================================
   Main App — AI 인력사무소
   ============================================ */
(function(){
'use strict';

var input = document.getElementById('questionInput');
var submitBtn = document.getElementById('submitBtn');
var btnText = submitBtn.querySelector('.btn-text');
var btnLoader = submitBtn.querySelector('.btn-loader');
var bossBubble = document.getElementById('bossBubble');
var progressSection = document.getElementById('progressSection');
var progressFill = document.getElementById('progressFill');
var progressMsg = document.getElementById('progressMsg');
var bossResult = document.getElementById('bossResult');
var refusedResult = document.getElementById('refusedResult');
var retryArea = document.getElementById('retryArea');
var retryBtn = document.getElementById('retryBtn');
var errorToast = document.getElementById('errorToast');
var errorMessage = document.getElementById('errorMessage');

var isLoading = false;

var BOSS_LINES = {
  idle: '\uBB50 \uC54C\uACE0 \uC2F6\uC740 \uAC70 \uC788\uC73C\uBA74 \uB9D0\uD574\uBD10. \uC9C1\uC6D0\uB4E4 \uC2DC\uD0AC\uAC8C.',
  planning: '\uC624\uCF00\uC774 \uC811\uC218. \uC5B4\uB514 \uBCF4\uC790...',
  routing: '\uC57C \uB108\uB124 \uC77C\uD574\uB77C.',
  researching: '\uBE68\uB9AC\uBE68\uB9AC... \uBB50\uAC00 \uC774\uB807\uAC8C \uB290\uB824',
  synthesizing: '\uADF8\uB798 \uC9DC\uC9D1\uAE30\uD574\uBCFC\uAC8C...',
  complete: '\uC815\uB9AC\uD558\uBA74 \uC774\uAC70\uB2E4.',
  refused: '\uADF8\uAC74 \uC880... \uB2E4\uB978 \uAC70 \uBB3C\uC5B4\uBD10.',
  error: '\uC57C \uB204\uAC00 \uC11C\uBC84 \uB9DD\uAC00\uB728\uB838\uC5B4',
};

// Init
BiCards.initCards();

// Events
submitBtn.addEventListener('click', handleSubmit);
input.addEventListener('keydown', function(e){
  if(e.key === 'Enter' && !e.shiftKey){ e.preventDefault(); handleSubmit(); }
});

document.querySelectorAll('.sample').forEach(function(s){
  s.addEventListener('click', function(){
    input.value = s.getAttribute('data-question');
    input.focus();
    setTimeout(handleSubmit, 100);
  });
});

retryBtn.addEventListener('click', function(){
  resetUI();
  input.value = '';
  input.focus();
});

async function handleSubmit(){
  var q = input.value.trim();
  if(!q || isLoading) return;

  setLoading(true);
  resetUI();
  setBoss('planning');
  showProgress();
  updateProgress(0, '\uB300\uBE75\uC774 \uC9C8\uBB38\uC744 \uC77D\uC5B4\uBCF4\uB294 \uC911...');
  BiCards.initCards();

  // Stagger assignment
  var ids = BiCards.EMPLOYEES.map(function(e){return e.id});
  ids.forEach(function(id, i){
    setTimeout(function(){ BiCards.setAssigned(id); }, 400 + i * 150);
  });

  try {
    await BiAPI.streamQuery(q, {
      status: function(d){
        updateProgress(d.progress || 0, d.message || '');
        if(d.phase === 'routing') setBoss('routing');
        else if(d.phase === 'researching') setBoss('researching');
        else if(d.phase === 'synthesizing') setBoss('synthesizing');
      },

      plan: function(){},

      refused: function(d){
        setBoss('refused');
        BiAnswer.showRefused(d.reason || BOSS_LINES.refused);
        showRetry();
      },

      researcher_start: function(d){
        setTimeout(function(){ BiCards.setWorking(d.name); }, 200);
      },

      researcher_skip: function(d){
        setTimeout(function(){ BiCards.setSkipped(d.name); }, 300);
      },

      researcher_done: function(d){
        BiCards.setDone(d.name, d.result);
      },

      researcher_error: function(d){
        BiCards.setError(d.name, d.error);
      },

      editor_start: function(){
        setBoss('synthesizing');
      },

      editor_done: function(d){
        setTimeout(function(){
          setBoss('complete');
          BiAnswer.renderAnswer({ answer: d.answer, confidence: d.confidence });
          if(d.chart && d.chart.type && d.chart.type !== 'none') BiChart.renderChart(d.chart);
          if(d.citations && d.citations.length) BiAnswer.renderCitations(d.citations);
          showRetry();
          setTimeout(function(){
            bossResult.scrollIntoView({ behavior:'smooth', block:'start' });
          }, 300);
        }, 500);
      },

      done: function(){
        updateProgress(100, '\uB300\uBE75: "\uC815\uB9AC\uD558\uBA74 \uC774\uAC70\uB2E4."');
        progressFill.classList.add('complete');
      },

      error: function(d){
        setBoss('error');
        showError(d.message || '\uC624\uB958 \uBC1C\uC0DD');
        showRetry();
      },
    });
  } catch(err){
    setBoss('error');
    showError(err.message || '\uC624\uB958 \uBC1C\uC0DD');
    showRetry();
  } finally {
    setLoading(false);
  }
}

function setBoss(state){
  bossBubble.textContent = BOSS_LINES[state] || BOSS_LINES.idle;
}

function resetUI(){
  bossResult.classList.add('hidden');
  refusedResult.classList.add('hidden');
  retryArea.classList.add('hidden');
  progressSection.classList.add('hidden');
  progressFill.style.width = '0%';
  progressFill.classList.remove('complete');
  setBoss('idle');
  BiCards.resetAll();
}

function showProgress(){progressSection.classList.remove('hidden')}
function updateProgress(p, msg){
  progressFill.style.width = Math.min(100, Math.max(0, p)) + '%';
  if(msg) progressMsg.textContent = msg;
}
function showRetry(){retryArea.classList.remove('hidden')}

function setLoading(v){
  isLoading = v;
  submitBtn.disabled = v;
  btnText.style.display = v ? 'none' : 'inline';
  btnLoader.style.display = v ? 'inline-flex' : 'none';
}

function showError(msg){
  errorMessage.textContent = msg;
  errorToast.classList.remove('hidden');
  void errorToast.offsetWidth;
  errorToast.classList.add('visible');
  setTimeout(function(){
    errorToast.classList.remove('visible');
    setTimeout(function(){errorToast.classList.add('hidden')}, 300);
  }, 5000);
}

})();
