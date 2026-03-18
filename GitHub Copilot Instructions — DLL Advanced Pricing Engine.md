# GitHub Copilot Instructions — DLL Advanced Pricing Engine

This repository contains the complete, production-ready demo for the DLL Advanced Pricing Engine. It is designed to be built and run entirely from VS Code.

## Architecture Overview

The system consists of three main components:
1.  **FastAPI Backend (`/backend`)**: Orchestrates the pricing logic, risk scoring, and connects to AWS Bedrock (Claude 3.5 Sonnet) to generate live AI insights and HITL flag reasons.
2.  **React Frontend (`/frontend`)**: A Salesforce-style UI built with Vite, React, and TailwindCSS. It includes the Pricing Workbench, HITL Queue, and Deal History.
3.  **Demo Data Generator (`/data`)**: A Python script that generates 10 realistic DLL hero scenarios (7 auto-approved, 3 HITL flagged) and 200 historical records.

## Building the Project with Copilot

If you are using GitHub Copilot Chat in VS Code to build or modify this project, follow these guidelines:

### Backend (FastAPI)
-   **Framework**: FastAPI, Pydantic, SQLAlchemy.
-   **Structure**: The backend follows a standard modular structure (`app/api/routes`, `app/core`, `app/db`, `app/models`, `app/services`).
-   **Bedrock Integration**: The `BedrockAgentService` (`backend/app/services/bedrock_agent.py`) is the core AI brain. In `DEMO_MODE=true`, it uses an OpenAI-compatible proxy to simulate Bedrock. In production, it should use `boto3` to call `anthropic.claude-3-5-sonnet-20241022-v2:0`.
-   **Pricing Logic**: The `pricing_engine.py` service mocks an XGBoost risk model and calculates the all-in rate, margin, ROA, and NIM.

### Frontend (React + Tailwind)
-   **Framework**: Vite + React + TypeScript + TailwindCSS.
-   **Styling**: Use the custom DLL brand colors defined in `tailwind.config.js` (`dll-navy`, `dll-orange`, `dll-light`).
-   **Components**: The UI is built with functional components and hooks. The main page is `PricingWorkbench.tsx`.
-   **API Integration**: The `api.ts` service handles all communication with the FastAPI backend.

### Running the Demo
1.  **Generate Data**: Run `python3 generate_demo_data.py` in the `/data` directory. This will create the `output/demo_scenarios.json` file needed for the frontend quick-load buttons.
2.  **Start Backend**: Navigate to `/backend`, install requirements (`pip install -r requirements.txt`), and run `uvicorn app.main:app --reload`.
3.  **Start Frontend**: Navigate to `/frontend`, install dependencies (`npm install`), and run `npm run dev`.

## Modifying the Demo Scenarios
To add or change the demo scenarios, edit the `HERO_SCENARIOS` list in `data/generate_demo_data.py` and re-run the script. The frontend will automatically pick up the new scenarios via the `/api/v1/pricing/demo/{label}` endpoint.
