export type UserRole = 'admin' | 'teacher';

export interface UserProfile {
  uid: string;
  email: string;
  role: UserRole;
}

export interface Student {
  id?: string;
  name: string;
  age: number;
  gender: string;
}

export interface Payment {
  id?: string;
  studentId: string;
  studentName: string;
  amount: number;
  status: string;
}
