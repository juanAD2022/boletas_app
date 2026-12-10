import { escapeHtml, formatCurrency, formatEventDate } from './api.js';

const AUTOPLAY_MS = 6000;

/**
 * Titular en dos tonos a partir del nombre real del concierto: el último bloque
 * de palabras va en oro. No se añade ni se inventa texto.
 */
function twoToneTitle(name) {
  const words = String(name).trim().split(/\s+/).filter(Boolean);
  const accent = words.pop() ?? '';
  const lead = words.join(' ');

  if (!lead) {
    return `<span class="slide-title-accent">${escapeHtml(accent)}</span>`;
  }

  return `<span class="slide-title-lead">${escapeHtml(lead)}</span> <span class="slide-title-accent">${escapeHtml(accent)}</span>`;
}

/**
 * Carrusel de conciertos próximos: avance automático, flechas, puntos de
 * navegación y botón de compra por concierto.
 */
export function createCarousel({ root, track, dots, shortcuts, onBuy }) {
  let events = [];
  let index = 0;
  let timer = null;

  function update() {
    const previousIndex = (index - 1 + events.length) % events.length;
    const nextIndex = (index + 1) % events.length;

    track.style.transform = '';

    track.querySelectorAll('.slide').forEach((slide, position) => {
      slide.classList.remove('is-active', 'is-left', 'is-right');
      slide.dataset.position = String(position);
      slide.setAttribute('aria-hidden', position === index ? 'false' : 'true');

      if (position === index) slide.classList.add('is-active');
      if (position === previousIndex) slide.classList.add('is-left');
      if (position === nextIndex) slide.classList.add('is-right');
    });

    dots.querySelectorAll('.dot').forEach((dot, position) => {
      dot.setAttribute('aria-current', position === index ? 'true' : 'false');
    });

    shortcuts.querySelectorAll('.event-shortcut').forEach((shortcut, position) => {
      shortcut.setAttribute('aria-current', position === index ? 'true' : 'false');
    });
  }

  function goTo(position) {
    if (events.length === 0) return;
    index = (position + events.length) % events.length;
    update();
  }

  function start() {
    stop();
    if (events.length < 2) return;
    timer = setInterval(() => goTo(index + 1), AUTOPLAY_MS);
  }

  function stop() {
    if (timer) clearInterval(timer);
    timer = null;
  }

  function render(loadedEvents) {
    events = loadedEvents;

    track.innerHTML = events
      .map(
        (event, position) => `
          <article class="slide" data-testid="slide-${position}" data-position="${position}">
            <img
              src="${escapeHtml(event.imageUrl)}"
              alt="Afiche del concierto ${escapeHtml(event.name)}"
              loading="${position === 0 ? 'eager' : 'lazy'}"
            />
            <div class="slide-caption">
              <div>
                <p class="slide-eyebrow">Próximo concierto</p>
                <h2 class="slide-title">${twoToneTitle(event.name)}</h2>
                <ul class="slide-rail">
                  <li>
                    <span class="rail-label">Fecha</span>
                    <span class="rail-value">${formatEventDate(event.eventDate)}</span>
                  </li>
                  <li>
                    <span class="rail-label">Recinto</span>
                    <span class="rail-value">${escapeHtml(event.venue)}</span>
                  </li>
                  <li>
                    <span class="rail-label">Boleta</span>
                    <span class="rail-value">${formatCurrency(event.priceCents)}</span>
                  </li>
                </ul>
              </div>
              <button type="button" class="btn-buy" data-buy="${event.id}">Comprar <span class="chevron" aria-hidden="true"></span></button>
            </div>
          </article>`
      )
      .join('');

    dots.innerHTML = events
      .map(
        (event, position) =>
          `<button type="button" class="dot" data-go="${position}" aria-label="Ir al concierto ${
            position + 1
          }: ${escapeHtml(event.name)}"></button>`
      )
      .join('');

    shortcuts.innerHTML = events
      .map(
        (event, position) => `
          <button
            type="button"
            class="event-shortcut"
            data-go="${position}"
            data-testid="event-shortcut-${escapeHtml(event.id)}"
            aria-current="false"
          >
            <span class="event-shortcut-art" aria-hidden="true">
              <img src="${escapeHtml(event.imageUrl)}" alt="" loading="lazy" />
            </span>
            <span class="event-shortcut-name">${escapeHtml(event.name)}</span>
            <span class="event-shortcut-meta">${formatEventDate(event.eventDate)} · ${escapeHtml(
              event.venue
            )}</span>
          </button>`
      )
      .join('');

    index = 0;
    update();
    start();
  }

  root.addEventListener('click', (event) => {
    const buyButton = event.target.closest('[data-buy]');
    if (buyButton) {
      onBuy(Number(buyButton.dataset.buy));
      return;
    }

    const sideSlide = event.target.closest('.slide.is-left, .slide.is-right');
    if (sideSlide) {
      goTo(Number(sideSlide.dataset.position));
      start();
      return;
    }

    const dot = event.target.closest('[data-go]');
    if (dot) {
      goTo(Number(dot.dataset.go));
      start();
      return;
    }

    const nav = event.target.closest('[data-carousel]');
    if (nav) {
      goTo(nav.dataset.carousel === 'next' ? index + 1 : index - 1);
      start();
    }
  });

  shortcuts.addEventListener('click', (event) => {
    const shortcut = event.target.closest('[data-go]');
    if (!shortcut) return;

    goTo(Number(shortcut.dataset.go));
    start();
  });

  root.addEventListener('mouseenter', stop);
  root.addEventListener('mouseleave', start);
  root.addEventListener('focusin', stop);
  root.addEventListener('focusout', start);

  document.addEventListener('keydown', (event) => {
    if (root.closest('[hidden]')) return;
    if (event.key === 'ArrowRight') {
      goTo(index + 1);
      start();
    } else if (event.key === 'ArrowLeft') {
      goTo(index - 1);
      start();
    }
  });

  return { render, goTo, stop };
}
