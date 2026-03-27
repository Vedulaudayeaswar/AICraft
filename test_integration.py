#!/usr/bin/env python
"""Integration test for farmer APIs"""
from app import app
import json

print("=" * 70)
print("AICRAFT FARMER INTEGRATION TEST")
print("="* 70)

with app.test_client() as client:
    tests = [
        ("Farmer Crop Prices", "/api/farmer/crop-prices?crop=tomato&region=Maharashtra"),
        ("Farmer Seasonal Demand", "/api/farmer/seasonal-demand?crop=tomato&season=current"),
        ("Farmer Weather Impact", "/api/farmer/weather-impact?region=Maharashtra&crop=tomato"),
    ]
    
    for name, endpoint in tests:
        response = client.get(endpoint)
        status = "PASS" if response.status_code == 200 else "FAIL"
        data = response.get_json()
        print(f"\n[{status}] {name}")
        print(f"Status: {response.status_code}")
        if data and isinstance(data, dict):
            keys = list(data.keys())[:3]
            print(f"Response includes: {', '.join(keys)}")

print("\n" + "=" * 70)
print("VOICE ANALYSIS TEST")
print("=" * 70)

response = client.post("/api/farmer/voice-analyze", json={
    "transcript": "I need to sell urgently",
    "crop": "tomato",
    "region": "Maharashtra",
    "quantity": 50
})
if response.status_code == 200:
    data = response.get_json()
    print(f"\n[PASS] Voice Analysis")
    intent = data.get('voice_intent', {})
    print(f"Intent: {intent.get('intent')}")
    print(f"Concern: {intent.get('concern')}")
    print(f"Sentiment: {intent.get('sentiment')}")
else:
    print(f"\n[FAIL] Voice Analysis: {response.status_code}")

print("\n" + "="*70)
print("TESTS COMPLETED")
print("="*70)
