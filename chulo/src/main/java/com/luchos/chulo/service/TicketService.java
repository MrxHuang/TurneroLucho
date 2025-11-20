package com.luchos.chulo.service;

import com.luchos.chulo.model.Channel;
import com.luchos.chulo.model.PriorityCategory;
import com.luchos.chulo.model.Ticket;
import com.luchos.chulo.model.TicketStatus;
import com.luchos.chulo.repository.PriorityCategoryRepository;
import com.luchos.chulo.repository.TicketRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.util.*;
import java.util.concurrent.atomic.AtomicLong;

@Service
public class TicketService {
	private final TicketRepository ticketRepository;
	private final PriorityCategoryRepository categoryRepository;

	private int priorityServedStreak = 0;

	private static final long AGING_MINUTES = 10;
	private static final long DOMICILIOS_BACKLOG_THRESHOLD = 8;
	private final AtomicLong numberSequence = new AtomicLong(0);

	public TicketService(TicketRepository ticketRepository, PriorityCategoryRepository categoryRepository) {
		this.ticketRepository = ticketRepository;
		this.categoryRepository = categoryRepository;
	}

	@Transactional
	public Ticket createTicket(Channel channel, String categoryCode, String customerName, String avatarSeed) {
		PriorityCategory category = categoryRepository.findByCode(categoryCode)
			.orElseThrow(() -> new IllegalArgumentException("Categoría inválida: " + categoryCode));

		long maxNumber = ticketRepository.findMaxNumber().orElse(0L);
		long nextNumber = numberSequence.updateAndGet(prev -> Math.max(prev + 1, maxNumber + 1));

		Ticket t = new Ticket();
		t.setNumber(nextNumber);
		t.setChannel(channel);
		t.setCategory(category);
		t.setCustomerName(customerName);
		t.setAvatarSeed(avatarSeed);
		t.setStatus(TicketStatus.WAITING);
		return ticketRepository.save(t);
	}

	@Transactional(readOnly = true)
	public List<Ticket> listQueue() {
		return ticketRepository.findWaitingOrderByPriority(TicketStatus.WAITING);
	}

	@Transactional(readOnly = true)
	public List<Ticket> listAll() {
		return ticketRepository.findAllByOrderByCreatedAtDesc();
	}

	@Transactional
	public Optional<Ticket> callNext() {
		List<Ticket> waiting = ticketRepository.findWaitingOrderByPriority(TicketStatus.WAITING);
		if (waiting.isEmpty()) return Optional.empty();

		Instant now = Instant.now();

		waiting.sort((a, b) -> {
			int ar = effectiveRank(a, now);
			int br = effectiveRank(b, now);
			if (ar != br) return Integer.compare(ar, br);
			int channelBias = channelBiasCompare(a.getChannel(), b.getChannel());
			if (channelBias != 0) return channelBias;
			return a.getCreatedAt().compareTo(b.getCreatedAt());
		});


		Optional<Ticket> prioritized = pickWithRatio(waiting);
		Ticket next = prioritized.orElse(waiting.get(0));

		next.setStatus(TicketStatus.CALLED);
		next.setCalledAt(now);
		return Optional.of(ticketRepository.save(next));
	}

	private int effectiveRank(Ticket t, Instant now) {
		int base = t.getCategory().getRank();
		boolean aged = Duration.between(t.getCreatedAt(), now).toMinutes() >= AGING_MINUTES;
		return Math.max(0, base - (aged ? 1 : 0));
	}

	private int channelBiasCompare(Channel a, Channel b) {
		long domiciliosBacklog = ticketRepository.countByStatusAndChannel(TicketStatus.WAITING, Channel.DOMICILIOS);
		if (domiciliosBacklog > DOMICILIOS_BACKLOG_THRESHOLD) {

			if (a == Channel.MOSTRADOR && b != Channel.MOSTRADOR) return -1;
			if (b == Channel.MOSTRADOR && a != Channel.MOSTRADOR) return 1;
		}
		return 0;
	}

	private Optional<Ticket> pickWithRatio(List<Ticket> waiting) {

		OptionalInt regularRank = waiting.stream().mapToInt(t -> t.getCategory().getRank())
			.max();
		if (regularRank.isEmpty()) return Optional.empty();
		int regRank = regularRank.getAsInt();

		boolean needRegular = priorityServedStreak >= 3;

		if (needRegular) {
			return waiting.stream().filter(t -> t.getCategory().getRank() == regRank).findFirst().map(t -> {
				priorityServedStreak = 0;
				return t;
			});
		} else {
			return waiting.stream().filter(t -> t.getCategory().getRank() < regRank).findFirst().map(t -> {
				priorityServedStreak++;
				return t;
			});
		}
	}

	@Transactional
	public Optional<Ticket> markAttending(Long number) {
		return ticketRepository.findByNumber(number).map(t -> {
			t.setStatus(TicketStatus.ATTENDING);
			t.setAttendedAt(Instant.now());
			return ticketRepository.save(t);
		});
	}

	@Transactional
	public Optional<Ticket> finalizeTicket(Long number) {
		return ticketRepository.findByNumber(number).map(t -> {
			t.setStatus(TicketStatus.COMPLETED);
			t.setCompletedAt(Instant.now());
			return ticketRepository.save(t);
		});
	}

	@Transactional(readOnly = true)
	public Map<String, Object> stats() {
		Map<String, Object> s = new HashMap<>();
		for (Channel c : Channel.values()) {
			long waiting = ticketRepository.countByStatusAndChannel(TicketStatus.WAITING, c);
			s.put(c.name().toLowerCase() + "_waiting", waiting);
		}
		return s;
	}
}


