/**
 * Processa a resposta da API de views que vem agrupada por grupo.
 * Achata para um array plano de nomes limpos (sem o prefixo "visual.").
 *
 * @param {Array} resposta - Array de grupos com views
 * @returns {Array<string>} Lista de nomes de views limpos (ex: ["abrirchamado", "historicochamados"])
 */
export function extrairViews(resposta) {
  if (!Array.isArray(resposta)) {
    return [];
  }

  return resposta
    .flatMap((grupo) =>
      (grupo.views || []).map((v) => v.nome || "")
    )
    .map((nome) => nome.replace(/^visual\./, ""))
    .filter(Boolean);
}
