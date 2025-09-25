import React from 'react';
import { Award, Eye, Share2, Calendar, User } from 'lucide-react';

interface CertificateCardProps {
  certificate: any;
  onViewDetails: (certificate: any) => void;
  onGenerateQR: (certificate: any) => void;
}

const CertificateCard: React.FC<CertificateCardProps> = ({
  certificate,
  onViewDetails,
  onGenerateQR
}) => {
  const getAttributeValue = (traitType: string) => {
    return certificate.metadata.attributes?.find(
      (attr: any) => attr.trait_type === traitType
    )?.value || 'N/A';
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border hover:shadow-md transition-shadow duration-300">
      <div className="relative">
        <img
          src={certificate.metadata.image || 'https://images.pexels.com/photos/267507/pexels-photo-267507.jpeg?auto=compress&cs=tinysrgb&w=800'}
          alt={certificate.metadata.name}
          className="w-full h-48 object-cover rounded-t-xl"
        />
        <div className="absolute top-3 right-3">
          <div className="bg-white/90 backdrop-blur-sm px-2 py-1 rounded-full text-xs font-medium text-gray-700">
            #{certificate.metadata.id}
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="flex items-start space-x-3 mb-4">
          <div className="p-2 bg-blue-100 rounded-lg">
            <Award className="h-5 w-5 text-blue-600" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900 mb-1 line-clamp-2">
              {certificate.metadata.name}
            </h3>
            <p className="text-sm text-gray-600 line-clamp-2">
              {certificate.metadata.description}
            </p>
          </div>
        </div>

        <div className="space-y-2 mb-4">
          <div className="flex items-center space-x-2 text-sm">
            <User className="h-4 w-4 text-gray-400" />
            <span className="text-gray-600">Recipient:</span>
            <span className="font-medium text-gray-900">{getAttributeValue('Recipient')}</span>
          </div>
          <div className="flex items-center space-x-2 text-sm">
            <Calendar className="h-4 w-4 text-gray-400" />
            <span className="text-gray-600">Issued:</span>
            <span className="font-medium text-gray-900">{getAttributeValue('Issue Date')}</span>
          </div>
        </div>

        <div className="flex space-x-2">
          <button
            onClick={() => onViewDetails(certificate)}
            className="flex-1 bg-blue-600 text-white py-2 px-3 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors flex items-center justify-center space-x-1"
          >
            <Eye className="h-4 w-4" />
            <span>View</span>
          </button>
          <button
            onClick={() => onGenerateQR(certificate)}
            className="bg-gray-100 text-gray-700 py-2 px-3 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors flex items-center justify-center"
          >
            <Share2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default CertificateCard;