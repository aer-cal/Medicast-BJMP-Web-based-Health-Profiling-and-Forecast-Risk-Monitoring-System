# AI Model Documentation - PDL Housing Recommendation System

## Model Type: Multinomial Logistic Regression

### Overview
The AI system uses **Logistic Regression** (also known as Softmax Regression for multi-class problems) to recommend housing assignments for PDL based on health assessment data.

---

## What is Logistic Regression?

**Logistic Regression** is a statistical machine learning model that:
- Makes predictions by drawing **linear decision boundaries** between classes
- Uses a **weighted sum** of input features
- Converts scores to probabilities using the **softmax function**
- Is **simple, fast, and interpretable**

### Architecture Comparison

```
LOGISTIC REGRESSION (Current Model):
┌─────────────────┐
│  Input Layer    │ 15 health features
│  (15 features)  │
└────────┬────────┘
         │ Direct connection
         │ (weights + bias)
         ▼
┌─────────────────┐
│ Output Layer    │ 3 probabilities
│ (3 classes)     │ (softmax activation)
└─────────────────┘

Total Parameters: 48
- 15 features × 3 classes = 45 weights
- 3 bias terms

vs.

DEEP MLP (Previous Model):
Input → Hidden(32) → Hidden(16) → Output(3)
Total Parameters: 1000+
```

---

## How It Works

### Mathematical Formula

For each housing class (dormitory, isolation, hospitalization):

```
Score = w₁×f₁ + w₂×f₂ + ... + w₁₅×f₁₅ + bias

Probability = exp(Score) / Σ exp(all_scores)
```

Where:
- `f₁...f₁₅` = 15 health features (TB status, fever, BMI, etc.)
- `w₁...w₁₅` = learned weights (coefficients)
- `bias` = y-intercept term

### Example Prediction

**Input:** PDL with TB positive, fever, low BMI
```
Features: [1, 1, 0, 0, 0, 0, 0.3, 0.2, 1, 0, 0, 0.5, 0, 0, 0]
                ↓
        Logistic Regression
                ↓
Dormitory:      15% probability
Isolation:      70% probability ← RECOMMENDED
Hospitalization: 15% probability
```

---

## The 15 Health Features

| # | Feature | Description | Range |
|---|---------|-------------|-------|
| 1 | TB Screening | Positive TB test | 0-1 |
| 2 | Fever | Temperature ≥38°C | 0-1 |
| 3 | Vital Signs | Abnormal BP/pulse | 0-1 |
| 4 | Mental Health | Emotional problems | 0-1 |
| 5 | Psychiatric History | Prior psych facility | 0-1 |
| 6 | ARV Treatment | On HIV medication | 0-1 |
| 7 | Drug Severity | Substance use level | 0-1 |
| 8 | Physical Findings | Exam abnormalities | 0-1 |
| 9 | BMI Abnormal | Low/high BMI | 0-1 |
| 10 | Communicable Disease | Contagious risk | 0-1 |
| 11 | Injury/Allegation | Ill-treatment doc | 0-1 |
| 12 | Age Factor | Normalized age | 0-1 |
| 13 | Chronic Condition | Long-term illness | 0-1 |
| 14 | Recent Hospital | Prior hospitalization | 0-1 |
| 15 | Special Monitoring | Extra supervision | 0-1 |

---

## Training Process

### Data Generation
- **1000 synthetic training examples** based on medical decision rules
- Realistic distributions (15% TB rate, 20% fever, etc.)
- Balanced classes: ~40% dormitory, ~35% isolation, ~25% hospitalization

### Training Algorithm
```
1. Initialize weights randomly
2. For each training example:
   a. Compute prediction (weighted sum → softmax)
   b. Calculate error (actual vs predicted)
   c. Adjust weights to reduce error (gradient descent)
3. Repeat for 100 epochs
4. Save trained model to browser storage
```

### Training Parameters
- **Epochs:** 100 (more than deep models for convergence)
- **Batch Size:** 64 (larger for stable gradients)
- **Optimizer:** Adam with learning rate 0.01
- **Loss Function:** Categorical Cross-Entropy
- **Validation Split:** 20%

---

## Advantages of Logistic Regression

### ✅ Pros
1. **Simple & Interpretable**
   - Each weight shows feature importance
   - Easy to understand decision-making
   
2. **Fast Training & Prediction**
   - 48 parameters vs 1000+ in deep models
   - Trains in seconds, predicts instantly

3. **Less Overfitting Risk**
   - Fewer parameters = less memorization
   - Better generalization to new cases

4. **Browser-Friendly**
   - Lightweight model size
   - Minimal computational requirements

5. **Emerging Technology Demonstration**
   - Shows AI/ML capabilities
   - Meets project requirements

### ⚠️ Limitations
1. **Linear Decision Boundaries**
   - Can't capture complex non-linear patterns
   - Best for linearly separable problems

2. **Feature Engineering Matters**
   - Requires well-chosen input features
   - Less "automatic" learning than deep networks

3. **Limited Capacity**
   - May underperform on highly complex patterns
   - Simpler than state-of-the-art deep models

---

## When to Use Logistic Regression vs MLP

### Use Logistic Regression When:
- ✅ Problem is relatively simple with clear patterns
- ✅ Interpretability is important (medical/legal contexts)
- ✅ Limited training data (< 10,000 examples)
- ✅ Fast predictions are critical
- ✅ Model must run on resource-constrained devices

### Use MLP (Deep Learning) When:
- ✅ Complex non-linear patterns exist
- ✅ Large amounts of training data available (> 100,000 examples)
- ✅ Accuracy is more important than interpretability
- ✅ Computational resources are abundant

---

## For Your PDL System

**Logistic Regression is appropriate because:**

1. **Medical Decision Rules:** Housing recommendations follow relatively linear rules (e.g., "TB positive → isolate")

2. **Limited Data:** Training on synthetic data, not millions of real cases

3. **Interpretability:** Medical staff can understand why AI made each recommendation

4. **Performance:** Fast enough for real-time use in browser

5. **Educational Value:** Demonstrates emerging AI technology for your project

---

## Model Performance

### Expected Accuracy
- **Training Accuracy:** ~85-92%
- **Validation Accuracy:** ~80-88%
- **Real-world:** Will vary based on data quality

### Confidence Levels
- **High Confidence:** > 80% probability
- **Medium Confidence:** 60-80% probability
- **Low Confidence:** < 60% probability

---

## Technical Implementation

### Technology Stack
- **TensorFlow.js:** Browser-based machine learning library
- **Model Storage:** Browser LocalStorage
- **Training:** Client-side (no server required)

### Code Location
- File: `react-front/src/utils/aiRecommendationEngine.js`
- Integration: `react-front/src/components/hr_tb_conclusion.js`

### Model Persistence
- Trained model saved to: `localstorage://hr-ai-model`
- Loads automatically on page refresh
- Can be retrained with new data

---

## Future Enhancements

1. **Real Data Training**
   - Collect anonymized real PDL outcomes
   - Retrain with actual cases for better accuracy

2. **Feature Addition**
   - Add more health indicators
   - Include temporal patterns (symptom duration)

3. **Model Upgrading**
   - If accuracy isn't sufficient, upgrade to MLP
   - Keep logistic regression as baseline

4. **Explainability**
   - Display feature weights to staff
   - Show which factors most influenced decision

---

## Conclusion

The **Multinomial Logistic Regression** model provides a balanced solution for your PDL housing recommendation system:
- Simple enough to train on limited data
- Fast enough for real-time browser use
- Interpretable enough for medical contexts
- Sophisticated enough to demonstrate emerging AI technology

This fulfills your teacher's requirement for an "emerging technology" while maintaining practical usability and medical interpretability.
