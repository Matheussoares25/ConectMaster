import Api from '../Services/EndPoint';

export const DepartamentosService = {
  listar: () => Api.CallEndpoint('departamentos', 'GET'),
  buscar: (id) => Api.CallEndpoint(`departamentos/${id}`, 'GET'),
  criar: (dados) => Api.CallEndpoint('departamentos', 'POST', dados),
  atualizar: (id, dados) => Api.CallEndpoint(`departamentos/${id}`, 'PUT', dados),
  excluir: (id) => Api.CallEndpoint(`departamentos/${id}`, 'DELETE'),
};
