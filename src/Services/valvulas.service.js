import Api from '../Services/EndPoint';

export const ValvulasService = {
  listar: () => Api.CallEndpoint('valvulas', 'GET'),
  buscar: (id) => Api.CallEndpoint(`valvulas/${id}`, 'GET'),
  criar: (dados) => Api.CallEndpoint('valvulas', 'POST', dados),
  atualizar: (id, dados) => Api.CallEndpoint(`valvulas/${id}`, 'PUT', dados),
  excluir: (id) => Api.CallEndpoint(`valvulas/${id}`, 'DELETE'),
};
