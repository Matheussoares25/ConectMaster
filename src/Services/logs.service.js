import Api from '../Services/EndPoint';

export const LogsService = {
  listar: (params = {}) => {
    const paramsStr = new URLSearchParams(params).toString();
    return Api.CallEndpoint(paramsStr ? `logs?${paramsStr}` : 'logs', 'GET');
  },
  excluir: (id) => Api.CallEndpoint(`logs/${id}`, 'DELETE'),
};
