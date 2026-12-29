const KEY = 'ai-road-v1';
const STAGES = ['يعني إيه Automation', 'APIs و JSON و Webhooks', 'أساسيات n8n', 'AI Agents', 'مشاريع عملية'];
const LESSONS = [
  ['الفرق بين الشغل اليدوي والأتمتة', 'Trigger و Action و Workflow'],
  ['يعني إيه API و HTTP request', 'قراءة وكتابة JSON', 'استقبال Webhook'],
  ['واجهة n8n وأول workflow', 'نقل البيانات بين الـ nodes', 'الشروط ومعالجة الأخطاء'],
  ['ربط موديل AI بـ workflow', 'الـ Agent والأدوات والذاكرة'],
  ['اختيار مشكلة حقيقية وحلها', 'التجربة والتوثيق']
];
const PROJECTS = [
  ['رسالة تذكير يومية', 'Schedule trigger يبعتلك رسالة على Telegram.'],
  ['حفظ ردود فورم', 'Webhook يستقبل البيانات ويحفظها في Google Sheets.'],
  ['ملخص أخبار', 'اسحب RSS، لخصه بالـ AI، وابعته لنفسك كل يوم.'],
  ['تصنيف الإيميلات', 'AI يصنف الرسائل ويجهز مسودة رد تراجعها بنفسك.'],
  ['Agent خدمة عملاء', 'يرد من ملف معلومات ويحوّل الأسئلة الصعبة لإنسان.']
];
const SOURCES = [
  ['Nate Herk', 'إنجليزي', 'شرح n8n و Claude Code وبناء الأتمتة بلغة بسيطة.', 'https://www.youtube.com/@nateherk'],
  ['Nick Saraev', 'إنجليزي', 'بناء أنظمة أتمتة بالـ AI وبيعها كخدمة.', 'https://www.youtube.com/@nicksaraev'],
  ['تعلم AI Automation بالعربية', 'عربي', 'Playlist لقناة Syntax من الصفر باستخدام n8n و Claude.', 'https://www.youtube.com/playlist?list=PLoKsKWq4AoXg6H-d2Anz9kroUyPvW6fBB'],
  ['كورس n8n بالعربي', 'عربي', 'فيديو كورس n8n.', 'https://www.youtube.com/watch?v=k3G0EYEVM50']
];

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const defaults = () => ({
  lessons: LESSONS.flatMap((list, stage) => list.map(title => ({ id: uid(), stage, title, done: false, note: '' }))),
  sources: SOURCES.map(([name, lang, desc, url]) => ({ id: uid(), name, lang, desc, url }))
});

let data;
try { data = JSON.parse(localStorage.getItem(KEY)); } catch {}
if (!data) data = defaults();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { alertBar(); } };
const alertBar = () => view.insertAdjacentHTML('afterbegin', '<p class="card">الحفظ مش شغال في المتصفح ده.</p>');

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const actions = (type, id) => `<button data-edit="${type}" data-id="${id}">تعديل</button><button data-del="${type}" data-id="${id}">مسح</button>`;
const byStage = draw => STAGES.map((name, i) => {
  const list = data.lessons.filter(l => l.stage === i);
  return `<h2>${i + 1}. ${name}</h2>` + (list.map(draw).join('') || '<p class="muted">مفيش دروس في المرحلة دي.</p>');
}).join('');

const pages = {
  map: () => '<h1>خريطة التعلم</h1><button class="primary" data-edit="lessons">إضافة درس</button>' +
    byStage(l => `<div class="card"><h3>${l.done ? '✓ ' : ''}${esc(l.title)}</h3><div class="row">${actions('lessons', l.id)}</div></div>`),
  sources: () => '<h1>المصادر</h1><p><button class="primary" data-edit="sources">إضافة مصدر</button></p><br>' +
    (data.sources.map(s => `<div class="card"><h3>${esc(s.name)}</h3><p class="muted">${esc(s.lang)}</p><p>${esc(s.desc)}</p>
      <div class="row"><a class="btn primary" href="${esc(s.url)}" target="_blank" rel="noopener">افتح اللينك</a>${actions('sources', s.id)}</div></div>`).join('') || '<p class="muted">مفيش مصادر. ضيف أول واحد.</p>'),
  projects: () => '<h1>المشاريع</h1>' + PROJECTS.map(([t, d], i) => `<div class="card"><h3>${i + 1}. ${t}</h3><p>${d}</p></div>`).join(''),
  progress: () => '<h1>تقدمي</h1><div class="card" id="bar"></div>' +
    byStage(l => `<div class="card"><label class="check"><input type="checkbox" data-done="${l.id}" ${l.done ? 'checked' : ''}>${esc(l.title)}</label>
      <textarea rows="2" data-note="${l.id}" aria-label="ملاحظات" placeholder="ملاحظاتك">${esc(l.note)}</textarea></div>`)
};

function updateBar() {
  const bar = document.getElementById('bar');
  if (!bar) return;
  const total = data.lessons.length, done = data.lessons.filter(l => l.done).length;
  const pct = total ? Math.round(done / total * 100) : 0;
  bar.innerHTML = `<p>خلصت ${done} من ${total} (${pct}%)</p><progress max="100" value="${pct}"></progress>`;
}

function render() {
  const page = pages[location.hash.slice(1)] ? location.hash.slice(1) : 'map';
  view.innerHTML = pages[page]();
  document.querySelectorAll('nav a').forEach(a =>
    a.hash === '#' + page ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  updateBar();
}

const field = (label, name, value, type = 'text') => `<label>${label}<input name="${name}" type="${type}" value="${esc(value || '')}" required></label>`;

function openForm(type, id) {
  const item = data[type].find(x => x.id === id) || {};
  const fields = type === 'sources'
    ? field('الاسم', 'name', item.name) + field('اللغة', 'lang', item.lang) + field('الوصف', 'desc', item.desc) + field('اللينك', 'url', item.url, 'url')
    : field('اسم الدرس', 'title', item.title) + `<label>المرحلة<br><select name="stage">${STAGES.map((s, i) => `<option value="${i}" ${item.stage === i ? 'selected' : ''}>${s}</option>`).join('')}</select></label>`;
  dialog.innerHTML = `<form>${fields}<div class="row"><button class="primary">حفظ</button><button type="button" id="cancel">إلغاء</button></div></form>`;
  cancel.onclick = () => dialog.close();
  dialog.querySelector('form').onsubmit = e => {
    e.preventDefault();
    const values = Object.fromEntries(new FormData(e.target));
    if (type === 'sources' && !/^https?:\/\//i.test(values.url)) {
      e.target.url.setCustomValidity('اللينك لازم يبدأ بـ https://');
      e.target.url.oninput = () => e.target.url.setCustomValidity('');
      return e.target.reportValidity();
    }
    if (type === 'lessons') values.stage = Number(values.stage);
    if (id) Object.assign(item, values);
    else data[type].push({ id: uid(), done: false, note: '', ...values });
    save(); dialog.close(); render();
  };
  dialog.showModal();
}

view.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.edit) openForm(b.dataset.edit, b.dataset.id);
  if (b.dataset.del) {
    if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'دوس تاني للتأكيد'; return; }
    data[b.dataset.del] = data[b.dataset.del].filter(x => x.id !== b.dataset.id);
    save(); render();
  }
});
view.addEventListener('input', e => {
  const { done, note } = e.target.dataset;
  const lesson = data.lessons.find(l => l.id === (done || note));
  if (!lesson) return;
  if (done) lesson.done = e.target.checked;
  else lesson.note = e.target.value;
  save(); updateBar();
});
window.addEventListener('hashchange', () => { render(); scrollTo(0, 0); });
render();
