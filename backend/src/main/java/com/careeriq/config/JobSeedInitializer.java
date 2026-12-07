package com.careeriq.config;

import com.careeriq.entity.JobPosting;
import com.careeriq.repository.JobPostingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Component
@RequiredArgsConstructor
public class JobSeedInitializer implements ApplicationRunner {

    private static final Map<String, Integer> LEGACY_COMPANY_UPGRADE_INDEX = Map.of(
            "careeriq labs", 0,
            "finscale systems", 1,
            "vercel studio", 2,
            "anthropic ecosystems", 3,
            "stripe infrastructure", 4,
            "linear", 5
    );

    private final JobPostingRepository jobPostingRepository;

    @Override
    public void run(ApplicationArguments args) {
        List<JobPosting> templates = buildRealisticTemplates();
        List<JobPosting> existing = jobPostingRepository.findAll();

        if (existing.isEmpty()) {
            jobPostingRepository.saveAll(templates);
            return;
        }

        List<JobPosting> toSave = new ArrayList<>();
        Map<String, JobPosting> byKey = new LinkedHashMap<>();

        for (JobPosting current : existing) {
            String normalizedCompany = current.getCompany() != null
                    ? current.getCompany().trim().toLowerCase(Locale.ROOT)
                    : "";

            Integer upgradeIdx = LEGACY_COMPANY_UPGRADE_INDEX.get(normalizedCompany);
            if (upgradeIdx != null && upgradeIdx < templates.size()) {
                applyTemplate(current, templates.get(upgradeIdx));
                toSave.add(current);
            } else {
                boolean changed = false;
                if (current.getEmploymentType() == null || current.getEmploymentType().isBlank()) {
                    current.setEmploymentType("Full-time");
                    changed = true;
                }
                if (current.getPostedDate() == null || current.getPostedDate().isBlank()) {
                    current.setPostedDate("Recently posted");
                    changed = true;
                }
                if (changed) {
                    toSave.add(current);
                }
            }
            byKey.put(jobKey(current.getCompany(), current.getTitle()), current);
        }

        for (JobPosting template : templates) {
            if (!byKey.containsKey(jobKey(template.getCompany(), template.getTitle()))) {
                toSave.add(template);
            }
        }

        if (!toSave.isEmpty()) {
            jobPostingRepository.saveAll(toSave);
        }
    }

    private void applyTemplate(JobPosting target, JobPosting source) {
        target.setTitle(source.getTitle());
        target.setCompany(source.getCompany());
        target.setLocation(source.getLocation());
        target.setRemoteType(source.getRemoteType());
        target.setSalaryRange(source.getSalaryRange());
        target.setExperienceLevel(source.getExperienceLevel());
        target.setEmploymentType(source.getEmploymentType());
        target.setPostedDate(source.getPostedDate());
        target.setDescription(source.getDescription());
        target.setRequiredSkills(new ArrayList<>(source.getRequiredSkills()));
        target.setResponsibilities(new ArrayList<>(source.getResponsibilities()));
        target.setRequirements(new ArrayList<>(source.getRequirements()));
    }

    private String jobKey(String company, String title) {
        String c = company == null ? "" : company.trim().toLowerCase(Locale.ROOT);
        String t = title == null ? "" : title.trim().toLowerCase(Locale.ROOT);
        return c + "::" + t;
    }

    private List<JobPosting> buildRealisticTemplates() {
        return List.of(
                JobPosting.builder()
                        .title("Junior Java Developer")
                        .company("TCS")
                        .location("Pune, IN")
                        .remoteType("On-site")
                        .salaryRange("₹3.5–6 LPA")
                        .experienceLevel("Junior (0-2 yrs)")
                        .employmentType("Full-time")
                        .postedDate("3 days ago")
                        .description("Contribute to enterprise banking and cloud modernization microservices built on Java 17, Spring Boot, and RESTful APIs within an agile delivery squad.")
                        .requiredSkills(List.of("Java", "Spring Boot", "SQL", "REST APIs", "Git"))
                        .responsibilities(List.of(
                                "Develop modular REST endpoints and service components using Java and Spring Boot.",
                                "Write clean relational SQL queries and assist in unit testing with JUnit.",
                                "Collaborate with senior engineers on code reviews and defect resolution."
                        ))
                        .requirements(List.of(
                                "Strong core Java 17 fundamentals, OOP, and Collections API.",
                                "Working familiarity with Spring Boot, SQL databases, and Git workflows.",
                                "0-2 years of software engineering or internship experience."
                        ))
                        .build(),
                JobPosting.builder()
                        .title("React Developer")
                        .company("Zoho")
                        .location("Chennai, IN")
                        .remoteType("On-site")
                        .salaryRange("₹4–8 LPA")
                        .experienceLevel("Junior / Mid (1-3 yrs)")
                        .employmentType("Full-time")
                        .postedDate("2 days ago")
                        .description("Craft responsive, high-speed SaaS workflows and modular UI components for millions of SMB and enterprise users across Zoho productivity applications.")
                        .requiredSkills(List.of("React", "JavaScript", "Tailwind CSS", "HTML/CSS", "REST APIs"))
                        .responsibilities(List.of(
                                "Build accessible, reusable UI components in React and modern CSS.",
                                "Integrate REST APIs smoothly with optimistic loading and error handling.",
                                "Optimize bundle footprint and runtime rendering across browsers."
                        ))
                        .requirements(List.of(
                                "1-3 years building production web interfaces with React and ES6+ JavaScript.",
                                "Solid grasp of component state, responsive grids, and REST integration.",
                                "Attention to visual polish and cross-device usability."
                        ))
                        .build(),
                JobPosting.builder()
                        .title("Full Stack Developer")
                        .company("Infosys")
                        .location("Bengaluru, IN")
                        .remoteType("Hybrid")
                        .salaryRange("₹6–12 LPA")
                        .experienceLevel("Mid-Level (2-4 yrs)")
                        .employmentType("Full-time")
                        .postedDate("4 days ago")
                        .description("Deliver end-to-end digital platforms combining Spring Boot microservices, PostgreSQL persistence, and modern React frontends for global enterprise clients.")
                        .requiredSkills(List.of("Java", "Spring Boot", "React", "PostgreSQL", "Docker"))
                        .responsibilities(List.of(
                                "Architect and maintain Spring Boot APIs and PostgreSQL JPA schemas.",
                                "Build data-driven React dashboards backed by secure REST endpoints.",
                                "Containerize microservices with Docker and support CI/CD pipelines."
                        ))
                        .requirements(List.of(
                                "2-4 years full-stack experience across Java/Spring Boot and React.",
                                "Strong relational database modeling and REST API security skills.",
                                "Familiarity with Docker containers and automated integration testing."
                        ))
                        .build(),
                JobPosting.builder()
                        .title("AI & Python Application Engineer")
                        .company("Adobe")
                        .location("Noida, IN")
                        .remoteType("Hybrid")
                        .salaryRange("₹14–24 LPA")
                        .experienceLevel("Mid / Senior (3-5 yrs)")
                        .employmentType("Full-time")
                        .postedDate("3 days ago")
                        .description("Build practical LLM-powered workflows, intelligent PDF extraction pipelines, and structured prompt evaluation services integrated into creative productivity clouds.")
                        .requiredSkills(List.of("Python", "Gemini API", "REST APIs", "React", "PostgreSQL"))
                        .responsibilities(List.of(
                                "Design structured JSON prompting pipelines with Gemini LLM APIs.",
                                "Build reliable document parsing APIs and store evaluation telemetry in PostgreSQL.",
                                "Partner with frontend engineers on responsive AI feedback interfaces."
                        ))
                        .requirements(List.of(
                                "3+ years in Python/Java backend services and modern React web integration.",
                                "Hands-on experience integrating generative AI APIs and parsing PDF/text documents.",
                                "Focus on reliability, strict schema validation, and resilient fallback handling."
                        ))
                        .build(),
                JobPosting.builder()
                        .title("Senior DevOps & Cloud Engineer")
                        .company("Amazon")
                        .location("Seattle, WA")
                        .remoteType("Hybrid")
                        .salaryRange("$155,000 - $195,000")
                        .experienceLevel("Senior (5+ yrs)")
                        .employmentType("Full-time")
                        .postedDate("4 days ago")
                        .description("Scale multi-region AWS compute, containerized Kubernetes workloads, and Terraform infrastructure automation supporting high-throughput cloud platform services.")
                        .requiredSkills(List.of("Docker", "Kubernetes", "Terraform", "AWS", "CI/CD"))
                        .responsibilities(List.of(
                                "Automate multi-environment AWS deployments using Terraform and GitHub Actions.",
                                "Operate resilient Kubernetes clusters with observability and auto-scaling.",
                                "Enforce least-privilege IAM, KMS encryption, and zero-downtime rollouts."
                        ))
                        .requirements(List.of(
                                "5+ years production infrastructure experience with AWS, Docker, and Kubernetes.",
                                "Deep Terraform IaC expertise, Linux internals, and CI/CD automation."
                        ))
                        .build(),
                JobPosting.builder()
                        .title("Software Engineer — Cloud & TypeScript")
                        .company("Microsoft")
                        .location("Redmond, WA / Remote")
                        .remoteType("Remote")
                        .salaryRange("$135,000 - $170,000")
                        .experienceLevel("Mid / Senior (3-5 yrs)")
                        .employmentType("Full-time")
                        .postedDate("1 week ago")
                        .description("Develop collaborative full-stack developer tools and cloud telemetry features using TypeScript, React, Node.js, and distributed PostgreSQL storage.")
                        .requiredSkills(List.of("TypeScript", "React", "Node.js", "PostgreSQL", "GraphQL"))
                        .responsibilities(List.of(
                                "Deliver end-to-end features across React web clients and Node.js APIs.",
                                "Model high-throughput relational schemas and optimize PostgreSQL queries.",
                                "Partner with design teams to maintain accessible, responsive experiences."
                        ))
                        .requirements(List.of(
                                "3+ years engineering production TypeScript, React, and Node.js services.",
                                "Solid SQL / PostgreSQL performance tuning and API architecture skills."
                        ))
                        .build(),
                JobPosting.builder()
                        .title("Software Engineer — Payments & APIs")
                        .company("Razorpay")
                        .location("Bengaluru, IN")
                        .remoteType("Hybrid")
                        .salaryRange("₹8–16 LPA")
                        .experienceLevel("Mid-Level (2-5 yrs)")
                        .employmentType("Full-time")
                        .postedDate("1 day ago")
                        .description("Engineer fault-tolerant payment gateway APIs, settlement workflows, and idempotent distributed services processing millions of merchant transactions daily.")
                        .requiredSkills(List.of("Java", "Spring Boot", "PostgreSQL", "Kafka", "Redis", "REST APIs"))
                        .responsibilities(List.of(
                                "Build low-latency payment processing APIs in Java and Spring Boot.",
                                "Ensure strict transactional consistency across PostgreSQL, Redis, and Kafka.",
                                "Instrument distributed tracing, circuit breakers, and automated integration tests."
                        ))
                        .requirements(List.of(
                                "2-5 years backend engineering with Java/Spring Boot or Go microservices.",
                                "Experience with PostgreSQL transactions, caching, and message queues."
                        ))
                        .build(),
                JobPosting.builder()
                        .title("Software Engineer — Platform & Commerce")
                        .company("Flipkart")
                        .location("Bengaluru, IN")
                        .remoteType("Hybrid")
                        .salaryRange("₹12–20 LPA")
                        .experienceLevel("Mid / Senior (3-5 yrs)")
                        .employmentType("Full-time")
                        .postedDate("5 days ago")
                        .description("Build high-concurrency catalog, pricing, and checkout microservices engineered to handle peak festive sale traffic with sub-50ms p99 latency.")
                        .requiredSkills(List.of("Java", "Microservices", "Kubernetes", "PostgreSQL", "AWS"))
                        .responsibilities(List.of(
                                "Design horizontally scalable Java microservices deployed on Kubernetes.",
                                "Optimize PostgreSQL indexing and caching strategies for peak traffic.",
                                "Participate in architecture reviews and production reliability engineering."
                        ))
                        .requirements(List.of(
                                "3+ years designing high-throughput backend services in Java.",
                                "Strong command of microservices patterns, Kubernetes, and cloud infra."
                        ))
                        .build(),
                JobPosting.builder()
                        .title("Senior Software Engineer — Core Platform")
                        .company("PhonePe")
                        .location("Bengaluru, IN")
                        .remoteType("On-site")
                        .salaryRange("₹18–30 LPA")
                        .experienceLevel("Senior (4-7 yrs)")
                        .employmentType("Full-time")
                        .postedDate("2 days ago")
                        .description("Lead architecture and scale engineering for UPI-grade fintech infrastructure handling ultra-high TPS financial ledger and settlement pipelines.")
                        .requiredSkills(List.of("Java", "Distributed Systems", "Kafka", "Docker", "Kubernetes"))
                        .responsibilities(List.of(
                                "Architect multi-region distributed Java services with strict consistency SLAs.",
                                "Drive latency optimization, capacity planning, and JVM performance tuning.",
                                "Mentor engineers on distributed systems design and defensive testing."
                        ))
                        .requirements(List.of(
                                "4-7 years building large-scale distributed backend platforms in Java.",
                                "Deep understanding of Kafka, container orchestration, and observability."
                        ))
                        .build(),
                JobPosting.builder()
                        .title("Senior Full-Stack Engineer — Consumer Fintech")
                        .company("CRED")
                        .location("Bengaluru, IN")
                        .remoteType("Hybrid")
                        .salaryRange("₹20–32 LPA")
                        .experienceLevel("Senior (4-6 yrs)")
                        .employmentType("Full-time")
                        .postedDate("6 days ago")
                        .description("Shape high-craft fintech web experiences and resilient Spring Boot / GraphQL backend services for high-trust credit and rewards products.")
                        .requiredSkills(List.of("React", "TypeScript", "Java", "Spring Boot", "GraphQL"))
                        .responsibilities(List.of(
                                "Build buttery-smooth React + TypeScript interfaces with high design fidelity.",
                                "Develop resilient Spring Boot and GraphQL APIs with strong security controls.",
                                "Drive end-to-end ownership from product ideation to production rollout."
                        ))
                        .requirements(List.of(
                                "4+ years delivering consumer-grade full-stack applications.",
                                "Proficiency across React, TypeScript, Java, Spring Boot, and API security."
                        ))
                        .build()
        );
    }
}
