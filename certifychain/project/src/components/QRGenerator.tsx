import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Download, X, Share2 } from 'lucide-react';

interface QRGeneratorProps {
  certificate: any;
  onClose: () => void;
}

const QRGenerator: React.FC<QRGeneratorProps> = ({ certificate, onClose }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [qrCodeDataURL, setQrCodeDataURL] = useState<string>('');

  // Create a verification URL - in a real app, this would be your domain
  const verificationUrl = `${window.location.origin}/verifier?token=${certificate.metadata.id}`;

  useEffect(() => {
    const generateQR = async () => {
      if (canvasRef.current) {
        try {
          await QRCode.toCanvas(canvasRef.current, verificationUrl, {
            width: 256,
            margin: 2,
            color: {
              dark: '#1f2937',
              light: '#ffffff'
            }
          });

          // Also generate data URL for download
          const dataURL = await QRCode.toDataURL(verificationUrl, {
            width: 512,
            margin: 2,
            color: {
              dark: '#1f2937',
              light: '#ffffff'
            }
          });
          setQrCodeDataURL(dataURL);
        } catch (error) {
          console.error('Error generating QR code:', error);
        }
      }
    };

    generateQR();
  }, [verificationUrl]);

  const handleDownload = () => {
    if (qrCodeDataURL) {
      const link = document.createElement('a');
      link.href = qrCodeDataURL;
      link.download = `certificate-${certificate.metadata.id}-qr.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: certificate.metadata.name,
          text: 'Verify this certificate',
          url: verificationUrl
        });
      } catch (error) {
        // Fallback to copying URL
        navigator.clipboard.writeText(verificationUrl);
        alert('Verification URL copied to clipboard!');
      }
    } else {
      // Fallback to copying URL
      navigator.clipboard.writeText(verificationUrl);
      alert('Verification URL copied to clipboard!');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl max-w-md w-full">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-900">Certificate QR Code</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          <div className="text-center mb-6">
            <div className="bg-gray-50 p-6 rounded-lg mb-4 flex justify-center">
              <canvas ref={canvasRef} className="border rounded" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">{certificate.metadata.name}</h3>
            <p className="text-sm text-gray-600 mb-4">
              Scan this QR code to verify the certificate authenticity
            </p>
            <div className="bg-gray-100 p-3 rounded-lg">
              <p className="text-xs text-gray-600 break-all">{verificationUrl}</p>
            </div>
          </div>

          <div className="flex space-x-3">
            <button
              onClick={handleDownload}
              className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2"
            >
              <Download className="h-4 w-4" />
              <span>Download QR</span>
            </button>
            <button
              onClick={handleShare}
              className="flex-1 border border-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-center space-x-2"
            >
              <Share2 className="h-4 w-4" />
              <span>Share Link</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QRGenerator;