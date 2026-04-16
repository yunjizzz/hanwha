/* ============================================
   Chart — Dark Neon Theme
   ============================================ */
(function(){
'use strict';

var chart = null;
var P = [
  'rgba(0,245,212,.85)','rgba(76,201,240,.85)','rgba(255,51,102,.85)',
  'rgba(0,245,160,.85)','rgba(255,0,255,.85)','rgba(255,215,0,.85)',
];
var PB = P.map(function(c){return c.replace('.85)','.15)')});

function render(d){
  if(!d || d.type === 'none'){hide();return}
  var ct = document.getElementById('chartContainer');
  var cv = document.getElementById('biChart');
  if(!ct || !cv) return;
  if(chart){chart.destroy();chart=null}
  ct.style.display = 'block';

  var t = d.type || 'bar';
  var ds = (d.datasets||[]).map(function(s,i){
    var b = {label:s.label||'',data:s.data||[]};
    if(t==='pie'||t==='doughnut'){
      b.backgroundColor=(d.labels||[]).map(function(_,j){return P[j%P.length]});
      b.borderColor='#0a0a14';b.borderWidth=2;
    } else if(t==='line'){
      b.borderColor=P[i%P.length];b.backgroundColor=PB[i%PB.length];
      b.tension=.4;b.fill=true;b.pointBackgroundColor=P[i%P.length];b.pointRadius=4;b.borderWidth=2.5;
    } else {
      b.backgroundColor=P[i%P.length];b.borderColor='transparent';b.borderRadius=8;b.borderSkipped=false;
    }
    return b;
  });

  var o = {
    responsive:true,maintainAspectRatio:true,
    animation:{duration:1000,easing:'easeOutQuart'},
    plugins:{
      legend:{labels:{color:'rgba(255,255,255,.6)',font:{family:'Noto Sans KR',size:12},padding:16}},
      title:{display:!!d.title,text:d.title||'',color:'rgba(255,255,255,.85)',font:{family:'Noto Sans KR',size:14,weight:'700'},padding:{bottom:16}},
      tooltip:{backgroundColor:'rgba(10,10,20,.95)',titleColor:'#fff',bodyColor:'rgba(255,255,255,.8)',cornerRadius:10,padding:14},
    },
  };
  if(t!=='pie'&&t!=='doughnut'){
    o.scales={
      x:{ticks:{color:'rgba(255,255,255,.4)',font:{size:11}},grid:{color:'rgba(255,255,255,.04)'}},
      y:{ticks:{color:'rgba(255,255,255,.4)',font:{size:11}},grid:{color:'rgba(255,255,255,.06)'}},
    };
  }

  chart = new Chart(cv.getContext('2d'),{type:t,data:{labels:d.labels||[],datasets:ds},options:o});
}

function hide(){
  var c = document.getElementById('chartContainer');
  if(c) c.style.display = 'none';
  if(chart){chart.destroy();chart=null}
}

window.BiChart = {renderChart:render,hideChart:hide};
})();
