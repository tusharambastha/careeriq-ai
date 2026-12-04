package com.careeriq.config;

import com.careeriq.entity.JobPosting;
import com.careeriq.repository.JobPostingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
public class JobSeedInitializer implements ApplicationRunner {

    private final JobPostingRepository jobPostingRepository;

    @Override
    public void run(ApplicationArguments args) {
        if (jobPostingRepository.count() > 0) {
            return;
        }

        List<JobPosting> seeds = List.of(
                JobPosting.builder()
                        .title("Java & Spring Boot Full-Stack Developer")
                        .company("CareerIQ Labs")
                        .location("Bengaluru / Remote")
                        .remoteType("Remote")
                        .salaryRange("$95,000 - $125,000")
                        .experienceLevel("Entry / Mid (1-3 yrs)")
                        .description("Build clean RESTful APIs with Java 17, Spring Boot, PostgreSQL, and modern React interfaces for talent intelligence workflows.")
                        .requiredSkills(List.of("Java", "Spring Boot", "PostgreSQL", "React", "REST APIs"))
                        .responsibilities(List.of(
                                "Design and maintain Spring Boot microservices and JPA data models.",
                                "Build responsive React + Tailwind CSS user interfaces.",
                                "Write automated JUnit and MockMvc integration tests."
                        ))
                        .requirements(List.of(
                                "Strong command of Java 17, Spring Boot, and relational SQL with PostgreSQL.",
                                "Hands-on experience with React, JavaScript/TypeScript, and RESTful API integration.",
                                "Familiarity with Git, Maven, and JWT authentication."
                        ))
                        .build(),
                JobPosting.builder()
                        .title("Backend Engineer — Java & Cloud Data")
                        .company("FinScale Systems")
                        .location("Hyderabad, IN")
                        .remoteType("Hybrid")
                        .salaryRange("$110,000 - $145,000")
                        .experienceLevel("Mid (2-4 yrs)")
                        .description("Engineer reliable financial data pipelines and low-latency APIs backed by PostgreSQL, Docker, and cloud deployments.")
                        .requiredSkills(List.of("Java", "Spring Boot", "PostgreSQL", "Docker", "AWS"))
                        .responsibilities(List.of(
                                "Architect Spring Data JPA repositories and optimized SQL queries.",
                                "Containerize backend services with Docker and automate CI/CD builds.",
                                "Implement secure authentication and validation layers."
                        ))
                        .requirements(List.of(
                                "2+ years with Java, Spring Boot, and PostgreSQL performance tuning.",
                                "Experience deploying containerized workloads on AWS or GCP.",
                                "Solid understanding of API security and automated testing."
                        ))
                        .build(),
                JobPosting.builder()
                        .title("Frontend Engineer — React & Design Systems")
                        .company("Vercel Studio")
                        .location("San Francisco, CA / Remote")
                        .remoteType("Remote")
                        .salaryRange("$130,000 - $165,000")
                        .experienceLevel("Mid / Senior (3+ yrs)")
                        .description("Craft fast, accessible user interfaces in React, TypeScript, and Tailwind CSS for developer-focused web products.")
                        .requiredSkills(List.of("React", "TypeScript", "Tailwind CSS", "JavaScript", "REST APIs"))
                        .responsibilities(List.of(
                                "Build reusable component libraries with clean accessibility semantics.",
                                "Integrate frontend apps cleanly with RESTful backend services.",
                                "Optimize Vite bundle performance and responsive layouts."
                        ))
                        .requirements(List.of(
                                "Proficiency in React, modern JavaScript/TypeScript, and Tailwind CSS.",
                                "Experience consuming JSON REST APIs and handling auth tokens.",
                                "Attention to clean UI spacing and responsive behavior."
                        ))
                        .build(),
                JobPosting.builder()
                        .title("AI Application & Python Engineer")
                        .company("Anthropic Ecosystems")
                        .location("San Francisco, CA")
                        .remoteType("Hybrid")
                        .salaryRange("$150,000 - $190,000")
                        .experienceLevel("Mid / Senior (3+ yrs)")
                        .description("Build practical LLM-powered workflows, PDF/document extraction pipelines, and structured prompt evaluation tools.")
                        .requiredSkills(List.of("Python", "Gemini API", "REST APIs", "React", "PostgreSQL"))
                        .responsibilities(List.of(
                                "Design structured JSON prompting pipelines with Gemini or OpenAI APIs.",
                                "Build document parsing services and persist evaluation history in PostgreSQL.",
                                "Collaborate with frontend engineers on clear AI feedback experiences."
                        ))
                        .requirements(List.of(
                                "Hands-on experience integrating LLM APIs and parsing unstructured documents.",
                                "Solid Python or Java backend skills plus PostgreSQL knowledge.",
                                "Focus on reliability, input validation, and honest error handling."
                        ))
                        .build(),
                JobPosting.builder()
                        .title("Cloud DevOps & Platform Engineer")
                        .company("Stripe Infrastructure")
                        .location("Seattle, WA / Remote")
                        .remoteType("Remote")
                        .salaryRange("$160,000 - $200,000")
                        .experienceLevel("Senior (4+ yrs)")
                        .description("Manage containerized Kubernetes workloads, Terraform modules, and automated CI/CD pipelines across cloud regions.")
                        .requiredSkills(List.of("Docker", "Kubernetes", "Terraform", "AWS", "CI/CD"))
                        .responsibilities(List.of(
                                "Automate multi-environment cloud deployments with Terraform and GitHub Actions.",
                                "Operate resilient Kubernetes clusters and observability tooling.",
                                "Enforce least-privilege IAM and secret management practices."
                        ))
                        .requirements(List.of(
                                "Experience with Docker, Kubernetes, AWS, and Terraform.",
                                "Strong Linux fundamentals and CI/CD automation skills."
                        ))
                        .build(),
                JobPosting.builder()
                        .title("Full-Stack TypeScript & Node.js Engineer")
                        .company("Linear")
                        .location("New York, NY / Remote")
                        .remoteType("Remote")
                        .salaryRange("$145,000 - $180,000")
                        .experienceLevel("Senior (4+ yrs)")
                        .description("Develop responsive full-stack web features in TypeScript, React, Node.js, and PostgreSQL for fast-moving product teams.")
                        .requiredSkills(List.of("TypeScript", "React", "Node.js", "PostgreSQL", "GraphQL"))
                        .responsibilities(List.of(
                                "Deliver end-to-end features across React frontend and Node.js backend.",
                                "Model relational schemas and optimize PostgreSQL queries.",
                                "Collaborate closely with design to maintain crisp UI performance."
                        ))
                        .requirements(List.of(
                                "Strong TypeScript, React, and Node.js engineering experience.",
                                "Solid SQL / PostgreSQL data modeling skills."
                        ))
                        .build()
        );

        jobPostingRepository.saveAll(seeds);
    }
}
