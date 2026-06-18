import { useState } from 'react';
import { ArrowLeft, Upload, X, Image as ImageIcon, Video, Check, MapPin } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { toast } from 'sonner';

interface CreateListingFormProps {
  type: string;
  onBack: () => void;
}

const districts = [
  'Colombo', 'Gampaha', 'Kalutara', 'Kandy', 'Matale', 'Nuwara Eliya',
  'Galle', 'Matara', 'Hambantota', 'Jaffna', 'Kilinochchi', 'Mannar',
  'Vavuniya', 'Mullaitivu', 'Batticaloa', 'Ampara', 'Trincomalee',
  'Kurunegala', 'Puttalam', 'Anuradhapura', 'Polonnaruwa', 'Badulla',
  'Monaragala', 'Ratnapura', 'Kegalle'
];

export default function CreateListingForm({ type, onBack }: CreateListingFormProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    location: '',
    district: '',
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);

    // Validate file size and type
    const validFiles = files.filter(file => {
      if (file.type.startsWith('image/')) {
        if (file.size > 1024 * 1024) {
          toast.error(`${file.name} exceeds 1MB limit`);
          return false;
        }
        return true;
      } else if (file.type.startsWith('video/')) {
        if (file.size > 15 * 1024 * 1024) {
          toast.error(`${file.name} exceeds 15MB limit`);
          return false;
        }
        return true;
      }
      return false;
    });

    setUploadedFiles(prev => [...prev, ...validFiles]);
  };

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    toast.success('Listing created successfully!');
    onBack();
  };

  const getTypeLabel = () => {
    const labels: Record<string, string> = {
      rental: 'Rental Property',
      lifestyle: 'Lifestyle Service',
      tutoring: 'Tutoring Service',
      business: 'Business',
      land: 'Land Property',
      vehicle: 'Vehicle',
    };
    return labels[type] || 'Listing';
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 px-4 pt-12 pb-6 shadow-md">
        <button onClick={onBack} className="text-white mb-4 flex items-center gap-2">
          <ArrowLeft className="h-5 w-5" />
          Back
        </button>
        <h1 className="text-2xl font-bold text-white mb-2">Create {getTypeLabel()}</h1>
        <p className="text-emerald-100 text-sm">Step {currentStep} of 3</p>
      </div>

      {/* Progress Bar */}
      <div className="bg-white px-4 py-3">
        <div className="flex gap-1">
          <div className={`flex-1 h-2 rounded-full ${currentStep >= 1 ? 'bg-emerald-600' : 'bg-gray-200'}`} />
          <div className={`flex-1 h-2 rounded-full ${currentStep >= 2 ? 'bg-emerald-600' : 'bg-gray-200'}`} />
          <div className={`flex-1 h-2 rounded-full ${currentStep >= 3 ? 'bg-emerald-600' : 'bg-gray-200'}`} />
        </div>
      </div>

      {/* Form Content */}
      <div className="flex-1 overflow-y-auto px-4 py-6 pb-24">
        {currentStep === 1 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Basic Information</h2>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g., Modern 2BR Apartment in Colombo"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={6}
                placeholder="Describe your listing in detail..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl outline-none focus:border-emerald-600 resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Price <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">Rs</span>
                <input
                  type="number"
                  placeholder="15,000"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  className="w-full px-4 py-3 pl-12 border border-gray-300 rounded-xl outline-none focus:border-emerald-600"
                />
              </div>
            </div>
          </div>
        )}

        {currentStep === 2 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Location</h2>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                District <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.district}
                onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl outline-none focus:border-emerald-600"
              >
                <option value="">Select a district</option>
                {districts.map(district => (
                  <option key={district} value={district}>{district}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Detailed Location <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="e.g., Colombo 3, Kollupitiya"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="w-full px-4 py-3 pl-12 border border-gray-300 rounded-xl outline-none focus:border-emerald-600"
                />
              </div>
            </div>

            {type === 'rental' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Property Type
                  </label>
                  <select className="w-full px-4 py-3 border border-gray-300 rounded-xl outline-none focus:border-emerald-600">
                    <option>Apartment</option>
                    <option>House</option>
                    <option>Villa</option>
                    <option>Studio</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Bedrooms</label>
                    <input
                      type="number"
                      placeholder="2"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl outline-none focus:border-emerald-600"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Bathrooms</label>
                    <input
                      type="number"
                      placeholder="2"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl outline-none focus:border-emerald-600"
                    />
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {currentStep === 3 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Photos & Videos</h2>

            {/* File Upload */}
            <div className="border-2 border-dashed border-gray-300 rounded-2xl p-6 text-center">
              <input
                type="file"
                id="file-upload"
                multiple
                accept="image/*,video/*"
                onChange={handleFileUpload}
                className="hidden"
              />
              <label htmlFor="file-upload" className="cursor-pointer">
                <Upload className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-700 font-medium mb-1">Upload Photos & Videos</p>
                <p className="text-sm text-gray-500">Photos: Max 1MB · Videos: Max 15MB (16:9)</p>
              </label>
            </div>

            {/* Uploaded Files */}
            {uploadedFiles.length > 0 && (
              <div className="space-y-3">
                <p className="text-sm font-medium text-gray-700">{uploadedFiles.length} file(s) uploaded</p>
                {uploadedFiles.map((file, idx) => (
                  <div key={idx} className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-200">
                    <div className={`w-10 h-10 rounded-lg ${file.type.startsWith('image/') ? 'bg-blue-50' : 'bg-purple-50'} flex items-center justify-center`}>
                      {file.type.startsWith('image/') ? (
                        <ImageIcon className={`h-5 w-5 ${file.type.startsWith('image/') ? 'text-blue-600' : 'text-purple-600'}`} />
                      ) : (
                        <Video className="h-5 w-5 text-purple-600" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{file.name}</p>
                      <p className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>
                    <button
                      onClick={() => removeFile(idx)}
                      className="p-2 hover:bg-red-50 rounded-lg"
                    >
                      <X className="h-4 w-4 text-red-500" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <p className="text-sm text-blue-700">
                <strong>Tip:</strong> Upload high-quality photos to attract more viewers. The first photo will be your cover image.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Actions */}
      <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t px-4 py-4">
        <div className="flex gap-3">
          {currentStep > 1 && (
            <Button
              variant="outline"
              onClick={() => setCurrentStep(currentStep - 1)}
              className="flex-1"
            >
              Previous
            </Button>
          )}
          <Button
            onClick={() => {
              if (currentStep < 3) {
                setCurrentStep(currentStep + 1);
              } else {
                handleSubmit();
              }
            }}
            className="flex-1 bg-emerald-600 hover:bg-emerald-700"
          >
            {currentStep < 3 ? 'Next' : (
              <>
                <Check className="h-4 w-4 mr-2" />
                Submit Listing
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
