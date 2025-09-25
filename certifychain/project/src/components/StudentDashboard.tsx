import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { certificateService, type Certificate } from '../lib/supabase';
import { Award, Search, Eye, Share2, Download, QrCode, Calendar, Building2, AlertCircle } from 'lucide-react';

const StudentDashboard = () => {
  const { profile } = useAuth();
  const [activeTab, setActiveTab] = useState('certificates');
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [verificationInput, setVerificationInput] = useState('');
  const [verificationResult, setVerificationResult] = useState<any>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  useEffect(() => {
    if (profile?.id) {
      fetchCertificates();
    }
  }, [profile]);

  const fetchCertificates = async () => {
    if (!profile?.id) return;
    
    try {
      setIsLoading(true);
      const data = await certificateService.getStudentCertificates(profile.id);
      setCertificates(data || []);
    } catch (error) {
      console.error('Error fetching certificates:', error);
      setError('Failed to load certificates');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyCertificate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verificationInput.trim()) return;

    try {
      setIsVerifying(true);
      setError(null);
      
      const certificate = await certificateService.verifyCertificate(verificationInput.trim());
      setVerificationResult({
        isValid: true,
        certificate
      });

      // Log the verification
      await certificateService.logVerification({
        certificate_id: certificate.id,
        verification_method: 'token_id'
      });
    } catch (error) {
      console.error('Verification error:', error);
      setVerificationResult({
        isValid: false,
        message: 'Certificate not found or invalid'
      });
    } finally {
      setIsVerifying(false);
    }
  };

  const tabs = [
    { id: 'certificates', label: 'My Certificates', icon: Award },
    { id: 'verify', label: 'Verify Certificate', icon: Search }
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen p-6 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center space-x-4 mb-4">
          <img
            src={profile?.avatar_url || 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=150'}
            alt={profile?.full_name}
            className="w-16 h-16 rounded-full border-2 border-emerald-500/50"
          />
          <div>
            <h1 className="text-3xl font-bold text-white">Welcome back, {profile?.full_name}!</h1>
            <p className="text-slate-400">Manage your digital certificates</p>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-xl p-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-emerald-500/20 rounded-lg">
              <Award className="h-6 w-6 text-emerald-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{certificates.length}</p>
              <p className="text-slate-400 text-sm">Total Certificates</p>
            </div>
          </div>
        </div>
        <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-xl p-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-blue-500/20 rounded-lg">
              <Building2 className="h-6 w-6 text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">
                {new Set(certificates.map(cert => cert.issuer?.organization_name || cert.institution)).size}
              </p>
              <p className="text-slate-400 text-sm">Institutions</p>
            </div>
          </div>
        </div>
        <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-xl p-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-purple-500/20 rounded-lg">
              <Calendar className="h-6 w-6 text-purple-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">
                {certificates.length > 0 ? new Date(Math.max(...certificates.map(cert => new Date(cert.issue_date).getTime()))).getFullYear() : '2024'}
              </p>
              <p className="text-slate-400 text-sm">Latest Year</p>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex space-x-1 mb-8 bg-slate-800/30 p-1 rounded-xl w-fit">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
              activeTab === id
                ? 'bg-emerald-500 text-white shadow-lg'
                : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
            }`}
          >
            <Icon className="h-4 w-4" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Error Display */}
      {error && (
        <div className="mb-6 bg-red-500/10 border border-red-500/20 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <AlertCircle className="h-5 w-5 text-red-400" />
            <p className="text-red-400">{error}</p>
          </div>
        </div>
      )}

      {/* Content */}
      {activeTab === 'certificates' && (
        <div>
          {certificates.length === 0 ? (
            <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-xl p-12 text-center">
              <Award className="h-16 w-16 text-slate-400 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-white mb-2">No Certificates Yet</h2>
              <p className="text-slate-400">
                You don't have any certificates yet. Once you earn certificates from institutions,
                they will appear here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {certificates.map((cert) => (
                <div key={cert.id} className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-xl overflow-hidden hover:border-emerald-500/50 transition-all duration-300 group">
                  <div className="relative">
                    <img
                      src={cert.image_url || 'https://images.pexels.com/photos/267507/pexels-photo-267507.jpeg?auto=compress&cs=tinysrgb&w=800'}
                      alt={cert.course_name}
                      className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-3 right-3">
                      <div className="bg-emerald-500 text-white px-2 py-1 rounded-full text-xs font-medium">
                        Verified ✓
                      </div>
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="font-semibold text-white mb-2 line-clamp-2">{cert.course_name}</h3>
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center space-x-2 text-sm text-slate-400">
                        <Building2 className="h-4 w-4" />
                        <span>{cert.issuer?.organization_name || cert.institution}</span>
                      </div>
                      <div className="flex items-center space-x-2 text-sm text-slate-400">
                        <Calendar className="h-4 w-4" />
                        <span>{new Date(cert.issue_date).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <button className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white py-2 px-3 rounded-lg text-sm font-medium transition-colors flex items-center justify-center space-x-1">
                        <Eye className="h-4 w-4" />
                        <span>View</span>
                      </button>
                      <button className="bg-slate-700 hover:bg-slate-600 text-slate-300 py-2 px-3 rounded-lg text-sm transition-colors">
                        <Share2 className="h-4 w-4" />
                      </button>
                      <button className="bg-slate-700 hover:bg-slate-600 text-slate-300 py-2 px-3 rounded-lg text-sm transition-colors">
                        <QrCode className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'verify' && (
        <div className="max-w-2xl mx-auto">
          <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-xl p-8">
            <div className="text-center mb-6">
              <div className="p-4 bg-blue-500/20 rounded-full w-fit mx-auto mb-4">
                <Search className="h-8 w-8 text-blue-400" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Verify Certificate</h2>
              <p className="text-slate-400">Enter certificate token ID to verify authenticity</p>
            </div>
            
            <form onSubmit={handleVerifyCertificate} className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Certificate Token ID
                </label>
                <input
                  type="text"
                  value={verificationInput}
                  onChange={(e) => setVerificationInput(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter certificate token ID..."
                  required
                />
              </div>
              <button
                type="submit"
                disabled={isVerifying}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-500 text-white py-3 px-4 rounded-lg font-medium hover:from-blue-600 hover:to-purple-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-[1.02]"
              >
                {isVerifying ? (
                  <div className="flex items-center justify-center space-x-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Verifying...</span>
                  </div>
                ) : (
                  'Verify Certificate'
                )}
              </button>
            </form>

            {/* Verification Result */}
            {verificationResult && (
              <div className={`border rounded-lg p-4 ${
                verificationResult.isValid 
                  ? 'bg-emerald-500/10 border-emerald-500/20' 
                  : 'bg-red-500/10 border-red-500/20'
              }`}>
                <div className="flex items-center space-x-2 mb-2">
                  {verificationResult.isValid ? (
                    <>
                      <div className="w-2 h-2 bg-emerald-400 rounded-full"></div>
                      <span className="text-emerald-400 font-medium">Certificate Verified ✓</span>
                    </>
                  ) : (
                    <>
                      <div className="w-2 h-2 bg-red-400 rounded-full"></div>
                      <span className="text-red-400 font-medium">Certificate Invalid ✗</span>
                    </>
                  )}
                </div>
                
                {verificationResult.isValid && verificationResult.certificate ? (
                  <div className="space-y-2 text-sm">
                    <p className="text-slate-300">
                      <strong>Course:</strong> {verificationResult.certificate.course_name}
                    </p>
                    <p className="text-slate-300">
                      <strong>Recipient:</strong> {verificationResult.certificate.recipient_name}
                    </p>
                    <p className="text-slate-300">
                      <strong>Institution:</strong> {verificationResult.certificate.institution}
                    </p>
                    <p className="text-slate-300">
                      <strong>Issue Date:</strong> {new Date(verificationResult.certificate.issue_date).toLocaleDateString()}
                    </p>
                  </div>
                ) : (
                  <p className="text-red-400 text-sm">{verificationResult.message}</p>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;