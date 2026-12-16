import Api from "../Services/EndPoint";

export const VeiculosService = {
  listar: () => Api.CallEndpoint("Veiculos", "GET"),
};
