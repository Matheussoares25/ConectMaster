import Api from '../Services/EndPoint';

export const PermissoesService = {
  listar: () => Api.CallEndpoint('permissoes', 'GET'),
  buscar: (id) => Api.CallEndpoint(`permissoes/${id}`, 'GET'),
  criar: (dados) => Api.CallEndpoint('permissoes', 'POST', dados),
  atualizar: (id, dados) => Api.CallEndpoint(`permissoes/${id}`, 'PUT', dados),
  excluir: (id) => Api.CallEndpoint(`permissoes/${id}`, 'DELETE'),
};
