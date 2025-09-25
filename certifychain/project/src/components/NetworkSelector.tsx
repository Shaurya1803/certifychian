import React from 'react';
import { useNetwork, useSwitchChain } from '@thirdweb-dev/react';
import { Polygon, Mumbai } from '@thirdweb-dev/chains';
import { AlertCircle, Zap } from 'lucide-react';

const NetworkSelector = () => {
  const [, switchChain] = useSwitchChain();
  const network = useNetwork();

  const networks = [
    {
      chain: Mumbai,
      name: 'Mumbai Testnet',
      description: 'Free testing network',
      cost: 'FREE',
      icon: '🧪',
      recommended: true
    },
    {
      chain: Polygon,
      name: 'Polygon Mainnet',
      description: 'Production network',
      cost: '~$0.01 per mint',
      icon: '🚀',
      recommended: false
    }
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm border p-6 mb-6">
      <div className="flex items-center space-x-2 mb-4">
        <Zap className="h-5 w-5 text-blue-600" />
        <h3 className="text-lg font-semibold text-gray-900">Network Selection</h3>
      </div>
      
      <div className="grid md:grid-cols-2 gap-4">
        {networks.map(({ chain, name, description, cost, icon, recommended }) => (
          <div
            key={chain.chainId}
            className={`border rounded-lg p-4 cursor-pointer transition-all ${
              network[0]?.data?.chain?.chainId === chain.chainId
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-gray-300'
            } ${recommended ? 'ring-2 ring-green-200' : ''}`}
            onClick={() => switchChain(chain.chainId)}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <span className="text-xl">{icon}</span>
                <span className="font-medium text-gray-900">{name}</span>
              </div>
              {recommended && (
                <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
                  Recommended
                </span>
              )}
            </div>
            <p className="text-sm text-gray-600 mb-2">{description}</p>
            <div className="flex items-center justify-between">
              <span className={`text-sm font-medium ${
                cost === 'FREE' ? 'text-green-600' : 'text-amber-600'
              }`}>
                {cost}
              </span>
              {network[0]?.data?.chain?.chainId === chain.chainId && (
                <span className="text-xs text-blue-600 font-medium">Connected</span>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
        <div className="flex items-start space-x-2">
          <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5" />
          <div className="text-sm text-amber-800">
            <p className="font-medium mb-1">Cost-Saving Tip:</p>
            <p>Start with Mumbai testnet for free development and testing. Switch to mainnet only when ready to issue real certificates.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NetworkSelector;