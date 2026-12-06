/**
 * Script of every page, without a framework (decision D-038):
 *
 *   - the search box of the header, which replaces the link to the complete list and
 *     fetches its index of deputies the first time it is used;
 *   - folded sections: a link to something inside one opens it;
 *   - the page behind a link is fetched ahead when the pointer rests on it, a finger
 *     touches it or the keyboard reaches it, so that opening it is immediate.
 *
 * Without it, the header keeps the link to the list and the sections open by hand.
 */
import { buscar, type EntradaBuscador } from '../lib/buscador.ts';

const SUGERENCIAS = 6;

function crear<K extends keyof HTMLElementTagNameMap>(
  etiqueta: K,
  atributos: Readonly<Record<string, string>> = {},
  texto?: string,
): HTMLElementTagNameMap[K] {
  const elemento = document.createElement(etiqueta);
  for (const [nombre, valor] of Object.entries(atributos)) elemento.setAttribute(nombre, valor);
  if (texto !== undefined) elemento.textContent = texto;
  return elemento;
}

function buscador(): void {
  const hueco = document.querySelector<HTMLElement>('[data-buscador]');
  if (!hueco) return;
  let indice: EntradaBuscador[] | undefined;
  let pedido: Promise<void> | undefined;

  const campo = crear('input', {
    id: 'buscador-q',
    type: 'search',
    placeholder: 'Buscar diputado',
    autocomplete: 'off',
    spellcheck: 'false',
    maxlength: '80',
  });
  const etiqueta = crear('label', { class: 'sr', for: 'buscador-q' }, 'Buscar diputado');
  const lista = crear('ul', { id: 'buscador-lista', class: 'sugerencias tarjeta', 'aria-label': 'Diputados' });
  lista.hidden = true;
  hueco.replaceChildren(etiqueta, campo, lista);
  hueco.classList.add('activo');

  const cerrar = (): void => {
    lista.hidden = true;
  };
  const pintar = (): void => {
    const q = campo.value;
    if (!q.trim() || !indice) return cerrar();
    const encontrados = buscar(indice, q, SUGERENCIAS);
    lista.replaceChildren(
      ...(encontrados.length === 0
        ? [crear('li', { class: 'vacio' }, 'Ningún diputado coincide.')]
        : encontrados.map(([slug, nombre, grupo, circunscripcion]) => {
            const enlace = crear('a', { href: `/diputados/${slug}` });
            enlace.append(
              crear('span', { class: 'nombre' }, nombre),
              crear('span', { class: 'meta' }, `${grupo} · ${circunscripcion}`),
            );
            const item = crear('li');
            item.append(enlace);
            return item;
          })),
    );
    lista.hidden = false;
  };
  const cargar = (): Promise<void> => {
    pedido ??= fetch('/buscador.json')
      .then((respuesta) => (respuesta.ok ? (respuesta.json() as Promise<EntradaBuscador[]>) : []))
      .then((datos) => {
        indice = datos;
      })
      .catch(() => {
        // Without the index the box does nothing; the list page is one tap away.
        indice = [];
      });
    return pedido;
  };

  campo.addEventListener('focus', () => void cargar().then(pintar));
  campo.addEventListener('input', () => void cargar().then(pintar));
  campo.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      campo.value = '';
      cerrar();
    } else if (event.key === 'Enter') {
      const primero = lista.querySelector<HTMLAnchorElement>('a');
      if (!lista.hidden && primero) window.location.assign(primero.href);
    } else if (event.key === 'ArrowDown') {
      const primero = lista.querySelector<HTMLAnchorElement>('a');
      if (!lista.hidden && primero) {
        event.preventDefault();
        primero.focus();
      }
    }
  });
  lista.addEventListener('keydown', (event) => {
    const enlaces = [...lista.querySelectorAll<HTMLAnchorElement>('a')];
    const actual = enlaces.indexOf(document.activeElement as HTMLAnchorElement);
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const destino = actual + (event.key === 'ArrowDown' ? 1 : -1);
      (destino < 0 ? campo : (enlaces[Math.min(destino, enlaces.length - 1)] ?? campo)).focus();
    } else if (event.key === 'Escape') {
      cerrar();
      campo.focus();
    }
  });
  document.addEventListener('click', (event) => {
    if (event.target instanceof Node && !hueco.contains(event.target)) cerrar();
  });
  // Leaving with the keyboard closes the list. A click reports no next element in some
  // browsers, and closing then would take the suggestion away before it is followed.
  hueco.addEventListener('focusout', (event) => {
    if (event.relatedTarget instanceof Node && !hueco.contains(event.relatedTarget)) cerrar();
  });
}

/** A link to a folded section, or to something inside one, opens it. */
function abrirDestino(): void {
  const id = decodeURIComponent(window.location.hash.slice(1));
  if (!id) return;
  const destino = document.getElementById(id);
  const plegado = destino?.closest('details');
  if (!destino || !plegado || plegado.open) return;
  plegado.open = true;
  destino.scrollIntoView();
}

/** How long the pointer rests on a link before its page is fetched, in ms. */
const REPOSO_PRECARGA = 80;

/** Fetches ahead the pages of the site a visitor is about to open. Never with data saving on. */
function precargar(): void {
  const conexion = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (conexion?.saveData || !document.createElement('link').relList.supports('prefetch')) return;
  const pedidas = new Set([window.location.pathname + window.location.search]);
  let espera: number | undefined;

  const enlaceDe = (event: Event): HTMLAnchorElement | null =>
    event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
  const pedir = (enlace: HTMLAnchorElement | null): void => {
    if (!enlace || enlace.origin !== window.location.origin || enlace.target || enlace.hasAttribute('download')) return;
    // Pages only: data files have an extension.
    if (/\.[a-z0-9]+$/i.test(enlace.pathname)) return;
    const destino = enlace.pathname + enlace.search;
    if (pedidas.has(destino)) return;
    pedidas.add(destino);
    const pista = document.createElement('link');
    pista.rel = 'prefetch';
    pista.href = destino;
    document.head.append(pista);
  };

  document.addEventListener('pointerover', (event) => {
    if (event.pointerType !== 'mouse') return;
    const enlace = enlaceDe(event);
    window.clearTimeout(espera);
    if (enlace) espera = window.setTimeout(() => pedir(enlace), REPOSO_PRECARGA);
  });
  document.addEventListener('touchstart', (event) => pedir(enlaceDe(event)), { passive: true });
  document.addEventListener('focusin', (event) => pedir(enlaceDe(event)));
}

export function boot(): void {
  buscador();
  precargar();
  abrirDestino();
  window.addEventListener('hashchange', abrirDestino);
}
