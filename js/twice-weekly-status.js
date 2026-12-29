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
  const fields = 'dutySwaps meetingSwaps roleOverrides customMembers slotDutyOverrides meetingOverrides meetingRuleOverrides meetingHeaderOverrides navLabelOverrides homeAnnouncement monthlyOverrides truckOverrides trashRuleOverrides logoUrl'.split(' ');
  const lockButton = document.getElementById('btn-admin-lock');
  const save = document.createElement('button');
  save.type = 'button';
  save.className = lockButton.className;
  lockButton.after(save);
  const style = document.createElement('style');
  style.textContent = 'html[data-duty-only] :is([onclick^="openSwapModal"],#btn-open-swap,#btn-open-swap-mobile){display:none!important}';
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
    originalApply({...data, dutyNotes:data.dutyNotes || {}});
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
  const readCoverage = getDutyNote;
  getDutyNote = function(week, id) {
    return String(readCoverage(week, id)).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  };
  saveDutyNote = async function(id, text) {
    if (!ready) {
      showToast(label('Refresh before saving a coverage note.', '請重新整理後再儲存代理備註。'));
      return;
    }
    const key = getStatusKey(snapToMonday(state.selectedDate), id);
    const value = text.trim();
    try {
      await post({action:'saveCoverageNote', key, value, previous:state.dutyNotes[key] || ''});
      if (value) state.dutyNotes[key] = value;
      else delete state.dutyNotes[key];
      safeSetStorage('nba_lab_duty_notes', JSON.stringify(state.dutyNotes));
      renderRosterView();
      showToast(label('Coverage note saved.', '代理備註已儲存。'));
    } catch (error) { showToast(error.message); }
  };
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
  const pendingKey = 'nba_lab_pending_admin_email';
  const dialog = document.createElement('dialog');
  dialog.setAttribute('aria-labelledby','lab-signin-title');
  dialog.style.cssText = 'margin:auto;width:min(90vw,24rem);padding:1.25rem;border-radius:1rem;color:CanvasText;background:Canvas;box-shadow:0 12px 48px #0005';
  dialog.innerHTML = '<form style="display:grid;gap:.8rem"><h2 id="lab-signin-title" style="font-weight:bold"></h2><label></label><input required style="padding:.6rem;border:1px solid;border-radius:.5rem;color:inherit;background:transparent;font-size:16px"><p role="status" aria-live="polite"></p><button type="submit" style="padding:.6rem;border-radius:.5rem;background:#126661;color:white"></button><button type="button" data-alternate></button><button type="button" data-close></button></form>';
  document.body.append(dialog);
  const form = dialog.querySelector('form'), field = form.querySelector('input');
  const caption = form.querySelector('label'), message = form.querySelector('[role=status]');
  const submit = form.querySelector('[type=submit]'), alternate = form.querySelector('[data-alternate]');
  field.id = 'lab-admin-signin-field'; caption.htmlFor = field.id;
  let pending = '';
  try { pending = sessionStorage.getItem(pendingKey) || ''; } catch (_) {}
  let busy = false;
  function rememberEmail(email) {
    pending = email;
    try { if (email) sessionStorage.setItem(pendingKey,email); else sessionStorage.removeItem(pendingKey); } catch (_) {}
  }
  function drawSignIn() {
    dialog.querySelector('h2').textContent = label('Admin sign-in','管理員登入');
    caption.textContent = pending ? label('Verification code','驗證碼') : label('Admin email','管理員電子郵件');
    field.type = pending ? 'text' : 'email';
    field.autocomplete = pending ? 'one-time-code' : 'email';
    field.autocapitalize = 'none'; field.spellcheck = false; field.value = '';
    message.textContent = pending ? label('Enter the code from the email sent to ','請輸入寄至以下信箱的驗證碼：') + pending : '';
    submit.textContent = pending ? label('Sign in','登入') : label('Send code','寄送驗證碼');
    alternate.textContent = pending ? label('Request a new code','重新索取驗證碼') : label('I already have a code','我已經有驗證碼');
    form.querySelector('[data-close]').textContent = label('Close','關閉');
  }
  function openSignIn() { drawSignIn(); if (!dialog.open) dialog.showModal(); }
  form.querySelector('[data-close]').onclick = () => dialog.close();
  alternate.onclick = () => {
    if (busy) return;
    if (pending) {
      const email = pending; rememberEmail(''); drawSignIn(); field.value = email;
    } else {
      if (!field.reportValidity()) return;
      rememberEmail(field.value.trim()); drawSignIn();
    }
    field.focus();
  };
  form.onsubmit = async event => {
    event.preventDefault();
    if (busy) return;
    busy = true; submit.disabled = alternate.disabled = true;
    try {
      if (!pending) {
        const email = field.value.trim();
        await post({action:'adminCode',email}); rememberEmail(email); drawSignIn();
        if (dialog.open) field.focus();
      } else {
        const data = await read();
        const login = await post({action:'adminLogin',email:pending,code:field.value.trim()});
        applyCloudPayload(data); token = login.token; rememberEmail('');
        dialog.close(); field.value = ''; refreshControls(); renderAll();
      }
    } catch (error) { message.textContent = error.message; }
    finally { busy = false; submit.disabled = alternate.disabled = false; }
  };
  lockButton.addEventListener('click', event => {
    event.preventDefault(); event.stopImmediatePropagation();
    if (token) {
      if (Object.keys(changes()).length && !confirm(label('Discard your unsaved edits?', '要捨棄尚未儲存的變更嗎？'))) return;
      token = ''; location.reload(); return;
    }
    openSignIn();
  },true);
  if (pending) openSignIn();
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

/* Graduations take effect at the start of the December 28 duty week.
   Keep the historical rotation slots when calculating each week's base roster. */
(() => {
  const effective = '2026-12-28';
  const alumni = new Set(['M02','M05','M19']);
  const allMembers = getActiveMembers;
  const baseSlots = getActiveSlotNumbers;
  const baseOccupants = getMembersForSlot;
  const baseDuties = getDutiesForMember;
  const saveRoster = saveCustomMembersList;
  let includeAlumni = false;
  getActiveMembers = function() {
    const list = allMembers();
    if (includeAlumni || snapToMonday(state.selectedDate) < effective) return list;
    const formerNames = new Set(list.filter(m => alumni.has(m.id)).map(m => m.en));
    return list.filter(m => !alumni.has(m.id)).map(m => ({
      ...m, pairedWith: (m.pairedWith || '').split(', ').filter(n => n && !formerNames.has(n)).join(', ') || null
    }));
  };
  getActiveSlotNumbers = function() {
    includeAlumni = true;
    try { return baseSlots(); } finally { includeAlumni = false; }
  };
  saveCustomMembersList = function(list) {
    const stored = state.customMembers?.length ? state.customMembers : MEMBERS;
    const archived = stored.filter(m => alumni.has(m.id) && !list.some(item => item.id === m.id));
    saveRoster([...list, ...archived]);
  };

  function weeklyAssignments(shift, monday) {
    const duties = getBalancedDuties();
    const groups = duties.map(duty => ({
      duty,
      members: duty.slots.flatMap(slot => baseOccupants(slot, shift, monday)
        .filter(m => !alumni.has(m.id)).map(member => ({member, slot}))),
      target: ['D01','D02'].includes(duty.id) ? 3 : 1
    }));
    const shared = groups.filter(group => group.target === 3);
    for (const group of groups) {
      if (group.duty.id === 'D15') continue;
      while (group.members.length < group.target) {
        const donor = shared.find(item => item.members.length > item.target);
        if (!donor) break;
        let index = donor.members.length - 1;
        if (monday === effective && group.duty.id === 'D14') {
          const hans = donor.members.findIndex(item => item.member.id === 'M13');
          if (hans >= 0) index = hans;
        }
        const [entry] = donor.members.splice(index, 1);
        entry.slot = group.duty.slots.find(slot => !group.members.some(item => item.slot === slot)) ?? group.duty.slots[0];
        group.members.push(entry);
      }
    }
    return groups;
  }
  getMembersForSlot = function(slot, shift, monday = snapToMonday(state.selectedDate)) {
    if (monday < effective) return baseOccupants(slot, shift, monday);
    const group = weeklyAssignments(shift, monday).find(g => g.duty.slots.includes(slot));
    return group ? group.members.filter(entry => entry.slot === slot).map(entry => entry.member) : [];
  };
  getDutiesForMember = function(member, shift, monday) {
    if (!monday) {
      const next = parseLocalDate(snapToMonday(state.selectedDate));
      next.setDate(next.getDate() + 7);
      monday = formatDate(next);
    }
    if (monday < effective) return baseDuties(member, shift, monday);
    return weeklyAssignments(shift, monday).filter(group => group.members.some(entry => entry.member.id === member.id)).map(group => group.duty);
  };
})();

/* Sort directory rows only. Duty calculations keep their original slot order. */
(() => {
  const directoryOrder = ["miki","angel","bertha","lingfang","rita","szuhui","yu","natasha","chelwin","monica","yiwen","yisyuan","hans","joanne","tina","yuting","iris","hannah","liana"];
  const renderDirectory = renderMatrixView;
  renderMatrixView = function(...args) {
    renderDirectory.apply(this, args);
    const body = document.getElementById('matrix-tbody');
    const week = snapToMonday(state.selectedDate);
    const shift = getWeekOffset(week);
    const members = getActiveMembers().filter(member =>
      state.selectedDuty === 'ALL' || getDutiesForMember(member, shift, week).some(duty => duty.id === state.selectedDuty)
    );
    const rows = Array.from(body.rows);
    if (rows.length !== members.length) return;
    const sorted = rows.map((row, index) => {
      const rank = directoryOrder.indexOf(String(members[index].en).toLowerCase().replace(/[\s-]+/g, ''));
      return {row, rank: rank < 0 ? directoryOrder.length : rank};
    }).sort((a, b) => a.rank - b.rank);
    body.append(...sorted.map(item => item.row));
  };
})();
