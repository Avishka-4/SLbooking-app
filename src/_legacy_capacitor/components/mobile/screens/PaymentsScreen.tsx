import { ArrowLeft, CreditCard, Download, Filter, CheckCircle, Clock, XCircle, Receipt } from 'lucide-react';
import { useState } from 'react';

const transactions = [
  {
    id: 'PAY-1234567890',
    type: 'ad_purchase',
    title: 'Premium Ad Package - 90 Days',
    amount: 'Rs 1,500',
    date: '2026-05-01',
    time: '10:30 AM',
    status: 'approved',
    method: 'Credit Card',
  },
  {
    id: 'PAY-9876543210',
    type: 'booking',
    title: 'Modern Apartment - Colombo 3',
    amount: 'Rs 15,000',
    date: '2026-04-28',
    time: '2:15 PM',
    status: 'pending',
    method: 'Bank Transfer',
  },
  {
    id: 'PAY-5647382910',
    type: 'subscription',
    title: 'Tutoring Subscription - Monthly',
    amount: 'Rs 2,500',
    date: '2026-04-25',
    time: '9:00 AM',
    status: 'approved',
    method: 'Credit Card',
  },
  {
    id: 'PAY-1928374650',
    type: 'ad_purchase',
    title: 'Standard Ad Package - 30 Days',
    amount: 'Rs 500',
    date: '2026-04-20',
    time: '3:45 PM',
    status: 'approved',
    method: 'Mobile Payment',
  },
  {
    id: 'PAY-3746281940',
    type: 'booking',
    title: 'Luxury Spa & Wellness',
    amount: 'Rs 8,500',
    date: '2026-04-15',
    time: '11:20 AM',
    status: 'rejected',
    method: 'Bank Transfer',
  },
];

interface PaymentsScreenProps {
  onBack: () => void;
}

export default function PaymentsScreen({ onBack }: PaymentsScreenProps) {
  const [selectedFilter, setSelectedFilter] = useState('all');

  const filteredTransactions = selectedFilter === 'all'
    ? transactions
    : transactions.filter(t => t.status === selectedFilter);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'pending':
        return <Clock className="h-5 w-5 text-yellow-600" />;
      case 'rejected':
        return <XCircle className="h-5 w-5 text-red-600" />;
      default:
        return <Clock className="h-5 w-5 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-700';
      case 'pending':
        return 'bg-yellow-100 text-yellow-700';
      case 'rejected':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const totalSpent = transactions
    .filter(t => t.status === 'approved')
    .reduce((sum, t) => sum + parseFloat(t.amount.replace('Rs ', '').replace(',', '')), 0);

  const pendingAmount = transactions
    .filter(t => t.status === 'pending')
    .reduce((sum, t) => sum + parseFloat(t.amount.replace('Rs ', '').replace(',', '')), 0);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 px-4 pt-12 pb-6">
        <button onClick={onBack} className="text-white mb-4 flex items-center gap-2">
          <ArrowLeft className="h-5 w-5" />
          Back
        </button>
        <h1 className="text-2xl font-bold text-white mb-2">Payments</h1>
        <p className="text-emerald-100 text-sm">Transaction history & status</p>
      </div>

      {/* Summary Cards */}
      <div className="px-4 py-4 bg-white border-b">
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 border border-green-200">
            <CreditCard className="h-6 w-6 text-green-600 mb-2" />
            <div className="text-2xl font-bold text-green-900">Rs {totalSpent.toLocaleString()}</div>
            <div className="text-xs text-green-600">Total Spent</div>
          </div>
          <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl p-4 border border-yellow-200">
            <Clock className="h-6 w-6 text-yellow-600 mb-2" />
            <div className="text-2xl font-bold text-yellow-900">Rs {pendingAmount.toLocaleString()}</div>
            <div className="text-xs text-yellow-600">Pending</div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="px-4 py-4 bg-white border-b">
        <div className="flex gap-2 overflow-x-auto">
          <button
            onClick={() => setSelectedFilter('all')}
            className={`flex-shrink-0 px-4 py-2 rounded-full font-medium text-sm transition-all ${
              selectedFilter === 'all'
                ? 'bg-emerald-600 text-white'
                : 'bg-gray-100 text-gray-700'
            }`}
          >
            All ({transactions.length})
          </button>
          <button
            onClick={() => setSelectedFilter('approved')}
            className={`flex-shrink-0 px-4 py-2 rounded-full font-medium text-sm transition-all ${
              selectedFilter === 'approved'
                ? 'bg-emerald-600 text-white'
                : 'bg-gray-100 text-gray-700'
            }`}
          >
            Approved ({transactions.filter(t => t.status === 'approved').length})
          </button>
          <button
            onClick={() => setSelectedFilter('pending')}
            className={`flex-shrink-0 px-4 py-2 rounded-full font-medium text-sm transition-all ${
              selectedFilter === 'pending'
                ? 'bg-emerald-600 text-white'
                : 'bg-gray-100 text-gray-700'
            }`}
          >
            Pending ({transactions.filter(t => t.status === 'pending').length})
          </button>
        </div>
      </div>

      {/* Transactions List */}
      <div className="px-4 py-4 space-y-3">
        {filteredTransactions.map((transaction) => (
          <div key={transaction.id} className="bg-white rounded-2xl shadow-sm p-4">
            <div className="flex items-start gap-3 mb-3">
              <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center flex-shrink-0">
                <Receipt className="h-6 w-6 text-emerald-600" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-gray-900 mb-1">{transaction.title}</h3>
                <p className="text-xs text-gray-500">
                  {transaction.date} · {transaction.time}
                </p>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold text-gray-900">{transaction.amount}</div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t">
              <div className="flex items-center gap-2">
                {getStatusIcon(transaction.status)}
                <span className={`text-xs font-medium px-2 py-1 rounded-full ${getStatusColor(transaction.status)}`}>
                  {transaction.status.charAt(0).toUpperCase() + transaction.status.slice(1)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-500">{transaction.method}</span>
                {transaction.status === 'approved' && (
                  <button className="p-1.5 hover:bg-gray-100 rounded-lg">
                    <Download className="h-4 w-4 text-gray-600" />
                  </button>
                )}
              </div>
            </div>

            <div className="mt-3 pt-3 border-t">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500">Payment ID:</span>
                <span className="font-mono text-gray-700">{transaction.id}</span>
              </div>
            </div>

            {transaction.status === 'pending' && (
              <div className="mt-3 bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                <p className="text-xs text-yellow-700">
                  ⏳ Your payment is being reviewed by the admin. You'll be notified once approved.
                </p>
              </div>
            )}

            {transaction.status === 'rejected' && (
              <div className="mt-3 bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-xs text-red-700">
                  ❌ Payment was rejected. Please contact support for more details.
                </p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
