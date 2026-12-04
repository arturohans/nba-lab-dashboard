// Calendar subscriptions use the same Apps Script deployment as schedule saves.
const header = document.getElementById('mtg-header-block');
const trigger = document.createElement('button');
trigger.type = 'button';
trigger.className = 'px-3 py-2 rounded-lg text-xs font-semibold bg-teal-700 text-white';
header.after(trigger);
document.body.insertAdjacentHTML('beforeend', "<dialog id=\"calendar-sync-dialog\" class=\"rounded-2xl p-6 shadow-xl m-auto max-w-sm w-full\"><form method=\"post\" target=\"_blank\" id=\"calendar-sync-form\" class=\"space-y-4\"><h2 class=\"font-bold text-lg\">Sync my meetings</h2><p class=\"text-sm\">Get a personal calendar link and email notifications when your meetings change.</p><input type=\"hidden\" name=\"calendar\" value=\"subscribe\"><label class=\"block\">Lab member<select required name=\"member\" class=\"block w-full rounded border p-2\"></select></label><label class=\"block\">Email<input required type=\"email\" name=\"email\" autocomplete=\"email\" class=\"block w-full rounded border p-2\"></label><div class=\"flex gap-4\"><button type=\"submit\" class=\"rounded bg-teal-700 text-white px-3 py-2\">Email my link</button><button type=\"button\" id=\"close-calendar-sync\">Close</button></div></form></dialog>");
const style = document.createElement('style');
style.textContent = `
#calendar-sync-dialog { --surface:#fff; --ink:#0f172a; --muted:#475569; --edge:#cbd5e1; --field:#f8fafc; --focus:#0f766e; background:var(--surface); color:var(--ink); border:1px solid var(--edge); width:min(26rem,calc(100% - 28px)); max-height:85dvh; margin:auto; padding:24px; border-radius:20px; box-shadow:0 18px 60px #0f172a38 }
html.dark #calendar-sync-dialog { --surface:#2b2d31; --ink:#f2f3f5; --muted:#b5bac1; --edge:#51545c; --field:#1e1f22; --focus:#5eead4; color-scheme:dark }
html.xmas #calendar-sync-dialog { --surface:#173e34; --ink:#f4faed; --muted:#c5ddcd; --edge:#42755c; --field:#102e26; --focus:#86efac }
#calendar-sync-dialog::backdrop { background:#0f172a70 }
#calendar-sync-dialog h2 {font-size:1.25rem;line-height:1.3}
#calendar-sync-dialog p {color:var(--muted)}
#calendar-sync-dialog label {font-size:.875rem;font-weight:600}
#calendar-sync-dialog :is(input:not([type=hidden]),select) {background-color:var(--field)!important;color:var(--ink)!important;border:1px solid var(--edge)!important;border-radius:10px;font-size:16px;font-weight:400;margin-top:6px;min-height:44px}
#calendar-sync-dialog button {min-height:44px;border-radius:10px;padding:8px 16px}
#close-calendar-sync {color:var(--muted);border:1px solid var(--edge)}
#calendar-sync-dialog :focus-visible {outline:2px solid var(--focus);outline-offset:2px}
@media (prefers-reduced-motion:no-preference) {
  #calendar-sync-dialog {
    opacity:0; transform:translateY(12px) scale(.985);
    transition:opacity 180ms ease, transform 210ms cubic-bezier(.2,.75,.25,1),
      display 210ms allow-discrete, overlay 210ms allow-discrete;
  }
  #calendar-sync-dialog[open] {opacity:1;transform:none}
  #calendar-sync-dialog::backdrop {
    opacity:0;transition:opacity 180ms ease, display 210ms allow-discrete, overlay 210ms allow-discrete;
  }
  #calendar-sync-dialog[open]::backdrop {opacity:1}
  @starting-style {
    #calendar-sync-dialog[open] {opacity:0;transform:translateY(12px) scale(.985)}
    #calendar-sync-dialog[open]::backdrop {opacity:0}
  }
}
@media(max-width:640px){#calendar-sync-dialog{margin:auto auto max(12px,env(safe-area-inset-bottom));background:linear-gradient(145deg,#ffffff18,transparent 55%),color-mix(in srgb,var(--surface) 91%,transparent);-webkit-backdrop-filter:blur(24px) saturate(150%);backdrop-filter:blur(24px) saturate(150%);box-shadow:inset 0 1px 0 #ffffff40,0 12px 42px #00151c50}}

`;
document.head.append(style);
const dialog = document.getElementById('calendar-sync-dialog');
const form = dialog.querySelector('form');
const title = form.querySelector('h2');
title.id = 'calendar-sync-title';
dialog.setAttribute('aria-labelledby', title.id);
form.action = "https://script.google.com/macros/s/AKfycbxlCpbxRboRTUC0XqEtH4BIL9Hl3O8qzExIcUF16aOom7wbPU5zO-lT5LGc4nI5fa-h/exec";
function updateLanguage() {
  const zh = state.lang === 'zh';
  trigger.textContent = title.textContent = zh ? '同步我的會議' : 'Sync my meetings';
  dialog.lang = zh ? 'zh-Hant' : 'en';
  form.querySelector('p').textContent = zh ? '取得個人行事曆訂閱連結，並在會議時間變更時收到電子郵件通知。' : 'Get a personal calendar link and email updates when your meetings change.';
  form.elements.member.parentElement.firstChild.textContent = zh ? '實驗室成員' : 'Lab member';
  form.elements.email.parentElement.firstChild.textContent = zh ? '電子郵件' : 'Email';
  form.querySelector('[type=submit]').textContent = zh ? '寄送訂閱連結' : 'Email my link';
  form.querySelector('#close-calendar-sync').textContent = zh ? '關閉' : 'Close';
}
updateLanguage();
new MutationObserver(updateLanguage).observe(header, {childList:true, subtree:true, characterData:true});
trigger.addEventListener('click', () => {
  updateLanguage();
  const members = getActiveMembers().filter(m => m.en).sort((a,b) => a.en.localeCompare(b.en));
  form.elements.member.replaceChildren(new Option(state.lang === 'zh' ? '請選擇姓名' : 'Select your name', ''), ...members.map(m => new Option([m.en,m.zh].filter(Boolean).join(' · '), m.en)));
  dialog.showModal();
});
form.querySelector('#close-calendar-sync').addEventListener('click', () => dialog.close());
