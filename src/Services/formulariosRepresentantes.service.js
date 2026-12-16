import Api from '../Services/EndPoint';

export const FormulariosRepresentantesService = {
  listar: () => Api.CallEndpoint('formularios-representantes', 'GET'),
  buscar: (id) => Api.CallEndpoint(`formularios-representantes/${id}`, 'GET'),
  criar: (dados) => Api.CallEndpoint('formularios-representantes', 'POST', dados),
  atualizar: (id, dados) => Api.CallEndpoint(`formularios-representantes/${id}`, 'PUT', dados),
  excluir: (id) => Api.CallEndpoint(`formularios-representantes/${id}`, 'DELETE'),
};
