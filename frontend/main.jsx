import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import "./shared/icons.css";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "@fontsource/rubik/400.css";
import "@fontsource/rubik/500.css";
import "@fontsource/rubik/600.css";
import "@fontsource/source-code-pro/500.css";
import "@fontsource/source-code-pro/600.css";
import "./shared/style.css";













import Live from "./admin/Live";
import AdminShell from "./admin/AdminShell";
import { AdminDataProvider } from "./admin/AdminData";
import Client from "./client/Client";
import Website, { pages } from "./website/Website";
import AdminChat from "./admin/AdminChat";
import AdminLogin from "./admin/AdminLogin";
import Access from "./admin/Access";
import { AdminContext } from "./admin/AccessContext";
import Manage, { contrast } from "./admin/Manage";
import { adminArea, api, defaults } from "./shared/api";
import "./shared/brand.css";
const screens = {
  access: [Access, "Exotic Car Care — Users & stores"],
  account: [Access, "Exotic Car Care — My account"],
  work: [Manage, "Portfolio"],
  customize: [Manage, "Customize theme"],
  records: [Manage,"Workshop records"],
  inbox: [Live, "Client inbox"],
  chat: [AdminChat, "Exotic Car Care — Customer chat"],
  client: [Client, "Exotic Car Care — Client Portal"],
  dashboard: [Live, "Exotic Car Care — Admin Dashboard"],
  bookings: [Live, "Exotic Car Care — Bookings & Appointments"],
  "crm-marketing": [Live, "Exotic Car Care — CRM & Marketing"],
  customers: [Live, "Exotic Car Care — Customer Directory & Profiles"],
  employees: [Live, "Exotic Car Care — Employees & Technician Roster"],
  finance: [Live, "Exotic Car Care — Finance & Invoicing"],
  "home-services": [Live, "Exotic Car Care — Home Services Dispatch"],
  inventory: [Live, "Exotic Car Care — Inventory & Parts Stock"],
  reports: [Live, "Exotic Car Care — Reports & Analytics"],
  "pickup-delivery": [
    Live, "Exotic Car Care — Vehicle Pickup & Delivery",
  ],
  vehicles: [Live, "Exotic Car Care — Vehicle Registry & Service History"],
  "workshop-jobs": [Live, "Exotic Car Care — Workshop Jobs Board"],
  settings: [Live, "Exotic Car Care — Workshop Settings"],
};
const guest = { email: null, admin: false, data: null, site: null, theme: null };
function current() {
  if (/^\/client\/?$/.test(location.pathname)) {
    location.replace("/" + (location.hash || "#client"));
    return "client";
  }
  const key = location.hash.slice(1);
  if (key.startsWith("reset-password?")) return "reset-password";
  if (adminArea) return Object.hasOwn(screens, key) && key !== "client" ? key : "dashboard";
  if (key === "client" || key.startsWith("client/") || key.startsWith("service/")) return key;
  if (Object.hasOwn(screens, key)) {
    location.replace("/admin#" + key);
    return "home";
  }
  if (!key && /^\/client(?:\/|$)/.test(location.pathname)) return "client";
  return Object.hasOwn(pages, key) || ["login", "register"].includes(key) ? key : "home";
}
function App() {
  const [route, setRoute] = useState(current);
  const [dark, setDark] = useState(() => localStorage.getItem("autoflow-theme") === "dark");
  // Static content never waits for the API or database.
  const [session, setSession] = useState(guest);
  const [serviceError, setServiceError] = useState("");
  const [Screen, title] = screens[route.split("/")[0]] || [Website, "Exotic Car Care — " + (pages[route] || (route.startsWith("service/") ? "Service details" : "Account"))];
  const allowed = Screen === Website || (Screen === Client ? !!session.data : !!session.admin);
  function authenticate(value) {
    setSession(value);
    setServiceError("");
    localStorage.setItem("af-refresh", String(Date.now()));
  }
  async function logout() {
    try {
      setSession(await api("logout", {}));
      setServiceError("");
      localStorage.setItem("af-refresh", String(Date.now()));
      sessionStorage.removeItem("af-intent");
      if (adminArea) location.replace("/admin");
      else location.hash = "home";
    } catch (err) {
      // Don't claim to end an authenticated server session when the API is unavailable.
      alert(err.message);
    }
  }
  useEffect(() => {
    let active = true, inFlight = false, retry = false;
    const sync = async () => {
      if (inFlight) return;
      inFlight = true;
      try {
        const value = await api("session");
        if (active) { setSession(value); setServiceError(""); retry = false; }
      } catch (err) {
        if (active) { setServiceError(err.message); retry = true; }
      } finally { inFlight = false; }
    };
    const offline = (event) => { if (active) { setServiceError(event.detail || "Local service unavailable."); retry = true; } };
    const change = (event) => { if (event.key === "af-refresh") sync(); };
    window.addEventListener("ecc-api-unavailable", offline);
    window.addEventListener("storage", change);
    window.addEventListener("focus", sync);
    sync();
    const timer = setInterval(() => { if (retry) sync(); }, 5000);
    return () => {
      active = false;
      clearInterval(timer);
      window.removeEventListener("ecc-api-unavailable", offline);
      window.removeEventListener("storage", change);
      window.removeEventListener("focus", sync);
    };
  }, []);
  const colors = session.theme || defaults;
  useEffect(() => {
    for (const [k, v] of Object.entries({ ...colors, onbrand: contrast(colors.brand) }))
      document.documentElement.style.setProperty("--" + k, v);
  }, [colors]);
  useEffect(() => {
    const change = () => setRoute(current());
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  useEffect(() => { document.title = title; window.scrollTo(0, 0); }, [title, route]);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark && Screen !== Website && allowed);
    localStorage.setItem("autoflow-theme", dark ? "dark" : "light");
  }, [dark, Screen, allowed]);
  const props = { session, authenticate, logout, route, dark, serviceError, toggleTheme: () => setDark(!dark) };
  if (adminArea && (!allowed || location.hash.startsWith("#reset-password?"))) return <AdminLogin key={route} authenticate={authenticate} serviceError={serviceError} />;
  if (!allowed) return <Website {...props} key={route} route="login" />;
  if (Screen === Website) return <Website key={route} {...props} />;
  if (adminArea) {
    const role=session.role;
    const unauthorized=(["work","customize"].includes(route)&&role!=="super_admin")||(route==="access"&&!["super_admin","store_admin"].includes(role));
    return <AdminContext.Provider value={{session,authenticate}}>
      <AdminDataProvider key={session.email+":"+session.storeId}><AdminShell {...props}>
      {unauthorized ? <div className="p-8"><h1 className="text-xl font-bold">Access denied</h1><p>You do not have permission to open this screen.</p><a className="underline" href="#dashboard">Return to dashboard</a></div> :
        <Screen key={route+":"+session.email+":"+session.storeId} {...props} />}
      </AdminShell></AdminDataProvider>
    </AdminContext.Provider>;
  }
  return <Screen key={session.email} {...props} />;
}
createRoot(document.getElementById("root")).render(<App />);
