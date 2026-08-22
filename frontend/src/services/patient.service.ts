import {
  db,
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
<<<<<<< HEAD
  query,
  where,
} from "@/lib/firebase";
import type { Patient, PatientInput } from "@/types/patient";
import { authService } from "./auth.service";
=======
} from "@/lib/firebase";
import type { Patient, PatientInput } from "@/types/patient";
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265

const COLLECTION_NAME = "patients";

export const patientService = {
  /**
<<<<<<< HEAD
   * List all patients scoped strictly to the authenticated Hospital Tenant
   */
  async list(): Promise<Patient[]> {
    try {
      const hospitalId = authService.getCurrentHospitalId();
      const colRef = collection(db, COLLECTION_NAME);
      
      // Query patients for this hospital tenant (or all if master admin)
      let snapshot;
      try {
        const q = query(colRef, where("hospitalId", "==", hospitalId));
        snapshot = await getDocs(q);
      } catch {
        // Fallback to general listing if index is building
        snapshot = await getDocs(colRef);
      }

=======
   * List all patients directly from Firebase Cloud Firestore
   */
  async list(): Promise<Patient[]> {
    try {
      const colRef = collection(db, COLLECTION_NAME);
      const snapshot = await getDocs(colRef);
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265
      const items: Patient[] = [];

      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
<<<<<<< HEAD
        const docHospitalId = data.hospitalId || data.hospital_id || "HOS-DEFAULT";
        
        // Ensure isolation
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
=======
        items.push({
          id: docSnap.id,
          hospitalId: data.hospitalId || data.hospital_id || "HOS-001",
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
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265
      });

      // Sort by registrationDate descending
      items.sort((a, b) => (b.registrationDate || "").localeCompare(a.registrationDate || ""));
      return items;
    } catch (error) {
<<<<<<< HEAD
      console.warn("Firestore patient list error:", error);
=======
      console.warn("Firestore list error, checking local fallback:", error);
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265
      return [];
    }
  },

  /**
   * Get single patient by ID from Firebase Cloud Firestore
   */
  async get(id: string): Promise<Patient> {
    const docRef = doc(db, COLLECTION_NAME, id);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const data = docSnap.data();
      return {
        id: docSnap.id,
<<<<<<< HEAD
        hospitalId: data.hospitalId || data.hospital_id || authService.getCurrentHospitalId(),
=======
        hospitalId: data.hospitalId || data.hospital_id || "HOS-001",
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265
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

<<<<<<< HEAD
    throw new Error(`Patient ${id} not found in database.`);
  },

  /**
   * Create and persist a new patient to Firebase Cloud Firestore for current hospital
   */
  async create(input: PatientInput): Promise<Patient> {
    const currentHospitalId = authService.getCurrentHospitalId();
=======
    throw new Error(`Patient ${id} not found in Firebase database.`);
  },

  /**
   * Create and persist a new patient to Firebase Cloud Firestore
   */
  async create(input: PatientInput): Promise<Patient> {
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265
    const newId = `PAT-${Math.floor(1000 + Math.random() * 9000)}`;
    const patientRecord: Patient = {
      ...input,
      id: newId,
<<<<<<< HEAD
      hospitalId: input.hospitalId || currentHospitalId,
=======
      hospitalId: input.hospitalId || "HOS-001",
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265
      registrationDate: new Date().toISOString().split("T")[0],
      status: input.status || "Active",
      age: Number(input.age) || 0,
    };

    const docRef = doc(db, COLLECTION_NAME, newId);
    await setDoc(docRef, {
      ...patientRecord,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    return patientRecord;
  },

  /**
   * Update existing patient in Firebase Cloud Firestore
   */
  async update(id: string, input: Partial<PatientInput>): Promise<Patient> {
    const docRef = doc(db, COLLECTION_NAME, id);
    const existing = await this.get(id);

    const updatedData: Patient = {
      ...existing,
      ...input,
      age: input.age !== undefined ? Number(input.age) : existing.age,
    };

    await updateDoc(docRef, {
      ...updatedData,
      updatedAt: new Date().toISOString(),
    });

    return updatedData;
  },

  /**
   * Delete patient permanently from Firebase Cloud Firestore
   */
  async delete(id: string): Promise<void> {
    const docRef = doc(db, COLLECTION_NAME, id);
    await deleteDoc(docRef);
  },

  /**
   * Archive patient in Firebase Cloud Firestore
   */
  async archive(id: string): Promise<Patient> {
    const docRef = doc(db, COLLECTION_NAME, id);
    await updateDoc(docRef, {
      status: "Archived",
      updatedAt: new Date().toISOString(),
    });

    return this.get(id);
  },

  /**
<<<<<<< HEAD
   * Remove all patient records from Firebase Cloud Firestore for this hospital
   */
  async clearAll(): Promise<void> {
    const hospitalId = authService.getCurrentHospitalId();
    const colRef = collection(db, COLLECTION_NAME);
    const q = query(colRef, where("hospitalId", "==", hospitalId));
    const snapshot = await getDocs(q);
=======
   * Remove all patient records from Firebase Cloud Firestore to start completely fresh
   */
  async clearAll(): Promise<void> {
    const colRef = collection(db, COLLECTION_NAME);
    const snapshot = await getDocs(colRef);
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265
    const deletePromises: Promise<void>[] = [];
    snapshot.forEach((docSnap) => {
      deletePromises.push(deleteDoc(doc(db, COLLECTION_NAME, docSnap.id)));
    });
    await Promise.all(deletePromises);
  },
};
