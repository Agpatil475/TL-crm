import Contacts from "../pages/Contacts";
import Dashboard from "../pages/Dashboard";
import Reports from "../pages/Reports";

export const routeConfig = [
  {
    path: "/contacts",
    label: "Contacts",
    permission: "Contacts:View",
    component: Contacts,
    icon: "👥",
  },
  {
    path: "/dashboard",
    label: "Dashboard",
    permission: "Dashboard:Access",
    component: Dashboard,
    icon: "📊",
  },
  {
    path: "/reports",
    label: "Reports",
    permission: "Reports:View",
    component: Reports,
    icon: "📄",
  },
];
