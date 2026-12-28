import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Formazione from "./pages/Formazione";
import Privacy from "./pages/Privacy";
import Media from "./pages/Media";
import Articoli from "./pages/Articoli";
import Articolo from "./pages/Articolo";
import Prenota from "./pages/Prenota";
import Calcolatore from "./pages/Calcolatore";
import TestCucina from "./pages/TestCucina";
import Strumenti from "./pages/Strumenti";
import AppFoodCost from "./pages/AppFoodCost";
import CondizioniApp from "./pages/CondizioniApp";
import { VENDITA } from "./lib/venditaApp";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/formazione" element={<Formazione />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/media" element={<Media />} />
          <Route path="/articoli" element={<Articoli />} />
          <Route path="/articoli/:slug" element={<Articolo />} />
          <Route path="/prenota" element={<Prenota />} />
          <Route path="/calcolatore-food-cost" element={<Calcolatore />} />
          <Route path="/test-cucina" element={<TestCucina />} />
          <Route path="/strumenti" element={<Strumenti />} />
          <Route path="/app-food-cost" element={<AppFoodCost />} />
          {VENDITA && <Route path="/condizioni-app-food-cost" element={<CondizioniApp v={VENDITA} />} />}
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
