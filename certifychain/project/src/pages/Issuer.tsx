import React, { useState } from 'react';
import { useContract, useContractWrite, useAddress } from '@thirdweb-dev/react';
import { Award, Upload, Calendar, User, GraduationCap } from 'lucide-react';
import NetworkSelector from '../components/NetworkSelector';

const Issuer = () => {
  const address = useAddress();
  const [formData, setFormData] = useState({
    recipientAddress: '',
    recipientName: '',
    courseName: '',
    institution: '',
    issueDate: new Date().toISOString().split('T')[0],
    description: '',
    imageUrl: ''
  });

  // Replace with your deployed contract address
  const contractAddress = 'PASTE_YOUR_CONTRACT_ADDRESS_HERE';
  const { contract } = useContract(contractAddress);
  const { mutateAsync: mintTo, isLoading: isMinting } = useContractWrite(contract, 'mintTo');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleMintCertificate = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!contract || !address) {
      alert('Please connect your wallet first');
      return;
    }

    try {
      const metadata = {
        name: `${formData.courseName} Certificate`,
        description: `Certificate of completion for ${formData.courseName} issued to ${formData.recipientName}`,
        image: formData.imageUrl || 'https://images.pexels.com/photos/267507/pexels-photo-267507.jpeg?auto=compress&cs=tinysrgb&w=800',
        attributes: [
          { trait_type: 'Recipient', value: formData.recipientName },
          { trait_type: 'Course', value: formData.courseName },
          { trait_type: 'Institution', value: formData.institution },
          { trait_type: 'Issue Date', value: formData.issueDate },
          { trait_type: 'Issuer', value: address }
        ]
      };

      await mintTo({
        args: [formData.recipientAddress, metadata]
      });

      alert('Certificate minted successfully!');
      setFormData({
        recipientAddress: '',
        recipientName: '',
        courseName: '',
        institution: '',
        issueDate: new Date().toISOString().split('T')[0],
        description: '',
        imageUrl: ''
      });
    } catch (error) {
      console.error('Error minting certificate:', error);
      alert('Error minting certificate. Please try again.');
    }
  };

  if (!address) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-xl shadow-sm border p-8 text-center">
          <Award className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">Connect Your Wallet</h2>
          <p className="text-gray-600">Please connect your wallet to issue certificates.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <NetworkSelector />
      
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-8 py-6">
          <div className="flex items-center space-x-3">
            <Award className="h-8 w-8 text-white" />
            <div>
              <h1 className="text-2xl font-bold text-white">Issue New Certificate</h1>
              <p className="text-blue-100">Create and mint certificate NFTs on Polygon</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleMintCertificate} className="p-8 space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="flex items-center space-x-2 text-sm font-medium text-gray-700 mb-2">
                <User className="h-4 w-4" />
                <span>Recipient Wallet Address</span>
              </label>
              <input
                type="text"
                name="recipientAddress"
                value={formData.recipientAddress}
                onChange={handleInputChange}
                placeholder="0x..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="flex items-center space-x-2 text-sm font-medium text-gray-700 mb-2">
                <User className="h-4 w-4" />
                <span>Recipient Name</span>
              </label>
              <input
                type="text"
                name="recipientName"
                value={formData.recipientName}
                onChange={handleInputChange}
                placeholder="John Doe"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="flex items-center space-x-2 text-sm font-medium text-gray-700 mb-2">
                <GraduationCap className="h-4 w-4" />
                <span>Course Name</span>
              </label>
              <input
                type="text"
                name="courseName"
                value={formData.courseName}
                onChange={handleInputChange}
                placeholder="Web Development Bootcamp"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="flex items-center space-x-2 text-sm font-medium text-gray-700 mb-2">
                <Award className="h-4 w-4" />
                <span>Institution</span>
              </label>
              <input
                type="text"
                name="institution"
                value={formData.institution}
                onChange={handleInputChange}
                placeholder="Tech Academy"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="flex items-center space-x-2 text-sm font-medium text-gray-700 mb-2">
                <Calendar className="h-4 w-4" />
                <span>Issue Date</span>
              </label>
              <input
                type="date"
                name="issueDate"
                value={formData.issueDate}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="flex items-center space-x-2 text-sm font-medium text-gray-700 mb-2">
                <Upload className="h-4 w-4" />
                <span>Certificate Image URL (Optional)</span>
              </label>
              <input
                type="url"
                name="imageUrl"
                value={formData.imageUrl}
                onChange={handleInputChange}
                placeholder="https://example.com/certificate-template.jpg"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Additional Description (Optional)
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={4}
              placeholder="Additional details about the certificate or achievement..."
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div className="flex justify-end pt-6">
            <button
              type="submit"
              disabled={isMinting}
              className="bg-blue-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
            >
              {isMinting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Minting...</span>
                </>
              ) : (
                <>
                  <Award className="h-4 w-4" />
                  <span>Mint Certificate NFT</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Issuer;