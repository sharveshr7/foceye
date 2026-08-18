import {
  db,
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
} from "@/lib/firebase";
import type { Patient, PatientInput } from "@/types/patient";

const COLLECTION_NAME = "patients";

export const patientService = {
  /**
   * List all patients directly from Firebase Cloud Firestore
   */
  async list(): Promise<Patient[]> {
    try {
      const colRef = collection(db, COLLECTION_NAME);
      const snapshot = await getDocs(colRef);
      const items: Patient[] = [];

      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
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
      });

      // Sort by registrationDate descending
      items.sort((a, b) => (b.registrationDate || "").localeCompare(a.registrationDate || ""));
      return items;
    } catch (error) {
      console.warn("Firestore list error, checking local fallback:", error);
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
        eyeCondition: data.eyeCondition || data.eye_condition || "",
        diagnosis: data.diagnosis || "",
        assignedDoctor: data.assignedDoctor || data.assigned_doctor || "",
        registrationDate: data.registrationDate || data.registration_date || new Date().toISOString().split("T")[0],
        status: (data.status as "Active" | "Archived") || "Active",
        notes: data.notes || "",
      };
    }

    throw new Error(`Patient ${id} not found in Firebase database.`);
  },

  /**
   * Create and persist a new patient to Firebase Cloud Firestore
   */
  async create(input: PatientInput): Promise<Patient> {
    const newId = `PAT-${Math.floor(1000 + Math.random() * 9000)}`;
    const patientRecord: Patient = {
      ...input,
      id: newId,
      hospitalId: input.hospitalId || "HOS-001",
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
   * Remove all patient records from Firebase Cloud Firestore to start completely fresh
   */
  async clearAll(): Promise<void> {
    const colRef = collection(db, COLLECTION_NAME);
    const snapshot = await getDocs(colRef);
    const deletePromises: Promise<void>[] = [];
    snapshot.forEach((docSnap) => {
      deletePromises.push(deleteDoc(doc(db, COLLECTION_NAME, docSnap.id)));
    });
    await Promise.all(deletePromises);
  },
};
