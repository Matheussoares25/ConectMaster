import Swal from "sweetalert2";
const API_URL = import.meta.env.VITE_API_URL;

class Api {
  static async CallEndpoint(
    setor,
    method,
    body = null,
    id = null,
    responseType = "json"
  ) {
    const token =
      localStorage.getItem("token") || sessionStorage.getItem("token");
    const isFormData = body instanceof FormData;

    const options = {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(isFormData ? {} : { "Content-Type": "application/json" }),
      },
    };

    if (body !== null) {
      options.body = isFormData ? body : JSON.stringify(body);
    }

    let url = `${API_URL}/${setor}`;
    if (id !== null) {
      url += `/${id}`;
    }


    try {
      window.dispatchEvent(new Event("loading:start"));

      const response = await fetch(url, options);

      if (response.status === 204) {
        return null;
      }

      let data = null;
      if (responseType === "blob" && response.ok) {
        data = await response.blob();
      } else {
        try {
          data = await response.json();
        } catch {
          data = null;
        }
      }

      let sessaoExpiradaTratada = false; // fora da função, no escopo do módulo


      

      if (response.status === 401) {
        // Evita vários alertas se várias requisições derem 401 ao mesmo tempo
        if (!sessaoExpiradaTratada) {
          sessaoExpiradaTratada = true;

          localStorage.clear();
          sessionStorage.clear();
          window.dispatchEvent(new Event("auth:expired"));

          await Swal.fire({
            icon: "error",
            title: "Sessão expirada",
            text: "Sua sessão expirou. Faça login novamente.",
            allowOutsideClick: false,
            allowEscapeKey: false,
            confirmButtonText: "OK",
          });

          location.reload();
        }

        const err = new Error("Sessão expirada. Faça login novamente. sssssssss");
        err.status = 401;
        throw err;
      }

      if (response.status === 400) {
        let mensagem = data?.message || data?.error;

        if (!mensagem && data?.errors) {
          mensagem = Object.values(data.errors).flat().join(" ");
        }

        const err = new Error(mensagem || data?.title || "Erro de validação.");
        err.status = 400;
        throw err;
      }

      if (!response.ok) {
        const padrao = {
          403: "Você não tem permissão para realizar esta operação.",
          404: "Registro não encontrado.",
          409: "Conflito ao salvar registro.",
        };

        const err = new Error(
          data?.message ||
          data?.error ||
          data?.title ||
          padrao[response.status] ||
          "Erro ao processar solicitação."
        );
        err.status = response.status;
        throw err;
      }

      return data;
    } finally {

      window.dispatchEvent(new Event("loading:end"));
    }
  }
}

export const swalBase = {
  background: "#141826",
  color: "#fff",
  confirmButtonColor: "#2f6fed",
  cancelButtonColor: "#2a2f45",
};

export default Api;