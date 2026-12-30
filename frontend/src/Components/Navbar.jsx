import { NavLink } from 'react-router-dom';
import { useAuth } from '../Context/useAuth';
import {
  LuHouse,
  LuPanelLeft,
  LuLogIn,
  LuUserPlus,
  LuSettings2,
  LuShoppingCart,
  LuPackage,
} from 'react-icons/lu';

const Navbar = ({ setIsSidebarOpen = () => {} }) => {
  const { user } = useAuth();

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-1.5 text-sm font-medium transition-colors duration-200 ${
      isActive ? 'text-brand' : 'text-muted hover:text-ink'
    }`;

  return (
    <header className="sticky top-0 z-40 h-16 w-full bg-card border-b border-line">
      <div className="h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Left: Sidebar Toggle & Brand */}
        <div className="flex items-center gap-3">
          {user?.role === 'admin' && (
            <button
              type="button"
              onClick={() => setIsSidebarOpen((prev) => !prev)}
              aria-label="Toggle admin sidebar"
              className="p-1.5 rounded-md text-muted hover:text-ink hover:bg-page transition-colors cursor-pointer"
            >
              <LuPanelLeft className="text-xl" />
            </button>
          )}

          <NavLink
            to="/"
            className="text-xl font-bold tracking-tight text-ink hover:text-brand transition-colors"
          >
            StackShop
          </NavLink>
        </div>

        {/* Right: Navigation Links */}
        <nav className="flex items-center gap-4 sm:gap-6">
          <NavLink to="/" className={navLinkClass}>
            <LuHouse className="text-base" />
            <span className="hidden sm:inline">Home</span>
          </NavLink>

          {!user ? (
            <>
              <NavLink to="/login" className={navLinkClass}>
                <LuLogIn className="text-base" />
                <span>Login</span>
              </NavLink>
              <NavLink
                to="/sign-up"
                className="flex items-center gap-1.5 text-sm font-medium bg-brand hover:bg-brand-hover text-inverse px-3.5 py-1.5 rounded-md transition-colors"
              >
                <LuUserPlus className="text-base" />
                <span>Sign up</span>
              </NavLink>
            </>
          ) : (
            <>
              <NavLink to="/cart" className={navLinkClass}>
                <LuShoppingCart className="text-base" />
                <span className="hidden sm:inline">Cart</span>
              </NavLink>
              <NavLink to="/orders" className={navLinkClass}>
                <LuPackage className="text-base" />
                <span className="hidden sm:inline">Orders</span>
              </NavLink>
              <NavLink to="/user/profile" className={navLinkClass}>
                <LuSettings2 className="text-base" />
                <span>{user?.username}</span>
              </NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
