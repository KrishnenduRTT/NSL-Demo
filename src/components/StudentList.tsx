import React, { useState } from 'react';
import { doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../firebaseConfig';
import { Student, UserRole } from '../types';
import { Users, Edit2, Trash2, X, Check, Loader2 } from 'lucide-react';

export default function StudentList({ 
  students, 
  loading, 
  userRole, 
  onStudentUpdated 
}: { 
  students: Student[], 
  loading: boolean, 
  userRole: UserRole | null,
  onStudentUpdated: () => void
}) {
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  const handleEdit = (student: Student) => {
    setEditingStudent({ ...student });
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!db || !editingStudent?.id) return;
    setIsUpdating(true);
    try {
      const studentRef = doc(db, 'students', editingStudent.id);
      await updateDoc(studentRef, {
        name: editingStudent.name,
        age: Number(editingStudent.age),
        gender: editingStudent.gender,
        updatedAt: new Date()
      });
      setEditingStudent(null);
      onStudentUpdated();
    } catch (error) {
      console.error("Error updating student: ", error);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async (studentId: string) => {
    if (!db || !window.confirm('Are you sure you want to delete this student?')) return;
    setIsDeleting(studentId);
    try {
      await deleteDoc(doc(db, 'students', studentId));
      onStudentUpdated();
    } catch (error) {
      console.error("Error deleting student: ", error);
    } finally {
      setIsDeleting(null);
    }
  };

  if (loading) {
    return (
      <div className="bg-white p-6 rounded-xl border border-zinc-200 shadow-sm animate-pulse">
        <div className="h-6 bg-zinc-200 rounded w-1/4 mb-4"></div>
        <div className="space-y-3">
          <div className="h-10 bg-zinc-100 rounded"></div>
          <div className="h-10 bg-zinc-100 rounded"></div>
          <div className="h-10 bg-zinc-100 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden relative">
      <div className="p-6 border-b border-zinc-200">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <Users className="w-5 h-5 text-indigo-600" /> Registered Students
        </h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-zinc-50 text-zinc-500 text-sm uppercase tracking-wider">
            <tr>
              <th className="px-6 py-3 font-medium">Name</th>
              <th className="px-6 py-3 font-medium">Age</th>
              <th className="px-6 py-3 font-medium">Gender</th>
              {userRole === 'admin' && <th className="px-6 py-3 font-medium text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200">
            {students.length === 0 ? (
              <tr>
                <td colSpan={userRole === 'admin' ? 4 : 3} className="px-6 py-8 text-center text-zinc-500">
                  No students registered yet.
                </td>
              </tr>
            ) : (
              students.map((student) => (
                <tr key={student.id} className="hover:bg-zinc-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-zinc-900">{student.name}</td>
                  <td className="px-6 py-4 text-zinc-600">{student.age}</td>
                  <td className="px-6 py-4 text-zinc-600">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      student.gender === 'Male' ? 'bg-blue-50 text-blue-600' : 
                      student.gender === 'Female' ? 'bg-pink-50 text-pink-600' : 
                      'bg-zinc-100 text-zinc-600'
                    }`}>
                      {student.gender}
                    </span>
                  </td>
                  {userRole === 'admin' && (
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleEdit(student)}
                          className="p-1 text-zinc-400 hover:text-indigo-600 transition-colors"
                          title="Edit Student"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => student.id && handleDelete(student.id)}
                          disabled={isDeleting === student.id}
                          className="p-1 text-zinc-400 hover:text-red-600 transition-colors disabled:opacity-50"
                          title="Delete Student"
                        >
                          {isDeleting === student.id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Trash2 className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Edit Modal */}
      {editingStudent && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-zinc-100 flex justify-between items-center">
              <h3 className="text-lg font-bold text-zinc-900">Edit Student</h3>
              <button onClick={() => setEditingStudent(null)} className="text-zinc-400 hover:text-zinc-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleUpdate} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  className="w-full px-4 py-2 rounded-lg border border-zinc-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                  value={editingStudent.name}
                  onChange={(e) => setEditingStudent({ ...editingStudent, name: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">Age</label>
                  <input
                    type="number"
                    required
                    className="w-full px-4 py-2 rounded-lg border border-zinc-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                    value={editingStudent.age}
                    onChange={(e) => setEditingStudent({ ...editingStudent, age: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">Gender</label>
                  <select
                    className="w-full px-4 py-2 rounded-lg border border-zinc-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                    value={editingStudent.gender}
                    onChange={(e) => setEditingStudent({ ...editingStudent, gender: e.target.value })}
                  >
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingStudent(null)}
                  className="flex-1 px-4 py-2 border border-zinc-200 text-zinc-600 rounded-lg font-medium hover:bg-zinc-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="flex-1 bg-indigo-600 text-white py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2"
                >
                  {isUpdating ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Check className="w-4 h-4" /> Save Changes</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
