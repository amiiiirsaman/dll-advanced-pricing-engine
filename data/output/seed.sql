-- DLL Demo Seed Data

INSERT INTO dealers VALUES ('D001','AgriPower Solutions','Tier 1','Agriculture','Midwest',12,185.4);
INSERT INTO dealers VALUES ('D002','SiteForce Equipment','Tier 2','Construction','Southeast',7,92.1);
INSERT INTO dealers VALUES ('D003','MedTech Finance Partners','Tier 1','Healthcare','Northeast',15,340.7);
INSERT INTO dealers VALUES ('D004','TechCapital Group','Tier 2','Technology','West',5,67.3);
INSERT INTO dealers VALUES ('D005','FleetPro Leasing','Tier 1','Transportation','National',10,220.0);
INSERT INTO dealers VALUES ('D006','GreenCapital Finance','Tier 2','Clean Energy','West',4,55.8);
INSERT INTO dealers VALUES ('D007','PrintPro Capital','Tier 3','Office Equipment','South',2,18.2);
INSERT INTO dealers VALUES ('D008','HarvestTech Funding','Tier 1','Agriculture','Plains',9,145.6);
INSERT INTO dealers VALUES ('D009','BuildRight Capital','Tier 2','Construction','Southwest',6,78.4);
INSERT INTO dealers VALUES ('D010','HealthFirst Equipment','Tier 1','Healthcare','Midwest',11,198.3);

INSERT INTO customers VALUES ('C001','Midwest Grain Co.','A','Agriculture',45.2,28,1.2);
INSERT INTO customers VALUES ('C002','Atlas Construction Group','BBB','Construction',120.5,15,3.8);
INSERT INTO customers VALUES ('C003','Regional Medical Center','AA','Healthcare',580.0,45,12.4);
INSERT INTO customers VALUES ('C004','DataCore Technologies','A','Technology',95.3,12,2.1);
INSERT INTO customers VALUES ('C005','National Freight Lines','A','Transportation',310.0,32,8.7);
INSERT INTO customers VALUES ('C006','SunVenture Energy LLC','BBB','Clean Energy',38.6,6,0.9);
INSERT INTO customers VALUES ('C007','DocuFlow Inc.','BB','Office Equipment',8.4,4,0.2);
INSERT INTO customers VALUES ('C008','Prairie Harvest Farms','A','Agriculture',62.1,35,2.8);
INSERT INTO customers VALUES ('C009','Vertex Infrastructure','BBB','Construction',88.4,18,4.2);
INSERT INTO customers VALUES ('C010','ClearPath Diagnostics','AA','Healthcare',145.0,22,6.5);

INSERT INTO equipment_catalog VALUES ('E001','John Deere 8R Tractor','John Deere','Agricultural Machinery',15,0.42);
INSERT INTO equipment_catalog VALUES ('E002','Caterpillar 320 Excavator','Caterpillar','Heavy Construction',12,0.38);
INSERT INTO equipment_catalog VALUES ('E003','Siemens MAGNETOM MRI Scanner','Siemens Healthineers','Medical Imaging',10,0.25);
INSERT INTO equipment_catalog VALUES ('E004','HPE ProLiant DL380 Server Rack','HPE','IT Infrastructure',5,0.2);
INSERT INTO equipment_catalog VALUES ('E005','Kenworth T680 Semi-Truck','Kenworth','Commercial Transport',10,0.35);
INSERT INTO equipment_catalog VALUES ('E006','SMA Sunny Tripower Solar Array','SMA Solar','Renewable Energy',25,0.3);
INSERT INTO equipment_catalog VALUES ('E007','Canon varioPRINT Production Press','Canon','Production Print',7,0.22);
INSERT INTO equipment_catalog VALUES ('E008','AGCO Fendt 900 Combine','AGCO','Agricultural Machinery',12,0.4);
INSERT INTO equipment_catalog VALUES ('E009','Komatsu PC360 Excavator','Komatsu','Heavy Construction',12,0.36);
INSERT INTO equipment_catalog VALUES ('E010','GE Voluson E10 Ultrasound','GE Healthcare','Medical Imaging',8,0.28);

INSERT INTO deals (deal_id,label,dealer_id,customer_id,equip_id,deal_size,term_months,deal_type,advance_rate,residual_value,deal_status,demo_note) VALUES ('DEAL-2025-0001','S01_AGRI_FLOW_GREEN','D001','C001','E001',285000,60,'Flow',0.8,0.42,'AUTO_APPROVED','Happy Path: Tier 1 dealer, A-rated customer, strong ag collateral. Auto-approved in seconds.');
INSERT INTO risk_profiles (deal_id,risk_band,expected_loss_rate,delinquency_prob,cost_of_funds,sector_risk_score,collateral_quality,vendor_rel_score) VALUES ('DEAL-2025-0001','A',0.008,0.04,0.0375,88,92,95);
INSERT INTO pricing_outputs (deal_id,buy_rate,margin_bps,all_in_rate,projected_roa,projected_nim,projected_roi,confidence_score,hitl_flag) VALUES ('DEAL-2025-0001',0.0425,185,0.061,2.8,1.85,14.2,94,'NONE');

INSERT INTO deals (deal_id,label,dealer_id,customer_id,equip_id,deal_size,term_months,deal_type,advance_rate,residual_value,deal_status,demo_note) VALUES ('DEAL-2025-0002','S02_HEALTH_STRUCT_GREEN','D003','C003','E003',3200000,84,'Structured',0.78,0.25,'AUTO_APPROVED','Value Creator: $3.2M MRI deal. Parallel scenario optimizer picks Balanced structure at 210bps margin.');
INSERT INTO risk_profiles (deal_id,risk_band,expected_loss_rate,delinquency_prob,cost_of_funds,sector_risk_score,collateral_quality,vendor_rel_score) VALUES ('DEAL-2025-0002','A',0.005,0.02,0.034,92,95,97);
INSERT INTO pricing_outputs (deal_id,buy_rate,margin_bps,all_in_rate,projected_roa,projected_nim,projected_roi,confidence_score,hitl_flag) VALUES ('DEAL-2025-0002',0.039,210,0.06,3.1,2.1,16.8,91,'NONE');
INSERT INTO scenarios (deal_id,label,advance_rate,residual_value,projected_roa,projected_nim,monthly_payment,is_recommended) VALUES ('DEAL-2025-0002','Conservative',0.7,0.35,2.4,1.62,47200,FALSE);
INSERT INTO scenarios (deal_id,label,advance_rate,residual_value,projected_roa,projected_nim,monthly_payment,is_recommended) VALUES ('DEAL-2025-0002','Balanced',0.78,0.25,3.1,2.1,52800,TRUE);
INSERT INTO scenarios (deal_id,label,advance_rate,residual_value,projected_roa,projected_nim,monthly_payment,is_recommended) VALUES ('DEAL-2025-0002','Aggressive',0.86,0.15,2.7,1.89,58100,FALSE);
INSERT INTO scenarios (deal_id,label,advance_rate,residual_value,projected_roa,projected_nim,monthly_payment,is_recommended) VALUES ('DEAL-2025-0002','Custom',0.74,0.3,2.8,1.96,50400,FALSE);

INSERT INTO deals (deal_id,label,dealer_id,customer_id,equip_id,deal_size,term_months,deal_type,advance_rate,residual_value,deal_status,demo_note) VALUES ('DEAL-2025-0003','S03_TRANSPORT_FLOW_GREEN','D005','C005','E005',475000,60,'Flow',0.82,0.35,'AUTO_APPROVED','Fleet Finance: National Freight Lines adding Kenworth T680. Strong repayment history, high residual.');
INSERT INTO risk_profiles (deal_id,risk_band,expected_loss_rate,delinquency_prob,cost_of_funds,sector_risk_score,collateral_quality,vendor_rel_score) VALUES ('DEAL-2025-0003','A',0.01,0.045,0.0385,85,90,92);
INSERT INTO pricing_outputs (deal_id,buy_rate,margin_bps,all_in_rate,projected_roa,projected_nim,projected_roi,confidence_score,hitl_flag) VALUES ('DEAL-2025-0003',0.044,175,0.0615,2.6,1.75,13.5,92,'NONE');

INSERT INTO deals (deal_id,label,dealer_id,customer_id,equip_id,deal_size,term_months,deal_type,advance_rate,residual_value,deal_status,demo_note) VALUES ('DEAL-2025-0004','S04_AGRI_STRUCT_GREEN','D008','C008','E008',820000,72,'Structured',0.79,0.4,'AUTO_APPROVED','Premium Ag: AGCO Fendt combine for Prairie Harvest Farms. High residual benchmark supports advance rate.');
INSERT INTO risk_profiles (deal_id,risk_band,expected_loss_rate,delinquency_prob,cost_of_funds,sector_risk_score,collateral_quality,vendor_rel_score) VALUES ('DEAL-2025-0004','A',0.009,0.038,0.037,87,91,93);
INSERT INTO pricing_outputs (deal_id,buy_rate,margin_bps,all_in_rate,projected_roa,projected_nim,projected_roi,confidence_score,hitl_flag) VALUES ('DEAL-2025-0004',0.043,195,0.0625,2.9,1.95,14.8,90,'NONE');
INSERT INTO scenarios (deal_id,label,advance_rate,residual_value,projected_roa,projected_nim,monthly_payment,is_recommended) VALUES ('DEAL-2025-0004','Conservative',0.72,0.45,2.3,1.55,10800,FALSE);
INSERT INTO scenarios (deal_id,label,advance_rate,residual_value,projected_roa,projected_nim,monthly_payment,is_recommended) VALUES ('DEAL-2025-0004','Balanced',0.79,0.4,2.9,1.95,12400,TRUE);
INSERT INTO scenarios (deal_id,label,advance_rate,residual_value,projected_roa,projected_nim,monthly_payment,is_recommended) VALUES ('DEAL-2025-0004','Aggressive',0.85,0.32,2.5,1.72,13900,FALSE);
INSERT INTO scenarios (deal_id,label,advance_rate,residual_value,projected_roa,projected_nim,monthly_payment,is_recommended) VALUES ('DEAL-2025-0004','Custom',0.76,0.38,2.7,1.85,11900,FALSE);

INSERT INTO deals (deal_id,label,dealer_id,customer_id,equip_id,deal_size,term_months,deal_type,advance_rate,residual_value,deal_status,demo_note) VALUES ('DEAL-2025-0005','S05_HEALTH_FLOW_GREEN','D010','C010','E010',390000,60,'Flow',0.77,0.28,'AUTO_APPROVED','Highest Confidence: ClearPath Diagnostics, AA-rated, GE ultrasound. 95% confidence — textbook deal.');
INSERT INTO risk_profiles (deal_id,risk_band,expected_loss_rate,delinquency_prob,cost_of_funds,sector_risk_score,collateral_quality,vendor_rel_score) VALUES ('DEAL-2025-0005','A',0.006,0.025,0.035,91,93,96);
INSERT INTO pricing_outputs (deal_id,buy_rate,margin_bps,all_in_rate,projected_roa,projected_nim,projected_roi,confidence_score,hitl_flag) VALUES ('DEAL-2025-0005',0.0405,200,0.0605,3.0,2.0,15.6,95,'NONE');

INSERT INTO deals (deal_id,label,dealer_id,customer_id,equip_id,deal_size,term_months,deal_type,advance_rate,residual_value,deal_status,demo_note) VALUES ('DEAL-2025-0006','S06_ENERGY_STRUCT_GREEN','D006','C006','E006',1450000,120,'Structured',0.75,0.3,'AUTO_APPROVED','Clean Energy: 10-year solar array deal. Long tenor offset by 25-year asset life and ITC tax credit support.');
INSERT INTO risk_profiles (deal_id,risk_band,expected_loss_rate,delinquency_prob,cost_of_funds,sector_risk_score,collateral_quality,vendor_rel_score) VALUES ('DEAL-2025-0006','B',0.018,0.065,0.042,78,82,80);
INSERT INTO pricing_outputs (deal_id,buy_rate,margin_bps,all_in_rate,projected_roa,projected_nim,projected_roi,confidence_score,hitl_flag) VALUES ('DEAL-2025-0006',0.048,160,0.064,2.4,1.6,12.1,86,'NONE');
INSERT INTO scenarios (deal_id,label,advance_rate,residual_value,projected_roa,projected_nim,monthly_payment,is_recommended) VALUES ('DEAL-2025-0006','Conservative',0.68,0.38,1.9,1.25,11200,FALSE);
INSERT INTO scenarios (deal_id,label,advance_rate,residual_value,projected_roa,projected_nim,monthly_payment,is_recommended) VALUES ('DEAL-2025-0006','Balanced',0.75,0.3,2.4,1.6,13800,TRUE);
INSERT INTO scenarios (deal_id,label,advance_rate,residual_value,projected_roa,projected_nim,monthly_payment,is_recommended) VALUES ('DEAL-2025-0006','Aggressive',0.82,0.22,2.1,1.42,15600,FALSE);
INSERT INTO scenarios (deal_id,label,advance_rate,residual_value,projected_roa,projected_nim,monthly_payment,is_recommended) VALUES ('DEAL-2025-0006','Custom',0.72,0.33,2.2,1.5,12900,FALSE);

INSERT INTO deals (deal_id,label,dealer_id,customer_id,equip_id,deal_size,term_months,deal_type,advance_rate,residual_value,deal_status,demo_note) VALUES ('DEAL-2025-0007','S07_TECH_FLOW_GREEN','D004','C004','E004',340000,48,'Flow',0.76,0.2,'AUTO_APPROVED','Tech Borderline: Exactly at 85% threshold. Demonstrates the precision of the confidence model.');
INSERT INTO risk_profiles (deal_id,risk_band,expected_loss_rate,delinquency_prob,cost_of_funds,sector_risk_score,collateral_quality,vendor_rel_score) VALUES ('DEAL-2025-0007','B',0.014,0.06,0.041,74,70,79);
INSERT INTO pricing_outputs (deal_id,buy_rate,margin_bps,all_in_rate,projected_roa,projected_nim,projected_roi,confidence_score,hitl_flag) VALUES ('DEAL-2025-0007',0.0465,165,0.063,2.4,1.65,12.8,85,'NONE');

INSERT INTO deals (deal_id,label,dealer_id,customer_id,equip_id,deal_size,term_months,deal_type,advance_rate,residual_value,deal_status,demo_note) VALUES ('DEAL-2025-0008','S08_CONST_FLOW_YELLOW','D002','C002','E002',420000,48,'Flow',0.78,0.38,'PENDING_REVIEW','HITL #1 SOFT: Construction sector headwinds + 11% delinquency probability triggers soft flag. Analyst reviews.');
INSERT INTO risk_profiles (deal_id,risk_band,expected_loss_rate,delinquency_prob,cost_of_funds,sector_risk_score,collateral_quality,vendor_rel_score) VALUES ('DEAL-2025-0008','B',0.022,0.11,0.046,68,74,72);
INSERT INTO pricing_outputs (deal_id,buy_rate,margin_bps,all_in_rate,projected_roa,projected_nim,projected_roi,confidence_score,hitl_flag) VALUES ('DEAL-2025-0008',0.051,145,0.0655,2.1,1.45,11.4,77,'SOFT');

INSERT INTO deals (deal_id,label,dealer_id,customer_id,equip_id,deal_size,term_months,deal_type,advance_rate,residual_value,deal_status,demo_note) VALUES ('DEAL-2025-0009','S09_TECH_STRUCT_YELLOW','D004','C004','E004',1850000,60,'Structured',0.76,0.2,'PENDING_REVIEW','HITL #2 SOFT: $1.85M server deal. Collateral quality 68 + sector risk 72 = soft flag despite A-rated customer.');
INSERT INTO risk_profiles (deal_id,risk_band,expected_loss_rate,delinquency_prob,cost_of_funds,sector_risk_score,collateral_quality,vendor_rel_score) VALUES ('DEAL-2025-0009','B',0.015,0.07,0.0415,72,68,78);
INSERT INTO pricing_outputs (deal_id,buy_rate,margin_bps,all_in_rate,projected_roa,projected_nim,projected_roi,confidence_score,hitl_flag) VALUES ('DEAL-2025-0009',0.0465,170,0.0635,2.5,1.7,13.1,83,'SOFT');
INSERT INTO scenarios (deal_id,label,advance_rate,residual_value,projected_roa,projected_nim,monthly_payment,is_recommended) VALUES ('DEAL-2025-0009','Conservative',0.7,0.35,1.9,1.3,27400,FALSE);
INSERT INTO scenarios (deal_id,label,advance_rate,residual_value,projected_roa,projected_nim,monthly_payment,is_recommended) VALUES ('DEAL-2025-0009','Balanced',0.78,0.25,2.5,1.7,31800,TRUE);
INSERT INTO scenarios (deal_id,label,advance_rate,residual_value,projected_roa,projected_nim,monthly_payment,is_recommended) VALUES ('DEAL-2025-0009','Aggressive',0.86,0.15,2.2,1.5,35200,FALSE);
INSERT INTO scenarios (deal_id,label,advance_rate,residual_value,projected_roa,projected_nim,monthly_payment,is_recommended) VALUES ('DEAL-2025-0009','Custom',0.76,0.2,2.5,1.7,30100,FALSE);

INSERT INTO deals (deal_id,label,dealer_id,customer_id,equip_id,deal_size,term_months,deal_type,advance_rate,residual_value,deal_status,demo_note) VALUES ('DEAL-2025-0010','S10_OFFICE_FLOW_RED','D007','C007','E007',195000,36,'Flow',0.75,0.22,'BLOCKED_PENDING_REVIEW','HITL #3 HARD: BB credit + 23% delinquency + Tier 3 dealer + low collateral = hard block. Policy defender.');
INSERT INTO risk_profiles (deal_id,risk_band,expected_loss_rate,delinquency_prob,cost_of_funds,sector_risk_score,collateral_quality,vendor_rel_score) VALUES ('DEAL-2025-0010','C',0.048,0.23,0.067,45,55,48);
INSERT INTO pricing_outputs (deal_id,buy_rate,margin_bps,all_in_rate,projected_roa,projected_nim,projected_roi,confidence_score,hitl_flag) VALUES ('DEAL-2025-0010',0.072,95,0.0815,1.2,0.95,7.8,61,'HARD');
