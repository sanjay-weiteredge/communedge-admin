import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index.tsx";
import NotFound from "./pages/NotFound.tsx";
import { AdminLayout } from "./components/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import IndustriesPage from "./pages/admin/IndustriesPage";
import VCFirmsPage from "./pages/admin/VCFirmsPage";
import MentorsPage from "./pages/admin/MentorsPage";
import ServicesPage from "./pages/admin/ServicesPage";
import CarouselPage from "./pages/admin/CarouselPage";
import TrendingPage from "./pages/admin/TrendingPage";
import FeaturedPage from "./pages/admin/FeaturedPage";
import UsersPage from "./pages/admin/UsersPage";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="industries" element={<IndustriesPage />} />
            <Route path="vc-firms" element={<VCFirmsPage />} />
            <Route path="mentors" element={<MentorsPage />} />
            <Route path="services" element={<ServicesPage />} />
            <Route path="carousel" element={<CarouselPage />} />
            <Route path="trending" element={<TrendingPage />} />
            <Route path="featured" element={<FeaturedPage />} />
            <Route path="users" element={<UsersPage />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
