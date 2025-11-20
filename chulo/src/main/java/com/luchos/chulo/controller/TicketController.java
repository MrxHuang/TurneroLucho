package com.luchos.chulo.controller;

import com.luchos.chulo.dto.CreateTicketRequest;
import com.luchos.chulo.model.Ticket;
import com.luchos.chulo.service.TicketService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/tickets")
@CrossOrigin(origins = "*")
public class TicketController {
	private final TicketService ticketService;

	public TicketController(TicketService ticketService) {
		this.ticketService = ticketService;
	}

	@PostMapping
	public ResponseEntity<Ticket> create(@Valid @RequestBody CreateTicketRequest req) {
		Ticket created = ticketService.createTicket(req.getChannel(), req.getCategoryCode(), req.getCustomerName(), req.getAvatarSeed());
		return ResponseEntity.ok(created);
	}

	@GetMapping("/queue")
	public ResponseEntity<List<Ticket>> queue() {
		return ResponseEntity.ok(ticketService.listQueue());
	}

	@GetMapping("/all")
	public ResponseEntity<List<Ticket>> all() {
		return ResponseEntity.ok(ticketService.listAll());
	}

	@PostMapping("/call-next")
	public ResponseEntity<?> callNext() {
		Optional<Ticket> next = ticketService.callNext();
		return next.<ResponseEntity<?>>map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.noContent().build());
	}

	@PostMapping("/{number}/attending")
	public ResponseEntity<?> attending(@PathVariable Long number) {
		return ticketService.markAttending(number)
			.<ResponseEntity<?>>map(ResponseEntity::ok)
			.orElseGet(() -> ResponseEntity.notFound().build());
	}

	@PostMapping("/{number}/finalize")
	public ResponseEntity<?> finalizeTicket(@PathVariable Long number) {
		return ticketService.finalizeTicket(number)
			.<ResponseEntity<?>>map(ResponseEntity::ok)
			.orElseGet(() -> ResponseEntity.notFound().build());
	}

	@GetMapping("/stats")
	public ResponseEntity<Map<String, Object>> stats() {
		return ResponseEntity.ok(ticketService.stats());
	}
}


