import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ConnectWallet } from '@thirdweb-dev/react';
import { Award, Shield, Users, Search, LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const Navbar = () => {
  const location = useLocation();
  const { user, profile, signOut } = useAuth();

  const navItems = [
    { path: '/', label: 'Home', icon: Award },
    { path: '/issuer', label: 'Issue Certificates', icon: Users },
    { path: '/student', label: 'My Certificates', icon: Shield },
    { path: '/verifier', label: 'Verify', icon: Search },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-slate-900/95 backdrop-blur-sm border-b border-slate-700/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-8">
            <Link to="/" className="flex items-center space-x-2 text-emerald-400 font-bold text-xl">
              <Award className="h-6 w-6" />
              <span>CertifyChain</span>
            </Link>
            
            <div className="hidden md:flex space-x-6">
              {navItems.map(({ path, label, icon: Icon }) => (
                <Link
                  key={path}
                  to={path}
                  className={`flex items-center space-x-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    location.pathname === path
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </Link>
              ))}
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            {user && profile ? (
              <div className="flex items-center space-x-4">
                <Link
                  to="/dashboard"
                  className="flex items-center space-x-2 text-slate-300 hover:text-white transition-colors"
                >
                  <img
                    src={profile.avatar_url || 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=150'}
                    alt={profile.full_name}
                    className="w-8 h-8 rounded-full border border-slate-600"
                  />
                  <span className="text-sm font-medium">{profile.full_name}</span>
                </Link>
                <button
                  onClick={signOut}
                  className="flex items-center space-x-1 text-slate-400 hover:text-white transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  to="/login"
                  className="text-slate-300 hover:text-white transition-colors"
                >
                  Sign In
                </Link>
                <ConnectWallet 
                  theme="dark"
                  btnTitle="Connect Wallet"
                  className="!bg-emerald-500 !text-white !border-emerald-500 hover:!bg-emerald-600 !rounded-lg !px-4 !py-2 !text-sm !font-medium transition-colors"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;