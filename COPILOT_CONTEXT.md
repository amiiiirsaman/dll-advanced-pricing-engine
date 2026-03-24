# CET Gold Layer Data Model - Copilot Context

This directory contains the schema definitions and object-relational mapping (ORM) models for the CET Gold Layer Data Model (derived from the BIFA System).

## How to use this with GitHub Copilot
1. Drop these files (`cet_data_model.py`, `cet_data_model.sql`, and this `COPILOT_CONTEXT.md`) into your VS Code workspace.
2. Open them briefly so Copilot adds them to its context window.
3. You can now ask Copilot questions like:
   - *"Write a SQLAlchemy query to join FactAgreement with DimDealer and get total exposure by dealer name."*
   - *"Create a Pydantic schema based on the DimSellingParty SQLAlchemy model."*
   - *"Write a SQL query to find the top 5 vendors by NetPrincipalAmount in fact_agreement_line."*

## Data Model Overview

The data model follows a classic Star Schema design with Fact tables representing business metrics and Dimension tables representing business entities.

### Key Dimension Tables
| Table Name | Description | Primary Key |
| :--- | :--- | :--- |
| `dim_party` | Core party information | `party_number`, `party_source_code` |
| `dim_party_address` | Addresses associated with parties | `party_number`, `party_source_code`, `party_address_type_code` |
| `dim_asset` | Asset details (serial/model numbers) | `asset_number`, `asset_source_code` |
| `dim_dealer` | Dealer information | `dealer_number` |
| `dim_selling_party` | Selling party details (extended with D&B data) | `selling_party_id` |
| `dim_vendor` | Vendor details | `local_vendor_id` |
| `dim_country` | Country and region mapping | `country_code` |
| `dim_sales_rep` | Sales representative information | `sales_rep_id` |

### Key Fact Tables
| Table Name | Description | Key Measures |
| :--- | :--- | :--- |
| `fact_agreement` | Portfolio agreement data | NetPrincipalAmount, TotalExposureAmount |
| `fact_agreement_line` | Line-item details for agreements | NetPrincipalAmount, CostOfFundsPercentage |
| `fact_application` | Application data | BasePaymentAmount, ResidualValueAmount |
| `fact_nbv` | New Business Volume data | NewBusiness_VolumeAmount_LOCAL |
| `fact_facility` | CF Facility data | DrawnFacilityAmount, UndrawnFacilityAmount |
| `fact_sales_rep_performance` | Performance metrics for sales reps | NBV_Allocated_LOCAL, GP_Allocated_LOCAL |

### Relationships
- Most Fact tables link to Dimensions via standard surrogate or natural keys (e.g., `dim_party_key`, `dim_selling_party`, `dealer_number`, `local_vendor_id`).
- Daily snapshot tables (e.g., `fact_agreement_daily`) share the same grain as their parent tables but omit the `reporting_period` from the primary key.
- D&B (Dun & Bradstreet) data is integrated via `cear_gdmi_dealer` and `cear_gdmi_customer` using `unique_identifier`.

## Files Included
- **`cet_data_model.py`**: Python SQLAlchemy ORM models with type hints and docstrings.
- **`cet_data_model.sql`**: Standard SQL DDL (Data Definition Language) for creating the tables and foreign key constraints.
- **`extracted_model.md`**: Raw Markdown extraction of the tables, columns, and keys directly from the source PDF.
