import React from 'react';
import { Link } from 'react-router-dom';
import { Award, Shield, Users, Search, CheckCircle, Globe, Zap } from 'lucide-react';

const Home = () => {
  const features = [
    {
      icon: Award,
      title: 'Mint Certificates',
      description: 'Issue tamper-proof digital certificates as NFTs on the blockchain',
      link: '/issuer',
      color: 'text-blue-600'
    },
    {
      icon: Shield,
      title: 'View Your Certificates',
      description: 'Access and showcase your verified digital certificates',
      link: '/student',
      color: 'text-emerald-600'
    },
    {
      icon: Search,
      title: 'Verify Authenticity',
      description: 'Instantly verify the authenticity of any certificate',
      link: '/verifier',
      color: 'text-amber-600'
    }
  ];

  const benefits = [
    {
      icon: CheckCircle,
      title: 'Tamper-Proof',
      description: 'Certificates stored on blockchain cannot be forged or altered'
    },
    {
      icon: Globe,
      title: 'Globally Accessible',
      description: 'Access your certificates anywhere, anytime with just a wallet'
    },
    {
      icon: Zap,
      title: 'Instant Verification',
      description: 'Verify certificate authenticity in seconds, not days'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl animate-pulse delay-500"></div>
      </div>

      {/* Hero Section */}
      <div className="text-center mb-16 relative z-10">
        <div className="flex justify-center mb-6">
          <div className="p-4 bg-gradient-to-r from-emerald-500/20 to-blue-500/20 rounded-2xl backdrop-blur-sm border border-emerald-500/30">
            <Award className="h-12 w-12 text-emerald-400" />
          </div>
        </div>
        <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
          Digital Certificates
          <span className="block bg-gradient-to-r from-emerald-400 to-blue-400 bg-clip-text text-transparent">On The Blockchain</span>
        </h1>
        <p className="text-xl text-slate-300 mb-8 max-w-3xl mx-auto">
          Issue, store, and verify educational certificates as NFTs. Powered by Polygon blockchain 
          for secure, tamper-proof credential management.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/login"
            className="bg-gradient-to-r from-emerald-500 to-blue-500 text-white px-8 py-3 rounded-lg font-medium hover:from-emerald-600 hover:to-blue-600 transition-all duration-200 transform hover:scale-105 shadow-lg"
          >
            Get Started
          </Link>
          <Link
            to="/verifier"
            className="border border-slate-600 text-slate-300 px-8 py-3 rounded-lg font-medium hover:bg-slate-800/50 hover:border-slate-500 transition-all duration-200 backdrop-blur-sm"
          >
            Verify a Certificate
          </Link>
        </div>
      </div>

      {/* Features Section */}
      <div className="grid md:grid-cols-3 gap-8 mb-16 relative z-10">
        {features.map(({ icon: Icon, title, description, link, color }) => (
          <Link
            key={title}
            to={link}
            className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 p-8 rounded-xl hover:border-emerald-500/50 transition-all duration-300 group hover:transform hover:scale-105"
          >
            <div className="flex justify-center mb-4">
              <div className="p-3 bg-slate-700/50 rounded-lg group-hover:bg-slate-700 transition-colors">
                <Icon className={`h-8 w-8 ${color}`} />
              </div>
            </div>
            <h3 className="text-xl font-semibold text-white mb-3 text-center">{title}</h3>
            <p className="text-slate-400 text-center">{description}</p>
          </Link>
        ))}
      </div>

      {/* Benefits Section */}
      <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-8 md:p-12 relative z-10">
        <h2 className="text-3xl font-bold text-white text-center mb-12">
          Why Choose Blockchain Certificates?
        </h2>
        <div className="grid md:grid-cols-3 gap-8">
          {benefits.map(({ icon: Icon, title, description }) => (
            <div key={title} className="text-center">
              <div className="flex justify-center mb-4">
                <div className="p-3 bg-emerald-500/20 rounded-lg">
                  <Icon className="h-6 w-6 text-emerald-400" />
                </div>
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
              <p className="text-slate-400">{description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Stats Section */}
      <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-8 relative z-10">
        {[
          { label: 'Certificates Issued', value: '10,000+' },
          { label: 'Verified Institutions', value: '500+' },
          { label: 'Countries Served', value: '50+' },
          { label: 'Verification Time', value: '<5 sec' },
        ].map(({ label, value }) => (
          <div key={label} className="text-center">
            <div className="text-3xl font-bold bg-gradient-to-r from-emerald-400 to-blue-400 bg-clip-text text-transparent mb-2">{value}</div>
            <div className="text-sm text-slate-400">{label}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Home;