import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Wrench,
  PlusCircle,
  Users,
  LayoutDashboard,
  LogOut,
  User,
  Menu,
  X,
  FileCode,
  Sparkles,
  ChevronDown
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, isAuthenticated, logout, demoLogin } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setUserDropdownOpen(false);
    navigate('/');
  };

  const handleDemo = async (role) => {
    await demoLogin(role);
    setUserDropdownOpen(false);
    setMobileMenuOpen(false);
    if (role === 'repairer') {
      navigate('/dashboard/repairer');
    } else {
      navigate('/dashboard/customer');
    }
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-semibold transition-colors px-3 py-2 rounded-xl flex items-center gap-1.5 ${
      isActive
        ? 'text-teal-600 bg-teal-50'
        : 'text-slate-600 hover:text-navy-900 hover:bg-slate-100/70'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-navy-900 via-navy-700 to-teal-600 flex items-center justify-center text-white shadow-md shadow-navy-900/10 group-hover:scale-105 transition-transform">
              <Wrench className="w-5 h-5 text-teal-300" />
            </div>
            <div>
              <span className="text-xl font-extrabold tracking-tight text-navy-900">
                Fix<span className="text-teal-600">Near</span>
              </span>
              <span className="hidden sm:block text-[10px] uppercase font-bold tracking-widest text-slate-400">
                Circular Hub
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2">
            <NavLink to="/" className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/report" className={navLinkClass}>
              <PlusCircle className="w-4 h-4 text-teal-600" />
              Report a Problem
            </NavLink>
            <NavLink to="/repairers" className={navLinkClass}>
              <Users className="w-4 h-4 text-slate-500" />
              Find Repairers
            </NavLink>

            {isAuthenticated && user?.role === 'customer' && (
              <NavLink to="/dashboard/customer" className={navLinkClass}>
                <LayoutDashboard className="w-4 h-4 text-teal-600" />
                Customer Hub
              </NavLink>
            )}

            {isAuthenticated && user?.role === 'repairer' && (
              <NavLink to="/dashboard/repairer" className={navLinkClass}>
                <LayoutDashboard className="w-4 h-4 text-teal-600" />
                Repairer Hub
              </NavLink>
            )}

            <NavLink to="/college-docs" className={navLinkClass}>
              <FileCode className="w-4 h-4 text-indigo-500" />
              College Review
            </NavLink>
          </nav>

          {/* Right Action / Auth Buttons */}
          <div className="hidden md:flex items-center gap-3">
            {/* Quick Demo Switcher for Evaluation */}
            {!isAuthenticated && (
              <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl border border-slate-200 text-xs">
                <span className="text-[11px] font-semibold text-slate-500 px-1.5 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-500" /> Demo:
                </span>
                <button
                  onClick={() => handleDemo('customer')}
                  className="px-2 py-1 bg-white hover:bg-teal-50 text-slate-700 hover:text-teal-700 rounded-lg font-medium shadow-xs transition-colors"
                >
                  Customer
                </button>
                <button
                  onClick={() => handleDemo('repairer')}
                  className="px-2 py-1 bg-white hover:bg-navy-50 text-slate-700 hover:text-navy-900 rounded-lg font-medium shadow-xs transition-colors"
                >
                  Repairer
                </button>
              </div>
            )}

            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors"
                >
                  <div className="w-8 h-8 rounded-lg bg-navy-900 text-white font-bold text-xs flex items-center justify-center">
                    {user.name.charAt(0)}
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-bold text-navy-900 leading-tight truncate max-w-[100px]">
                      {user.name.split(' ')[0]}
                    </p>
                    <span className="text-[10px] font-semibold text-teal-600 capitalize">
                      {user.role}
                    </span>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-52 bg-white rounded-2xl shadow-xl border border-slate-100 py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
                    <div className="px-4 py-2 border-b border-slate-100">
                      <p className="text-xs font-bold text-navy-900">{user.name}</p>
                      <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                    </div>

                    <Link
                      to={user.role === 'repairer' ? '/dashboard/repairer' : '/dashboard/customer'}
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <LayoutDashboard className="w-4 h-4 text-teal-600" />
                      Dashboard
                    </Link>

                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="text-xs font-bold text-navy-900 hover:text-teal-600 px-3.5 py-2 rounded-xl transition-colors"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 px-4 py-2.5 rounded-xl shadow-md hover:shadow-lg transition-all"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-slate-600 hover:bg-slate-100"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-2 shadow-lg">
          <NavLink
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className={navLinkClass}
          >
            Home
          </NavLink>
          <NavLink
            to="/report"
            onClick={() => setMobileMenuOpen(false)}
            className={navLinkClass}
          >
            <PlusCircle className="w-4 h-4 text-teal-600" />
            Report a Problem
          </NavLink>
          <NavLink
            to="/repairers"
            onClick={() => setMobileMenuOpen(false)}
            className={navLinkClass}
          >
            <Users className="w-4 h-4 text-slate-500" />
            Find Repairers
          </NavLink>

          {isAuthenticated ? (
            <>
              <NavLink
                to={user?.role === 'repairer' ? '/dashboard/repairer' : '/dashboard/customer'}
                onClick={() => setMobileMenuOpen(false)}
                className={navLinkClass}
              >
                <LayoutDashboard className="w-4 h-4 text-teal-600" />
                Dashboard ({user?.role})
              </NavLink>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2 text-left px-3 py-2 text-sm font-semibold text-rose-600 rounded-xl hover:bg-rose-50"
              >
                <LogOut className="w-4 h-4" />
                Sign Out ({user.name})
              </button>
            </>
          ) : (
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <div className="flex gap-2">
                <button
                  onClick={() => handleDemo('customer')}
                  className="flex-1 py-2 text-xs font-bold text-center bg-teal-50 text-teal-800 rounded-xl"
                >
                  Demo Customer
                </button>
                <button
                  onClick={() => handleDemo('repairer')}
                  className="flex-1 py-2 text-xs font-bold text-center bg-navy-50 text-navy-800 rounded-xl"
                >
                  Demo Repairer
                </button>
              </div>
              <div className="flex gap-2 pt-1">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 text-center py-2 text-xs font-bold text-navy-900 border border-slate-200 rounded-xl"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 text-center py-2 text-xs font-bold text-white bg-teal-600 rounded-xl"
                >
                  Register
                </Link>
              </div>
            </div>
          )}

          <NavLink
            to="/college-docs"
            onClick={() => setMobileMenuOpen(false)}
            className={navLinkClass}
          >
            <FileCode className="w-4 h-4 text-indigo-500" />
            College Review Documentation
          </NavLink>
        </div>
      )}
    </header>
  );
};

export default Navbar;
