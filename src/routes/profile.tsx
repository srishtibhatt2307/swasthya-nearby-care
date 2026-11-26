import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  User,
  Phone,
  MapPin,
  Calendar,
  Globe,
  Save,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTranslation, type Language } from "@/lib/i18n";
import { useAuth } from "@/lib/auth-context";
import { toast } from "sonner";

export const Route = createFileRoute("/profile")({
  component: ProfilePage,
});

function ProfilePage() {
  const { t, language, setLanguage } = useTranslation();
  const { user, updateProfile } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.full_name || "");
  const [age, setAge] = useState(user?.age ? String(user.age) : "35");
  const [location, setLocation] = useState(user?.location || "Abhanpur, Raipur");
  const [prefLang, setPrefLang] = useState<Language>(language);
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      toast.error(t("v.name"));
      return;
    }
    const ageNum = parseInt(age, 10);
    if (isNaN(ageNum) || ageNum <= 0 || ageNum > 120) {
      toast.error(t("v.age"));
      return;
    }

    setIsSaving(true);
    await updateProfile({
      full_name: fullName.trim(),
      age: ageNum,
      location: location.trim(),
      preferred_language: prefLang,
    });
    setLanguage(prefLang);
    setIsSaving(false);
    toast.success(t("profile.saved"));
  };

  return (
    <div className="container-page py-8 space-y-6 max-w-2xl">
      <Link
        to="/dashboard"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>{t("nav.dashboard")}</span>
      </Link>

      <div className="bg-card rounded-3xl border border-border p-6 sm:p-8 shadow-sm space-y-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold font-display text-foreground">
            {t("profile.title")}
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            {t("profile.subtitle")}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          {/* Full Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-foreground">
              {t("auth.fullName")} *
            </label>
            <div className="relative">
              <User className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
              <Input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="pl-10 py-5 text-base"
              />
            </div>
          </div>

          {/* Mobile (Read-only notice) */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-foreground">
              {t("auth.mobile")}
            </label>
            <div className="relative">
              <Phone className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
              <Input
                disabled
                value={user?.mobile || "Not set"}
                className="pl-10 py-5 text-base bg-muted/60"
              />
            </div>
            <p className="text-[11px] text-muted-foreground">
              {t("profile.mobileNote")}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Age */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-foreground">
                {t("auth.age")} *
              </label>
              <Input
                required
                type="number"
                min={1}
                max={120}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="py-5 text-base"
              />
            </div>

            {/* Language */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-foreground">
                {t("profile.language")}
              </label>
              <Select value={prefLang} onValueChange={(v) => setPrefLang(v as any)}>
                <SelectTrigger className="w-full h-[46px] text-base">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="hi">हिन्दी (Hindi)</SelectItem>
                  <SelectItem value="cg">छत्तीसगढ़ी (Chhattisgarhi)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Village / Town */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-foreground">
              {t("auth.location")} *
            </label>
            <div className="relative">
              <MapPin className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
              <Input
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Abhanpur, Raipur"
                className="pl-10 py-5 text-base"
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <Button
              type="submit"
              disabled={isSaving}
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-8 py-5 rounded-xl shadow-md gap-2"
            >
              <Save className="h-4 w-4" />
              <span>{isSaving ? t("common.saving") : t("common.save")}</span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
