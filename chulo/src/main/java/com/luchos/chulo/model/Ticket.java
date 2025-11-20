package com.luchos.chulo.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "ticket")
public class Ticket {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(nullable = false, unique = true)
	private Long number;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false)
	private Channel channel;

	@ManyToOne(optional = false, fetch = FetchType.EAGER)
	@JoinColumn(name = "category_id")
	private PriorityCategory category;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false)
	private TicketStatus status = TicketStatus.CREATED;

	@Column(name = "customerName")
	private String customerName;
	@Column(name = "avatarSeed")
	private String avatarSeed;

	@Column(name = "createdAt", nullable = false, updatable = false)
	private Instant createdAt = Instant.now();
	@Column(name = "calledAt")
	private Instant calledAt;
	@Column(name = "attendedAt")
	private Instant attendedAt;
	@Column(name = "completedAt")
	private Instant completedAt;

	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public Long getNumber() {
		return number;
	}

	public void setNumber(Long number) {
		this.number = number;
	}

	public Channel getChannel() {
		return channel;
	}

	public void setChannel(Channel channel) {
		this.channel = channel;
	}

	public PriorityCategory getCategory() {
		return category;
	}

	public void setCategory(PriorityCategory category) {
		this.category = category;
	}

	public TicketStatus getStatus() {
		return status;
	}

	public void setStatus(TicketStatus status) {
		this.status = status;
	}

	public String getCustomerName() {
		return customerName;
	}

	public void setCustomerName(String customerName) {
		this.customerName = customerName;
	}

	public String getAvatarSeed() {
		return avatarSeed;
	}

	public void setAvatarSeed(String avatarSeed) {
		this.avatarSeed = avatarSeed;
	}

	public Instant getCreatedAt() {
		return createdAt;
	}

	public void setCreatedAt(Instant createdAt) {
		this.createdAt = createdAt;
	}

	public Instant getCalledAt() {
		return calledAt;
	}

	public void setCalledAt(Instant calledAt) {
		this.calledAt = calledAt;
	}

	public Instant getAttendedAt() {
		return attendedAt;
	}

	public void setAttendedAt(Instant attendedAt) {
		this.attendedAt = attendedAt;
	}

	public Instant getCompletedAt() {
		return completedAt;
	}

	public void setCompletedAt(Instant completedAt) {
		this.completedAt = completedAt;
	}
}


