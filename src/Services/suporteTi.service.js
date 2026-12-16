import Api from '../Services/EndPoint';

export const SuporteTiService = {
  criar: (dados) => Api.CallEndpoint('suporte-ti', 'POST', dados),
  listar: () => Api.CallEndpoint('suporte-ti', 'GET'),
  buscar: (id) => Api.CallEndpoint(`suporte-ti/${id}`, 'GET'),
  responder: (id, resposta, status) => Api.CallEndpoint(`suporte-ti/${id}/responder`, 'PUT', { resposta, status }),
  alterarStatus: (id, status) => Api.CallEndpoint(`suporte-ti/${id}/status`, 'PATCH', { status }),
  excluir: (id) => Api.CallEndpoint(`suporte-ti/${id}`, 'DELETE'),
};
