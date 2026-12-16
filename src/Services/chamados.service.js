import Api from '../Services/EndPoint';

export const ChamadosService = {
  listar: () => Api.CallEndpoint('chamados', 'GET'),
  buscar: (id) => Api.CallEndpoint(`chamados/${id}`, 'GET'),
  listarMeus: () => Api.CallEndpoint('chamados/me', 'GET'),
  criar: (dados) => Api.CallEndpoint('chamados', 'POST', dados),
  atualizar: (id, dados) => Api.CallEndpoint(`chamados/${id}`, 'PUT', dados),
  fechar: (id) => Api.CallEndpoint(`chamados/${id}/fechar`, 'PUT', {}),
  excluir: (id) => Api.CallEndpoint(`chamados/${id}`, 'DELETE'),
};
