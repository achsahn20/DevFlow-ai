import { BrowserRouter } from "react-router-dom";
import { AppRoutes } from "./routes/AppRoutes";
import { useAuthBootstrap } from "./hooks/useAuthBootstrap";

function AppInner() {
  useAuthBootstrap();
  return <AppRoutes />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AppInner />
    </BrowserRouter>
  );
}
