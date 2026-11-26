import { createFileRoute, useSearch, useNavigate, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  Calendar as CalendarIcon,
  Clock,
  User,
  Phone,
  CheckCircle2,
  AlertCircle,
  Building2,
  Stethoscope,
  ArrowRight,
  ArrowLeft,
  ChevronRight,
  ShieldCheck,
  FileText,
  Printer,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useTranslation, type TranslationKey } from "@/lib/i18n";
import { useAuth } from "@/lib/auth-context";
import { dataService, type Appointment, type TimeSlot } from "@/lib/data-service";
import type { Doctor, Hospital } from "@/lib/sample-data";
import { toast } from "sonner";

export const Route = createFileRoute("/book")({
  validateSearch: (search: Record<string, unknown>) => {
    return {
      doctorId: (search.doctorId as string) || "",
      hospitalId: (search.hospitalId as string) || "",
    };
  },
  component: BookAppointmentPage,
});

function BookAppointmentPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const searchParams = useSearch({ from: "/book" });
  const navigate = useNavigate();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(searchParams.doctorId ? 2 : 1);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState(searchParams.doctorId || "");
  const [selectedHospitalId, setSelectedHospitalId] = useState(searchParams.hospitalId || "");

  // Date and slot selection
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    return today.toISOString().slice(0, 10);
  });
  const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);

  // Patient info
  const [patientName, setPatientName] = useState(user?.full_name || "");
  const [patientAge, setPatientAge] = useState(user?.age ? String(user.age) : "");
  const [patientMobile, setPatientMobile] = useState(user?.mobile || "");
  const [reason, setReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Confirmed appointment
  const [confirmedAppointment, setConfirmedAppointment] = useState<Appointment | null>(null);

  useEffect(() => {
    Promise.all([dataService.getDoctors(), dataService.getHospitals()]).then(
      ([dList, hList]) => {
        setDoctors(dList);
        setHospitals(hList);

        if (searchParams.doctorId) {
          const doc = dList.find((d) => d.id === searchParams.doctorId);
          if (doc) {
            setSelectedDoctorId(doc.id);
            setSelectedHospitalId(doc.hospital_id);
          }
        }
      }
    );
  }, [searchParams.doctorId]);

  // Update patient form if user state loads
  useEffect(() => {
    if (user && !patientName) {
      setPatientName(user.full_name);
      setPatientAge(String(user.age));
      setPatientMobile(user.mobile);
    }
  }, [user]);

  // Fetch slots whenever doctor or date changes
  useEffect(() => {
    if (!selectedDoctorId || !selectedDate) return;
    setIsLoadingSlots(true);
    setSelectedSlot(null);

    dataService.getAvailableSlots(selectedDoctorId, selectedDate).then((slots) => {
      setAvailableSlots(slots);
      setIsLoadingSlots(false);
    });
  }, [selectedDoctorId, selectedDate]);

  const selectedDoctor = doctors.find((d) => d.id === selectedDoctorId);
  const selectedHospital = hospitals.find((h) => h.id === selectedHospitalId);

  // Next 7 days generator for easy click
  const nextDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const dateStr = d.toISOString().slice(0, 10);
    const dayName = d.toLocaleDateString("en-US", { weekday: "short" });
    const dayNumber = d.getDate();
    const month = d.toLocaleDateString("en-US", { month: "short" });
    const isToday = i === 0;
    const isTomorrow = i === 1;

    return {
      dateStr,
      dayName,
      dayNumber,
      month,
      label: isToday ? t("common.today") : isTomorrow ? t("common.tomorrow") : `${dayName}, ${dayNumber} ${month}`,
    };
  });

  const handleSelectDoctor = (doc: Doctor) => {
    setSelectedDoctorId(doc.id);
    setSelectedHospitalId(doc.hospital_id);
    setStep(2);
  };

  const handleSlotSelect = (slot: TimeSlot) => {
    setSelectedSlot(slot);
  };

  const handleProceedToDetails = () => {
    if (!selectedSlot) {
      toast.error(t("book.pickSlotFirst"));
      return;
    }
    setStep(3);
  };

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDoctor || !selectedHospital || !selectedSlot) return;

    if (!patientName.trim()) {
      toast.error(t("err.INVALID_NAME"));
      return;
    }
    const cleanMobile = patientMobile.replace(/\D/g, "");
    if (cleanMobile.length !== 10) {
      toast.error(t("err.INVALID_MOBILE"));
      return;
    }
    const ageNum = parseInt(patientAge, 10);
    if (isNaN(ageNum) || ageNum <= 0 || ageNum > 120) {
      toast.error(t("err.INVALID_AGE"));
      return;
    }

    setIsSubmitting(true);
    try {
      const apt = await dataService.bookAppointment({
        doctorId: selectedDoctor.id,
        hospitalId: selectedHospital.id,
        patientName: patientName.trim(),
        patientMobile: cleanMobile,
        patientAge: ageNum,
        startsAt: selectedSlot.slot_start,
        reason: reason.trim(),
        patientId: user?.id,
      });

      setConfirmedAppointment(apt);
      setStep(4);
      toast.success(t("book.successTitle"));
    } catch (err: any) {
      toast.error(err?.message || "Failed to book appointment. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatTime = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    } catch {
      return isoString;
    }
  };

  const formatDate = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch {
      return isoString;
    }
  };

  return (
    <div className="container-page py-8 space-y-8 max-w-4xl">
      {/* Step Progress Tracker */}
      {step < 4 && (
        <div className="space-y-4">
          <div className="text-center space-y-1">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground font-display">
              {t("book.title")}
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground">{t("book.subtitle")}</p>
          </div>

          <div className="flex items-center justify-center gap-2 sm:gap-4 max-w-md mx-auto pt-2">
            {/* Step 1 Pill */}
            <div
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
                step === 1
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : step > 1
                  ? "bg-primary/20 text-primary"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              <span>1</span>
              <span className="hidden sm:inline">{t("book.step1")}</span>
            </div>

            <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />

            {/* Step 2 Pill */}
            <div
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
                step === 2
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : step > 2
                  ? "bg-primary/20 text-primary"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              <span>2</span>
              <span className="hidden sm:inline">{t("book.step2")}</span>
            </div>

            <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />

            {/* Step 3 Pill */}
            <div
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
                step === 3
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              <span>3</span>
              <span className="hidden sm:inline">{t("book.step3")}</span>
            </div>
          </div>
        </div>
      )}

      {/* STEP 1: Select Doctor */}
      {step === 1 && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold font-display text-foreground">
              {t("book.chooseDoctor")}
            </h2>
            <Link to="/doctors" className="text-xs font-semibold text-primary hover:underline">
              {t("home.doctors.seeAll")}
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {doctors.map((doc) => {
              const hosp = hospitals.find((h) => h.id === doc.hospital_id);
              const specKey = `spec.${doc.specialization}` as TranslationKey;
              const specTitle = t(specKey) !== specKey ? t(specKey) : doc.specialization;

              return (
                <div
                  key={doc.id}
                  onClick={() => handleSelectDoctor(doc)}
                  className="rounded-2xl border border-border p-4 bg-card hover:border-primary cursor-pointer transition-all hover:shadow-md flex items-start gap-4"
                >
                  <img
                    src={doc.photo_url || "/images/doctors/f1.webp"}
                    alt={doc.full_name}
                    className="h-16 w-16 rounded-2xl object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0 space-y-1">
                    <h3 className="font-bold text-foreground font-display truncate">
                      {doc.full_name}
                    </h3>
                    <p className="text-xs font-semibold text-primary truncate">{specTitle}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {hosp ? `${hosp.name} (${hosp.town})` : ""}
                    </p>
                    <div className="flex items-center gap-2 pt-1">
                      {doc.fee === 0 ? (
                        <Badge className="bg-emerald-600 text-white font-bold text-[10px]">
                          Free
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-[10px] font-bold">
                          ₹{doc.fee}
                        </Badge>
                      )}
                      <span className="text-[11px] text-muted-foreground">
                        {doc.start_time} - {doc.end_time}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* STEP 2: Choose Date & Time */}
      {step === 2 && selectedDoctor && (
        <div className="space-y-6">
          {/* Selected Doctor Summary Card */}
          <div className="p-4 rounded-2xl bg-card border border-border flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <img
                src={selectedDoctor.photo_url || "/images/doctors/f1.webp"}
                alt={selectedDoctor.full_name}
                className="h-12 w-12 rounded-xl object-cover"
              />
              <div>
                <h3 className="font-bold text-foreground text-sm sm:text-base">
                  {selectedDoctor.full_name}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {selectedHospital?.name} ({selectedHospital?.town})
                </p>
              </div>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => setStep(1)}
              className="text-xs text-primary font-bold hover:bg-primary/10"
            >
              {t("book.change")}
            </Button>
          </div>

          {/* Date Selector Pills */}
          <div className="space-y-3">
            <label className="font-bold text-sm text-foreground flex items-center gap-2">
              <CalendarIcon className="h-4 w-4 text-primary" />
              <span>{t("book.selectDate")}</span>
            </label>

            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
              {nextDays.map((d) => {
                const isSelected = selectedDate === d.dateStr;
                return (
                  <button
                    key={d.dateStr}
                    type="button"
                    onClick={() => setSelectedDate(d.dateStr)}
                    className={`p-3 rounded-2xl border text-center transition-all ${
                      isSelected
                        ? "bg-primary text-primary-foreground border-primary shadow-sm font-bold"
                        : "bg-card border-border hover:bg-muted text-foreground"
                    }`}
                  >
                    <div className="text-[11px] uppercase opacity-80">{d.dayName}</div>
                    <div className="text-lg font-extrabold">{d.dayNumber}</div>
                    <div className="text-[10px] opacity-80">{d.month}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Time Slots Selector */}
          <div className="space-y-3">
            <label className="font-bold text-sm text-foreground flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" />
              <span>{t("book.selectTime")}</span>
            </label>

            {isLoadingSlots ? (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 py-6">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div key={n} className="h-12 rounded-xl bg-muted/60 animate-pulse" />
                ))}
              </div>
            ) : availableSlots.length === 0 ? (
              <div className="p-8 rounded-2xl border border-dashed border-border text-center bg-card space-y-2">
                <AlertCircle className="h-8 w-8 text-amber-600 mx-auto" />
                <p className="text-sm font-semibold text-foreground">
                  {t("book.noSlots")}
                </p>
                <p className="text-xs text-muted-foreground">
                  {t("book.notConsulting")}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {availableSlots.map((slot) => {
                  const isSelected = selectedSlot?.slot_start === slot.slot_start;
                  const timeStr = formatTime(slot.slot_start);

                  return (
                    <button
                      key={slot.slot_start}
                      type="button"
                      disabled={!slot.is_available}
                      onClick={() => handleSlotSelect(slot)}
                      className={`p-3 rounded-xl border text-center text-sm font-bold transition-all ${
                        !slot.is_available
                          ? "bg-muted/40 border-border/40 text-muted-foreground line-through cursor-not-allowed opacity-50"
                          : isSelected
                          ? "bg-primary text-primary-foreground border-primary shadow-sm"
                          : "bg-card border-border hover:border-primary text-foreground hover:bg-primary/5"
                      }`}
                    >
                      <span>{timeStr}</span>
                      {!slot.is_available && (
                        <span className="block text-[10px] text-destructive font-normal no-underline">
                          {t("book.booked")}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-between pt-4 border-t border-border">
            <Button variant="outline" onClick={() => setStep(1)}>
              {t("common.back")}
            </Button>
            <Button
              disabled={!selectedSlot}
              onClick={handleProceedToDetails}
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-6"
            >
              <span>{t("common.next")}</span>
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </div>
      )}

      {/* STEP 3: Enter Basic Patient Information */}
      {step === 3 && selectedDoctor && selectedHospital && selectedSlot && (
        <form onSubmit={handleConfirmBooking} className="space-y-6">
          {/* Summary Box */}
          <div className="p-5 rounded-2xl bg-primary/5 border border-primary/20 space-y-3">
            <h3 className="font-bold text-sm text-primary uppercase tracking-wider">
              {t("book.review")}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-xs text-muted-foreground block">{t("appt.doctor")}</span>
                <span className="font-bold text-foreground">{selectedDoctor.full_name}</span>
              </div>
              <div>
                <span className="text-xs text-muted-foreground block">{t("appt.hospital")}</span>
                <span className="font-bold text-foreground">{selectedHospital.name}</span>
              </div>
              <div>
                <span className="text-xs text-muted-foreground block">{t("appt.when")}</span>
                <span className="font-bold text-foreground">
                  {formatDate(selectedSlot.slot_start)} at {formatTime(selectedSlot.slot_start)}
                </span>
              </div>
              <div>
                <span className="text-xs text-muted-foreground block">{t("doctor.fee")}</span>
                <span className="font-bold text-emerald-700">
                  {selectedDoctor.fee === 0 ? t("common.free") : `₹${selectedDoctor.fee}`}
                </span>
              </div>
            </div>
          </div>

          {/* Patient Form Fields */}
          <div className="bg-card rounded-2xl border border-border p-6 shadow-sm space-y-4">
            <div className="space-y-1">
              <h2 className="text-lg font-bold font-display text-foreground">
                {t("book.step3")}
              </h2>
              <p className="text-xs text-muted-foreground">
                {t("book.forOther")}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-bold text-foreground">
                  {t("book.patientName")} *
                </label>
                <Input
                  required
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  placeholder="e.g. Rameshwar Sahu"
                  className="py-5 text-base"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-foreground">
                  {t("book.patientMobile")} *
                </label>
                <Input
                  required
                  type="tel"
                  maxLength={10}
                  value={patientMobile}
                  onChange={(e) => setPatientMobile(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="py-5 text-base"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-foreground">
                  {t("book.patientAge")} *
                </label>
                <Input
                  required
                  type="number"
                  min={1}
                  max={120}
                  value={patientAge}
                  onChange={(e) => setPatientAge(e.target.value)}
                  placeholder="e.g. 52"
                  className="py-5 text-base"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-bold text-foreground">
                  {t("book.reason")} ({t("common.optional")})
                </label>
                <Input
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder={t("book.reasonPh")}
                  className="py-5 text-base"
                />
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-between pt-2">
            <Button type="button" variant="outline" onClick={() => setStep(2)}>
              {t("common.back")}
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-8 py-6 text-base rounded-xl shadow-md"
            >
              {isSubmitting ? t("book.confirming") : t("book.confirm")}
            </Button>
          </div>
        </form>
      )}

      {/* STEP 4: Success & Confirmation Ticket */}
      {step === 4 && confirmedAppointment && (
        <div className="space-y-6">
          <div className="bg-card rounded-3xl border-2 border-emerald-500/50 p-6 sm:p-10 shadow-xl text-center space-y-6">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 mx-auto shadow-sm">
              <CheckCircle2 className="h-10 w-10 stroke-[2.5]" />
            </div>

            <div className="space-y-1">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground font-display">
                {t("book.successTitle")}
              </h2>
              <p className="text-sm text-muted-foreground max-w-md mx-auto">
                {t("book.successText")}
              </p>
            </div>

            {/* Appointment Token Badge */}
            <div className="inline-block p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-900">
              <span className="text-xs font-bold uppercase tracking-wider block text-emerald-700">
                {t("book.appointmentId")}
              </span>
              <span className="text-3xl sm:text-4xl font-black font-mono tracking-widest">
                {confirmedAppointment.code}
              </span>
            </div>

            {/* Summary Details Table */}
            <div className="max-w-md mx-auto rounded-2xl bg-muted/50 border border-border p-5 text-left space-y-3 text-sm">
              <div className="flex justify-between border-b border-border/50 pb-2">
                <span className="text-muted-foreground">{t("appt.patient")}</span>
                <span className="font-bold text-foreground">
                  {confirmedAppointment.patient_name} ({confirmedAppointment.patient_age} yrs)
                </span>
              </div>
              <div className="flex justify-between border-b border-border/50 pb-2">
                <span className="text-muted-foreground">{t("appt.doctor")}</span>
                <span className="font-bold text-foreground">{selectedDoctor?.full_name}</span>
              </div>
              <div className="flex justify-between border-b border-border/50 pb-2">
                <span className="text-muted-foreground">{t("appt.hospital")}</span>
                <span className="font-bold text-foreground">{selectedHospital?.name}</span>
              </div>
              <div className="flex justify-between border-b border-border/50 pb-2">
                <span className="text-muted-foreground">{t("appt.when")}</span>
                <span className="font-bold text-foreground">
                  {formatDate(confirmedAppointment.starts_at)} at {formatTime(confirmedAppointment.starts_at)}
                </span>
              </div>
              {confirmedAppointment.reason && (
                <div className="flex justify-between pt-1">
                  <span className="text-muted-foreground">{t("appt.reason")}</span>
                  <span className="font-medium text-foreground">{confirmedAppointment.reason}</span>
                </div>
              )}
            </div>

            {/* What to bring note */}
            <div className="max-w-md mx-auto p-4 rounded-xl bg-amber-50 border border-amber-200 text-left text-xs text-amber-900 space-y-1">
              <p className="font-bold flex items-center gap-1.5">
                <AlertCircle className="h-4 w-4 text-amber-700 shrink-0" />
                <span>{t("appt.arrive")}</span>
              </p>
              <p className="text-amber-800">{t("appt.whatToBring")}</p>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
              <Link to="/dashboard">
                <Button className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-6 py-5 rounded-xl shadow-md">
                  {t("nav.dashboard")}
                </Button>
              </Link>

              <Link to={`/appointments/${confirmedAppointment.id}`}>
                <Button variant="outline" className="font-bold px-6 py-5 rounded-xl">
                  {t("common.viewDetails")}
                </Button>
              </Link>

              <Button
                variant="ghost"
                onClick={() => window.print()}
                className="gap-2 font-semibold"
              >
                <Printer className="h-4 w-4" />
                <span>Print Slip</span>
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
