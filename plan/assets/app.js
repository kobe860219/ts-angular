/* ============================================================
   共用行為：捲動淡入、每日自我檢核持久化、總覽頁進度條
   ============================================================ */
(function(){
  "use strict";

  function initReveal(){
    var els = document.querySelectorAll('.reveal');
    if(!('IntersectionObserver' in window)){
      els.forEach(function(e){e.classList.add('in');});
      return;
    }
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); }
      });
    },{threshold:0.10});
    els.forEach(function(e){ io.observe(e); });
  }

  function read(key){ try{ return JSON.parse(localStorage.getItem(key)) || {}; }catch(e){ return {}; } }
  function write(key,obj){ try{ localStorage.setItem(key, JSON.stringify(obj)); }catch(e){} }

  /* per-day self-check：<body data-checkkey="tsangular30-day-01"> */
  function initChecks(){
    var key = document.body.getAttribute('data-checkkey');
    if(!key) return;
    var boxes = Array.prototype.slice.call(document.querySelectorAll('input[type=checkbox][data-check]'));
    if(!boxes.length) return;
    var state = read(key);
    function sync(b){
      var row = b.closest('.check');
      if(row){ b.checked ? row.classList.add('done') : row.classList.remove('done'); }
    }
    boxes.forEach(function(b){
      if(state[b.dataset.check]) b.checked = true;
      sync(b);
      b.addEventListener('change', function(){
        state[b.dataset.check] = b.checked;
        write(key, state);
        sync(b);
      });
    });
  }

  /* index / roadmap 進度（共用 "tsangular30-progress"） */
  function initProgress(){
    var boxes = Array.prototype.slice.call(document.querySelectorAll('input[type=checkbox][data-day]'));
    if(!boxes.length) return;
    var KEY = "tsangular30-progress";
    var countEl = document.getElementById('done-count');
    var fillEl  = document.getElementById('progress-fill');
    var resetBtn= document.getElementById('reset-btn');
    var state = read(KEY);

    function render(){
      var done = 0;
      boxes.forEach(function(b){
        var card = b.closest('.daycard') || b.closest('.day');
        if(b.checked){ done++; if(card) card.classList.add('done'); }
        else { if(card) card.classList.remove('done'); }
      });
      if(countEl) countEl.textContent = done;
      if(fillEl)  fillEl.style.width = (done / boxes.length * 100) + '%';
    }
    boxes.forEach(function(b){
      if(state[b.dataset.day]) b.checked = true;
      b.addEventListener('change', function(){
        state[b.dataset.day] = b.checked;
        write(KEY, state);
        render();
      });
    });
    if(resetBtn){
      resetBtn.addEventListener('click', function(){
        state = {}; write(KEY, state);
        boxes.forEach(function(b){ b.checked = false; });
        render();
      });
    }
    render();
  }

  initReveal();
  initChecks();
  initProgress();
})();
