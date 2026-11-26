import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  Stethoscope,
  Building2,
  Calendar,
  Clock,
  Heart,
  Award,
  Languages,
  ArrowLeft,
  Share2,
  MapPin,
  CheckCircle2,
  PhoneCall,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useTranslation, type TranslationKey } from "@/lib/i18n";
import { useLocation } from "@/lib/location-context";
import { useAuth } from "@/lib/auth-context";
import { dataService } from "@/lib/data-service";
import type { Doctor, Hospital } from "@/lib/sample-data";
import { toast } from "sonner";

export const Route = createFileRoute("/doctors/$id")({
  component: DoctorDetailPage,
});

function DoctorDetailPage() {
  const { id } = useParams({ from: "/doctors/$id" });
  const { t } = useTranslation();
  const { location, getDistanceTo } = useLocation();
  const { isDoctorSaved, toggleSaveDoctor } = useAuth();

  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [hospital, setHospital] = useState<Hospital | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    dataService.getDoctorById(id).then(async (doc) => {
      if (doc) {
        setDoctor(doc);
        const hosp = await dataService.getHospitalById(doc.hospital_id);
        setHospital(hosp || null);
      }
      setIsLoading(false);
    });
  }, [id]);

  if (isLoading) {
    return (
      <div className="container-page py-12">
        <div className="h-96 rounded-2xl bg-muted/60 animate-pulse border border-border" />
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="container-page py-16 text-center space-y-4">
        <h2 className="text-2xl font-bold font-display text-foreground">
          {t("doctor.notFound")}
        </h2>
        <Link to="/doctors">
          <Button variant="outline">{t("common.back")}</Button>
        </Link>
      </div>
    );
  }

  const isSaved = isDoctorSaved(doctor.id);
  const specKey = `spec.${doctor.specialization}` as TranslationKey;
  const specTitle = t(specKey) !== specKey ? t(specKey) : doctor.specialization;

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const todayIndex = new Date().getDay();
  const isAvailableToday = doctor.consultation_days.includes(todayIndex);

  const distance = hospital ? getDistanceTo(hospital.latitude, hospital.longitude) : 0;

  const handleShare = () => {
    if (typeof window !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to clipboard!");
    }
  };

  return (
    <div className="container-page py-8 space-y-8">
      {/* Back button & Actions */}
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/doctors"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t("doctors.title")}</span>
        </Link>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleShare}
            className="h-8 gap-1.5 text-xs font-semibold"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>Share</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => toggleSaveDoctor(doctor.id)}
            className={`h-8 gap-1.5 text-xs font-semibold ${isSaved ? "text-rose-600 border-rose-200 bg-rose-50" : ""}`}
          >
            <Heart className={`h-3.5 w-3.5 ${isSaved ? "fill-rose-600" : ""}`} />
            <span>{isSaved ? t("common.saved") : t("common.saveItem")}</span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Doctor Profile */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-card rounded-3xl border border-border p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row items-start gap-6">
              <div className="relative shrink-0">
                <img
                  src={doctor.photo_url || "/images/doctors/f1.webp"}
                  alt={doctor.full_name}
                  className="h-28 w-28 sm:h-36 sm:w-36 rounded-3xl object-cover border-2 border-border shadow-md"
                />
                {isAvailableToday && (
                  <span
                    className="absolute -bottom-2 -right-2 px-2.5 py-1 rounded-full bg-emerald-600 text-white text-[11px] font-bold shadow-sm"
                    title="Available today"
                  >
                    {t("doctor.status.today")}
                  </span>
                )}
              </div>

              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge className="bg-primary/10 text-primary font-bold text-xs hover:bg-primary/20">
                    {specTitle}
                  </Badge>
                  {doctor.fee === 0 ? (
                    <Badge className="bg-emerald-600 text-white font-bold text-xs">
                      {t("common.free")} Consultation
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="border-primary font-bold text-xs text-foreground">
                      {t("common.fee", { n: doctor.fee })} Fee
                    </Badge>
                  )}
                </div>

                <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground font-display">
                  {doctor.full_name}
                </h1>
                <p className="text-sm font-medium text-muted-foreground">{doctor.qualification}</p>

                <div className="pt-2 flex flex-wrap items-center gap-4 text-xs sm:text-sm text-muted-foreground">
                  <span className="flex items-center gap-1.5 font-medium text-foreground">
                    <Award className="h-4 w-4 text-primary" />
                    {t("doctor.experience", { n: doctor.experience_years })}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1.5">
                    <Languages className="h-4 w-4 text-primary" />
                    <span>{doctor.languages.join(", ")}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Bio */}
            <div className="pt-4 border-t border-border space-y-2">
              <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                About the Doctor
              </h3>
              <p className="text-sm sm:text-base text-foreground leading-relaxed">
                {doctor.bio}
              </p>
            </div>

            {/* Consulting Schedule */}
            <div className="pt-4 border-t border-border space-y-3">
              <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                {t("doctor.timings")}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-muted/50 border border-border/60 space-y-1">
                  <p className="text-xs text-muted-foreground font-semibold flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-primary" />
                    OPD Hours
                  </p>
                  <p className="text-base font-bold text-foreground">
                    {doctor.start_time} - {doctor.end_time}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {t("doctor.perPatient", { n: doctor.slot_minutes })}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-muted/50 border border-border/60 space-y-2">
                  <p className="text-xs text-muted-foreground font-semibold flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-primary" />
                    {t("doctor.days")}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {dayNames.map((name, idx) => {
                      const isWorking = doctor.consultation_days.includes(idx);
                      return (
                        <span
                          key={name}
                          className={`text-xs px-2 py-1 rounded-md font-bold ${
                            isWorking
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted text-muted-foreground line-through opacity-50"
                          }`}
                        >
                          {name}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Affiliated Hospital Card */}
          {hospital && (
            <div className="bg-card rounded-3xl border border-border p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-primary uppercase tracking-wider">
                  <Building2 className="h-4 w-4" />
                  <span>{t("doctor.worksAt")}</span>
                </div>
                <span className="text-xs font-semibold text-primary">
                  {t("common.kmAway", { n: distance })}
                </span>
              </div>

              <div>
                <Link to={`/hospitals/${hospital.id}`} className="hover:text-primary transition-colors">
                  <h3 className="text-xl font-bold font-display text-foreground">
                    {hospital.name}
                  </h3>
                </Link>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-1">
                  <MapPin className="h-3.5 w-3.5 text-primary shrink-0" />
                  <span>{hospital.address}, {hospital.town}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border/60 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {hospital.open_24x7 ? t("common.open24") : `${hospital.open_time} - ${hospital.close_time}`}
                </span>

                <Link to={`/hospitals/${hospital.id}`} className="font-bold text-primary hover:underline">
                  {t("common.viewDetails")} &rarr;
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Direct Booking Card */}
        <div className="lg:col-span-4">
          <div className="sticky top-24 bg-card rounded-3xl border-2 border-primary/30 p-6 shadow-lg space-y-6">
            <div className="space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-primary">
                Instant Appointment
              </span>
              <h2 className="text-xl font-extrabold font-display text-foreground">
                {t("doctor.book")}
              </h2>
              <p className="text-xs text-muted-foreground">
                Book a confirmed consultation slot before you travel to the clinic.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-primary/5 border border-primary/20 space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">{t("doctor.fee")}</span>
                <span className="font-extrabold text-foreground">
                  {doctor.fee === 0 ? t("common.free") : `₹${doctor.fee}`}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Consultation Time</span>
                <span className="font-semibold text-foreground">
                  {doctor.start_time} - {doctor.end_time}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Booking Fee</span>
                <span className="font-bold text-emerald-700">₹0 (Free via Sehat Saathi)</span>
              </div>
            </div>

            <Link
              to="/book"
              search={{ doctorId: doctor.id, hospitalId: doctor.hospital_id }}
              className="block"
            >
              <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold py-6 text-base rounded-xl shadow-md gap-2">
                <Calendar className="h-5 w-5" />
                <span>{t("doctor.book")}</span>
              </Button>
            </Link>

            <div className="space-y-2 text-xs text-muted-foreground pt-2">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Receive instant SMS / token ID for hospital counter</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Free rescheduling or cancellation anytime</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
