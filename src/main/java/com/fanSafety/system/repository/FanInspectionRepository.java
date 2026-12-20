
package com.fanSafety.system.repository;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.fanSafety.system.entity.FanInspection;

@Repository
public interface FanInspectionRepository
        extends JpaRepository<FanInspection, Long> {

    // Get inspection history for a particular fan
    List<FanInspection> findByFanSnoOrderByInspectionDateDesc(String sno);
    

long countByInspectionStatusIgnoreCase(String inspectionStatus);
	

    // Search and filter all inspection history
    @Query("""
        SELECT i
        FROM FanInspection i
        JOIN FETCH i.fan f
        WHERE
            (
                :keyword IS NULL OR :keyword = ''
                OR LOWER(f.sno) LIKE LOWER(CONCAT('%', :keyword, '%'))
                OR LOWER(COALESCE(i.electricianName, ''))
                    LIKE LOWER(CONCAT('%', :keyword, '%'))
                OR LOWER(COALESCE(f.roomNo, ''))
                    LIKE LOWER(CONCAT('%', :keyword, '%'))
            )
            AND (
                :status IS NULL OR :status = ''
                OR UPPER(i.inspectionStatus) = UPPER(:status)
            )
            AND (
                :fromDate IS NULL OR i.inspectionDate >= :fromDate
            )
            AND (
                :toDate IS NULL OR i.inspectionDate <= :toDate
            )
        ORDER BY i.inspectionDate DESC, i.id DESC
        """)
    List<FanInspection> searchInspectionHistory(
            @Param("keyword") String keyword,
            @Param("status") String status,
            @Param("fromDate") LocalDate fromDate,
            @Param("toDate") LocalDate toDate
    );
}
