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
          pushFullStateToCloud();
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
