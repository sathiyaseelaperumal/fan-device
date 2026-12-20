
package com.fanSafety.system;

import java.io.IOException;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

@SpringBootApplication
public class FanSafetyApplication {

    public static void main(String[] args) {
        SpringApplication.run(FanSafetyApplication.class, args);
    }

    @Component
    public static class BrowserLauncher {

        private static final String BROWSER_OPENED =
                "fansafety.browser.opened";

        @EventListener(ApplicationReadyEvent.class)
        public void openBrowserOnce() {

            if (Boolean.getBoolean(BROWSER_OPENED)) {
                return;
            }

            System.setProperty(BROWSER_OPENED, "true");

            try {
                new ProcessBuilder(
                        "cmd", "/c", "start", "", "http://localhost:8080/"
                ).start();

                System.out.println("Fan Safety Dashboard opened!");

            } catch (IOException e) {
                System.clearProperty(BROWSER_OPENED);
                e.printStackTrace();
            }
        }
    }
}
