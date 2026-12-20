
package com.fanSafety.system.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.fanSafety.system.entity.Fan;

@Repository
public interface FanRepository extends JpaRepository<Fan, String> {

    // Check duplicate fan serial number
    boolean existsBySno(String sno);

    // Find pending inspection records
    List<Fan> findByAfterOneYearStatusIgnoreCase(String status);

    List<Fan> findBySnoContainingIgnoreCase(String sno);
    
    // Dashboard statistics
    long countByAfterOneYearStatusIgnoreCase(String status);

    List<Fan> findBySnoContainingIgnoreCaseOrElectricianNameContainingIgnoreCaseOrRoomNoContainingIgnoreCase(
            String sno, String electricianName, String roomNo);

}
