package com.luchos.chulo.dto;

import com.luchos.chulo.model.Channel;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class CreateTicketRequest {
	@NotNull
	private Channel channel;
	@NotBlank
	private String categoryCode;
	private String customerName;
	private String avatarSeed;

	public Channel getChannel() {
		return channel;
	}

	public void setChannel(Channel channel) {
		this.channel = channel;
	}

	public String getCategoryCode() {
		return categoryCode;
	}

	public void setCategoryCode(String categoryCode) {
		this.categoryCode = categoryCode;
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
}


