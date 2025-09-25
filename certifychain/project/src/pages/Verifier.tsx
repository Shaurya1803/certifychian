import React, { useState } from 'react';
import { useContract, useNFT } from '@thirdweb-dev/react';
import { Search, CheckCircle, XCircle, Eye, ExternalLink } from 'lucide-react';

const Verifier = () => {
  const [inputValue, setInputValue] = useState('');
  const [verificationResult, setVerificationResult] = useState<any>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState('');

  // Replace with your deployed contract address
  const contractAddress = 'PASTE_YOUR_CONTRACT_ADDRESS_HERE';
  const { contract } = useContract(contractAddress);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsVerifying(true);
    setError('');
    setVerificationResult(null);

    try {
      let tokenId: string = '';

      // Extract token ID from different input formats
      if (inputValue.includes('opensea.io') || inputValue.includes('polygon')) {
        // Extract token ID from OpenSea or other marketplace URL
        const matches = inputValue.match(/\/(\d+)$/);
        tokenId = matches ? matches[1] : '';
      } else if (inputValue.startsWith('0x')) {
        // If it's a wallet address, we'd need to query all tokens (not implemented in this demo)
        setError('Wallet address verification requires additional implementation');
        return;
      } else {
        // Assume it's a direct token ID
        tokenId = inputValue;
      }

      if (!tokenId) {
        setError('Please enter a valid token ID or NFT link');
        return;
      }

      const nftData = await contract?.erc721.get(tokenId);
      
      if (nftData) {
        setVerificationResult({
          isValid: true,
          tokenId,
          metadata: nftData.metadata,
          owner: nftData.owner,
        });
      } else {
        setVerificationResult({
          isValid: false,
          message: 'Certificate not found or invalid'
        });
      }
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

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-8">
        <div className="flex justify-center mb-4">
          <div className="p-3 bg-green-100 rounded-full">
            <Search className="h-8 w-8 text-green-600" />
          </div>
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Verify Certificate</h1>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Enter a wallet address, NFT link, or token ID to verify the authenticity of a certificate
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border p-8 mb-8">
        <form onSubmit={handleVerify} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Certificate Information
            </label>
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Enter token ID, NFT link, or wallet address..."
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              required
            />
            <p className="text-sm text-gray-500 mt-2">
              Examples: Token ID (123), OpenSea link, or wallet address (0x...)
            </p>
          </div>

          <button
            type="submit"
            disabled={isVerifying}
            className="w-full bg-green-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center space-x-2"
          >
            {isVerifying ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                <span>Verifying...</span>
              </>
            ) : (
              <>
                <Search className="h-5 w-5" />
                <span>Verify Certificate</span>
              </>
            )}
          </button>
        </form>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-8">
          <div className="flex items-center space-x-2">
            <XCircle className="h-5 w-5 text-red-500" />
            <p className="text-red-700">{error}</p>
          </div>
        </div>
      )}

      {verificationResult && (
        <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
          <div className={`px-6 py-4 ${
            verificationResult.isValid 
              ? 'bg-green-50 border-b border-green-200' 
              : 'bg-red-50 border-b border-red-200'
          }`}>
            <div className="flex items-center space-x-3">
              {verificationResult.isValid ? (
                <CheckCircle className="h-8 w-8 text-green-500" />
              ) : (
                <XCircle className="h-8 w-8 text-red-500" />
              )}
              <div>
                <h3 className={`text-lg font-semibold ${
                  verificationResult.isValid ? 'text-green-900' : 'text-red-900'
                }`}>
                  {verificationResult.isValid ? 'Certificate Verified ✓' : 'Certificate Invalid ✗'}
                </h3>
                <p className={`text-sm ${
                  verificationResult.isValid ? 'text-green-700' : 'text-red-700'
                }`}>
                  {verificationResult.isValid 
                    ? 'This certificate is authentic and verified on the blockchain'
                    : verificationResult.message
                  }
                </p>
              </div>
            </div>
          </div>

          {verificationResult.isValid && verificationResult.metadata && (
            <div className="p-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <img
                    src={verificationResult.metadata.image || 'https://images.pexels.com/photos/267507/pexels-photo-267507.jpeg?auto=compress&cs=tinysrgb&w=800'}
                    alt={verificationResult.metadata.name}
                    className="w-full h-48 object-cover rounded-lg"
                  />
                </div>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-1">{verificationResult.metadata.name}</h4>
                    <p className="text-gray-600 text-sm">{verificationResult.metadata.description}</p>
                  </div>
                  
                  <div>
                    <h5 className="font-medium text-gray-900 mb-2">Certificate Details</h5>
                    <div className="space-y-2">
                      {verificationResult.metadata.attributes?.map((attr: any, index: number) => (
                        <div key={index} className="flex justify-between py-1">
                          <span className="text-sm text-gray-500">{attr.trait_type}:</span>
                          <span className="text-sm font-medium text-gray-900">{attr.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Token ID:</span>
                      <span className="font-mono text-gray-900">#{verificationResult.tokenId}</span>
                    </div>
                    <div className="flex justify-between text-sm mt-1">
                      <span className="text-gray-500">Current Owner:</span>
                      <span className="font-mono text-gray-900 truncate ml-2">
                        {verificationResult.owner}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t flex space-x-4">
                <button className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                  <Eye className="h-4 w-4" />
                  <span>View on Polygon</span>
                </button>
                <button className="flex items-center space-x-2 border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors">
                  <ExternalLink className="h-4 w-4" />
                  <span>View Metadata</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Verifier;