import { Switch, Route } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/use-auth";
import { ProtectedRoute } from "@/lib/protected-route";
import Favicon from "@/components/common/Favicon";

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
  // Get current path to determine if we should show navbar/footer
  const [location] = window.location.pathname.split("?");
  const isAuthPage = location === "/auth";
  const isAdminPage = location.startsWith("/admin");
  const showNavbarFooter = !isAuthPage && !isAdminPage;
  
  return (
    <div className="flex flex-col min-h-screen">
      {showNavbarFooter && <Navbar />}
      <main className={`flex-grow ${!showNavbarFooter ? "pt-0" : ""}`}>
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/menu" component={Menu} />
          <Route path="/auth" component={AuthPage} />
          <Route path="/reservation" component={Reservation} />
          
          {/* Admin routes with admin-only restrictions */}
          <ProtectedRoute path="/admin" component={Admin} adminOnly={true} />
          <ProtectedRoute path="/admin/table-editor" component={TableEditor} adminOnly={true} />
          <ProtectedRoute path="/admin/basic-table-editor" component={BasicTableEditor} adminOnly={true} />
          <ProtectedRoute path="/admin/improved-table-editor" component={ImprovedTableEditor} adminOnly={true} />
          <ProtectedRoute path="/admin/stable-table-editor" component={StableTableEditor} adminOnly={true} />
          
          <Route component={NotFound} />
        </Switch>
      </main>
      {showNavbarFooter && <Footer />}
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Favicon />
          <Toaster />
          <Router />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
