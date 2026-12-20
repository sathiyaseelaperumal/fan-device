
package com.fanSafety.system.controller;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

import com.fanSafety.system.entity.Fan;
import com.fanSafety.system.service.FanService;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;


@Controller
public class FanController {

    private final FanService fanService;

    public FanController(FanService fanService) {
        this.fanService = fanService;
    }

 // Dashboard - Application Home Page
    @GetMapping({"/", "/fans/dashboard"})
    public String dashboard(Model model) {

        model.addAttribute("totalFans", fanService.getTotalFans());
        model.addAttribute("safeFans", fanService.getSafeFans());
        model.addAttribute("pendingFans", fanService.getPendingFans());
        model.addAttribute("repairFans", fanService.getRepairFans());
        model.addAttribute("dueFans", fanService.getDueFans().size());

        // Upcoming inspections
        model.addAttribute("upcomingFans", fanService.getUpcomingFans());

        return "fans/dashboard";
    }
    // View all fans
    @GetMapping("/fans")
    public String getAllFans(Model model) {

        model.addAttribute("fans", fanService.getAllFans());

        return "fans/list";
    }

 // Search by Serial Number or Electrician Name
    @GetMapping("/fans/search")
    public String searchFans(
            @RequestParam(defaultValue = "") String keyword,
            Model model) {

        model.addAttribute("fans", fanService.searchFans(keyword));
        model.addAttribute("keyword", keyword);

        return "fans/list";
    }

    // Filter by Inspection Status only
    @GetMapping("/fans/filter")
    public String filterFans(
            @RequestParam(defaultValue = "") String status,
            Model model) {

        List<Fan> filteredFans = fanService.getAllFans()
                .stream()
                .filter(fan -> status.isEmpty()
                        || (fan.getAfterOneYearStatus() != null
                        && fan.getAfterOneYearStatus()
                              .equalsIgnoreCase(status)))
                .toList();

        model.addAttribute("fans", filteredFans);
        model.addAttribute("status", status);

        return "fans/list";
    }

    // Add fan form
    @GetMapping("/fans/new")
    public String showAddFanForm(Model model) {

        model.addAttribute("fan", new Fan());

        return "fans/form";
    }

    // Show edit fan form
    @GetMapping("/fans/{sno}/edit")
    public String showEditFanForm(
            @PathVariable String sno,
            Model model) {

        Fan fan = fanService.getFanBySno(sno);

        model.addAttribute("fan", fan);

        return "fans/edit-form";
    }

    // Save fan
    @PostMapping("/fans")
    public String addFan(
            @ModelAttribute Fan fan,
            Model model,
            RedirectAttributes redirectAttributes) {

        try {

            fanService.addFan(fan);

            redirectAttributes.addFlashAttribute(
                    "success",
                    "Fan record added successfully!");

            return "redirect:/fans";

        } catch (IllegalArgumentException e) {

            model.addAttribute("fan", fan);
            model.addAttribute("error", e.getMessage());

            return "fans/form";
        }
    }

    // Update fan details
    @PostMapping("/fans/{sno}/update")
    public String updateFan(
            @PathVariable String sno,
            @ModelAttribute Fan fan,
            Model model,
            RedirectAttributes redirectAttributes) {

        try {

            fanService.updateFan(sno, fan);

            redirectAttributes.addFlashAttribute(
                    "success",
                    "Fan details updated successfully!");

            return "redirect:/fans";

        } catch (IllegalArgumentException e) {

            model.addAttribute("fan", fan);
            model.addAttribute("error", e.getMessage());

            return "fans/edit-form";
        }
    }

    // Due inspections
    @GetMapping("/fans/due")
    public String getDueFans(Model model) {

        model.addAttribute("fans", fanService.getDueFans());

        return "fans/due";
    }

  
    
    // Record inspection result and save history
    @PostMapping("/fans/{sno}/inspection")
    public String updateInspection(
            @PathVariable String sno,
            @RequestParam String status,
            @RequestParam(required = false) String electricianName,
            @RequestParam(required = false) String remarks,
            RedirectAttributes redirectAttributes) {

        try {

        	fanService.recordInspection(sno, status);

            redirectAttributes.addFlashAttribute(
                    "success",
                    "Inspection completed and history saved successfully!");

        } catch (IllegalArgumentException e) {

            redirectAttributes.addFlashAttribute(
                    "error",
                    e.getMessage());
        }

        return "redirect:/fans/due";
    }

    // Delete fan
    @PostMapping("/fans/{sno}/delete")
    public String deleteFan(
            @PathVariable String sno,
            RedirectAttributes redirectAttributes) {

        fanService.deleteFan(sno);

        redirectAttributes.addFlashAttribute(
                "success",
                "Fan record deleted successfully!");

        return "redirect:/fans";
    }
}
