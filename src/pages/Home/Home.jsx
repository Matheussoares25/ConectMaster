import React from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "./Componentes/Sidebar";
import Swal from "sweetalert2";
import swalBase from "../../components/common/SwalBase";

import "./css/Home.css";

export default function Home() {
  const navigate = useNavigate();

  const logout = () => {
    Swal.fire({ ...swalBase,
      title: "Deseja realmente sair?",
      text: "Finalizar sessação",
      icon: "question",
      showCancelButton: true,
      showConfirmButton: true,
      confirmButtonText: "Sim",
      cancelButtonText: "Cancelar",
      background: "#141826",
      color: "#fff",
      confirmButtonColor: "#ff3c00",
      cancelButtonColor: "#5c5c5c",
    }).then((result) => {
      if (result.isConfirmed) {
        localStorage.clear();
        sessionStorage.clear();
        navigate("/");
      }
    });
  };

  return (
    <div className="home-page">
      <Sidebar onLogout={logout} />
    </div>
  );
}
