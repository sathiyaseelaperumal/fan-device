
package com.fanSafety.system.service;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;

import org.springframework.stereotype.Service;

import com.fanSafety.system.entity.Fan;

@Service
public class FanSafeChatService {

    private final FanService fanService;

    public FanSafeChatService(FanService fanService) {
        this.fanService = fanService;
    }

    public String getReply(String message) {

        if (message == null || message.isBlank()) {
            return "Please enter a question about the FanSafe application.";
        }

        String question = message.toLowerCase(Locale.ROOT).trim();

        // Handle greetings
        if (question.matches("^(hi|hello|hey)[!. ]*$")) {
            return "Hello! I am your FanSafe Assistant. "
                    + "You can ask me about fan records, inspection "
                    + "history, inspection due dates and fan statuses.";
        }

        // Reject unrelated questions
        if (!isFanSafeRelated(question)) {
            return "I am designed specifically for the FanSafe "
                    + "Ceiling Fan Safety Management System. "
                    + "Please ask me about fan records, inspections, "
                    + "due dates or application features.";
        }

        List<Fan> fans = fanService.getAllFans();

        // Individual fan search by serial number
        for (Fan fan : fans) {

            String sno = String.valueOf(fan.getSno()).toLowerCase();

            if (question.contains(sno)) {

                LocalDate dueDate =
                        fanService.getInspectionDueDate(fan);

                return "Fan Details:\n"
                        + "Serial Number: " + fan.getSno() + "\n"
                        + "Electrician: " + fan.getElectricianName() + "\n"
                        + "Room Number: " + fan.getRoomNo() + "\n"
                        + "Inspection Status: " + fan.getAfterOneYearStatus() + "\n"
                        + "Next Inspection Due: "
                        + dueDate.format(DateTimeFormatter.ofPattern("dd MMM yyyy"));
            }
        }

        // Total registered fans
        if (question.contains("how many")
                || question.contains("total")
                || question.contains("count")) {

            return "Total registered fans in FanSafe: "
                    + fans.size();
        }

        // Fans requiring inspection
        if (question.contains("overdue")
                || question.contains("due for inspection")
                || question.contains("inspection due")
                || question.contains("due fans")) {

            List<Fan> dueFans = fanService.getDueFans();

            if (dueFans.isEmpty()) {
                return "There are currently no fans due for inspection.";
            }

            StringBuilder reply = new StringBuilder();
            reply.append("Fans requiring inspection: ")
                    .append(dueFans.size()).append("\n");

            for (Fan fan : dueFans) {
                reply.append("\nSerial Number: ")
                        .append(fan.getSno())
                        .append(" | Due Date: ")
                        .append(fanService.getInspectionDueDate(fan))
                        .append(" | Status: ")
                        .append(fan.getAfterOneYearStatus());
            }

            return reply.toString();
        }

        // Upcoming inspections
        if (question.contains("upcoming")
                || question.contains("next inspection")) {

            List<Fan> upcomingFans = fanService.getUpcomingFans();

            if (upcomingFans.isEmpty()) {
                return "There are no upcoming inspections currently available.";
            }

            StringBuilder reply = new StringBuilder();
            reply.append("Upcoming inspections:\n");

            for (Fan fan : upcomingFans) {
                reply.append("\nSerial Number: ")
                        .append(fan.getSno())
                        .append(" | Due Date: ")
                        .append(fanService.getInspectionDueDate(fan));
            }

            return reply.toString();
        }

        return "I can help you with FanSafe fan records, inspection "
                + "statuses, upcoming inspections and overdue inspections. "
                + "Please ask a more specific question.";
    }

    private boolean isFanSafeRelated(String question) {

        String[] keywords = {
            "fan", "fans", "inspection", "inspections",
            "electrician", "room", "safety", "safe",
            "repair", "pending", "overdue", "upcoming",
            "dashboard", "record", "records", "due date",
            "serial number", "status", "history",
            "add", "delete", "edit", "search"
        };

        for (String keyword : keywords) {
            if (question.contains(keyword)) {
                return true;
            }
        }

        return false;
    }
}
