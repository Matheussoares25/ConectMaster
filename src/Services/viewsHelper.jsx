/**
 * Processa a resposta da API de views que vem agrupada por grupo.
 * Achata para um array plano de nomes com "visual."
 *
 * @param {Array} resposta - Array de grupos com views
 * @returns {Array<string>} Lista de nomes de views (ex: ["visual.abrirchamado", "visual.historicochamados"])
 */
export function extrairViews(resposta) {
  if (!Array.isArray(resposta)) {
    return [];
  }

  return resposta
    .flatMap((grupo) => (grupo.views || []).map((v) => v.nome || ""))
    .filter(Boolean);
}
