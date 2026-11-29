package com.tssconsultancy.url_sortner_app.contollers.v1;

import com.tssconsultancy.url_sortner_app.dtos.PageResponse;
import com.tssconsultancy.url_sortner_app.dtos.payment.PaymentRequestDto;
import com.tssconsultancy.url_sortner_app.dtos.payment.PaymentResponseDto;
import com.tssconsultancy.url_sortner_app.security.UserPrincipal;
import com.tssconsultancy.url_sortner_app.services.interfaces.IPaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/payments")
@RequiredArgsConstructor
public class PaymentController {
    private final IPaymentService paymentService;

    @PostMapping
    public ResponseEntity<PaymentResponseDto> initiatePayment(
            @RequestBody PaymentRequestDto dto,
            @AuthenticationPrincipal UserPrincipal currentUser) {
        if (currentUser == null || currentUser.getId() == null) {
            throw new RuntimeException("User is not authenticated");
        }
        Long userId = currentUser.getId();

        PaymentResponseDto response = paymentService.initiatePayment(
                userId,
                dto.getUrlId(),
                dto.getPaymentType()
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<PageResponse<PaymentResponseDto>> getUserPayments(@RequestParam(defaultValue = "0") Integer page,
                                                                            @RequestParam(defaultValue = "5") Integer size,
                                                                            @AuthenticationPrincipal UserPrincipal currentUser)
    {
        Long userId = currentUser.getId();
        Pageable pageable = PageRequest.of(page, size);
        PageResponse<PaymentResponseDto> payments = paymentService.getUserPayments(userId, pageable);
        return ResponseEntity.ok(payments);
    }

    @GetMapping("/{id}")
    public ResponseEntity<PaymentResponseDto> getPaymentById(@PathVariable("id") Long paymentId,
                                                             @AuthenticationPrincipal UserPrincipal currentUser)
    {
        Long userId = currentUser.getId();
        PaymentResponseDto payment = paymentService.getPaymentById(paymentId, userId);
        return ResponseEntity.ok(payment);
    }

    @PostMapping("/{id}/process")
    public ResponseEntity<PaymentResponseDto> processPayment(
            @PathVariable("id") Long paymentId,
            @AuthenticationPrincipal UserPrincipal currentUser) {

        if (currentUser == null) {
            throw new RuntimeException("User is not authenticated");
        }
        PaymentResponseDto response = paymentService.processPayment(paymentId, currentUser.getId());
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{id}/cancel")
    public ResponseEntity<PaymentResponseDto> cancelPayment(
            @PathVariable("id") Long paymentId,
            @AuthenticationPrincipal UserPrincipal currentUser) {

        Long userId = currentUser.getId();
        PaymentResponseDto response = paymentService.cancelPayment(paymentId, userId);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}/receipt")
    public ResponseEntity<PaymentResponseDto> getPaymentReceipt(
            @PathVariable("id") Long paymentId,
            @AuthenticationPrincipal UserPrincipal currentUser) {
        Long userId = currentUser.getId();
        PaymentResponseDto response = paymentService.getPaymentById(paymentId, userId);
        return ResponseEntity.ok(response);
    }
}
