import os
import joblib
import pandas as pd
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import Pipeline

# Dynamic path tracking inside backend folder
csv_path = os.path.join("dataset", "website_dataset.csv")
if not os.path.exists(csv_path):
    print(f"Error: Could not find '{csv_path}'. Please verify your file placement!")
    exit()

print("Loading expanded 100-line dataset...")
data = pd.read_csv(csv_path)

# Build a robust text classification pipeline
model = Pipeline([
    ("vectorizer", CountVectorizer(stop_words='english')),
    ("classifier", MultinomialNB())
])

print("Training the Naive Bayes model on new category targets...")
model.fit(data["prompt"], data["category"])

# Save the trained model file out to disk
model_filename = "website_model.pkl"
joblib.dump(model, model_filename)
print(f"Successfully trained and saved model weights as: {model_filename}")

# --- QUICK VERIFICATION TEST ---
print("\n" + "="*50)
print("VERIFYING MODEL PREDICTIONS ACCORDING TO FOLDER STRUCTURE")
print("="*50)

test_prompts = [
    "i want an online book-store named NovelNest",
    "create a modern fashion e-commerce storefront",
    "crossfit training center and weightlifting gym layout",
    "luxury boutique resort hotel booking webpage",
    "engineering department portal for my-college website"
]

for prompt in test_prompts:
    prediction = model.predict([prompt])[0]
    print(f"Prompt  : '{prompt}'")
    print(f"Predicts: templates/{prediction}/\n")