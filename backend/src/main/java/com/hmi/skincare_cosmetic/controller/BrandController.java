package com.hmi.skincare_cosmetic.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.hmi.skincare_cosmetic.entity.Brand;
import com.hmi.skincare_cosmetic.service.BrandService;

@RestController
@RequestMapping("/brands")
@CrossOrigin(origins = "*")
public class BrandController {
	private final BrandService brandService;

	public BrandController(BrandService brandService) {
		super();
		this.brandService = brandService;
	}
	
	@PostMapping("/create")
	public ResponseEntity<Brand> createBrand(@RequestBody Brand brand){
		Brand newBrand=brandService.createBrand(brand);
		return ResponseEntity.ok(newBrand);
	}
	
	@GetMapping("/all")
	public ResponseEntity<List<Brand>> getAllBrands(){
		List<Brand> brands=brandService.findAllBrand();
		return ResponseEntity.ok(brands);
	}
	
	@PutMapping("/update/{id}")
	public ResponseEntity<Brand> updateBrand(@RequestBody Brand brand, @PathVariable Long id){
		Brand updateBrand=brandService.updateBrand(brand, id);
		return ResponseEntity.ok(updateBrand);
	}
	
	@DeleteMapping("/delete/{id}")
	public ResponseEntity<String> deleteBrand(@PathVariable Long id){
		brandService.deleteBrand(id);
		return ResponseEntity.ok("Delete Successful.");
	}
	
	@GetMapping("/{id}")
	public ResponseEntity<Brand> getBrandById(@PathVariable Long id){
	    Brand brand = brandService.findBrandById(id)
	        .orElseThrow(() -> new RuntimeException("Brand not found with id: " + id));
	    return ResponseEntity.ok(brand);
	}
	
}
