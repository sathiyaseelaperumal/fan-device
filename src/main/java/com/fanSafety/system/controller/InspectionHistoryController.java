
package com.fanSafety.system.controller;

import java.time.LocalDate;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;

import com.fanSafety.system.service.FanInspectionService;

@Controller
public class InspectionHistoryController {

    private final FanInspectionService inspectionService;

    public InspectionHistoryController(
            FanInspectionService inspectionService) {
        this.inspectionService = inspectionService;
    }

    @GetMapping("/inspections/history")
    public String inspectionHistory(

            @RequestParam(required = false) String keyword,

            @RequestParam(required = false) String status,

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate fromDate,

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate toDate,

            Model model) {

        model.addAttribute("inspections",
                inspectionService.searchInspectionHistory(
                        keyword, status, fromDate, toDate));

        model.addAttribute("totalInspections",
                inspectionService.getTotalInspectionCount());

        model.addAttribute("safeInspections",
                inspectionService.getSafeInspectionCount());

        model.addAttribute("repairInspections",
                inspectionService.getRepairInspectionCount());

        model.addAttribute("keyword", keyword);

        model.addAttribute("selectedStatus",
                status == null ? "" : status);

        model.addAttribute("fromDate", fromDate);
        model.addAttribute("toDate", toDate);

        // Correct template location
        return "inspections/history";
    }
}
