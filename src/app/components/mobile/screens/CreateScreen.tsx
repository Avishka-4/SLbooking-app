import { useState } from 'react';
import { Home, Settings, GraduationCap, Briefcase, TreePine, Car, ArrowRight, Info, Check } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import { Button } from '../../../components/ui/button';
import CreateListingForm from '../components/CreateListingForm';
import LoginScreen from './LoginScreen';

const listingTypes = [
  {
    id: 'rental',
    title: 'Rental Property',
    description: 'List your apartment, villa, or house for rent',
    icon: Home,
    color: 'bg-blue-50 border-blue-200',
    iconColor: 'text-blue-600',
    category: 'services'
  },
  {
    id: 'lifestyle',
    title: 'Lifestyle Service',
    description: 'Spa, salon, photography, or event services',
    icon: Settings,
    color: 'bg-purple-50 border-purple-200',
    iconColor: 'text-purple-600',
    category: 'services'
  },
  {
    id: 'tutoring',
    title: 'Tutoring Service',
    description: 'O/L, A/L, or language tutoring classes',
    icon: GraduationCap,
    color: 'bg-green-50 border-green-200',
    iconColor: 'text-green-600',
    category: 'services'
  },
  {
    id: 'business',
    title: 'Business',
    description: 'Sell your restaurant, hotel, or business',
    icon: Briefcase,
    color: 'bg-orange-50 border-orange-200',
    iconColor: 'text-orange-600',
    category: 'market'
  },
  {
    id: 'land',
    title: 'Land Property',
    description: 'List land for sale or lease',
    icon: TreePine,
    color: 'bg-emerald-50 border-emerald-200',
    iconColor: 'text-emerald-600',
    category: 'market'
  },
  {
    id: 'vehicle',
    title: 'Vehicle',
    description: 'Cars, bikes, SUVs, and more',
    icon: Car,
    color: 'bg-red-50 border-red-200',
    iconColor: 'text-red-600',
    category: 'market'
  },
];

const pricingPlans = [
  {
    id: 'basic',
    name: 'Basic',
    price: 'Free',
    duration: '7 days',
    features: ['7 days visibility', 'Basic support', 'Up to 3 photos'],
  },
  {
    id: 'standard',
    name: 'Standard',
    price: 'Rs 500',
    duration: '30 days',
    features: ['30 days visibility', 'Priority support', 'Up to 10 photos', 'Featured badge'],
    popular: true,
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 'Rs 1,500',
    duration: '90 days',
    features: ['90 days visibility', '24/7 support', 'Unlimited photos', 'Top placement', 'Boost options'],
  },
];

export default function CreateScreen() {
  const { isLoggedIn, user } = useAuth();
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [step, setStep] = useState(1); // 1: Type selection, 2: Pricing, 3: Form
  const [selectedPlan, setSelectedPlan] = useState('standard');
  const [showLogin, setShowLogin] = useState(false);

  if (showLogin) {
    return <LoginScreen onClose={() => setShowLogin(false)} />;
  }

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4" style={{ background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 50%, #a7f3d0 100%)' }}>
        <div className="text-center bg-white rounded-3xl p-8 shadow-2xl max-w-sm w-full">
          <div className="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg" style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}>
            <Home className="h-10 w-10 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-3">Create Your Listing</h2>
          <p className="text-gray-600 mb-8 leading-relaxed">Sign in to start posting your ads and reach thousands of customers</p>
          <Button
            onClick={() => setShowLogin(true)}
            className="w-full py-6 rounded-2xl text-white font-bold text-lg shadow-lg hover:shadow-xl transition-all"
            style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}
          >
            Sign In to Continue
          </Button>
        </div>
      </div>
    );
  }

  if (step === 3 && selectedType) {
    return <CreateListingForm type={selectedType} onBack={() => setStep(2)} />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="px-4 pt-12 pb-6 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 50%, #a7f3d0 100%)' }}>
        <div className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-20" style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}></div>
        <div className="relative z-10">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            {step === 1 ? 'Create Listing' : 'Select Your Plan'}
          </h1>
          <p className="text-emerald-600 text-sm font-medium">
            {step === 1 ? 'Choose the type of listing you want to create' : 'Choose the best plan for your listing'}
          </p>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="px-4 py-4 bg-white border-b">
        <div className="flex items-center justify-between max-w-xs mx-auto">
          <div className="flex flex-col items-center">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${step >= 1 ? 'bg-emerald-600 text-white' : 'bg-gray-200 text-gray-400'}`}>
              {step > 1 ? <Check className="h-5 w-5" /> : '1'}
            </div>
            <span className="text-xs mt-1 text-gray-600">Type</span>
          </div>
          <div className="flex-1 h-0.5 bg-gray-200 mx-2">
            <div className={`h-full ${step >= 2 ? 'bg-emerald-600' : 'bg-gray-200'} transition-all`}></div>
          </div>
          <div className="flex flex-col items-center">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${step >= 2 ? 'bg-emerald-600 text-white' : 'bg-gray-200 text-gray-400'}`}>
              {step > 2 ? <Check className="h-5 w-5" /> : '2'}
            </div>
            <span className="text-xs mt-1 text-gray-600">Plan</span>
          </div>
          <div className="flex-1 h-0.5 bg-gray-200 mx-2">
            <div className={`h-full ${step >= 3 ? 'bg-emerald-600' : 'bg-gray-200'} transition-all`}></div>
          </div>
          <div className="flex flex-col items-center">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${step >= 3 ? 'bg-emerald-600 text-white' : 'bg-gray-200 text-gray-400'}`}>
              3
            </div>
            <span className="text-xs mt-1 text-gray-600">Details</span>
          </div>
        </div>
      </div>

      {/* Step 1: Type Selection */}
      {step === 1 && (
        <div className="px-4 py-6">
          <div className="space-y-3">
            {listingTypes.map((type) => {
              const Icon = type.icon;
              return (
                <button
                  key={type.id}
                  onClick={() => {
                    setSelectedType(type.id);
                    setStep(2);
                  }}
                  className={`w-full p-4 border-2 rounded-2xl transition-all ${type.color} hover:shadow-md`}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-white rounded-xl flex items-center justify-center flex-shrink-0">
                      <Icon className={`h-7 w-7 ${type.iconColor}`} />
                    </div>
                    <div className="flex-1 text-left">
                      <h3 className="font-bold text-gray-900 mb-1">{type.title}</h3>
                      <p className="text-sm text-gray-600">{type.description}</p>
                    </div>
                    <ArrowRight className="h-5 w-5 text-gray-400" />
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-6 bg-blue-50 border border-blue-200 rounded-2xl p-4">
            <div className="flex gap-3">
              <Info className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-blue-900 mb-1">Need help choosing?</h4>
                <p className="text-sm text-blue-700">Our support team is available 24/7 to guide you through the listing process.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Step 2: Pricing Selection */}
      {step === 2 && (
        <div className="px-4 py-6">
          <div className="space-y-4">
            {pricingPlans.map((plan) => (
              <button
                key={plan.id}
                onClick={() => setSelectedPlan(plan.id)}
                className={`w-full p-4 border-2 rounded-2xl transition-all ${
                  selectedPlan === plan.id
                    ? 'border-emerald-600 bg-emerald-50'
                    : 'border-gray-200 bg-white'
                } ${plan.popular ? 'ring-2 ring-emerald-600 ring-offset-2' : ''}`}
              >
                {plan.popular && (
                  <div className="text-xs font-semibold text-emerald-600 mb-2">MOST POPULAR</div>
                )}
                <div className="flex items-start justify-between mb-3">
                  <div className="text-left">
                    <h3 className="font-bold text-gray-900 text-lg">{plan.name}</h3>
                    <p className="text-sm text-gray-600">{plan.duration}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-emerald-600">{plan.price}</div>
                  </div>
                </div>
                <ul className="space-y-2 text-left">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center gap-2 text-sm text-gray-700">
                      <Check className="h-4 w-4 text-emerald-600 flex-shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </button>
            ))}
          </div>

          <div className="flex gap-3 mt-6">
            <Button
              variant="outline"
              onClick={() => setStep(1)}
              className="flex-1"
            >
              Back
            </Button>
            <Button
              onClick={() => setStep(3)}
              className="flex-1 bg-emerald-600 hover:bg-emerald-700"
            >
              Continue
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
