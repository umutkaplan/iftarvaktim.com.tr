import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { MapPin, Loader2 } from "lucide-react";
import type { ApiState, ApiDistrict } from "@/lib/api";
import { formatStateName, formatDistrictName } from "@/lib/api";

interface CitySelectProps {
  states: ApiState[];
  districts: ApiDistrict[];
  selectedStateId: string;
  selectedDistrictId: string;
  onStateChange: (stateId: string) => void;
  onDistrictChange: (districtId: string) => void;
  isLoadingStates?: boolean;
  isLoadingDistricts?: boolean;
  onDetectLocation?: () => void;
  isDetecting?: boolean;
}

export function CitySelect({
  states,
  districts,
  selectedStateId,
  selectedDistrictId,
  onStateChange,
  onDistrictChange,
  isLoadingStates,
  isLoadingDistricts,
  onDetectLocation,
  isDetecting,
}: CitySelectProps) {
  return (
    <div className="flex flex-col items-center gap-2.5 w-full max-w-md animate-fade-in opacity-0" style={{ animationDelay: "0.15s" }}>
      <div className="flex flex-row gap-2 sm:gap-3 w-full">
        {/* İl Seçimi */}
        {isLoadingStates ? (
          <Skeleton className="h-11 sm:h-12 flex-1 rounded-md" />
        ) : (
          <Select value={selectedStateId} onValueChange={onStateChange}>
            <SelectTrigger className="bg-card border-border h-11 sm:h-12 text-sm sm:text-base transition-all duration-200 hover:border-primary focus:ring-2 focus:ring-primary/30 flex-1">
              <SelectValue placeholder="İl seçin" />
            </SelectTrigger>
            <SelectContent className="max-h-64">
              {states.map((state) => (
                <SelectItem key={state._id} value={state._id}>
                  {formatStateName(state.name)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {/* İlçe Seçimi */}
        {isLoadingDistricts ? (
          <Skeleton className="h-11 sm:h-12 flex-1 rounded-md" />
        ) : (
          <Select value={selectedDistrictId} onValueChange={onDistrictChange}>
            <SelectTrigger className="bg-card border-border h-11 sm:h-12 text-sm sm:text-base transition-all duration-200 hover:border-primary focus:ring-2 focus:ring-primary/30 flex-1">
              <SelectValue placeholder="İlçe seçin" />
            </SelectTrigger>
            <SelectContent className="max-h-64">
              {districts.map((district) => (
                <SelectItem key={district._id} value={district._id}>
                  {formatDistrictName(district.name)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      {/* Konumumu Bul */}
      {onDetectLocation && (
        <Button
          variant="outline"
          size="sm"
          className="gap-2 text-primary border-primary/30 hover:bg-primary/10 w-full max-w-xs"
          onClick={onDetectLocation}
          disabled={isDetecting}
        >
          {isDetecting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <MapPin className="h-4 w-4" />
          )}
          {isDetecting ? "Konum algılanıyor..." : "KONUMUMU BUL"}
        </Button>
      )}
    </div>
  );
}
