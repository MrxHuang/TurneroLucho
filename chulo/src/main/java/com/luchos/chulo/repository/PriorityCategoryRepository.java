package com.luchos.chulo.repository;

import com.luchos.chulo.model.PriorityCategory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PriorityCategoryRepository extends JpaRepository<PriorityCategory, Long> {
	Optional<PriorityCategory> findByCode(String code);
}


