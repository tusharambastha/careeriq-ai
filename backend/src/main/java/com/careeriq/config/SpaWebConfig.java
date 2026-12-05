package com.careeriq.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.Resource;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import org.springframework.web.servlet.resource.PathResourceResolver;

import java.io.IOException;

/**
 * Serves the compiled React SPA static bundle from classpath:/static/ and falls
 * back to index.html for client-side routes without shadowing /api/** endpoints.
 */
@Configuration
public class SpaWebConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/**")
                .addResourceLocations("classpath:/static/")
                .resourceChain(true)
                .addResolver(new PathResourceResolver() {
                    @Override
                    protected Resource getResource(String resourcePath, Resource location) throws IOException {
                        String normalized = resourcePath == null ? "" : resourcePath.replaceFirst("^/+", "");
                        if (normalized.equals("api") || normalized.startsWith("api/")) {
                            return null;
                        }

                        if (!normalized.isEmpty() && !normalized.endsWith("/")) {
                            Resource requested = location.createRelative(normalized);
                            if (requested.exists() && requested.isReadable()) {
                                return requested;
                            }
                            if (normalized.contains(".")) {
                                return null;
                            }
                        }

                        Resource index = location.createRelative("index.html");
                        return (index.exists() && index.isReadable()) ? index : null;
                    }
                });
    }
}
