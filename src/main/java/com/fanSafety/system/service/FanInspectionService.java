
package com.fanSafety.system.service;

import java.time.LocalDate;
import java.util.List;

import org.springframework.stereotype.Service;

import com.fanSafety.system.entity.FanInspection;
import com.fanSafety.system.repository.FanInspectionRepository;

@Service
public class FanInspectionService {

    private final FanInspectionRepository inspectionRepository;

    public FanInspectionService(
            FanInspectionRepository inspectionRepository) {
        this.inspectionRepository = inspectionRepository;
    }

    // Get all completed inspection records
    public List<FanInspection> getAllInspectionHistory() {
        return inspectionRepository.findAll()
                .stream()
                .sorted((a, b) -> {
                    int dateCompare = b.getInspectionDate()
                            .compareTo(a.getInspectionDate());

                    if (dateCompare != 0) {
                        return dateCompare;
                    }

                    return b.getId().compareTo(a.getId());
                })
                .toList();
    }

    // Search and filter inspection records
    public List<FanInspection> searchInspectionHistory(
            String keyword,
            String status,
            LocalDate fromDate,
            LocalDate toDate) {

        // Validate date range
        if (fromDate != null && toDate != null
                && fromDate.isAfter(toDate)) {
            throw new IllegalArgumentException(
                    "From date cannot be after To date.");
        }

        // Clean search inputs
        keyword = (keyword == null) ? "" : keyword.trim();
        status = (status == null) ? "" : status.trim();

        return inspectionRepository.searchInspectionHistory(
                keyword,
                status,
                fromDate,
                toDate
        );
    }

    // Count all inspection records
    public long getTotalInspectionCount() {
        return inspectionRepository.count();
    }

    // Count SAFE inspections
    public long getSafeInspectionCount() {
        return inspectionRepository
                .countByInspectionStatusIgnoreCase("SAFE");
    }

    // Count NEEDS_REPAIR inspections
    public long getRepairInspectionCount() {
        return inspectionRepository
                .countByInspectionStatusIgnoreCase("NEEDS_REPAIR");
    }
}
