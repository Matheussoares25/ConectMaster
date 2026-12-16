import Api from "../Services/EndPoint";

export const ViewsService = {
  listar: () => Api.CallEndpoint("views", "GET"),
};
