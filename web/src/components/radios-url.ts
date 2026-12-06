/**
 * Keeps the choice of a CSS-only switch (a set of radio buttons) in the address of the
 * page: `?clave=valor`, absent for the choice the page comes with. Several groups of
 * radios may share one key (the metric of each period on the groups page): they move
 * together. Without this script the switch works the same; it just cannot be linked.
 */
import { conParametro } from '../lib/url-estado.ts';

export function radiosEnDireccion(clave: string, selector: string): void {
  const radios = [...document.querySelectorAll<HTMLInputElement>(selector)];
  const inicial = radios.find((radio) => radio.defaultChecked)?.value;
  if (radios.length === 0 || inicial === undefined) return;

  const marcar = (valor: string): boolean => {
    const elegidos = radios.filter((radio) => radio.value === valor && !radio.disabled);
    for (const radio of elegidos) radio.checked = true;
    return elegidos.length > 0;
  };
  const pedido = new URLSearchParams(window.location.search).get(clave);
  if (pedido !== null && pedido !== inicial) marcar(pedido);

  for (const radio of radios) {
    radio.addEventListener('change', () => {
      if (!radio.checked) return;
      marcar(radio.value);
      const consulta = conParametro(window.location.search, clave, radio.value === inicial ? null : radio.value);
      window.history.replaceState(null, '', `${window.location.pathname}${consulta}${window.location.hash}`);
    });
  }
}
