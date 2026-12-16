import Api from '../Services/EndPoint';

export const ServicosService = {
  listar: () => Api.CallEndpoint('servicos', 'GET'),
  buscar: (id) => Api.CallEndpoint(`servicos/${id}`, 'GET'),
  criar: (dados) => Api.CallEndpoint('servicos', 'POST', dados),
  atualizar: (id, dados) => Api.CallEndpoint(`servicos/${id}`, 'PUT', dados),
  atualizarStatus: (id, status) => Api.CallEndpoint(`servicos/${id}/status`, 'PATCH', { status }),
  excluir: (id) => Api.CallEndpoint(`servicos/${id}`, 'DELETE'),
};
