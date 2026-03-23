import React, { useState } from 'react';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../firebaseConfig';
import { CreditCard, Loader2 } from 'lucide-react';
import { Student } from '../types';

export default function PaymentForm({ students, onPaymentAdded }: { students: Student[], onPaymentAdded: () => void }) {
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [amount, setAmount] = useState('');
  const [status, setStatus] = useState('Paid');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!db || !selectedStudentId) return;
    
    const selectedStudent = students.find(s => s.id === selectedStudentId);
    if (!selectedStudent) return;

    setLoading(true);
    try {
      await addDoc(collection(db, 'payments'), {
        studentId: selectedStudentId,
        studentName: selectedStudent.name,
        amount: parseFloat(amount),
        status,
        createdAt: new Date()
      });
      setSelectedStudentId('');
      setAmount('');
      onPaymentAdded();
    } catch (error) {
      console.error("Error adding payment: ", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl border border-zinc-200 shadow-sm">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-emerald-600" /> Record Payment
        </h2>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-zinc-700 mb-1">Select Student</label>
          <select
            required
            className="w-full px-4 py-2 rounded-lg border border-zinc-300 focus:ring-2 focus:ring-emerald-500 outline-none disabled:bg-zinc-50 disabled:text-zinc-400"
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
          >
            <option value="">-- Choose a student --</option>
            {students.map((student) => (
              <option key={student.id} value={student.id}>
                {student.name}
              </option>
            ))}
          </select>
          {students.length === 0 && (
            <p className="text-xs text-amber-600 mt-1">No students found. Add a student first.</p>
          )}
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-1">Amount ($)</label>
            <input
              type="number"
              step="0.01"
              required
              className="w-full px-4 py-2 rounded-lg border border-zinc-300 focus:ring-2 focus:ring-emerald-500 outline-none"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-1">Status</label>
            <select
              className="w-full px-4 py-2 rounded-lg border border-zinc-300 focus:ring-2 focus:ring-emerald-500 outline-none"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option>Paid</option>
              <option>Pending</option>
              <option>Overdue</option>
            </select>
          </div>
        </div>
        <button
          type="submit"
          disabled={loading || !selectedStudentId}
          className="w-full bg-emerald-600 text-white py-2 rounded-lg font-medium hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Record Payment'}
        </button>
      </form>
    </div>
  );
}
