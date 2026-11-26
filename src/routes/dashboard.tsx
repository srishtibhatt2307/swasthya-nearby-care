import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  Calendar as CalendarIcon,
  Clock,
  Heart,
  Building2,
  Stethoscope,
  ArrowRight,
  PlusCircle,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTranslation } from "@/lib/i18n";
import { useAuth } from "@/lib/auth-context";
import { dataService, type Appointment } from "@/lib/data-service";
import type { Hospital, Doctor } from "@/lib/sample-data";
import { HospitalCard } from "@/components/cards/HospitalCard";
import { DoctorCard } from "@/components/cards/DoctorCard";

export const Route = createFileRoute("/dashboard")({
  component: DashboardPage,
});

export function DashboardPage() {
  const { t } = useTranslation();
  const { user, savedHospitalIds, savedDoctorIds } = useAuth();

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      dataService.getAppointments({ patientMobile: user?.mobile }),
      dataService.getHospitals(),
      dataService.getDoctors(),
    ]).then(([apts, hList, dList]) => {
      setAppointments(apts);
      setHospitals(hList);
      setDoctors(dList);
      setIsLoading(false);
    });
  }, [user]);

  const upcomingAppointments = appointments.filter((a) => a.status === "booked");
  const pastAppointments = appointments.filter((a) => a.status !== "booked");

  const savedHospitals = hospitals.filter((h) => savedHospitalIds.includes(h.id));
  const savedDoctors = doctors.filter((d) => savedDoctorIds.includes(d.id));
  const totalSavedCount = savedHospitals.length + savedDoctors.length;

  const formatDate = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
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

  return (
    <div className="container-page py-6 sm:py-10 space-y-6 sm:space-y-8 w-full max-w-full overflow-x-hidden">
      {/* 1. Welcome Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-primary/15 via-primary/10 to-emerald-500/10 border border-primary/20 p-5 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5 sm:gap-6 shadow-sm overflow-hidden">
        <div className="space-y-1.5 min-w-0">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider mb-1">
            <User className="h-3.5 w-3.5" />
            <span>Patient Portal</span>
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-foreground font-display break-words">
            {t("dash.hello", { name: user ? user.full_name : "Patient" })}
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            {t("dash.subtitle")}
          </p>
          {user && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-2 text-xs text-muted-foreground break-words font-medium">
              <span>Mobile: {user.mobile}</span>
              <span>•</span>
              <span>Village / Town: {user.location}</span>
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto shrink-0">
          <Link to="/book" className="w-full sm:w-auto">
            <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-5 py-5 rounded-xl shadow-md gap-2 justify-center">
              <PlusCircle className="h-4 w-4 shrink-0" />
              <span>{t("dash.bookNew")}</span>
            </Button>
          </Link>
          <Link to="/profile" className="w-full sm:w-auto">
            <Button variant="outline" className="w-full border-border font-semibold rounded-xl py-5 justify-center">
              {t("nav.profile")}
            </Button>
          </Link>
        </div>
      </div>

      {/* 2. Reminder Callout if upcoming appointment exists */}
      {upcomingAppointments.length > 0 && (
        <div className="rounded-2xl bg-blue-50/90 border border-blue-200/80 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 overflow-hidden">
          <div className="flex items-start gap-3 min-w-0">
            <div className="p-2.5 rounded-xl bg-blue-100 text-blue-700 shrink-0 mt-0.5">
              <CalendarIcon className="h-5 w-5" />
            </div>
            <div className="space-y-0.5 min-w-0">
              <h4 className="text-sm sm:text-base font-bold text-blue-900 leading-snug">
                {t("dash.reminder", {
                  doctor: upcomingAppointments[0].doctor?.full_name || "Doctor",
                  when: `${formatDate(upcomingAppointments[0].starts_at)} at ${formatTime(upcomingAppointments[0].starts_at)}`,
                })}
              </h4>
              <p className="text-xs text-blue-800/90 truncate">
                Health Centre: {upcomingAppointments[0].hospital?.name} • Token ID:{" "}
                <strong className="font-mono">{upcomingAppointments[0].code}</strong>
              </p>
            </div>
          </div>
          <Link to={`/appointments/${upcomingAppointments[0].id}`} className="shrink-0 self-start sm:self-auto">
            <Button size="sm" variant="outline" className="border-blue-300 text-blue-900 bg-white hover:bg-blue-100 font-bold text-xs h-9 px-4 rounded-xl shadow-sm">
              {t("common.viewDetails")}
            </Button>
          </Link>
        </div>
      )}

      {/* 3. Redesigned Responsive Tabs: Upcoming, Past Visits, Saved */}
      <Tabs defaultValue="upcoming" className="w-full space-y-6">
        {/* Responsive Tabs Bar: Clean flex-wrap on mobile so tabs never collide, side-by-side on tablet/desktop */}
        <div className="w-full">
          <TabsList className="w-full h-auto p-1.5 sm:p-2 bg-muted/60 border border-border/80 rounded-2xl flex flex-wrap md:flex-nowrap gap-2 sm:gap-2.5">
            {/* Tab 1: Upcoming Appointments */}
            <TabsTrigger
              value="upcoming"
              className="group relative flex-1 min-w-[140px] sm:min-w-[170px] md:min-w-0 flex items-center justify-between gap-2.5 px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer bg-card/60 hover:bg-card hover:text-foreground text-muted-foreground border border-border/60 hover:border-border data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:border-primary data-[state=active]:shadow-sm data-[state=active]:ring-2 data-[state=active]:ring-primary/20 min-h-[46px]"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="h-7 w-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 group-data-[state=active]:bg-primary group-data-[state=active]:text-primary-foreground transition-colors">
                  <CalendarIcon className="h-4 w-4" />
                </div>
                <span className="truncate text-left">{t("dash.upcoming")}</span>
              </div>
              <span className="shrink-0 inline-flex items-center justify-center min-w-[24px] h-6 px-2 text-xs font-extrabold rounded-full bg-muted text-muted-foreground group-data-[state=active]:bg-primary group-data-[state=active]:text-primary-foreground transition-colors">
                {upcomingAppointments.length}
              </span>
            </TabsTrigger>

            {/* Tab 2: Previous Bookings */}
            <TabsTrigger
              value="past"
              className="group relative flex-1 min-w-[140px] sm:min-w-[170px] md:min-w-0 flex items-center justify-between gap-2.5 px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer bg-card/60 hover:bg-card hover:text-foreground text-muted-foreground border border-border/60 hover:border-border data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:border-primary data-[state=active]:shadow-sm data-[state=active]:ring-2 data-[state=active]:ring-primary/20 min-h-[46px]"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="h-7 w-7 rounded-lg bg-slate-200/70 text-slate-700 flex items-center justify-center shrink-0 group-data-[state=active]:bg-slate-800 group-data-[state=active]:text-white transition-colors">
                  <Clock className="h-4 w-4" />
                </div>
                <span className="truncate text-left">{t("dash.past")}</span>
              </div>
              <span className="shrink-0 inline-flex items-center justify-center min-w-[24px] h-6 px-2 text-xs font-extrabold rounded-full bg-muted text-muted-foreground group-data-[state=active]:bg-primary group-data-[state=active]:text-primary-foreground transition-colors">
                {pastAppointments.length}
              </span>
            </TabsTrigger>

            {/* Tab 3: Saved Hospitals & Doctors */}
            <TabsTrigger
              value="saved"
              className="group relative w-full md:w-auto md:flex-1 min-w-[200px] md:min-w-0 flex items-center justify-between gap-2.5 px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer bg-card/60 hover:bg-card hover:text-foreground text-muted-foreground border border-border/60 hover:border-border data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:border-rose-400 data-[state=active]:shadow-sm data-[state=active]:ring-2 data-[state=active]:ring-rose-400/20 min-h-[46px]"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="h-7 w-7 rounded-lg bg-rose-100 text-rose-600 flex items-center justify-center shrink-0 group-data-[state=active]:bg-rose-600 group-data-[state=active]:text-white transition-colors">
                  <Heart className="h-4 w-4 fill-current" />
                </div>
                <span className="truncate text-left">{t("dash.saved")}</span>
              </div>
              <span className="shrink-0 inline-flex items-center justify-center min-w-[24px] h-6 px-2 text-xs font-extrabold rounded-full bg-rose-50 text-rose-700 group-data-[state=active]:bg-rose-600 group-data-[state=active]:text-white transition-colors">
                {totalSavedCount}
              </span>
            </TabsTrigger>
          </TabsList>
        </div>

        {/* ========================================================================= */}
        {/* TAB 1: UPCOMING APPOINTMENTS */}
        {/* ========================================================================= */}
        <TabsContent value="upcoming" className="space-y-4 focus-visible:outline-none">
          {upcomingAppointments.length === 0 ? (
            /* Perfectly Centered Empty State */
            <div className="w-full rounded-3xl border-2 border-dashed border-border/80 bg-card/60 p-8 sm:p-14 text-center flex flex-col items-center justify-center min-h-[360px] shadow-sm">
              <div className="max-w-md mx-auto flex flex-col items-center justify-center text-center space-y-4">
                <div className="flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-2xl bg-primary/10 text-primary shadow-inner">
                  <CalendarIcon className="h-8 w-8 sm:h-10 sm:w-10 stroke-[2]" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl sm:text-2xl font-bold font-display text-foreground">
                    {t("dash.noUpcoming")}
                  </h3>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    You don't have any appointments scheduled right now. You can book an appointment with any nearby doctor or health centre in a few simple steps.
                  </p>
                </div>
                <div className="pt-3 flex justify-center w-full">
                  <Link to="/book" className="w-full sm:w-auto">
                    <Button className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-7 py-5 rounded-xl shadow-md gap-2 justify-center text-sm sm:text-base">
                      <PlusCircle className="h-5 w-5 shrink-0" />
                      <span>{t("dash.bookNew")}</span>
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              {upcomingAppointments.map((apt) => (
                <div
                  key={apt.id}
                  className="rounded-2xl border border-border/80 p-5 sm:p-6 bg-card shadow-sm hover:border-primary/50 transition-all space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge className="bg-blue-50 text-blue-800 border border-blue-200/80 font-bold text-xs px-2.5 py-0.5">
                        Upcoming • Token {apt.code}
                      </Badge>
                      <Link to={`/appointments/${apt.id}`}>
                        <Button variant="outline" size="sm" className="font-bold text-xs h-8 gap-1 border-primary/30 text-primary hover:bg-primary/10">
                          <span>{t("common.viewDetails")}</span>
                          <ArrowRight className="h-3 w-3" />
                        </Button>
                      </Link>
                    </div>

                    <div>
                      <h3 className="font-bold text-base sm:text-lg text-foreground font-display">
                        {apt.doctor?.full_name || "Doctor"}
                      </h3>
                      <p className="text-xs sm:text-sm text-muted-foreground flex items-center gap-1.5 mt-0.5 min-w-0">
                        <Building2 className="h-3.5 w-3.5 text-primary shrink-0" />
                        <span className="truncate">{apt.hospital?.name} ({apt.hospital?.town})</span>
                      </p>
                    </div>

                    {apt.reason && (
                      <p className="text-xs text-foreground/80 bg-muted/40 p-2.5 rounded-xl border border-border/40 italic break-words">
                        "{apt.reason}"
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-foreground pt-3 border-t border-border/60">
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1.5 text-primary font-bold">
                        <CalendarIcon className="h-3.5 w-3.5 shrink-0" />
                        <span>{formatDate(apt.starts_at)}</span>
                      </span>
                      <span className="flex items-center gap-1.5 text-primary font-bold">
                        <Clock className="h-3.5 w-3.5 shrink-0" />
                        <span>{formatTime(apt.starts_at)}</span>
                      </span>
                    </div>
                    <span className="text-muted-foreground font-medium truncate">
                      Patient: <strong className="text-foreground">{apt.patient_name}</strong>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        {/* ========================================================================= */}
        {/* TAB 2: PAST VISITS & HISTORY */}
        {/* ========================================================================= */}
        <TabsContent value="past" className="space-y-4 focus-visible:outline-none">
          {pastAppointments.length === 0 ? (
            /* Perfectly Centered Empty State */
            <div className="w-full rounded-3xl border-2 border-dashed border-border/80 bg-card/60 p-8 sm:p-14 text-center flex flex-col items-center justify-center min-h-[360px] shadow-sm">
              <div className="max-w-md mx-auto flex flex-col items-center justify-center text-center space-y-4">
                <div className="flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-2xl bg-muted text-muted-foreground shadow-inner">
                  <Clock className="h-8 w-8 sm:h-10 sm:w-10 stroke-[2]" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl sm:text-2xl font-bold font-display text-foreground">
                    {t("dash.noPast")}
                  </h3>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    Your completed and visited doctor consultations will be logged here along with consultation dates and hospital records.
                  </p>
                </div>
                <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-3 w-full">
                  <Link to="/book" className="w-full sm:w-auto">
                    <Button className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-6 py-5 rounded-xl shadow-md gap-2 justify-center text-sm sm:text-base">
                      <PlusCircle className="h-5 w-5 shrink-0" />
                      <span>{t("dash.bookNew")}</span>
                    </Button>
                  </Link>
                  <Link to="/hospitals" className="w-full sm:w-auto">
                    <Button variant="outline" className="w-full sm:w-auto font-bold px-6 py-5 rounded-xl border-border gap-2 justify-center text-sm sm:text-base">
                      <Building2 className="h-4 w-4 text-primary shrink-0" />
                      <span>Browse Health Centres</span>
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              {pastAppointments.map((apt) => (
                <div
                  key={apt.id}
                  className="rounded-2xl border border-border/80 p-5 sm:p-6 bg-card/75 shadow-sm space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <Badge
                        variant="outline"
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 ${
                          apt.status === "completed"
                            ? "border-emerald-300 text-emerald-800 bg-emerald-50"
                            : "border-rose-300 text-rose-800 bg-rose-50"
                        }`}
                      >
                        {apt.status === "completed" ? t("status.completed") : t("status.cancelled")}
                      </Badge>

                      <Link to={`/appointments/${apt.id}`}>
                        <Button variant="ghost" size="sm" className="text-xs font-semibold h-7 px-2.5 text-muted-foreground hover:text-foreground">
                          {t("common.viewDetails")}
                        </Button>
                      </Link>
                    </div>

                    <div>
                      <h4 className="font-bold text-foreground text-base font-display">
                        {apt.doctor?.full_name || "Doctor"}
                      </h4>
                      <p className="text-xs sm:text-sm text-muted-foreground flex items-center gap-1.5 mt-0.5 min-w-0">
                        <Building2 className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                        <span className="truncate">{apt.hospital?.name} ({apt.hospital?.town})</span>
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-border/60 flex items-center justify-between text-xs text-muted-foreground gap-2">
                    <span>Visited on {formatDate(apt.starts_at)}</span>
                    <span className="truncate">Patient: <strong className="text-foreground">{apt.patient_name}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        {/* ========================================================================= */}
        {/* TAB 3: SAVED HOSPITALS & DOCTORS */}
        {/* ========================================================================= */}
        <TabsContent value="saved" className="space-y-6 focus-visible:outline-none">
          {totalSavedCount === 0 ? (
            /* Perfectly Centered Empty State */
            <div className="w-full rounded-3xl border-2 border-dashed border-border/80 bg-card/60 p-8 sm:p-14 text-center flex flex-col items-center justify-center min-h-[360px] shadow-sm">
              <div className="max-w-md mx-auto flex flex-col items-center justify-center text-center space-y-4">
                <div className="flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-2xl bg-rose-50 text-rose-500 shadow-inner">
                  <Heart className="h-8 w-8 sm:h-10 sm:w-10 stroke-[2] fill-rose-500/20" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl sm:text-2xl font-bold font-display text-foreground">
                    No Saved Health Centres or Doctors
                  </h3>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    {t("dash.noSaved")}
                  </p>
                </div>
                <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-3 w-full">
                  <Link to="/hospitals" className="w-full sm:w-auto">
                    <Button variant="outline" className="w-full sm:w-auto font-bold px-6 py-5 rounded-xl border-border gap-2 justify-center text-sm sm:text-base">
                      <Building2 className="h-4 w-4 text-primary shrink-0" />
                      <span>Browse Health Centres</span>
                    </Button>
                  </Link>
                  <Link to="/doctors" className="w-full sm:w-auto">
                    <Button variant="outline" className="w-full sm:w-auto font-bold px-6 py-5 rounded-xl border-border gap-2 justify-center text-sm sm:text-base">
                      <Stethoscope className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span>Browse Doctors</span>
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Saved Hospitals Section */}
              {savedHospitals.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-border/80 pb-2">
                    <h3 className="font-bold text-lg font-display text-foreground flex items-center gap-2">
                      <Building2 className="h-5 w-5 text-primary" />
                      <span>Saved Health Centres ({savedHospitals.length})</span>
                    </h3>
                    <Link to="/hospitals" className="text-xs font-semibold text-primary hover:underline">
                      Find more centres &rarr;
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                    {savedHospitals.map((h) => (
                      <HospitalCard key={h.id} hospital={h} />
                    ))}
                  </div>
                </div>
              )}

              {/* Saved Doctors Section */}
              {savedDoctors.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-border/80 pb-2">
                    <h3 className="font-bold text-lg font-display text-foreground flex items-center gap-2">
                      <Stethoscope className="h-5 w-5 text-emerald-600" />
                      <span>Saved Doctors ({savedDoctors.length})</span>
                    </h3>
                    <Link to="/doctors" className="text-xs font-semibold text-emerald-700 hover:underline">
                      Find more doctors &rarr;
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                    {savedDoctors.map((doc) => {
                      const hosp = hospitals.find((h) => h.id === doc.hospital_id);
                      return <DoctorCard key={doc.id} doctor={doc} hospital={hosp} />;
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
