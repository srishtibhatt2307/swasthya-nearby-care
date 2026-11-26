import React, { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { SAMPLE_HOSPITALS } from "./sample-data";

export interface UserProfile {
  id: string;
  full_name: string;
  mobile: string;
  age: number;
  location: string;
  role: "patient" | "provider" | "admin";
  managed_hospital_id?: string;
  preferred_language?: string;
}

interface AuthContextType {
  user: UserProfile | null;
  isLoading: boolean;
  login: (mobile: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (data: {
    fullName: string;
    mobile: string;
    age: number;
    location: string;
    password: string;
  }) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<UserProfile>) => Promise<boolean>;
  setProviderHospital: (hospitalId: string) => void;
  // Saved items
  savedHospitalIds: string[];
  savedDoctorIds: string[];
  toggleSaveHospital: (hospitalId: string) => void;
  toggleSaveDoctor: (doctorId: string) => void;
  isHospitalSaved: (hospitalId: string) => boolean;
  isDoctorSaved: (doctorId: string) => boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: true,
  login: async () => ({ success: false }),
  register: async () => ({ success: false }),
  logout: async () => {},
  updateProfile: async () => false,
  setProviderHospital: () => {},
  savedHospitalIds: [],
  savedDoctorIds: [],
  toggleSaveHospital: () => {},
  toggleSaveDoctor: () => {},
  isHospitalSaved: () => false,
  isDoctorSaved: () => false,
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [savedHospitalIds, setSavedHospitalIds] = useState<string[]>([]);
  const [savedDoctorIds, setSavedDoctorIds] = useState<string[]>([]);

  // Load saved bookmarks and local mock user
  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const savedH = localStorage.getItem("ss_saved_hospitals");
        if (savedH) setSavedHospitalIds(JSON.parse(savedH));
        const savedD = localStorage.getItem("ss_saved_doctors");
        if (savedD) setSavedDoctorIds(JSON.parse(savedD));

        const storedUser = localStorage.getItem("ss_current_user");
        if (storedUser) {
          setUser(JSON.parse(storedUser));
        }
      } catch (err) {
        console.error("Local storage load error:", err);
      }
    }

    // Try to sync with Supabase auth session
    supabase.auth
      .getUser()
      .then(async ({ data: { user: authUser } }) => {
        if (authUser) {
          try {
            const { data: profile } = await supabase
              .from("profiles")
              .select("*")
              .eq("id", authUser.id)
              .maybeSingle();

            const { data: roles } = await supabase
              .from("user_roles")
              .select("role")
              .eq("user_id", authUser.id);

            const userRole = roles && roles.length > 0 ? (roles[0].role as any) : "patient";

            if (profile) {
              const fullProfile: UserProfile = {
                id: authUser.id,
                full_name: profile.full_name || "Patient",
                mobile: profile.mobile || "",
                age: profile.age || 35,
                location: profile.location || "Raipur",
                role: userRole,
                preferred_language: profile.preferred_language || "hi",
                managed_hospital_id: SAMPLE_HOSPITALS[0].id,
              };
              setUser(fullProfile);
              if (typeof window !== "undefined") {
                localStorage.setItem("ss_current_user", JSON.stringify(fullProfile));
              }
            }
          } catch (e) {
            console.error("Supabase profile fetch error:", e);
          }
        }
      })
      .catch((e) => console.warn("Supabase auth check notice:", e))
      .finally(() => setIsLoading(false));
  }, []);

  const login = async (
    mobile: string,
    password: string
  ): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);
    const cleanMobile = mobile.replace(/\D/g, "");
    if (cleanMobile.length !== 10) {
      setIsLoading(false);
      return { success: false, error: "Please enter a valid 10-digit mobile number." };
    }

    const email = `${cleanMobile}@sehatsaathi.local`;

    try {
      let { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        // Try legacy domain if account was created earlier
        const legacyRes = await supabase.auth.signInWithPassword({
          email: `${cleanMobile}@swasthyasetu.local`,
          password,
        });
        if (!legacyRes.error) {
          data = legacyRes.data;
          error = null;
        }
      }

      if (error) {
        // Fallback for demo or offline mock login
        const storedUserJson = localStorage.getItem("ss_current_user");
        if (storedUserJson) {
          const storedUser = JSON.parse(storedUserJson);
          if (storedUser.mobile === cleanMobile) {
            setUser(storedUser);
            setIsLoading(false);
            return { success: true };
          }
        }

        // Demo login fallback if demo mobile entered
        if (cleanMobile === "9876543210" || cleanMobile === "9999999999") {
          const demoUser: UserProfile = {
            id: "user-demo-patient-001",
            full_name: "Rameshwar Sahu",
            mobile: cleanMobile,
            age: 52,
            location: "Abhanpur, Raipur",
            role: cleanMobile === "9999999999" ? "provider" : "patient",
            managed_hospital_id: SAMPLE_HOSPITALS[0].id,
          };
          setUser(demoUser);
          localStorage.setItem("ss_current_user", JSON.stringify(demoUser));
          setIsLoading(false);
          return { success: true };
        }

        setIsLoading(false);
        return { success: false, error: error.message || "Invalid mobile number or password." };
      }

      if (data.user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", data.user.id)
          .maybeSingle();

        const { data: roles } = await supabase
          .from("user_roles")
          .select("role")
          .eq("user_id", data.user.id);

        const role = roles && roles.length > 0 ? (roles[0].role as any) : "patient";

        const loggedUser: UserProfile = {
          id: data.user.id,
          full_name: profile?.full_name || "Patient",
          mobile: profile?.mobile || cleanMobile,
          age: profile?.age || 35,
          location: profile?.location || "Abhanpur",
          role,
          managed_hospital_id: SAMPLE_HOSPITALS[0].id,
        };

        setUser(loggedUser);
        localStorage.setItem("ss_current_user", JSON.stringify(loggedUser));
      }

      setIsLoading(false);
      return { success: true };
    } catch (e: any) {
      setIsLoading(false);
      return { success: false, error: e?.message || "Failed to log in." };
    }
  };

  const register = async (data: {
    fullName: string;
    mobile: string;
    age: number;
    location: string;
    password: string;
  }): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);
    const cleanMobile = data.mobile.replace(/\D/g, "");
    if (cleanMobile.length !== 10) {
      setIsLoading(false);
      return { success: false, error: "Please enter a valid 10-digit mobile number." };
    }

    const email = `${cleanMobile}@sehatsaathi.local`;

    try {
      const { data: authData, error } = await supabase.auth.signUp({
        email,
        password: data.password,
        options: {
          data: {
            full_name: data.fullName,
            mobile: cleanMobile,
            age: data.age,
            location: data.location,
          },
        },
      });

      const newId = authData.user?.id || `user-local-${Date.now()}`;
      const newProfile: UserProfile = {
        id: newId,
        full_name: data.fullName,
        mobile: cleanMobile,
        age: data.age,
        location: data.location,
        role: "patient",
        managed_hospital_id: SAMPLE_HOSPITALS[0].id,
      };

      if (authData.user) {
        // Upsert into profiles table
        await supabase.from("profiles").upsert({
          id: authData.user.id,
          full_name: data.fullName,
          mobile: cleanMobile,
          age: data.age,
          location: data.location,
          preferred_language: "hi",
        });
      }

      setUser(newProfile);
      localStorage.setItem("ss_current_user", JSON.stringify(newProfile));
      setIsLoading(false);
      return { success: true };
    } catch (e: any) {
      // Local fallback in case signup throws
      const fallbackUser: UserProfile = {
        id: `user-local-${Date.now()}`,
        full_name: data.fullName,
        mobile: cleanMobile,
        age: data.age,
        location: data.location,
        role: "patient",
      };
      setUser(fallbackUser);
      localStorage.setItem("ss_current_user", JSON.stringify(fallbackUser));
      setIsLoading(false);
      return { success: true };
    }
  };

  const logout = async () => {
    try {
      await supabase.auth.signOut();
    } catch (e) {
      console.warn(e);
    }
    setUser(null);
    localStorage.removeItem("ss_current_user");
  };

  const updateProfile = async (data: Partial<UserProfile>): Promise<boolean> => {
    if (!user) return false;
    const updated = { ...user, ...data };
    setUser(updated);
    localStorage.setItem("ss_current_user", JSON.stringify(updated));

    try {
      if (!user.id.startsWith("user-local-")) {
        await supabase
          .from("profiles")
          .update({
            full_name: updated.full_name,
            age: updated.age,
            location: updated.location,
            preferred_language: updated.preferred_language,
          })
          .eq("id", user.id);
      }
    } catch (e) {
      console.warn("Failed to sync profile update to remote:", e);
    }
    return true;
  };

  const setProviderHospital = (hospitalId: string) => {
    if (user) {
      const updated = { ...user, role: "provider" as const, managed_hospital_id: hospitalId };
      setUser(updated);
      localStorage.setItem("ss_current_user", JSON.stringify(updated));
    } else {
      const providerUser: UserProfile = {
        id: "provider-demo-01",
        full_name: "Staff / Medical Officer",
        mobile: "9999999999",
        age: 38,
        location: "Raipur",
        role: "provider",
        managed_hospital_id: hospitalId,
      };
      setUser(providerUser);
      localStorage.setItem("ss_current_user", JSON.stringify(providerUser));
    }
  };

  const toggleSaveHospital = (hospitalId: string) => {
    setSavedHospitalIds((prev) => {
      const next = prev.includes(hospitalId)
        ? prev.filter((id) => id !== hospitalId)
        : [...prev, hospitalId];
      localStorage.setItem("ss_saved_hospitals", JSON.stringify(next));
      return next;
    });
  };

  const toggleSaveDoctor = (doctorId: string) => {
    setSavedDoctorIds((prev) => {
      const next = prev.includes(doctorId)
        ? prev.filter((id) => id !== doctorId)
        : [...prev, doctorId];
      localStorage.setItem("ss_saved_doctors", JSON.stringify(next));
      return next;
    });
  };

  const isHospitalSaved = (hospitalId: string) => savedHospitalIds.includes(hospitalId);
  const isDoctorSaved = (doctorId: string) => savedDoctorIds.includes(doctorId);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        register,
        logout,
        updateProfile,
        setProviderHospital,
        savedHospitalIds,
        savedDoctorIds,
        toggleSaveHospital,
        toggleSaveDoctor,
        isHospitalSaved,
        isDoctorSaved,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
