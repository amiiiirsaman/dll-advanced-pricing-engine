# CET Gold Layer Data Model – Extracted Reference

## Source: DLL (de Lage Landen) – BIFA System

---

## Page 2 – Portfolio Agreement Data (BIFA)

### DIM_PARTY_ADDRESS
- PK: PartyNumber, PartySourceCode, PartyAddressTypeCode
- AddressLine1, AddressLine2, PostalCode

### DIM_PARTY
- PK: PartyNumber, PartySourceCode
- PartyName, PartyTypeCode

### DIM_ASSET
- PK: AssetNumber, AssetSourceCode
- SerialNumber, ModelNumber

### Dim_Dealer
- PK: DealerNumber
- Dealer_name, ProductCode

### Dim_Selling_Party
- PK: Selling_Party_ID
- SellingParty_Name, SellingParty_Group_Name

### Dim_Country
- PK: Country_Code
- Country_Name, Region_Name

### Dim_Vendor
- PK: Local_Vendor_ID
- Local_Vendor_Name, Vendor_Name, Global_Vendor_Name

### FACT_AGREEMENT
- PK: AgreementNumber, AgreementSourceCode, ReportingPeriod
- FK: Dim_Party_Key, Dim_Selling_Party, DealerNumber, Local_Vendor_ID, ConsolidationCountryCode
- NetPrincipalAmount, NetPrincipalBalanceAmount, TotalExposureAmount, InterestIncomeAmount

### FACT_AGREEMENT_LINE
- PK: AgreementLineNumber, AgreementLineSourceCode, ReportingPeriod
- FK: AgreementNumber, AgreementSourceCode, AssetNumber, AssetSourceCode
- NetPrincipalAmount, CostOfFundsPercentage, NetPrincipalBalanceAmount, VendorSubsidyAmount

---

## Page 3 – Portfolio Agreement Daily Data (BIFA)

### FACT_AGREEMENT_DAILY
- PK: AgreementNumber, AgreementSourceCode
- FK: Dim_Party_Key, Dim_Selling_Party, DealerNumber, Local_Vendor_ID, ConsolidationCountryCode
- NetPrincipalAmount, NetPrincipalBalanceAmount, TotalExposureAmount, InterestIncomeAmount

### FACT_AGREEMENT_LINE_DAILY
- PK: AgreementLineNumber, AgreementLineSourceCode
- FK: AgreementNumber, AgreementSourceCode, AssetNumber, AssetSourceCode
- NetPrincipalAmount, CostOfFundsPercentage, NetPrincipalBalanceAmount, VendorSubsidyAmount

---

## Page 4 – Application Data (BIFA)

### FACT_APPLICATION
- PK: ApplicationNumber, ApplicationSourceCode
- FK: Dim_Party_Key, Dim_Selling_Party, Local_Vendor_ID, ApplicationCountryCode
- NetPrincipalAmount, BasePaymentAmount, ResidualValueAmount, FinalLGDPercentage

### FACT_APPLICATION_LINE
- PK: ApplicationLineNumber, ApplicationLineSourceCode
- FK: fact_application_key, Dim_Party_Key, Dim_Selling_Party, Local_Vendor_ID
- NetPrincipalAmount, NumberOfUnits, UsedIndicator

---

## Page 5 – NBV Data (BIFA)

### FACT_NBV
- PK: Country_ID, Contract_Identifier, AgreementSourceCode, ReportingPeriod
- FK: Dim_Selling_Party, Local_Vendor_ID, ConsolidationCountryCode
- NewBusiness_VolumeAmount_LOCAL, Original_PrincipalAmount_LOCAL, Booked_ResidualValue_LOCAL, NewBusinessMarginPercentage

---

## Page 6 – CF Facility Data (BIFA)

### FACT_FACILITY
- PK: FacilityNumber, FacilitySourceCode, ReportingPeriod
- FK: Dim_Party_Key, DealerNumber
- DrawnFacilityAmount, FacilityAmount, UndrawnFacilityAmount, RevocableIndicator

### FACT_FACILITY_DAILY
- PK: FacilityNumber, FacilitySourceCode
- FK: Dim_Party_Key
- DrawnFacilityAmount, FacilityAmount, UndrawnFacilityAmount, RevocableIndicator

---

## Page 7 – Sales Rep Data (BIFA)

### Dim_Sales_Rep
- PK: Sales_Rep_Id
- Sales_Rep_Code, Employee_ID, Sales_Rep_Name, Sales_Rep_Description

### FACT_SALES_REP_ALLOCATION
- PK: Sales_Rep_Allocation_ID, Sales_Rep_ID
- FK: Sales_Rep_ID
- ContractIdentifier, Contract_Share, Event_Date, Position

### FACT_SALES_REP_PERFORMANCE
- PK: Sales_Rep_Allocation_ID, Sales_Rep_ID
- FK: Sales_Rep_ID, Local_Vendor_ID
- NBV_Allocated_LOCAL, GP_Allocated_LOCAL, NBV_Target_Amount, GP_Target_Amount

---

## Page 8 – Hyperion Financial Management (HFM) Data (BIFA)

### Dim_Account
- PK: Account
- Child_Ind, Description, Level_1 to Level_15

### Dim_Entity
- PK: Node (Account)
- Child_Ind, Description, Level_1 to Level_14, Currency

### Fact_HFM
- PK: Scenario, Year, Period, View, HBE, Currency, Account, ICP
- Total, Custom1, Custom2, Custom3, Custom4

---

## Page 9 – Portfolio Optimization (BIFA)

### Fact_PO
- PK: Year, Datatype_Code, Local_Vendor_ID
- FK: Local_Vendor_ID (-> Dim_Vendor)
- Direct_Costs, Tax, NBV_LTF, NBV_Contracts, PF_Contracts, Insurance_Margin

---

## Page 10 – D&B Data | Customer & Dealers (Non-BIFA)

### Dim_Selling_Party (extended)
- PK: SellingParty_ID
- SellingParty_Name, SellingParty_Group_ID, SellingParty_Group_Name, Country_Code, AnnualReviewDate

### CEAR_GDMI_DEALER
- PK: Unique_Identifier, sequence_number
- FK: Unique_Identifier
- Customer_Name, Verified_DUNS_Number, sales_volume, annual_sales_local_currency, transaction_date, cleansed_address_1

### CEAR_GDMI_CUSTOMER
- PK: Unique_Identifier
- FK: Unique_Identifier
- Customer_Name, Verified_DUNS_Number, Business_Name, Sales_Volume_Local_Currency, Global_Ultimate_DUNS_Number

---

## Page 11 – Portfolio Write-off Data (BIFA)

### FACT_AGREEMENT_WRITEOFF
- PK: AgreementNumber, AgreementSourceCode, ReportingPeriod, WriteOffDate
- FK: Dim_Party_Key, Dim_Selling_Party, Local_Vendor_ID, ConsolidationCountryCode
- WriteOffAmount, ProductCode, WriteOffCurrencyCode
