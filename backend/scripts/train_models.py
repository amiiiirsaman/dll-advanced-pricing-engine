"""
DLL ML Model Training Script
=============================
Trains XGBoost classifiers for:
  - Dealer Tier Classification
  - Customer Credit Classification

Usage:
  cd backend
  python scripts/train_models.py

This will:
  1. Load CSV data from data/output/
  2. Engineer features from historical deals
  3. Train XGBoost models
  4. Save models to app/ml_models/
  5. Print training metrics
"""
import sys
import os

# Add parent directory to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

import pandas as pd
from pathlib import Path

# Configure paths
PROJECT_ROOT = Path(__file__).parent.parent.parent
DATA_DIR = PROJECT_ROOT / "data" / "output"


def load_data():
    """Load CSV data files."""
    print("=" * 60)
    print("DLL ML Model Training Pipeline")
    print("=" * 60)
    
    print("\n[1/4] Loading data...")
    
    dealers_path = DATA_DIR / "dealers.csv"
    customers_path = DATA_DIR / "customers.csv"
    deals_path = DATA_DIR / "historical_deals.csv"
    
    dealers_df = pd.read_csv(dealers_path)
    customers_df = pd.read_csv(customers_path)
    deals_df = pd.read_csv(deals_path)
    
    print(f"  ✓ Loaded {len(dealers_df)} dealers from {dealers_path.name}")
    print(f"  ✓ Loaded {len(customers_df)} customers from {customers_path.name}")
    print(f"  ✓ Loaded {len(deals_df)} historical deals from {deals_path.name}")
    
    return dealers_df, customers_df, deals_df


def augment_training_data(dealers_df, customers_df, deals_df):
    """Augment synthetic data for better training."""
    print("\n[2/4] Augmenting training data...")
    
    # Augment dealers: Create variations for more training samples
    augmented_dealers = []
    for _, row in dealers_df.iterrows():
        # Original
        augmented_dealers.append(row.to_dict())
        
        # Create 4 variations per dealer
        for variation in range(4):
            new_row = row.to_dict()
            # Vary relationship years and volume slightly
            new_row["dealer_id"] = f"{row['dealer_id']}_{variation}"
            new_row["yrs_relationship"] = max(1, row["yrs_relationship"] + (variation - 2))
            new_row["portfolio_volume_m"] = max(0, row["portfolio_volume_m"] * (0.8 + variation * 0.1))
            augmented_dealers.append(new_row)
    
    dealers_augmented = pd.DataFrame(augmented_dealers)
    
    # Augment customers similarly
    augmented_customers = []
    for _, row in customers_df.iterrows():
        augmented_customers.append(row.to_dict())
        
        for variation in range(4):
            new_row = row.to_dict()
            new_row["customer_id"] = f"{row['customer_id']}_{variation}"
            new_row["annual_revenue_m"] = max(1, row["annual_revenue_m"] * (0.7 + variation * 0.15))
            new_row["yrs_in_business"] = max(1, row["yrs_in_business"] + (variation - 2))
            new_row["existing_dll_exposure_m"] = max(0, row["existing_dll_exposure_m"] * (0.8 + variation * 0.1))
            augmented_customers.append(new_row)
    
    # Ensure all credit rating classes are present in training data
    # Add synthetic customers for any missing credit ratings
    existing_ratings = set(c["credit_rating"] for c in augmented_customers)
    all_ratings = ["AAA", "AA", "A", "BBB", "BB", "B"]
    
    synthetic_templates = {
        "AAA": {"annual_revenue_m": 500, "yrs_in_business": 50, "existing_dll_exposure_m": 15, "industry": "Healthcare"},
        "AA": {"annual_revenue_m": 300, "yrs_in_business": 40, "existing_dll_exposure_m": 10, "industry": "Technology"},
        "A": {"annual_revenue_m": 150, "yrs_in_business": 25, "existing_dll_exposure_m": 5, "industry": "Construction"},
        "BBB": {"annual_revenue_m": 75, "yrs_in_business": 15, "existing_dll_exposure_m": 2, "industry": "Agriculture"},
        "BB": {"annual_revenue_m": 30, "yrs_in_business": 8, "existing_dll_exposure_m": 0.5, "industry": "Retail"},
        "B": {"annual_revenue_m": 10, "yrs_in_business": 3, "existing_dll_exposure_m": 0.1, "industry": "Office Equipment"},
    }
    
    added_synthetic = 0
    for rating in all_ratings:
        if rating not in existing_ratings:
            template = synthetic_templates[rating]
            # Add 5 variations of the synthetic customer
            for i in range(5):
                augmented_customers.append({
                    "customer_id": f"SYNTH_{rating}_{i}",
                    "name": f"Synthetic {rating} Customer {i}",
                    "credit_rating": rating,
                    "industry": template["industry"],
                    "annual_revenue_m": template["annual_revenue_m"] * (0.8 + i * 0.1),
                    "yrs_in_business": max(1, template["yrs_in_business"] + i - 2),
                    "existing_dll_exposure_m": template["existing_dll_exposure_m"] * (0.9 + i * 0.05),
                })
                added_synthetic += 1
    
    customers_augmented = pd.DataFrame(augmented_customers)
    
    print(f"  ✓ Augmented dealers: {len(dealers_df)} → {len(dealers_augmented)}")
    print(f"  ✓ Augmented customers: {len(customers_df)} → {len(customers_augmented)}")
    if added_synthetic:
        print(f"    Added {added_synthetic} synthetic customers for missing credit classes")
    
    return dealers_augmented, customers_augmented


def train_models(dealers_df, customers_df, deals_df):
    """Train both classifiers."""
    from app.services.ml_classifier import get_dealer_classifier, get_customer_classifier
    
    print("\n[3/4] Training models...")
    
    # Train Dealer Tier Classifier
    print("\n  Training Dealer Tier Classifier...")
    dealer_clf = get_dealer_classifier()
    dealer_result = dealer_clf.train(dealers_df, deals_df)
    
    if "error" in dealer_result:
        print(f"  ✗ Error: {dealer_result['error']}")
    else:
        print(f"  ✓ Dealer Tier Model trained!")
        print(f"    - Accuracy: {dealer_result['accuracy'] * 100:.1f}%")
        print(f"    - Training samples: {dealer_result['samples']}")
        print(f"    - Features used: {', '.join(dealer_result['features'][:4])}...")
    
    # Train Customer Credit Classifier
    print("\n  Training Customer Credit Classifier...")
    customer_clf = get_customer_classifier()
    customer_result = customer_clf.train(customers_df, deals_df)
    
    if "error" in customer_result:
        print(f"  ✗ Error: {customer_result['error']}")
    else:
        print(f"  ✓ Customer Credit Model trained!")
        print(f"    - Accuracy: {customer_result['accuracy'] * 100:.1f}%")
        print(f"    - Training samples: {customer_result['samples']}")
        print(f"    - Features used: {', '.join(customer_result['features'][:4])}...")
    
    return dealer_result, customer_result


def test_predictions(dealer_clf, customer_clf):
    """Test predictions with sample data."""
    print("\n[4/4] Testing predictions...")
    
    # Test dealer prediction
    test_dealer = {
        "dealer_id": "TEST001",
        "name": "Test Dealer Co",
        "segment": "Technology",
        "region": "Midwest",
        "yrs_relationship": 5,
        "portfolio_volume_m": 25.0,
    }
    
    dealer_pred = dealer_clf.predict(test_dealer)
    print(f"\n  Dealer Tier Prediction:")
    print(f"    Input: {test_dealer['name']} ({test_dealer['yrs_relationship']} yrs, ${test_dealer['portfolio_volume_m']}M portfolio)")
    print(f"    Predicted: {dealer_pred['predicted_tier']} (confidence: {dealer_pred['confidence']*100:.1f}%)")
    print(f"    Explanation: {dealer_pred['explanation'][:80]}...")
    
    # Test customer prediction
    test_customer = {
        "customer_id": "TEST001",
        "name": "Test Customer Inc",
        "industry": "Healthcare",
        "annual_revenue_m": 75.0,
        "yrs_in_business": 12,
        "existing_dll_exposure_m": 2.5,
    }
    
    customer_pred = customer_clf.predict(test_customer)
    print(f"\n  Customer Credit Prediction:")
    print(f"    Input: {test_customer['name']} (${test_customer['annual_revenue_m']}M revenue, {test_customer['yrs_in_business']} yrs)")
    print(f"    Predicted: {customer_pred['predicted_credit_rating']} (confidence: {customer_pred['confidence']*100:.1f}%)")
    print(f"    Explanation: {customer_pred['explanation'][:80]}...")


def main():
    """Main training pipeline."""
    try:
        # Load data
        dealers_df, customers_df, deals_df = load_data()
        
        # Augment for more training samples
        dealers_augmented, customers_augmented = augment_training_data(dealers_df, customers_df, deals_df)
        
        # Train models
        dealer_result, customer_result = train_models(dealers_augmented, customers_augmented, deals_df)
        
        # Test predictions
        from app.services.ml_classifier import get_dealer_classifier, get_customer_classifier
        test_predictions(get_dealer_classifier(), get_customer_classifier())
        
        print("\n" + "=" * 60)
        print("✓ Model Training Complete!")
        print("=" * 60)
        print("\nModels saved to: backend/app/ml_models/")
        print("  - dealer_tier_model.pkl")
        print("  - customer_credit_model.pkl")
        print("\nThe API will now use ML predictions for new dealers/customers.")
        
    except Exception as e:
        print(f"\n✗ Training failed: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)


if __name__ == "__main__":
    main()
