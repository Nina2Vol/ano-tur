'use strict';

function goal(name) {
  window.ym?.(116061986, 'reachGoal', name);
}

if (['imake', 'arctic', 'inhub', 'powertech'].some(id => document.body.classList.contains('p-' + id))) {
  goal('ano_case_view');
}
document.addEventListener('click', event => {
  const link = event.target.closest('a[href]');
  if (!link) return;
  if (link.protocol === 'mailto:') goal('ano_email_click');
  else if (link.hash === '#partners') goal('ano_partner_view');
  else if (link.hash === '#contact') goal('ano_contact_click');
}, true);

const menu = document.getElementById('menu');
const menuButton = document.querySelector('.open-menu');
const filter = document.getElementById('filter');

function openDialog(dialog, trigger) {
  trigger.setAttribute('aria-expanded', 'true');
  dialog.addEventListener('close', () => trigger.setAttribute('aria-expanded', 'false'), {once:true});
  dialog.showModal();
  dialog.querySelector('.close').focus({preventScroll:true});
  dialog.scrollTop = 0;
}
menuButton.addEventListener('click', () => openDialog(menu, menuButton));
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.addEventListener('click', event => {
    if (event.target.closest('a, .close')) dialog.close();
  });
}
matchMedia('(min-width:761px)').addEventListener('change', event => {
  if (event.matches) document.querySelector('dialog[open]')?.close();
});

if (filter) {
  const toggle = document.querySelector('.filter-toggle');
  const buttons = [...document.querySelectorAll('.filters button')];
  const options = [...filter.querySelectorAll('.choices button')];
  const cards = [...document.querySelectorAll('.directory .card')];
  const matches = (card, index) => index === 0 || card.dataset.cats.split(' ').includes(String(index));
  let current = 0;
  let selection = 0;

  function select(index) {
    selection = index;
    options.forEach((button, i) => button.setAttribute('aria-pressed', i === index));
  }
  function show(index, push) {
    if (!Number.isInteger(index) || !buttons[index]) index = 0;
    if (push && index !== current) {
      const url = new URL(location.href);
      if (index) url.searchParams.set('filter', index);
      else url.searchParams.delete('filter');
      history.pushState(null, '', url);
    }
    current = index;
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', i === index));
    toggle.querySelector('span').textContent = buttons[index].textContent;
    cards[0].classList.toggle('featured', !index);
    cards[0].classList.toggle('blue', !index);
    cards.forEach(card => { card.hidden = !matches(card, index); });
    document.getElementById('counter').textContent = 'Показано материалов — ' + cards.filter(card => !card.hidden).length;
  }
  function readURL() {
    show(Number(new URL(location.href).searchParams.get('filter')), false);
  }
  options.forEach((button, i) => {
    button.dataset.count = cards.filter(card => matches(card, i)).length;
    button.addEventListener('click', () => select(i));
    buttons[i].addEventListener('click', () => show(i, true));
  });
  toggle.addEventListener('click', () => {
    select(current);
    openDialog(filter, toggle);
  });
  document.getElementById('apply').addEventListener('click', () => {
    show(selection, true);
    filter.close();
  });
  addEventListener('popstate', readURL);
  readURL();
}

// Составляем письмо локально. Поля формы не отправляются на сервер.
const form = document.getElementById('request');
const [person, company, contact] = form.querySelectorAll('input');
function trackFirstInput(event) {
  if (event.target.type === 'checkbox' || !event.target.value.trim()) return;
  form.removeEventListener('input', trackFirstInput);
  goal('ano_form_start');
}
form.addEventListener('input', trackFirstInput);
const message = form.querySelector('textarea');
const draft = document.getElementById('draft');
const result = draft.querySelector('textarea');
const statusText = draft.querySelector('[role=status]');

// Меняем только первую букву, в том числе после вставки текста.
// Возвращаем каретку после замены, чтобы следующий символ не затёр первый.
function capitalizeName() {
  const match = /^(\s*)(\p{L})/u.exec(person.value);
  if (!match) return;
  const [, space, first] = match;
  const capital = first.toLocaleUpperCase('ru-RU');
  if (capital !== first) {
    const { selectionStart, selectionEnd, selectionDirection } = person;
    const shift = position => position < match[0].length ? position : position + capital.length - first.length;
    person.setRangeText(capital, space.length, match[0].length);
    person.setSelectionRange(shift(selectionStart), shift(selectionEnd), selectionDirection);
  }
}
person.addEventListener('input', event => {
  if (!event.isComposing) capitalizeName();
});
person.addEventListener('compositionend', capitalizeName);
person.addEventListener('change', capitalizeName);

function validateFields() {
  const details = contact.value.trim();
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(details);
  const isPhone = /^\+?[\d ()-]+$/.test(details) && /^\d{7,15}$/.test(details.replace(/\D/g, ''));
  person.setCustomValidity(person.value && !person.value.trim() ? 'Укажите ваше имя' : '');
  contact.setCustomValidity(details && (isEmail || isPhone) ? '' : 'Введите телефон с кодом города или электронную почту');
  message.setCustomValidity(message.value && !message.value.trim() ? 'Опишите задачу' : '');
}
form.addEventListener('input', () => {
  validateFields();
  draft.hidden = true;
  result.value = '';
  statusText.textContent = '';
});
form.addEventListener('submit', event => {
  event.preventDefault();
  capitalizeName();
  validateFields();
  if (!form.reportValidity()) return;
  const lines = [
    'Здравствуйте!', '', message.value.trim(), '',
    'Имя — ' + person.value.trim(),
    ...(company.value.trim() ? ['Организация — ' + company.value.trim()] : []),
    'Для связи — ' + contact.value.trim()
  ];
  result.value = lines.join('\n');
  draft.hidden = false;
  goal('ano_draft_ready');
  statusText.textContent = 'Если почта не открылась, скопируйте текст и отправьте его на ' + form.dataset.address;
  draft.scrollIntoView({block:'nearest'});
  const subject = encodeURIComponent('Обсудить проект с АНО ТУР');
  location.href = 'mailto:' + form.dataset.address + '?subject=' + subject + '&body=' + encodeURIComponent(lines.join('\r\n'));
});
draft.querySelector('.copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(result.value);
    statusText.textContent = 'Текст скопирован';
  } catch {
    result.focus();
    result.select();
    statusText.textContent = 'Скопируйте выделенный текст';
  }
});
form.querySelector('[type=submit]').disabled = false;

// Первые экраны проигрываются средствами CSS. Для остальных рисунков ждём,
// пока появится точка, из которой растут лучи. Повторно их не запускаем.
if ('IntersectionObserver' in window) {
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const drawings = document.querySelectorAll(
    '.contact .rays, .step-visual .rays, .foot, .blue h2 mark, .project-row + .project-row, .reason + .reason, .passport dl > div'
  );
  const observer = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      const drawing = target.closest('.rays') || target;
      drawing.classList.replace('waiting', 'drawn');
      observer.unobserve(target);
    }
  }, { threshold: 0.2 });

  function useMotion() {
    observer.disconnect();
    for (const drawing of drawings) {
      drawing.classList.remove('waiting', 'drawn');
      if (!motion.matches) continue;
      drawing.classList.add('waiting');
      observer.observe(drawing.querySelector('[data-origin]') || drawing);
    }
  }
  useMotion();
  motion.addEventListener('change', useMotion);
}
