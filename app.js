'use strict';

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
// A local file can open the PDF in a viewer even when downloads are blocked.
if (location.protocol === 'file:') {
  $$('a[download]').forEach(link => {
    link.removeAttribute('download');
    link.target = '_blank';
    link.rel = 'noopener';
  });
}

const header = $('header');
const menu = $('.menu-toggle');
const links = $$('nav a');
const sections = links.map(link => $(link.hash));

function setMenu(open) {
  header.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}

function updateHeader() {
  header.classList.toggle('solid', window.scrollY > 28);
  const atEnd = window.innerHeight + window.scrollY >= document.body.scrollHeight - 2;
  const active = atEnd ? sections.length - 1 :
    sections.findLastIndex(section => section.getBoundingClientRect().top <= header.offsetHeight + 50);
  links.forEach((link, i) => {
    if (i === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
menu.onclick = () => setMenu(!header.classList.contains('open'));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
header.addEventListener('focusout', event => {
  if (event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false);
});
window.addEventListener('scroll', updateHeader, {passive:true});
window.addEventListener('resize', updateHeader);
updateHeader();

const photos = $$('.hero-images img');
const intro = $('.intro');
const slides = [
  {title:$('h1').innerHTML, description:$('.intro p').textContent, action:'Explore Products'},
  {title:'Automotive<br><em>Brake Drums.</em>', description:'Two decades of cast iron manufacturing experience. We make brake drums to your drawings and machining requirements.', action:'Brake Drums', range:'auto'},
  {title:'Valves &amp;<br><em>Pumps.</em>', description:'Explore cast and machined parts for valves and pumps, from flanged housings to impellers.', action:'Valves & Pumps', range:'valves'}
];
let current = 0;

function changeSlide(offset) {
  current = (current + offset + slides.length) % slides.length;
  const slide = slides[current];
  photos.forEach((photo, i) => photo.classList.toggle('visible', i === current));
  $('h1').innerHTML = slide.title;
  $('.intro p').textContent = slide.description;
  $('#explore').firstChild.textContent = slide.action + ' ';
  $('#current').textContent = String(current + 1).padStart(2, '0');
  intro.dispatchEvent(new Event('slidechange'));
}
$('.prev').onclick = () => changeSlide(-1);
$('.next').onclick = () => changeSlide(1);
let touchStart;
$('.hero').addEventListener('touchstart', event => {
  touchStart = event.touches[0];
}, {passive:true});
$('.hero').addEventListener('touchend', event => {
  const dx = event.changedTouches[0].clientX - touchStart.clientX;
  const dy = event.changedTouches[0].clientY - touchStart.clientY;
  if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) changeSlide(dx < 0 ? 1 : -1);
}, {passive:true});

const ranges = {
  valves: {
    title: 'Valves & Pumps',
    parts: [
      [87,'Gate valve'], [89,'Butterfly valve'], [91,'Air valve'], [93,'Check valve'],
      [95,'Globe valve'], [102,'Pump casing'], [106,'Pump body'], [108,'Impeller']
    ]
  },
  engineering: {
    title: 'Engineering',
    parts: [[104,'Flanged housing'], [110,'Ribbed casting']]
  }
};
const catalog = $('#catalog');
const body = $('#catalog-body');
const quote = $('#rfq');
const form = $('#quote-form');
const icon = '<svg aria-hidden="true"><use href="#diagonal"/></svg>';
const {part, customPart} = form.elements;
for (const group of Object.values(ranges)) {
  const options = document.createElement('optgroup');
  options.label = group.title;
  group.parts.forEach(([, name]) => options.append(new Option(name)));
  part.insertBefore(options, part.querySelector('[value="other"]'));
}

function updateComponent() {
  const other = part.value === 'other';
  customPart.disabled = !other;
  customPart.closest('label').hidden = !other;
}
part.addEventListener('change', updateComponent);

function showRange(range) {
  const group = ranges[range];
  const preview = $('.range[data-range="' + range + '"] .range-art img');
  if (!preview) return;
  const image = '<img src="' + preview.src + '" alt="' + preview.alt + '">';
  if (group) {
    $('#catalog-title').textContent = group.title;
    body.innerHTML = `<div class="catalog-preview">
      <figure>${image}</figure>
      <p>Select a component to request a quote.</p>
    </div><div class="product-list">` +
      group.parts.map(([id,name]) => '<button data-quote="' + name + '"><img src="assets/products/' + id + '.webp" alt="">' + name + icon + '</button>').join('') +
      '</div><button class="btn" data-quote="other">Enquire about another part ' + icon + '</button>';
  } else if (range === 'agriculture') {
    $('#catalog-title').textContent = 'Agriculture';
    body.innerHTML = `<div class="catalog-preview">
      <figure>${image}</figure>
      <p>Include the part name, drawing reference, material grade and quantity. Attach your drawing when you send the enquiry.</p>
    </div>
    <button class="btn" data-quote="Agricultural casting">Request a Quote ${icon}</button>`;
  } else if (range === 'auto') {
    $('#catalog-title').textContent = 'Automotive brake drums';
    body.innerHTML = '<div class="catalog-preview"><figure>' + image + '</figure><p>For a brake drum quote, include the drawing or part reference, drum diameter, mounting pattern and quantity. Let us know whether you need a raw casting or a fully machined drum.</p></div><button class="btn" data-quote="Brake drum">Request a Brake Drum Quote ' + icon + '</button>';
  } else {
    return;
  }
  catalog.dataset.range = range;
  catalog.classList.toggle('with-parts', Boolean(group));
  catalog.showModal();
  catalog.scrollTop = 0;
}

$('#explore').onclick = event => {
  if (slides[current].range) {
    event.preventDefault();
    showRange(slides[current].range);
  }
};
document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.hasAttribute('data-close')) button.closest('dialog').close();
  if (button.dataset.range) showRange(button.dataset.range);
  if (button.hasAttribute('data-quote')) {
    if (catalog.open) catalog.close();
    if (button.dataset.quote !== '') part.value = button.dataset.quote;
    editQuote();
    quote.showModal();
    quote.scrollTop = 0;
  }
});
$$('dialog').forEach(dialog => dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
}));

function editQuote() {
  updateComponent();
  $('#review').hidden = true;
  form.hidden = false;
  $('#quote-title').textContent = 'Request a Quote';
  $('#feedback').textContent = '';
}
$('#edit').onclick = () => {
  editQuote();
  form.elements.buyer.focus();
};
form.addEventListener('input', event => event.target.setCustomValidity(''));
form.onsubmit = event => {
  event.preventDefault();
  const component = part.value === 'other' ? customPart : part;
  for (const input of [form.elements.buyer, component]) {
    if (!input.value.trim()) {
      input.setCustomValidity('Please fill in this field.');
      input.reportValidity();
      return;
    }
  }
  const {buyer, company, email, quantity, notes} = Object.fromEntries(new FormData(form));
  const subject = 'Quote request — ' + component.value.trim();
  const message = [
    'Hello Armour Technocast India,', '', 'Please quote for the following requirement.', '',
    'Component: ' + component.value.trim(), 'Quantity: ' + (quantity ? quantity + ' pieces' : 'To be confirmed'),
    notes.trim(), '', buyer.trim(), company.trim(), email
  ].join('\n').replace(/\n{3,}/g, '\n\n');
  $('#compose').href = 'mailto:info@armourcasttech.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(message);
  $('#review pre').textContent = message;
  form.hidden = true;
  $('#review').hidden = false;
  $('#quote-title').textContent = 'Review your enquiry';
  quote.scrollTop = 0;
  $('#compose').focus({preventScroll:true});
};
$('#copy').onclick = async () => {
  const content = $('#review pre');
  try {
    await navigator.clipboard.writeText(content.textContent);
    $('#feedback').textContent = 'Enquiry copied. Paste it into your email to info@armourcasttech.com.';
  } catch {
    const selection = window.getSelection();
    selection.selectAllChildren(content);
    $('#feedback').textContent = 'Select Copy, then paste the message into your email.';
  }
};
