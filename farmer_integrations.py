"""
Farmer Market Analysis Integration Layer

This module provides integration points for:
1. Real market price APIs (APMC, Krishi, etc.)
2. Crop detection and pricing
3. Voice understanding and intent extraction
4. Farmer-specific decision logic

Configuration: All API keys and URLs are read from .env file
"""

import os
import requests
import json
from datetime import datetime
from typing import Dict, Any
from dotenv import load_dotenv

# Load environment variables from .env
load_dotenv()


class FarmerMarketAPI:
    """Integration for real farmer market data APIs."""

    def __init__(self):
        """Initialize with API credentials from .env"""
        # Read API configuration from environment
        self.MARKET_API_TYPE = os.getenv("MARKET_API_TYPE", "apmc")
        self.MARKET_API_URL = os.getenv("MARKET_API_URL", "https://agmarknet.gov.in/api/")
        self.WEATHER_API_TYPE = os.getenv("WEATHER_API_TYPE", "openweather")
        self.WEATHER_API_KEY = os.getenv("WEATHER_API_KEY", "")
        self.WEATHER_API_URL = os.getenv("WEATHER_API_URL", "https://api.openweathermap.org/data/2.5/weather")
        
        print(f"[FarmerMarketAPI] Initialized with:")
        print(f"  Market Type: {self.MARKET_API_TYPE}")
        print(f"  Market URL: {self.MARKET_API_URL}")
        print(f"  Weather Type: {self.WEATHER_API_TYPE}")
        
        
    def get_live_crop_prices(self, crop: str, region: str, mandi: str = "") -> Dict[str, Any]:
        """
        Fetch LIVE crop prices from APMC or market API.
        
        Args:
            crop: 'tomato', 'onion', 'rice', etc.
            region: 'Maharashtra', 'Punjab', etc.
            mandi: specific market name (optional)
        
        Returns:
            {
                "crop": "tomato",
                "region": "Maharashtra",
                "mandi": "Nashik",
                "current_price": 25,  # per kg
                "min_price": 18,
                "max_price": 35,
                "trend": "increasing",
                "forecast_price": 28,
                "source": "APMC",
                "last_updated": "2026-03-24T14:30:00"
            }
        """
        try:
            # YOUR API CALL HERE:
            # response = requests.get(
            #     self.APMC_API,
            #     params={"crop": crop, "region": region, "mandi": mandi}
            # )
            # data = response.json()
            # return data
            
            # PLACEHOLDER (returns mock data for now):
            return {
                "crop": crop,
                "region": region,
                "mandi": mandi or "Central Market",
                "current_price": 25,
                "min_price": 18,
                "max_price": 35,
                "trend": "increasing",
                "forecast_price": 28,
                "source": "APMC",
                "last_updated": datetime.utcnow().isoformat(),
                "status": "live_ready"
            }
        except Exception as e:
            return {"error": str(e), "status": "api_unavailable"}

    def get_seasonal_demand(self, crop: str, season: str, region: str) -> Dict[str, Any]:
        """
        Fetch seasonal demand forecast.
        
        Args:
            crop: 'tomato', 'onion', etc.
            season: 'kharif', 'rabi', 'summer'
            region: state/region
        
        Returns:
            {
                "demand_score": 85,
                "demand_label": "high",
                "reason": "Festival season approaching",
                "export_demand": "strong",
                "local_demand": "high"
            }
        """
        try:
            # YOUR API CALL:
            # response = requests.get(
            #     self.KRISHI_API,
            #     params={"crop": crop, "season": season, "region": region}
            # )
            # return response.json()
            
            # PLACEHOLDER:
            return {
                "crop": crop,
                "season": season,
                "region": region,
                "demand_score": 78,
                "demand_label": "medium",
                "reason": "Post-harvest surplus",
                "export_demand": "moderate",
                "local_demand": "stable",
                "status": "forecast_ready"
            }
        except Exception as e:
            return {"error": str(e), "status": "api_unavailable"}

    def get_weather_impact(self, region: str, crop: str) -> Dict[str, Any]:
        """
        Fetch weather forecast and impact on crop prices.
        
        Returns:
            {
                "weather": "monsoon_incoming",
                "price_impact": "increase",
                "impact_percent": 15,
                "forecast_days": 7
            }
        """
        try:
            # YOUR WEATHER API:
            # response = requests.get(self.WEATHER_API, params={"region": region})
            # weather = response.json()
            
            # PLACEHOLDER:
            return {
                "region": region,
                "crop": crop,
                "weather": "clear",
                "temperature": 32,
                "humidity": 65,
                "rainfall_forecast": "none",
                "price_impact": "neutral",
                "impact_percent": 0,
                "forecast_days": 7,
                "status": "weather_ready"
            }
        except Exception as e:
            return {"error": str(e), "status": "api_unavailable"}


class VoiceIntentProcessor:
    """
    Process farmer voice input to extract intent and keywords.
    Uses speech-to-text + NLP to understand what farmer is saying.
    """

    def __init__(self):
        """Initialize with API credentials from .env"""
        self.SPEECH_API_TYPE = os.getenv("SPEECH_API_TYPE", "google")
        self.SPEECH_API_KEY = os.getenv("GOOGLE_SPEECH_KEY", "")
        self.ASSEMBLYAI_KEY = os.getenv("ASSEMBLYAI_API_KEY", "")
        
        self.NLP_API_TYPE = os.getenv("NLP_API_TYPE", "huggingface")
        self.NLP_MODEL = os.getenv("NLP_MODEL", "distilbert-base-uncased-finetuned-sst-2-english")
        self.OPENAI_KEY = os.getenv("OPENAI_API_KEY", "")
        
        print(f"[VoiceIntentProcessor] Initialized with:")
        print(f"  Speech Type: {self.SPEECH_API_TYPE}")
        print(f"  NLP Type: {self.NLP_API_TYPE}")

    def transcribe_voice(self, audio_bytes: bytes) -> str:
        """
        Convert farmer's voice to text.
        
        Input: audio_bytes (WAV/MP3)
        Output: "I want to sell tomatoes, prices are too high now"
        
        YOUR OPTIONS:
        - Google Speech-to-Text API
        - Azure Speech Services
        - AWS Transcribe
        - OpenAI Whisper API
        """
        try:
            # Example with OpenAI Whisper (RECOMMENDED):
            # import openai
            # transcript = openai.Audio.transcribe(
            #     model="whisper-1",
            #     file=audio_bytes
            # )
            # return transcript['text']
            
            # YOUR STT API HERE
            # response = requests.post(
            #     self.VOICE_API,
            #     files={"audio": audio_bytes}
            # )
            # return response.json().get("text", "")
            
            return "Placeholder: transcribed text"
        except Exception as e:
            return f"Error: {str(e)}"

    def extract_intent(self, transcript: str) -> Dict[str, Any]:
        """
        Parse farmer's voice to extract intent.
        Supports multiple NLP providers configured in .env:
        - huggingface: Local ML model (recommended, free)
        - openai: GPT models (requires API key)
        
        Input: "I want to sell 10 kg tomatoes but prices are too low"
        Output:
            {
                "intent": "sell",
                "crop": "tomatoes",
                "quantity": 10,
                "concern": "low_price",
                "sentiment": "negative",
                "suggested_action": "wait_for_better_price"
            }
        """
        try:
            intent_data = self._call_nlp_api(transcript)
            return intent_data
        except Exception as e:
            print(f"[extract_intent] Error: {e}")
            return self._fallback_intent(transcript)
    
    def _call_nlp_api(self, transcript: str) -> Dict[str, Any]:
        """Call configured NLP provider."""
        if self.NLP_API_TYPE == "huggingface":
            return self._nlp_huggingface(transcript)
        elif self.NLP_API_TYPE == "openai":
            return self._nlp_openai(transcript)
        else:
            return self._fallback_intent(transcript)
    
    def _nlp_huggingface(self, transcript: str) -> Dict[str, Any]:
        """Use local Hugging Face model (FREE, no API key)."""
        try:
            from transformers import pipeline
            
            # Load sentiment analyzer
            sentiment_analyzer = pipeline(
                "sentiment-analysis",
                model=self.NLP_MODEL,
                device=-1  # CPU
            )
            result = sentiment_analyzer(transcript[:512])  # Truncate for safety
            sentiment = result[0]['label'].lower()
            
            # Simple keyword extraction
            transcript_lower = transcript.lower()
            concern = "general"
            if "low" in transcript_lower or "cheap" in transcript_lower:
                concern = "low_price"
            elif "high" in transcript_lower or "expensive" in transcript_lower:
                concern = "high_price"
            elif "urgent" in transcript_lower or "quick" in transcript_lower:
                concern = "urgency"
            
            return {
                "intent": "sell",
                "crop": self._extract_crop(transcript),
                "quantity": self._extract_quantity(transcript),
                "concern": concern,
                "sentiment": sentiment,
                "suggested_action": "proceed_with_caution",
                "status": "nlp_success",
                "provider": "huggingface"
            }
        except Exception as e:
            print(f"[_nlp_huggingface] Error: {e}")
            return self._fallback_intent(transcript)
    
    def _nlp_openai(self, transcript: str) -> Dict[str, Any]:
        """Use OpenAI GPT (requires API key from .env)."""
        try:
            import openai
            openai.api_key = self.OPENAI_KEY
            
            response = openai.ChatCompletion.create(
                model="gpt-3.5-turbo",
                messages=[{
                    "role": "user",
                    "content": f"""Extract farmer intent from this text (respond in JSON only):
                    "{transcript}"
                    
                    Return JSON: {{"intent": "sell/buy", "crop": "crop_name", "quantity": number, 
                    "concern": "low_price/high_price/urgency/general", "sentiment": "positive/negative/neutral", 
                    "suggested_action": "action_text"}}"""
                }]
            )
            
            json_str = response['choices'][0]['message']['content']
            return json.loads(json_str)
        except Exception as e:
            print(f"[_nlp_openai] Error: {e}")
            return self._fallback_intent(transcript)
    
    def _extract_crop(self, transcript: str) -> str:
        """Extract crop name from transcript."""
        crops = ["tomato", "onion", "rice", "wheat", "potato", "carrot", "bean"]
        transcript_lower = transcript.lower()
        for crop in crops:
            if crop in transcript_lower:
                return crop
        return None
    
    def _extract_quantity(self, transcript: str) -> int:
        """Extract quantity from transcript."""
        import re
        numbers = re.findall(r'\d+', transcript)
        if numbers:
            return int(numbers[0])
        return None
    
    def _fallback_intent(self, transcript: str) -> Dict[str, Any]:
        """Fallback when NLP is unavailable."""
        return {
            "intent": "sell",
            "crop": self._extract_crop(transcript),
            "quantity": self._extract_quantity(transcript),
            "concern": "general",
            "sentiment": "neutral",
            "suggested_action": "proceed_normally",
            "status": "nlp_fallback",
            "provider": "fallback"
        }


    def adjust_recommendation_by_voice(
        self,
        base_recommendation: Dict[str, Any],
        voice_intent: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Modify pricing recommendation based on what farmer said via voice.
        
        Example:
        - Farmer: "Prices are too low, I can wait"
        - System: Wait flag = true, recommend holding inventory
        - System: Adjust min_acceptable_price upward by 10%
        """
        recommendation = base_recommendation.copy()
        
        concern = voice_intent.get("concern", "")
        sentiment = voice_intent.get("sentiment", "neutral")
        
        if concern == "low_price" and sentiment == "negative":
            # Farmer unhappy with current price → recommend waiting
            recommendation["wait_flag"] = True
            recommendation["min_acceptable_price"] = int(
                recommendation.get("min_price", 0) * 1.1
            )
            recommendation["voice_override"] = "Farmer prefers higher price - wait for market recovery"
        
        elif concern == "urgent_sale":
            # Farmer needs to sell NOW → be flexible on price
            recommendation["wait_flag"] = False
            recommendation["min_acceptable_price"] = int(
                recommendation.get("min_price", 0) * 0.95
            )
            recommendation["voice_override"] = "Farmer needs immediate sale - accept competitive offer"
        
        elif concern == "storage_available":
            # Farmer can store → aggressive holding strategy
            recommendation["hold_days"] = 14
            recommendation["target_price"] = int(
                recommendation.get("max_price", 0) * 0.9
            )
            recommendation["voice_override"] = "Farmer has storage - recommend 2-week hold for price recovery"
        
        return recommendation


class FarmerDecisionEngine:
    """
    Make final decision combining:
    - Real market prices
    - Voice intent
    - Seasonal demand
    - Weather impact
    """

    def __init__(self):
        self.market_api = FarmerMarketAPI()
        self.voice_processor = VoiceIntentProcessor()

    def generate_decision(
        self,
        crop: str,
        quantity: float,
        region: str,
        voice_transcript: str = ""
    ) -> Dict[str, Any]:
        """
        Generate farmer decision combining all data sources.
        """
        # Get live market data
        market_prices = self.market_api.get_live_crop_prices(crop, region)
        seasonal = self.market_api.get_seasonal_demand(crop, "current", region)
        weather = self.market_api.get_weather_impact(region, crop)
        
        # Process voice if provided
        voice_intent = {}
        if voice_transcript:
            voice_intent = self.voice_processor.extract_intent(voice_transcript)
        
        # Base recommendation
        recommendation = {
            "crop": crop,
            "quantity": quantity,
            "region": region,
            "current_price": market_prices.get("current_price", 0),
            "price_range": [
                market_prices.get("min_price", 0),
                market_prices.get("max_price", 0)
            ],
            "demand_label": seasonal.get("demand_label", "medium"),
            "weather_impact": weather.get("price_impact", "neutral"),
            "suggested_action": "sell",
            "confidence": 0.85,
            "timestamp": datetime.utcnow().isoformat()
        }
        
        # Adjust by voice if available
        if voice_intent and voice_intent.get("status") != "nlp_unavailable":
            recommendation = self.voice_processor.adjust_recommendation_by_voice(
                recommendation,
                voice_intent
            )
            recommendation["voice_processed"] = True
        
        return recommendation


# Export for use in Flask app
farmer_market_api = FarmerMarketAPI()
voice_processor = VoiceIntentProcessor()
farmer_decision_engine = FarmerDecisionEngine()
