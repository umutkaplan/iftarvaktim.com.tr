import { useState, useCallback, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchStates, fetchDistricts, fetchDailyPrayerTimes, fetchWeeklyPrayerTimes, formatStateName, formatDistrictName, type ApiDistrict } from "@/lib/api";
import { apiEntryToDailyTimes, formatDateTurkish, getRamazanCountdown } from "@/lib/prayer-times";
import { detectLocation, matchCityToState, normalizeLocationName } from "@/lib/geolocation";
import { ThemeToggle } from "@/components/ThemeToggle";
import { CitySelect } from "@/components/CitySelect";
import { Countdown } from "@/components/Countdown";
import { SahurIftarCards, DailyPrayerCards } from "@/components/PrayerCards";
import { WeeklyTable } from "@/components/WeeklyTable";
import { BayramNamaziCard } from "@/components/BayramNamaziCard";
import { HadithCard } from "@/components/HadithCard";
import { ShareButton } from "@/components/ShareButton";
import { RamazanCalendar } from "@/components/RamazanCalendar";
import { RecipesSection } from "@/components/RecipesSection";
import { RestaurantsSection } from "@/components/RestaurantsSection";
import { DonationBanner } from "@/components/DonationBanner";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Moon } from "lucide-react";
import { toast } from "@/hooks/use-toast";

// Default: İstanbul (539) -> İstanbul merkez (9541)
const DEFAULT_STATE_ID = "539";
const LOCATION_CONSENT_KEY = "location_consent_v1";
const LOCATION_AUTO_RESOLVED_KEY = "location_auto_resolved_v1";

type ConsentRequestSource = "auto" | "manual";

function getSavedLocation() {
  try {
    const stateId = localStorage.getItem("selectedStateId") || "";
    const districtId = localStorage.getItem("selectedDistrictId") || "";
    return { stateId, districtId };
  } catch {
    return { stateId: "", districtId: "" };
  }
}

function getLocationConsent(): boolean {
  try {
    return localStorage.getItem(LOCATION_CONSENT_KEY) === "granted";
  } catch {
    return false;
  }
}

function getAutoLocationResolved(): boolean {
  try {
    return localStorage.getItem(LOCATION_AUTO_RESOLVED_KEY) === "done";
  } catch {
    return false;
  }
}

function findDistrictByName(
  districtName: string,
  districts: ApiDistrict[]
): ApiDistrict | null {
  const normalized = normalizeLocationName(districtName);
  if (!normalized) return null;

  for (const district of districts) {
    if (normalizeLocationName(district.name) === normalized) return district;
    if (normalizeLocationName(district.name_en) === normalized) return district;
  }

  for (const district of districts) {
    if (normalizeLocationName(district.name).includes(normalized)) return district;
    if (normalized.includes(normalizeLocationName(district.name))) return district;
  }

  return null;
}

function findDefaultDistrict(
  districts: ApiDistrict[],
  stateName?: string,
  stateNameEn?: string
): ApiDistrict | null {
  const normalizedStateName = stateName ? normalizeLocationName(stateName) : "";
  const normalizedStateNameEn = stateNameEn
    ? normalizeLocationName(stateNameEn)
    : "";

  if (normalizedStateName || normalizedStateNameEn) {
    const exactStateDistrict = districts.find((district) => {
      const normalizedDistrictName = normalizeLocationName(district.name);
      const normalizedDistrictNameEn = normalizeLocationName(district.name_en);
      return (
        (normalizedStateName &&
          (normalizedDistrictName === normalizedStateName ||
            normalizedDistrictNameEn === normalizedStateName)) ||
        (normalizedStateNameEn &&
          (normalizedDistrictName === normalizedStateNameEn ||
            normalizedDistrictNameEn === normalizedStateNameEn))
      );
    });

    if (exactStateDistrict) return exactStateDistrict;
  }

  const merkezDistrict =
    districts.find((district) =>
      normalizeLocationName(district.name).includes("merkez")
    ) ||
    districts.find((district) =>
      normalizeLocationName(district.name_en).includes("merkez")
    );

  return merkezDistrict || districts[0] || null;
}

const Index = () => {
  const saved = getSavedLocation();
  const [selectedStateId, setSelectedStateId] = useState(saved.stateId);
  const [selectedDistrictId, setSelectedDistrictId] = useState(saved.districtId);
  const [isDetecting, setIsDetecting] = useState(false);
  const [pendingDetectedDistrictName, setPendingDetectedDistrictName] = useState("");
  const [hasLocationConsent, setHasLocationConsent] = useState(getLocationConsent);
  const [hasAutoLocationResolved, setHasAutoLocationResolved] = useState(
    getAutoLocationResolved
  );
  const [showLocationConsentDialog, setShowLocationConsentDialog] = useState(false);
  const [consentRequestSource, setConsentRequestSource] = useState<ConsentRequestSource>("auto");
  const autoDetectDone = useRef(false);

  const today = new Date();
  const ramazan = getRamazanCountdown();

  // Fetch states
  const { data: states = [], isLoading: isLoadingStates } = useQuery({
    queryKey: ["states"],
    queryFn: fetchStates,
    staleTime: Infinity,
  });

  // Fetch districts for selected state
  const { data: districts = [], isLoading: isLoadingDistricts } = useQuery({
    queryKey: ["districts", selectedStateId],
    queryFn: () => fetchDistricts(selectedStateId),
    staleTime: Infinity,
    enabled: !!selectedStateId,
  });

  // Fetch daily prayer times
  const { data: dailyEntry, isLoading: isLoadingDaily } = useQuery({
    queryKey: ["daily-prayer", selectedDistrictId],
    queryFn: () => fetchDailyPrayerTimes(selectedDistrictId),
    staleTime: 1000 * 60 * 60,
    enabled: !!selectedDistrictId,
  });

  // Fetch weekly prayer times
  const { data: weeklyEntries = [], isLoading: isLoadingWeekly } = useQuery({
    queryKey: ["weekly-prayer", selectedDistrictId],
    queryFn: () => fetchWeeklyPrayerTimes(selectedDistrictId),
    staleTime: 1000 * 60 * 60,
    enabled: !!selectedDistrictId,
  });

  const handleDetectLocation = useCallback(async (
    silent = false,
    preferBrowser = false,
    markAutoResolved = false
  ) => {
    if (states.length === 0) return;
    setIsDetecting(true);

    try {
      const detected = await detectLocation({
        preferBrowser,
        allowIpFallback: !preferBrowser,
      });
      const cityName = detected.cityName;

      if (cityName) {
        const matched = matchCityToState(cityName, states);
        if (matched) {
          setSelectedStateId(matched._id);
          localStorage.setItem("selectedStateId", matched._id);
          setSelectedDistrictId("");
          localStorage.removeItem("selectedDistrictId");
          setPendingDetectedDistrictName(detected.districtName || "");

          if (!silent) {
            toast({
              title: "Konum algılandı",
              description: `${formatStateName(matched.name)} olarak ayarlandı.`,
            });
          }
          return;
        }
      }

      // User explicitly asked for browser location; do not silently fallback to IP-based city.
      if (preferBrowser && !silent) {
        toast({
          title: "Konum alınamadı",
          description: "Tarayıcı konum izni kapalı olabilir. Lütfen konum iznini açıp tekrar deneyin.",
          variant: "destructive",
        });
        return;
      }

      // Silent/background flow can still use a deterministic default.
      setSelectedStateId(DEFAULT_STATE_ID);
      setSelectedDistrictId("");
      setPendingDetectedDistrictName("");
      if (!silent) {
        localStorage.setItem("selectedStateId", DEFAULT_STATE_ID);
        localStorage.removeItem("selectedDistrictId");
        toast({
          title: "Konum algılanamadı",
          description: "Varsayılan olarak İstanbul seçildi.",
          variant: "destructive",
        });
      }
    } catch {
      if (preferBrowser && !silent) {
        toast({
          title: "Konum alınamadı",
          description: "Tarayıcı konum izni kapalı olabilir. Lütfen konum iznini açıp tekrar deneyin.",
          variant: "destructive",
        });
        return;
      }

      setSelectedStateId(DEFAULT_STATE_ID);
      setSelectedDistrictId("");
      setPendingDetectedDistrictName("");
      if (!silent) {
        localStorage.setItem("selectedStateId", DEFAULT_STATE_ID);
        localStorage.removeItem("selectedDistrictId");
      }
    } finally {
      if (markAutoResolved) {
        try {
          localStorage.setItem(LOCATION_AUTO_RESOLVED_KEY, "done");
        } catch {
          // no-op
        }
        setHasAutoLocationResolved(true);
      }
      setIsDetecting(false);
    }
  }, [states]);

  const handleApproveLocationConsent = useCallback(() => {
    try {
      localStorage.setItem(LOCATION_CONSENT_KEY, "granted");
    } catch {
      // no-op
    }

    setHasLocationConsent(true);
    setShowLocationConsentDialog(false);

    if (consentRequestSource === "manual") {
      handleDetectLocation(false, true);
      return;
    }
    handleDetectLocation(true, true, true);
  }, [consentRequestSource, handleDetectLocation]);

  const handleCancelLocationConsent = useCallback(() => {
    setShowLocationConsentDialog(false);
  }, []);

  // Auto-detect location after explicit consent.
  useEffect(() => {
    if (autoDetectDone.current) return;
    if (states.length === 0) return;
    autoDetectDone.current = true;

    if (hasLocationConsent) {
      // Reuse saved location and avoid geolocation prompt on each refresh.
      if (saved.stateId || saved.districtId) {
        if (!selectedStateId && saved.stateId) {
          setSelectedStateId(saved.stateId);
        }
        if (!selectedDistrictId && saved.districtId) {
          setSelectedDistrictId(saved.districtId);
        }
        return;
      }

      // We already tried auto detect once after consent; do not retrigger.
      if (hasAutoLocationResolved) {
        if (!selectedStateId) {
          setSelectedStateId(DEFAULT_STATE_ID);
          localStorage.setItem("selectedStateId", DEFAULT_STATE_ID);
          localStorage.removeItem("selectedDistrictId");
        }
        return;
      }

      handleDetectLocation(true, true, true);
      return;
    }

    setConsentRequestSource("auto");
    setShowLocationConsentDialog(true);
  }, [
    states,
    hasLocationConsent,
    hasAutoLocationResolved,
    handleDetectLocation,
    saved.stateId,
    saved.districtId,
    selectedStateId,
    selectedDistrictId,
  ]);

  const todayTimes = dailyEntry ? apiEntryToDailyTimes(dailyEntry) : null;
  const hijriDate = dailyEntry?.hijri_date?.full_date;

  // Find display names
  const selectedState = states.find((s) => s._id === selectedStateId);
  const selectedDistrict = districts.find((d) => d._id === selectedDistrictId);
  const cityDisplayName = selectedState
    ? `${formatStateName(selectedState.name)}${selectedDistrict ? ` ${formatDistrictName(selectedDistrict.name)}` : ""}`
    : "İstanbul";

  const handleStateChange = useCallback((stateId: string) => {
    setSelectedStateId(stateId);
    localStorage.setItem("selectedStateId", stateId);
    setSelectedDistrictId("");
    localStorage.removeItem("selectedDistrictId");
    setPendingDetectedDistrictName("");
  }, []);

  const handleDistrictChange = useCallback((districtId: string) => {
    setSelectedDistrictId(districtId);
    localStorage.setItem("selectedDistrictId", districtId);
  }, []);

  // Auto-select best district when districts load and no district is selected.
  useEffect(() => {
    if (districts.length === 0 || selectedDistrictId) return;

    let selected: ApiDistrict | null = null;
    if (pendingDetectedDistrictName) {
      selected = findDistrictByName(pendingDetectedDistrictName, districts);
    }
    if (!selected) {
      selected = findDefaultDistrict(
        districts,
        selectedState?.name,
        selectedState?.name_en
      );
    }
    if (!selected) return;

    setSelectedDistrictId(selected._id);
    localStorage.setItem("selectedDistrictId", selected._id);
    setPendingDetectedDistrictName("");
  }, [districts, selectedDistrictId, pendingDetectedDistrictName, selectedState]);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="container mx-auto max-w-2xl flex items-center justify-between px-4 py-2.5 sm:py-3">
          <div className="flex items-center gap-2">
            <Moon className="h-5 w-5 text-primary animate-float" />
            <span className="font-bold text-base sm:text-lg text-foreground">İftar Vaktim</span>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="container mx-auto max-w-2xl px-4 py-5 sm:py-6 space-y-5 sm:space-y-6">
        {/* Title Section */}
        <section className="text-center space-y-1.5 sm:space-y-2 animate-fade-in opacity-0">
          <p className="text-xs sm:text-sm font-semibold text-primary tracking-widest uppercase">
            Ramazan 2026
          </p>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-foreground">
            İftara Ne Kadar Kaldı?
          </h1>
          <p className="text-muted-foreground text-xs sm:text-sm">
            {cityDisplayName} İftar ve Sahur Vakitleri
          </p>
          {!ramazan.started && ramazan.daysLeft > 0 && (
            <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 animate-scale-in">
              <span className="h-2.5 w-2.5 rounded-full bg-primary animate-pulse" />
              <span className="text-sm font-medium text-primary">
                Ramazana {ramazan.daysLeft} gün kaldı.
              </span>
            </div>
          )}
        </section>

        {/* City Select & Date */}
        <section className="flex flex-col items-center gap-2.5 sm:gap-3 animate-fade-in opacity-0" style={{ animationDelay: "0.1s" }}>
          <CitySelect
            states={states}
            districts={districts}
            selectedStateId={selectedStateId}
            selectedDistrictId={selectedDistrictId}
            onStateChange={handleStateChange}
            onDistrictChange={handleDistrictChange}
            isLoadingStates={isLoadingStates}
            isLoadingDistricts={isLoadingDistricts}
            onDetectLocation={() => {
              if (hasLocationConsent) {
                handleDetectLocation(false, true);
                return;
              }
              setConsentRequestSource("manual");
              setShowLocationConsentDialog(true);
            }}
            isDetecting={isDetecting}
          />
          <div className="text-center">
            <p className="text-xs sm:text-sm text-foreground font-medium">{formatDateTurkish(today)}</p>
            {hijriDate && <p className="text-[10px] sm:text-xs text-muted-foreground">{hijriDate}</p>}
          </div>
        </section>

        {/* Countdown */}
        {isLoadingDaily || !dailyEntry ? (
          <Skeleton className="h-48 rounded-2xl" />
        ) : (
          <Countdown times={dailyEntry.times} cityName={cityDisplayName} />
        )}

        {/* Sahur & Iftar Cards */}
        {isLoadingDaily || !todayTimes ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <Skeleton className="h-32 rounded-xl" />
            <Skeleton className="h-32 rounded-xl" />
          </div>
        ) : (
          <SahurIftarCards times={todayTimes} />
        )}

        {/* Share */}
        {todayTimes && (
          <div className="flex justify-center">
            <ShareButton cityName={cityDisplayName} times={todayTimes} />
          </div>
        )}

        {/* Hadith */}
        <HadithCard />

        {/* Daily Prayer Times */}
        {isLoadingDaily || !todayTimes ? (
          <Skeleton className="h-24 rounded-xl" />
        ) : (
          <section className="animate-fade-in-up opacity-0" style={{ animationDelay: "0.65s" }}>
            <h2 className="text-base sm:text-lg font-semibold text-foreground mb-2.5 sm:mb-3">Günlük Namaz Vakitleri</h2>
            <DailyPrayerCards times={todayTimes} />
          </section>
        )}

        {/* Bayram Namazı */}
        {todayTimes && (
          <BayramNamaziCard cityName={cityDisplayName} gunesTime={todayTimes.gunes} />
        )}

        {/* Weekly Table */}
        <section>
          <h2 className="text-base sm:text-lg font-semibold text-foreground mb-2.5 sm:mb-3 animate-fade-in opacity-0" style={{ animationDelay: "0.7s" }}>Haftalık İmsakiye</h2>
          {isLoadingWeekly || weeklyEntries.length === 0 ? (
            <Skeleton className="h-64 rounded-xl" />
          ) : (
            <WeeklyTable weeklyTimes={weeklyEntries} />
          )}
        </section>

        {/* Restaurants */}
        <RestaurantsSection cityName={cityDisplayName} />

        {/* Ramazan Calendar */}
        <RamazanCalendar />

        {/* Recipes */}
        <RecipesSection />

        {/* Donation Banner */}
        <DonationBanner />

        {/* Footer */}
        <footer className="text-center text-[10px] sm:text-xs text-muted-foreground py-4 sm:py-6 animate-fade-in opacity-0" style={{ animationDelay: "1.2s" }}>
          <p>Namaz vakitleri T.C. Diyanet İşleri Başkanlığı verileri ile sağlanmaktadır.</p>
          <p className="mt-1">© 2026 İftar Vaktim - Tüm Hakları Saklıdır</p>
        </footer>
      </main>

      <AlertDialog open={showLocationConsentDialog} onOpenChange={setShowLocationConsentDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Konumunuzu kullanalım mı?</AlertDialogTitle>
            <AlertDialogDescription>
              İftar ve sahur saatlerini doğru gösterebilmek için konum bilginizi kullanabiliriz.
              Konum verinizi sunucuda saklamıyoruz; yalnızca bulunduğunuz il/ilçeyi seçmek için kullanıyoruz.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleCancelLocationConsent}>Şimdi Değil</AlertDialogCancel>
            <AlertDialogAction onClick={handleApproveLocationConsent}>İzin Ver</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

    </div>
  );
};

export default Index;
