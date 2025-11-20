package com.luchos.chulo.config;

import io.swagger.v3.oas.models.ExternalDocumentation;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {
	@Bean
	public OpenAPI luchosOpenAPI() {
		return new OpenAPI()
			.info(new Info().title("Lucho's Food Turnero API").version("v1")
				.description("API de turnos con prioridades, aging y fairness 3:1"))
			.externalDocs(new ExternalDocumentation()
				.description("Documentación básica")
				.url("https://example.com/docs"));
	}
}


