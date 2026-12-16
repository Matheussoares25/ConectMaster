import Api from '../Services/EndPoint';

export const ChamadosComprasService = {
  listar: () => Api.CallEndpoint('chamadoscompras', 'GET'),
  buscar: (id) => Api.CallEndpoint(`chamadoscompras/${id}`, 'GET'),
  listarMeus: () => Api.CallEndpoint('chamadoscompras/me', 'GET'),
  listarStandby: () => Api.CallEndpoint('chamadoscompras/standby', 'GET'),
  listarAprovados: () => Api.CallEndpoint('chamadoscompras/aprovados', 'GET'),
  criar: (dados) => Api.CallEndpoint('chamadoscompras', 'POST', dados),
  manifestacao: (id, dados = {}) => Api.CallEndpoint(`chamadoscompras/${id}/manifestacao`, 'POST', dados),
  contestacao: (id, dados = {}) => Api.CallEndpoint(`chamadoscompras/${id}/contestacao`, 'POST', dados),
  fechar: (id) => Api.CallEndpoint(`chamadoscompras/${id}/fechar`, 'PUT', {}),
  standby: (id, dados = {}) => Api.CallEndpoint(`chamadoscompras/${id}/standby`, 'PUT', dados),
  excluir: (id) => Api.CallEndpoint(`chamadoscompras/${id}`, 'DELETE'),
  upload: (id, formData) => Api.CallEndpoint(`chamadoscompras/${id}/upload`, 'POST', formData),
  downloadArquivo: (id, arquivoId) => Api.CallEndpoint(`chamadoscompras/${id}/arquivos/${arquivoId}`, 'GET', null, null, 'blob'),
  downloadArquivoPorUrl: (endpoint) => Api.CallEndpoint(endpoint, 'GET', null, null, 'blob'),
};
