import Api from '../Services/EndPoint';

export const UsuariosService = {
  listar: () => Api.CallEndpoint('usuarios', 'GET'),
  buscar: (id) => Api.CallEndpoint(`usuarios/${id}`, 'GET'),
  criar: (dados) => Api.CallEndpoint('usuarios', 'POST', dados),
  atualizar: (id, dados) => Api.CallEndpoint(`usuarios/${id}`, 'PUT', dados),
  excluir: (id) => Api.CallEndpoint(`usuarios/${id}`, 'DELETE'),
};
