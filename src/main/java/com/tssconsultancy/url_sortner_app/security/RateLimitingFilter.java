package com.tssconsultancy.url_sortner_app.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

@Component
@Slf4j
public class RateLimitingFilter extends OncePerRequestFilter {

    private static final int MAX_REQUESTS_PER_MINUTE = 120;
    private static final long WINDOW_MILLIS = 60_000L;

    private static class RequestCount {
        final AtomicInteger count = new AtomicInteger(0);
        volatile long windowStart = System.currentTimeMillis();

        boolean isExpired(long now) {
            return (now - windowStart) > WINDOW_MILLIS;
        }

        int increment(long now) {
            if (isExpired(now)) {
                synchronized (this) {
                    if (isExpired(now)) {
                        windowStart = now;
                        count.set(0);
                    }
                }
            }
            return count.incrementAndGet();
        }
    }

    private final Map<String, RequestCount> clientMap = new ConcurrentHashMap<>();

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {

        String clientIp = extractClientIp(request);
        long now = System.currentTimeMillis();

        RequestCount reqCount = clientMap.computeIfAbsent(clientIp, k -> new RequestCount());
        int currentRequests = reqCount.increment(now);

        if (clientMap.size() > 5000) {
            cleanupStaleEntries(now);
        }

        if (currentRequests > MAX_REQUESTS_PER_MINUTE) {
            log.warn("Rate limit exceeded for IP: {}. Requests in window: {}", clientIp, currentRequests);
            response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
            response.getWriter().write("{\"message\":\"Rate limit exceeded. Too many requests. Please try again after 1 minute.\"}");
            return;
        }

        filterChain.doFilter(request, response);
    }

    private void cleanupStaleEntries(long now) {
        clientMap.entrySet().removeIf(entry -> entry.getValue().isExpired(now));
    }

    private String extractClientIp(HttpServletRequest request) {
        String xForwardedFor = request.getHeader("X-Forwarded-For");
        if (StringUtils.hasText(xForwardedFor)) {
            return xForwardedFor.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
