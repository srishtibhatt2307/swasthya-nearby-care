import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  PhoneCall,
  ShieldAlert,
  AlertTriangle,
  Building2,
  MapPin,
  Clock,
  Navigation,
  HeartPulse,
  Info,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/lib/i18n";
import { useLocation } from "@/lib/location-context";
import { dataService } from "@/lib/data-service";
import type { Hospital } from "@/lib/sample-data";

export const Route = createFileRoute("/emergency")({
  component: EmergencyPage,
});

function EmergencyPage() {
  const { t } = useTranslation();
  const { location, getDistanceTo } = useLocation();
  const [hospitals, setHospitals] = useState<Hospital[]>([]);

  useEffect(() => {
    dataService.getHospitals().then((list) => {
      // Filter hospitals with 24x7 emergency and sort by distance
      const emergencyList = list
        .filter((h) => h.open_24x7 && h.facilities.includes("emergency"))
        .sort(
          (a, b) =>
            getDistanceTo(a.latitude, a.longitude) -
            getDistanceTo(b.latitude, b.longitude)
        );
      setHospitals(emergencyList);
    });
  }, [location]);

  const emergencyNumbers = [
    {
      num: "108",
      title: "Sanjeevani Express 108 (Ambulance)",
      desc: t("em.n108"),
      color: "bg-red-600 hover:bg-red-700 text-white",
      isPrimary: true,
    },
    {
      num: "112",
      title: "All-In-One Emergency Helpline 112",
      desc: t("em.n112"),
      color: "bg-orange-600 hover:bg-orange-700 text-white",
      isPrimary: true,
    },
    {
      num: "102",
      title: "Mahtari Express 102 (Pregnancy Transport)",
      desc: t("em.n102"),
      color: "bg-emerald-700 hover:bg-emerald-800 text-white",
    },
    {
      num: "104",
      title: "Toll-Free Health Information & Advice",
      desc: t("em.n104"),
      color: "bg-sky-700 hover:bg-sky-800 text-white",
    },
    {
      num: "1098",
      title: "Childline (For Children in Distress)",
      desc: t("em.n1098"),
      color: "bg-purple-700 hover:bg-purple-800 text-white",
    },
    {
      num: "181",
      title: "Women's Helpline",
      desc: t("em.n181"),
      color: "bg-rose-700 hover:bg-rose-800 text-white",
    },
  ];

  return (
    <div className="container-page py-8 space-y-10 max-w-5xl">
      {/* Header and Honest Disclaimer */}
      <div className="rounded-3xl bg-emergency/10 border-2 border-emergency/30 p-6 sm:p-10 space-y-4 text-center sm:text-left">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <Badge className="bg-emergency text-white font-extrabold uppercase px-3 py-1 text-xs tracking-wider">
              Emergency Helplines
            </Badge>
            <h1 className="text-3xl sm:text-5xl font-black font-display text-emergency">
              {t("em.title")}
            </h1>
            <p className="text-base text-foreground font-medium max-w-xl">
              {t("em.subtitle")}
            </p>
          </div>

          <div className="shrink-0 flex items-center justify-center">
            <a href="tel:108">
              <Button className="bg-emergency hover:bg-emergency/90 text-white font-black text-xl px-8 py-7 rounded-2xl shadow-xl shadow-emergency/30 flex items-center gap-3">
                <PhoneCall className="h-6 w-6 stroke-[3]" />
                <span>Call 108 Now</span>
              </Button>
            </a>
          </div>
        </div>

        {/* Clear truthful disclaimer */}
        <div className="p-4 rounded-xl bg-card border border-border text-xs text-muted-foreground flex items-start gap-2.5">
          <Info className="h-4 w-4 text-primary shrink-0 mt-0.5" />
          <span>{t("em.disclaimer")}</span>
        </div>
      </div>

      {/* Grid of Helpline Call Cards */}
      <div className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-bold font-display text-foreground">
          Toll-Free Emergency Helpline Numbers (Call directly)
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {emergencyNumbers.map((em) => (
            <div
              key={em.num}
              className="bg-card rounded-2xl border border-border p-5 shadow-sm space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-black font-mono tracking-tight text-foreground">
                    {em.num}
                  </span>
                  <Badge variant="outline" className="font-semibold text-[10px] bg-muted">
                    Toll-Free
                  </Badge>
                </div>
                <h3 className="font-bold text-base text-foreground leading-snug">
                  {em.title}
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {em.desc}
                </p>
              </div>

              <a href={`tel:${em.num}`} className="block pt-2">
                <Button className={`w-full font-bold text-sm py-5 rounded-xl gap-2 shadow-sm ${em.color}`}>
                  <PhoneCall className="h-4 w-4" />
                  <span>{t("em.callNow", { n: em.num })}</span>
                </Button>
              </a>
            </div>
          ))}
        </div>
      </div>

      {/* Nearest 24x7 Emergency Hospitals */}
      <div className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold font-display text-foreground flex items-center gap-2">
            <Building2 className="h-5 w-5 text-emergency" />
            <span>{t("em.nearby")}</span>
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground">
            {t("em.nearbySub")} {t("location.near", { place: location.name })}.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {hospitals.map((hosp) => {
            const distance = getDistanceTo(hosp.latitude, hosp.longitude);
            const callNumber = hosp.emergency_phone || hosp.phone;
            const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${hosp.latitude},${hosp.longitude}`;

            return (
              <div
                key={hosp.id}
                className="bg-card rounded-2xl border border-emergency/30 p-5 shadow-sm space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Badge className="bg-emergency text-white font-bold text-[10px] mb-1">
                      24x7 Casualty & Emergency
                    </Badge>
                    <h3 className="font-bold text-lg text-foreground font-display">
                      {hosp.name}
                    </h3>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-1">
                      <MapPin className="h-3.5 w-3.5 text-primary shrink-0" />
                      <span className="font-bold text-primary">{distance} km away</span>
                      <span>•</span>
                      <span className="truncate">{hosp.town}, {hosp.district}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-muted-foreground pt-1">
                  {hosp.beds && <span>{hosp.beds} Beds</span>}
                  {hosp.facilities.includes("ambulance") && (
                    <Badge variant="outline" className="text-[10px] border-emerald-400 text-emerald-800 bg-emerald-50">
                      Ambulance Available
                    </Badge>
                  )}
                  {hosp.facilities.includes("blood_bank") && (
                    <Badge variant="outline" className="text-[10px] border-rose-400 text-rose-800 bg-rose-50">
                      Blood Bank
                    </Badge>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-border">
                  {callNumber && (
                    <a href={`tel:${callNumber}`} className="flex-1">
                      <Button className="w-full bg-emergency hover:bg-emergency/90 text-white font-bold text-xs h-9 gap-1.5">
                        <PhoneCall className="h-3.5 w-3.5" />
                        <span>Call Casualty: {callNumber}</span>
                      </Button>
                    </a>
                  )}

                  <a href={googleMapsUrl} target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" size="sm" className="h-9 gap-1 font-semibold text-xs">
                      <Navigation className="h-3.5 w-3.5" />
                      <span>{t("common.directions")}</span>
                    </Button>
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Practical First Aid Tips While Waiting */}
      <div className="rounded-3xl bg-card border border-border p-6 sm:p-8 space-y-4 shadow-sm">
        <h2 className="text-xl font-bold font-display text-foreground flex items-center gap-2">
          <HeartPulse className="h-5 w-5 text-primary" />
          <span>{t("em.tips.title")}</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm text-foreground">
          <div className="p-4 rounded-xl bg-muted/50 border border-border/70 space-y-1">
            <strong className="block text-primary">1. Stay Calm & Safe Position</strong>
            <p className="text-muted-foreground">{t("em.tip1")}</p>
          </div>

          <div className="p-4 rounded-xl bg-muted/50 border border-border/70 space-y-1">
            <strong className="block text-primary">2. In Case of Bleeding</strong>
            <p className="text-muted-foreground">{t("em.tip2")}</p>
          </div>

          <div className="p-4 rounded-xl bg-muted/50 border border-border/70 space-y-1">
            <strong className="block text-primary">3. Unconscious Person</strong>
            <p className="text-muted-foreground">{t("em.tip3")}</p>
          </div>

          <div className="p-4 rounded-xl bg-muted/50 border border-border/70 space-y-1">
            <strong className="block text-primary">4. Snake Bite Precautions</strong>
            <p className="text-muted-foreground">{t("em.tip4")}</p>
          </div>
        </div>

        <p className="text-xs text-muted-foreground pt-2">
          {t("em.tip5")}
        </p>
      </div>
    </div>
  );
}
