import AxiosInstance from './config';

// Parents
export const createParent = (data: { name: string; phone: string; email: string }) =>
  AxiosInstance.post('/parents', data).then((r) => r.data);

export const getParents = () =>
  AxiosInstance.get('/parents').then((r) => r.data);

export const getParent = (id: number) =>
  AxiosInstance.get(`/parents/${id}`).then((r) => r.data);

// Students
export const createStudent = (data: {
  name: string;
  dob: string;
  gender: string;
  current_grade: string;
  parent_id: number;
}) => AxiosInstance.post('/students', data).then((r) => r.data);

export const getStudents = () =>
  AxiosInstance.get('/students').then((r) => r.data);

export const getStudent = (id: number) =>
  AxiosInstance.get(`/students/${id}`).then((r) => r.data);

// Classes
export const createClass = (data: {
  name: string;
  subject: string;
  day_of_week: string;
  time_slot: string;
  teacher_name: string;
  max_students: number;
}) => AxiosInstance.post('/classes', data).then((r) => r.data);

export const getClasses = (day?: string) =>
  AxiosInstance.get('/classes', { params: day ? { day } : {} }).then((r) => r.data);

// Registrations
export const registerStudent = (classId: number, studentId: number) =>
  AxiosInstance.post(`/classes/${classId}/register`, { student_id: studentId }).then((r) => r.data);

export const cancelRegistration = (id: number) =>
  AxiosInstance.delete(`/registrations/${id}`).then((r) => r.data);

export const getRegistrations = () =>
  AxiosInstance.get('/registrations').then((r) => r.data);

// Subscriptions
export const createSubscription = (data: {
  student_id: number;
  package_name: string;
  start_date: string;
  end_date: string;
  total_sessions: number;
}) => AxiosInstance.post('/subscriptions', data).then((r) => r.data);

export const getSubscriptions = () =>
  AxiosInstance.get('/subscriptions').then((r) => r.data);

export const getSubscription = (id: number) =>
  AxiosInstance.get(`/subscriptions/${id}`).then((r) => r.data);

export const useSubscriptionSession = (id: number) =>
  AxiosInstance.patch(`/subscriptions/${id}/use`).then((r) => r.data);

// Seed
export const seedData = () =>
  AxiosInstance.post('/seed').then((r) => r.data);
