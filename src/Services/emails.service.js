import Api from '../Services/EndPoint';

export const EmailsService = {
  listar: () => Api.CallEndpoint('emails', 'GET'),
  buscar: (id) => Api.CallEndpoint(`emails/${id}`, 'GET'),
  criar: (dados) => Api.CallEndpoint('emails', 'POST', dados),
  atualizar: (id, dados) => Api.CallEndpoint(`emails/${id}`, 'PUT', dados),
  excluir: (id) => Api.CallEndpoint(`emails/${id}`, 'DELETE'),
};
