import { useQuery } from "@tanstack/react-query";
import api from "../../lib/axios";

export interface ApiRequestLogDto {
  id: string;
  createdAt: string;
  endpoint: string;
  method: string;
  statusCode: number;
  responseTimeMs: number;
  creditsUsed: number | string;
}

export interface ApiUsageDto {
  totalRequests: number;
  creditsUsed: number;
  byEndpoint: Array<{ endpoint: string; requests: number; creditsUsed: number }>;
  logs: ApiRequestLogDto[];
}

export function useApiUsage() {
  return useQuery({
    queryKey: ["developer", "usage"],
    queryFn: async () => {
      const { data } = await api.get("/developer-api/usage");
      return data as ApiUsageDto;
    }
  });
}
