package com.devanshu.jobportal.service;

import com.devanshu.jobportal.model.Application;
import com.devanshu.jobportal.repository.ApplicationRepository;

import org.springframework.stereotype.Service;

@Service
public class ApplicationService {

    private final ApplicationRepository applicationRepository;

    public ApplicationService(ApplicationRepository applicationRepository) {
        this.applicationRepository = applicationRepository;
    }

    public Application applyForJob(Application application) {
        return applicationRepository.save(application);
    }
}