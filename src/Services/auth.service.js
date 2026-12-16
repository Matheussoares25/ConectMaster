import Api from "../Services/AuthPoint";

export const AuthService = {
  login: (dados) => Api.CallEndpoint("loginCad/login", "POST", dados),
};
