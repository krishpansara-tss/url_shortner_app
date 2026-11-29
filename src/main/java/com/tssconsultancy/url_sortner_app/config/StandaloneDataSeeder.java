package com.tssconsultancy.url_sortner_app.config;

import com.tssconsultancy.url_sortner_app.constants.SystemConfigConstants;
import com.tssconsultancy.url_sortner_app.entities.Payment;
import com.tssconsultancy.url_sortner_app.entities.SystemConfig;
import com.tssconsultancy.url_sortner_app.entities.Url;
import com.tssconsultancy.url_sortner_app.entities.User;
import com.tssconsultancy.url_sortner_app.enums.PaymentStatus;
import com.tssconsultancy.url_sortner_app.enums.PaymentType;
import com.tssconsultancy.url_sortner_app.enums.UrlStatus;
import com.tssconsultancy.url_sortner_app.enums.UserStatus;
import com.tssconsultancy.url_sortner_app.enums.UserTypes;
import com.tssconsultancy.url_sortner_app.repositories.PaymentRepository;
import com.tssconsultancy.url_sortner_app.repositories.SystemConfigRepository;
import com.tssconsultancy.url_sortner_app.repositories.UrlRepository;
import com.tssconsultancy.url_sortner_app.repositories.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

@Component
@Profile("standalone")
@RequiredArgsConstructor
@Slf4j
public class StandaloneDataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final UrlRepository urlRepository;
    private final PaymentRepository paymentRepository;
    private final SystemConfigRepository systemConfigRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        seedConfigIfMissing(SystemConfigConstants.MAX_VISITS_PER_FREE_URL, "105", "Maximum visits allowed for free short URLs");
        seedConfigIfMissing(SystemConfigConstants.FREE_URL_QUOTA_PER_USER, "10", "Free URL quota per user");
        seedConfigIfMissing(SystemConfigConstants.RENEWAL_FEE, "50.0", "Fee charged for short URL renewal");
        seedConfigIfMissing(SystemConfigConstants.RENEWAL_VISITS_GRANTED, "500", "Number of visits granted per renewal");
        seedConfigIfMissing(SystemConfigConstants.PRICE_PER_ADDITIONAL_SLOT, "20.0", "Price per additional URL slot");
        seedConfigIfMissing(SystemConfigConstants.PRICE_CUSTOM_ALIAS, "100.0", "Price for a custom alias URL");

        if (userRepository.count() > 0) {
            logBanner();
            return;
        }

        // Save once, then mark verified because @PrePersist initializes verified=false
        User admin = new User("Admin User", "admin@linksnap.local", passwordEncoder.encode("Admin@12345"));
        admin.setRole(UserTypes.ADMIN);
        admin.setStatus(UserStatus.ACTIVE);
        admin.setRemainingUrlSlots(50);
        admin = userRepository.save(admin);
        admin.setVerified(true);
        admin = userRepository.save(admin);

        User demo = new User("Demo User", "demo@linksnap.local", passwordEncoder.encode("User@12345"));
        demo.setRole(UserTypes.USER);
        demo.setStatus(UserStatus.ACTIVE);
        demo.setRemainingUrlSlots(10);
        demo = userRepository.save(demo);
        demo.setVerified(true);
        demo = userRepository.save(demo);

        Url docsUrl = new Url();
        docsUrl.setShortUrl("docs-guide");
        docsUrl.setLongUrl("https://spring.io/projects/spring-boot");
        docsUrl.setUrlStatus(UrlStatus.ACTIVE);
        docsUrl.setVisitLimit(105);
        docsUrl.setRemainingVisits(91);
        docsUrl.setTotalVisits(14);
        docsUrl.setUser(demo);
        docsUrl.setExpiresAt(LocalDateTime.now().plusYears(1));
        docsUrl.setLastAccessedAt(LocalDateTime.now().minusHours(2));
        docsUrl = urlRepository.save(docsUrl);

        Url reactUrl = new Url();
        reactUrl.setShortUrl("react-ui");
        reactUrl.setLongUrl("https://react.dev/learn");
        reactUrl.setUrlStatus(UrlStatus.ACTIVE);
        reactUrl.setVisitLimit(105);
        reactUrl.setRemainingVisits(100);
        reactUrl.setTotalVisits(5);
        reactUrl.setUser(demo);
        reactUrl.setExpiresAt(LocalDateTime.now().plusYears(1));
        reactUrl.setLastAccessedAt(LocalDateTime.now().minusHours(5));
        urlRepository.save(reactUrl);

        Url expiredUrl = new Url();
        expiredUrl.setShortUrl("expired-link");
        expiredUrl.setLongUrl("https://developer.mozilla.org/en-US/docs/Web/HTTP");
        expiredUrl.setUrlStatus(UrlStatus.EXPIRED);
        expiredUrl.setVisitLimit(105);
        expiredUrl.setRemainingVisits(0);
        expiredUrl.setTotalVisits(105);
        expiredUrl.setUser(demo);
        expiredUrl.setExpiresAt(LocalDateTime.now().plusMonths(6));
        expiredUrl.setLastAccessedAt(LocalDateTime.now().minusDays(1));
        urlRepository.save(expiredUrl);

        Url pendingAliasUrl = new Url();
        pendingAliasUrl.setShortUrl("custom-promo");
        pendingAliasUrl.setLongUrl("https://www.postgresql.org/docs/");
        pendingAliasUrl.setUrlStatus(UrlStatus.INACTIVE);
        pendingAliasUrl.setVisitLimit(105);
        pendingAliasUrl.setRemainingVisits(105);
        pendingAliasUrl.setTotalVisits(0);
        pendingAliasUrl.setUser(demo);
        pendingAliasUrl.setExpiresAt(LocalDateTime.now().plusYears(1));
        pendingAliasUrl = urlRepository.save(pendingAliasUrl);

        Url adminUrl = new Url();
        adminUrl.setShortUrl("api-portal");
        adminUrl.setLongUrl("https://swagger.io/specification/");
        adminUrl.setUrlStatus(UrlStatus.ACTIVE);
        adminUrl.setVisitLimit(105);
        adminUrl.setRemainingVisits(102);
        adminUrl.setTotalVisits(3);
        adminUrl.setUser(admin);
        adminUrl.setExpiresAt(LocalDateTime.now().plusYears(1));
        urlRepository.save(adminUrl);

        Payment successPayment = new Payment();
        successPayment.setAmount(100.0);
        successPayment.setTransactionId("TXN-" + UUID.randomUUID());
        successPayment.setPaymentType(PaymentType.CUSTOM_ALIAS);
        successPayment.setPaymentStatus(PaymentStatus.SUCCESS);
        successPayment.setUser(demo);
        successPayment.setUrl(docsUrl);
        successPayment.setCompletedAt(LocalDateTime.now().minusDays(1));
        paymentRepository.save(successPayment);

        Payment pendingPayment = new Payment();
        pendingPayment.setAmount(100.0);
        pendingPayment.setPaymentType(PaymentType.CUSTOM_ALIAS);
        pendingPayment.setPaymentStatus(PaymentStatus.PENDING);
        pendingPayment.setUser(demo);
        pendingPayment.setUrl(pendingAliasUrl);
        paymentRepository.save(pendingPayment);

        logBanner();
    }

    private void seedConfigIfMissing(String key, String value, String description) {
        if (systemConfigRepository.findByConfigKey(key).isEmpty()) {
            SystemConfig config = new SystemConfig();
            config.setConfigKey(key);
            config.setConfigValue(value);
            config.setDescription(description);
            systemConfigRepository.save(config);
        }
    }

    private void logBanner() {
        log.info("==================================================================");
        log.info("  LinkSnap Standalone Ready: http://localhost:8080");
        log.info("  Admin Login : admin@linksnap.local / Admin@12345");
        log.info("  User Login  : demo@linksnap.local  / User@12345");
        log.info("  H2 Console  : http://localhost:8080/h2-console (JDBC: jdbc:h2:file:./data/linksnap_db)");
        log.info("==================================================================");
    }
}
