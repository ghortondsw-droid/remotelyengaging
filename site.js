
(function(){"use strict";
var year=document.getElementById('year'); if(year) year.textContent=new Date().getFullYear();
var b=document.querySelector('.menu-btn'),n=document.getElementById('siteNav');
if(b&&n){function set(open){b.setAttribute('aria-expanded',open?'true':'false');n.classList.toggle('open',open);b.textContent=open?'Close':'Menu';}
b.addEventListener('click',function(){set(b.getAttribute('aria-expanded')!=='true');});
n.addEventListener('click',function(e){if(e.target.closest('a'))set(false);});
document.addEventListener('keydown',function(e){if(e.key==='Escape')set(false);});}
var strip=document.getElementById('strip');
if(strip){var words=["Women 55+","Good company","Great conversations","A little mischief","Delightfully debatable","Still scheming","Laughter included","Settled","Becoming","Held","Grief: Witnessed","Given","Cameras optional","Known by name","A little mischief"];
var stripHtml=words.map(function(w){return "<span>"+w+" ✦</span>";}).join(""); strip.innerHTML=stripHtml+stripHtml;}
var tabsEl=document.getElementById('roomTabs'); if(!tabsEl) return;
/* quiet time kinds */
  var ROOMS = [
    {name:"Quiet Reflection", desc:"Sit with one question from the books. No fixing, no finishing — just honest company with yourself for a few minutes.", meta:["Journal welcome","Nothing to produce","Gentle pace"],
     prompts:["What remains unfinished?","What would steadiness look like now?","Who am I becoming?","What do I still have to give?"]},
    {name:"Life Admin", desc:"The paperwork pile: letters, forms, accounts, the drawer. A little at a time, in quiet company — it counts, and it adds up.", meta:["One small pile","Timer holds the edge","Done is enough"],
     prompts:["Open and sort today's mail","One form, start to finish","Clear one corner of the desk","Make the phone call I've been putting off"]},
    {name:"A Letter", desc:"Write the letter — sent or unsent. To someone you've lost, to who you were, to who you're becoming.", meta:["Unsent is fine","Honest over polished","Yours to keep"],
     prompts:["A letter to someone I miss","A letter to my younger self","A letter to the woman I'm becoming","Thank-you note I've been meaning to write"]},
    {name:"Gentle Start", desc:"For days that won't begin. Tea, window light, one small next thing. Starting softly is still starting.", meta:["Any pace counts","Rest is allowed","One small thing"],
     prompts:["Make tea and sit by the window","Water the plants, slowly","Write tomorrow's one small thing","Step outside for fresh air"]}
  ];
  var tabsEl = document.getElementById('roomTabs');
  var descEl = document.getElementById('roomDesc');
  var metaEl = document.getElementById('roomMeta');
  var promptsEl = document.getElementById('prompts');
  var intentionEl = document.getElementById('intention');
  var currentRoom = ROOMS[0];

  ROOMS.forEach(function(room, i){
    var b = document.createElement('button');
    b.className = 'room-tab'; b.type = 'button'; b.textContent = room.name;
    b.setAttribute('role','tab');
    b.setAttribute('aria-selected', i===0 ? 'true' : 'false');
    b.addEventListener('click', function(){ selectRoom(i); });
    tabsEl.appendChild(b);
  });
  function selectRoom(i){
    currentRoom = ROOMS[i];
    Array.prototype.forEach.call(tabsEl.children, function(tab, j){
      tab.setAttribute('aria-selected', j===i ? 'true' : 'false');
    });
    descEl.textContent = currentRoom.desc;
    metaEl.innerHTML = currentRoom.meta.map(function(m){return "<li>"+m+"</li>";}).join("");
    promptsEl.innerHTML = "";
    currentRoom.prompts.forEach(function(p){
      var b = document.createElement('button');
      b.type='button'; b.className='prompt'; b.textContent = p;
      b.addEventListener('click', function(){ intentionEl.value = p; intentionEl.focus(); });
      promptsEl.appendChild(b);
    });
  }
  selectRoom(0);
  var promptParam = new URLSearchParams(window.location.search).get('prompt');
  if(promptParam){ intentionEl.value = promptParam.slice(0,240); }

  /* timer */
  var totalSec = 10*60, remainSec = totalSec, timerId = null, running = false;
  var clockEl = document.getElementById('clock');
  var statusEl = document.getElementById('clockStatus');
  var barEl = document.getElementById('barFill');
  var startBtn = document.getElementById('startBtn');
  var nowBox = document.getElementById('nowWorking');
  var nowText = document.getElementById('nowText');

  function fmt(s){ var m=Math.floor(s/60), r=s%60; return (m<10?'0':'')+m+':'+(r<10?'0':'')+r; }
  function render(){
    clockEl.textContent = fmt(remainSec);
    barEl.style.width = (totalSec ? ((totalSec-remainSec)/totalSec*100) : 0) + '%';
  }
  function chime(){
    try{
      var ctx = new (window.AudioContext||window.webkitAudioContext)();
      [523.25, 783.99].forEach(function(freq, i){
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.value = freq; o.type='sine';
        g.gain.setValueAtTime(0.0001, ctx.currentTime + i*0.35);
        g.gain.exponentialRampToValueAtTime(0.16, ctx.currentTime + i*0.35 + 0.05);
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i*0.35 + 0.9);
        o.connect(g); g.connect(ctx.destination);
        o.start(ctx.currentTime + i*0.35); o.stop(ctx.currentTime + i*0.35 + 1);
      });
    }catch(e){}
  }
  function stopTimer(){ if(timerId){ clearInterval(timerId); timerId=null; } running=false; }
  function finish(){
    stopTimer(); remainSec = 0; render();
    startBtn.textContent = 'Begin again';
    statusEl.textContent = 'Quiet time complete. One word for what you are carrying out?';
    document.getElementById('nowTitle').textContent = '✦ Quiet time complete.';
    nowText.textContent = 'Notice how that felt. In the circles, this quiet is shared — imagine other women, in their own windows, tending their unfinished things alongside you.';
    nowBox.classList.add('show');
    chime();
  }
  startBtn.addEventListener('click', function(){
    if(running){
      stopTimer(); startBtn.textContent='Resume quiet time';
      statusEl.textContent='Paused. The quiet will wait for you.';
      return;
    }
    if(remainSec<=0){ remainSec = totalSec; }
    running = true; startBtn.textContent='Pause';
    var intention = intentionEl.value.trim();
    statusEl.textContent = 'In quiet time · ' + currentRoom.name + ' · nothing to perform.';
    document.getElementById('nowTitle').textContent = 'You are in ' + currentRoom.name + '.';
    nowText.textContent = intention ? ('Tending: “' + intention + '.” Gently does it.') : 'Nothing named — that is fine. Rest, breathe, look out the window.';
    nowBox.classList.add('show');
    timerId = setInterval(function(){
      remainSec--;
      if(remainSec<=0){ finish(); } else { render(); }
    }, 1000);
    render();
  });
  document.getElementById('resetBtn').addEventListener('click', function(){
    stopTimer(); remainSec = totalSec; render();
    startBtn.textContent='Begin quiet time';
    statusEl.textContent='Ready when you are. Kettle on, if you like.';
    nowBox.classList.remove('show');
  });
  document.getElementById('presets').addEventListener('click', function(e){
    var btn = e.target.closest('.preset'); if(!btn) return;
    Array.prototype.forEach.call(this.children, function(c){ c.setAttribute('aria-pressed','false'); });
    btn.setAttribute('aria-pressed','true');
    stopTimer();
    totalSec = parseInt(btn.getAttribute('data-min'),10)*60;
    remainSec = totalSec; render();
    startBtn.textContent='Begin quiet time';
    statusEl.textContent='Ready when you are. Kettle on, if you like.';
    nowBox.classList.remove('show');
  });
  render();

  
})();
