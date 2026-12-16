import Api from '../Services/EndPoint';

export const AcessosService = {
  listar: () => Api.CallEndpoint('acessos', 'GET'),
  buscar: (id) => Api.CallEndpoint(`acessos/${id}`, 'GET'),
  criar: (dados) => Api.CallEndpoint('acessos', 'POST', dados),
  atualizar: (id, dados) => Api.CallEndpoint(`acessos/${id}`, 'PUT', dados),
  excluir: (id) => Api.CallEndpoint(`acessos/${id}`, 'DELETE'),
  entrada: (id) => Api.CallEndpoint(`acessos/${id}/entrada`, 'PATCH', {}),
  saida: (id) => Api.CallEndpoint(`acessos/${id}/saida`, 'PATCH', {}),
};
