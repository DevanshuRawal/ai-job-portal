import { apiRequest } from "./apiClient";
import { Job } from "@/types/job";
import { Application } from "@/types/application";

export const jobService = {
  listJobs(params?: {
    keyword?: string;
    location?: string;
    workMode?: string;
    minSalaryLpa?: string;
    maxExperience?: string;
  }) {
    const qs = new URLSearchParams();
    if (params?.keyword) qs.set("keyword", params.keyword);
    if (params?.location) qs.set("location", params.location);
    if (params?.workMode) qs.set("workMode", params.workMode);
    if (params?.minSalaryLpa) qs.set("minSalaryLpa", params.minSalaryLpa);
    if (params?.maxExperience !== undefined && params.maxExperience !== "") {
      qs.set("maxExperience", params.maxExperience);
    }
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return apiRequest<Job[]>(`/jobs${suffix}`);
  },
  recommendedJobs() {
    return apiRequest<Job[]>("/jobs/recommended");
  },
  getJob(id: string) {
    return apiRequest<Job>(`/jobs/${id}`);
  },
  apply(jobId: string) {
    return apiRequest<Application>("/applications", {
      method: "POST",
      body: JSON.stringify({ jobId }),
    });
  },
  myApplications() {
    return apiRequest<Application[]>("/applications/me");
  },
  saveJob(jobId: string) {
    return apiRequest(`/seeker/saved/${jobId}`, { method: "POST" });
  },
  listSavedJobs() {
    return apiRequest<Array<{ id: string; job: Job }>>("/seeker/saved");
  },
};
