import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import Produtos from "./pages/Produtos";
import Movimentacoes from "./pages/Movimentacoes";
import ListaCompras from "./pages/ListaCompras";
import Configuracoes from "./pages/Configuracoes";

// Design: Enterprise Dark Minimal
// - Tema escuro profundo com acentos em azul corporativo
// - Sidebar fixa com navegação persistente
// - Dashboard com widgets assimétricos
// - Alertas em âmbar para reposições
function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Layout>
      <Switch>
        <Route path={"/"} component={Dashboard} />
        <Route path={"/produtos"} component={Produtos} />
        <Route path={"/movimentacoes"} component={Movimentacoes} />
        <Route path={"/lista-compras"} component={ListaCompras} />
        <Route path={"/configuracoes"} component={Configuracoes} />
        <Route path={"/404"} component={NotFound} />
        {/* Final fallback route */}
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
