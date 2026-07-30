import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutGrid,
  Package,
  Tags,
  Receipt,
  Users,
  History,
  Settings as SettingsIcon,
  LogOut,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const NAV_ITEMS = [
  { to: "/", label: "Dashboard", icon: LayoutGrid, end: true },
  { to: "/billing", label: "Bill", icon: Receipt },
  { to: "/products", label: "Products", icon: Package },
  { to: "/categories", label: "Categories", icon: Tags },
  { to: "/customers", label: "Customers", icon: Users },
  { to: "/sales", label: "Sales", icon: History },
  { to: "/settings", label: "Settings", icon: SettingsIcon },
];

// The four items that matter most, one-handed, on a phone.
const MOBILE_TAB_ITEMS = [
  { to: "/", label: "Home", icon: LayoutGrid, end: true },
  { to: "/products", label: "Products", icon: Package },
  { to: "/billing", label: "Bill", icon: Receipt, primary: true },
  { to: "/sales", label: "Sales", icon: History },
  { to: "/settings", label: "More", icon: SettingsIcon },
];

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="min-h-screen bg-paper flex">
      {/* Desktop rail */}
      <aside className="hidden md:flex md:flex-col w-60 shrink-0 bg-teal-dark text-paper min-h-screen sticky top-0">
        <div className="px-6 py-6 border-b border-white/10">
          <div className="font-display font-700 text-2xl tracking-tight">ShopFlow</div>
          <div className="text-xs text-white/60 mt-0.5">Point of sale &amp; stock</div>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-white/15 text-white"
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                }`
              }
            >
              <Icon size={18} strokeWidth={2} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="px-3 py-4 border-t border-white/10">
          <div className="px-3 pb-3">
            <div className="text-sm font-medium truncate">{user?.name}</div>
            <div className="text-xs text-white/60 truncate">{user?.email}</div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-white/70 hover:bg-white/10 hover:text-white transition-colors"
          >
            <LogOut size={18} strokeWidth={2} />
            Log out
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile top bar */}
        <header className="md:hidden sticky top-0 z-30 bg-teal-dark text-paper px-4 py-3 flex items-center justify-between">
          <div className="font-display font-700 text-lg">ShopFlow</div>
          <button
            onClick={handleLogout}
            aria-label="Log out"
            className="p-2 -mr-2 text-white/80 active:text-white"
          >
            <LogOut size={20} />
          </button>
        </header>

        <main className="flex-1 pb-24 md:pb-8">{children}</main>

        {/* Mobile bottom tab bar */}
        <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-paperDim">
          <div className="flex items-stretch justify-around">
            {MOBILE_TAB_ITEMS.map(({ to, label, icon: Icon, end, primary }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex-1 flex flex-col items-center justify-center gap-0.5 py-2.5 text-[11px] font-medium ${
                    isActive ? "text-teal" : "text-inkFaint"
                  }`
                }
              >
                {({ isActive }) =>
                  primary ? (
                    <>
                      <span
                        className={`flex items-center justify-center w-11 h-11 -mt-5 rounded-full shadow-lg ${
                          isActive ? "bg-teal" : "bg-teal-dark"
                        } text-white`}
                      >
                        <Icon size={20} strokeWidth={2.25} />
                      </span>
                      <span className="mt-0.5">{label}</span>
                    </>
                  ) : (
                    <>
                      <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
                      <span>{label}</span>
                    </>
                  )
                }
              </NavLink>
            ))}
          </div>
        </nav>
      </div>
    </div>
  );
}
