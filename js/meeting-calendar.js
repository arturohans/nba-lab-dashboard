// Calendar subscriptions use the same Apps Script deployment as schedule saves.
const header = document.getElementById('mtg-header-block');
const trigger = document.createElement('button');
trigger.type = 'button';
trigger.className = 'px-3 py-2 rounded-lg text-xs font-semibold bg-teal-700 text-white';
header.after(trigger);
document.body.insertAdjacentHTML('beforeend', "<dialog id=\"calendar-sync-dialog\" class=\"rounded-2xl p-6 shadow-xl m-auto max-w-sm w-full\"><form method=\"post\" target=\"_blank\" id=\"calendar-sync-form\" class=\"space-y-4\"><h2 class=\"font-bold text-lg\">Sync my meetings</h2><p class=\"text-sm\">Get a personal calendar link and email notifications when your meetings change.</p><input type=\"hidden\" name=\"calendar\" value=\"subscribe\"><label class=\"block\">Lab member<select required name=\"member\" class=\"block w-full rounded border p-2\"></select></label><label class=\"block\">Email<input required type=\"email\" name=\"email\" autocomplete=\"email\" class=\"block w-full rounded border p-2\"></label><div class=\"flex gap-4\"><button type=\"submit\" class=\"rounded bg-teal-700 text-white px-3 py-2\">Email my link</button><button type=\"button\" id=\"close-calendar-sync\">Close</button></div></form></dialog>");
const style = document.createElement('style');
style.textContent = "#calendar-sync-dialog{--bg:#102d29;--fg:#f4f6e8;--line:#557668;--accent:#ebd193}\n#calendar-sync-dialog::backdrop{background:#071b2666}\n#calendar-sync-dialog[open]{animation:meeting-sync-in .24s ease-out}\n@keyframes meeting-sync-in{from{opacity:0;transform:translateY(14px) scale(.97)}to{opacity:1;transform:none}}\n#calendar-sync-dialog :is(input:not([type=hidden]),select){background:var(--bg);color:var(--fg);border-color:var(--line);border-radius:12px;font-size:16px;margin-top:5px;min-height:44px}\n#calendar-sync-dialog button{min-height:44px;border-radius:12px;padding:8px 14px}\n#calendar-sync-dialog button[type=submit]{background:var(--accent)!important;color:var(--bg)!important}\n@media(max-width:640px){#calendar-sync-dialog{margin:auto auto max(12px,env(safe-area-inset-bottom));background:linear-gradient(150deg,#ffffff22,transparent 55%),color-mix(in srgb,var(--bg) 84%,transparent);-webkit-backdrop-filter:blur(24px) saturate(150%);backdrop-filter:blur(24px) saturate(150%);box-shadow:inset 0 1px 0 #ffffff60,0 12px 42px #00151c50}}\n@media(prefers-reduced-motion:reduce){#calendar-sync-dialog[open]{animation:none}}\n\n";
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
