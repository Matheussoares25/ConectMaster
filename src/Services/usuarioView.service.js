import Api from "../Services/EndPoint";

export const UsuarioViewService = {
  listar: () => Api.CallEndpoint("usuarioview/me", "GET"),
  criar: (dados) => Api.CallEndpoint("usuarioview", "POST", dados),
  excluir: (id) => Api.CallEndpoint("usuarioview", "DELETE", null, id),
};
