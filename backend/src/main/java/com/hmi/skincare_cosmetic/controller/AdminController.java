package com.hmi.skincare_cosmetic.controller;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.hmi.skincare_cosmetic.dto.BrandDTO;
import com.hmi.skincare_cosmetic.dto.CategoryDTO;
import com.hmi.skincare_cosmetic.dto.ProductCreateRequest;
import com.hmi.skincare_cosmetic.dto.ReviewResponseDTO;
import com.hmi.skincare_cosmetic.dto.SkinTypeDTO;
import com.hmi.skincare_cosmetic.dto.UserDTO;
import com.hmi.skincare_cosmetic.entity.Brand;
import com.hmi.skincare_cosmetic.entity.Category;
import com.hmi.skincare_cosmetic.entity.Order;
import com.hmi.skincare_cosmetic.entity.Payment;
import com.hmi.skincare_cosmetic.entity.Product;
import com.hmi.skincare_cosmetic.entity.Review;
import com.hmi.skincare_cosmetic.entity.SkinType;
import com.hmi.skincare_cosmetic.entity.User;
import com.hmi.skincare_cosmetic.repository.ProductCategoryRepository;
import com.hmi.skincare_cosmetic.service.BrandService;
import com.hmi.skincare_cosmetic.service.CategoryService;
import com.hmi.skincare_cosmetic.service.FileService;
import com.hmi.skincare_cosmetic.service.OrderService;
import com.hmi.skincare_cosmetic.service.PaymentService;
import com.hmi.skincare_cosmetic.service.ProductService;
import com.hmi.skincare_cosmetic.service.ReviewService;
import com.hmi.skincare_cosmetic.service.SkinTypeService;
import com.hmi.skincare_cosmetic.service.UserService;

@RestController
@RequestMapping("/admin")
@CrossOrigin(origins = "*")
public class AdminController {

	private final UserService userService;
	private final ProductService productService;
	private final CategoryService categoryService;
	private final BrandService brandService;
	private final SkinTypeService skinTypeService;
	private final OrderService orderService;
	private final PaymentService paymentService;
	private final ReviewService reviewService;
	private final JavaMailSender mailSender;
	private final FileService fileService;
	private final ProductCategoryRepository productCategoryRepository;



	public AdminController(UserService userService, ProductService productService, CategoryService categoryService,
			BrandService brandService, SkinTypeService skinTypeService, OrderService orderService,
			PaymentService paymentService, ReviewService reviewService, JavaMailSender mailSender,
			FileService fileService, ProductCategoryRepository productCategoryRepository) {
		super();
		this.userService = userService;
		this.productService = productService;
		this.categoryService = categoryService;
		this.brandService = brandService;
		this.skinTypeService = skinTypeService;
		this.orderService = orderService;
		this.paymentService = paymentService;
		this.reviewService = reviewService;
		this.mailSender = mailSender;
		this.fileService = fileService;
		this.productCategoryRepository = productCategoryRepository;
	}

	// ==================== USER MANAGEMENT ====================

	

	// Get all users (already have this)
	@GetMapping("/users")
	public ResponseEntity<List<UserDTO>> getAllUsers() {
	    return ResponseEntity.ok(userService.findAllUsersWithOrderCounts());
	}

	// Get user by id (already have this)
	@GetMapping("/users/{id}")
	public ResponseEntity<UserDTO> getUserById(@PathVariable Long id) {
	    UserDTO userDTO = userService.getUserWithOrderCount(id);
	    return ResponseEntity.ok(userDTO);
	}

	@PostMapping("/users/create")
	public ResponseEntity<User> createUser(@RequestBody Map<String, Object> userData) {

		User newUser = new User();
		newUser.setName((String) userData.get("name"));
		newUser.setEmail((String) userData.get("email"));
		newUser.setRole((String) userData.get("role"));
		newUser.setStatus("Active"); // 🔥 Set default status

		// Encode password
		String rawPassword = (String) userData.get("password");
		org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder encoder = new org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder();
		String encodedPassword = encoder.encode(rawPassword);
		newUser.setPassword(encodedPassword);

		newUser.setCreatedAt(LocalDateTime.now());

		User createdUser = userService.createUser(newUser);
		return ResponseEntity.ok(createdUser);
	}

	// Update user
	@PutMapping("/users/update/{id}")
	public ResponseEntity<User> updateUser(@PathVariable Long id, @RequestBody Map<String, Object> userData) {

		User existingUser = userService.findUserById(id)
				.orElseThrow(() -> new RuntimeException("User not found with id: " + id));

		// Update name
		if (userData.containsKey("name")) {
			existingUser.setName((String) userData.get("name"));
		}

		// Update email
		if (userData.containsKey("email")) {
			existingUser.setEmail((String) userData.get("email"));
		}

		// Update role
		if (userData.containsKey("role")) {
			existingUser.setRole((String) userData.get("role"));
		}

		// Update password (if provided and not empty)
		if (userData.containsKey("password") && userData.get("password") != null) {
			String newPassword = (String) userData.get("password");
			if (!newPassword.isEmpty()) {
				org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder encoder = new org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder();
				existingUser.setPassword(encoder.encode(newPassword));
			}
		}

		User updatedUser = userService.updateUser(existingUser, id);
		return ResponseEntity.ok(updatedUser);
	}

	//Update user role only
	@PutMapping("/users/{id}/role")
	public ResponseEntity<User> updateUserRole(@PathVariable Long id, @RequestParam String role) {

		User user = userService.findUserById(id)
				.orElseThrow(() -> new RuntimeException("User not found with id: " + id));

		user.setRole(role);
		User updatedUser = userService.updateUser(user, id);
		return ResponseEntity.ok(updatedUser);
	}

	//Update user status only
	@PutMapping("/users/{id}/status")
	public ResponseEntity<User> updateUserStatus(@PathVariable Long id, @RequestParam String status) {

		User user = userService.findUserById(id)
				.orElseThrow(() -> new RuntimeException("User not found with id: " + id));

		user.setStatus(status);
		User updatedUser = userService.updateUser(user, id);
		return ResponseEntity.ok(updatedUser);
	}

	// Delete user (already have this)
	@DeleteMapping("/users/delete/{id}")
	public ResponseEntity<String> deleteUser(@PathVariable Long id) {
		userService.deleteUser(id);
		return ResponseEntity.ok("User deleted successfully");
	}
	// ==================== PRODUCT MANAGEMENT ====================

	@GetMapping("/products")
	public ResponseEntity<List<Product>> getAllProducts() {
		return ResponseEntity.ok(productService.findAllProducts());
	}

	@GetMapping("/products/{id}")
	public ResponseEntity<Product> getProductById(@PathVariable Long id) {
		Product product = productService.findProductById(id)
				.orElseThrow(() -> new RuntimeException("Product not found with id: " + id));
		return ResponseEntity.ok(product);
	}

	//Create Product with Image Upload
	@PostMapping(value = "/products/create", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	public ResponseEntity<Product> createProduct(@RequestPart("product") ProductCreateRequest request,
			@RequestPart(value = "image", required = false) MultipartFile image) throws IOException {

		System.out.println("🔥 Received request: " + request);

		Product product = new Product();
		product.setName(request.getName());
		product.setPrice(request.getPrice());
		product.setDescription(request.getDescription());
		product.setStock(request.getStock());

		if (image != null && !image.isEmpty()) {
			String imageUrl = fileService.saveImage(image);
			product.setImageUrl(imageUrl);
		}

		Product newProduct = productService.createProduct(product, request.getBrandId(), request.getCategoryIds(),
				request.getSkinTypeIds());

		return ResponseEntity.ok(newProduct);
	}

	//Update Product with Image Upload
	@PutMapping(value = "/products/update/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	public ResponseEntity<Product> updateProduct(@PathVariable Long id,
			@RequestPart("product") ProductCreateRequest request, // ProductCreateRequest
			@RequestPart(value = "image", required = false) MultipartFile image) throws IOException {

		System.out.println("🔥=== UPDATE PRODUCT ===");
		System.out.println("Product ID: " + id);
		System.out.println("Product name: " + request.getName());

		Product existingProduct = productService.findProductById(id)
				.orElseThrow(() -> new RuntimeException("Product not found with id: " + id));

		// Update data
		existingProduct.setName(request.getName());
		existingProduct.setPrice(request.getPrice());
		existingProduct.setDescription(request.getDescription());
		existingProduct.setStock(request.getStock());

		// Upload new image if present
		if (image != null && !image.isEmpty()) {
			String imageUrl = fileService.saveImage(image);
			existingProduct.setImageUrl(imageUrl);
		}

		Product updatedProduct = productService.updateProduct(id, existingProduct, request.getBrandId(),
				request.getCategoryIds(), request.getSkinTypeIds());

		return ResponseEntity.ok(updatedProduct);
	}

	@DeleteMapping("/products/delete/{id}")
	public ResponseEntity<String> deleteProduct(@PathVariable Long id) {
		productService.deleteProduct(id);
		return ResponseEntity.ok("Product deleted successfully");
	}

	// ==================== CATEGORY MANAGEMENT ====================

	@GetMapping("/categories")
	public ResponseEntity<List<CategoryDTO>> getAllCategories() {
	    List<Category> categories = categoryService.findAllCategory();
	    List<CategoryDTO> dtos = new ArrayList<>();
	    
	    for (Category category : categories) {
	        int productCount = productCategoryRepository.countByCategoryId(category.getId());
	        dtos.add(new CategoryDTO(category, productCount));
	    }
	    return ResponseEntity.ok(dtos);
	}

	@GetMapping("/categories/{id}")
	public ResponseEntity<CategoryDTO> getCategoryById(@PathVariable Long id) {
	    Category category = categoryService.findCategoryById(id)
	        .orElseThrow(() -> new RuntimeException("Category not found with id: " + id));
	    int productCount = productCategoryRepository.countByCategoryId(category.getId());
	    return ResponseEntity.ok(new CategoryDTO(category, productCount));
	}

	@GetMapping("/categories/slug/{slug}")
	public ResponseEntity<CategoryDTO> getCategoryBySlug(@PathVariable String slug) {
	    Category category = categoryService.findCategoryBySlug(slug)
	        .orElseThrow(() -> new RuntimeException("Category not found with slug: " + slug));
	    int productCount = productCategoryRepository.countByCategoryId(category.getId());
	    return ResponseEntity.ok(new CategoryDTO(category, productCount));
	}

	@PostMapping("/categories/create")
	public ResponseEntity<Category> createCategory(@RequestBody Category category) {
	    Category newCategory = categoryService.createCategory(category);
	    return ResponseEntity.ok(newCategory);
	}

	@PutMapping("/categories/update/{id}")
	public ResponseEntity<Category> updateCategory(@RequestBody Category category, @PathVariable Long id) {
	    Category updatedCategory = categoryService.updateCategory(category, id);
	    return ResponseEntity.ok(updatedCategory);
	}

	@DeleteMapping("/categories/delete/{id}")
	public ResponseEntity<String> deleteCategory(@PathVariable Long id) {
	    // Check if category has products before deleting
	    int productCount = productCategoryRepository.countByCategoryId(id);
	    if (productCount > 0) {
	        return ResponseEntity.badRequest().body("Cannot delete category with existing products");
	    }
	    categoryService.deleteCategory(id);
	    return ResponseEntity.ok("Category deleted successfully");
	}
	// ==================== BRAND MANAGEMENT ====================

	@GetMapping("/brands")
	public ResponseEntity<List<BrandDTO>> getAllBrands() {
	    List<Brand> brands = brandService.findAllBrand();
	    List<BrandDTO> dtos = new ArrayList<>();
	    
	    // ✅ Bulk fetch product counts if needed
	    for (Brand brand : brands) {
	        int productCount = brand.getProducts() != null ? brand.getProducts().size() : 0;
	        dtos.add(new BrandDTO(brand, productCount));
	    }
	    return ResponseEntity.ok(dtos);
	}

	@GetMapping("/brands/{id}")
	public ResponseEntity<BrandDTO> getBrandById(@PathVariable Long id) {
	    Brand brand = brandService.findBrandById(id)
	        .orElseThrow(() -> new RuntimeException("Brand not found with id: " + id));
	    int productCount = brand.getProducts() != null ? brand.getProducts().size() : 0;
	    return ResponseEntity.ok(new BrandDTO(brand, productCount));
	}

	@GetMapping("/brands/slug/{slug}")
	public ResponseEntity<BrandDTO> getBrandBySlug(@PathVariable String slug) {
	    Brand brand = brandService.findBrandBySlug(slug)
	        .orElseThrow(() -> new RuntimeException("Brand not found with slug: " + slug));
	    int productCount = brand.getProducts() != null ? brand.getProducts().size() : 0;
	    return ResponseEntity.ok(new BrandDTO(brand, productCount));
	}

	@PostMapping("/brands/create")
	public ResponseEntity<Brand> createBrand(@RequestBody Brand brand) {
	    Brand newBrand = brandService.createBrand(brand);
	    return ResponseEntity.ok(newBrand);
	}

	@PutMapping("/brands/update/{id}")
	public ResponseEntity<Brand> updateBrand(@RequestBody Brand brand, @PathVariable Long id) {
	    Brand updatedBrand = brandService.updateBrand(brand, id);
	    return ResponseEntity.ok(updatedBrand);
	}

	@DeleteMapping("/brands/delete/{id}")
	public ResponseEntity<String> deleteBrand(@PathVariable Long id) {
	    // Check if brand has products before deleting
	    Brand brand = brandService.findBrandById(id)
	        .orElseThrow(() -> new RuntimeException("Brand not found with id: " + id));
	    
	    int productCount = brand.getProducts() != null ? brand.getProducts().size() : 0;
	    if (productCount > 0) {
	        return ResponseEntity.badRequest().body("Cannot delete brand with existing products");
	    }
	    brandService.deleteBrand(id);
	    return ResponseEntity.ok("Brand deleted successfully");
	}
	// ==================== SKIN TYPE MANAGEMENT ====================

	@GetMapping("/skin-types")
	public ResponseEntity<List<SkinTypeDTO>> getAllSkinTypes() {
	    List<SkinType> skinTypes = skinTypeService.findAllSkinType();
	    List<SkinTypeDTO> dtos = new ArrayList<>();
	    
	    for (SkinType skinType : skinTypes) {
	        int productCount = skinType.getProductSkinTypes() != null ? skinType.getProductSkinTypes().size() : 0;
	        dtos.add(new SkinTypeDTO(skinType, productCount));
	    }
	    return ResponseEntity.ok(dtos);
	}

	@GetMapping("/skin-types/{id}")
	public ResponseEntity<SkinTypeDTO> getSkinTypeById(@PathVariable Long id) {
	    SkinType skinType = skinTypeService.findSkinTypeById(id)
	        .orElseThrow(() -> new RuntimeException("SkinType not found with id: " + id));
	    int productCount = skinType.getProductSkinTypes() != null ? skinType.getProductSkinTypes().size() : 0;
	    return ResponseEntity.ok(new SkinTypeDTO(skinType, productCount));
	}

	@GetMapping("/skin-types/slug/{slug}")
	public ResponseEntity<SkinTypeDTO> getSkinTypeBySlug(@PathVariable String slug) {
	    SkinType skinType = skinTypeService.findSkinTypeBySlug(slug)
	        .orElseThrow(() -> new RuntimeException("SkinType not found with slug: " + slug));
	    int productCount = skinType.getProductSkinTypes() != null ? skinType.getProductSkinTypes().size() : 0;
	    return ResponseEntity.ok(new SkinTypeDTO(skinType, productCount));
	}

	@PostMapping("/skin-types/create")
	public ResponseEntity<SkinType> createSkinType(@RequestBody SkinType skinType) {
	    SkinType newSkinType = skinTypeService.createSkinType(skinType);
	    return ResponseEntity.ok(newSkinType);
	}

	@PutMapping("/skin-types/update/{id}")
	public ResponseEntity<SkinType> updateSkinType(@RequestBody SkinType skinType, @PathVariable Long id) {
	    SkinType updatedSkinType = skinTypeService.updateSkinType(skinType, id);
	    return ResponseEntity.ok(updatedSkinType);
	}

	@DeleteMapping("/skin-types/delete/{id}")
	public ResponseEntity<String> deleteSkinType(@PathVariable Long id) {
	    // Check if skin type has products before deleting
	    SkinType skinType = skinTypeService.findSkinTypeById(id)
	        .orElseThrow(() -> new RuntimeException("SkinType not found with id: " + id));
	    
	    int productCount = skinType.getProductSkinTypes() != null ? skinType.getProductSkinTypes().size() : 0;
	    if (productCount > 0) {
	        return ResponseEntity.badRequest().body("Cannot delete skin type with existing products");
	    }
	    skinTypeService.deleteSkinType(id);
	    return ResponseEntity.ok("SkinType deleted successfully");
	}

	// ==================== ORDER MANAGEMENT (ADMIN) ====================

	@GetMapping("/orders")
	public ResponseEntity<List<Order>> getAllOrders() {
	    return ResponseEntity.ok(orderService.findAllOrders());
	}

	@GetMapping("/orders/recent")
	public ResponseEntity<List<Order>> getRecentOrders() {
	    return ResponseEntity.ok(orderService.getRecentOrders());
	}

	@GetMapping("/orders/status/{status}")
	public ResponseEntity<List<Order>> getOrdersByStatus(@PathVariable String status) {
	    return ResponseEntity.ok(orderService.findOrdersByStatus(status));
	}

	@GetMapping("/orders/stats")
	public ResponseEntity<Map<String, Object>> getOrderStats() {
	    Map<String, Object> stats = new HashMap<>();
	    stats.put("totalOrders", orderService.getTotalOrders());
	    stats.put("pendingOrders", orderService.getPendingOrders());
	    stats.put("totalRevenue", orderService.getTotalRevenue());
	    stats.put("shippedOrders", orderService.findOrdersByStatus("SHIPPED").size());
	    stats.put("deliveredOrders", orderService.findOrdersByStatus("DELIVERED").size());
	    stats.put("cancelledOrders", orderService.findOrdersByStatus("CANCELLED").size());
	    return ResponseEntity.ok(stats);
	}

	@PutMapping("/orders/{id}/status")
	public ResponseEntity<Order> updateOrderStatus(
	        @PathVariable Long id,
	        @RequestParam String status) {
	    Order updatedOrder = orderService.updateOrderStatus(id, status);
	    return ResponseEntity.ok(updatedOrder);
	}

	@DeleteMapping("/orders/{id}")
	public ResponseEntity<String> deleteOrder(@PathVariable Long id) {
	    orderService.deleteOrder(id);
	    return ResponseEntity.ok("Order deleted successfully");
	}

	// ==================== PAYMENT MANAGEMENT ====================

	@GetMapping("/payments")
	public ResponseEntity<List<Payment>> getAllPayments() {
	    return ResponseEntity.ok(paymentService.getAllPayments());
	}

	@GetMapping("/payments/pending")
	public ResponseEntity<List<Payment>> getPendingPayments() {
	    return ResponseEntity.ok(paymentService.getPendingPayments());
	}

	@GetMapping("/payments/{id}")
	public ResponseEntity<Payment> getPaymentById(@PathVariable Long id) {
	    Payment payment = paymentService.getPaymentById(id)
	            .orElseThrow(() -> new RuntimeException("Payment not found with id: " + id));
	    return ResponseEntity.ok(payment);
	}

	@GetMapping("/payments/order/{orderId}")
	public ResponseEntity<Payment> getPaymentByOrderId(@PathVariable Long orderId) {
	    Payment payment = paymentService.getPaymentByOrderId(orderId)
	            .orElseThrow(() -> new RuntimeException("Payment not found for order: " + orderId));
	    return ResponseEntity.ok(payment);
	}

	@PutMapping("/payments/{id}/approve")
	public ResponseEntity<Payment> approvePayment(
	        @PathVariable Long id,
	        @RequestParam(required = false) String adminNote,
	        @RequestParam(required = false) String transactionId) {
	    Payment payment = paymentService.approvePayment(id, adminNote, transactionId);
	    return ResponseEntity.ok(payment);
	}

	@PutMapping("/payments/{id}/reject")
	public ResponseEntity<Payment> rejectPayment(
	        @PathVariable Long id,
	        @RequestParam String adminNote) {
	    Payment payment = paymentService.rejectPayment(id, adminNote);
	    return ResponseEntity.ok(payment);
	}

	@DeleteMapping("/payments/{id}")
	public ResponseEntity<String> deletePayment(@PathVariable Long id) {
	    paymentService.deletePayment(id);
	    return ResponseEntity.ok("Payment deleted successfully");
	}

	@GetMapping("/payments/stats")
	public ResponseEntity<Map<String, Object>> getPaymentStats() {
	    Map<String, Object> stats = new HashMap<>();
	    stats.put("totalPayments", paymentService.getTotalPayments());
	    stats.put("pendingPayments", paymentService.getPendingPaymentsCount());
	    stats.put("totalRevenue", paymentService.getTotalSuccessAmount());
	    stats.put("successPayments", paymentService.getPaymentsByStatus("SUCCESS").size());
	    stats.put("failedPayments", paymentService.getPaymentsByStatus("FAILED").size());
	    return ResponseEntity.ok(stats);
	}

	// ==================== REVIEW MANAGEMENT ====================

	@GetMapping("/reviews")
	public ResponseEntity<List<ReviewResponseDTO>> getAllReviews() {
	    List<Review> reviews = reviewService.findAllReviews();
	    List<ReviewResponseDTO> dtos = reviews.stream()
	        .map(ReviewResponseDTO::new)
	        .collect(Collectors.toList());
	    return ResponseEntity.ok(dtos);
	}

	@GetMapping("/reviews/{id}")
	public ResponseEntity<ReviewResponseDTO> getReviewById(@PathVariable Long id) {
	    Review review = reviewService.findReviewById(id)
	            .orElseThrow(() -> new RuntimeException("Review not found with id: " + id));
	    return ResponseEntity.ok(new ReviewResponseDTO(review));
	}

	@DeleteMapping("/reviews/delete/{id}")
	public ResponseEntity<String> deleteReviewByAdmin(@PathVariable Long id) {
	    reviewService.deleteReview(id);
	    return ResponseEntity.ok("Review deleted successfully by Admin");
	}

	// ==================== TEST EMAIL ====================

	@GetMapping("/test-email")
	public String testEmail(@RequestParam String email) {
	    try {
	        SimpleMailMessage message = new SimpleMailMessage();
	        message.setTo(email);
	        message.setSubject("Test Email from LUMIÈRE");
	        message.setText("This is a test email from Spring Boot! Your email configuration is working.");
	        message.setFrom("kyawminhan2611@gmail.com");
	        
	        mailSender.send(message);
	        return "✅ Email sent successfully to " + email;
	    } catch (Exception e) {
	        return "❌ Failed: " + e.getMessage();
	    }
	}
}