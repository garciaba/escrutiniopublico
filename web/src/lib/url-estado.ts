/** State kept in the address of a page, so that a view can be linked and survives a reload. Pure. */

/**
 * The query string of `search` with `clave` set to `valor`, or without it when `valor`
 * is null (the default view keeps a clean address). Other parameters stay as they are.
 */
export function conParametro(search: string, clave: string, valor: string | null): string {
  const parametros = new URLSearchParams(search);
  if (valor === null) parametros.delete(clave);
  else parametros.set(clave, valor);
  const texto = parametros.toString();
  return texto ? `?${texto}` : '';
}
