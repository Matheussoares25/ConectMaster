import Api from '../Services/EndPoint';

export const FrascosService = {
  listar: () => Api.CallEndpoint('frascos', 'GET'),
  buscar: (id) => Api.CallEndpoint(`frascos/${id}`, 'GET'),
  criar: (dados) => Api.CallEndpoint('frascos', 'POST', dados),
  atualizar: (id, dados) => Api.CallEndpoint(`frascos/${id}`, 'PUT', dados),
  excluir: (id) => Api.CallEndpoint(`frascos/${id}`, 'DELETE'),
};
