import { processResumeJob } from "./resume.worker";

export const resumeQueue = {
  async enqueue(userId: string, resumeText: string) {
    // Runs async pipeline (use BullMQ + Redis in production Docker setup)
    return processResumeJob(userId, resumeText);
  },
};
