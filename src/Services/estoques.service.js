import Api from '../Services/EndPoint';

export const EstoquesService = {
  listar: () => Api.CallEndpoint('estoques', 'GET'),
  buscar: (id) => Api.CallEndpoint(`estoques/${id}`, 'GET'),
  criar: (dados) => Api.CallEndpoint('estoques', 'POST', dados),
  atualizar: (id, dados) => Api.CallEndpoint(`estoques/${id}`, 'PUT', dados),
  excluir: (id) => Api.CallEndpoint(`estoques/${id}`, 'DELETE'),
};
