import { Switch, Route } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/use-auth";
import { ProtectedRoute } from "@/lib/protected-route";

import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import Home from "@/pages/home";
import Menu from "@/pages/menu";
import Reservation from "@/pages/reservation";
import Admin from "@/pages/admin/index";
import TableEditor from "@/pages/admin/table-editor";
import BasicTableEditor from "@/pages/admin/basic-table-editor";
import ImprovedTableEditor from "@/pages/admin/improved-table-editor";
import StableTableEditor from "@/pages/admin/stable-table-editor";
import AuthPage from "@/pages/auth-page";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-grow">
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/menu" component={Menu} />
          <Route path="/reservation" component={Reservation} />
          <Route path="/admin" component={Admin} />
          <Route path="/admin/table-editor" component={TableEditor} />
          <Route path="/admin/basic-table-editor" component={BasicTableEditor} />
          <Route path="/admin/improved-table-editor" component={ImprovedTableEditor} />
          <Route path="/admin/stable-table-editor" component={StableTableEditor} />
          <Route component={NotFound} />
        </Switch>
      </main>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
