import React, { useState, useEffect } from 'react';
import { useAddress, useOwnedNFTs, useContract } from '@thirdweb-dev/react';
import { Award, Download, Share2, Eye } from 'lucide-react';
import CertificateCard from '../components/CertificateCard';
import QRGenerator from '../components/QRGenerator';

const Student = () => {
  const address = useAddress();
  const [selectedCertificate, setSelectedCertificate] = useState<any>(null);
  const [showQRModal, setShowQRModal] = useState(false);

  // Replace with your deployed contract address
  const contractAddress = 'PASTE_YOUR_CONTRACT_ADDRESS_HERE';
  const { contract } = useContract(contractAddress);
  const { data: ownedNFTs, isLoading } = useOwnedNFTs(contract, address);

  if (!address) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-xl shadow-sm border p-8 text-center">
          <Award className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">Connect Your Wallet</h2>
          <p className="text-gray-600">Please connect your wallet to view your certificates.</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-xl shadow-sm border p-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading Your Certificates...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">My Certificates</h1>
        <p className="text-gray-600">
          Your verified digital certificates stored securely on the blockchain
        </p>
      </div>

      {!ownedNFTs || ownedNFTs.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border p-12 text-center">
          <Award className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">No Certificates Yet</h2>
          <p className="text-gray-600 mb-6">
            You don't have any certificates in your wallet yet. Once you earn certificates,
            they will appear here.
          </p>
          <div className="text-sm text-gray-500">
            <p>Your wallet address: <code className="bg-gray-100 px-2 py-1 rounded">{address}</code></p>
          </div>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ownedNFTs.map((nft) => (
            <CertificateCard
              key={nft.metadata.id}
              certificate={nft}
              onViewDetails={(cert) => setSelectedCertificate(cert)}
              onGenerateQR={(cert) => {
                setSelectedCertificate(cert);
                setShowQRModal(true);
              }}
            />
          ))}
        </div>
      )}

      {/* Certificate Details Modal */}
      {selectedCertificate && !showQRModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Certificate Details</h2>
                <button
                  onClick={() => setSelectedCertificate(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>
              
              <div className="space-y-4">
                <img
                  src={selectedCertificate.metadata.image || 'https://images.pexels.com/photos/267507/pexels-photo-267507.jpeg?auto=compress&cs=tinysrgb&w=800'}
                  alt={selectedCertificate.metadata.name}
                  className="w-full h-64 object-cover rounded-lg"
                />
                
                <h3 className="text-xl font-semibold">{selectedCertificate.metadata.name}</h3>
                <p className="text-gray-600">{selectedCertificate.metadata.description}</p>
                
                <div className="grid grid-cols-2 gap-4">
                  {selectedCertificate.metadata.attributes?.map((attr: any, index: number) => (
                    <div key={index} className="bg-gray-50 p-3 rounded-lg">
                      <div className="text-sm text-gray-500">{attr.trait_type}</div>
                      <div className="font-medium">{attr.value}</div>
                    </div>
                  ))}
                </div>
                
                <div className="flex space-x-3 pt-4">
                  <button
                    onClick={() => setShowQRModal(true)}
                    className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2"
                  >
                    <Share2 className="h-4 w-4" />
                    <span>Generate QR Code</span>
                  </button>
                  <button className="flex-1 border border-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-center space-x-2">
                    <Download className="h-4 w-4" />
                    <span>Download</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* QR Code Modal */}
      {showQRModal && selectedCertificate && (
        <QRGenerator
          certificate={selectedCertificate}
          onClose={() => setShowQRModal(false)}
        />
      )}
    </div>
  );
};

export default Student;