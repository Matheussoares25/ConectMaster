import Api from '../Services/EndPoint';

export const PerfisService = {
  listar: () => Api.CallEndpoint('perfis', 'GET'),
  listarGeral: () => Api.CallEndpoint('perfis/geral', 'GET'),
  buscar: (id) => Api.CallEndpoint(`perfis/${id}`, 'GET'),
  criar: (dados) => Api.CallEndpoint('perfis', 'POST', dados),
  atualizar: (id, dados) => Api.CallEndpoint(`perfis/${id}`, 'PUT', dados),
  excluir: (id) => Api.CallEndpoint(`perfis/${id}`, 'DELETE'),
};
