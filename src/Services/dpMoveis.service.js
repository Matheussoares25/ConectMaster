import Api from "../Services/EndPoint";

export const DpMoveisService = {
  listar: () => Api.CallEndpoint("DpMoveis", "GET"),
  buscar: (id) => Api.CallEndpoint(`DpMoveis/${id}`, "GET"),
  criar: (dados) => Api.CallEndpoint("DpMoveis", "POST", dados),
  atualizar: (id, dados) => Api.CallEndpoint(`DpMoveis/${id}`, "PUT", dados),
  excluir: (id) => Api.CallEndpoint(`DpMoveis/${id}`, "DELETE"),
  downloadArquivo: (id) => Api.CallEndpoint(`DpMoveis/${id}/termo`, "GET", null, null, "blob"),
};
