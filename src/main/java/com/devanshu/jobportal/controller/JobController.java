package com.devanshu.jobportal.controller;

import com.devanshu.jobportal.model.Job;
import com.devanshu.jobportal.service.JobService;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;

@Controller
public class JobController {

    private final JobService jobService;

    public JobController(JobService jobService) {
        this.jobService = jobService;
    }

    @GetMapping("/jobs")
    public String showJobs(
            @RequestParam(required = false) String keyword,
            Model model) {

        if (keyword == null || keyword.isBlank()) {
            model.addAttribute("jobs", jobService.getAllJobs());
        } else {
            model.addAttribute("jobs", jobService.searchJobs(keyword));
        }

        return "jobs";
    }

    @GetMapping("/jobs/{id}")
    public String showJobDetails(
            @PathVariable Long id,
            Model model) {

        Job job = jobService.getJobById(id);

        model.addAttribute("job", job);

        return "job-details";
    }

    @GetMapping("/jobs/new")
    public String showJobForm(Model model) {
        model.addAttribute("job", new Job());
        return "job-form";
    }

    @PostMapping("/jobs")
    public String saveJob(Job job) {
        jobService.saveJob(job);
        return "redirect:/jobs";
    }
}