import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { certificateService, templateService, type Certificate, type CertificateTemplate } from '../lib/supabase';
import { Award, Users, TrendingUp, Plus, Calendar, User, GraduationCap, Upload, AlertCircle, Building2 } from 'lucide-react';

const OrganizationDashboard = () => {
  const { profile } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [templates, setTemplates] = useState<CertificateTemplate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isIssuing, setIsIssuing] = useState(false);

  // Form state for issuing certificates
  const [certificateForm, setCertificateForm] = useState({
    recipientName: '',
    recipientWallet: '',
    courseName: '',
    issueDate: new Date().toISOString().split('T')[0],
    description: '',
    imageUrl: '',
    tokenId: ''
  });

  useEffect(() => {
    if (profile?.id) {
      fetchData();
    }
  }, [profile]);

  const fetchData = async () => {
    if (!profile?.id) return;
    
    try {
      setIsLoading(true);
      const [certificatesData, templatesData] = await Promise.all([
        certificateService.getOrganizationCertificates(profile.id),
        templateService.getOrganizationTemplates(profile.id)
      ]);
      
      setCertificates(certificatesData || []);
      setTemplates(templatesData || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      setError('Failed to load data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleIssueCertificate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile?.id) return;

    try {
      setIsIssuing(true);
      setError(null);

      const certificateData = {
        token_id: certificateForm.tokenId || `cert_${Date.now()}`,
        contract_address: '0x0000000000000000000000000000000000000000', // Placeholder
        issuer_id: profile.id,
        recipient_name: certificateForm.recipientName,
        recipient_wallet: certificateForm.recipientWallet,
        course_name: certificateForm.courseName,
        institution: profile.organization_name || 'Unknown Institution',
        issue_date: certificateForm.issueDate,
        description: certificateForm.description || null,
        image_url: certificateForm.imageUrl || null,
        status: 'active' as const
      };

      await certificateService.issueCertificate(certificateData);
      
      // Reset form
      setCertificateForm({
        recipientName: '',
        recipientWallet: '',
        courseName: '',
        issueDate: new Date().toISOString().split('T')[0],
        description: '',
        imageUrl: '',
        tokenId: ''
      });

      // Refresh certificates
      await fetchData();
      
      alert('Certificate issued successfully!');
    } catch (error) {
      console.error('Error issuing certificate:', error);
      setError('Failed to issue certificate. Please try again.');
    } finally {
      setIsIssuing(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setCertificateForm({
      ...certificateForm,
      [e.target.name]: e.target.value
    });
  };

  const stats = {
    totalCertificates: certificates.length,
    activeStudents: new Set(certificates.map(cert => cert.recipient_wallet)).size,
    thisMonth: certificates.filter(cert => 
      new Date(cert.created_at).getMonth() === new Date().getMonth() &&
      new Date(cert.created_at).getFullYear() === new Date().getFullYear()
    ).length,
    verificationRate: 98.5 // This would be calculated from verification_logs in a real app
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: TrendingUp },
    { id: 'issue', label: 'Issue Certificate', icon: Plus },
    { id: 'manage', label: 'Manage Certificates', icon: Award }
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen p-6 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center space-x-4 mb-4">
          <img
            src={profile?.avatar_url || 'https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=150'}
            alt={profile?.full_name}
            className="w-16 h-16 rounded-full border-2 border-blue-500/50"
          />
          <div>
            <h1 className="text-3xl font-bold text-white">Welcome, {profile?.full_name}</h1>
            <p className="text-slate-400">{profile?.organization_name} • Certificate Management</p>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-xl p-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-blue-500/20 rounded-lg">
              <Award className="h-6 w-6 text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{stats.totalCertificates}</p>
              <p className="text-slate-400 text-sm">Total Certificates</p>
            </div>
          </div>
        </div>
        <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-xl p-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-emerald-500/20 rounded-lg">
              <Users className="h-6 w-6 text-emerald-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{stats.activeStudents}</p>
              <p className="text-slate-400 text-sm">Unique Recipients</p>
            </div>
          </div>
        </div>
        <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-xl p-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-purple-500/20 rounded-lg">
              <TrendingUp className="h-6 w-6 text-purple-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{stats.thisMonth}</p>
              <p className="text-slate-400 text-sm">This Month</p>
            </div>
          </div>
        </div>
        <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-xl p-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-amber-500/20 rounded-lg">
              <Award className="h-6 w-6 text-amber-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{stats.verificationRate}%</p>
              <p className="text-slate-400 text-sm">Verification Rate</p>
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
                ? 'bg-blue-500 text-white shadow-lg'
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
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Activity */}
          <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-xl p-6">
            <h3 className="text-xl font-semibold text-white mb-4">Recent Certificates</h3>
            <div className="space-y-4">
              {certificates.slice(0, 5).map((cert) => (
                <div key={cert.id} className="flex items-center justify-between p-4 bg-slate-700/30 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-blue-500/20 rounded-lg">
                      <User className="h-4 w-4 text-blue-400" />
                    </div>
                    <div>
                      <p className="font-medium text-white">{cert.recipient_name}</p>
                      <p className="text-sm text-slate-400">{cert.course_name}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-slate-400">{new Date(cert.created_at).toLocaleDateString()}</p>
                    <span className="inline-block px-2 py-1 rounded-full text-xs font-medium bg-emerald-500/20 text-emerald-400">
                      {cert.status}
                    </span>
                  </div>
                </div>
              ))}
              {certificates.length === 0 && (
                <p className="text-slate-400 text-center py-8">No certificates issued yet</p>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-xl p-6">
            <h3 className="text-xl font-semibold text-white mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <button
                onClick={() => setActiveTab('issue')}
                className="w-full flex items-center space-x-3 p-4 bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-500/30 rounded-lg hover:from-blue-500/30 hover:to-purple-500/30 transition-all duration-200 group"
              >
                <Plus className="h-5 w-5 text-blue-400 group-hover:scale-110 transition-transform" />
                <span className="text-white font-medium">Issue New Certificate</span>
              </button>
              <button className="w-full flex items-center space-x-3 p-4 bg-slate-700/30 border border-slate-600/30 rounded-lg hover:bg-slate-700/50 transition-all duration-200 group">
                <Upload className="h-5 w-5 text-emerald-400 group-hover:scale-110 transition-transform" />
                <span className="text-white font-medium">Bulk Import</span>
              </button>
              <button className="w-full flex items-center space-x-3 p-4 bg-slate-700/30 border border-slate-600/30 rounded-lg hover:bg-slate-700/50 transition-all duration-200 group">
                <TrendingUp className="h-5 w-5 text-purple-400 group-hover:scale-110 transition-transform" />
                <span className="text-white font-medium">View Analytics</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'issue' && (
        <div className="max-w-4xl mx-auto">
          <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-xl p-8">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-white mb-2">Issue New Certificate</h2>
              <p className="text-slate-400">Create and issue a new certificate to a student</p>
            </div>
            
            <form onSubmit={handleIssueCertificate} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="flex items-center space-x-2 text-sm font-medium text-slate-300 mb-2">
                    <User className="h-4 w-4" />
                    <span>Student Name</span>
                  </label>
                  <input
                    type="text"
                    name="recipientName"
                    value={certificateForm.recipientName}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="John Doe"
                    required
                  />
                </div>
                <div>
                  <label className="flex items-center space-x-2 text-sm font-medium text-slate-300 mb-2">
                    <User className="h-4 w-4" />
                    <span>Student Wallet Address</span>
                  </label>
                  <input
                    type="text"
                    name="recipientWallet"
                    value={certificateForm.recipientWallet}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="0x..."
                    required
                  />
                </div>
                <div>
                  <label className="flex items-center space-x-2 text-sm font-medium text-slate-300 mb-2">
                    <GraduationCap className="h-4 w-4" />
                    <span>Course Name</span>
                  </label>
                  <input
                    type="text"
                    name="courseName"
                    value={certificateForm.courseName}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Web Development Bootcamp"
                    required
                  />
                </div>
                <div>
                  <label className="flex items-center space-x-2 text-sm font-medium text-slate-300 mb-2">
                    <Calendar className="h-4 w-4" />
                    <span>Issue Date</span>
                  </label>
                  <input
                    type="date"
                    name="issueDate"
                    value={certificateForm.issueDate}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Token ID (Optional)
                  </label>
                  <input
                    type="text"
                    name="tokenId"
                    value={certificateForm.tokenId}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Auto-generated if empty"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Certificate Image URL (Optional)
                  </label>
                  <input
                    type="url"
                    name="imageUrl"
                    value={certificateForm.imageUrl}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="https://example.com/certificate.jpg"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Certificate Description (Optional)
                </label>
                <textarea
                  name="description"
                  value={certificateForm.description}
                  onChange={handleInputChange}
                  rows={4}
                  className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Additional details about the certificate..."
                />
              </div>

              <button
                type="submit"
                disabled={isIssuing}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-500 text-white py-3 px-6 rounded-lg font-medium hover:from-blue-600 hover:to-purple-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-[1.02] flex items-center justify-center space-x-2"
              >
                {isIssuing ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>Issuing Certificate...</span>
                  </>
                ) : (
                  <>
                    <Award className="h-5 w-5" />
                    <span>Issue Certificate</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      {activeTab === 'manage' && (
        <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-xl p-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-white">Manage Certificates</h2>
            <div className="flex space-x-3">
              <input
                type="text"
                placeholder="Search certificates..."
                className="px-4 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <button className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg font-medium transition-colors">
                Filter
              </button>
            </div>
          </div>
          
          {certificates.length === 0 ? (
            <div className="text-center py-12">
              <Award className="h-16 w-16 text-slate-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">No Certificates Yet</h3>
              <p className="text-slate-400">Start by issuing your first certificate</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-700">
                    <th className="text-left py-3 px-4 text-slate-300 font-medium">Student</th>
                    <th className="text-left py-3 px-4 text-slate-300 font-medium">Course</th>
                    <th className="text-left py-3 px-4 text-slate-300 font-medium">Date</th>
                    <th className="text-left py-3 px-4 text-slate-300 font-medium">Status</th>
                    <th className="text-left py-3 px-4 text-slate-300 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {certificates.map((cert) => (
                    <tr key={cert.id} className="border-b border-slate-700/50 hover:bg-slate-700/20">
                      <td className="py-4 px-4 text-white">{cert.recipient_name}</td>
                      <td className="py-4 px-4 text-slate-300">{cert.course_name}</td>
                      <td className="py-4 px-4 text-slate-300">{new Date(cert.issue_date).toLocaleDateString()}</td>
                      <td className="py-4 px-4">
                        <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                          cert.status === 'active' 
                            ? 'bg-emerald-500/20 text-emerald-400' 
                            : 'bg-red-500/20 text-red-400'
                        }`}>
                          {cert.status}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex space-x-2">
                          <button className="text-blue-400 hover:text-blue-300 text-sm">View</button>
                          <button className="text-emerald-400 hover:text-emerald-300 text-sm">Edit</button>
                          <button className="text-red-400 hover:text-red-300 text-sm">Revoke</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default OrganizationDashboard;