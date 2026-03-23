import { useState, useEffect, useCallback } from 'react';
import { collection, getDocs, query, orderBy, doc, getDoc } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { auth, db } from './firebaseConfig';
import { Student, Payment, UserRole } from './types';
import StudentForm from './components/StudentForm';
import StudentList from './components/StudentList';
import PaymentForm from './components/PaymentForm';
import PaymentList from './components/PaymentList';
import { LogOut, LayoutDashboard, GraduationCap, Loader2 } from 'lucide-react';

export default function Dashboard() {
  const [students, setStudents] = useState<Student[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [paymentsLoading, setPaymentsLoading] = useState(true);
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [roleLoading, setRoleLoading] = useState(true);

  const fetchUserRole = useCallback(async () => {
    if (!db || !auth?.currentUser) return;
    try {
      const userDoc = await getDoc(doc(db, 'users', auth.currentUser.uid));
      if (userDoc.exists()) {
        setUserRole(userDoc.data().role as UserRole);
      } else {
        // Default to teacher if not found, or handle as needed
        console.log("User profile not found in Firestore, defaulting to teacher role.");
        setUserRole('teacher');
      }
    } catch (error: any) {
      // Only log errors that aren't related to permissions to keep the console clean
      if (error.code !== 'permission-denied') {
        console.error("Error fetching user role: ", error);
      } else {
        console.warn("Firestore permissions not set. Defaulting to 'teacher' role. Please update your Security Rules to enable Admin features.");
      }
      setUserRole('teacher');
    } finally {
      setRoleLoading(false);
    }
  }, []);

  const fetchStudents = useCallback(async () => {
    if (!db) return;
    setLoading(true);
    try {
      const q = query(collection(db, 'students'), orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);
      const studentData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Student[];
      setStudents(studentData);
    } catch (error) {
      console.error("Error fetching students: ", error);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchPayments = useCallback(async () => {
    if (!db) return;
    setPaymentsLoading(true);
    try {
      const q = query(collection(db, 'payments'), orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);
      const paymentData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Payment[];
      setPayments(paymentData);
    } catch (error) {
      console.error("Error fetching payments: ", error);
    } finally {
      setPaymentsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUserRole();
    fetchStudents();
    fetchPayments();
  }, [fetchUserRole, fetchStudents, fetchPayments]);

  const handleLogout = () => auth && signOut(auth);

  if (roleLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <nav className="bg-white border-b border-zinc-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2">
              <GraduationCap className="w-8 h-8 text-indigo-600" />
              <span className="text-xl font-bold text-zinc-900 tracking-tight">NextStep Ops</span>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex flex-col items-end mr-2">
                <span className="text-sm text-zinc-900 font-medium hidden sm:block">{auth?.currentUser?.email}</span>
                <span className="text-[10px] uppercase tracking-wider text-zinc-400 font-bold hidden sm:block">{userRole}</span>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-zinc-700 hover:bg-zinc-100 transition-colors"
              >
                <LogOut className="w-4 h-4" /> Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <header className="mb-8">
          <h1 className="text-2xl font-bold text-zinc-900 flex items-center gap-2">
            <LayoutDashboard className="w-6 h-6 text-zinc-400" /> Dashboard Overview
          </h1>
          <p className="text-zinc-500">Manage your students and track payments efficiently.</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 space-y-8">
            {userRole === 'admin' && <StudentForm onStudentAdded={fetchStudents} />}
            <PaymentForm students={students} onPaymentAdded={fetchPayments} />
          </div>
          <div className="lg:col-span-2">
            <StudentList 
              students={students} 
              loading={loading} 
              userRole={userRole} 
              onStudentUpdated={fetchStudents} 
            />
            <PaymentList 
              payments={payments} 
              loading={paymentsLoading} 
              userRole={userRole}
              onPaymentUpdated={fetchPayments} 
            />
          </div>
        </div>
      </main>
    </div>
  );
}
