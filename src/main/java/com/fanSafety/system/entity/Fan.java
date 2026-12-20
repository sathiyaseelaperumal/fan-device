
package com.fanSafety.system.entity;

import java.time.LocalDate;
import jakarta.persistence.*;

@Entity
@Table(name = "fans")
public class Fan {

    @Id
    @Column(name = "sno", nullable = false, length = 20)
    private String sno;

    @Column(name = "electrician_name", nullable = false, length = 100)
    private String electricianName;

    @Column(name = "fixed_date", nullable = false)
    private LocalDate fixedDate;

    @Column(name = "room_no", nullable = false, length = 50)
    private String roomNo;

    @Column(name = "after_one_year_status",
            nullable = false, length = 30)
    private String afterOneYearStatus = "PENDING";

    public Fan() {
    }

    public Fan(String electricianName, LocalDate fixedDate,
               String roomNo, String afterOneYearStatus) {

        this.electricianName = electricianName;
        this.fixedDate = fixedDate;
        this.roomNo = roomNo;
        this.afterOneYearStatus = afterOneYearStatus;
    }

    // Getters and Setters

    public String getSno() {
        return sno;
    }

    public void setSno(String sno) {
        this.sno = sno;
    }

    public String getElectricianName() {
        return electricianName;
    }

    public void setElectricianName(String electricianName) {
        this.electricianName = electricianName;
    }

    public LocalDate getFixedDate() {
        return fixedDate;
    }

    public void setFixedDate(LocalDate fixedDate) {
        this.fixedDate = fixedDate;
    }

    public String getRoomNo() {
        return roomNo;
    }

    public void setRoomNo(String roomNo) {
        this.roomNo = roomNo;
    }

    public String getAfterOneYearStatus() {
        return afterOneYearStatus;
    }

    public void setAfterOneYearStatus(String afterOneYearStatus) {
        this.afterOneYearStatus = afterOneYearStatus;
    }
}
