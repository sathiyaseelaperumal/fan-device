export type FanStatus = "PENDING" | "SAFE" | "NEEDS_REPAIR";
export type InspectionStatus = Exclude<FanStatus, "PENDING">;

export type Fan = {
  sno: string;
  electrician_name: string;
  fixed_date: string;
  room_no: string;
  after_one_year_status: FanStatus;
  created_at: string;
};

export type Inspection = {
  id: number;
  fan_sno: string;
  inspection_date: string;
  inspection_status: InspectionStatus;
  electrician_name: string | null;
  remarks: string | null;
  created_at: string;
};
