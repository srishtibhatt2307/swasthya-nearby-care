import { createFileRoute, Link, useParams, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  Calendar as CalendarIcon,
  Clock,
  User,
  PhoneCall,
  MapPin,
  Building2,
  Stethoscope,
  Printer,
  CheckCircle2,
  AlertCircle,
  XCircle,
  ArrowLeft,
  Navigation,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/lib/i18n";
import { dataService, type Appointment, type TimeSlot } from "@/lib/data-service";
import { toast } from "sonner";

export const Route = createFileRoute("/appointments/$id")({
  component: AppointmentDetailPage,
});

function AppointmentDetailPage() {
  const { id } = useParams({ from: "/appointments/$id" });
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Reschedule state
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [newDate, setNewDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [isRescheduling, setIsRescheduling] = useState(false);

  // Cancel state
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [isCancelling, setIsCancelling] = useState(false);

  useEffect(() => {
    dataService.getAppointmentById(id).then((apt) => {
      setAppointment(apt || null);
      setIsLoading(false);
    });
  }, [id]);

  useEffect(() => {
    if (rescheduleOpen && appointment) {
      dataService.getAvailableSlots(appointment.doctor_id, newDate).then((sList) => {
        setSlots(sList);
        setSelectedSlot(null);
      });
    }
  }, [rescheduleOpen, newDate, appointment]);

  if (isLoading) {
    return (
      <div className="container-page py-12">
        <div className="h-80 rounded-2xl bg-muted/60 animate-pulse border border-border" />
      </div>
    );
  }

  if (!appointment) {
    return (
      <div className="container-page py-16 text-center space-y-4">
        <h2 className="text-2xl font-bold font-display text-foreground">
          {t("appt.notFound")}
        </h2>
        <Link to="/dashboard">
          <Button variant="outline">{t("appt.myAppointments")}</Button>
        </Link>
      </div>
    );
  }

  const handleRescheduleSubmit = async () => {
    if (!selectedSlot) return;
    setIsRescheduling(true);
    try {
      await dataService.rescheduleAppointment(appointment.id, selectedSlot.slot_start);
      toast.success(t("appt.rescheduled"));
      setRescheduleOpen(false);
      // Reload appointment
      const updated = await dataService.getAppointmentById(appointment.id);
      if (updated) setAppointment(updated);
    } catch (err: any) {
      toast.error(err?.message || "Failed to reschedule appointment.");
    } finally {
      setIsRescheduling(false);
    }
  };

  const handleCancelSubmit = async () => {
    setIsCancelling(true);
    try {
      await dataService.cancelAppointment(appointment.id, cancelReason);
      toast.success(t("appt.cancelled"));
      setCancelOpen(false);
      // Reload
      const updated = await dataService.getAppointmentById(appointment.id);
      if (updated) setAppointment(updated);
    } catch (err: any) {
      toast.error(err?.message || "Failed to cancel appointment.");
    } finally {
      setIsCancelling(false);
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

  const formatTime = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    } catch {
      return isoString;
    }
  };

  const statusColor =
    appointment.status === "booked"
      ? "bg-blue-100 text-blue-800 border-blue-200"
      : appointment.status === "completed"
      ? "bg-emerald-100 text-emerald-800 border-emerald-200"
      : "bg-rose-100 text-rose-800 border-rose-200";

  const googleMapsUrl = appointment.hospital
    ? `https://www.google.com/maps/dir/?api=1&destination=${appointment.hospital.latitude},${appointment.hospital.longitude}`
    : "#";

  return (
    <div className="container-page py-8 space-y-6 max-w-3xl">
      {/* Top back */}
      <div className="flex items-center justify-between">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t("appt.myAppointments")}</span>
        </Link>

        <Button variant="outline" size="sm" onClick={() => window.print()} className="gap-1.5 text-xs font-semibold">
          <Printer className="h-3.5 w-3.5" />
          <span>Print Slip</span>
        </Button>
      </div>

      {/* Main Appointment Slip Card */}
      <div className="bg-card rounded-3xl border border-border p-6 sm:p-8 shadow-sm space-y-6">
        {/* Token Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/80 pb-6">
          <div>
            <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">
              {t("book.appointmentId")}
            </span>
            <span className="text-3xl sm:text-4xl font-black font-mono tracking-wider text-foreground">
              {appointment.code}
            </span>
          </div>

          <Badge className={`px-3 py-1 text-sm font-bold capitalize self-start sm:self-auto border ${statusColor}`}>
            {appointment.status === "booked" ? t("status.booked") : appointment.status === "completed" ? t("status.completed") : t("status.cancelled")}
          </Badge>
        </div>

        {/* Doctor and Hospital Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Doctor Info */}
          <div className="space-y-2 p-4 rounded-2xl bg-muted/40 border border-border/60">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Stethoscope className="h-4 w-4 text-primary" />
              {t("appt.doctor")}
            </span>
            <p className="text-base font-bold text-foreground">
              {appointment.doctor?.full_name || "Doctor"}
            </p>
            <p className="text-xs text-muted-foreground">
              {appointment.doctor?.qualification}
            </p>
            <p className="text-xs text-primary font-semibold">
              Fee: {appointment.doctor?.fee === 0 ? t("common.free") : `₹${appointment.doctor?.fee}`}
            </p>
          </div>

          {/* Hospital Info */}
          <div className="space-y-2 p-4 rounded-2xl bg-muted/40 border border-border/60">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Building2 className="h-4 w-4 text-primary" />
              {t("appt.hospital")}
            </span>
            <p className="text-base font-bold text-foreground">
              {appointment.hospital?.name || "Health Centre"}
            </p>
            <p className="text-xs text-muted-foreground">
              {appointment.hospital?.address}, {appointment.hospital?.town}
            </p>
            {appointment.hospital?.phone && (
              <a href={`tel:${appointment.hospital.phone}`} className="text-xs text-primary font-semibold block hover:underline">
                Call: {appointment.hospital.phone}
              </a>
            )}
          </div>
        </div>

        {/* Date, Time & Patient Information */}
        <div className="rounded-2xl border border-border p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-xs text-muted-foreground block">{t("appt.when")}</span>
              <span className="font-bold text-foreground text-base">
                {formatDate(appointment.starts_at)}
              </span>
              <span className="block text-primary font-semibold">
                {formatTime(appointment.starts_at)}
              </span>
            </div>

            <div>
              <span className="text-xs text-muted-foreground block">{t("appt.patient")}</span>
              <span className="font-bold text-foreground text-base">
                {appointment.patient_name}
              </span>
              <span className="block text-muted-foreground text-xs">
                Age: {appointment.patient_age} yrs • Mobile: {appointment.patient_mobile}
              </span>
            </div>
          </div>

          {appointment.reason && (
            <div className="pt-3 border-t border-border/60 text-sm">
              <span className="text-xs text-muted-foreground block">{t("appt.reason")}</span>
              <span className="font-medium text-foreground">{appointment.reason}</span>
            </div>
          )}

          {appointment.cancel_reason && (
            <div className="pt-3 border-t border-border/60 text-sm">
              <span className="text-xs text-destructive font-bold block">Cancellation Note</span>
              <span className="text-destructive font-medium">{appointment.cancel_reason}</span>
            </div>
          )}
        </div>

        {/* What to bring note */}
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
          <p className="font-bold flex items-center gap-1.5">
            <AlertCircle className="h-4 w-4 text-amber-700 shrink-0" />
            <span>{t("appt.arrive")}</span>
          </p>
          <p className="text-amber-800">{t("appt.whatToBring")}</p>
        </div>

        {/* Action buttons (Reschedule / Cancel / Directions) */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex items-center gap-2">
            {appointment.hospital && (
              <a href={googleMapsUrl} target="_blank" rel="noopener noreferrer">
                <Button variant="outline" size="sm" className="gap-1.5 font-semibold text-xs">
                  <Navigation className="h-3.5 w-3.5 text-primary" />
                  {t("common.directions")}
                </Button>
              </a>
            )}

            {appointment.hospital?.phone && (
              <a href={`tel:${appointment.hospital.phone}`}>
                <Button variant="outline" size="sm" className="gap-1.5 font-semibold text-xs">
                  <PhoneCall className="h-3.5 w-3.5 text-primary" />
                  {t("common.call")}
                </Button>
              </a>
            )}
          </div>

          {appointment.status === "booked" && (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setRescheduleOpen(true)}
                className="gap-1.5 font-semibold text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {t("appt.reschedule")}
              </Button>

              <Button
                variant="destructive"
                size="sm"
                onClick={() => setCancelOpen(true)}
                className="font-semibold text-xs"
              >
                {t("appt.cancel")}
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Reschedule Dialog */}
      <Dialog open={rescheduleOpen} onOpenChange={setRescheduleOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display font-bold">
              {t("appt.rescheduleTitle")}
            </DialogTitle>
            <DialogDescription>
              Select a new date and available consultation time.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 pt-2">
            <div>
              <label className="text-xs font-bold text-foreground block mb-1">
                {t("book.selectDate")}
              </label>
              <Input
                type="date"
                value={newDate}
                min={new Date().toISOString().slice(0, 10)}
                onChange={(e) => setNewDate(e.target.value)}
                className="py-4"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-foreground block mb-2">
                {t("book.selectTime")}
              </label>
              {slots.length === 0 ? (
                <p className="text-xs text-muted-foreground p-4 bg-muted rounded-xl text-center">
                  {t("book.noSlots")}
                </p>
              ) : (
                <div className="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1">
                  {slots.map((s) => {
                    const isSelected = selectedSlot?.slot_start === s.slot_start;
                    return (
                      <button
                        key={s.slot_start}
                        disabled={!s.is_available}
                        onClick={() => setSelectedSlot(s)}
                        className={`p-2 rounded-lg text-xs font-bold border transition-colors ${
                          !s.is_available
                            ? "opacity-40 cursor-not-allowed line-through"
                            : isSelected
                            ? "bg-primary text-primary-foreground border-primary"
                            : "bg-card hover:bg-muted text-foreground"
                        }`}
                      >
                        {formatTime(s.slot_start)}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="ghost" onClick={() => setRescheduleOpen(false)}>
                {t("common.cancel")}
              </Button>
              <Button
                disabled={!selectedSlot || isRescheduling}
                onClick={handleRescheduleSubmit}
                className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold"
              >
                {isRescheduling ? "Saving…" : t("appt.saveNewTime")}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Cancel Dialog */}
      <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display font-bold text-destructive">
              {t("appt.cancelConfirmTitle")}
            </DialogTitle>
            <DialogDescription>
              {t("appt.cancelConfirmText")}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 pt-2">
            <div>
              <label className="text-xs font-bold text-foreground block mb-1">
                Reason for cancellation ({t("common.optional")})
              </label>
              <Input
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="e.g. feeling better / personal emergency"
                className="py-4"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setCancelOpen(false)}>
                {t("appt.keep")}
              </Button>
              <Button
                variant="destructive"
                disabled={isCancelling}
                onClick={handleCancelSubmit}
                className="font-bold"
              >
                {isCancelling ? "Cancelling…" : t("appt.yesCancel")}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
