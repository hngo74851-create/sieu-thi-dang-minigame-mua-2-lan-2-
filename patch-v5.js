
(function(){
  const style=document.createElement('style');
  style.textContent=`
  .publicGameGrid{grid-template-columns:repeat(auto-fit,minmax(118px,1fr))!important}
  .gameTabs{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px}
  .gameTabs .gameTab{min-height:116px}
  .raceLegend{margin-top:14px;padding:12px;border:1px solid #d89cff6b;border-radius:14px;background:linear-gradient(145deg,#3e145f,#1a0830)}
  .raceLegend h3{margin:0 0 8px;color:#ffe9a3;font-size:1rem}
  .raceLegendGrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
  .legendItem{display:flex;align-items:center;gap:8px;background:#ffffff10;border:1px solid #ffffff1a;border-radius:10px;padding:7px}
  .legendItem b{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:linear-gradient(180deg,#fff0a5,#ffb800);color:#2d1700;flex:0 0 28px}
  .legendItem span{font-size:.86rem;line-height:1.25;color:#f5e8ff}
  .legendSub{font-size:.82rem;color:#dbc6f5;margin:0 0 10px}
  .bauWrap{display:grid;gap:12px;width:min(980px,100%);margin:0 auto}
  .bauHint{font-size:.86rem;color:#ead6ff;text-align:center;margin:0}
  .bauGrid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
  .bauChoice{position:relative;min-height:138px;padding:10px;border-radius:18px;border:2px solid #ca95ff;background:radial-gradient(circle at 50% 0,#a84fff7a,transparent 60%),linear-gradient(160deg,#59238a,#220e43);box-shadow:0 12px 25px #00000035,inset 0 0 18px #ffec9d22;display:grid;align-content:center;justify-items:center;gap:7px;color:#fff;transition:transform .18s ease,border-color .18s ease, box-shadow .18s ease}
  .bauChoice:hover{transform:translateY(-2px);border-color:#ffe58f;box-shadow:0 14px 26px #00000040,0 0 16px #ffde7480}
  .bauChoice img{width:70px;height:70px;object-fit:contain;filter:drop-shadow(0 6px 8px #0007)}
  .bauChoice .num{position:absolute;top:8px;left:8px;display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:linear-gradient(180deg,#fff3aa,#ffb900);color:#2d1600;font-weight:900}
  .bauChoice small{font-size:.78rem;line-height:1.25;color:#fff7d7;text-align:center}
  .bauChoice.picked,.bauChoice.revealed{border-color:#ffe97e;box-shadow:0 0 0 2px #ffe97e33,0 0 22px #ffd86f66, inset 0 0 20px #ffce5a1f;transform:translateY(-2px) scale(1.02)}
  .resultDice{display:flex;justify-content:center;gap:10px;flex-wrap:wrap;margin-top:6px}
  .resultDie{width:62px;height:62px;border-radius:14px;border:1px solid #ffdca5;background:linear-gradient(155deg,#6a2fd4,#25104f);display:grid;place-items:center;box-shadow:0 10px 20px #00000030, inset 0 0 12px #ffffff12}
  .resultDie img{width:36px;height:36px;object-fit:contain}
  @media(max-width:760px){
    .gameTabs{grid-template-columns:repeat(3,minmax(0,1fr))}
    .bauGrid{grid-template-columns:repeat(2,minmax(0,1fr))}
    .raceLegendGrid{grid-template-columns:1fr}
    .legendItem span{font-size:.8rem}
  }`;
  document.head.appendChild(style);

  function ensureMusic(){
    let bg=document.getElementById('bgMusic');
    if(!bg){
      bg=document.createElement('audio');
      bg.id='bgMusic';
      bg.src='assets/bg-music.mp3';
      bg.loop=true;
      bg.preload='auto';
      bg.volume=0.18;
      document.body.appendChild(bg);
    }
    return bg;
  }
  function setBgVolume(v){ const bg=ensureMusic(); try{bg.volume=Math.max(0,Math.min(1,v));}catch{} }
  function playBg(){ const bg=ensureMusic(); if(mutedSound) return; bg.play().catch(()=>{}); }
  function stopBg(){ const bg=document.getElementById('bgMusic'); if(bg) try{bg.pause();}catch{} }
  function duckBg(v=.06){ setBgVolume(v); }
  function restoreBg(){ setBgVolume(0.18); }

  function legendHTML(){
    return `<h3>Bảng giải thích số trên con vật</h3><p class="legendSub">Số 1–8 trên ngựa, vịt và heo tương ứng với phần thưởng bên dưới.</p><div class="raceLegendGrid">${REWARDS.map((name,i)=>`<div class="legendItem"><b>${i+1}</b><span>${name}</span></div>`).join('')}</div>`;
  }
  function ensureRaceLegend(){
    const raceStage=document.getElementById('raceStage');
    if(!raceStage) return null;
    let el=document.getElementById('raceLegend');
    if(!el){
      el=document.createElement('div');
      el.id='raceLegend';
      el.className='raceLegend';
      raceStage.appendChild(el);
    }
    return el;
  }
  function showRaceLegend(){ const el=ensureRaceLegend(); if(el){ el.innerHTML=legendHTML(); el.hidden=false; } }
  function hideRaceLegend(){ const el=ensureRaceLegend(); if(el){ el.hidden=true; el.innerHTML=''; } }

  function installSeventhGame(){
    const heading=document.querySelector('.publicGames h2');
    if(heading) heading.textContent='7 trò chơi · 7 trải nghiệm may mắn';
    const grid=document.querySelector('.publicGameGrid');
    if(grid && !grid.querySelector('[data-game="baucua"]')){
      const btn=document.createElement('button');
      btn.dataset.game='baucua';
      btn.onclick=()=>account();
      btn.innerHTML='<img src="assets/game-baucua.svg" alt="">Bầu cua cá cọp';
      grid.appendChild(btn);
    }
    const tabs=document.querySelector('.gameTabs');
    if(tabs && !tabs.querySelector('[data-game="baucua"]')){
      const btn=document.createElement('button');
      btn.className='gameTab';
      btn.dataset.game='baucua';
      btn.setAttribute('onclick',"openGame('baucua')");
      btn.innerHTML='<img class="gameSymbol" src="assets/game-baucua.svg" alt="" aria-hidden="true">Bầu cua cá cọp';
      tabs.appendChild(btn);
    }
  }

  function renderBauCuaBoard(){
    const stage=document.getElementById('choiceStage');
    if(!stage) return;
    stage.innerHTML = `<div class="bauWrap"><p class="bauHint">Chọn một phần thưởng để đặt. Khi lắc xong, hệ thống sẽ công bố 3 ô kết quả vui nhộn như trò bầu cua cá cọp.</p><div class="bauGrid">${REWARDS.map((name,i)=>`<button class="choice bauChoice" data-num="${i+1}" aria-label="Chọn ô ${i+1}" onclick="choose(${i+1})"><span class="num">${i+1}</span><img src="${icons[i]}" alt=""><small>${name}</small></button>`).join('')}</div></div>`;
  }

  if (typeof GAME_LABELS !== 'undefined') GAME_LABELS.baucua='Bầu cua cá cọp';
  const oldOpenGame = openGame;
  openGame = function(game){
    if(game==='baucua'){
      if(busy||!GAME_LABELS[game]) return;
      selectedGame=game; selectedChoice=1;
      document.querySelectorAll('.gameTab').forEach(b=>b.classList.toggle('active', b.dataset.game===game));
      document.getElementById('gameHeading').textContent='Bầu cua cá cọp';
      document.getElementById('gameHint').textContent='Chọn một ô phần thưởng rồi nhấn LẮC NGAY để xem 3 viên xúc xắc thưởng xuất hiện.';
      document.getElementById('wheelStage').hidden=true;
      document.getElementById('choiceStage').hidden=false;
      document.getElementById('raceStage').hidden=true;
      hideRaceLegend();
      document.getElementById('startGame').hidden=false;
      document.getElementById('startGame').textContent='LẮC NGAY';
      renderBauCuaBoard();
      choose(1);
      updatePlayButtons();
      return;
    }
    oldOpenGame(game);
    if(['horse','duck','pig'].includes(game)) showRaceLegend(); else hideRaceLegend();
  };

  const oldAnimateGame = animateGame;
  animateGame = async function(game,segment){
    if(game!=='baucua') return await oldAnimateGame(game,segment);
    const stage=document.getElementById('choiceStage');
    const choices=[...stage.querySelectorAll('.choice')];
    const label=document.getElementById('choiceLabel');
    let roll=[];
    for(let i=0;i<3;i++) roll.push(i===0 ? segment : ((segment+i+(Math.random()*6|0)-1)%8)+1);
    for(let step=0; step<12; step++){
      choices.forEach(x=>x.classList.remove('revealed'));
      const idx = Math.floor(Math.random()*choices.length);
      choices[idx]?.classList.add('revealed');
      label.textContent='Đang lắc bầu cua…';
      await wait(120 + step*15);
    }
    choices.forEach(x=>x.classList.remove('revealed'));
    if(choices[segment-1]) choices[segment-1].classList.add('revealed');
    label.innerHTML='Kết quả bầu cua: <div class="resultDice">'+roll.map(n=>`<div class="resultDie"><img src="${icons[n-1]}" alt="${REWARDS[n-1]}"></div>`).join('')+'</div>';
    await wait(3000);
    choices.forEach(x=>x.classList.remove('revealed'));
  };

  const oldSounds = sounds;
  sounds = function(game){
    duckBg(.05);
    if(game==='baucua'){
      oldSounds('lottery');
      try{ tone(520,.2,'triangle',.06,350); setTimeout(()=>tone(680,.24,'triangle',.06,460),180); setTimeout(()=>noise(.12,.03,2500),220);}catch{}
      return;
    }
    oldSounds(game);
  };

  const oldFanfare = fanfare;
  fanfare = function(win,name){
    duckBg(.035);
    oldFanfare(win,name);
    setTimeout(()=>restoreBg(), 4200);
  };

  const oldToggleSound = toggleSound;
  toggleSound = function(){
    oldToggleSound();
    if(mutedSound){ stopBg(); }
    else { playBg(); restoreBg(); }
  };

  const oldEnterRoom = enterRoom;
  enterRoom = function(){ oldEnterRoom(); ensureMusic(); playBg(); restoreBg(); };
  const oldExitRoom = exitRoom;
  exitRoom = function(){ stopBg(); oldExitRoom(); };

  const oldNav = nav;
  nav = function(i){
    if(user&&profile&&i===3){
      info('Hướng dẫn','<p>Chọn một trong bảy trò chơi. Mỗi lần chơi trừ một lượt. Kết quả được xác định ngẫu nhiên trên máy chủ; chọn nhân vật hay ô thưởng chỉ để trải nghiệm thêm vui nhộn.</p><p>Ở các trò đua, số trên con vật tương ứng với bảng phần thưởng hiển thị bên dưới.</p>');
      return;
    }
    oldNav(i);
  };

  const oldRefresh = refresh;
  refresh = async function(){ await oldRefresh(); if(selectedGame&&['horse','duck','pig'].includes(selectedGame)) showRaceLegend(); };

  window.addEventListener('load',()=>{
    installSeventhGame();
    ensureRaceLegend();
    ensureMusic();
    if(document.getElementById('soundToggle')) document.getElementById('soundToggle').textContent='Tắt âm thanh';
  });
})();
