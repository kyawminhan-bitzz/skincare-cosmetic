package com.hmi.skincare_cosmetic.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table
public class CartItem {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;
	private Long quantity;
	
	@ManyToOne
	@JoinColumn(name = "cart_id")
	@JsonIgnore
	private Cart cart;
	
	@ManyToOne
	@JoinColumn(name = "product_id")
	private Product product;
	
	private Float itemPrice;

	

	public CartItem() {
		super();
	}



	public CartItem(Long id, Long quantity, Cart cart, Product product, Float itemPrice) {
		super();
		this.id = id;
		this.quantity = quantity;
		this.cart = cart;
		this.product = product;
		this.itemPrice = itemPrice;
	}



	public CartItem(Long quantity, Cart cart, Product product, Float itemPrice) {
		super();
		this.quantity = quantity;
		this.cart = cart;
		this.product = product;
		this.itemPrice = itemPrice;
	}



	public Long getId() {
		return id;
	}



	public void setId(Long id) {
		this.id = id;
	}



	public Long getQuantity() {
		return quantity;
	}



	public void setQuantity(Long quantity) {
		this.quantity = quantity;
	}



	public Cart getCart() {
		return cart;
	}



	public void setCart(Cart cart) {
		this.cart = cart;
	}



	public Product getProduct() {
		return product;
	}



	public void setProduct(Product product) {
		this.product = product;
	}



	public Float getItemPrice() {
		return itemPrice;
	}



	public void setItemPrice(Float itemPrice) {
		this.itemPrice = itemPrice;
	}

	
	
	
}
