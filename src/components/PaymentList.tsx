import React, { useState } from 'react';
import { doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../firebaseConfig';
import { Payment, UserRole } from '../types';
import { CreditCard, Filter, CheckCircle, Loader2, Edit2, Trash2, X, Check } from 'lucide-react';

export default function PaymentList({ 
  payments, 
  loading, 
  userRole,
  onPaymentUpdated 
}: { 
  payments: Payment[], 
  loading: boolean,
  userRole: UserRole | null,
  onPaymentUpdated: () => void
}) {
  const [statusFilter, setStatusFilter] = useState<'All' | 'Paid' | 'Unpaid'>('All');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [editingPayment, setEditingPayment] = useState<Payment | null>(null);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  const filteredPayments = payments.filter(payment => {
    if (statusFilter === 'All') return true;
    if (statusFilter === 'Paid') return payment.status === 'Paid';
    if (statusFilter === 'Unpaid') return payment.status !== 'Paid';
    return true;
  });

  const handleMarkAsPaid = async (paymentId: string) => {
    if (!db) return;
    setUpdatingId(paymentId);
    try {
      const paymentRef = doc(db, 'payments', paymentId);
      await updateDoc(paymentRef, {
        status: 'Paid',
        updatedAt: new Date()
      });
      onPaymentUpdated();
    } catch (error) {
      console.error("Error updating payment: ", error);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleEdit = (payment: Payment) => {
    setEditingPayment({ ...payment });
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!db || !editingPayment?.id) return;
    setUpdatingId(editingPayment.id);
    try {
      const paymentRef = doc(db, 'payments', editingPayment.id);
      await updateDoc(paymentRef, {
        amount: Number(editingPayment.amount),
        status: editingPayment.status,
        updatedAt: new Date()
      });
      setEditingPayment(null);
      onPaymentUpdated();
    } catch (error) {
      console.error("Error updating payment: ", error);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (paymentId: string) => {
    if (!db || !window.confirm('Are you sure you want to delete this payment record?')) return;
    setIsDeleting(paymentId);
    try {
      await deleteDoc(doc(db, 'payments', paymentId));
      onPaymentUpdated();
    } catch (error) {
      console.error("Error deleting payment: ", error);
    } finally {
      setIsDeleting(null);
    }
  };

  if (loading) {
    return (
      <div className="bg-white p-6 rounded-xl border border-zinc-200 shadow-sm animate-pulse mt-8">
        <div className="h-6 bg-zinc-200 rounded w-1/4 mb-4"></div>
        <div className="space-y-3">
          <div className="h-10 bg-zinc-100 rounded"></div>
          <div className="h-10 bg-zinc-100 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden mt-8 relative">
      <div className="p-6 border-b border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-emerald-600" /> Payment History
        </h2>
        <div className="flex items-center gap-2 bg-zinc-100 p-1 rounded-lg">
          {(['All', 'Paid', 'Unpaid'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setStatusFilter(f)}
              className={`px-4 py-1.5 text-xs font-medium rounded-md transition-all ${
                statusFilter === f 
                  ? 'bg-white text-zinc-900 shadow-sm' 
                  : 'text-zinc-500 hover:text-zinc-700'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-zinc-50 text-zinc-500 text-sm uppercase tracking-wider">
            <tr>
              <th className="px-6 py-3 font-medium">Student</th>
              <th className="px-6 py-3 font-medium">Amount</th>
              <th className="px-6 py-3 font-medium">Status</th>
              <th className="px-6 py-3 font-medium text-right">
                {(userRole === 'admin' || userRole === 'teacher') && 'Actions'}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200">
            {filteredPayments.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-zinc-500">
                  <div className="flex flex-col items-center gap-2">
                    <Filter className="w-8 h-8 text-zinc-200" />
                    <p>No {statusFilter !== 'All' ? statusFilter.toLowerCase() : ''} payments found.</p>
                  </div>
                </td>
              </tr>
            ) : (
              filteredPayments.map((payment) => (
                <tr key={payment.id} className="hover:bg-zinc-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-zinc-900">{payment.studentName}</td>
                  <td className="px-6 py-4 text-zinc-600">${payment.amount.toFixed(2)}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      payment.status === 'Paid' ? 'bg-emerald-50 text-emerald-600' : 
                      payment.status === 'Pending' ? 'bg-amber-50 text-amber-600' : 
                      'bg-red-50 text-red-600'
                    }`}>
                      {payment.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {(userRole === 'admin' || userRole === 'teacher') && (
                      <div className="flex justify-end items-center gap-2">
                        {payment.status !== 'Paid' && payment.id && (
                          <button
                            onClick={() => handleMarkAsPaid(payment.id!)}
                            disabled={updatingId === payment.id}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 hover:text-emerald-700 disabled:opacity-50 transition-colors"
                          >
                            {updatingId === payment.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <CheckCircle className="w-3.5 h-3.5" />
                            )}
                            Mark as Paid
                          </button>
                        )}
                        <button
                          onClick={() => handleEdit(payment)}
                          className="p-1 text-zinc-400 hover:text-indigo-600 transition-colors"
                          title="Edit Payment"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => payment.id && handleDelete(payment.id)}
                          disabled={isDeleting === payment.id}
                          className="p-1 text-zinc-400 hover:text-red-600 transition-colors disabled:opacity-50"
                          title="Delete Payment"
                        >
                          {isDeleting === payment.id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Trash2 className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Edit Modal */}
      {editingPayment && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-zinc-100 flex justify-between items-center">
              <h3 className="text-lg font-bold text-zinc-900">Edit Payment</h3>
              <button onClick={() => setEditingPayment(null)} className="text-zinc-400 hover:text-zinc-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleUpdate} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-1">Student</label>
                <input
                  type="text"
                  disabled
                  className="w-full px-4 py-2 rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-500 outline-none cursor-not-allowed"
                  value={editingPayment.studentName}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">Amount ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    className="w-full px-4 py-2 rounded-lg border border-zinc-300 focus:ring-2 focus:ring-emerald-500 outline-none"
                    value={editingPayment.amount}
                    onChange={(e) => setEditingPayment({ ...editingPayment, amount: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">Status</label>
                  <select
                    className="w-full px-4 py-2 rounded-lg border border-zinc-300 focus:ring-2 focus:ring-emerald-500 outline-none"
                    value={editingPayment.status}
                    onChange={(e) => setEditingPayment({ ...editingPayment, status: e.target.value })}
                  >
                    <option>Paid</option>
                    <option>Pending</option>
                    <option>Overdue</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingPayment(null)}
                  className="flex-1 px-4 py-2 border border-zinc-200 text-zinc-600 rounded-lg font-medium hover:bg-zinc-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updatingId === editingPayment.id}
                  className="flex-1 bg-emerald-600 text-white py-2 rounded-lg font-medium hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2"
                >
                  {updatingId === editingPayment.id ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Check className="w-4 h-4" /> Save Changes</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
