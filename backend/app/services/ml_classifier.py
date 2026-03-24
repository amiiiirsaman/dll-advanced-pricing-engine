"""
DLL ML Classification Service
=============================
XGBoost-based classifiers for:
  - Dealer Tier Classification (Tier 1/2/3)
  - Customer Credit Classification (AAA/AA/A/BBB/BB/B)

Features:
  - Train on synthetic or real portfolio data
  - SHAP explainability for tier/credit justifications
  - On-demand retraining capability
  - Confidence scores with predictions
"""
import os
import json
import pickle
import numpy as np
import pandas as pd
from typing import Dict, Any, Tuple, List, Optional
from pathlib import Path

# ML imports
try:
    import xgboost as xgb
    from sklearn.preprocessing import LabelEncoder, StandardScaler
    from sklearn.model_selection import train_test_split
    from sklearn.metrics import classification_report, accuracy_score
    import shap
    ML_AVAILABLE = True
except ImportError:
    ML_AVAILABLE = False
    print("Warning: ML dependencies not installed. Run: pip install xgboost scikit-learn shap")


# ─────────────────────────────────────────────────────────────────────────────
# CONFIGURATION
# ─────────────────────────────────────────────────────────────────────────────

MODEL_DIR = Path(__file__).parent.parent / "ml_models"
MODEL_DIR.mkdir(exist_ok=True)

DEALER_MODEL_PATH = MODEL_DIR / "dealer_tier_model.pkl"
CUSTOMER_MODEL_PATH = MODEL_DIR / "customer_credit_model.pkl"

# Feature definitions
DEALER_FEATURES = [
    "yrs_relationship",
    "portfolio_volume_m",
    "segment_encoded",
    "region_encoded",
    "historical_win_rate",
    "avg_deal_size",
    "avg_confidence_score",
    "hitl_escalation_rate",
]

CUSTOMER_FEATURES = [
    "annual_revenue_m",
    "yrs_in_business",
    "existing_dll_exposure_m",
    "industry_encoded",
    "historical_delinquency_rate",
    "payment_reliability_score",
    "avg_deal_outcome",
]

# Tier and Credit mappings
TIER_LABELS = ["Tier 1", "Tier 2", "Tier 3"]
CREDIT_LABELS = ["AAA", "AA", "A", "BBB", "BB", "B"]

# Segment and Industry encodings
SEGMENTS = ["Agriculture", "Construction", "Healthcare", "Technology", "Transportation", "Clean Energy", "Office Equipment", "Manufacturing"]
REGIONS = ["Northeast", "Southeast", "Midwest", "Central", "Southwest", "West", "National", "Plains", "South"]
INDUSTRIES = ["Agriculture", "Construction", "Healthcare", "Technology", "Transportation", "Clean Energy", "Office Equipment", "Manufacturing", "Retail", "Financial Services"]


# ─────────────────────────────────────────────────────────────────────────────
# DEALER TIER CLASSIFIER
# ─────────────────────────────────────────────────────────────────────────────

class DealerTierClassifier:
    """XGBoost classifier for dealer tier prediction with SHAP explainability."""
    
    def __init__(self):
        self.model = None
        self.label_encoder = LabelEncoder()
        self.segment_encoder = LabelEncoder()
        self.region_encoder = LabelEncoder()
        self.scaler = StandardScaler()
        self.shap_explainer = None
        self.is_trained = False
        
        # Pre-fit encoders with known categories
        self.label_encoder.fit(TIER_LABELS)
        self.segment_encoder.fit(SEGMENTS)
        self.region_encoder.fit(REGIONS)
    
    def _prepare_features(self, dealer_data: Dict[str, Any], historical_stats: Optional[Dict] = None) -> np.ndarray:
        """Convert dealer data to feature vector."""
        # Encode categorical features
        segment = dealer_data.get("segment", "Technology")
        region = dealer_data.get("region", "Midwest")
        
        try:
            segment_enc = self.segment_encoder.transform([segment])[0]
        except ValueError:
            segment_enc = len(SEGMENTS) // 2  # Default to middle
        
        try:
            region_enc = self.region_encoder.transform([region])[0]
        except ValueError:
            region_enc = len(REGIONS) // 2
        
        # Historical stats (derived from deal history or defaults)
        stats = historical_stats or {}
        
        features = np.array([
            dealer_data.get("yrs_relationship", 1),
            dealer_data.get("portfolio_volume_m", 0.0),
            segment_enc,
            region_enc,
            stats.get("win_rate", 0.5),
            stats.get("avg_deal_size", 500000),
            stats.get("avg_confidence", 75),
            stats.get("escalation_rate", 0.2),
        ]).reshape(1, -1)
        
        return features
    
    def train(self, dealers_df: pd.DataFrame, deals_df: pd.DataFrame) -> Dict[str, Any]:
        """Train the dealer tier classifier on historical data."""
        if not ML_AVAILABLE:
            return {"error": "ML dependencies not available"}
        
        # Compute historical stats per dealer
        dealer_stats = self._compute_dealer_stats(deals_df)
        
        # Merge with dealer info
        df = dealers_df.merge(dealer_stats, on="dealer_id", how="left").fillna({
            "win_rate": 0.5,
            "avg_deal_size": 500000,
            "avg_confidence": 75,
            "escalation_rate": 0.2,
        })
        
        # Prepare features
        X = []
        for _, row in df.iterrows():
            features = self._prepare_features(row.to_dict(), {
                "win_rate": row.get("win_rate", 0.5),
                "avg_deal_size": row.get("avg_deal_size", 500000),
                "avg_confidence": row.get("avg_confidence", 75),
                "escalation_rate": row.get("escalation_rate", 0.2),
            })
            X.append(features[0])
        
        X = np.array(X)
        y = self.label_encoder.transform(df["tier"])
        
        # Scale features
        X_scaled = self.scaler.fit_transform(X)
        
        # Train/test split
        X_train, X_test, y_train, y_test = train_test_split(X_scaled, y, test_size=0.2, random_state=42)
        
        # Train XGBoost
        self.model = xgb.XGBClassifier(
            n_estimators=100,
            max_depth=4,
            learning_rate=0.1,
            objective="multi:softmax",
            num_class=3,
            random_state=42,
            use_label_encoder=False,
            eval_metric="mlogloss",
        )
        self.model.fit(X_train, y_train)
        
        # Evaluate
        y_pred = self.model.predict(X_test)
        accuracy = accuracy_score(y_test, y_pred)
        
        # Setup SHAP explainer
        self.shap_explainer = shap.TreeExplainer(self.model)
        
        self.is_trained = True
        self._save_model()
        
        return {
            "status": "trained",
            "accuracy": round(accuracy, 3),
            "samples": len(X),
            "features": DEALER_FEATURES,
        }
    
    def _compute_dealer_stats(self, deals_df: pd.DataFrame) -> pd.DataFrame:
        """Compute historical statistics per dealer from deals."""
        if deals_df.empty:
            return pd.DataFrame(columns=["dealer_id", "win_rate", "avg_deal_size", "avg_confidence", "escalation_rate"])
        
        # Group by dealer and compute stats
        stats = deals_df.groupby("dealer_id" if "dealer_id" in deals_df.columns else "segment").agg({
            "deal_size": "mean",
            "confidence_score": "mean",
            "hitl_flag": lambda x: (x != "NONE").mean(),
            "deal_status": lambda x: (x == "CLOSED_WON").mean() if "deal_status" in deals_df.columns else 0.5,
        }).reset_index()
        
        stats.columns = ["dealer_id", "avg_deal_size", "avg_confidence", "escalation_rate", "win_rate"]
        return stats
    
    def predict(self, dealer_data: Dict[str, Any], historical_stats: Optional[Dict] = None) -> Dict[str, Any]:
        """Predict tier for a dealer with confidence and SHAP explanation."""
        if not self.is_trained:
            self._load_model()
        
        if not self.is_trained:
            # Fallback to rule-based
            return self._rule_based_prediction(dealer_data)
        
        # Prepare features
        features = self._prepare_features(dealer_data, historical_stats)
        features_scaled = self.scaler.transform(features)
        
        # Predict
        tier_idx = self.model.predict(features_scaled)[0]
        probabilities = self.model.predict_proba(features_scaled)[0]
        
        predicted_tier = self.label_encoder.inverse_transform([tier_idx])[0]
        confidence = float(max(probabilities))
        
        # SHAP explanation
        shap_values = self.shap_explainer.shap_values(features_scaled)
        explanation = self._generate_shap_explanation(features[0], shap_values, tier_idx)
        
        return {
            "predicted_tier": predicted_tier,
            "confidence": round(confidence, 3),
            "probabilities": {
                tier: round(float(prob), 3) 
                for tier, prob in zip(TIER_LABELS, probabilities)
            },
            "explanation": explanation,
            "top_factors": self._get_top_factors(features[0], shap_values, tier_idx),
        }
    
    def _rule_based_prediction(self, dealer_data: Dict) -> Dict[str, Any]:
        """Fallback rule-based prediction."""
        yrs = dealer_data.get("yrs_relationship", 1)
        volume = dealer_data.get("portfolio_volume_m", 0)
        
        if yrs >= 6 and volume >= 30:
            tier, conf = "Tier 1", 0.85
        elif yrs >= 2 and volume >= 10:
            tier, conf = "Tier 2", 0.75
        else:
            tier, conf = "Tier 3", 0.70
        
        return {
            "predicted_tier": tier,
            "confidence": conf,
            "probabilities": {tier: conf, **{t: (1-conf)/2 for t in TIER_LABELS if t != tier}},
            "explanation": f"Rule-based: {yrs} years relationship, ${volume}M portfolio",
            "top_factors": [
                {"feature": "yrs_relationship", "value": yrs, "impact": "high" if yrs >= 6 else "medium"},
                {"feature": "portfolio_volume_m", "value": volume, "impact": "high" if volume >= 30 else "medium"},
            ],
        }
    
    def _generate_shap_explanation(self, features: np.ndarray, shap_values, tier_idx: int) -> str:
        """Generate human-readable SHAP explanation."""
        # Handle different SHAP output formats
        if isinstance(shap_values, np.ndarray):
            if len(shap_values.shape) == 3:
                # Shape: (samples, features, classes) - get first sample, all features, predicted class
                sv = shap_values[0, :, tier_idx]
            elif len(shap_values.shape) == 2:
                # Shape: (samples, features)
                sv = shap_values[0]
            else:
                sv = shap_values
        elif isinstance(shap_values, list):
            sv = np.array(shap_values[tier_idx][0])
        else:
            sv = np.zeros(len(DEALER_FEATURES))
        
        # Ensure sv is 1D
        sv = np.atleast_1d(sv).flatten()[:len(DEALER_FEATURES)]
        
        # Get top 3 contributing features
        feature_impacts = [(feat, float(sv[i]) if i < len(sv) else 0.0, float(features[i])) 
                          for i, feat in enumerate(DEALER_FEATURES) if i < len(features)]
        feature_impacts.sort(key=lambda x: abs(x[1]), reverse=True)
        
        explanations = []
        for feat, impact, val in feature_impacts[:3]:
            direction = "increases" if impact > 0 else "decreases"
            explanations.append(f"{feat}={val:.1f} {direction} tier likelihood")
        
        return "; ".join(explanations)
    
    def _get_top_factors(self, features: np.ndarray, shap_values, tier_idx: int) -> List[Dict]:
        """Get top contributing factors with SHAP values."""
        # Handle different SHAP output formats
        if isinstance(shap_values, np.ndarray):
            if len(shap_values.shape) == 3:
                sv = shap_values[0, :, tier_idx]
            elif len(shap_values.shape) == 2:
                sv = shap_values[0]
            else:
                sv = shap_values
        elif isinstance(shap_values, list):
            sv = np.array(shap_values[tier_idx][0])
        else:
            sv = np.zeros(len(DEALER_FEATURES))
        
        sv = np.atleast_1d(sv).flatten()[:len(DEALER_FEATURES)]
        
        factors = []
        for i, feat in enumerate(DEALER_FEATURES):
            if i < len(features) and i < len(sv):
                factors.append({
                    "feature": feat,
                    "value": round(float(features[i]), 2),
                    "shap_value": round(float(sv[i]), 4),
                    "impact": "positive" if sv[i] > 0 else "negative",
                })
        
        factors.sort(key=lambda x: abs(x["shap_value"]), reverse=True)
        return factors[:5]
    
    def _save_model(self):
        """Save trained model to disk."""
        model_data = {
            "model": self.model,
            "label_encoder": self.label_encoder,
            "segment_encoder": self.segment_encoder,
            "region_encoder": self.region_encoder,
            "scaler": self.scaler,
        }
        with open(DEALER_MODEL_PATH, "wb") as f:
            pickle.dump(model_data, f)
    
    def _load_model(self):
        """Load trained model from disk."""
        if DEALER_MODEL_PATH.exists():
            try:
                with open(DEALER_MODEL_PATH, "rb") as f:
                    model_data = pickle.load(f)
                self.model = model_data["model"]
                self.label_encoder = model_data["label_encoder"]
                self.segment_encoder = model_data["segment_encoder"]
                self.region_encoder = model_data["region_encoder"]
                self.scaler = model_data["scaler"]
                self.shap_explainer = shap.TreeExplainer(self.model)
                self.is_trained = True
            except Exception as e:
                print(f"Error loading dealer model: {e}")
                self.is_trained = False


# ─────────────────────────────────────────────────────────────────────────────
# CUSTOMER CREDIT CLASSIFIER
# ─────────────────────────────────────────────────────────────────────────────

class CustomerCreditClassifier:
    """XGBoost classifier for customer credit rating prediction with SHAP."""
    
    def __init__(self):
        self.model = None
        self.label_encoder = LabelEncoder()
        self.industry_encoder = LabelEncoder()
        self.scaler = StandardScaler()
        self.shap_explainer = None
        self.is_trained = False
        
        # Pre-fit encoders
        self.label_encoder.fit(CREDIT_LABELS)
        self.industry_encoder.fit(INDUSTRIES)
    
    def _prepare_features(self, customer_data: Dict[str, Any], historical_stats: Optional[Dict] = None) -> np.ndarray:
        """Convert customer data to feature vector."""
        industry = customer_data.get("industry", "Technology")
        
        try:
            industry_enc = self.industry_encoder.transform([industry])[0]
        except ValueError:
            industry_enc = len(INDUSTRIES) // 2
        
        stats = historical_stats or {}
        
        features = np.array([
            customer_data.get("annual_revenue_m", 50.0),
            customer_data.get("yrs_in_business", 5),
            customer_data.get("existing_dll_exposure_m", 0.0),
            industry_enc,
            stats.get("delinquency_rate", 0.05),
            stats.get("payment_reliability", 0.85),
            stats.get("avg_deal_outcome", 0.7),
        ]).reshape(1, -1)
        
        return features
    
    def train(self, customers_df: pd.DataFrame, deals_df: pd.DataFrame) -> Dict[str, Any]:
        """Train the customer credit classifier on historical data."""
        if not ML_AVAILABLE:
            return {"error": "ML dependencies not available"}
        
        # Compute historical stats per customer
        customer_stats = self._compute_customer_stats(deals_df)
        
        # Merge
        df = customers_df.merge(customer_stats, on="customer_id", how="left").fillna({
            "delinquency_rate": 0.05,
            "payment_reliability": 0.85,
            "avg_deal_outcome": 0.7,
        })
        
        # Prepare features
        X = []
        for _, row in df.iterrows():
            features = self._prepare_features(row.to_dict(), {
                "delinquency_rate": row.get("delinquency_rate", 0.05),
                "payment_reliability": row.get("payment_reliability", 0.85),
                "avg_deal_outcome": row.get("avg_deal_outcome", 0.7),
            })
            X.append(features[0])
        
        X = np.array(X)
        y = self.label_encoder.transform(df["credit_rating"])
        
        # Scale
        X_scaled = self.scaler.fit_transform(X)
        
        # Split
        X_train, X_test, y_train, y_test = train_test_split(X_scaled, y, test_size=0.2, random_state=42)
        
        # Train
        self.model = xgb.XGBClassifier(
            n_estimators=100,
            max_depth=5,
            learning_rate=0.1,
            objective="multi:softmax",
            num_class=6,
            random_state=42,
            use_label_encoder=False,
            eval_metric="mlogloss",
        )
        self.model.fit(X_train, y_train)
        
        # Evaluate
        y_pred = self.model.predict(X_test)
        accuracy = accuracy_score(y_test, y_pred)
        
        # SHAP
        self.shap_explainer = shap.TreeExplainer(self.model)
        
        self.is_trained = True
        self._save_model()
        
        return {
            "status": "trained",
            "accuracy": round(accuracy, 3),
            "samples": len(X),
            "features": CUSTOMER_FEATURES,
        }
    
    def _compute_customer_stats(self, deals_df: pd.DataFrame) -> pd.DataFrame:
        """Compute historical statistics per customer."""
        if deals_df.empty:
            return pd.DataFrame(columns=["customer_id", "delinquency_rate", "payment_reliability", "avg_deal_outcome"])
        
        # Simulate stats from risk_band (proxy for delinquency)
        deals_df = deals_df.copy()
        deals_df["delinquency_proxy"] = deals_df["risk_band"].map({"A": 0.02, "B": 0.08, "C": 0.18}).fillna(0.05)
        
        stats = deals_df.groupby("customer_id" if "customer_id" in deals_df.columns else "segment").agg({
            "delinquency_proxy": "mean",
            "confidence_score": lambda x: x.mean() / 100,
            "deal_status": lambda x: (x == "CLOSED_WON").mean() if "deal_status" in deals_df.columns else 0.7,
        }).reset_index()
        
        stats.columns = ["customer_id", "delinquency_rate", "payment_reliability", "avg_deal_outcome"]
        return stats
    
    def predict(self, customer_data: Dict[str, Any], historical_stats: Optional[Dict] = None) -> Dict[str, Any]:
        """Predict credit rating with confidence and SHAP explanation."""
        if not self.is_trained:
            self._load_model()
        
        if not self.is_trained:
            return self._rule_based_prediction(customer_data)
        
        features = self._prepare_features(customer_data, historical_stats)
        features_scaled = self.scaler.transform(features)
        
        rating_idx = self.model.predict(features_scaled)[0]
        probabilities = self.model.predict_proba(features_scaled)[0]
        
        predicted_rating = self.label_encoder.inverse_transform([rating_idx])[0]
        confidence = float(max(probabilities))
        
        # SHAP
        shap_values = self.shap_explainer.shap_values(features_scaled)
        explanation = self._generate_shap_explanation(features[0], shap_values, rating_idx)
        
        return {
            "predicted_credit_rating": predicted_rating,
            "confidence": round(confidence, 3),
            "probabilities": {
                rating: round(float(prob), 3)
                for rating, prob in zip(CREDIT_LABELS, probabilities)
            },
            "explanation": explanation,
            "top_factors": self._get_top_factors(features[0], shap_values, rating_idx),
        }
    
    def _rule_based_prediction(self, customer_data: Dict) -> Dict[str, Any]:
        """Fallback rule-based prediction."""
        revenue = customer_data.get("annual_revenue_m", 50)
        years = customer_data.get("yrs_in_business", 5)
        
        if revenue >= 200 and years >= 20:
            rating, conf = "AA", 0.80
        elif revenue >= 100 and years >= 10:
            rating, conf = "A", 0.75
        elif revenue >= 50 and years >= 5:
            rating, conf = "BBB", 0.70
        elif revenue >= 20:
            rating, conf = "BB", 0.65
        else:
            rating, conf = "B", 0.60
        
        return {
            "predicted_credit_rating": rating,
            "confidence": conf,
            "probabilities": {rating: conf},
            "explanation": f"Rule-based: ${revenue}M revenue, {years} years in business",
            "top_factors": [
                {"feature": "annual_revenue_m", "value": revenue, "impact": "high"},
                {"feature": "yrs_in_business", "value": years, "impact": "medium"},
            ],
        }
    
    def _generate_shap_explanation(self, features: np.ndarray, shap_values, rating_idx: int) -> str:
        """Generate human-readable SHAP explanation."""
        # Handle different SHAP output formats
        if isinstance(shap_values, np.ndarray):
            if len(shap_values.shape) == 3:
                sv = shap_values[0, :, rating_idx]
            elif len(shap_values.shape) == 2:
                sv = shap_values[0]
            else:
                sv = shap_values
        elif isinstance(shap_values, list):
            sv = np.array(shap_values[rating_idx][0])
        else:
            sv = np.zeros(len(CUSTOMER_FEATURES))
        
        sv = np.atleast_1d(sv).flatten()[:len(CUSTOMER_FEATURES)]
        
        feature_impacts = [(feat, float(sv[i]) if i < len(sv) else 0.0, float(features[i])) 
                          for i, feat in enumerate(CUSTOMER_FEATURES) if i < len(features)]
        feature_impacts.sort(key=lambda x: abs(x[1]), reverse=True)
        
        explanations = []
        for feat, impact, val in feature_impacts[:3]:
            direction = "improves" if impact > 0 else "lowers"
            explanations.append(f"{feat}={val:.1f} {direction} credit score")
        
        return "; ".join(explanations)
    
    def _get_top_factors(self, features: np.ndarray, shap_values, rating_idx: int) -> List[Dict]:
        """Get top contributing factors with SHAP values."""
        # Handle different SHAP output formats
        if isinstance(shap_values, np.ndarray):
            if len(shap_values.shape) == 3:
                sv = shap_values[0, :, rating_idx]
            elif len(shap_values.shape) == 2:
                sv = shap_values[0]
            else:
                sv = shap_values
        elif isinstance(shap_values, list):
            sv = np.array(shap_values[rating_idx][0])
        else:
            sv = np.zeros(len(CUSTOMER_FEATURES))
        
        sv = np.atleast_1d(sv).flatten()[:len(CUSTOMER_FEATURES)]
        
        factors = []
        for i, feat in enumerate(CUSTOMER_FEATURES):
            if i < len(features) and i < len(sv):
                factors.append({
                    "feature": feat,
                    "value": round(float(features[i]), 2),
                    "shap_value": round(float(sv[i]), 4),
                    "impact": "positive" if sv[i] > 0 else "negative",
                })
        
        factors.sort(key=lambda x: abs(x["shap_value"]), reverse=True)
        return factors[:5]
    
    def _save_model(self):
        """Save model to disk."""
        model_data = {
            "model": self.model,
            "label_encoder": self.label_encoder,
            "industry_encoder": self.industry_encoder,
            "scaler": self.scaler,
        }
        with open(CUSTOMER_MODEL_PATH, "wb") as f:
            pickle.dump(model_data, f)
    
    def _load_model(self):
        """Load model from disk."""
        if CUSTOMER_MODEL_PATH.exists():
            try:
                with open(CUSTOMER_MODEL_PATH, "rb") as f:
                    model_data = pickle.load(f)
                self.model = model_data["model"]
                self.label_encoder = model_data["label_encoder"]
                self.industry_encoder = model_data["industry_encoder"]
                self.scaler = model_data["scaler"]
                self.shap_explainer = shap.TreeExplainer(self.model)
                self.is_trained = True
            except Exception as e:
                print(f"Error loading customer model: {e}")
                self.is_trained = False


# ─────────────────────────────────────────────────────────────────────────────
# SINGLETON INSTANCES
# ─────────────────────────────────────────────────────────────────────────────

dealer_classifier = DealerTierClassifier()
customer_classifier = CustomerCreditClassifier()


def get_dealer_classifier() -> DealerTierClassifier:
    return dealer_classifier


def get_customer_classifier() -> CustomerCreditClassifier:
    return customer_classifier
