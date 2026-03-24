import React, { useState, useEffect } from 'react';
import { api, EvaluateResponse } from '../services/api';
import DealEntryForm from '../components/DealEntry/DealEntryForm';
import ConfidenceBadge from '../components/shared/ConfidenceBadge';
import PricingMetrics from '../components/PricingResults/PricingMetrics';
import PricingSpectrum from '../components/PricingResults/PricingSpectrum';
import ScenarioTable from '../components/Scenarios/ScenarioTable';
import BedrockInsightsPanel from '../components/PricingResults/BedrockInsightsPanel';
import HITLFlagBanner from '../components/HITLQueue/HITLFlagBanner';
import AgentActivityPanel from '../components/AgentActivity/AgentActivityPanel';
import BedrockLogsPanel from '../components/AgentActivity/BedrockLogsPanel';
import CompliancePanel from '../components/PricingResults/CompliancePanel';
import EnhancedMLPanel from '../components/PricingResults/EnhancedMLPanel';
import ValidationPanel from '../components/PricingResults/ValidationPanel';

export default function PricingWorkbench() {
  const [dealers, setDealers]     = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [equipment, setEquipment] = useState<any[]>([]);
  const [result, setResult]       = useState<EvaluateResponse | null>(null);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState<string | null>(null);

  useEffect(() => {
    Promise.all([api.getDealers(), api.getCustomers(), api.getEquipment()])
      .then(([d, c, e]) => { setDealers(d); setCustomers(c); setEquipment(e); })
      .catch((err) => {
        console.error('Failed to load entity data:', err);
        setError('Cannot connect to backend (http://localhost:8064). Start the server with: cd backend && uvicorn app.main:app --reload --port 8064');
      });
  }, []);

  // Refresh callbacks for entity creation
  const refreshDealers = async () => {
    const d = await api.getDealers();
    setDealers(d);
  };

  const refreshCustomers = async () => {
    const c = await api.getCustomers();
    setCustomers(c);
  };

  const refreshEquipment = async () => {
    const e = await api.getEquipment();
    setEquipment(e);
  };

  const handleEvaluate = async (payload: any) => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await api.evaluateDeal(payload);
      setResult(res);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Salesforce-style Page Header */}
      <div className="slds-page-header rounded-lg shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="slds-page-header__title">Pricing Workbench</h1>
            <p className="slds-page-header__meta">AI-powered vendor finance pricing with AWS Bedrock</p>
          </div>
          {result && (
            <ConfidenceBadge score={result.pricing.confidence_score} flag={result.pricing.hitl_flag} size="lg" />
          )}
        </div>
      </div>

      {/* Main Layout: Form + Agent Panel | Results */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Deal Entry Form + Agent Activity */}
        <div className="lg:col-span-4 space-y-4">
          <DealEntryForm
            dealers={dealers}
            customers={customers}
            equipment={equipment}
            onSubmit={handleEvaluate}
            loading={loading}
            onRefreshDealers={refreshDealers}
            onRefreshCustomers={refreshCustomers}
            onRefreshEquipment={refreshEquipment}
          />
          
          {/* Agent Activity Panel - Shows pipeline progress */}
          <AgentActivityPanel isRunning={loading} result={result} />
          
          {/* Bedrock API Logs Panel - Shows all LLM calls */}
          {result?.bedrock_logs && result.bedrock_logs.length > 0 && (
            <BedrockLogsPanel logs={result.bedrock_logs} />
          )}
        </div>

        {/* Right Column: Results */}
        <div className="lg:col-span-8 space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-700">
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="font-medium">Error:</span> {error}
              </div>
            </div>
          )}

          {result && !loading && (
            <>
              {/* HITL Banner */}
              {result.pricing.hitl_flag !== 'NONE' && (
                <HITLFlagBanner
                  flag={result.pricing.hitl_flag}
                  reason={result.pricing.hitl_flag_reason}
                  dealId={result.deal_context.deal_id as string}
                />
              )}

              {/* Agent 8: Validation Panel — only shown when WARN or CORRECTED */}
              {result.validation_report && result.validation_report.validation_status !== 'VALID' && (
                <ValidationPanel report={result.validation_report} />
              )}

              {/* Pricing Metrics */}
              <PricingMetrics pricing={result.pricing} risk={result.risk} />

              {/* Enhanced ML Intelligence (Agent 2.5: 4 ML Models) */}
              {result.enhanced_risk_assessment && (
                <EnhancedMLPanel enhanced={result.enhanced_risk_assessment} />
              )}

              {/* Compliance Panel (Agent 4) */}
              {result.compliance && (
                <CompliancePanel compliance={result.compliance} />
              )}

              {/* Pricing Spectrum */}
              <PricingSpectrum 
                allInRate={result.pricing.all_in_rate} 
                riskBand={result.risk.risk_band}
                dealSize={result.deal_context.deal_size as number}
                termMonths={result.deal_context.term_months as number}
              />

              {/* Scenarios (Structured deals only) */}
              {result.scenarios && result.scenarios.length > 0 && (
                <ScenarioTable scenarios={result.scenarios} dealSize={result.deal_context.deal_size as number} />
              )}

              {/* Bedrock AI Insights */}
              <BedrockInsightsPanel insights={result.ai_insights} hitlFlag={result.risk.hitl_flag} />
            </>
          )}

          {/* Empty State */}
          {!result && !loading && !error && (
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
              <div className="text-center py-16 px-6">
                <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
                <h3 className="text-lg font-medium text-gray-700 mb-2">Ready to Price a Deal</h3>
                <p className="text-sm text-gray-500 max-w-sm mx-auto">
                  Select a dealer, customer, and equipment from the form, then click <strong>Run Pricing Engine</strong> to start the AI-powered analysis
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
