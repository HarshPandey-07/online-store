import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../Context/useAuth';
import {
  LuPanelLeftClose,
  LuLogOut,
  LuLayoutDashboard,
  LuPackagePlus,
  LuBookA,
  LuBox,
} from 'react-icons/lu';
import { apiClient } from '../Service/apiClient';

const AdminSidebar = ({ isSidebarOpen, setIsSidebarOpen }) => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await apiClient('/api/auth/logout', { method: 'POST' });
      setIsSidebarOpen(false);
      logout();
      navigate('/');
    } catch (error) {
      console.error('Error: ', error);
    }
  };

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
      isActive ? 'bg-brand text-inverse' : 'text-muted hover:text-ink hover:bg-page'
    }`;

  return (
    <>
      {/* Dimmed backdrop when open */}
      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 z-50 bg-ink/40 transition-opacity"
        />
      )}

      {/* Sidebar Drawer */}
      <aside
        className={`fixed top-0 left-0 z-50 h-full w-64 px-4 py-5 border-r border-line bg-card text-ink flex flex-col justify-between transition-transform duration-300 ease-in-out ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Header */}
          <div className="flex items-center justify-between px-2 pb-4 border-b border-line">
            <span className="text-xl font-bold tracking-tight text-ink">Admin Panel</span>
            <button
              type="button"
              onClick={() => setIsSidebarOpen(false)}
              className="p-1.5 rounded-md text-muted hover:text-ink hover:bg-page cursor-pointer"
            >
              <LuPanelLeftClose className="text-xl" />
            </button>
          </div>

          {/* Nav Links */}
          <nav onClick={() => setIsSidebarOpen(false)} className="flex flex-col gap-1.5 mt-4">
            <NavLink to="/admin/dashboard" className={linkClass}>
              <LuLayoutDashboard className="text-lg" />
              <span>Dashboard</span>
            </NavLink>
            <NavLink to="/admin/add-product" className={linkClass}>
              <LuPackagePlus className="text-lg" />
              <span>Add Product</span>
            </NavLink>
            <NavLink to="/admin/orders" className={linkClass}>
              <LuBookA className="text-lg" />
              <span>Orders</span>
            </NavLink>
            <NavLink to="/admin/products" className={linkClass}>
              <LuBox className="text-lg" />
              <span>Products</span>
            </NavLink>
          </nav>
        </div>

        {/* Logout */}
        <div className="pt-4 border-t border-line">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
          >
            <LuLogOut className="text-lg" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default AdminSidebar;
