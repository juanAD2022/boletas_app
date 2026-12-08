import { escapeHtml, formatCurrency, formatEventDate } from './api.js';

const AUTOPLAY_MS = 6000;

/**
 * Carrusel de conciertos próximos: avance automático, flechas, puntos de
 * navegación y botón de compra por concierto.
 */
export function createCarousel({ root, track, dots, onBuy }) {
  let events = [];
  let index = 0;
  let timer = null;

  function update() {
    track.style.transform = `translateX(-${index * 100}%)`;

    track.querySelectorAll('.slide').forEach((slide, position) => {
      slide.setAttribute('aria-hidden', position === index ? 'false' : 'true');
    });

    dots.querySelectorAll('.dot').forEach((dot, position) => {
      dot.setAttribute('aria-current', position === index ? 'true' : 'false');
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
          <article class="slide" data-testid="slide-${position}">
            <img
              src="${escapeHtml(event.imageUrl)}"
              alt="Afiche del concierto ${escapeHtml(event.name)}"
              loading="${position === 0 ? 'eager' : 'lazy'}"
            />
            <div class="slide-caption">
              <div>
                <h2 class="slide-title">${escapeHtml(event.name)}</h2>
                <p class="slide-meta">${escapeHtml(event.venue)} · ${formatEventDate(event.eventDate)}</p>
                <p class="slide-price">${formatCurrency(event.priceCents)} por boleta</p>
              </div>
              <button type="button" class="btn-buy" data-buy="${event.id}">Comprar</button>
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
