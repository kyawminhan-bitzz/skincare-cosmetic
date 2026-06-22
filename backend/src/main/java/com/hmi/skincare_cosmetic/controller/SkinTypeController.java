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

import com.hmi.skincare_cosmetic.entity.SkinType;
import com.hmi.skincare_cosmetic.service.SkinTypeService;

@RestController
@RequestMapping("/skintype")
@CrossOrigin(origins = "*")
public class SkinTypeController {
	private final SkinTypeService skinTypeService;

	public SkinTypeController(SkinTypeService skinTypeService) {
		super();
		this.skinTypeService = skinTypeService;
	}
	
	
	@PostMapping("/create")
	public ResponseEntity<SkinType> createSkinType(@RequestBody SkinType skinType){
		SkinType newSkinType=skinTypeService.createSkinType(skinType);
		return ResponseEntity.ok(newSkinType);
	}
	
	@GetMapping("/all")
	public ResponseEntity<List<SkinType>> getAllSkinType(){
		List<SkinType> skinTypes=skinTypeService.findAllSkinType();
		return ResponseEntity.ok(skinTypes);
	}
	
	@PutMapping("/update/{id}")
	public ResponseEntity<SkinType> updateSkinType(@RequestBody SkinType skinType, @PathVariable Long id){
		SkinType updateBrand=skinTypeService.updateSkinType(skinType, id);
		return ResponseEntity.ok(updateBrand);
	}
	
	@DeleteMapping("/delete/{id}")
	public ResponseEntity<String> deleteSkinType(@PathVariable Long id){
		skinTypeService.deleteSkinType(id);
		return ResponseEntity.ok("Delete Successful.");
	}
	
	@GetMapping("/{id}")
	public ResponseEntity<SkinType> getSkinTypeById(@PathVariable Long id){
		SkinType skinType = skinTypeService.findSkinTypeById(id)
		        .orElseThrow(() -> new RuntimeException("SkinType not found with id: " + id));
		    return ResponseEntity.ok(skinType);
	}
}
