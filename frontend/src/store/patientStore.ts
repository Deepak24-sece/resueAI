import { create } from 'zustand';

export interface Patient {
  id: string;
  name: string;
  age: number | string;
  gender: string;
  phone: string;
  bp: string;
  hr?: string;
  spo2: string;
  triage: 'Critical' | 'Urgent' | 'Moderate' | 'Routine';
  chiefComplaint: string;
  status: string;
  room: string;
  time: string;
  aiRiskScore: number;
  assignedDoctor: string;
}

interface PatientStoreState {
  doctorName: string;
  setDoctorName: (name: string) => void;
  patients: Patient[];
  addPatient: (patient: Omit<Patient, 'id' | 'time'>) => void;
}

const initialPatients: Patient[] = [
  { id: 'PAT-8842', name: 'Eleanor Vance', age: 48, gender: 'Female', phone: '+1 (555) 392-1920', bp: '165/100', spo2: '93%', triage: 'Critical', chiefComplaint: 'Acute chest pain radiating to jaw & left shoulder', status: 'In Surgery', room: 'ER Bed #2', time: '4m ago', aiRiskScore: 98, assignedDoctor: 'Dr. Sarah Vance' },
  { id: 'PAT-8841', name: 'Marcus Chen', age: 34, gender: 'Male', phone: '+1 (555) 881-0023', bp: '130/85', spo2: '95%', triage: 'Urgent', chiefComplaint: 'High fever, shortness of breath, bilateral wheezing', status: 'Assigned to ER', room: 'Triage-A', time: '12m ago', aiRiskScore: 82, assignedDoctor: 'Unassigned' },
  { id: 'PAT-8840', name: 'Sophia Miller', age: 62, gender: 'Female', phone: '+1 (555) 234-9012', bp: '125/78', spo2: '98%', triage: 'Moderate', chiefComplaint: 'Abdominal pain, dizziness after fall', status: 'Awaiting Diagnostics', room: 'Waiting-3', time: '25m ago', aiRiskScore: 45, assignedDoctor: 'Dr. Alan Grant' },
];

export const usePatientStore = create<PatientStoreState>((set) => ({
  doctorName: 'Dr. Sarah Vance', // Editable in settings or top nav
  setDoctorName: (name: string) => set({ doctorName: name }),
  patients: initialPatients,
  addPatient: (newPatientData) => set((state) => {
    const newId = `PAT-${Math.floor(1000 + Math.random() * 9000)}`;
    const newPatient: Patient = {
      ...newPatientData,
      id: newId,
      time: 'Just now',
    };
    return { patients: [newPatient, ...state.patients] };
  }),
}));
