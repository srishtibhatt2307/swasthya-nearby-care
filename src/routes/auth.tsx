import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import {
  HeartPulse,
  Lock,
  Phone,
  User,
  MapPin,
  Calendar,
  ShieldCheck,
  Eye,
  EyeOff,
  Building2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTranslation } from "@/lib/i18n";
import { useAuth } from "@/lib/auth-context";
import { toast } from "sonner";

export const Route = createFileRoute("/auth")({
  component: AuthPage,
});

function AuthPage() {
  const { t } = useTranslation();
  const { user, login, register, setProviderHospital } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<"login" | "register">("login");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Login form
  const [loginMobile, setLoginMobile] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Register form
  const [regName, setRegName] = useState("");
  const [regMobile, setRegMobile] = useState("");
  const [regAge, setRegAge] = useState("");
  const [regLocation, setRegLocation] = useState("");
  const [regPassword, setRegPassword] = useState("");

  if (user) {
    // If already logged in, redirect to dashboard
    navigate({ to: "/dashboard" });
    return null;
  }

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const res = await login(loginMobile, loginPassword);
    setIsSubmitting(false);

    if (res.success) {
      toast.success(t("auth.welcome", { name: "Patient" }));
      navigate({ to: "/dashboard" });
    } else {
      toast.error(res.error || t("auth.invalid"));
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (regName.trim().length < 2) {
      toast.error(t("v.name"));
      return;
    }
    const cleanMobile = regMobile.replace(/\D/g, "");
    if (cleanMobile.length !== 10) {
      toast.error(t("v.mobile"));
      return;
    }
    const ageNum = parseInt(regAge, 10);
    if (isNaN(ageNum) || ageNum <= 0 || ageNum > 120) {
      toast.error(t("v.age"));
      return;
    }
    if (!regLocation.trim()) {
      toast.error(t("v.location"));
      return;
    }
    if (regPassword.length < 6) {
      toast.error(t("v.password"));
      return;
    }

    setIsSubmitting(true);
    const res = await register({
      fullName: regName.trim(),
      mobile: cleanMobile,
      age: ageNum,
      location: regLocation.trim(),
      password: regPassword,
    });
    setIsSubmitting(false);

    if (res.success) {
      toast.success(t("auth.welcome", { name: regName.trim() }));
      navigate({ to: "/dashboard" });
    } else {
      toast.error(res.error || "Failed to create account.");
    }
  };

  const fillDemoPatient = () => {
    setLoginMobile("9876543210");
    setLoginPassword("demo123");
    toast.info("Demo patient credentials entered!");
  };

  const fillDemoProvider = () => {
    setLoginMobile("9999999999");
    setLoginPassword("demo123");
    toast.info("Demo hospital staff credentials entered!");
  };

  return (
    <div className="container-page py-12 flex items-center justify-center min-h-[75vh]">
      <div className="w-full max-w-md space-y-6">
        {/* Brand header */}
        <div className="text-center space-y-2">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-emerald-600 text-white mx-auto shadow-md shadow-primary/20">
            <HeartPulse className="h-7 w-7" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground font-display">
            {t("app.name")}
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            {t("app.tagline")}
          </p>
        </div>

        {/* Tab card */}
        <div className="bg-card rounded-3xl border border-border p-6 sm:p-8 shadow-sm">
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="w-full">
            <TabsList className="grid grid-cols-2 w-full mb-6">
              <TabsTrigger value="login" className="font-bold text-sm">
                {t("auth.loginTab")}
              </TabsTrigger>
              <TabsTrigger value="register" className="font-bold text-sm">
                {t("auth.registerTab")}
              </TabsTrigger>
            </TabsList>

            {/* LOGIN FORM */}
            <TabsContent value="login" className="space-y-4">
              <div className="space-y-1">
                <h2 className="text-xl font-bold font-display text-foreground">
                  {t("auth.loginTitle")}
                </h2>
                <p className="text-xs text-muted-foreground">
                  {t("auth.loginSubtitle")}
                </p>
              </div>

              <form onSubmit={handleLoginSubmit} className="space-y-4 pt-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-foreground">
                    {t("auth.mobile")}
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      required
                      type="tel"
                      maxLength={10}
                      value={loginMobile}
                      onChange={(e) => setLoginMobile(e.target.value)}
                      placeholder={t("auth.mobileHint")}
                      className="pl-10 py-5 text-base"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-foreground">
                    {t("auth.password")}
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      required
                      type={showPassword ? "text" : "password"}
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder={t("auth.passwordHint")}
                      className="pl-10 pr-10 py-5 text-base"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3.5 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold py-6 text-base rounded-xl shadow-md"
                >
                  {isSubmitting ? t("common.loading") : t("auth.loginBtn")}
                </Button>
              </form>

              {/* Demo 1-click fill pills */}
              <div className="pt-4 border-t border-border/60 space-y-2">
                <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider text-center">
                  Quick Demo Accounts
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={fillDemoPatient}
                    className="text-xs font-semibold h-8"
                  >
                    <User className="h-3 w-3 mr-1 text-primary" />
                    Demo Patient
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={fillDemoProvider}
                    className="text-xs font-semibold h-8"
                  >
                    <Building2 className="h-3 w-3 mr-1 text-emerald-600" />
                    Demo Staff
                  </Button>
                </div>
              </div>
            </TabsContent>

            {/* REGISTER FORM */}
            <TabsContent value="register" className="space-y-4">
              <div className="space-y-1">
                <h2 className="text-xl font-bold font-display text-foreground">
                  {t("auth.registerTitle")}
                </h2>
                <p className="text-xs text-muted-foreground">
                  {t("auth.registerSubtitle")}
                </p>
              </div>

              <form onSubmit={handleRegisterSubmit} className="space-y-3 pt-2">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-foreground">
                    {t("auth.fullName")} *
                  </label>
                  <Input
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="e.g. Rameshwar Sahu"
                    className="py-4 text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-foreground">
                      {t("auth.mobile")} *
                    </label>
                    <Input
                      required
                      type="tel"
                      maxLength={10}
                      value={regMobile}
                      onChange={(e) => setRegMobile(e.target.value)}
                      placeholder="10 digits"
                      className="py-4 text-sm"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-foreground">
                      {t("auth.age")} *
                    </label>
                    <Input
                      required
                      type="number"
                      min={1}
                      max={120}
                      value={regAge}
                      onChange={(e) => setRegAge(e.target.value)}
                      placeholder="e.g. 52"
                      className="py-4 text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-foreground">
                    {t("auth.location")} *
                  </label>
                  <Input
                    required
                    value={regLocation}
                    onChange={(e) => setRegLocation(e.target.value)}
                    placeholder={t("auth.locationPh")}
                    className="py-4 text-sm"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-foreground">
                    {t("auth.password")} *
                  </label>
                  <div className="relative">
                    <Input
                      required
                      type={showPassword ? "text" : "password"}
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder={t("auth.passwordHint")}
                      className="py-4 pr-10 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold py-6 text-base rounded-xl shadow-md mt-2"
                >
                  {isSubmitting ? t("common.loading") : t("auth.registerBtn")}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </div>

        {/* Security and privacy notice */}
        <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground text-center">
          <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>{t("auth.privacy")}</span>
        </div>
      </div>
    </div>
  );
}
