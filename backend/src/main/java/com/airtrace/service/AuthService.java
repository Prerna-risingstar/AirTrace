package com.airtrace.service;

import com.airtrace.dto.JwtResponse;
import com.airtrace.dto.LoginRequest;
import com.airtrace.dto.RegisterRequest;
import com.airtrace.entity.User;
import com.airtrace.entity.enums.Role;
import com.airtrace.exception.BadRequestException;
import com.airtrace.repository.UserRepository;
import com.airtrace.security.JwtUtils;
import com.airtrace.security.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder encoder;

    @Autowired
    private JwtUtils jwtUtils;

    @Autowired
    private AuditService auditService;

    public JwtResponse authenticateUser(LoginRequest loginRequest) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginRequest.getUsername(), loginRequest.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtUtils.generateJwtToken(authentication);

        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        String role = userDetails.getAuthorities().iterator().next().getAuthority();

        auditService.logAction(userDetails.getUsername(), role, "LOGIN", "User", userDetails.getId().toString(), null, "SUCCESS", null);

        return new JwtResponse(jwt, "Bearer", userDetails.getId(), userDetails.getUsername(),
                userDetails.getEmail(), userDetails.getFullName(), role);
    }

    @Transactional
    public User registerUser(RegisterRequest registerRequest) {
        if (userRepository.existsByUsername(registerRequest.getUsername())) {
            throw new BadRequestException("Error: Username is already taken!");
        }

        if (userRepository.existsByEmail(registerRequest.getEmail())) {
            throw new BadRequestException("Error: Email is already in use!");
        }

        Role userRole = registerRequest.getRole() != null ? registerRequest.getRole() : Role.ROLE_PASSENGER;

        User user = User.builder()
                .username(registerRequest.getUsername())
                .email(registerRequest.getEmail())
                .password(encoder.encode(registerRequest.getPassword()))
                .fullName(registerRequest.getFullName())
                .role(userRole)
                .build();

        User saved = userRepository.save(user);

        auditService.logAction(saved.getUsername(), userRole.name(), "REGISTER", "User", saved.getId().toString(), null, "CREATED", null);

        return saved;
    }
}
