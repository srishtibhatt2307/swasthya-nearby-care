import { supabase } from "@/integrations/supabase/client";
import { SAMPLE_HOSPITALS, SAMPLE_DOCTORS, type Hospital, type Doctor } from "./sample-data";

export interface Appointment {
  id: string;
  code: string;
  doctor_id: string;
  hospital_id: string;
  patient_id?: string | null;
  patient_name: string;
  patient_mobile: string;
  patient_age: number;
  starts_at: string;
  ends_at: string;
  status: "booked" | "completed" | "cancelled" | "no_show";
  reason?: string;
  cancel_reason?: string;
  reschedule_count?: number;
  is_walk_in?: boolean;
  created_at?: string;
  doctor?: Doctor;
  hospital?: Hospital;
}

export interface TimeSlot {
  slot_start: string;
  slot_end: string;
  is_available: boolean;
}

export interface BlockedTime {
  id: string;
  doctor_id: string;
  starts_at: string;
  ends_at: string;
  reason?: string;
}

// Initial demo appointments for rich demonstration
const INITIAL_DEMO_APPOINTMENTS: Appointment[] = [
  {
    id: "apt-demo-001",
    code: "APT-8421",
    doctor_id: "d0000000-0000-4000-8000-000000000002", // Dr. Kavita Sahu
    hospital_id: "a0000000-0000-4000-8000-000000000002", // Navjeevan PHC Abhanpur
    patient_name: "Rameshwar Sahu",
    patient_mobile: "9876543210",
    patient_age: 52,
    starts_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10) + "T10:30:00",
    ends_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10) + "T10:45:00",
    status: "booked",
    reason: "Routine blood pressure checkup and mild knee joint ache",
    reschedule_count: 0,
    created_at: new Date().toISOString(),
  },
  {
    id: "apt-demo-002",
    code: "APT-5319",
    doctor_id: "d0000000-0000-4000-8000-000000000011", // Dr. Amit Banjare
    hospital_id: "a0000000-0000-4000-8000-000000000001", // Arogya Seva Raipur
    patient_name: "Sunita Sahu",
    patient_mobile: "9876543210",
    patient_age: 48,
    starts_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10) + "T11:00:00",
    ends_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10) + "T11:15:00",
    status: "completed",
    reason: "Seasonal viral fever follow-up and medicine refill",
    reschedule_count: 0,
    created_at: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

function withTimeout<T>(promise: Promise<T>, ms = 1000): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error("Supabase timeout")), ms)
    ),
  ]);
}

class DataService {
  private getStoredAppointments(): Appointment[] {
    if (typeof window === "undefined") return INITIAL_DEMO_APPOINTMENTS;
    try {
      const stored = localStorage.getItem("ss_appointments");
      if (!stored) {
        localStorage.setItem("ss_appointments", JSON.stringify(INITIAL_DEMO_APPOINTMENTS));
        return INITIAL_DEMO_APPOINTMENTS;
      }
      return JSON.parse(stored);
    } catch {
      return INITIAL_DEMO_APPOINTMENTS;
    }
  }

  private setStoredAppointments(apts: Appointment[]) {
    if (typeof window !== "undefined") {
      localStorage.setItem("ss_appointments", JSON.stringify(apts));
    }
  }

  private getStoredHospitals(): Hospital[] {
    if (typeof window === "undefined") return SAMPLE_HOSPITALS;
    try {
      const stored = localStorage.getItem("ss_custom_hospitals");
      if (!stored) return SAMPLE_HOSPITALS;
      return JSON.parse(stored);
    } catch {
      return SAMPLE_HOSPITALS;
    }
  }

  private setStoredHospitals(hospitals: Hospital[]) {
    if (typeof window !== "undefined") {
      localStorage.setItem("ss_custom_hospitals", JSON.stringify(hospitals));
    }
  }

  private getStoredDoctors(): Doctor[] {
    if (typeof window === "undefined") return SAMPLE_DOCTORS;
    try {
      const stored = localStorage.getItem("ss_custom_doctors");
      if (!stored) return SAMPLE_DOCTORS;
      return JSON.parse(stored);
    } catch {
      return SAMPLE_DOCTORS;
    }
  }

  private setStoredDoctors(doctors: Doctor[]) {
    if (typeof window !== "undefined") {
      localStorage.setItem("ss_custom_doctors", JSON.stringify(doctors));
    }
  }

  private getStoredBlockedTimes(): BlockedTime[] {
    if (typeof window === "undefined") return [];
    try {
      const stored = localStorage.getItem("ss_blocked_times");
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  private setStoredBlockedTimes(blocks: BlockedTime[]) {
    if (typeof window !== "undefined") {
      localStorage.setItem("ss_blocked_times", JSON.stringify(blocks));
    }
  }

  // --- Hospitals ---
  async getHospitals(): Promise<Hospital[]> {
    try {
      const { data, error } = await withTimeout(supabase.from("hospitals").select("*"), 800);
      if (!error && data && data.length > 0) {
        return data as Hospital[];
      }
    } catch (e) {
      // Offline fallback
    }
    return this.getStoredHospitals();
  }

  async getHospitalById(id: string): Promise<Hospital | undefined> {
    const list = await this.getHospitals();
    return list.find((h) => h.id === id);
  }

  async updateHospital(id: string, updates: Partial<Hospital>): Promise<Hospital> {
    try {
      await supabase.from("hospitals").update(updates as any).eq("id", id);
    } catch (e) {
      console.warn("Supabase update error:", e);
    }
    const current = this.getStoredHospitals();
    const updated = current.map((h) => (h.id === id ? { ...h, ...updates } : h));
    this.setStoredHospitals(updated);
    return updated.find((h) => h.id === id)!;
  }

  // --- Doctors ---
  async getDoctors(): Promise<Doctor[]> {
    try {
      const { data, error } = await withTimeout(supabase.from("doctors").select("*"), 800);
      if (!error && data && data.length > 0) {
        return data as Doctor[];
      }
    } catch (e) {
      // Offline fallback
    }
    return this.getStoredDoctors();
  }

  async getDoctorById(id: string): Promise<Doctor | undefined> {
    const list = await this.getDoctors();
    return list.find((d) => d.id === id);
  }

  async getDoctorsByHospital(hospitalId: string): Promise<Doctor[]> {
    const list = await this.getDoctors();
    return list.filter((d) => d.hospital_id === hospitalId);
  }

  async saveDoctor(doctor: Doctor): Promise<Doctor> {
    try {
      await supabase.from("doctors").upsert(doctor as any);
    } catch (e) {
      console.warn("Supabase doctor upsert error:", e);
    }
    const current = this.getStoredDoctors();
    const existingIndex = current.findIndex((d) => d.id === doctor.id);
    let updated: Doctor[];
    if (existingIndex >= 0) {
      updated = [...current];
      updated[existingIndex] = doctor;
    } else {
      updated = [doctor, ...current];
    }
    this.setStoredDoctors(updated);
    return doctor;
  }

  // --- Available Slots ---
  async getAvailableSlots(doctorId: string, dateStr: string): Promise<TimeSlot[]> {
    const doctor = await this.getDoctorById(doctorId);
    if (!doctor) return [];

    // Parse day of week (0=Sun, 1=Mon, ..., 6=Sat)
    const targetDate = new Date(dateStr + "T00:00:00");
    const dayOfWeek = targetDate.getDay();

    if (!doctor.consultation_days.includes(dayOfWeek)) {
      return [];
    }

    // Try Supabase RPC first
    try {
      const { data, error } = await withTimeout(
        supabase.rpc("get_available_slots", {
          _doctor_id: doctorId,
          _date: dateStr,
        }),
        800
      );
      if (!error && data && data.length > 0) {
        return data as TimeSlot[];
      }
    } catch (e) {
      // RPC fallback
    }

    // Fallback: calculate generated slots based on doctor's start_time and end_time
    const [startH, startM] = doctor.start_time.split(":").map(Number);
    const [endH, endM] = doctor.end_time.split(":").map(Number);
    const slotMinutes = doctor.slot_minutes || 15;

    const existingAppointments = this.getStoredAppointments().filter(
      (a) =>
        a.doctor_id === doctorId &&
        a.starts_at.startsWith(dateStr) &&
        a.status !== "cancelled"
    );

    const blockedTimes = this.getStoredBlockedTimes().filter(
      (b) => b.doctor_id === doctorId && b.starts_at.startsWith(dateStr)
    );

    const slots: TimeSlot[] = [];
    let currentMin = startH * 60 + startM;
    const endMin = endH * 60 + endM;

    while (currentMin + slotMinutes <= endMin) {
      const h1 = Math.floor(currentMin / 60)
        .toString()
        .padStart(2, "0");
      const m1 = (currentMin % 60).toString().padStart(2, "0");
      const nextMin = currentMin + slotMinutes;
      const h2 = Math.floor(nextMin / 60)
        .toString()
        .padStart(2, "0");
      const m2 = (nextMin % 60).toString().padStart(2, "0");

      const slotStart = `${dateStr}T${h1}:${m1}:00`;
      const slotEnd = `${dateStr}T${h2}:${m2}:00`;

      // Check conflict
      const isTaken = existingAppointments.some((a) => {
        return a.starts_at === slotStart;
      });

      const isBlocked = blockedTimes.some((b) => {
        return slotStart >= b.starts_at && slotStart < b.ends_at;
      });

      slots.push({
        slot_start: slotStart,
        slot_end: slotEnd,
        is_available: !isTaken && !isBlocked,
      });

      currentMin = nextMin;
    }

    return slots;
  }

  // --- Appointments ---
  async bookAppointment(params: {
    doctorId: string;
    hospitalId: string;
    patientName: string;
    patientMobile: string;
    patientAge: number;
    startsAt: string;
    reason?: string;
    patientId?: string;
    isWalkIn?: boolean;
  }): Promise<Appointment> {
    const slotMinutes = 15;
    const startDate = new Date(params.startsAt);
    const endDate = new Date(startDate.getTime() + slotMinutes * 60 * 1000);
    const endsAt = endDate.toISOString();

    const code = `APT-${Math.floor(1000 + Math.random() * 9000)}`;

    try {
      const { data, error } = await supabase.rpc("book_appointment", {
        _doctor_id: params.doctorId,
        _patient_name: params.patientName,
        _patient_mobile: params.patientMobile,
        _patient_age: params.patientAge,
        _slot_start: params.startsAt,
        _reason: params.reason || "",
        _walk_in: params.isWalkIn || false,
      });

      if (!error && data && data.length > 0) {
        const appointment: Appointment = {
          id: data[0].appointment_id,
          code: data[0].appointment_code,
          doctor_id: params.doctorId,
          hospital_id: params.hospitalId,
          patient_name: params.patientName,
          patient_mobile: params.patientMobile,
          patient_age: params.patientAge,
          starts_at: params.startsAt,
          ends_at: endsAt,
          status: "booked",
          reason: params.reason,
          patient_id: params.patientId,
          is_walk_in: params.isWalkIn,
          created_at: new Date().toISOString(),
        };

        const current = this.getStoredAppointments();
        this.setStoredAppointments([appointment, ...current]);
        return appointment;
      }
    } catch (e) {
      console.warn("RPC book_appointment error fallback:", e);
    }

    // Local state fallback
    const appointment: Appointment = {
      id: `apt-${Date.now()}`,
      code,
      doctor_id: params.doctorId,
      hospital_id: params.hospitalId,
      patient_name: params.patientName,
      patient_mobile: params.patientMobile,
      patient_age: params.patientAge,
      starts_at: params.startsAt,
      ends_at: endsAt,
      status: "booked",
      reason: params.reason,
      patient_id: params.patientId,
      is_walk_in: params.isWalkIn,
      created_at: new Date().toISOString(),
    };

    const current = this.getStoredAppointments();
    this.setStoredAppointments([appointment, ...current]);
    return appointment;
  }

  async getAppointments(options?: {
    patientMobile?: string;
    hospitalId?: string;
    doctorId?: string;
  }): Promise<Appointment[]> {
    const list = this.getStoredAppointments();
    const doctors = await this.getDoctors();
    const hospitals = await this.getHospitals();

    let filtered = list;
    if (options?.patientMobile) {
      filtered = filtered.filter(
        (a) => a.patient_mobile.replace(/\D/g, "") === options.patientMobile?.replace(/\D/g, "")
      );
    }
    if (options?.hospitalId) {
      filtered = filtered.filter((a) => a.hospital_id === options.hospitalId);
    }
    if (options?.doctorId) {
      filtered = filtered.filter((a) => a.doctor_id === options.doctorId);
    }

    return filtered.map((a) => ({
      ...a,
      doctor: doctors.find((d) => d.id === a.doctor_id),
      hospital: hospitals.find((h) => h.id === a.hospital_id),
    }));
  }

  async getAppointmentById(id: string): Promise<Appointment | undefined> {
    const all = await this.getAppointments();
    return all.find((a) => a.id === id || a.code === id);
  }

  async rescheduleAppointment(id: string, newStart: string): Promise<boolean> {
    try {
      await supabase.rpc("reschedule_appointment", {
        _appointment_id: id,
        _new_start: newStart,
      });
    } catch (e) {
      console.warn("Reschedule RPC fallback:", e);
    }

    const current = this.getStoredAppointments();
    const updated = current.map((a) => {
      if (a.id === id) {
        const slotMinutes = 15;
        const s = new Date(newStart);
        const e = new Date(s.getTime() + slotMinutes * 60 * 1000);
        return {
          ...a,
          starts_at: newStart,
          ends_at: e.toISOString(),
          reschedule_count: (a.reschedule_count || 0) + 1,
        };
      }
      return a;
    });
    this.setStoredAppointments(updated);
    return true;
  }

  async cancelAppointment(id: string, reason?: string): Promise<boolean> {
    try {
      await supabase.rpc("cancel_appointment", {
        _appointment_id: id,
        _reason: reason || "Cancelled by patient",
      });
    } catch (e) {
      console.warn("Cancel RPC fallback:", e);
    }

    const current = this.getStoredAppointments();
    const updated = current.map((a) =>
      a.id === id
        ? {
            ...a,
            status: "cancelled" as const,
            cancel_reason: reason || "Cancelled by user",
          }
        : a
    );
    this.setStoredAppointments(updated);
    return true;
  }

  async setAppointmentStatus(
    id: string,
    status: "booked" | "completed" | "cancelled" | "no_show"
  ): Promise<boolean> {
    try {
      await supabase.rpc("set_appointment_status", {
        _appointment_id: id,
        _status: status,
      });
    } catch (e) {
      console.warn("Set status RPC fallback:", e);
    }

    const current = this.getStoredAppointments();
    const updated = current.map((a) => (a.id === id ? { ...a, status } : a));
    this.setStoredAppointments(updated);
    return true;
  }

  // --- Blocked Time ---
  getBlockedTimes(doctorId?: string): BlockedTime[] {
    const list = this.getStoredBlockedTimes();
    if (doctorId) return list.filter((b) => b.doctor_id === doctorId);
    return list;
  }

  blockTimeOff(block: {
    doctorId: string;
    startsAt: string;
    endsAt: string;
    reason?: string;
  }): BlockedTime {
    const newBlock: BlockedTime = {
      id: `block-${Date.now()}`,
      doctor_id: block.doctorId,
      starts_at: block.startsAt,
      ends_at: block.endsAt,
      reason: block.reason,
    };
    const current = this.getStoredBlockedTimes();
    this.setStoredBlockedTimes([newBlock, ...current]);
    return newBlock;
  }
}

export const dataService = new DataService();
