import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import Layout from "./components/Layout";
import usePlanes from "./services/usePlanes";
import AdminPlanesPage from "./pages/AdminPlanesPage";
import CoberturaPage from "./pages/CoberturaPage";
import HogarPage from "./pages/HogarPage";
import HomePage from "./pages/HomePage";
import NegociosPage from "./pages/NegociosPage";
import PlanesPage from "./pages/PlanesPage";

export default function App() {
  const catalogo = usePlanes();
  const location = useLocation();
  const navigate = useNavigate();
  const requestedPlan = new URLSearchParams(location.search).get("plan");
  const selectedPlan = catalogo.planes.find(item => item.id === requestedPlan) ?? null;

  const selectPlan = (planId) => {
    navigate(`/?plan=${encodeURIComponent(planId)}#contact-form`);
  };

  const clearPlan = () => {
    navigate("/#contact-form");
  };

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage catalogo={catalogo} selectedPlan={selectedPlan} onSelectPlan={selectPlan} onClearPlan={clearPlan} />} />
        <Route path="hogar" element={<HogarPage />} />
        <Route path="negocios" element={<NegociosPage />} />
        <Route path="cobertura" element={<CoberturaPage />} />
        <Route path="planes" element={<PlanesPage catalogo={catalogo} onSelectPlan={selectPlan} />} />
        <Route path="admin" element={<AdminPlanesPage catalogo={catalogo} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
