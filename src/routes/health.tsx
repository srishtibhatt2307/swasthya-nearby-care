import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  BookOpen,
  Thermometer,
  Baby,
  Syringe,
  Droplets,
  Sun,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Stethoscope,
  HeartPulse,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTranslation } from "@/lib/i18n";

export const Route = createFileRoute("/health")({
  component: HealthAwarenessPage,
});

function HealthAwarenessPage() {
  const { t } = useTranslation();

  return (
    <div className="container-page py-8 space-y-8 max-w-5xl">
      {/* Title & Introduction */}
      <div className="space-y-3">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 uppercase tracking-wider">
          <BookOpen className="h-4 w-4" />
          <span>{t("health.title")}</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-foreground font-display">
          {t("health.title")}
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground max-w-2xl">
          {t("health.subtitle")}
        </p>

        {/* Disclaimer banner */}
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
          <span>{t("health.disclaimer")}</span>
        </div>
      </div>

      {/* Health Topics Tabs */}
      <Tabs defaultValue="common" className="w-full space-y-6">
        <TabsList className="grid grid-cols-2 sm:grid-cols-4 w-full bg-muted/60 p-1">
          <TabsTrigger value="common" className="font-bold text-xs sm:text-sm">
            Common Diseases
          </TabsTrigger>
          <TabsTrigger value="maternal" className="font-bold text-xs sm:text-sm">
            Mother & Child
          </TabsTrigger>
          <TabsTrigger value="vaccine" className="font-bold text-xs sm:text-sm">
            Vaccination
          </TabsTrigger>
          <TabsTrigger value="hygiene" className="font-bold text-xs sm:text-sm">
            Hygiene & Water
          </TabsTrigger>
        </TabsList>

        {/* 1. COMMON DISEASES */}
        <TabsContent value="common" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Card 1: Fever, Malaria & Dengue */}
            <div className="bg-card rounded-2xl border border-border p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-rose-50 text-rose-700">
                  <Thermometer className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-bold text-lg font-display text-foreground">
                    Fever, Malaria & Dengue
                  </h3>
                  <p className="text-xs text-muted-foreground">High temperature and body aches</p>
                </div>
              </div>

              <div className="space-y-2 text-xs sm:text-sm">
                <div>
                  <strong className="text-foreground block">{t("health.symptoms")}:</strong>
                  <p className="text-muted-foreground">
                    High fever with chills/shivering, severe headache, muscle pain, nausea, sweating.
                  </p>
                </div>
                <div>
                  <strong className="text-foreground block">{t("health.prevention")}:</strong>
                  <p className="text-muted-foreground">
                    Sleep under mosquito nets, don't allow stagnant water near your home, wear full-sleeve clothes.
                  </p>
                </div>
                <div className="pt-2 border-t border-border">
                  <span className="font-bold text-rose-700 block">
                    {t("health.whenDoctor")}:
                  </span>
                  <p className="text-muted-foreground">
                    If fever lasts more than 2 days, person is drowsy, or vomiting frequently. Get a rapid blood slide test at your nearest PHC (free).
                  </p>
                </div>
              </div>
            </div>

            {/* Card 2: Diarrhoea & Dehydration */}
            <div className="bg-card rounded-2xl border border-border p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-sky-50 text-sky-700">
                  <Droplets className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-bold text-lg font-display text-foreground">
                    Diarrhoea & Vomiting
                  </h3>
                  <p className="text-xs text-muted-foreground">Water loss and stomach infections</p>
                </div>
              </div>

              <div className="space-y-2 text-xs sm:text-sm">
                <div>
                  <strong className="text-foreground block">{t("health.symptoms")}:</strong>
                  <p className="text-muted-foreground">
                    Frequent watery motions, stomach cramps, sunken eyes, dry mouth, extreme thirst.
                  </p>
                </div>
                <div>
                  <strong className="text-foreground block">{t("health.prevention")}:</strong>
                  <p className="text-muted-foreground">
                    Drink boiled or chlorinated water. Always give ORS (Oral Rehydration Solution) or salt-sugar solution with clean water immediately.
                  </p>
                </div>
                <div className="pt-2 border-t border-border">
                  <span className="font-bold text-rose-700 block">
                    {t("health.whenDoctor")}:
                  </span>
                  <p className="text-muted-foreground">
                    If child cannot drink fluids, blood in stool, or no urine passed for over 6 hours. Visit nearest health centre immediately.
                  </p>
                </div>
              </div>
            </div>

            {/* Card 3: Seasonal Cough & Respiratory */}
            <div className="bg-card rounded-2xl border border-border p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-amber-50 text-amber-700">
                  <Stethoscope className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-bold text-lg font-display text-foreground">
                    Cough, Cold & Pneumonia
                  </h3>
                  <p className="text-xs text-muted-foreground">Chest congestion and throat irritation</p>
                </div>
              </div>

              <div className="space-y-2 text-xs sm:text-sm">
                <div>
                  <strong className="text-foreground block">{t("health.symptoms")}:</strong>
                  <p className="text-muted-foreground">
                    Runny nose, persistent cough, fast breathing, chest drawing inward when breathing.
                  </p>
                </div>
                <div>
                  <strong className="text-foreground block">{t("health.prevention")}:</strong>
                  <p className="text-muted-foreground">
                    Cover mouth while coughing, drink warm water, avoid smoke from firewood inside closed rooms.
                  </p>
                </div>
                <div className="pt-2 border-t border-border">
                  <span className="font-bold text-rose-700 block">
                    {t("health.whenDoctor")}:
                  </span>
                  <p className="text-muted-foreground">
                    Fast breathing, chest retractions, or cough continuing more than 2 weeks (TB testing advised at government hospital).
                  </p>
                </div>
              </div>
            </div>

            {/* Card 4: Blood Pressure & Diabetes */}
            <div className="bg-card rounded-2xl border border-border p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-purple-50 text-purple-700">
                  <HeartPulse className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-bold text-lg font-display text-foreground">
                    Blood Pressure & Sugar
                  </h3>
                  <p className="text-xs text-muted-foreground">Chronic lifestyle health monitoring</p>
                </div>
              </div>

              <div className="space-y-2 text-xs sm:text-sm">
                <div>
                  <strong className="text-foreground block">{t("health.symptoms")}:</strong>
                  <p className="text-muted-foreground">
                    Dizziness, morning headache, frequent urination at night, unhealed wounds, blurring vision.
                  </p>
                </div>
                <div>
                  <strong className="text-foreground block">{t("health.prevention")}:</strong>
                  <p className="text-muted-foreground">
                    Reduce salt and oil in cooking, walk 30 minutes every day, do not skip prescribed daily medicines.
                  </p>
                </div>
                <div className="pt-2 border-t border-border">
                  <span className="font-bold text-rose-700 block">
                    Regular Checkups:
                  </span>
                  <p className="text-muted-foreground">
                    Every person above 30 should get free BP and sugar check-up once every 6 months at their local PHC or Sub-Centre.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </TabsContent>

        {/* 2. MATERNAL & CHILD HEALTH */}
        <TabsContent value="maternal" className="space-y-6">
          <div className="bg-card rounded-2xl border border-border p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-rose-50 text-rose-700">
                <Baby className="h-7 w-7" />
              </div>
              <div>
                <h3 className="font-bold text-xl font-display text-foreground">
                  Maternal & Newborn Care (गर्भवती एवं शिशु देखभाल)
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Safe pregnancy, healthy mother, and strong baby
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs sm:text-sm">
              <div className="p-4 rounded-xl bg-muted/50 border border-border/70 space-y-2">
                <strong className="text-primary font-bold block text-sm">
                  1. Early Registration
                </strong>
                <p className="text-muted-foreground">
                  Register pregnancy within the first 12 weeks with your village ASHA or ANM. Receive Mother and Child Protection (MCP) card.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-muted/50 border border-border/70 space-y-2">
                <strong className="text-primary font-bold block text-sm">
                  2. Four ANC Check-ups
                </strong>
                <p className="text-muted-foreground">
                  Complete at least 4 check-ups for BP, weight, haemoglobin and ultrasound. Take iron-folic acid tablets daily.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-muted/50 border border-border/70 space-y-2">
                <strong className="text-primary font-bold block text-sm">
                  3. Institutional Delivery
                </strong>
                <p className="text-muted-foreground">
                  Always deliver at a hospital or CHC. Call 102 (Mahtari Express) for free transport. Cash incentive provided under Janani Suraksha Yojana.
                </p>
              </div>
            </div>

            {/* Warning signs in pregnancy */}
            <div className="p-5 rounded-2xl bg-rose-50 border border-rose-200 space-y-2 text-xs sm:text-sm text-rose-950">
              <span className="font-extrabold text-rose-800 flex items-center gap-2 text-sm">
                <AlertTriangle className="h-4 w-4" />
                Emergency Warning Signs during Pregnancy (Go to Hospital Immediately)
              </span>
              <ul className="list-disc list-inside space-y-1 text-rose-900">
                <li>Vaginal bleeding or sudden water leakage</li>
                <li>Severe headache with blurred vision or fits</li>
                <li>High fever with chills</li>
                <li>Decreased or no baby movements</li>
              </ul>
            </div>
          </div>
        </TabsContent>

        {/* 3. VACCINATION AWARENESS */}
        <TabsContent value="vaccine" className="space-y-6">
          <div className="bg-card rounded-2xl border border-border p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-emerald-50 text-emerald-700">
                <Syringe className="h-7 w-7" />
              </div>
              <div>
                <h3 className="font-bold text-xl font-display text-foreground">
                  Childhood Vaccination Schedule (टीकाकरण समय सारणी)
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Vaccines protect your children from life-threatening diseases. All vaccines are free at government PHCs and Anganwadis.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/50 text-foreground font-bold">
                    <th className="p-3">Age of Child</th>
                    <th className="p-3">Vaccines Given</th>
                    <th className="p-3">Protects Against</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60 text-muted-foreground">
                  <tr>
                    <td className="p-3 font-semibold text-foreground">At Birth</td>
                    <td className="p-3">BCG, Hepatitis B, Oral Polio (OPV-0)</td>
                    <td className="p-3">TB, liver infection, polio paralysis</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-foreground">6 Weeks (1.5 Months)</td>
                    <td className="p-3">Pentavalent-1, Rotavirus-1, fIPV-1, PCV-1</td>
                    <td className="p-3">Diphtheria, whooping cough, tetanus, pneumonia, diarrhoea</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-foreground">10 Weeks (2.5 Months)</td>
                    <td className="p-3">Pentavalent-2, Rotavirus-2, OPV-2</td>
                    <td className="p-3">Strengthens immunity for the child</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-foreground">14 Weeks (3.5 Months)</td>
                    <td className="p-3">Pentavalent-3, Rotavirus-3, PCV-2, fIPV-2</td>
                    <td className="p-3">Completes primary infant immunization</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-foreground">9–12 Months</td>
                    <td className="p-3">Measles-Rubella (MR-1), Vitamin A, PCV Booster</td>
                    <td className="p-3">Measles fever, blindness prevention</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>

        {/* 4. HYGIENE & WATER */}
        <TabsContent value="hygiene" className="space-y-6">
          <div className="bg-card rounded-2xl border border-border p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-teal-50 text-teal-700">
                <Droplets className="h-7 w-7" />
              </div>
              <div>
                <h3 className="font-bold text-xl font-display text-foreground">
                  Clean Water, Hygiene & Sanitation (स्वच्छता एवं शुद्ध पेयजल)
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  80% of stomach illnesses in rural areas can be prevented with simple sanitation habits.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
              <div className="p-4 rounded-xl bg-muted/50 border border-border/70 space-y-2">
                <strong className="text-foreground font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Drinking Water Safety
                </strong>
                <p className="text-muted-foreground">
                  Store water in a covered vessel with a clean ladle or tap. Boil water for infants and elders. Use chlorine tablets during monsoon months.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-muted/50 border border-border/70 space-y-2">
                <strong className="text-foreground font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Handwashing with Soap
                </strong>
                <p className="text-muted-foreground">
                  Always wash hands with soap for 20 seconds before eating or cooking, and after using the toilet. Soap kills germs that plain water leaves behind.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-muted/50 border border-border/70 space-y-2">
                <strong className="text-foreground font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Safe Sanitation
                </strong>
                <p className="text-muted-foreground">
                  Always use the toilet and keep it clean. Open defecation spreads worms, cholera, and diarrhoea to water sources.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-muted/50 border border-border/70 space-y-2">
                <strong className="text-foreground font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Food Hygiene
                </strong>
                <p className="text-muted-foreground">
                  Keep cooked food covered from flies. Wash vegetables and fruits in clean water before cutting. Eat fresh meals.
                </p>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
