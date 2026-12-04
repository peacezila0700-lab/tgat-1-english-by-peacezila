(function(){
  const state={
    openPanel:null,
    trigger:null,
    focusAfterClose:null
  };

  const backdrop=document.getElementById('studioNavBackdrop');
  const nav=document.getElementById('studioTopNav');
  const mobileSheet=document.getElementById('studioMobileSheet');
  const hamburger=document.getElementById('studioHamburger');
  const mobileSheetClose=document.getElementById('studioMobileSheetClose');
  const settingsBtn=document.getElementById('studioSettingsBtn');

  if(!nav||!backdrop) return;

  const triggerSelector='.nav-trigger,[data-menu="menu-settings"]';
  const triggers=[...document.querySelectorAll(triggerSelector)];

  function q(id){return document.getElementById(id)}

  function setExpanded(el,val){
    if(!el) return;
    el.setAttribute('aria-expanded',val?'true':'false');
    if(el.matches('.nav-item')) el.classList.toggle('is-open',!!val);
  }

  function closePanel({restoreFocus=true}={}){
    if(state.openPanel){
      state.openPanel.hidden=true;
      state.openPanel.classList.remove('is-open');
    }
    backdrop.hidden=true;
    triggers.forEach(t=>setExpanded(t,false));
    if(restoreFocus&&state.trigger){
      try{state.trigger.focus()}catch(_){/* noop */}
    }
    state.openPanel=null;
    state.trigger=null;
  }

  function openPanelByTrigger(trigger,{focusFirst=false}={}){
    const menuId=trigger.getAttribute('data-menu');
    const panel=q(menuId);
    if(!panel) return;

    const alreadyOpen=(state.openPanel===panel&&!panel.hidden);
    closePanel({restoreFocus:false});

    if(alreadyOpen){
      backdrop.hidden=true;
      state.trigger=null;
      return;
    }

    panel.hidden=false;
    requestAnimationFrame(()=>panel.classList.add('is-open'));
    backdrop.hidden=false;
    setExpanded(trigger,true);

    state.openPanel=panel;
    state.trigger=trigger;

    if(focusFirst){
      const first=panel.querySelector('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])');
      if(first) first.focus();
    }
  }

  function callRunAction(action){
    if(!action) return;
    const m={
      VLT_startDaily:()=>window.VLT_startDaily&&window.VLT_startDaily(),
      VLT_startQuick:()=>window.VLT_startQuick&&window.VLT_startQuick(),
      VLT_startSprint:()=>window.VLT_startSprint&&window.VLT_startSprint(),
      VLT_startReview:()=>window.VLT_startReview&&window.VLT_startReview(),
      V15_startRecall:()=>window.V15_startRecall&&window.V15_startRecall(),
      V15_startDue:()=>window.V15_startDue&&window.V15_startDue(),
      "start('daily')":()=>window.start&&window.start('daily'),
      "start('review')":()=>window.start&&window.start('review'),
      "studioExportAll()":()=>window.studioExportAll&&window.studioExportAll(),
      "TGAT1VocabularyLab.start('game')":()=>window.TGAT1VocabularyLab&&window.TGAT1VocabularyLab.start&&window.TGAT1VocabularyLab.start('game'),
      "studioRunVocabGame('match')":()=>window.studioRunVocabGame&&window.studioRunVocabGame('match'),
      "studioRunVocabGame('pic')":()=>window.studioRunVocabGame&&window.studioRunVocabGame('pic'),
      "studioRunVocabGame('spell')":()=>window.studioRunVocabGame&&window.studioRunVocabGame('spell'),
      "studioRunVocabGame('build')":()=>window.studioRunVocabGame&&window.studioRunVocabGame('build'),
      "studioRunVocabGame('tr')":()=>window.studioRunVocabGame&&window.studioRunVocabGame('tr'),
      "studioRunVocabGame('free')":()=>window.studioRunVocabGame&&window.studioRunVocabGame('free'),
      "studioRunVocabGame('translate')":()=>window.studioRunVocabGame&&window.studioRunVocabGame('translate'),
      "studioRunVocabGame('syn')":()=>window.studioRunVocabGame&&window.studioRunVocabGame('syn'),
      "studioRunVocabGame('ant')":()=>window.studioRunVocabGame&&window.studioRunVocabGame('ant'),
      "studioGameLevel('S');startStage('S')":()=>{window.studioGameLevel&&window.studioGameLevel('S');window.startStage&&window.startStage('S')},
      "studioGameLevel('A');startStage('A')":()=>{window.studioGameLevel&&window.studioGameLevel('A');window.startStage&&window.startStage('A')},
      "studioGameLevel('B');startStage('B')":()=>{window.studioGameLevel&&window.studioGameLevel('B');window.startStage&&window.startStage('B')},
      "studioGameLevel('C');startStage('C')":()=>{window.studioGameLevel&&window.studioGameLevel('C');window.startStage&&window.startStage('C')}
    };

    const fn=m[action];
    if(fn){fn();return;}

    const bare=window[action];
    if(typeof bare==='function') bare();
  }

  function route(target){
    const navAction=target.getAttribute('data-nav-action');
    const runAction=target.getAttribute('data-run');

    closePanel({restoreFocus:false});
    closeMobileSheet({restoreFocus:false});

    if(runAction){
      callRunAction(runAction);
      return;
    }
    if(navAction&&typeof window.studioNav==='function') window.studioNav(navAction);
  }

  nav.addEventListener('click',e=>{
    const btn=e.target.closest('button');
    if(!btn) return;

    const direct=btn.getAttribute('data-direct-nav');
    if(direct){
      closePanel({restoreFocus:false});
      closeMobileSheet({restoreFocus:false});
      window.studioNav&&window.studioNav(direct);
      return;
    }

    if(btn.matches('.nav-trigger')){
      e.preventDefault();
      openPanelByTrigger(btn);
    }
  });

  if(settingsBtn){
    settingsBtn.addEventListener('click',e=>{
      e.preventDefault();
      openPanelByTrigger(settingsBtn);
    });
  }

  document.addEventListener('click',e=>{
    const action=e.target.closest('[data-nav-action],[data-run]');
    if(action){
      e.preventDefault();
      route(action);
      return;
    }

    const clickedTrigger=e.target.closest(triggerSelector);
    const clickedPanel=e.target.closest('.nav-panel');
    const clickedMobile=e.target.closest('#studioMobileSheet,#studioHamburger');
    if(clickedTrigger||clickedPanel||clickedMobile) return;

    if(!backdrop.hidden||isMobileSheetOpen()){
      closePanel({restoreFocus:false});
      closeMobileSheet({restoreFocus:false});
    }
  });

  backdrop.addEventListener('click',()=>{
    const wasMobile=isMobileSheetOpen();
    closePanel({restoreFocus:!wasMobile});
    closeMobileSheet({restoreFocus:wasMobile});
  });

  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'){
      if(!backdrop.hidden||isMobileSheetOpen()){
        const wasMobile=isMobileSheetOpen();
        closePanel({restoreFocus:!wasMobile});
        closeMobileSheet({restoreFocus:wasMobile});
        return;
      }
    }

    const focused=document.activeElement;
    if((e.key==='Enter'||e.key===' ')&&focused&&focused.matches('.nav-trigger,[data-menu="menu-settings"]')){
      e.preventDefault();
      openPanelByTrigger(focused,{focusFirst:e.key==='Enter'});
    }
  });

  function openMobileSheet(){
    if(!mobileSheet||!hamburger) return;
    closePanel({restoreFocus:false});
    mobileSheet.hidden=false;
    backdrop.hidden=false;
    hamburger.setAttribute('aria-expanded','true');
    const first=mobileSheet.querySelector('.mobile-link');
    if(first) first.focus();
  }

  function closeMobileSheet({restoreFocus=false}={}){
    if(!mobileSheet||!hamburger) return;
    if(mobileSheet.hidden) return;
    mobileSheet.hidden=true;
    backdrop.hidden=true;
    hamburger.setAttribute('aria-expanded','false');
    if(restoreFocus){
      try{hamburger.focus()}catch(_){/* noop */}
    }
  }

  function isMobileSheetOpen(){
    return !!mobileSheet&&!mobileSheet.hidden;
  }

  if(hamburger){
    hamburger.addEventListener('click',()=>{
      if(isMobileSheetOpen()) closeMobileSheet({restoreFocus:true});
      else openMobileSheet();
    });
  }

  if(mobileSheetClose){
    mobileSheetClose.addEventListener('click',()=>closeMobileSheet({restoreFocus:true}));
  }

  if(mobileSheet){
    mobileSheet.addEventListener('click',e=>{
      const action=e.target.closest('[data-nav-action],[data-run]');
      if(!action) return;
      e.preventDefault();
      e.stopPropagation();
      route(action);
    });
  }

  window.addEventListener('resize',()=>{
    if(window.innerWidth>900) closeMobileSheet({restoreFocus:false});
  });
})();
