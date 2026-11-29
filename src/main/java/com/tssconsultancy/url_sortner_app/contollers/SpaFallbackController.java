package com.tssconsultancy.url_sortner_app.contollers;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class SpaFallbackController {

    @GetMapping(value = {
            "/",
            "/login",
            "/register",
            "/verify-email",
            "/forgot-password",
            "/dashboard",
            "/urls",
            "/urls/create",
            "/urls/{id:\\d+}",
            "/payments",
            "/payments/{id:\\d+}",
            "/profile",
            "/admin",
            "/admin/users",
            "/admin/urls",
            "/admin/payments",
            "/admin/system-config"
    })
    public String forwardToIndex() {
        return "forward:/index.html";
    }
}
