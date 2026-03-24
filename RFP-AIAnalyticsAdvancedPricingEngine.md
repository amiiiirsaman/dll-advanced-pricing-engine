# RFP Use Case Support — Advanced Pricing Models

**Issuer:** DLL (De Lage Landen International B.V.)
**Date:** March 2026
**Classification:** Confidential

---

## Table of Contents

1. [Abbreviations](#abbreviations)
2. [Introduction](#1-introduction)
   - 1.1 [Introductory Statement](#11-introductory-statement)
   - 1.2 [Confidentiality](#12-confidentiality)
   - 1.3 [This RFP](#13-this-rfp)
   - 1.4 [High Level Scope](#14-high-level-scope)
   - 1.5 [Expected Deliverables / Business Impact](#15-expected-deliverables--business-impact)
   - 1.6 [Structure of this RFP and Process](#16-structure-of-this-rfp-and-process)
3. [Appendix A — DLL Background Information](#appendix-a--dll-background-information)
4. [Appendix B — Terms & Conditions](#appendix-b--terms--conditions)
5. [Appendix C — Current and Future State Schematics](#appendix-c--current-and-future-state-schematics)

---

## Abbreviations

| Abbreviation | Description |
| :--- | :--- |
| DLL | Brand name of De Lage Landen International B.V. |
| VF | Vendor Finance business line |
| AF | AGCO Finance business line (Joint Venture) |
| FMS | Financial Management Suite |
| CRM | Customer Relationship Management |
| AMR | Asset Management & Remarketing |
| C&R | Collections & Recovery |
| FIN | Finance |
| OPS | Operations |
| RFP | Request for Proposal |
| NDA | Non-Disclosure Agreement |
| T&C | Terms and Conditions |
| SaaS | Software-as-a-Service |
| HFM | Hyperion Financial Management |
| ROI | Return on Investment |
| ROA | Return on Assets |
| NIM | Net Interest Margin |

---

## 1. Introduction

### 1.1 Introductory Statement

The Unified AI-Powered Pricing Engine positions the organization as a modern, analytically driven finance provider with the speed of a fintech and the sophistication required in structured lending. It creates a scalable foundation for future expansion, including dealer self-service pricing, partner integrations, and advanced portfolio optimization.

**AI-Powered Pricing Engine for Vendor Finance**

The AI-Powered Pricing Engine is a strategic initiative to create a single, scalable platform that intelligently prices all vendor finance transactions — from high-volume flow deals (<$1M) to complex structured finance deals (>$1M). This unified engine replaces fragmented pricing processes with one consistent, data-driven engine that increases profitability, accelerates decisioning, and enhances transparency for partners and vendors.

**Business Need**

Vendor finance organizations face growing competitiveness, margin pressure, and rising expectations from dealers and OEM partners. Pricing is often inconsistent across deal types, highly manual, and dependent on analyst judgment. Flow deals require automated risk-based pricing at scale, while structured deals need flexible and explainable profitability modelling. A single intelligent engine creates standardization, speed, and margin optimization across the entire portfolio.

---

### 1.2 Confidentiality

The information contained in this RFP (or accumulated through other written or verbal communication) is held in strict confidence. It is for information purposes only and is not to be disclosed or used for any other purpose without written consent of the applicant supplier. DLL will sign a non-disclosure agreement if requested by the applicant supplier.

All information (e.g., specifications, data, or other documentation) issued to the applicant supplier in the context of the RFP remains the property of DLL and will only be communicated and distributed to those of the applicant supplier's employees who need to be informed. The applicant supplier is not allowed to disclose any of the information provided by DLL under this Agreement to any other department belonging to the applicant supplier group or with whom a participation relation exists.

DLL reserves the right to discontinue or modify the RFP process at any time, and makes no commitments, implied or otherwise, that this process will result in a business transaction or negotiation with one or more suppliers. All costs incurred by the supplier in preparing and submitting a response to this RFP shall be borne by the supplier.

---

### 1.3 This RFP

The objective of this RFP is to select a supplier that should be able to support DLL in designing, developing, deploying, and embedding scalable AI and analytics solutions aligned with a 5-year roadmap, ensuring measurable outcomes in productivity, profitability, and customer engagement. Advanced pricing will be used as an example use case to illustrate the supplier's knowledge and expertise.

Based on all the context provided, suppliers are asked to recommend solutions that best fit DLL's goals, including pros and cons. This RFP is designed to assess the supplier's understanding, creativity, technical capabilities, and alignment with DLL's business needs.

DLL would also like to understand how the supplier sees its role and responsibilities in this engagement and how clarity can be established from the outset. Suppliers are expected to hold the necessary certifications and be familiar with best practices.

---

### 1.4 High Level Scope

**Solution Overview**

The Unified Pricing Engine uses a shared data, model, and API architecture to support two operating modes:

**1. Flow Deal Pricing (Automated Mode) — Deals under $1M**

- Dynamic pricing linked to asset type, term, customer risk, and other attributes.
- DLL-based proprietary risk scores will be used.
- Automated buy rate and margin calculation.
- Real-time API integration into CRM, vendor portals, and sales tools.
- AI-driven multivariate scoring.
- Market and competitor price consideration.
- A simulation tool will allow sales/flow teams to model various scenarios.
- Multiple payment scenario options will be simulated.

**2. Structured Deal Pricing (Expert Mode) — Deals over $1M**

- Scenario simulation for terms, advance rates, fees, and residual values.
- Automated identification of optimal structures.
- Real-time profitability modelling (ROA / ROI / NIM).
- AI-generated pricing rationale for transparent negotiations with dealers and partners.
- Embedded approval processes where needed.
- Different payment scenarios will be simulated.

Both modes draw from the same data, risk models, optimization engine, and pricing rules, ensuring enterprise-wide consistency.

**Technical Scope**

The platform will be built on the following components (see Appendix C for schematics):

- A centralized pricing data layer (loss, delinquency, asset performance, vendor behavior).
- A modular AI model hub for risk, cost, and profitability predictions.
- A unified optimization engine that applies constraints based on deal type.
- Pricing APIs serving all channels (sales, underwriting, partner platforms).
- UIs for automated and analyst-assisted pricing, enabling the pricing engine to function independently of the API.
- Preferably on core Microsoft Azure, Databricks, and other DLL standard technologies. Suppliers should indicate if non-DLL standard technologies are required.
- Capability to monitor priced, activated vs. target.

---

### 1.5 Expected Deliverables / Business Impact

DLL expects the vendor to create and set up a **Value Realization Framework** in order to achieve the following KPIs and deliverables.

**Flow Deals (<$1MM)**

- Reduced pricing variance and discretionary overrides.
- Faster deal turnaround and higher automation rates.
- Increased flow margin through precision risk-based pricing.
- Better customer quality.

**Structured Deals (>$1MM)**

- Significant reduction in time per quote.
- Higher structured finance profitability through optimized deal design.

**Enterprise-wide KPIs**

| KPI | Description |
| :--- | :--- |
| Portfolio Margin Uplift | Measurable improvement in overall portfolio margin |
| Faster Pricing Decisions | Reduced turnaround time across all channels |
| Pricing Accuracy | Improved accuracy of pricing vs. realized portfolio performance |
| NBV Increase | Growth in New Business Volume |
| Improved Customer Quality | Better risk-adjusted customer acquisition |

---

### 1.6 Structure of this RFP and Process

This RFP is composed of the following items:

- **RFP Document** (this document): Contains all background information, scope, procedures, and next steps.
- **Appendix A** — Background information on DLL.
- **Appendix B** — DLL General Purchasing Conditions.
- **Appendix C** — Current and future state schematics.

---

#### 1.6.1 Timeframe

| Date | Milestone |
| :--- | :--- |
| 09-03-2026 | RFP Issue date |
| 13-03-2026 | Due date for Supplier to submit written clarifying questions to DLL |
| 20-03-2026 | Due date for DLL to respond to Supplier questions |
| 27-03-2026 | Due date for Supplier to submit formal RFP response to DLL |
| Week of 30 March | Supplier presentation of max 1.5 hours including Q&A |
| 09-04-2026 | Due date for Supplier to submit amended RFP response with post-presentation modifications |
| 13–14 April | Internal evaluation and decision by DLL |
| 16–17 April | Feedback of decision to Supplier |
| 20-04-2026 | Start of contracting |

> Timelines mentioned are indicative. DLL reserves the right to change the dates.

---

#### 1.6.2 RFP Questions

**1. Architecture & Integration**

- Please describe your proposed architecture for a unified pricing engine that supports both automated (flow) and analyst-assisted (structured) pricing.
- How does your solution integrate with CRM systems, vendor portals, and sales tools through APIs? DLL's desire is to have any solution integrate with its contract origination solutions.
- What latency can we expect for real-time pricing requests via API?
- How does your platform ensure consistency in pricing models, data sources, and business rules across different channels?
- Could you explain how DLL can independently operate, modify, retrain, and redeploy the solution, and outline the knowledge transfer and documentation you will deliver?

**2. Data Management & Model Governance**

- What external data sources do you think will be useful to enhance pricing models, and what are your suggestions on how to obtain them?
- What data elements do you foresee as necessary based on your experience with other vendors?

**3. Risk & Pricing Models**

- What AI/ML techniques do you use for multivariate scoring?
- How does the solution incorporate market pricing, competitor pricing, or external indices?
- How do you ensure pricing fairness and eliminate bias in ML models?
- Can your models provide explainable pricing rationales suitable for dealer and partner negotiations?
- Will the solution leverage non-deterministic (GenAI) as well as deterministic (ML) techniques?

**4. Flow Deal Pricing (Automated Mode)**

- Please describe your automated pricing capabilities for high-volume flow deals under $1M.
- How do you dynamically adjust buy rates and margins based on risk, asset type, term, and customer characteristics?
- What mechanisms do you provide to control or reduce pricing overrides?

**5. Structured Deal Pricing (Expert Mode)**

- How will you build an engine to support scenario simulation for structured deals over $1M?
- Can your engine optimize terms, advance rates, fees, and residuals automatically, and if so, how?
- Please describe the solution's ability to generate real-time profitability metrics (ROA / ROI / NIM).
- How can analysts customize assumptions or override models while still maintaining auditability?

**6. Optimization Engine**

- What optimization techniques does your engine use to balance profitability, risk constraints, and market competitiveness?
- How do you ensure different deal types apply the correct constraints and business rules?

**7. User Experience & Interfaces**

- What UI/UX capabilities do you provide for both automated and analyst-assisted pricing workflows?

**8. Implementation, Scalability & Performance**

- Please describe your implementation methodology and typical timeline for similar deployments, including handover to DLL.
- How scalable is the platform for multiple countries, product lines, and partner channels?
- What performance benchmarks do you guarantee at high transaction volumes?

**9. KPIs & Expected Business Impact**

- What are your reflections on DLL's stated KPIs (see Section 1.5)?
- What measurable KPIs have your clients achieved using your pricing engine (margin uplift, turnaround reduction, automation, improved customer quality)?
- Does your solution monitor pricing accuracy vs. realized portfolio performance over time?
- Are dashboards or reports included to track portfolio margin, NBV uplift, and pricing consistency?

**10. Pricing Expertise**

- Do you have pricing strategy consultants within your firm?
- Are these resources included in your proposal?
- If not, please outline how they can be engaged and leveraged as part of the project.
- What references are you willing and able to share with DLL?

---

#### 1.6.3 RFP Evaluation Team

The response to the RFP will be primarily evaluated by a DLL project Core Team consisting of the following members:

| Name | Role |
| :--- | :--- |
| Julius Pungtilan | Program Manager, Commercial Effectiveness and Transformation |
| Nandhita Karunanithi | Head of Commercial Intelligence |
| Ravi Sinha | Lead Enterprise Architecture |
| Eric van der Linden | Head of Technology Strategy and AI |
| Matt Bednar | Senior Enterprise Architect |
| Panagiotis Michalopoulos | Team Lead Analytics |
| Jeroen Dasbach | Category Buyer, Global Procurement |

All questions, answers, and other communication regarding this RFP must be sent via email only:

- **Primary Contact (Procurement):** Jeroen Dasbach — jeroen.dasbach@dllgroup.com
- **Copy to:** Julius Pungtilan — julius.pungtilan@dllgroup.com

---

#### 1.6.4 Answer Instructions

- All questions, confirmations to participate, and answers must be sent via email to jeroen.dasbach@dllgroup.com.
- DLL will anonymize and consolidate all questions received from suppliers and send out respective answers to all participating suppliers.
- DLL takes the liberty not to answer questions that are not perceived to be relevant.
- All communication must be directed via the assigned DLL contact person to warrant objectivity and equal chances.
- The proposal must be drafted in English.
- Responses including pricing, statements, and additional documents are irrevocable quotations valid until December 31, 2026, or until the end of possible negotiations, whichever is later.
- By providing a response, the Supplier confirms that all statements and answers are valid and bear the approval of duly authorized personnel.

---

#### 1.6.5 Bid Instructions / Guidelines

Suppliers are requested to submit detailed proposals for the development and implementation. Proposals should include the following:

| Section | Description |
| :--- | :--- |
| Estimated Cost | Total cost to design, develop, and implement the solution |
| Delivery Resource Model | Roles, estimated effort (e.g., data scientists, analysts), experience level, and cost per hour |
| Timeline | Estimated duration per phase (discovery, development, testing, deployment). Note: DLL typically pilots in 3 markets before global scale-out |
| Dependencies / Assumptions | Access to systems, data, or internal stakeholders required for success |
| Delivery Approach | Preferred methodology (Agile, Waterfall), milestones, engagement model, scalability support, risk mitigation, post-deployment support |
| External / Internal Data Needs | Including explicit awareness of third-party software products |
| Technical Requirements | Known technical constraints or preferences (integration with existing platforms, APIs required, etc.) |
| Technology Use | Specific AI & Analytics approach (ML, GenAI, Reinforcement Learning, Agentic AI) and how continuous improvement is ensured |
| Case Studies | Examples of similar implementations in financial services or commercial environments |
| T&C Acceptance | Overall acceptance of DLL General Purchasing Conditions |

---

#### 1.6.6 Basis of Reward

DLL reserves the right to accept or reject any or all proposals, to take exceptions to specifications, to waive formalities, or to add or delete any item from this solicitation or resulting agreement when deemed to be in the best interest of DLL. DLL also reserves the right to accept all, or any part of, a supplier's proposal. Representations made within the bid will be binding on the supplier. DLL will not be bound to act by any communication or proposal submitted other than this solicitation, and is entitled to negotiate the best and final offer.

---

#### 1.6.7 Right to Rescind or Revoke

DLL reserves the right to modify, rescind, or revoke this RFP, in whole or in part, at any time prior to the date on which the authorized representative of DLL accepts the form of contract requested from an applicant supplier. The applicant supplier may withdraw its proposal from consideration at any time prior to expiration of the RFP deadline, by written request to the DLL Global Procurement Officer listed in the RFP.

---

#### 1.6.8 Reciprocal Agreements

It is incumbent on the supplier to bring to the attention of DLL any and all existing reciprocal agreements between the supplier and any of the companies that comprise DLL. Details of such agreements must be provided as part of the response to this RFP.

---

## Appendix A — DLL Background Information

DLL is the brand name of De Lage Landen International B.V. It is a fully owned subsidiary of the Rabobank Group and is a global provider of financing for vendor leasing and commercial finance solutions. DLL is a global financial services company providing services for many large international equipment manufacturers, specialized in the following business segments:

| Segment | Description |
| :--- | :--- |
| Food | Supports food processing and packaging companies to maximize their potential |
| Agriculture | Helps create value and manage risk for the agriculture industry (tractors to precision farming) |
| Office Equipment | Customized payment solutions for document imaging, 3D printers, video production, and office furniture |
| Technology | Flexible payment solutions for endpoint devices, software, cloud subscriptions, networking, and telephony |
| Construction | Financing solutions for manufacturers, distributors, rental companies, and users of construction equipment |
| Transportation | Financing solutions for manufacturers, distributors, rental companies, and users of transportation equipment |
| Industrial | Financing solutions for materials handling and industrial equipment |
| Healthcare | Supports healthcare providers in purchasing medical, dental, and veterinary equipment |
| Clean Technology | Financing solutions for energy efficiency and alternative energy projects |

DLL is a global asset finance company for equipment and technology. It partners with equipment manufacturers, dealers, distributors, and end-customers on a direct basis to enable businesses to more easily access equipment, technology, and software. The company also delivers insights and advice to partners and customers that drive smarter and more economical methods of use.

DLL offers end-to-end financial solutions covering the full technical life cycle of equipment, applicable to both new and pre-owned assets. These solutions can be customized to support vendor partners' sales objectives, processes, and distribution channels.

DLL has existed for more than 50 years and currently employs over 5,000 FTEs. The total managed product portfolio exceeds €40 billion. DLL is headquartered in Eindhoven, the Netherlands, and operates in 25 countries globally via more than 100 legal entities and more than 600 reporting entities.

For more information, visit [http://www.dllgroup.com](http://www.dllgroup.com).

**DLL's 5 Strategic Transformation Areas (since 2023):**

1. Simplifying the organization
2. Empowering members and strengthening culture
3. Driving sustainable, profitable growth
4. Driving risk-reward-sustainability balance
5. Improving speed, ease, and convenience

These themes are built on a strong foundation ensuring financial stability, reliable IT infrastructure, solid controls, and regulatory compliance.

---

## Appendix B — Terms & Conditions

On a Rabobank or DLL group level, a Master Agreement is in place with the Supplier. DLL's guiding principle is that contracts following this RFP will be governed by said Master Agreement. Otherwise, DLL expects the Supplier to accept DLL General Purchasing Conditions.

---

## Appendix C — Current and Future State Schematics

> Architecture schematics depicting the current and future state of the pricing platform are included in the original PDF document (Page 16/16). These visual diagrams are not reproducible in plain text and should be referenced directly from the source document.
