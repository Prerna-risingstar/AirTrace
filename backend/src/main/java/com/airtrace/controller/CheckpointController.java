package com.airtrace.controller;

import com.airtrace.entity.Checkpoint;
import com.airtrace.repository.CheckpointRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/checkpoints")
public class CheckpointController {

    @Autowired
    private CheckpointRepository checkpointRepository;

    @GetMapping
    public ResponseEntity<List<Checkpoint>> getCheckpoints(@RequestParam(value = "airportCode", required = false) String airportCode) {
        if (airportCode != null && !airportCode.isEmpty()) {
            return ResponseEntity.ok(checkpointRepository.findByAirportCode(airportCode));
        }
        return ResponseEntity.ok(checkpointRepository.findAll());
    }
}
