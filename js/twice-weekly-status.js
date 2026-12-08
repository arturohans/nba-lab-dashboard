// Keep the header subtitle to the laboratory name in both languages.
I18N.en.hdrSubtitle = 'Nanobiomaterials Applications Laboratory';
I18N.zh.hdrSubtitle = '奈米生醫材料應用實驗室';
document.getElementById('hdr-subtitle').textContent = I18N[state.lang].hdrSubtitle;

/* Loaded after the dashboard script, before DOMContentLoaded. */
(() => {
  const twiceWeekly = new Set(['D01', 'D02', 'D08', 'D11']);
  const stages = ['Pending', 'Ongoing', 'Completed'];
  const readWeeklyStatus = getDutyStatus;

  function occurrences(week, duty) {
    const saved = readWeeklyStatus(week, duty);
    const pair = String(saved).split('|');
    if (pair.length === 2 && pair.every(value => stages.includes(value))) return pair;
    // A completed legacy week stays complete. An ongoing week starts in slot one.
    return [stages.includes(saved) ? saved : 'Pending', saved === 'Completed' ? 'Completed' : 'Pending'];
  }

  getDutyStatus = function (week, duty) {
    if (!twiceWeekly.has(duty.id)) return readWeeklyStatus(week, duty);
    const [first, second] = occurrences(week, duty);
    return first === second ? first : 'Ongoing';
  };

  function renderOccurrenceButtons(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const week = snapToMonday(state.selectedDate);
    const duties = getBalancedDuties();
    for (const original of container.querySelectorAll('button[onclick^="cycleDutyStatus("]')) {
      const match = /^cycleDutyStatus\('([^']+)'\)$/.exec(original.getAttribute('onclick'));
      if (!match || !twiceWeekly.has(match[1])) continue;
      const duty = duties.find(item => item.id === match[1]);
      if (!duty) continue;
      const group = document.createElement('div');
      group.className = 'flex flex-col items-start gap-1 shrink-0';
      group.setAttribute('role', 'group');
      group.setAttribute('aria-label', state.lang === 'zh' ? duty.title_zh : duty.title_en);
      occurrences(week, duty).forEach((value, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'rounded-full px-2 py-1 text-xs font-bold whitespace-nowrap cursor-pointer ' + getStatusBadgeClasses(value);
        button.textContent = (index + 1) + '/2 · ' + translateStatus(value);
        button.onclick = () => {
          const pair = occurrences(week, duty);
          pair[index] = stages[(stages.indexOf(pair[index]) + 1) % stages.length];
          state.statuses[getStatusKey(week, duty.id)] = pair.join('|');
          safeSetStorage('nba_lab_statuses', JSON.stringify(state.statuses));
          renderAll();
          showToast(duty.id + ' · ' + (index + 1) + '/2 · ' + translateStatus(pair[index]));
          window.persistDutyMark(getStatusKey(week, duty.id));
        };
        group.append(button);
      });
      original.replaceWith(group);
    }
  }

  function withOccurrenceButtons(render, containerId) {
    return function (...args) {
      render.apply(this, args);
      renderOccurrenceButtons(containerId);
    };
  }

  renderHeaderAndControls = withOccurrenceButtons(renderHeaderAndControls, 'spotlight-panel');
  renderRosterView = withOccurrenceButtons(renderRosterView, 'duty-grid');
  renderHomeView = withOccurrenceButtons(renderHomeView, 'view-home');
})();

// Load the dashboard navigation after the main application has initialized.
function loadDashboardNavigation() {
  import('./mobile-navigation.js?v=52858a071').catch(error => {
    const fallback = document.getElementById('mobile-liquid-dock');
    if (fallback) {
      fallback.style.removeProperty('display');
      fallback.style.visibility = 'visible';
    }
    console.error('Mobile navigation initialization failed', error);
  });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', loadDashboardNavigation, {once:true});
else loadDashboardNavigation();

import('./meeting-calendar.js').catch(error => console.error('Meeting calendar initialization failed', error));

/* Each duty click commits one mark. Shared edits stay in the administrator's
   current tab until Save changes succeeds against its original revision. */
(() => {
  const originalApply = applyCloudPayload;
  const fields = 'dutyNotes dutySwaps meetingSwaps roleOverrides customMembers slotDutyOverrides meetingOverrides meetingRuleOverrides meetingHeaderOverrides navLabelOverrides homeAnnouncement monthlyOverrides truckOverrides trashRuleOverrides logoUrl'.split(' ');
  const lockButton = document.getElementById('btn-admin-lock');
  const save = document.createElement('button');
  save.type = 'button';
  save.className = lockButton.className;
  lockButton.after(save);
  const style = document.createElement('style');
  style.textContent = 'html[data-duty-only] :is([onclick^="toggleDutyNoteEditor"],[onclick^="openSwapModal"],#btn-open-swap,#btn-open-swap-mobile){display:none!important}';
  document.head.append(style);
  let token = '', revision = 0, baseline = {}, statusBase = {}, ready = false, saving = false;
  let queue = Promise.resolve();
  const label = (en, zh) => state.lang === 'zh' ? zh : en;
  function refreshControls() {
    state.isAdmin = Boolean(token);
    document.documentElement.toggleAttribute('data-duty-only', !token);
    save.hidden = !token;
    save.style.display = token ? '' : 'none';
    save.disabled = saving || !Object.keys(changes()).length;
    save.textContent = label('Save changes', '儲存變更');
  }
  function changes() {
    const result = {};
    if (token) for (const key of fields) {
      if (JSON.stringify(state[key]) !== baseline[key]) result[key] = state[key];
    }
    return result;
  }
  function remember() {
    baseline = Object.fromEntries(fields.map(key => [key, JSON.stringify(state[key])]));
  }
  async function post(body) {
    const response = await fetch(DEFAULT_GAS_URL, {method:'POST', redirect:'follow', body:JSON.stringify(body)});
    const result = await response.json();
    if (!result.ok) throw Error(result.error || 'Save failed');
    return result;
  }
  async function read() {
    const r = await fetch(DEFAULT_GAS_URL + '?api=1&t=' + Date.now(), {cache:'no-store'});
    const data = await r.json();
    if (data.error) throw Error(data.error);
    return data;
  }
  applyCloudPayload = function(data) {
    if (!data || data.error || token && Object.keys(changes()).length) return;
    originalApply(data);
    revision = data.adminRevision || 0;
    statusBase = {...(data.statuses || {})};
    state.statuses = {...statusBase};
    ready = true;
    remember();
    refreshControls();
  };
  pullFromGas = function() {
    return read().then(data => { applyCloudPayload(data); renderAll(); }).catch(e => showToast(e.message));
  };
  state.isAdmin = false;
  safeSetStorage('nba_lab_is_admin','false',true);
  function sendMark(key) {
    if (!ready) { showToast(label('Refresh before marking a duty.', '請重新整理後再標記勤務。')); pullFromGas(); return; }
    const previous = statusBase[key] || null, value = state.statuses[key];
    statusBase[key] = value;
    queue = queue.then(() => post({action:'markDuty',key,value,previous})).catch(async error => {
      showToast(error.message);
      const data = await read();
      statusBase = {...(data.statuses || {})}; state.statuses = {...statusBase};
      safeSetStorage('nba_lab_statuses',JSON.stringify(state.statuses)); renderAll();
    });
  }
  window.persistDutyMark = sendMark;
  const cycle = cycleDutyStatus;
  let dutyKey = '';
  cycleDutyStatus = function(id) {
    dutyKey = getStatusKey(snapToMonday(state.selectedDate), id);
    try { cycle(id); } finally { dutyKey = ''; }
  };
  pushFullStateToCloud = function() {
    if (dutyKey) return sendMark(dutyKey);
    refreshControls();
    if (token) showToast(label('Draft updated. Click Save changes to publish.', '草稿已更新，請按「儲存變更」發布。'));
  };
  lockButton.addEventListener('click', async event => {
    event.preventDefault(); event.stopImmediatePropagation();
    try {
      if (token) {
        if (Object.keys(changes()).length && !confirm(label('Discard your unsaved edits?', '要捨棄尚未儲存的變更嗎？'))) return;
        token = ''; location.reload(); return;
      }
      const email = prompt(label('Enter your admin email address', '請輸入管理員電子郵件'));
      if (!email) return;
      await post({action:'adminCode', email});
      const code = prompt(label('Enter the code sent to your email', '請輸入寄到您信箱的驗證碼'));
      if (!code) return;
      const login = await post({action:'adminLogin',email,code:code.trim()});
      applyCloudPayload(await read()); token = login.token;
      refreshControls(); renderAll();
    } catch (error) { showToast(error.message); }
  },true);
  save.addEventListener('click', async () => {
    if (saving) return;
    const patch = changes();
    if (!Object.keys(patch).length) return;
    const submitted = Object.fromEntries(Object.entries(patch).map(([k,v]) => [k,JSON.stringify(v)]));
    saving = true; refreshControls();
    try {
      const result = await post({action:'adminSave',revision,token,changes:patch});
      revision = result.revision; Object.assign(baseline,submitted);
      showToast(label('Changes saved', '變更已儲存'));
    } catch (error) { showToast(error.message); }
    finally { saving = false; refreshControls(); }
  });
  window.addEventListener('beforeunload', event => {
    if (Object.keys(changes()).length) { event.preventDefault(); event.returnValue = ''; }
  });
  refreshControls();
})();
