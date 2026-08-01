package com.devanshu.jobportal.controller;

import com.devanshu.jobportal.model.Application;
import com.devanshu.jobportal.model.Job;
import com.devanshu.jobportal.repository.ApplicationRepository;
import com.devanshu.jobportal.repository.JobRepository;
import com.devanshu.jobportal.service.ApplicationService;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Controller
public class ApplicationController {

    private final ApplicationService applicationService;
    private final JobRepository jobRepository;
    private final ApplicationRepository applicationRepository;

    public ApplicationController(
            ApplicationService applicationService,
            JobRepository jobRepository,
            ApplicationRepository applicationRepository) {

        this.applicationService = applicationService;
        this.jobRepository = jobRepository;
        this.applicationRepository = applicationRepository;
    }

    // =========================
    // APPLY FOR JOB
    // =========================

    @GetMapping("/jobs/{id}/apply")
    public String showApplicationForm(@PathVariable Long id) {
        return "apply";
    }

    @PostMapping("/jobs/{id}/apply")
    public String applyForJob(
            @PathVariable Long id,
            @ModelAttribute Application application) {

        Job job = jobRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Job not found"));

        application.setJob(job);

        applicationService.applyForJob(application);

        return "redirect:/jobs";
    }

    // =========================
    // HR VIEW APPLICATIONS
    // =========================

    @GetMapping("/jobs/{id}/applications")
    public String viewApplications(
            @PathVariable Long id,
            Model model) {

        List<Application> applications = applicationRepository.findByJobId(id);

        // HR ne applications open kar li hain
        // APPLIED -> VIEWED
        for (Application application : applications) {

            if ("APPLIED".equals(application.getStatus())) {
                application.setStatus("VIEWED");
                applicationRepository.save(application);
            }
        }

        model.addAttribute("applications", applications);

        return "applications";
    }

    // =========================
    // MY APPLICATIONS
    // =========================

    @GetMapping("/my-applications")
    public String myApplications(Model model) {

        List<Application> applications = applicationRepository.findAll();

        model.addAttribute("applications", applications);

        return "my-applications";
    }

    // =========================
    // SHORTLIST
    // =========================

    @PostMapping("/applications/{id}/shortlist")
    public String shortlistApplication(@PathVariable Long id) {

        Application application = applicationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Application not found"));

        application.setStatus("SHORTLISTED");

        applicationRepository.save(application);

        return "redirect:/jobs/"
                + application.getJob().getId()
                + "/applications";
    }

    // =========================
    // REJECT
    // =========================

    @PostMapping("/applications/{id}/reject")
    public String rejectApplication(@PathVariable Long id) {

        Application application = applicationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Application not found"));

        application.setStatus("REJECTED");

        applicationRepository.save(application);

        return "redirect:/jobs/"
                + application.getJob().getId()
                + "/applications";
    }
}