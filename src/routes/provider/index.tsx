import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  Building2,
  Stethoscope,
  Calendar,
  Clock,
  User,
  PlusCircle,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Edit,
  Save,
  ShieldCheck,
  PhoneCall,
  UserPlus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTranslation, type TranslationKey } from "@/lib/i18n";
import { useAuth } from "@/lib/auth-context";
import { dataService, type Appointment, type BlockedTime } from "@/lib/data-service";
import type { Hospital, Doctor } from "@/lib/sample-data";
import { toast } from "sonner";

export const Route = createFileRoute("/provider/")({
  component: ProviderDashboardPage,
});

function ProviderDashboardPage() {
  const { t } = useTranslation();
  const { user, setProviderHospital } = useAuth();

  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [selectedHospitalId, setSelectedHospitalId] = useState<string>("");
  const [currentHospital, setCurrentHospital] = useState<Hospital | null>(null);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [blockedTimes, setBlockedTimes] = useState<BlockedTime[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Walk-in booking modal state
  const [walkInOpen, setWalkInOpen] = useState(false);
  const [walkInDoctorId, setWalkInDoctorId] = useState("");
  const [walkInPatientName, setWalkInPatientName] = useState("");
  const [walkInPatientMobile, setWalkInPatientMobile] = useState("");
  const [walkInPatientAge, setWalkInPatientAge] = useState("");
  const [walkInReason, setWalkInReason] = useState("");

  // Doctor edit modal state
  const [doctorModalOpen, setDoctorModalOpen] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState<Doctor | null>(null);
  const [docName, setDocName] = useState("");
  const [docSpec, setDocSpec] = useState("general_physician");
  const [docQual, setDocQual] = useState("MBBS");
  const [docExp, setDocExp] = useState("5");
  const [docFee, setDocFee] = useState("0");
  const [docStart, setDocStart] = useState("09:00");
  const [docEnd, setDocEnd] = useState("14:00");
  const [docBio, setDocBio] = useState("");

  // Block time state
  const [blockDoctorId, setBlockDoctorId] = useState("");
  const [blockDate, setBlockDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [blockReason, setBlockReason] = useState("");

  // Hospital profile edit state
  const [hospName, setHospName] = useState("");
  const [hospPhone, setHospPhone] = useState("");
  const [hospEmergencyPhone, setHospEmergencyPhone] = useState("");
  const [hospOpen24, setHospOpen24] = useState(true);
  const [hospOpenTime, setHospOpenTime] = useState("09:00");
  const [hospCloseTime, setHospCloseTime] = useState("17:00");
  const [hospBeds, setHospBeds] = useState("30");
  const [hospDesc, setHospDesc] = useState("");

  useEffect(() => {
    dataService.getHospitals().then((list) => {
      setHospitals(list);
      const initialId = user?.managed_hospital_id || list[0]?.id || "";
      setSelectedHospitalId(initialId);
      loadHospitalDetails(initialId);
    });
  }, [user]);

  const loadHospitalDetails = async (hospId: string) => {
    setIsLoading(true);
    const [h, dList, apts] = await Promise.all([
      dataService.getHospitalById(hospId),
      dataService.getDoctorsByHospital(hospId),
      dataService.getAppointments({ hospitalId: hospId }),
    ]);

    if (h) {
      setCurrentHospital(h);
      setHospName(h.name);
      setHospPhone(h.phone);
      setHospEmergencyPhone(h.emergency_phone);
      setHospOpen24(h.open_24x7);
      setHospOpenTime(h.open_time);
      setHospCloseTime(h.close_time);
      setHospBeds(h.beds ? String(h.beds) : "0");
      setHospDesc(h.description);
    }
    setDoctors(dList);
    setAppointments(apts);
    setBlockedTimes(dataService.getBlockedTimes());
    setIsLoading(false);
  };

  const handleHospitalSwitch = (newId: string) => {
    setSelectedHospitalId(newId);
    setProviderHospital(newId);
    loadHospitalDetails(newId);
    toast.success("Switched managed health centre.");
  };

  // Appointment status changes
  const handleMarkStatus = async (
    aptId: string,
    status: "completed" | "no_show" | "cancelled"
  ) => {
    await dataService.setAppointmentStatus(aptId, status);
    toast.success(`Appointment marked as ${status}`);
    // Reload appointments
    const updated = await dataService.getAppointments({ hospitalId: selectedHospitalId });
    setAppointments(updated);
  };

  // Walk-in booking submit
  const handleWalkInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!walkInDoctorId || !walkInPatientName.trim()) {
      toast.error(t("err.INVALID_NAME"));
      return;
    }
    const cleanMobile = walkInPatientMobile.replace(/\D/g, "");
    if (cleanMobile.length !== 10) {
      toast.error(t("err.INVALID_MOBILE"));
      return;
    }

    const now = new Date();
    const startsAt = now.toISOString();

    await dataService.bookAppointment({
      doctorId: walkInDoctorId,
      hospitalId: selectedHospitalId,
      patientName: walkInPatientName.trim(),
      patientMobile: cleanMobile,
      patientAge: parseInt(walkInPatientAge, 10) || 30,
      startsAt,
      reason: walkInReason.trim() || "Walk-in registration",
      isWalkIn: true,
    });

    toast.success("Walk-in appointment created!");
    setWalkInOpen(false);
    setWalkInPatientName("");
    setWalkInPatientMobile("");
    setWalkInPatientAge("");
    setWalkInReason("");

    const updated = await dataService.getAppointments({ hospitalId: selectedHospitalId });
    setAppointments(updated);
  };

  // Save hospital profile
  const handleSaveHospitalProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentHospital) return;

    await dataService.updateHospital(currentHospital.id, {
      name: hospName.trim(),
      phone: hospPhone.trim(),
      emergency_phone: hospEmergencyPhone.trim(),
      open_24x7: hospOpen24,
      open_time: hospOpenTime,
      close_time: hospCloseTime,
      beds: parseInt(hospBeds, 10) || null,
      description: hospDesc.trim(),
    });

    toast.success(t("prov.centreSaved"));
    loadHospitalDetails(currentHospital.id);
  };

  // Edit or Add doctor
  const handleOpenDoctorModal = (doc?: Doctor) => {
    if (doc) {
      setEditingDoctor(doc);
      setDocName(doc.full_name);
      setDocSpec(doc.specialization);
      setDocQual(doc.qualification);
      setDocExp(String(doc.experience_years));
      setDocFee(String(doc.fee));
      setDocStart(doc.start_time);
      setDocEnd(doc.end_time);
      setDocBio(doc.bio);
    } else {
      setEditingDoctor(null);
      setDocName("");
      setDocSpec("general_physician");
      setDocQual("MBBS");
      setDocExp("5");
      setDocFee("0");
      setDocStart("09:00");
      setDocEnd("13:00");
      setDocBio("");
    }
    setDoctorModalOpen(true);
  };

  const handleSaveDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docName.trim()) {
      toast.error(t("v.name"));
      return;
    }

    const doctorData: Doctor = {
      id: editingDoctor ? editingDoctor.id : `d-${Date.now()}`,
      hospital_id: selectedHospitalId,
      full_name: docName.trim(),
      gender: editingDoctor ? editingDoctor.gender : "female",
      specialization: docSpec,
      qualification: docQual.trim(),
      experience_years: parseInt(docExp, 10) || 5,
      languages: editingDoctor ? editingDoctor.languages : ["Hindi", "Chhattisgarhi"],
      fee: parseInt(docFee, 10) || 0,
      photo_url: editingDoctor ? editingDoctor.photo_url : "/images/doctors/f1.webp",
      bio: docBio.trim() || "General medical consultation and OPD care.",
      consultation_days: editingDoctor ? editingDoctor.consultation_days : [1, 2, 3, 4, 5, 6],
      start_time: docStart,
      end_time: docEnd,
      slot_minutes: 15,
      is_active: true,
    };

    await dataService.saveDoctor(doctorData);
    toast.success(t("prov.doctorSaved"));
    setDoctorModalOpen(false);
    loadHospitalDetails(selectedHospitalId);
  };

  // Block time
  const handleBlockTime = (e: React.FormEvent) => {
    e.preventDefault();
    if (!blockDoctorId) {
      toast.error("Please select a doctor.");
      return;
    }

    const startsAt = `${blockDate}T00:00:00`;
    const endsAt = `${blockDate}T23:59:59`;

    dataService.blockTimeOff({
      doctorId: blockDoctorId,
      startsAt,
      endsAt,
      reason: blockReason || "Doctor on leave / emergency",
    });

    toast.success(t("prov.blocked"));
    setBlockedTimes(dataService.getBlockedTimes());
    setBlockReason("");
  };

  return (
    <div className="container-page py-8 space-y-8">
      {/* Top Banner & Health Centre Switcher */}
      <div className="rounded-3xl bg-card border border-border p-6 sm:p-8 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 uppercase tracking-wider">
              <ShieldCheck className="h-4 w-4" />
              <span>{t("prov.title")}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground font-display">
              {currentHospital ? currentHospital.name : "Healthcare Provider Portal"}
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground">
              {t("prov.subtitle")}
            </p>
          </div>

          {/* Quick Centre Switcher for Examination / Demo */}
          <div className="flex flex-col gap-1 w-full md:w-72">
            <label className="text-xs font-bold text-muted-foreground">
              Manage Centre (Demo Switcher):
            </label>
            <Select value={selectedHospitalId} onValueChange={handleHospitalSwitch}>
              <SelectTrigger className="w-full h-10 font-medium">
                <SelectValue placeholder="Choose hospital" />
              </SelectTrigger>
              <SelectContent>
                {hospitals.map((h) => (
                  <SelectItem key={h.id} value={h.id}>
                    {h.name} ({h.town})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Main Tabs */}
      <Tabs defaultValue="appointments" className="w-full space-y-6">
        <TabsList className="grid grid-cols-2 sm:grid-cols-4 w-full bg-muted/60 p-1">
          <TabsTrigger value="appointments" className="font-bold text-xs sm:text-sm">
            {t("prov.tabs.appointments")} ({appointments.length})
          </TabsTrigger>
          <TabsTrigger value="doctors" className="font-bold text-xs sm:text-sm">
            {t("prov.tabs.doctors")} ({doctors.length})
          </TabsTrigger>
          <TabsTrigger value="timeoff" className="font-bold text-xs sm:text-sm">
            {t("prov.tabs.timeoff")}
          </TabsTrigger>
          <TabsTrigger value="profile" className="font-bold text-xs sm:text-sm">
            {t("prov.tabs.profile")}
          </TabsTrigger>
        </TabsList>

        {/* 1. APPOINTMENTS MANAGEMENT */}
        <TabsContent value="appointments" className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg font-bold font-display text-foreground">
              Patient Queue & Appointments
            </h2>
            <Button
              onClick={() => setWalkInOpen(true)}
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-xs h-9 gap-1.5 shadow-sm"
            >
              <UserPlus className="h-4 w-4" />
              <span>{t("prov.walkIn")}</span>
            </Button>
          </div>

          {appointments.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-border p-12 text-center bg-card">
              <Calendar className="h-10 w-10 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">{t("prov.noAppointments")}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {appointments.map((apt) => (
                <div
                  key={apt.id}
                  className="rounded-2xl border border-border p-4 sm:p-5 bg-card flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-primary/50 transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-sm text-foreground bg-muted px-2 py-0.5 rounded">
                        {apt.code}
                      </span>
                      {apt.is_walk_in && (
                        <Badge variant="outline" className="border-amber-400 bg-amber-50 text-amber-800 text-[10px]">
                          Walk-in
                        </Badge>
                      )}
                      <Badge
                        className={`text-[10px] font-bold ${
                          apt.status === "booked"
                            ? "bg-blue-100 text-blue-800"
                            : apt.status === "completed"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-rose-100 text-rose-800"
                        }`}
                      >
                        {apt.status === "booked" ? "Upcoming" : apt.status === "completed" ? "Visited" : "Cancelled"}
                      </Badge>
                    </div>

                    <h3 className="font-bold text-foreground text-base">
                      {apt.patient_name} ({apt.patient_age} yrs)
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      Doctor: {apt.doctor?.full_name || "Doctor"} • Mobile: {apt.patient_mobile}
                    </p>
                    {apt.reason && (
                      <p className="text-xs text-foreground/80 italic">"{apt.reason}"</p>
                    )}
                  </div>

                  {/* Actions for Reception Staff */}
                  <div className="flex items-center gap-2 self-end sm:self-center">
                    {apt.status === "booked" && (
                      <>
                        <Button
                          size="sm"
                          onClick={() => handleMarkStatus(apt.id, "completed")}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs h-8 gap-1"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>{t("prov.markDone")}</span>
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleMarkStatus(apt.id, "cancelled")}
                          className="text-xs font-semibold h-8 text-destructive border-destructive/30 hover:bg-destructive/10"
                        >
                          {t("prov.markMissed")}
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        {/* 2. DOCTORS & TIMINGS */}
        <TabsContent value="doctors" className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg font-bold font-display text-foreground">
              Doctors Consulting at this Centre
            </h2>
            <Button
              onClick={() => handleOpenDoctorModal()}
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-xs h-9 gap-1.5"
            >
              <PlusCircle className="h-4 w-4" />
              <span>{t("prov.addDoctor")}</span>
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {doctors.map((doc) => (
              <div
                key={doc.id}
                className="rounded-2xl border border-border p-5 bg-card flex flex-col justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  <img
                    src={doc.photo_url || "/images/doctors/f1.webp"}
                    alt={doc.full_name}
                    className="h-16 w-16 rounded-2xl object-cover shrink-0"
                  />
                  <div className="space-y-1 min-w-0 flex-1">
                    <h3 className="font-bold text-base text-foreground font-display truncate">
                      {doc.full_name}
                    </h3>
                    <p className="text-xs font-semibold text-primary capitalize">
                      {doc.specialization.replace(/_/g, " ")}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">{doc.qualification}</p>
                    <div className="flex items-center gap-2 text-xs pt-1">
                      <span className="font-bold text-foreground">
                        {doc.fee === 0 ? "Free" : `₹${doc.fee}`}
                      </span>
                      <span>•</span>
                      <span className="text-muted-foreground">
                        {doc.start_time} - {doc.end_time}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-border/60">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleOpenDoctorModal(doc)}
                    className="h-8 text-xs font-semibold gap-1"
                  >
                    <Edit className="h-3.5 w-3.5" />
                    <span>{t("prov.editDoctor")}</span>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        {/* 3. BLOCK TIME / LEAVE */}
        <TabsContent value="timeoff" className="space-y-6">
          <div className="bg-card rounded-2xl border border-border p-6 shadow-sm space-y-4 max-w-xl">
            <h2 className="text-lg font-bold font-display text-foreground">
              {t("prov.blockTitle")}
            </h2>
            <p className="text-xs text-muted-foreground">
              {t("prov.blockText")}
            </p>

            <form onSubmit={handleBlockTime} className="space-y-4 pt-2">
              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground">{t("prov.doctor")}</label>
                <Select value={blockDoctorId} onValueChange={setBlockDoctorId}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Choose doctor" />
                  </SelectTrigger>
                  <SelectContent>
                    {doctors.map((d) => (
                      <SelectItem key={d.id} value={d.id}>
                        {d.full_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground">{t("prov.date")}</label>
                <Input
                  type="date"
                  value={blockDate}
                  min={new Date().toISOString().slice(0, 10)}
                  onChange={(e) => setBlockDate(e.target.value)}
                  className="py-4 text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground">{t("prov.reasonBlock")}</label>
                <Input
                  value={blockReason}
                  onChange={(e) => setBlockReason(e.target.value)}
                  placeholder="e.g. Doctor attending medical conference / personal leave"
                  className="py-4 text-sm"
                />
              </div>

              <Button
                type="submit"
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold"
              >
                {t("prov.block")}
              </Button>
            </form>
          </div>
        </TabsContent>

        {/* 4. HOSPITAL PROFILE */}
        <TabsContent value="profile" className="space-y-6">
          <div className="bg-card rounded-2xl border border-border p-6 sm:p-8 shadow-sm max-w-2xl">
            <h2 className="text-lg font-bold font-display text-foreground mb-4">
              Health Centre Details & Facilities
            </h2>

            <form onSubmit={handleSaveHospitalProfile} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground">{t("prov.name")}</label>
                <Input
                  value={hospName}
                  onChange={(e) => setHospName(e.target.value)}
                  className="py-4 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-foreground">{t("hospital.phone")}</label>
                  <Input
                    value={hospPhone}
                    onChange={(e) => setHospPhone(e.target.value)}
                    className="py-4 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-foreground">{t("prov.emergencyPhone")}</label>
                  <Input
                    value={hospEmergencyPhone}
                    onChange={(e) => setHospEmergencyPhone(e.target.value)}
                    className="py-4 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-foreground">24x7 Emergency</label>
                  <Select
                    value={hospOpen24 ? "yes" : "no"}
                    onValueChange={(v) => setHospOpen24(v === "yes")}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="yes">Open 24 Hours</SelectItem>
                      <SelectItem value="no">Fixed Timings</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-foreground">Inpatient Beds</label>
                  <Input
                    type="number"
                    value={hospBeds}
                    onChange={(e) => setHospBeds(e.target.value)}
                    className="py-4 text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground">{t("prov.description")}</label>
                <Textarea
                  value={hospDesc}
                  onChange={(e) => setHospDesc(e.target.value)}
                  rows={3}
                  className="text-sm"
                />
              </div>

              <div className="pt-2 flex justify-end">
                <Button
                  type="submit"
                  className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-6 gap-2"
                >
                  <Save className="h-4 w-4" />
                  <span>{t("common.save")}</span>
                </Button>
              </div>
            </form>
          </div>
        </TabsContent>
      </Tabs>

      {/* WALK-IN MODAL */}
      <Dialog open={walkInOpen} onOpenChange={setWalkInOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display font-bold">
              {t("prov.walkIn")}
            </DialogTitle>
            <DialogDescription>
              {t("prov.walkInText")}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleWalkInSubmit} className="space-y-3 pt-2">
            <div className="space-y-1">
              <label className="text-xs font-bold text-foreground">Select Doctor *</label>
              <Select value={walkInDoctorId} onValueChange={setWalkInDoctorId}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Choose doctor" />
                </SelectTrigger>
                <SelectContent>
                  {doctors.map((d) => (
                    <SelectItem key={d.id} value={d.id}>
                      {d.full_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-foreground">{t("book.patientName")} *</label>
              <Input
                required
                value={walkInPatientName}
                onChange={(e) => setWalkInPatientName(e.target.value)}
                placeholder="Patient full name"
                className="py-4 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground">{t("book.patientMobile")} *</label>
                <Input
                  required
                  type="tel"
                  maxLength={10}
                  value={walkInPatientMobile}
                  onChange={(e) => setWalkInPatientMobile(e.target.value)}
                  placeholder="10 digits"
                  className="py-4 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground">{t("book.patientAge")} *</label>
                <Input
                  required
                  type="number"
                  min={1}
                  max={120}
                  value={walkInPatientAge}
                  onChange={(e) => setWalkInPatientAge(e.target.value)}
                  placeholder="Age"
                  className="py-4 text-sm"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-foreground">{t("book.reason")}</label>
              <Input
                value={walkInReason}
                onChange={(e) => setWalkInReason(e.target.value)}
                placeholder="Chief medical complaint"
                className="py-4 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setWalkInOpen(false)}>
                {t("common.cancel")}
              </Button>
              <Button
                type="submit"
                className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold"
              >
                Confirm Walk-In
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* DOCTOR EDIT MODAL */}
      <Dialog open={doctorModalOpen} onOpenChange={setDoctorModalOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display font-bold">
              {editingDoctor ? t("prov.editDoctor") : t("prov.addDoctor")}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSaveDoctor} className="space-y-3 pt-2">
            <div className="space-y-1">
              <label className="text-xs font-bold text-foreground">Doctor Full Name *</label>
              <Input
                required
                value={docName}
                onChange={(e) => setDocName(e.target.value)}
                placeholder="e.g. Dr. Rajesh Sharma"
                className="py-4 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground">Specialisation</label>
                <Select value={docSpec} onValueChange={setDocSpec}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general_physician">General Physician</SelectItem>
                    <SelectItem value="gynaecologist">Gynaecologist</SelectItem>
                    <SelectItem value="paediatrician">Paediatrician</SelectItem>
                    <SelectItem value="dentist">Dentist</SelectItem>
                    <SelectItem value="eye_specialist">Eye Specialist</SelectItem>
                    <SelectItem value="cardiologist">Cardiologist</SelectItem>
                    <SelectItem value="orthopaedic">Orthopaedic</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground">{t("prov.qualification")}</label>
                <Input
                  value={docQual}
                  onChange={(e) => setDocQual(e.target.value)}
                  placeholder="e.g. MBBS, MD"
                  className="py-4 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground">Fee in ₹ (0 = Free)</label>
                <Input
                  type="number"
                  value={docFee}
                  onChange={(e) => setDocFee(e.target.value)}
                  className="py-4 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground">{t("prov.experience")}</label>
                <Input
                  type="number"
                  value={docExp}
                  onChange={(e) => setDocExp(e.target.value)}
                  className="py-4 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground">{t("prov.start")}</label>
                <Input
                  type="time"
                  value={docStart}
                  onChange={(e) => setDocStart(e.target.value)}
                  className="py-4 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground">{t("prov.end")}</label>
                <Input
                  type="time"
                  value={docEnd}
                  onChange={(e) => setDocEnd(e.target.value)}
                  className="py-4 text-sm"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-foreground">{t("prov.bio")}</label>
              <Textarea
                value={docBio}
                onChange={(e) => setDocBio(e.target.value)}
                rows={2}
                placeholder="Brief description of doctor's clinical practice"
                className="text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setDoctorModalOpen(false)}>
                {t("common.cancel")}
              </Button>
              <Button
                type="submit"
                className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold"
              >
                {t("common.save")}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
