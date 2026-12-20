
package com.fanSafety.system.service;

import java.time.LocalDate;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.fanSafety.system.entity.Fan;
import com.fanSafety.system.entity.FanInspection;
import com.fanSafety.system.repository.FanInspectionRepository;
import com.fanSafety.system.repository.FanRepository;


@Service
public class FanService {

    private final FanRepository fanRepository;
    private final FanInspectionRepository fanInspectionRepository;

    public FanService(
            FanRepository fanRepository,
            FanInspectionRepository fanInspectionRepository) {

        this.fanRepository = fanRepository;
        this.fanInspectionRepository = fanInspectionRepository;
    }

    // Add new fan
    public Fan addFan(Fan fan) {

        // Validate serial number
        if (fan.getSno() == null || fan.getSno().trim().isEmpty()) {
            throw new IllegalArgumentException(
                    "Fan serial number is required");
        }

        // Remove unnecessary spaces
        String serialNumber = fan.getSno().trim().toUpperCase();
        fan.setSno(serialNumber);

        // Check duplicate serial number
        if (fanRepository.existsBySno(serialNumber)) {
            throw new IllegalArgumentException(
                    "Fan serial number already exists. Please enter a different number.");
        }

        // Validate fixed date
        if (fan.getFixedDate() == null) {
            throw new IllegalArgumentException(
                    "Fixed date is required");
        }

        if (fan.getFixedDate().isAfter(LocalDate.now())) {
            throw new IllegalArgumentException(
                    "Fixed date cannot be in the future");
        }

        fan.setAfterOneYearStatus("PENDING");

        return fanRepository.save(fan);
    }

    // Get all fans
    public List<Fan> getAllFans() {
        return fanRepository.findAll();
    }

    // Get fan by serial number
    public Fan getFanBySno(String sno) {

        if (sno == null || sno.trim().isEmpty()) {
            throw new IllegalArgumentException(
                    "Fan serial number is required");
        }

        String serialNumber = sno.trim().toUpperCase();

        return fanRepository.findById(serialNumber)
                .orElseThrow(() ->
                    new RuntimeException("Fan not found: " + serialNumber));
    }

    // Calculate inspection due date

 // Calculate the next inspection due date
 public LocalDate getInspectionDueDate(Fan fan) {

     // Get previous inspections, newest first
     List<FanInspection> inspections =
             fanInspectionRepository
                     .findByFanSnoOrderByInspectionDateDesc(fan.getSno());

     LocalDate lastInspectionDate;

     if (inspections.isEmpty()) {
         // First inspection: calculate from installation date
         lastInspectionDate = fan.getFixedDate();
     } else {
         // Future inspections: calculate from latest inspection
         lastInspectionDate = inspections.get(0).getInspectionDate();
     }

     return lastInspectionDate.plusYears(1);
 }

 // Get all fans whose next inspection is due
 public List<Fan> getDueFans() {

     LocalDate today = LocalDate.now();

     return fanRepository.findAll()
             .stream()
             .filter(fan ->
                     !getInspectionDueDate(fan).isAfter(today))
             .toList();
 }
 
 
//Get the next 5 upcoming inspections
public List<Fan> getUpcomingFans() {

  LocalDate today = LocalDate.now();

  return fanRepository.findAll()
          .stream()
          .filter(fan ->
                  getInspectionDueDate(fan).isAfter(today))
          .sorted((fan1, fan2) ->
                  getInspectionDueDate(fan1)
                  .compareTo(getInspectionDueDate(fan2)))
          .limit(5)
          .toList();
}

    // Update inspection status
    public Fan updateInspectionStatus(String sno, String status) {

        if (status == null) {
            throw new IllegalArgumentException(
                    "Inspection status is required");
        }

        String result = status.trim().toUpperCase();

        if (!result.equals("SAFE") &&
            !result.equals("NEEDS_REPAIR")) {

            throw new IllegalArgumentException(
                    "Invalid inspection status");
        }

        Fan fan = getFanBySno(sno);

        fan.setAfterOneYearStatus(result);

        return fanRepository.save(fan);
    }

    // Record inspection and update latest fan status
 // Record inspection and update latest fan status
    @Transactional
    public FanInspection recordInspection(String sno, String status) {

        // Validate inspection status
        if (status == null || status.trim().isEmpty()) {
            throw new IllegalArgumentException(
                    "Inspection status is required");
        }

        String result = status.trim().toUpperCase();

        if (!result.equals("SAFE") &&
            !result.equals("NEEDS_REPAIR")) {
            throw new IllegalArgumentException(
                    "Invalid inspection status");
        }

        // Find existing fan
        Fan fan = getFanBySno(sno);

        // Create inspection history record
        FanInspection inspection = new FanInspection();

        inspection.setFan(fan);
        inspection.setInspectionDate(LocalDate.now());
        inspection.setInspectionStatus(result);
        inspection.setElectricianName(fan.getElectricianName());

        // Save inspection history
        fanInspectionRepository.save(inspection);

        // Update latest inspection status
        fan.setAfterOneYearStatus(result);
        fanRepository.save(fan);

        return inspection;
    }
    // Update existing fan details
    public Fan updateFan(String sno, Fan updatedFan) {

        // Find existing fan
        Fan existingFan = getFanBySno(sno);

        // Validate fixed date
        if (updatedFan.getFixedDate() == null) {
            throw new IllegalArgumentException(
                    "Fixed date is required");
        }

        if (updatedFan.getFixedDate().isAfter(LocalDate.now())) {
            throw new IllegalArgumentException(
                    "Fixed date cannot be in the future");
        }

        // Update only editable fields
        existingFan.setElectricianName(
                updatedFan.getElectricianName());

        existingFan.setFixedDate(
                updatedFan.getFixedDate());

        existingFan.setRoomNo(
                updatedFan.getRoomNo());

        // Save updated details
        return fanRepository.save(existingFan);
    }

    // Delete fan
    public void deleteFan(String sno) {

        Fan fan = getFanBySno(sno);
        fanRepository.delete(fan);
    }

    // Total fans
    public long getTotalFans() {
        return fanRepository.count();
    }

    // Safe fans
    public long getSafeFans() {
        return fanRepository.countByAfterOneYearStatusIgnoreCase("SAFE");
    }

    // Pending fans
    public long getPendingFans() {
        return fanRepository.countByAfterOneYearStatusIgnoreCase("PENDING");
    }

    // Fans needing repair
    public long getRepairFans() {
        return fanRepository.countByAfterOneYearStatusIgnoreCase(
                "NEEDS_REPAIR");
    }
    
    public List<Fan> filterFans(
            String keyword,
            String electricianName,
            String status) {

        return fanRepository.findAll()
                .stream()

                // Filter by Serial Number
                .filter(fan -> keyword == null || keyword.trim().isEmpty()
                        || fan.getSno().toLowerCase()
                        .contains(keyword.trim().toLowerCase()))

                // Filter by Electrician Name
                .filter(fan -> electricianName == null
                        || electricianName.trim().isEmpty()
                        || fan.getElectricianName().toLowerCase()
                        .contains(electricianName.trim().toLowerCase()))

                // Filter by Inspection Status
                .filter(fan -> status == null || status.trim().isEmpty()
                        || status.equalsIgnoreCase(fan.getAfterOneYearStatus()))

                .toList();
    }

    public List<Fan> searchFans(String keyword) {

        if (keyword == null || keyword.trim().isEmpty()) {
            return fanRepository.findAll();
        }

        String search = keyword.trim().toLowerCase();

        return fanRepository.findAll()
                .stream()
                .filter(fan ->
                        (fan.getSno() != null
                        && fan.getSno().toLowerCase().contains(search))
                        ||
                        (fan.getElectricianName() != null
                        && fan.getElectricianName()
                              .toLowerCase().contains(search))
                )
                .toList();
    }}
