package com.luchos.chulo.repository;

import com.luchos.chulo.model.Channel;
import com.luchos.chulo.model.Ticket;
import com.luchos.chulo.model.TicketStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface TicketRepository extends JpaRepository<Ticket, Long> {
	Optional<Ticket> findFirstByStatusOrderByNumberAsc(TicketStatus status);

	long countByStatusAndChannel(TicketStatus status, Channel channel);

	@Query("select t from Ticket t where t.status = :status order by t.category.rank asc, t.createdAt asc")
	List<Ticket> findWaitingOrderByPriority(@Param("status") TicketStatus status);

	Optional<Ticket> findByNumber(Long number);

	@Query("select max(t.number) from Ticket t")
	Optional<Long> findMaxNumber();

	List<Ticket> findAllByOrderByCreatedAtDesc();
}


