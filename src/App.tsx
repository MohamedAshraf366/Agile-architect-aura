import { lazy, Suspense } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppShell } from "@/components/AppShell";
import Dashboard from "./pages/Dashboard";
import { I18nProvider } from "./i18n";
import { ThemeProvider } from "./theme";
import NotFound from "./pages/NotFound.tsx";

const Materials = lazy(() => import("./pages/Materials"));
const Suppliers = lazy(() => import("./pages/Suppliers"));
const Offers = lazy(() => import("./pages/Offers"));
const Quotations = lazy(() => import("./pages/Quotations"));
const QuotationBuilder = lazy(() => import("./pages/QuotationBuilder"));

const queryClient = new QueryClient();

const Loading = () => <div className="p-8 text-sm text-muted-foreground">Loading…</div>;

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <I18nProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Suspense fallback={<Loading />}>
              <Routes>
                <Route element={<AppShell />}>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/materials" element={<Materials />} />
                  <Route path="/suppliers" element={<Suppliers />} />
                  <Route path="/offers" element={<Offers />} />
                  <Route path="/quotations" element={<Quotations />} />
                  <Route path="/quotations/:id" element={<QuotationBuilder />} />
                </Route>
                <Route path="/index" element={<Navigate to="/" replace />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </TooltipProvider>
      </I18nProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
