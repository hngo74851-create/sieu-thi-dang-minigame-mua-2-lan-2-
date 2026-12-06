
(function(){
  const style=document.createElement('style');
  style.textContent=`
  .dangerBoard{display:grid;gap:14px;margin-top:12px}
  .dangerActions{display:flex;gap:10px;flex-wrap:wrap}
  .dangerCard{padding:16px;border:1px solid #ffce62;border-radius:14px;background:linear-gradient(160deg,#4a1e38,#250d23)}
  .dangerCard h3{margin:0 0 8px;color:#ffe09f}
  .dangerCard p{margin:6px 0;color:#f7e6ff}
  .confirmBox{margin-top:14px;padding:14px;border-radius:12px;border:1px solid #f0a2c0;background:#3f1a2d}
  .confirmRow{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}
  .confirmRow.left{justify-content:flex-start}
  .weightHint{font-size:.85rem;color:#e4ceff}
  `;
  document.head.appendChild(style);
  GAME_NAMES.baucua='Bầu cua cá cọp';
  GAME_NAMES.global='Áp dụng chung cho 7 trò chơi';

  const prevRenderRewards = renderRewards;
  renderRewards = function(){
    prevRenderRewards();
    const items=current?.items||[];
    const table=document.getElementById('rewardRows')?.closest('table');
    if(table){ const ths=table.querySelectorAll('th'); if(ths[2]) ths[2].textContent='Trọng số'; }
    for(let i=0;i<items.length;i++){
      const tr=document.getElementById('rewardRows')?.children?.[i];
      if(tr && tr.children[2]) tr.children[2].textContent = items[i].enabled ? String(items[i].weight ?? 0) : '0';
    }
  };

  key = function(){ return 'global'; };
  campaignChanged = function(){ loadConfig(); };
  updateWeight = function(i,v){ edit[i].weight = /^\d+$/.test((v||'').trim()) ? Number(v) : NaN; total(); };
  updateEnabled = function(i,v){ edit[i].enabled = !!v; if(!v) edit[i].weight = 0; renderEdit(); };
  renderEdit = function(){
    const rows = edit.map((r,i)=>`<tr><td>${r.segment}</td><td>${esc(r.name)}</td><td><img src="${ICONS[r.segment-1]}" alt=""></td><td>Áp dụng chung</td><td><input type="number" min="0" max="1000000" step="1" value="${Number.isFinite(r.weight)?r.weight:''}" oninput="updateWeight(${i},this.value)" aria-label="Trọng số ô ${r.segment}"></td><td><input type="checkbox" ${r.enabled?'checked':''} onchange="updateEnabled(${i},this.checked)" aria-label="Hoạt động ô ${r.segment}"></td></tr>`).join('');
    $('editRows').innerHTML = rows;
    const head=$('editRows').closest('table').querySelector('thead tr');
    if(head) head.innerHTML='<th>STT</th><th>Phần thưởng</th><th>Ảnh</th><th>Phạm vi</th><th>Trọng số random</th><th>Hoạt động</th>';
    total();
  };
  total = function(){
    const sum = edit.reduce((a,r)=>a + ((r.enabled&&Number.isFinite(r.weight))?r.weight:0),0);
    const valid = edit.length===8 && edit.every(r=>Number.isInteger(r.weight)&&r.weight>=0&&r.weight<=1000000&&(r.enabled||r.weight===0)) && edit.some(r=>r.enabled&&r.weight>0);
    $('total').hidden=false;
    $('total').textContent='Tổng trọng số đang hoạt động: '+(Number.isFinite(sum)?sum:'Không hợp lệ');
    $('configStatus').textContent = valid ? 'Cấu hình hợp lệ. Số càng lớn thì phần thưởng ra càng nhiều. Không cần tổng bằng 100.' : 'Mỗi ô nhập số nguyên từ 0 đến 1.000.000. Ít nhất phải có 1 phần thưởng đang hoạt động với trọng số lớn hơn 0.';
    $('saveConfig').disabled=!valid;
    return valid;
  };
  loadConfig = async function(){
    let token=++seq; edit=[]; cfgVersion=null; $('editRows').innerHTML=''; $('total').textContent=''; $('saveConfig').disabled=true; $('resetConfig').disabled=true; $('configStatus').textContent='Đang tải…';
    try{
      let r=await adminRPC('shd2_config_v4',{p_game:'global'});
      if(token!==seq||!configMounted) return;
      cfgVersion=r?.id||null;
      edit=(r?.items||[]).map(x=>({...x}));
      $('configNote').textContent = r ? 'Phiên bản '+r.id+' · '+dt(r.created_at)+' · Áp dụng chung cho 7 trò chơi' : 'Chưa có cấu hình.';
      $('resetConfig').disabled=false;
      renderEdit();
    }catch(e){ if(token===seq) $('configStatus').textContent=e.message; }
  };
  saveConfig = async function(){
    if(!total()||!confirm('Lưu trọng số random cho tất cả 7 trò chơi?')) return;
    const items=edit.map(x=>({...x}));
    $('saveConfig').disabled=true;
    try{ await adminRPC('shd2_save_config_v4',{p_game:'global',p_items:items,p_expected:cfgVersion}); if(configMounted) await loadConfig(); await refresh(); }
    catch(e){ if(configMounted){ $('configStatus').textContent=e.message; $('saveConfig').disabled=false; } }
  };
  restore = async function(){
    if(!confirm('Khôi phục cấu hình mặc định áp dụng chung cho 7 trò chơi?')) return;
    try{ await adminRPC('shd2_restore_v4',{p_game:'global',p_expected:cfgVersion}); if(configMounted) await loadConfig(); await refresh(); }
    catch(e){ $('configStatus').textContent=e.message; }
  };
  openConfig = function(){
    secure();
    setPage(3);
    page('Cài đặt tỷ lệ trúng thưởng', `<p>Nhập trực tiếp theo <strong>trọng số random</strong>: số càng lớn thì phần thưởng càng ra nhiều. Không cần tổng bằng 100 và không cần chọn từng trò chơi riêng. Cấu hình này áp dụng chung cho cả 7 trò chơi.</p><p class="weightHint">Ví dụ: nhập 100 nghĩa là phần thưởng này có cơ hội ra gấp 10 lần ô nhập 10.</p><div id="configMount"></div>`);
    for(let x of configChildren) $('configMount').append(x);
    configMounted=true;
    const campaign=$('campaign'), mode=$('mode'), game=$('gameSelect');
    if(campaign){ campaign.value='2'; campaign.disabled=true; campaign.closest('label')?.setAttribute('hidden',''); }
    if(mode){ mode.value='global'; mode.disabled=true; mode.closest('label')?.setAttribute('hidden',''); }
    if(game){ game.innerHTML='<option value="global">Áp dụng chung cho 7 trò chơi</option>'; game.disabled=true; game.closest('label')?.setAttribute('hidden',''); }
    loadConfig();
  };

  function cleanupMeta(kind){
    return {
      customers:{title:'Xóa khách hàng',desc:'Xóa toàn bộ khách hàng đã lưu trong bảng người chơi. Hệ thống cũng sẽ xóa kèm phiếu/lượt chơi và lịch sử liên quan để nhẹ dữ liệu hơn. Tài khoản admin không bị ảnh hưởng.',rpc:'shd2_purge_customers_v5'},
      results:{title:'Xóa lịch sử kết quả',desc:'Xóa toàn bộ lịch sử kết quả trò chơi trong hệ thống.',rpc:'shd2_clear_results_v5'},
      awards:{title:'Xóa lịch sử trao thưởng',desc:'Xóa các bản ghi trúng thưởng / trao thưởng (những kết quả có quà).',rpc:'shd2_clear_awards_v5'}
    }[kind];
  }
  function renderCleanupPage(){
    page('Cấu hình hệ thống & dọn dữ liệu', `
      <div class="dangerBoard">
        <div class="dangerCard"><h3>Tỷ lệ random dùng chung</h3><p>Tất cả 7 trò chơi hiện dùng chung một cấu hình trọng số random.</p><div class="dangerActions"><button class="gold" onclick="openConfig()">Mở cài đặt tỷ lệ</button></div></div>
        <div class="dangerCard"><h3>Dọn dữ liệu thủ công</h3><p>Ba nút dưới đây đều có xác nhận hai bước để tránh bấm nhầm.</p>
          <div class="dangerActions">
            <button class="danger" onclick="askCleanup('customers')">Xóa khách hàng</button>
            <button class="danger" onclick="askCleanup('results')">Xóa lịch sử kết quả</button>
            <button class="danger" onclick="askCleanup('awards')">Xóa lịch sử trao thưởng</button>
          </div>
          <div id="cleanupConfirmBox"></div>
        </div>
      </div>`);
  }
  askCleanup = function(kind){
    const m=cleanupMeta(kind); if(!m) return;
    $('cleanupConfirmBox').innerHTML = `<div class="confirmBox"><h3>${m.title}</h3><p>${m.desc}</p><p><strong>Bước 1:</strong> nếu chắc chắn, bấm nút ở bên phải.</p><div class="confirmRow"><button class="purple" onclick="document.getElementById('cleanupConfirmBox').innerHTML=''">Hủy</button><button class="danger" onclick="armCleanup('${kind}')">Xóa tiếp</button></div></div>`;
  };
  armCleanup = function(kind){
    const m=cleanupMeta(kind); if(!m) return;
    $('cleanupConfirmBox').innerHTML = `<div class="confirmBox"><h3>Xác nhận lần 2 · ${m.title}</h3><p>${m.desc}</p><p><strong>Bước 2:</strong> nút xác nhận cuối cùng đã chuyển sang bên trái để tránh bấm nhầm.</p><div class="confirmRow left"><button class="danger" onclick="runCleanup('${kind}')">XÁC NHẬN XÓA</button><button class="purple" onclick="document.getElementById('cleanupConfirmBox').innerHTML=''">Hủy</button></div></div>`;
  };
  runCleanup = async function(kind){
    const m=cleanupMeta(kind); if(!m) return;
    try{
      const count=await adminRPC(m.rpc,{});
      message('Đã hoàn tất: '+m.title.toLowerCase()+' ('+count+' bản ghi).');
      $('cleanupConfirmBox').innerHTML='';
      await refresh();
      renderCleanupPage();
    }catch(e){ $('cleanupConfirmBox').innerHTML = '<div class="confirmBox"><p>Lỗi: '+esc(e.message)+'</p></div>'; }
  };

  const prevSection = section;
  section = function(i){
    if(i===9){ secure(); setPage(9); renderCleanupPage(); return; }
    return prevSection(i);
  };
})();
