import Api from '../Services/EndPoint';

export const PerfilPermissoesService = {
  listarPorPerfil: (perfilId) => Api.CallEndpoint(`perfil-permissoes/perfil/${perfilId}`, 'GET'),
  criar: (dados) => Api.CallEndpoint('perfil-permissoes', 'POST', dados),
  buscar: (id) => Api.CallEndpoint(`perfil-permissoes/${id}`, 'GET'),
  excluir: (dados) => Api.CallEndpoint('perfil-permissoes', 'DELETE', dados),
};
