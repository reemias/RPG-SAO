import { BrowserRouter, Route, Routes } from "react-router-dom";
import Login from "./pages/login";
import Cadastro from "./pages/cadastro";
import Inicio from "./pages/inicio";

function Routers() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/cadastro" element={<Cadastro />} />
        <Route path="/inicio" element={<Inicio />} />
      </Routes>
    </BrowserRouter>
  );
}

export default Routers;
