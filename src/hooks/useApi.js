import { useState } from 'react';
import Api from '../Services/EndPoint';

export function useApi(resource) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const getAll = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await Api.CallEndpoint(resource, 'GET');
      return data;
    } catch (err) {
      setError(err.message || 'Erro ao carregar dados');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getById = async (id) => {
    setLoading(true);
    setError(null);
    try {
      const data = await Api.CallEndpoint(resource, 'GET', null, id);
      return data;
    } catch (err) {
      setError(err.message || 'Erro ao carregar dados');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const create = async (data) => {
    setLoading(true);
    setError(null);
    try {
      const result = await Api.CallEndpoint(resource, 'POST', data);
      return result;
    } catch (err) {
      setError(err.message || 'Erro ao criar');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const update = async (id, data) => {
    setLoading(true);
    setError(null);
    try {
      const result = await Api.CallEndpoint(resource, 'PUT', data, id);
      return result;
    } catch (err) {
      setError(err.message || 'Erro ao atualizar');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const remove = async (id) => {
    setLoading(true);
    setError(null);
    try {
      const result = await Api.CallEndpoint(resource, 'DELETE', null, id);
      return result;
    } catch (err) {
      setError(err.message || 'Erro ao excluir');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    getAll,
    getById,
    create,
    update,
    remove,
  };
}

export default useApi;
