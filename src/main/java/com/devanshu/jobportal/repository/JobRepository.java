package com.devanshu.jobportal.repository;

import com.devanshu.jobportal.model.Job;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface JobRepository extends JpaRepository<Job, Long> {

    List<Job> findByTitleContainingIgnoreCaseOrLocationContainingIgnoreCase(
            String title,
            String location);
}