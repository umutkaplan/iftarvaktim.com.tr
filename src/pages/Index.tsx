import { useState, useCallback, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchStates, fetchDistricts, fetchDailyPrayerTimes, fetchWeeklyPrayerTimes, formatStateName, formatDistrictName } from "@/lib/api";
import { apiEntryToDailyTimes, formatDateTurkish, getRamazanCountdown } from "@/lib/prayer-times";
import { detectLocation, matchCityToState } from "@/lib/geolocation";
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
import { Moon, MapPin } from "lucide-react";
import { toast } from "@/hooks/use-toast";

function getSavedLocation() {
  try {
    const stateId = localStorage.getItem("selectedStateId") || "";
    const districtId = localStorage.getItem("selectedDistrictId") || "";
    return { stateId, districtId };
  } catch {
    return { stateId: "", districtId: "" };
  }
}

const Index = () => {
  const saved = getSavedLocation();
  const [selectedStateId, setSelectedStateId] = useState(saved.stateId);
  const [selectedDistrictId, setSelectedDistrictId] = useState(saved.districtId);
  const [isDetecting, setIsDetecting] = useState(false);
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

  const handleAutoDetect = useCallback(async () => {
    if (states.length === 0) return;
    setIsDetecting(true);

    try {
      let useBrowser = false;
      try {
        if (navigator.permissions) {
          const perm = await navigator.permissions.query({ name: "geolocation" as PermissionName });
          useBrowser = perm.state === "granted";
        }
      } catch {
        // Permissions API unavailable
      }

      const detected = await detectLocation({
        preferBrowser: useBrowser,
        allowIpFallback: true,
      });

      if (detected.cityName) {
        const matched = matchCityToState(detected.cityName, states);
        if (matched) {
          setSelectedStateId(matched._id);
          localStorage.setItem("selectedStateId", matched._id);
          toast({
            title: `Konum: ${formatStateName(matched.name)}`,
            description: "Yanlışsa il/ilçe seçimini değiştirebilirsiniz.",
          });
          return;
        }
      }
    } catch {
      // IP detection failed
    } finally {
      setIsDetecting(false);
    }
  }, [states]);

  useEffect(() => {
    if (autoDetectDone.current) return;
    if (states.length === 0) return;
    autoDetectDone.current = true;

    if (saved.stateId) {
      if (!selectedStateId) setSelectedStateId(saved.stateId);
      if (!selectedDistrictId && saved.districtId) setSelectedDistrictId(saved.districtId);
      return;
    }

    handleAutoDetect();
  }, [states, handleAutoDetect, saved.stateId, saved.districtId, selectedStateId, selectedDistrictId]);

  const todayTimes = dailyEntry ? apiEntryToDailyTimes(dailyEntry) : null;
  const hijriDate = dailyEntry?.hijri_date?.full_date;

  // Find display names
  const selectedState = states.find((s) => s._id === selectedStateId);
  const selectedDistrict = districts.find((d) => d._id === selectedDistrictId);
  const cityDisplayName = selectedState
    ? `${formatStateName(selectedState.name)}${selectedDistrict ? ` ${formatDistrictName(selectedDistrict.name)}` : ""}`
    : "";
  const showLocationPrompt = !selectedDistrictId && !isDetecting && !isLoadingStates && !isLoadingDistricts;

  const handleStateChange = useCallback((stateId: string) => {
    setSelectedStateId(stateId);
    localStorage.setItem("selectedStateId", stateId);
    setSelectedDistrictId("");
    localStorage.removeItem("selectedDistrictId");
  }, []);

  const handleDistrictChange = useCallback((districtId: string) => {
    setSelectedDistrictId(districtId);
    localStorage.setItem("selectedDistrictId", districtId);
  }, []);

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
            {cityDisplayName ? `${cityDisplayName} ` : ""}İftar ve Sahur Vakitleri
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
            selectedStateName={selectedState?.name}
          />
          <div className="text-center">
            <p className="text-xs sm:text-sm text-foreground font-medium">{formatDateTurkish(today)}</p>
            {hijriDate && <p className="text-[10px] sm:text-xs text-muted-foreground">{hijriDate}</p>}
          </div>
        </section>

        {/* Location prompt */}
        {showLocationPrompt && (
          <section className="rounded-2xl border border-primary/20 bg-primary/5 p-6 sm:p-8 text-center space-y-3 animate-fade-in">
            <div className="flex justify-center">
              <div className="rounded-full bg-primary/10 p-3">
                <MapPin className="h-6 w-6 text-primary" />
              </div>
            </div>
            <h2 className="text-lg sm:text-xl font-semibold text-foreground">
              İl ve İlçe Seçin
            </h2>
            <p className="text-sm text-muted-foreground max-w-sm mx-auto">
              İftar ve sahur vakitlerini görebilmek için lütfen yukarıdan il ve ilçe seçin.
            </p>
          </section>
        )}

        {/* Countdown - İftar */}
        {!showLocationPrompt && (isLoadingDaily || !dailyEntry ? (
          <Skeleton className="h-48 rounded-2xl" />
        ) : (
          <Countdown times={dailyEntry.times} cityName={cityDisplayName} />
        ))}

        {/* Sahur & İftar */}
        {!showLocationPrompt && (isLoadingDaily || !todayTimes ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <Skeleton className="h-32 rounded-xl" />
            <Skeleton className="h-32 rounded-xl" />
          </div>
        ) : (
          <SahurIftarCards times={todayTimes} />
        ))}

        {/* Günlük Namaz Vakitleri */}
        {!showLocationPrompt && (isLoadingDaily || !todayTimes ? (
          <Skeleton className="h-24 rounded-xl" />
        ) : (
          <section className="animate-fade-in-up opacity-0" style={{ animationDelay: "0.5s" }}>
            <h2 className="text-base sm:text-lg font-semibold text-foreground mb-2.5 sm:mb-3">Günlük Namaz Vakitleri</h2>
            <DailyPrayerCards times={todayTimes} />
          </section>
        ))}

        {/* Share */}
        {!showLocationPrompt && todayTimes && (
          <div className="flex justify-center">
            <ShareButton cityName={cityDisplayName} times={todayTimes} />
          </div>
        )}

        {/* Hadith */}
        <HadithCard />

        {/* Bayram Namazı */}
        {!showLocationPrompt && todayTimes && (
          <BayramNamaziCard cityName={cityDisplayName} gunesTime={todayTimes.gunes} />
        )}

        {/* Weekly Table */}
        {!showLocationPrompt && (
          <section>
            <h2 className="text-base sm:text-lg font-semibold text-foreground mb-2.5 sm:mb-3 animate-fade-in opacity-0" style={{ animationDelay: "0.7s" }}>Haftalık İmsakiye</h2>
            {isLoadingWeekly || weeklyEntries.length === 0 ? (
              <Skeleton className="h-64 rounded-xl" />
            ) : (
              <WeeklyTable weeklyTimes={weeklyEntries} />
            )}
          </section>
        )}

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

    </div>
  );
};

export default Index;
