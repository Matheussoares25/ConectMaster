import Api from '../Services/EndPoint';

export const EstoqueItensService = {
  listar: (estoqueId) => Api.CallEndpoint(`estoques/${estoqueId}/itens`, 'GET'),
  buscar: (estoqueId, id) => Api.CallEndpoint(`estoques/${estoqueId}/itens/${id}`, 'GET'),
  criar: (estoqueId, dados) => Api.CallEndpoint(`estoques/${estoqueId}/itens`, 'POST', dados),
  atualizar: (estoqueId, id, dados) => Api.CallEndpoint(`estoques/${estoqueId}/itens/${id}`, 'PUT', dados),
  excluir: (estoqueId, id) => Api.CallEndpoint(`estoques/${estoqueId}/itens/${id}`, 'DELETE'),
};
