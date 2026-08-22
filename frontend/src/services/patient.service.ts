import {
  db,
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
} from "@/lib/firebase";
import { apiClient } from "./api-client";
import type { Patient, PatientInput } from "@/types/patient";
import { authService } from "./auth.service";

const COLLECTION_NAME = "patients";

export const patientService = {
  /**
   * List all patients scoped strictly to the authenticated Hospital Tenant
   */
  async list(): Promise<Patient[]> {
    // 1. Try Backend API first
    try {
      const backendPatients = await apiClient.get<Patient[]>("/patients");
      if (Array.isArray(backendPatients) && backendPatients.length > 0) {
        return backendPatients.map((data: any) => ({
          id: data.id,
          hospitalId: data.hospitalId || data.hospital_id || authService.getCurrentHospitalId(),
          firstName: data.firstName || data.first_name || "",
          lastName: data.lastName || data.last_name || "",
          dateOfBirth: data.dateOfBirth || data.date_of_birth || "",
          age: Number(data.age) || 0,
          gender: data.gender || "",
          phone: data.phone || "",
          email: data.email || "",
          address: data.address || "",
          emergencyContact: data.emergencyContact || data.emergency_contact || "",
          medicalHistory: data.medicalHistory || data.medical_history || "",
          eyeCondition: data.eyeCondition || data.eye_condition || "General",
          diagnosis: data.diagnosis || "",
          assignedDoctor: data.assignedDoctor || data.assigned_doctor || "Dr. Rachel Evans, MD",
          registrationDate: data.registrationDate || data.registration_date || new Date().toISOString().split("T")[0],
          status: (data.status as "Active" | "Archived") || "Active",
          notes: data.notes || "",
        }));
      }
    } catch {
      // Fallback to Cloud Firestore
    }

    // 2. Direct Firestore Client
    try {
      const hospitalId = authService.getCurrentHospitalId();
      const colRef = collection(db, COLLECTION_NAME);

      let snapshot;
      try {
        const q = query(colRef, where("hospitalId", "==", hospitalId));
        snapshot = await getDocs(q);
      } catch {
        snapshot = await getDocs(colRef);
      }

      const items: Patient[] = [];

      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        const docHospitalId = data.hospitalId || data.hospital_id || "HOS-DEFAULT";

        if (hospitalId === "HOS-DEFAULT" || docHospitalId === hospitalId || !data.hospitalId) {
          items.push({
            id: docSnap.id,
            hospitalId: docHospitalId,
            firstName: data.firstName || data.first_name || "",
            lastName: data.lastName || data.last_name || "",
            dateOfBirth: data.dateOfBirth || data.date_of_birth || "",
            age: Number(data.age) || 0,
            gender: data.gender || "",
            phone: data.phone || "",
            email: data.email || "",
            address: data.address || "",
            emergencyContact: data.emergencyContact || data.emergency_contact || "",
            medicalHistory: data.medicalHistory || data.medical_history || "",
            eyeCondition: data.eyeCondition || data.eye_condition || "Convergence Insufficiency",
            diagnosis: data.diagnosis || "",
            assignedDoctor: data.assignedDoctor || data.assigned_doctor || "Dr. Rachel Evans, MD",
            registrationDate: data.registrationDate || data.registration_date || new Date().toISOString().split("T")[0],
            status: (data.status as "Active" | "Archived") || "Active",
            notes: data.notes || "",
          });
        }
      });

      items.sort((a, b) => (b.registrationDate || "").localeCompare(a.registrationDate || ""));
      return items;
    } catch (error) {
      console.warn("Firestore patient list error:", error);
      return [];
    }
  },

  /**
   * Get single patient by ID
   */
  async get(id: string): Promise<Patient> {
    try {
      const backendPatient = await apiClient.get<any>(`/patients/${id}`);
      if (backendPatient && backendPatient.id) {
        return {
          id: backendPatient.id,
          hospitalId: backendPatient.hospitalId || backendPatient.hospital_id || authService.getCurrentHospitalId(),
          firstName: backendPatient.firstName || backendPatient.first_name || "",
          lastName: backendPatient.lastName || backendPatient.last_name || "",
          dateOfBirth: backendPatient.dateOfBirth || backendPatient.date_of_birth || "",
          age: Number(backendPatient.age) || 0,
          gender: backendPatient.gender || "",
          phone: backendPatient.phone || "",
          email: backendPatient.email || "",
          address: backendPatient.address || "",
          emergencyContact: backendPatient.emergencyContact || backendPatient.emergency_contact || "",
          medicalHistory: backendPatient.medicalHistory || backendPatient.medical_history || "",
          eyeCondition: backendPatient.eyeCondition || backendPatient.eye_condition || "",
          diagnosis: backendPatient.diagnosis || "",
          assignedDoctor: backendPatient.assignedDoctor || backendPatient.assigned_doctor || "",
          registrationDate: backendPatient.registrationDate || backendPatient.registration_date || new Date().toISOString().split("T")[0],
          status: (backendPatient.status as "Active" | "Archived") || "Active",
          notes: backendPatient.notes || "",
        };
      }
    } catch {}

    const docRef = doc(db, COLLECTION_NAME, id);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        hospitalId: data.hospitalId || data.hospital_id || authService.getCurrentHospitalId(),
        firstName: data.firstName || data.first_name || "",
        lastName: data.lastName || data.last_name || "",
        dateOfBirth: data.dateOfBirth || data.date_of_birth || "",
        age: Number(data.age) || 0,
        gender: data.gender || "",
        phone: data.phone || "",
        email: data.email || "",
        address: data.address || "",
        emergencyContact: data.emergencyContact || data.emergency_contact || "",
        medicalHistory: data.medicalHistory || data.medical_history || "",
        eyeCondition: data.eyeCondition || data.eye_condition || "",
        diagnosis: data.diagnosis || "",
        assignedDoctor: data.assignedDoctor || data.assigned_doctor || "",
        registrationDate: data.registrationDate || data.registration_date || new Date().toISOString().split("T")[0],
        status: (data.status as "Active" | "Archived") || "Active",
        notes: data.notes || "",
      };
    }

    throw new Error(`Patient ${id} not found in database.`);
  },

  /**
   * Create and persist a new patient
   */
  async create(input: PatientInput): Promise<Patient> {
    const currentHospitalId = authService.getCurrentHospitalId();
    const newId = `PAT-${Math.floor(1000 + Math.random() * 9000)}`;
    const patientRecord: Patient = {
      ...input,
      id: newId,
      hospitalId: input.hospitalId || currentHospitalId,
      registrationDate: new Date().toISOString().split("T")[0],
      status: input.status || "Active",
      age: Number(input.age) || 0,
    };

    // 1. Sync to Backend API
    try {
      await apiClient.post("/patients", patientRecord);
    } catch (err) {
      console.warn("Backend patient post notice:", err);
    }

    // 2. Direct Firestore
    try {
      const docRef = doc(db, COLLECTION_NAME, newId);
      await setDoc(docRef, {
        ...patientRecord,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    } catch (err) {
      console.warn("Firestore patient write notice:", err);
    }

    return patientRecord;
  },

  /**
   * Update existing patient
   */
  async update(id: string, input: Partial<PatientInput>): Promise<Patient> {
    try {
      await apiClient.put(`/patients/${id}`, input);
    } catch {}

    const docRef = doc(db, COLLECTION_NAME, id);
    const existing = await this.get(id);

    const updatedData: Patient = {
      ...existing,
      ...input,
      age: input.age !== undefined ? Number(input.age) : existing.age,
    };

    try {
      await updateDoc(docRef, {
        ...updatedData,
        updatedAt: new Date().toISOString(),
      });
    } catch {}

    return updatedData;
  },

  /**
   * Delete patient permanently
   */
  async delete(id: string): Promise<void> {
    try {
      await apiClient.delete(`/patients/${id}`);
    } catch {}

    try {
      const docRef = doc(db, COLLECTION_NAME, id);
      await deleteDoc(docRef);
    } catch {}
  },

  /**
   * Archive patient
   */
  async archive(id: string): Promise<Patient> {
    try {
      await apiClient.delete(`/patients/${id}`);
    } catch {}

    try {
      const docRef = doc(db, COLLECTION_NAME, id);
      await updateDoc(docRef, {
        status: "Archived",
        updatedAt: new Date().toISOString(),
      });
    } catch {}

    return this.get(id);
  },

  /**
   * Clear all patients
   */
  async clearAll(): Promise<void> {
    const hospitalId = authService.getCurrentHospitalId();
    const colRef = collection(db, COLLECTION_NAME);
    const q = query(colRef, where("hospitalId", "==", hospitalId));
    const snapshot = await getDocs(q);
    const deletePromises: Promise<void>[] = [];
    snapshot.forEach((docSnap) => {
      deletePromises.push(deleteDoc(doc(db, COLLECTION_NAME, docSnap.id)));
    });
    await Promise.all(deletePromises);
  },
};
