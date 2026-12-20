package com.airtrace.controller;

import com.airtrace.dto.BaggageDto;
import com.airtrace.repository.BaggageRepository;
import com.airtrace.service.BaggageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/public")
public class PublicController {

    @Autowired
    private BaggageRepository baggageRepository;

    @Autowired
    private BaggageService baggageService;

    @GetMapping("/track")
    public ResponseEntity<List<BaggageDto>> trackByPnr(
            @RequestParam("pnr") String pnr,
            @RequestParam(value = "name", required = false) String name) {
        List<BaggageDto> matches = baggageRepository.findByPnr(pnr.trim().toUpperCase()).stream()
                .filter(b -> name == null || name.isBlank() ||
                        (b.getPassenger() != null && b.getPassenger().getFullName().toLowerCase().contains(name.trim().toLowerCase())))
                .map(baggageService::mapToDto)
                .collect(Collectors.toList());
        return ResponseEntity.ok(matches);
    }
}
