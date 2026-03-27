import json
import random
from datetime import datetime
from io import BytesIO
from typing import Any, Dict, List, TypedDict

from werkzeug.datastructures import FileStorage

try:
    from langgraph.graph import END, START, StateGraph

    LANGGRAPH_AVAILABLE = True
except Exception:
    LANGGRAPH_AVAILABLE = False


class AgentState(TypedDict, total=False):
    flask_app: Any
    image_bytes: bytes
    image_filename: str
    metadata: Dict[str, Any]
    craft_type: str
    confidence: float
    price_range: Dict[str, Any]
    market_demand: Dict[str, Any]
    bids: List[Dict[str, Any]]
    final_decision: str
    final_price: int
    explanation: str
    warnings: List[str]
    error_type: str
    logs: List[Dict[str, Any]]


def _append_log(state: AgentState, agent: str, output: Any) -> None:
    logs = state.setdefault("logs", [])
    logs.append(
        {
            "agent": agent,
            "output": output,
            "timestamp": datetime.utcnow().isoformat() + "Z",
        }
    )


def _safe_json(response) -> Dict[str, Any]:
    try:
        return response.get_json() or {}
    except Exception:
        return {}


def _post_with_image(flask_app: Any, image_bytes: bytes, image_filename: str) -> Dict[str, Any]:
    with flask_app.test_client() as client:
        data = {
            "image": (BytesIO(image_bytes), image_filename),
        }
        response = client.post("/api/classify", data=data, content_type="multipart/form-data")
        payload = _safe_json(response)
        if response.status_code >= 400:
            raise RuntimeError(payload.get("error", f"Classify failed with {response.status_code}"))
        return payload


def _post_json(flask_app: Any, route: str, payload: Dict[str, Any]) -> Dict[str, Any]:
    with flask_app.test_client() as client:
        response = client.post(route, json=payload)
        data = _safe_json(response)
        if response.status_code >= 400:
            raise RuntimeError(data.get("error", f"{route} failed with {response.status_code}"))
        return data


def perception_agent(state: AgentState) -> AgentState:
    try:
        result = _post_with_image(
            state["flask_app"],
            state["image_bytes"],
            state.get("image_filename", "upload.jpg"),
        )
        craft_type = result.get("craft_type", "handicraft")
        confidence = float(result.get("confidence", 0.0))
        state["craft_type"] = craft_type
        state["confidence"] = confidence

        if confidence < 0.55:
            state["error_type"] = "low_confidence"
            state.setdefault("warnings", []).append("Low confidence, please re-upload")

        _append_log(
            state,
            "Perception",
            {
                "craft_type": craft_type,
                "confidence": round(confidence, 4),
                "warning": "low_confidence" if confidence < 0.55 else None,
            },
        )
    except Exception as exc:
        state["craft_type"] = "handicraft"
        state["confidence"] = 0.0
        state["error_type"] = "low_confidence"
        state.setdefault("warnings", []).append("Low confidence, please re-upload")
        _append_log(state, "Perception", {"error": str(exc), "fallback": "handicraft"})
    return state


def pricing_agent(state: AgentState) -> AgentState:
    metadata = state.get("metadata", {})
    payload = {
        "craft_type": state.get("craft_type", "handicraft"),
        "complexity": metadata.get("complexity", 5),
        "days": metadata.get("days", 7),
        "material_quality": metadata.get("material_quality", 3),
        "size": metadata.get("size", "medium"),
        "region": metadata.get("region", "India"),
        "experience": metadata.get("experience", 5),
    }

    try:
        result = _post_json(state["flask_app"], "/api/estimate-price", payload)
        market_adjustment = result.get("market_adjustment", {})
        state["price_range"] = {
            "min_price": int(result.get("min_price", 0)),
            "recommended_price": int(result.get("recommended_price", 0)),
            "max_price": int(result.get("max_price", 0)),
            "base_ml_price": int(result.get("base_ml_price", result.get("recommended_price", 0))),
            "adjustment_percent": float(market_adjustment.get("adjustment", 0)),
            "currency": result.get("currency", "INR"),
        }

        # The first market step is now Ollama-based adjustment from /api/estimate-price.
        state["market_demand"] = {
            "demand_score": int(market_adjustment.get("demand_score", 60)),
            "demand_label": market_adjustment.get("demand_label", market_adjustment.get("demand", "medium")),
            "trend": market_adjustment.get("trend", "stable"),
            "adjustment": float(market_adjustment.get("adjustment", 0)),
            "confidence": float(market_adjustment.get("confidence", 0.5)),
            "reason": market_adjustment.get("reason", "No reason provided"),
            "source": market_adjustment.get("source", "fallback"),
        }

        _append_log(state, "Pricing", state["price_range"])
        _append_log(state, "Market", state["market_demand"])
    except Exception as exc:
        fallback = {
            "min_price": 2500,
            "recommended_price": 3500,
            "max_price": 5000,
            "currency": "INR",
        }
        state["price_range"] = fallback
        _append_log(state, "Pricing", {"error": str(exc), "fallback": fallback})

    return state


def market_intelligence_agent(state: AgentState) -> AgentState:
    if state.get("market_demand"):
        _append_log(state, "Market", {"status": "using_pricing_adjustment", **state.get("market_demand", {})})
        return state

    metadata = state.get("metadata", {})
    craft_type = state.get("craft_type", "handicraft")

    base_demand = {
        "painting": 78,
        "handicraft": 72,
        "sculpture": 66,
        "sarees": 84,
    }.get(craft_type, 70)

    seasonal_boost = float(metadata.get("seasonal_boost", 0))
    festival = str(metadata.get("festival", "")).strip().lower()
    festival_boost = 8 if festival else 0
    trend_noise = random.randint(-6, 6)

    score = max(0, min(100, int(base_demand + seasonal_boost + festival_boost + trend_noise)))
    if score >= 75:
        label = "high"
    elif score >= 45:
        label = "medium"
    else:
        label = "low"

    market_payload = {
        "demand_score": score,
        "demand_label": label,
        "trend_summary": f"Current trend for {craft_type} in your segment is {label} demand.",
    }

    state["market_demand"] = market_payload
    _append_log(state, "Market", market_payload)
    return state


def negotiation_agent(state: AgentState) -> AgentState:
    price_range = state.get("price_range", {})
    recommended = int(price_range.get("recommended_price", 0))

    if recommended <= 0:
        state["bids"] = []
        _append_log(state, "Negotiation", {"warning": "No recommended price available"})
        return state

    demand_score = int(state.get("market_demand", {}).get("demand_score", 50))
    demand_factor = 1.0 + ((demand_score - 50) / 250.0)

    bid_factors = [0.72, 0.84, 0.95]
    bids: List[Dict[str, Any]] = []

    for idx, factor in enumerate(bid_factors, start=1):
        buyer_offer = int(recommended * factor * demand_factor)
        buyer_offer = max(300, buyer_offer)
        try:
            nego_result = _post_json(
                state["flask_app"],
                "/api/negotiate",
                {
                    "seller_price": buyer_offer,
                    "buyer_offer": recommended,
                    "min_acceptable": int(recommended * 0.72),
                },
            )
            bids.append(
                {
                    "buyer_id": f"buyer_{idx}",
                    "buyer_offer": buyer_offer,
                    "status": nego_result.get("status", "negotiating"),
                    "counter_offer": int(nego_result.get("counter_offer", buyer_offer)),
                    "message": nego_result.get("message", ""),
                }
            )
        except Exception as exc:
            bids.append(
                {
                    "buyer_id": f"buyer_{idx}",
                    "buyer_offer": buyer_offer,
                    "status": "error",
                    "message": str(exc),
                }
            )

    valid_bids = [b for b in bids if b.get("status") != "error"]
    state["bids"] = valid_bids

    if not valid_bids:
        state.setdefault("warnings", []).append("No buyers found, using recommended price")

    _append_log(state, "Negotiation", {"offers": valid_bids or "none"})
    return state


def decision_agent(state: AgentState) -> AgentState:
    price_range = state.get("price_range", {})
    min_price = int(price_range.get("min_price", 0))
    recommended = int(price_range.get("recommended_price", 0))
    bids = state.get("bids", [])
    demand_label = state.get("market_demand", {}).get("demand_label", "medium")
    metadata = state.get("metadata", {})
    voice_intent = metadata.get("voiceIntent", {})

    # Adjust thresholds based on voice sentiment (if available)
    voice_sentiment = voice_intent.get("sentiment", "neutral")
    if voice_sentiment == "urgent":  # Farmer needs quick sell
        fairness_ratio = 0.70  # More flexible on price
    elif voice_sentiment == "confident":  # Farmer can wait
        fairness_ratio = 0.85  # More rigid on minimum
    else:
        fairness_ratio = 0.8 if demand_label == "high" else 0.75

    if state.get("error_type") == "low_confidence":
        state["final_decision"] = "reupload"
        state["final_price"] = 0
        _append_log(
            state,
            "Decision",
            {
                "decision": "reupload",
                "reason": "low_confidence",
                "voice_adjusted": voice_intent.get("concern", None) is not None,
            },
        )
        return state

    if not bids:
        state["final_decision"] = "wait"
        state["final_price"] = recommended
        state.setdefault("warnings", []).append("No buyers found, using recommended price")
        _append_log(
            state,
            "Decision",
            {
                "decision": "wait",
                "final_price": recommended,
                "reason": "no_bids_fallback",
                "voice_context": voice_intent.get("suggested_action", None),
            },
        )
        return state

    best_bid = max(int(b.get("buyer_offer", 0)) for b in bids)

    fair_threshold = max(min_price, int(recommended * fairness_ratio))

    if best_bid >= fair_threshold:
        state["final_decision"] = "accept"
        state["final_price"] = best_bid
    elif best_bid >= int(min_price * 0.9):
        state["final_decision"] = "wait"
        state["final_price"] = recommended
    else:
        state["final_decision"] = "reject"
        state["final_price"] = recommended

    _append_log(
        state,
        "Decision",
        {
            "decision": state["final_decision"],
            "final_price": state["final_price"],
            "best_bid": best_bid,
            "fair_threshold": fair_threshold,
        },
    )
    return state


def explainability_agent(state: AgentState) -> AgentState:
    metadata = state.get("metadata", {})
    craft_type = state.get("craft_type", "handicraft")
    voice_intent = metadata.get("voiceIntent", {})

    try:
        desc_payload = {
            "craft_type": craft_type,
            "subtype": metadata.get("subtype"),
            "complexity": metadata.get("complexity", 5),
            "days": metadata.get("days", 7),
            "region": metadata.get("region", "India"),
        }
        desc_result = _post_json(state["flask_app"], "/api/generate-description", desc_payload)
        model_desc = desc_result.get("description", "")
    except Exception:
        model_desc = "XAI description unavailable; generated from decision context."

    demand = state.get("market_demand", {})
    decision = state.get("final_decision", "wait")
    final_price = state.get("final_price", state.get("price_range", {}).get("recommended_price", 0))

    # Build explanation with voice context if available
    voice_context = ""
    if voice_intent:
        voice_context = (
            f" Voice analysis shows {voice_intent.get('sentiment', 'neutral')} sentiment "
            f"({voice_intent.get('concern', 'general')} concern). "
        )

    explanation = (
        f"Craft identified as {craft_type}. Market demand is {demand.get('demand_label', 'medium')} "
        f"({demand.get('demand_score', 0)}/100).{voice_context}"
        f"Final decision is '{decision}' at price INR {final_price}. "
        f"Reasoning combines AI classification confidence, estimated price range, buyer offers, and demand trend. "
        f"XAI note: {model_desc}"
    )

    state["explanation"] = explanation
    _append_log(state, "Explainability", {
        "summary": explanation,
        "voice_adjusted": bool(voice_intent)
    })
    return state


def _build_graph():
    workflow = StateGraph(AgentState)

    workflow.add_node("perception_agent", perception_agent)
    workflow.add_node("pricing_agent", pricing_agent)
    workflow.add_node("market_agent", market_intelligence_agent)
    workflow.add_node("negotiation_agent", negotiation_agent)
    workflow.add_node("decision_agent", decision_agent)
    workflow.add_node("explainability_agent", explainability_agent)

    workflow.add_edge(START, "perception_agent")
    workflow.add_edge("perception_agent", "pricing_agent")
    workflow.add_edge("pricing_agent", "market_agent")
    workflow.add_edge("market_agent", "negotiation_agent")
    workflow.add_edge("negotiation_agent", "decision_agent")
    workflow.add_edge("decision_agent", "explainability_agent")
    workflow.add_edge("explainability_agent", END)

    return workflow.compile()


def _run_fallback(initial_state: AgentState) -> AgentState:
    state = initial_state
    for fn in [
        perception_agent,
        pricing_agent,
        market_intelligence_agent,
        negotiation_agent,
        decision_agent,
        explainability_agent,
    ]:
        state = fn(state)
    return state


def _format_response(state: AgentState) -> Dict[str, Any]:
    return {
        "craft_type": state.get("craft_type", "unknown"),
        "confidence": state.get("confidence", 0.0),
        "price_range": state.get("price_range", {}),
        "market_demand": state.get("market_demand", {}),
        "bids": state.get("bids", []),
        "final_decision": state.get("final_decision", "wait"),
        "final_price": state.get("final_price", 0),
        "explanation": state.get("explanation", ""),
        "warnings": state.get("warnings", []),
        "error_type": state.get("error_type"),
        "logs": state.get("logs", []),
    }


def run_agent_workflow(
    flask_app: Any,
    image_file: FileStorage,
    metadata: Dict[str, Any] | None = None,
) -> Dict[str, Any]:
    metadata = metadata or {}

    image_bytes = image_file.read()
    image_filename = image_file.filename or "upload.jpg"

    initial_state: AgentState = {
        "flask_app": flask_app,
        "image_bytes": image_bytes,
        "image_filename": image_filename,
        "metadata": metadata,
        "logs": [],
        "warnings": [],
    }

    if LANGGRAPH_AVAILABLE:
        graph = _build_graph()
        final_state = graph.invoke(initial_state)
    else:
        final_state = _run_fallback(initial_state)

    return _format_response(final_state)
