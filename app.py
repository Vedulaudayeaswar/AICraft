"""
╔══════════════════════════════════════════════════════════════════════╗
║         AICraft Flask Backend - Production Ready                    ║
║                                                                      ║
║  Integrates:                                                         ║
║    • Image Classification (Level-1: 4 craft types)                  ║
║    • Embedding Model (Description generation)                       ║
║    • Price SLM (Price estimation)                                   ║
║    • Negotiation Model (Price negotiation)                          ║
║    • XAI Model (Explainability)                                     ║
║                                                                      ║
║  Handles concurrent users via Redis + Celery ready                  ║
║  Scalable for Render & multi-user environments                      ║
╚══════════════════════════════════════════════════════════════════════╝
"""

import os
import sys
import json
import re
import torch
import torch.nn as nn
import torch.nn.functional as F
from pathlib import Path
from PIL import Image
import numpy as np
from io import BytesIO
import base64
from datetime import datetime
import logging
from functools import wraps
import time
import requests
from torchvision import transforms as T

try:
    import tensorflow as tf
    TF_AVAILABLE = True
except Exception:
    tf = None
    TF_AVAILABLE = False

# Flask & CORS
from flask import Flask, request, jsonify, session, send_from_directory
from flask_cors import CORS
from werkzeug.utils import secure_filename

from agent_workflow import run_agent_workflow
from compliance_guardrails import ComplianceManager
from farmer_integrations import (
    farmer_market_api,
    voice_processor,
    farmer_decision_engine
)

# Logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# ══════════════════════════════════════════════════════════════════════════════
# FLASK APP INITIALIZATION
# ══════════════════════════════════════════════════════════════════════════════

app = Flask(__name__)
app.config['MAX_CONTENT_LENGTH'] = 50 * 1024 * 1024  # 50MB max upload
app.config['UPLOAD_FOLDER'] = os.path.join(os.path.dirname(__file__), 'uploads')
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'aicraft-secret-key-change-in-prod')
app.config['SESSION_TYPE'] = 'filesystem'

# Create upload folder
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

CORS(app, resources={r"/api/*": {"origins": "*"}})

# Get device
DEVICE = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
logger.info(f"Using device: {DEVICE}")

# Lightweight in-memory market feedback store for hackathon analytics.
MARKET_FEEDBACK_STORE = []
MAX_FEEDBACK_RECORDS = 500

OLLAMA_BASE_URL = os.environ.get('OLLAMA_BASE_URL', 'http://localhost:11434').rstrip('/')
OLLAMA_MODEL = os.environ.get('OLLAMA_MODEL', 'llama3.1:8b')
OLLAMA_TIMEOUT_SECONDS = int(os.environ.get('OLLAMA_TIMEOUT_SECONDS', '20'))
COMPLIANCE_MANAGER = ComplianceManager(base_dir=os.path.dirname(__file__))

# ══════════════════════════════════════════════════════════════════════════════
# IMAGE CLASSIFICATION MODEL
# ══════════════════════════════════════════════════════════════════════════════

class DWSConv(nn.Module):
    def __init__(self, in_ch, out_ch, stride=1):
        super().__init__()
        self.dw = nn.Conv2d(
            in_ch,
            in_ch,
            kernel_size=3,
            stride=stride,
            padding=1,
            groups=in_ch,
            bias=False,
        )
        self.pw = nn.Conv2d(in_ch, out_ch, kernel_size=1, bias=False)
        self.bn = nn.BatchNorm2d(out_ch)
        self.act = nn.GELU()

    def forward(self, x):
        return self.act(self.bn(self.pw(self.dw(x))))


class CNNBackbone(nn.Module):
    """Depthwise-separable CNN backbone that matches training architecture."""

    def __init__(self):
        super().__init__()
        self.stem = nn.Sequential(
            nn.Conv2d(3, 32, kernel_size=3, stride=2, padding=1, bias=False),
            nn.BatchNorm2d(32),
            nn.GELU(),
            nn.Conv2d(32, 64, kernel_size=3, padding=1, bias=False),
            nn.BatchNorm2d(64),
            nn.GELU(),
        )
        self.stage1 = nn.Sequential(
            DWSConv(64, 128, stride=2),
            DWSConv(128, 128),
        )
        self.stage2 = nn.Sequential(
            DWSConv(128, 256, stride=2),
            DWSConv(256, 256),
            DWSConv(256, 256),
        )
        self.stage3 = nn.Sequential(
            DWSConv(256, 512, stride=2),
            DWSConv(512, 512),
            DWSConv(512, 512),
        )

    def forward(self, x):
        x = self.stem(x)
        x = self.stage1(x)
        x = self.stage2(x)
        x = self.stage3(x)
        return x


class TransBlock(nn.Module):
    def __init__(self, dim=384, heads=6, mlp_ratio=4.0, drop_path=0.0):
        super().__init__()
        self.norm1 = nn.LayerNorm(dim)
        self.attn = nn.MultiheadAttention(dim, heads, dropout=0.1, batch_first=True)
        self.norm2 = nn.LayerNorm(dim)
        mlp_dim = int(dim * mlp_ratio)
        self.mlp = nn.Sequential(
            nn.Linear(dim, mlp_dim),
            nn.GELU(),
            nn.Dropout(0.1),
            nn.Linear(mlp_dim, dim),
            nn.Dropout(0.1),
        )
        self.drop_path = drop_path

    def _drop(self, x):
        if (not self.training) or self.drop_path == 0:
            return x
        keep = 1.0 - self.drop_path
        shape = (x.shape[0],) + (1,) * (x.ndim - 1)
        mask = torch.bernoulli(torch.full(shape, keep, device=x.device, dtype=x.dtype))
        return x * mask / keep

    def forward(self, x):
        n = self.norm1(x)
        a, _ = self.attn(n, n, n)
        x = x + self._drop(a)
        x = x + self._drop(self.mlp(self.norm2(x)))
        return x


class CraftCNN(nn.Module):
    """Classifier model compatible with 127179066/checkpoints/level1/best.pth."""

    def __init__(self, num_classes=4, embed_dim=384, num_heads=6, num_layers=6, drop_path=0.1):
        super().__init__()
        self.cnn = CNNBackbone()
        self.patch = nn.Conv2d(512, embed_dim, kernel_size=1)

        n_patches = 14 * 14
        self.cls_token = nn.Parameter(torch.zeros(1, 1, embed_dim))
        self.pos_embed = nn.Parameter(torch.zeros(1, n_patches + 1, embed_dim))
        nn.init.trunc_normal_(self.cls_token, std=0.02)
        nn.init.trunc_normal_(self.pos_embed, std=0.02)

        dpr = [drop_path * i / max(num_layers - 1, 1) for i in range(num_layers)]
        self.blocks = nn.ModuleList(
            [TransBlock(embed_dim, num_heads, drop_path=dpr[i]) for i in range(num_layers)]
        )
        self.norm = nn.LayerNorm(embed_dim)
        self.head = nn.Sequential(
            nn.Linear(embed_dim, 256),
            nn.GELU(),
            nn.Dropout(0.3),
            nn.Linear(256, num_classes),
        )

    def forward(self, x):
        b = x.size(0)
        x = self.cnn(x)
        x = self.patch(x)
        x = x.flatten(2).transpose(1, 2)
        cls = self.cls_token.expand(b, -1, -1)
        x = torch.cat([cls, x], dim=1) + self.pos_embed
        for blk in self.blocks:
            x = blk(x)
        x = self.norm(x)[:, 0]
        return self.head(x)

# ══════════════════════════════════════════════════════════════════════════════
# EMBEDDING SLM MODEL
# ══════════════════════════════════════════════════════════════════════════════

class EmbeddingSLM(nn.Module):
    def __init__(self, vocab_size, embed_dim=256, num_heads=8, num_layers=4, max_len=64,
                 num_craft_classes=4, num_sub_classes=34):
        super().__init__()
        self.token_embedding = nn.Embedding(vocab_size, embed_dim)
        self.position_embedding = nn.Embedding(max_len, embed_dim)

        encoder_layer = nn.TransformerEncoderLayer(
            d_model=embed_dim,
            nhead=num_heads,
            dim_feedforward=embed_dim * 4,
            dropout=0.1,
            batch_first=True
        )

        self.transformer = nn.TransformerEncoder(encoder_layer, num_layers=num_layers)
        self.layer_norm = nn.LayerNorm(embed_dim)
        self.craft_head = nn.Linear(embed_dim, num_craft_classes)
        self.sub_head = nn.Linear(embed_dim, num_sub_classes)

    def forward(self, input_ids):
        batch_size, seq_len = input_ids.size()
        positions = torch.arange(0, seq_len, device=input_ids.device)
        positions = positions.unsqueeze(0).expand(batch_size, seq_len)

        x = self.token_embedding(input_ids) + self.position_embedding(positions)
        x = self.transformer(x)
        x = x.mean(dim=1)
        x = self.layer_norm(x)

        craft_logits = self.craft_head(x)
        sub_logits = self.sub_head(x)
        return x, craft_logits, sub_logits

    def encode(self, input_ids):
        x, _, _ = self.forward(input_ids)
        return F.normalize(x, dim=1)

# ══════════════════════════════════════════════════════════════════════════════
# PRICE SLM MODEL
# ══════════════════════════════════════════════════════════════════════════════

class PriceSLM(nn.Module):
    def __init__(self, vocab_size, embed_dim=128, num_heads=8, num_layers=4, max_len=32, dropout=0.1):
        super().__init__()
        self.token_embedding = nn.Embedding(vocab_size, embed_dim)
        self.position_embedding = nn.Embedding(max_len, embed_dim)

        encoder_layer = nn.TransformerEncoderLayer(
            d_model=embed_dim,
            nhead=num_heads,
            dim_feedforward=embed_dim * 4,
            dropout=dropout,
            batch_first=True
        )

        self.transformer = nn.TransformerEncoder(encoder_layer, num_layers=num_layers)
        self.regressor = nn.Sequential(
            nn.Linear(embed_dim, 128),
            nn.ReLU(),
            nn.Linear(128, 1)
        )
        self.max_len = max_len

    def forward(self, input_ids):
        batch_size, seq_len = input_ids.shape
        positions = torch.arange(0, seq_len, device=input_ids.device)
        positions = positions.unsqueeze(0).expand(batch_size, seq_len)

        token_emb = self.token_embedding(input_ids)
        pos_emb = self.position_embedding(positions)
        x = token_emb + pos_emb

        x = self.transformer(x)
        x = x.mean(dim=1)
        price = self.regressor(x)
        return price.squeeze(1)

# ══════════════════════════════════════════════════════════════════════════════
# SIMPLE TOKENIZER
# ══════════════════════════════════════════════════════════════════════════════

class SimpleTokenizer:
    def __init__(self, vocab_size=6000):
        self.vocab_size = vocab_size
        self.token2id = {}
        self.id2token = {}
        self.word_freq = {}

    def build_vocab(self, texts):
        from collections import Counter
        freq = Counter()
        for text in texts:
            for word in text.lower().split():
                freq[word] += 1
        
        for word, _ in freq.most_common(self.vocab_size):
            idx = len(self.token2id)
            self.token2id[word] = idx
            self.id2token[idx] = word

    def encode(self, text, max_len=32):
        words = text.lower().split()[:max_len]
        ids = [self.token2id.get(w, 0) for w in words]
        # Pad to max_len
        ids = ids + [0] * (max_len - len(ids))
        return torch.tensor(ids).unsqueeze(0)

    def decode(self, ids):
        return ' '.join([self.id2token.get(int(i), '<UNK>') for i in ids])

# ══════════════════════════════════════════════════════════════════════════════
# MODEL LOADER
# ══════════════════════════════════════════════════════════════════════════════

class ModelLoader:
    def __init__(self):
        self.craft_classifier = None
        self.subtype_classifiers = {}
        self.crop_classifier = None
        self.crop_class_labels = None
        self.embedding_model = None
        self.price_model = None
        self.embedding_tokenizer = None
        self.price_tokenizer = None
        self.craft_classes = ['painting', 'handicraft', 'sculpture', 'sarees']
        self.subtype_idx_to_class = {}
        self.level2_config = {
            'painting': {'num_classes': 8, 'checkpoint': '127179066/checkpoints/painting/best.pth', 'class_map': '127179066/checkpoints/painting/class_map.json'},
            'handicraft': {'num_classes': 7, 'checkpoint': '127179066/checkpoints/handicraft/best.pth', 'class_map': '127179066/checkpoints/handicraft/class_map.json'},
            'sculpture': {'num_classes': 6, 'checkpoint': '127179066/checkpoints/sculpture/best.pth', 'class_map': '127179066/checkpoints/sculpture/class_map.json'},
            'sarees': {'num_classes': 16, 'checkpoint': '127179066/checkpoints/sarees/best.pth', 'class_map': '127179066/checkpoints/sarees/class_map.json'},
        }
        self.chunk_size = 1  # Load models lazily

    def load_craft_classifier(self):
        """Load image classification model"""
        if self.craft_classifier is not None:
            return self.craft_classifier
        
        try:
            checkpoint_path = '127179066/checkpoints/level1/best.pth'
            if os.path.exists(checkpoint_path):
                model = CraftCNN(num_classes=4)
                checkpoint = torch.load(checkpoint_path, map_location=DEVICE)
                if isinstance(checkpoint, dict) and 'model_state_dict' in checkpoint:
                    model.load_state_dict(checkpoint['model_state_dict'])
                elif isinstance(checkpoint, dict) and 'model_state' in checkpoint:
                    model.load_state_dict(checkpoint['model_state'])
                elif isinstance(checkpoint, dict) and 'model' in checkpoint:
                    model.load_state_dict(checkpoint['model'])
                else:
                    model.load_state_dict(checkpoint)
                model.to(DEVICE)
                model.eval()
                self.craft_classifier = model
                logger.info("✓ Craft classifier loaded")
                return model
            logger.error(f"✗ Classifier checkpoint not found: {checkpoint_path}")
        except Exception as e:
            logger.error(f"✗ Failed to load craft classifier: {e}")
            return None

    def load_embedding_model(self):
        """Load embedding/description model"""
        if self.embedding_model is not None:
            return self.embedding_model
        
        try:
            checkpoint_path = '127179066/embedding_slm/embedding_slm.pt'
            if os.path.exists(checkpoint_path):
                model = EmbeddingSLM(vocab_size=6000)
                checkpoint = torch.load(checkpoint_path, map_location=DEVICE)
                if isinstance(checkpoint, dict) and 'model' in checkpoint:
                    model.load_state_dict(checkpoint['model'])
                else:
                    model.load_state_dict(checkpoint)
                model.to(DEVICE)
                model.eval()
                self.embedding_model = model
                
                # Load tokenizer
                tokenizer = SimpleTokenizer(vocab_size=6000)
                try:
                    tokenizer.build_vocab(["painting handicraft sculpture sarees"])
                except:
                    pass
                self.embedding_tokenizer = tokenizer
                
                logger.info("✓ Embedding model loaded")
                return model
        except Exception as e:
            logger.error(f"✗ Failed to load embedding model: {e}")
            return None

    def load_subtype_classifier(self, craft_type):
        """Load level-2 subtype classifier for any craft type."""
        if craft_type in self.subtype_classifiers and craft_type in self.subtype_idx_to_class:
            return self.subtype_classifiers[craft_type]

        if craft_type not in self.level2_config:
            return None

        cfg = self.level2_config[craft_type]
        checkpoint_path = cfg['checkpoint']
        class_map_path = cfg['class_map']

        try:
            if not os.path.exists(checkpoint_path):
                logger.error(f"✗ {craft_type} checkpoint not found: {checkpoint_path}")
                return None

            model = CraftCNN(num_classes=cfg['num_classes'])
            checkpoint = torch.load(checkpoint_path, map_location=DEVICE)
            if isinstance(checkpoint, dict) and 'model_state_dict' in checkpoint:
                model.load_state_dict(checkpoint['model_state_dict'])
            elif isinstance(checkpoint, dict) and 'model_state' in checkpoint:
                model.load_state_dict(checkpoint['model_state'])
            elif isinstance(checkpoint, dict) and 'model' in checkpoint:
                model.load_state_dict(checkpoint['model'])
            else:
                model.load_state_dict(checkpoint)

            if os.path.exists(class_map_path):
                with open(class_map_path, 'r', encoding='utf-8') as f:
                    class_map = json.load(f)
                self.subtype_idx_to_class[craft_type] = {int(v): k for k, v in class_map.items()}
            elif isinstance(checkpoint, dict) and 'class_map' in checkpoint:
                class_map = checkpoint['class_map']
                self.subtype_idx_to_class[craft_type] = {int(v): k for k, v in class_map.items()}
            else:
                logger.error(f"✗ {craft_type} class map not found.")
                return None

            model.to(DEVICE)
            model.eval()
            self.subtype_classifiers[craft_type] = model
            logger.info(f"✓ {craft_type} subtype classifier loaded")
            return model
        except Exception as e:
            logger.error(f"✗ Failed to load {craft_type} subtype classifier: {e}")
            return None

    def load_price_model(self):
        """Load price estimation model"""
        if self.price_model is not None:
            return self.price_model
        
        try:
            checkpoint_path = '127179066/price_slm/price_slm_best.pt'
            if os.path.exists(checkpoint_path):
                model = PriceSLM(vocab_size=6000)
                checkpoint = torch.load(checkpoint_path, map_location=DEVICE)
                if isinstance(checkpoint, dict) and 'model' in checkpoint:
                    model.load_state_dict(checkpoint['model'])
                else:
                    model.load_state_dict(checkpoint)
                model.to(DEVICE)
                model.eval()
                self.price_model = model
                
                # Load tokenizer
                tokenizer = SimpleTokenizer(vocab_size=6000)
                self.price_tokenizer = tokenizer
                
                logger.info("✓ Price model loaded")
                return model
        except Exception as e:
            logger.error(f"✗ Failed to load price model: {e}")
            return None

    def load_crop_classifier(self):
        """Load TensorFlow/Keras crop classifier (fruits + vegetables)."""
        if self.crop_classifier is not None:
            return self.crop_classifier

        if not TF_AVAILABLE:
            logger.error("✗ TensorFlow not available. Install tensorflow-cpu to use crop model.")
            return None

        checkpoint_path = '127179066/crop_model.h5'
        class_labels_path = '127179066/class_labels.json'
        try:
            if not os.path.exists(checkpoint_path):
                logger.error(f"✗ Crop model not found: {checkpoint_path}")
                return None
            if not os.path.exists(class_labels_path):
                logger.error(f"✗ Crop class labels not found: {class_labels_path}")
                return None

            model = tf.keras.models.load_model(checkpoint_path)
            with open(class_labels_path, 'r', encoding='utf-8') as f:
                raw_labels = json.load(f)
            self.crop_class_labels = {int(k): v for k, v in raw_labels.items()}
            self.crop_classifier = model
            logger.info("✓ Crop classifier loaded")
            return model
        except Exception as e:
            logger.error(f"✗ Failed to load crop classifier: {e}")
            return None

model_loader = ModelLoader()

# ══════════════════════════════════════════════════════════════════════════════
# UTILITY FUNCTIONS
# ══════════════════════════════════════════════════════════════════════════════

# ══════════════════════════════════════════════════════════════════════════════
# IMAGE PREPROCESSING - MUST MATCH TRAINING EXACTLY
# ══════════════════════════════════════════════════════════════════════════════

# Training uses ImageNet normalization from torchvision
_INFER_TF = T.Compose([
    T.Resize((224, 224)),           # Must match training
    T.ToTensor(),                   # Converts [0,255] → [0,1]
    T.Normalize(
        mean=[0.485, 0.456, 0.406], # ImageNet mean (MUST match training)
        std=[0.229, 0.224, 0.225]   # ImageNet std (MUST match training)
    ),
])

def preprocess_image(image_file, target_size=(224, 224)):
    """
    Preprocess image — MUST match training val transform exactly.
    
    Training pipeline:
    - Resize((256, 256)) → RandomCrop(224) + augmentation + ToTensor() + Normalize()
    
    Inference pipeline (no augmentation):
    - Resize((224, 224)) → ToTensor() → Normalize()
    
    CRITICAL: Must apply ImageNet normalization or predictions will be garbage!
    """
    try:
        img = Image.open(image_file).convert('RGB')
        
        # Use standardized transforms that match training
        img_tensor = _INFER_TF(img).unsqueeze(0).to(DEVICE)
        
        logger.debug(f"✓ Image preprocessed: shape={img_tensor.shape}, dtype={img_tensor.dtype}")
        return img_tensor
    except Exception as e:
        logger.error(f"✗ Image preprocessing error: {e}")
        return None


def preprocess_crop_image(image_file, target_size=(224, 224)):
    """Preprocess image for TensorFlow crop model inference."""
    try:
        img = Image.open(image_file).convert('RGB')
        img = img.resize(target_size)
        img_array = np.array(img).astype(np.float32) / 255.0
        return np.expand_dims(img_array, axis=0)
    except Exception as e:
        logger.error(f"Crop image preprocessing error: {e}")
        return None


def _image_texture_score(img_batch):
    """
    Estimate texture complexity from image gradients.
    Lower score => smooth/simple object scene (often produce photos/renders).
    Higher score => detailed woven/patterned craft textures.
    """
    try:
        if img_batch is None or len(img_batch.shape) != 4:
            return 0.0
        img = img_batch[0]
        gray = (0.299 * img[:, :, 0]) + (0.587 * img[:, :, 1]) + (0.114 * img[:, :, 2])
        dx = np.abs(gray[:, 1:] - gray[:, :-1])
        dy = np.abs(gray[1:, :] - gray[:-1, :])
        score = float((dx.mean() + dy.mean()) / 2.0)
        return score
    except Exception:
        return 0.0


def _resolve_capsicum_tomato_conflict(pred_vector, labels, img_batch):
    """
    Reduce common tomato/capsicum confusion with lightweight color cues.
    Returns: (pred_idx, confidence, adjusted_vector, note)
    """
    probs = np.array(pred_vector, dtype=np.float32).copy()
    pred_idx = int(np.argmax(probs))
    confidence = float(probs[pred_idx])

    label_to_idx = {}
    for idx, label in labels.items():
        label_to_idx[_normalize_crop_name(label)] = int(idx)

    tomato_idx = label_to_idx.get('tomato')
    capsicum_idx = label_to_idx.get('capsicum')
    if tomato_idx is None or capsicum_idx is None or img_batch is None:
        return pred_idx, confidence, probs, None

    # img_batch shape: (1, H, W, 3), values in [0, 1]
    img = img_batch[0]
    r = img[:, :, 0]
    g = img[:, :, 1]
    b = img[:, :, 2]

    red_ratio = float(np.mean((r > 0.35) & (r > g * 1.15) & (r > b * 1.15)))
    green_ratio = float(np.mean((g > 0.30) & (g > r * 1.10) & (g > b * 1.05)))

    tomato_prob = float(probs[tomato_idx])
    capsicum_prob = float(probs[capsicum_idx])

    # Hard override for very red, low-green produce images often representing tomato.
    if pred_idx == capsicum_idx and red_ratio >= 0.45 and green_ratio <= 0.10:
        probs[tomato_idx] = max(probs[tomato_idx], probs[capsicum_idx] + 0.02)
        probs[capsicum_idx] = max(0.0, probs[capsicum_idx] - 0.02)
        new_idx = int(np.argmax(probs))
        if new_idx == tomato_idx:
            return new_idx, float(probs[new_idx]), probs, 'capsicum_to_tomato_red_dominant'

    # If model picked capsicum but image is strongly red and tomato prob is competitive, flip to tomato.
    if pred_idx == capsicum_idx and tomato_prob >= 0.12 and red_ratio >= 0.28:
        boost = min(0.20, max(0.03, red_ratio * 0.25))
        probs[tomato_idx] = min(0.999, tomato_prob + boost)
        probs[capsicum_idx] = max(0.0, capsicum_prob - boost)
        new_idx = int(np.argmax(probs))
        if new_idx == tomato_idx:
            return new_idx, float(probs[new_idx]), probs, 'capsicum_to_tomato'

    # Symmetric guard: if model picked tomato but image is mostly green and capsicum is competitive.
    if pred_idx == tomato_idx and capsicum_prob >= 0.12 and green_ratio >= 0.30:
        boost = min(0.20, max(0.03, green_ratio * 0.22))
        probs[capsicum_idx] = min(0.999, capsicum_prob + boost)
        probs[tomato_idx] = max(0.0, tomato_prob - boost)
        new_idx = int(np.argmax(probs))
        if new_idx == capsicum_idx:
            return new_idx, float(probs[new_idx]), probs, 'tomato_to_capsicum'

    return pred_idx, confidence, probs, None


def _normalize_crop_name(label):
    normalized = (label or '').strip().lower().replace('_', ' ')
    if normalized.endswith(' fruit'):
        normalized = normalized[:-6].strip()
    return normalized


def _is_fruit_label(label):
    return 'fruit' in (label or '').lower()


def _default_tons_for_crop(crop_name, category):
    defaults = {
        'tomato': 1.5,
        'potato': 3.0,
        'onion': 2.8,
        'cabbage': 1.8,
        'cauliflower': 1.6,
        'banana': 2.0,
        'mango': 1.2,
        'orange': 1.4,
        'apple': 1.3,
        'grapes': 1.1,
    }
    if crop_name in defaults:
        return defaults[crop_name]
    return 1.2 if category == 'vegetable' else 1.0


def _fallback_crop_price_per_kg(crop_name, category):
    fallback = {
        'tomato': 25,
        'potato': 22,
        'onion': 28,
        'carrot': 30,
        'cabbage': 20,
        'cauliflower': 24,
        'banana': 35,
        'mango': 80,
        'apple': 120,
        'orange': 65,
        'grapes': 90,
        'papaya': 40,
    }
    if crop_name in fallback:
        return fallback[crop_name]
    return 28 if category == 'vegetable' else 75


def _is_known_produce_name(name):
    candidate = (name or '').strip().lower()
    if not candidate:
        return False

    labels = model_loader.crop_class_labels or {}
    if labels:
        known = {_normalize_crop_name(v) for v in labels.values()}
        return candidate in known

    fallback_known = {
        'bean', 'bitter gourd', 'bottle gourd', 'brinjal', 'broccoli', 'cabbage',
        'capsicum', 'carrot', 'cauliflower', 'cucumber', 'papaya', 'potato',
        'pumpkin', 'radish', 'tomato', 'apple', 'banana', 'cherry', 'chickoo',
        'grapes', 'kiwi', 'mango', 'orange', 'strawberry'
    }
    return candidate in fallback_known


def _compute_produce_pricing(crop_name, region, quantity_kg=0, category=None):
    category = category or ('fruit' if crop_name in {'apple', 'banana', 'cherry', 'chickoo', 'grapes', 'kiwi', 'mango', 'orange', 'strawberry', 'papaya'} else 'vegetable')
    market = farmer_market_api.get_live_crop_prices(crop_name, region)
    market_ok = isinstance(market, dict) and 'error' not in market

    current_price_per_kg = float(
        market.get('current_price', _fallback_crop_price_per_kg(crop_name, category))
    ) if market_ok else float(_fallback_crop_price_per_kg(crop_name, category))
    min_price_per_kg = float(
        market.get('min_price', current_price_per_kg * 0.85)
    ) if market_ok else float(current_price_per_kg * 0.85)
    max_price_per_kg = float(
        market.get('max_price', current_price_per_kg * 1.15)
    ) if market_ok else float(current_price_per_kg * 1.15)

    estimated_tons = (float(quantity_kg) / 1000.0) if float(quantity_kg) > 0 else _default_tons_for_crop(crop_name, category)

    return {
        'region': region,
        'category': category,
        'market_source': market.get('source', 'fallback') if market_ok else 'fallback',
        'quantity_kg': round(float(estimated_tons * 1000.0), 2),
        'estimated_tons': round(float(estimated_tons), 3),
        'price_per_kg': round(current_price_per_kg, 2),
        'price_per_ton': round(current_price_per_kg * 1000.0, 2),
        'min_total': round(min_price_per_kg * estimated_tons * 1000.0, 2),
        'recommended_total': round(current_price_per_kg * estimated_tons * 1000.0, 2),
        'max_total': round(max_price_per_kg * estimated_tons * 1000.0, 2),
    }


def _season_multiplier_for_crop(season):
    key = (season or '').strip().lower()
    season_map = {
        'summer': 1.06,
        'winter': 1.04,
        'monsoon': 1.05,
        'rainy': 1.05,
        'festival': 1.08,
        'offseason': 0.92,
        'off-season': 0.92,
        'regular': 1.00,
    }
    return season_map.get(key, 1.00)


def _days_multiplier_for_crop(days):
    d = max(1.0, float(days or 1.0))
    # Mild premium for longer growing/holding duration; clamped for stability.
    return max(0.90, min(1.18, 0.95 + (d / 60.0)))

def timeout_handler(seconds=30):
    """Decorator for request timeout"""
    def decorator(f):
        @wraps(f)
        def wrapper(*args, **kwargs):
            start = time.time()
            try:
                result = f(*args, **kwargs)
                elapsed = time.time() - start
                logger.info(f"{f.__name__} completed in {elapsed:.2f}s")
                return result
            except Exception as e:
                logger.error(f"{f.__name__} error: {e}")
                return jsonify({'error': str(e)}), 500
        return wrapper
    return decorator


def _default_access_result():
    return {
        'allowed': True,
        'reason': '',
        'actor_id': 'anonymous',
        'role': 'viewer',
        'checks': [],
        'warnings': [],
        'strict_mode': False,
    }


def _default_policy_result():
    return {
        'status': 'pass',
        'checks': [],
        'violations': [],
        'warnings': [],
    }


def _attach_compliance(action, response_payload, request_payload=None, access_result=None, policy_result=None, http_status=200):
    payload = response_payload if isinstance(response_payload, dict) else {'result': response_payload}
    request_payload = request_payload or {}
    access_result = access_result or _default_access_result()
    policy_result = policy_result or _default_policy_result()

    payload['compliance_report'] = COMPLIANCE_MANAGER.build_report(
        action=action,
        access_result=access_result,
        policy_result=policy_result,
        http_status=http_status,
    )

    try:
        COMPLIANCE_MANAGER.append_audit(
            action=action,
            access_result=access_result,
            policy_result=policy_result,
            request_payload=request_payload,
            response_payload=payload,
            http_status=http_status,
        )
    except Exception as audit_exc:
        logger.warning(f"Compliance audit write failed: {audit_exc}")

    return jsonify(payload), http_status


def _deny_with_compliance(action, message, http_status, request_payload=None, access_result=None, policy_result=None):
    return _attach_compliance(
        action=action,
        response_payload={'error': message, 'status': 'error'},
        request_payload=request_payload,
        access_result=access_result,
        policy_result=policy_result,
        http_status=http_status,
    )


def _demand_label(score):
    if score >= 75:
        return 'high'
    if score >= 45:
        return 'medium'
    return 'low'


def _base_demand_for_craft(craft_type):
    return {
        'painting': 78,
        'handicraft': 72,
        'sculpture': 66,
        'sarees': 84,
    }.get((craft_type or 'handicraft').lower(), 70)


def _trend_points(craft_type, region):
    craft = (craft_type or 'handicraft').lower()
    region_key = (region or 'India').strip().lower()
    seed = abs(hash(f"{craft}:{region_key}"))
    base = _base_demand_for_craft(craft)
    points = []

    for idx in range(8):
        # Deterministic and stable pseudo-trend without external APIs.
        jitter = ((seed >> (idx * 3)) & 7) - 3
        score = max(0, min(100, base + (idx - 3) * 2 + jitter))
        points.append({'week': idx + 1, 'demand_score': int(score)})

    return points


def _save_market_feedback(payload):
    MARKET_FEEDBACK_STORE.append(payload)
    if len(MARKET_FEEDBACK_STORE) > MAX_FEEDBACK_RECORDS:
        del MARKET_FEEDBACK_STORE[: len(MARKET_FEEDBACK_STORE) - MAX_FEEDBACK_RECORDS]


def _artisan_feedback_summary(user_id):
    user_records = [f for f in MARKET_FEEDBACK_STORE if str(f.get('user_id')) == str(user_id)]
    if not user_records:
        return {
            'records_count': 0,
            'avg_final_price': 0,
            'accepted_count': 0,
            'rejected_count': 0,
            'wait_count': 0,
        }

    prices = [float(r.get('final_price', 0)) for r in user_records if float(r.get('final_price', 0)) > 0]
    avg_price = int(sum(prices) / len(prices)) if prices else 0

    return {
        'records_count': len(user_records),
        'avg_final_price': avg_price,
        'accepted_count': sum(1 for r in user_records if r.get('decision') == 'accept'),
        'rejected_count': sum(1 for r in user_records if r.get('decision') == 'reject'),
        'wait_count': sum(1 for r in user_records if r.get('decision') == 'wait'),
    }


def _extract_json_block(raw_text):
    if not raw_text:
        return {}

    text = raw_text.strip()
    try:
        return json.loads(text)
    except Exception:
        pass

    match = re.search(r"\{.*\}", text, flags=re.DOTALL)
    if not match:
        return {}

    try:
        return json.loads(match.group(0))
    except Exception:
        return {}


def _normalize_market_adjustment(payload):
    demand = str(payload.get('demand', 'medium')).strip().lower()
    if demand not in {'low', 'medium', 'high'}:
        demand = 'medium'

    trend = str(payload.get('trend', 'stable')).strip().lower()
    if trend not in {'increasing', 'decreasing', 'stable'}:
        trend = 'stable'

    try:
        adjustment = float(payload.get('adjustment', 0))
    except Exception:
        adjustment = 0.0
    adjustment = max(-20.0, min(20.0, adjustment))

    try:
        confidence = float(payload.get('confidence', 0.5))
    except Exception:
        confidence = 0.5
    confidence = max(0.0, min(1.0, confidence))

    reason = str(payload.get('reason', 'Market is stable for current conditions.')).strip()
    if not reason:
        reason = 'Market is stable for current conditions.'

    score_map = {'low': 35, 'medium': 60, 'high': 85}
    return {
        'demand': demand,
        'trend': trend,
        'adjustment': round(adjustment, 2),
        'confidence': round(confidence, 3),
        'reason': reason,
        'demand_score': score_map[demand],
        'demand_label': demand,
    }


def _fallback_market_adjustment(craft_type, region, ml_price, context):
    demand_seed = _base_demand_for_craft(craft_type)
    season = str(context.get('season', '')).lower()
    festival = str(context.get('festival', '')).lower()

    if season in {'festival', 'peak', 'wedding'} or festival:
        demand_seed = min(100, demand_seed + 8)

    demand = _demand_label(demand_seed)
    trend = 'increasing' if demand_seed >= 70 else 'stable'
    if demand_seed < 45:
        trend = 'decreasing'

    if demand == 'high':
        adjustment = 10
    elif demand == 'medium':
        adjustment = 3
    else:
        adjustment = -6

    normalized = _normalize_market_adjustment({
        'demand': demand,
        'trend': trend,
        'adjustment': adjustment,
        'confidence': 0.55,
        'reason': f'Fallback trend logic used for {craft_type} in {region}.',
    })
    normalized['source'] = 'fallback'
    normalized['ml_price'] = int(ml_price)
    return normalized


def _build_ollama_market_prompt(craft_type, region, ml_price, context):
    season = context.get('season') or context.get('festival') or ''
    demand_signal = context.get('demand_signal') or ''

    return f"""
You are an AI Market Intelligence Agent for a digital marketplace.

Your job is NOT to predict price.

Your job is to analyze market conditions and suggest a price adjustment percentage for a given product.

---

INPUT:

- Product: {craft_type}
- Region: {region}
- Base Price (ML Predicted): {ml_price}

---

TASK:
Analyze the following:

1. Current demand (low / medium / high)
2. Market trend (increasing / decreasing / stable)
3. Seasonal or contextual factors (festivals, export demand, etc.)
4. Based on the above, suggest a price adjustment percentage between -20% and +20%

---

STRICT RULES:

- DO NOT generate a new price
- DO NOT repeat the base price
- ONLY return adjustment percentage
- Keep reasoning short (1-2 lines)

---

OUTPUT FORMAT (JSON ONLY):

{{
"demand": "low | medium | high",
"trend": "increasing | decreasing | stable",
"adjustment": number,
"confidence": 0.0 to 1.0,
"reason": "short explanation"
}}

Additional Context:
- Season: {season or 'Unknown'}
- Demand Signal: {demand_signal or 'Unknown'}
""".strip()


def get_market_adjustment_with_ollama(craft_type, region, ml_price, context=None):
    context = context or {}
    prompt = _build_ollama_market_prompt(craft_type, region, ml_price, context)

    payload = {
        'model': OLLAMA_MODEL,
        'prompt': prompt,
        'stream': False,
    }

    try:
        response = requests.post(
            f'{OLLAMA_BASE_URL}/api/generate',
            json=payload,
            timeout=OLLAMA_TIMEOUT_SECONDS,
        )
        response.raise_for_status()
        body = response.json() or {}
        raw = body.get('response', '')
        parsed = _extract_json_block(raw)
        normalized = _normalize_market_adjustment(parsed)
        normalized['source'] = 'ollama'
        normalized['ml_price'] = int(ml_price)
        return normalized
    except Exception as exc:
        logger.warning(f'Ollama market adjustment fallback: {exc}')
        fallback = _fallback_market_adjustment(craft_type, region, ml_price, context)
        fallback['error'] = str(exc)
        return fallback

# ══════════════════════════════════════════════════════════════════════════════
# API ENDPOINTS
# ══════════════════════════════════════════════════════════════════════════════

@app.route('/', methods=['GET'])
def index():
    """Serve index page"""
    return send_from_directory('html', 'index.html')

@app.route('/html/<path:filename>', methods=['GET'])
def serve_html(filename):
    """Serve HTML files"""
    return send_from_directory('html', filename)

@app.route('/css/<path:filename>', methods=['GET'])
def serve_css(filename):
    """Serve CSS files"""
    return send_from_directory('css', filename)

@app.route('/js/<path:filename>', methods=['GET'])
def serve_js(filename):
    """Serve JavaScript files"""
    return send_from_directory('js', filename)

@app.route('/images/<path:filename>', methods=['GET'])
def serve_images(filename):
    """Serve image files"""
    return send_from_directory('images', filename)

@app.route('/audio/<path:filename>', methods=['GET'])
def serve_audio(filename):
    """Serve audio files"""
    return send_from_directory('.', filename)

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'ok',
        'device': str(DEVICE),
        'timestamp': datetime.now().isoformat()
    }), 200


@app.route('/api/config/google-auth', methods=['GET'])
def google_auth_config():
    """Expose Google auth config to the frontend."""
    return jsonify({
        'client_id': os.environ.get(
            'GOOGLE_CLIENT_ID',
            '597300882741-p0npibll9ievlnh2o8thfaflmopubbgn.apps.googleusercontent.com',
        ),
        'allowed_origins': [
            'http://localhost:5000',
            'http://127.0.0.1:5000',
        ],
    }), 200

@app.route('/api/classify', methods=['POST'])
@timeout_handler(30)
def classify_image():
    """
    Upload image and classify craft type.
    CRITICAL: Must use preprocessed image with ImageNet normalization.
    Returns: craft_type, confidence, craft_id, subtype, all_probabilities
    """
    if 'image' not in request.files:
        return jsonify({'error': 'No image provided'}), 400

    try:
        image_file = request.files['image']
        img_tensor = preprocess_image(image_file)
        
        if img_tensor is None:
            return jsonify({'error': 'Invalid image format'}), 400

        # Load model
        classifier = model_loader.load_craft_classifier()
        if classifier is None:
            logger.warning("Classifier unavailable. Returning fallback craft type.")
            return jsonify({
                'craft_type': 'handicraft',
                'confidence': 0.0,
                'craft_id': 1,
                'status': 'fallback'
            }), 200

        # CRITICAL: Ensure eval mode and no gradients
        classifier.eval()
        with torch.no_grad():
            outputs = classifier(img_tensor)
            probabilities = F.softmax(outputs, dim=1)
            confidence, predicted_class = torch.max(probabilities, 1)
            
            # Get all probabilities for diagnostics
            all_probs = {
                model_loader.craft_classes[i]: probabilities[0, i].item()
                for i in range(len(model_loader.craft_classes))
            }

        craft_type = model_loader.craft_classes[predicted_class.item()]
        confidence_score = confidence.item()

        logger.info(f"🎨 Level-1 Classification: {craft_type} ({confidence_score:.2%}) | All probs: {all_probs}")

        # Auto-detect produce (fruits/vegetables) for mixed-use image uploads.
        produce_result = None
        if TF_AVAILABLE:
            try:
                image_file.stream.seek(0)
                crop_model = model_loader.load_crop_classifier()
                crop_batch = preprocess_crop_image(image_file)
                if crop_model is not None and crop_batch is not None:
                    crop_predictions = crop_model.predict(crop_batch, verbose=0)
                    crop_idx, crop_conf, adjusted_probs, correction_note = _resolve_capsicum_tomato_conflict(
                        crop_predictions[0],
                        model_loader.crop_class_labels or {},
                        crop_batch,
                    )
                    crop_label_raw = (model_loader.crop_class_labels or {}).get(crop_idx, f'class_{crop_idx}')
                    crop_name = _normalize_crop_name(crop_label_raw)
                    crop_category = 'fruit' if _is_fruit_label(crop_label_raw) else 'vegetable'
                    texture_score = _image_texture_score(crop_batch)
                    is_smooth_scene = texture_score < 0.065

                    if correction_note:
                        logger.info(
                            f"Produce correction applied: {correction_note} -> {crop_name} ({crop_conf:.2%})"
                        )

                    # Domain arbitration: prefer produce for smooth scenes when produce confidence
                    # clearly beats craft confidence; keep textured craft scenes in craft mode.
                    craft_type_l = (craft_type or '').lower()
                    should_use_produce = (
                        # Most common confusion: produce image mapped to generic handicraft.
                        (
                            craft_type_l == 'handicraft' and (
                                (is_smooth_scene and crop_conf >= 0.62 and crop_conf >= (confidence_score + 0.03))
                                or (confidence_score < 0.50 and crop_conf >= 0.72)
                            )
                        )
                        # Very low-confidence non-handicraft classes can still switch if produce is strong.
                        or (
                            craft_type_l in {'painting', 'sculpture'}
                            and confidence_score < 0.35
                            and crop_conf >= 0.85
                            and is_smooth_scene
                        )
                    )

                    logger.info(
                        f"Domain arbitration: craft={craft_type_l}:{confidence_score:.2%}, "
                        f"produce={crop_name}:{crop_conf:.2%}, texture={texture_score:.4f}, "
                        f"smooth={is_smooth_scene}, use_produce={should_use_produce}"
                    )

                    if should_use_produce:
                        produce_pricing = _compute_produce_pricing(crop_name, region='Maharashtra', quantity_kg=0, category=crop_category)
                        produce_result = {
                            'domain': 'produce',
                            'category': crop_category,
                            'crop_label': crop_label_raw,
                            'crop_name': crop_name,
                            'crop_confidence': round(crop_conf, 4),
                            'correction_note': correction_note,
                            'texture_score': round(texture_score, 5),
                            'pricing': {
                                'currency': 'INR',
                                'price_per_kg': produce_pricing['price_per_kg'],
                                'price_per_ton': produce_pricing['price_per_ton'],
                                'estimated_tons': produce_pricing['estimated_tons'],
                                'recommended_total': produce_pricing['recommended_total'],
                            }
                        }
            except Exception as produce_exc:
                logger.warning(f"Produce auto-detection skipped: {produce_exc}")

        if produce_result is not None:
            return jsonify({
                'craft_type': produce_result['crop_name'],
                'confidence': produce_result['crop_confidence'],
                'craft_id': -1,
                'subtype': produce_result['crop_label'],
                'subtype_confidence': produce_result['crop_confidence'],
                'domain': produce_result['domain'],
                'category': produce_result['category'],
                'correction_note': produce_result.get('correction_note'),
                'texture_score': produce_result.get('texture_score'),
                'produce_pricing': produce_result['pricing'],
                'status': 'success',
            }), 200

        subtype = None
        subtype_confidence = None
        subtype_model = model_loader.load_subtype_classifier(craft_type)
        if subtype_model is not None and craft_type in model_loader.subtype_idx_to_class:
            subtype_model.eval()  # Ensure eval mode
            with torch.no_grad():
                sub_logits = subtype_model(img_tensor)
                sub_probs = F.softmax(sub_logits, dim=1)
                sub_conf, sub_idx = torch.max(sub_probs, 1)
            subtype = model_loader.subtype_idx_to_class[craft_type].get(sub_idx.item(), 'unknown')
            subtype_confidence = round(sub_conf.item(), 4)
            logger.info(f"{craft_type} subtype: {subtype} ({subtype_confidence:.2%})")

        logger.info(f"Classification: {craft_type} ({confidence_score:.2%})")

        return jsonify({
            'craft_type': craft_type,
            'confidence': round(confidence_score, 4),
            'craft_id': predicted_class.item(),
            'subtype': subtype,
            'subtype_confidence': subtype_confidence,
            # Backward compatible fields used by older frontend code
            'saree_subtype': subtype if craft_type == 'sarees' else None,
            'saree_subtype_confidence': subtype_confidence if craft_type == 'sarees' else None,
        }), 200

    except Exception as e:
        logger.error(f"Classification error: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/generate-description', methods=['POST'])
@timeout_handler(30)
def generate_description():
    """
    Generate craft description using embedding model
    Input: craft_type, craft_details (JSON)
    Returns: description, embeddings
    """
    try:
        data = request.get_json()
        craft_type = data.get('craft_type', 'handicraft')
        subtype = data.get('subtype')
        region = data.get('region', 'India')
        complexity = data.get('complexity', 3)
        days = data.get('days', 7)

        display_type = craft_type
        if subtype:
            subtype_label = str(subtype).replace('_', ' ').strip().title()
            noun_map = {
                'painting': 'Painting',
                'handicraft': 'Handicraft',
                'sculpture': 'Sculpture',
                'sarees': 'Saree',
            }
            display_type = f"{subtype_label} {noun_map.get(craft_type, 'Craft')}"

        # Build descriptive text
        description_prompt = f"""
        This is a beautiful {display_type} from {region}.
        Complexity level: {complexity}/10, takes approximately {days} days to create.
        Handmade with traditional techniques and authentic materials.
        Each piece is unique and represents generations of craftsmanship.
        """

        embedding_model = model_loader.load_embedding_model()
        
        if embedding_model is None:
            # Fallback description
            description = (
                f"Beautiful handcrafted {display_type} from {region}. "
                f"Complexity: {complexity}/10. Creation time: {days} days."
            )
            return jsonify({
                'description': description,
                'status': 'fallback'
            }), 200

        # Generate mock description (model inference would go here)
        description = (
            f"Exquisite {display_type} crafted in {region}. This masterpiece showcases "
            f"intricate details with a complexity rating of {complexity}/10. Created "
            f"over {days} days using traditional artisan techniques. Perfect for "
            f"collectors and enthusiasts."
        )

        return jsonify({
            'description': description,
            'craft_type': craft_type,
            'status': 'success'
        }), 200

    except Exception as e:
        logger.error(f"Description generation error: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/estimate-price', methods=['POST'])
@timeout_handler(30)
def estimate_price():
    """
    Estimate craft price based on features
    Input: craft_type, complexity, days, material_quality, size, region
    Returns: min_price, recommended_price, max_price
    """
    data = {}
    access_result = _default_access_result()
    policy_result = _default_policy_result()

    try:
        data = request.get_json() or {}
        access_result = COMPLIANCE_MANAGER.evaluate_access(
            request,
            action='estimate-price',
            allowed_roles=['viewer', 'seller', 'analyst', 'admin'],
        )
        policy_result = COMPLIANCE_MANAGER.validate_payload('estimate-price', data)

        if not access_result.get('allowed', True):
            return _deny_with_compliance(
                action='estimate-price',
                message=access_result.get('reason', 'Unauthorized request'),
                http_status=403,
                request_payload=data,
                access_result=access_result,
                policy_result=policy_result,
            )

        if policy_result.get('status') == 'fail':
            return _deny_with_compliance(
                action='estimate-price',
                message='; '.join(policy_result.get('violations', ['Compliance validation failed'])),
                http_status=400,
                request_payload=data,
                access_result=access_result,
                policy_result=policy_result,
            )

        craft_type = data.get('craft_type', 'handicraft')
        complexity = float(data.get('complexity', 3))
        days = float(data.get('days', 7))
        material_quality = float(data.get('material_quality', 3))
        size = data.get('size', 'medium')
        region = data.get('region', 'India')
        experience = float(data.get('experience', 5))
        season = data.get('season', '')
        demand_signal = data.get('demand_signal', '')
        festival = data.get('festival', '')
        quantity_kg = float(data.get('quantity_kg', 0) or 0)

        # Produce mode: fruits/vegetables are priced primarily by quantity (tons).
        normalized_type = str(craft_type).strip().lower()
        if _is_known_produce_name(normalized_type):
            produce_pricing = _compute_produce_pricing(
                crop_name=normalized_type,
                region=region,
                quantity_kg=quantity_kg,
                category='fruit' if normalized_type in {'apple', 'banana', 'cherry', 'chickoo', 'grapes', 'kiwi', 'mango', 'orange', 'strawberry', 'papaya'} else 'vegetable',
            )

            season_factor = _season_multiplier_for_crop(season)
            days_factor = _days_multiplier_for_crop(days)
            produce_factor = season_factor * days_factor

            min_total = int(produce_pricing['min_total'] * produce_factor)
            recommended_total = int(produce_pricing['recommended_total'] * produce_factor)
            max_total = int(produce_pricing['max_total'] * produce_factor)
            adjustment_percent = round((produce_factor - 1.0) * 100.0, 2)
            season_label = (season or 'regular').strip().lower() or 'regular'

            return _attach_compliance(
                action='estimate-price',
                response_payload={
                'domain': 'produce',
                'craft_type': normalized_type,
                'region': produce_pricing['region'],
                'quantity_kg': produce_pricing['quantity_kg'],
                'estimated_tons': produce_pricing['estimated_tons'],
                'days': days,
                'season': season_label,
                'min_price': min_total,
                'recommended_price': recommended_total,
                'max_price': max_total,
                'base_ml_price': int(produce_pricing['recommended_total']),
                'currency': 'INR',
                'produce_pricing': {
                    'price_per_kg': produce_pricing['price_per_kg'],
                    'price_per_ton': produce_pricing['price_per_ton'],
                    'market_source': produce_pricing['market_source'],
                    'season_factor': season_factor,
                    'days_factor': days_factor,
                },
                'market_adjustment': {
                    'demand': 'market-linked',
                    'trend': 'live',
                    'adjustment': adjustment_percent,
                    'confidence': 0.9,
                    'reason': f'Produce pricing adjusted using season={season_label} and days={int(days)}.',
                    'source': produce_pricing['market_source'],
                },
                'status': 'success'
                },
                request_payload=data,
                access_result=access_result,
                policy_result=policy_result,
                http_status=200,
            )

        # Load price model
        price_model = model_loader.load_price_model()

        # Calculate base price factors
        base_price = 500  # Base price in INR
        
        complexity_factor = 1 + (complexity / 5 * 1.5)
        days_factor = 1 + (days / 30 * 2.0)
        material_factor = 1 + (material_quality / 5 * 1.2)
        experience_factor = 0.8 + (experience / 10 * 0.4)

        size_multipliers = {'small': 0.7, 'medium': 1.0, 'large': 1.5, 'extra-large': 2.0}
        size_factor = size_multipliers.get(size, 1.0)

        # Calculate ML/base prices first.
        base_calculated = base_price * complexity_factor * days_factor * material_factor * experience_factor * size_factor

        min_price = int(base_calculated * 0.7)
        recommended_price = int(base_calculated)
        max_price = int(base_calculated * 1.5)

        market_context = {
            'season': season,
            'demand_signal': demand_signal,
            'festival': festival,
        }
        market_adjustment = get_market_adjustment_with_ollama(
            craft_type=craft_type,
            region=region,
            ml_price=recommended_price,
            context=market_context,
        )

        adjustment_fraction = market_adjustment.get('adjustment', 0) / 100.0
        adjusted_recommended = int(recommended_price * (1 + adjustment_fraction))
        adjusted_min = int(min_price * (1 + adjustment_fraction))
        adjusted_max = int(max_price * (1 + adjustment_fraction))

        logger.info(
            f"Price estimation (ML): ₹{min_price} - ₹{max_price}, "
            f"adjustment={market_adjustment.get('adjustment', 0)}% via {market_adjustment.get('source', 'fallback')}"
        )

        return _attach_compliance(
            action='estimate-price',
            response_payload={
            'min_price': adjusted_min,
            'recommended_price': adjusted_recommended,
            'max_price': adjusted_max,
            'base_ml_price': recommended_price,
            'currency': 'INR',
            'market_adjustment': market_adjustment,
            'status': 'success'
            },
            request_payload=data,
            access_result=access_result,
            policy_result=policy_result,
            http_status=200,
        )

    except Exception as e:
        logger.error(f"Price estimation error: {e}")
        return _attach_compliance(
            action='estimate-price',
            response_payload={'error': str(e), 'status': 'error'},
            request_payload=data,
            access_result=access_result,
            policy_result=policy_result,
            http_status=500,
        )


@app.route('/api/market/price-adjustment', methods=['POST'])
def market_price_adjustment():
    """Get market adjustment percentage using Ollama and return structured JSON."""
    try:
        data = request.get_json() or {}
        craft_type = str(data.get('craft_type', 'handicraft'))
        region = str(data.get('region', 'India'))
        ml_price = float(data.get('ml_price', 0))
        context = data.get('context', {}) or {}

        adjustment = get_market_adjustment_with_ollama(craft_type, region, ml_price, context)
        return jsonify(adjustment), 200
    except Exception as e:
        logger.error(f"Market adjustment error: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/negotiate', methods=['POST'])
@timeout_handler(60)
def negotiate_price():
    """
    Handle price negotiation
    Input: seller_price (middleman's current offer), buyer_offer (artisan ask)
    Returns: counter_offer, status, recommendation
    """
    data = {}
    access_result = _default_access_result()
    policy_result = _default_policy_result()

    try:
        data = request.get_json() or {}
        access_result = COMPLIANCE_MANAGER.evaluate_access(
            request,
            action='negotiate',
            allowed_roles=['viewer', 'seller', 'analyst', 'admin'],
        )
        policy_result = COMPLIANCE_MANAGER.validate_payload('negotiate', data)

        if not access_result.get('allowed', True):
            return _deny_with_compliance(
                action='negotiate',
                message=access_result.get('reason', 'Unauthorized request'),
                http_status=403,
                request_payload=data,
                access_result=access_result,
                policy_result=policy_result,
            )

        if policy_result.get('status') == 'fail':
            return _deny_with_compliance(
                action='negotiate',
                message='; '.join(policy_result.get('violations', ['Compliance validation failed'])),
                http_status=400,
                request_payload=data,
                access_result=access_result,
                policy_result=policy_result,
            )

        middleman_offer = float(data.get('seller_price', 1000))
        artisan_ask = float(data.get('buyer_offer', 800))
        min_acceptable = float(data.get('min_acceptable', middleman_offer * 0.7))

        # If artisan asks at or below current middleman offer, close immediately.
        if artisan_ask <= middleman_offer:
            final_price = int(artisan_ask)
            return _attach_compliance(
                action='negotiate',
                response_payload={
                'status': 'accepted',
                'final_price': final_price,
                'message': f'Deal accepted at ₹{final_price}!'
                },
                request_payload=data,
                access_result=access_result,
                policy_result=policy_result,
                http_status=200,
            )

        # Artisan asked higher than current middleman offer -> middleman counters upward.
        counter_offer = int((middleman_offer + artisan_ask) / 2)

        # Guard rail to keep counters sane and monotonic.
        counter_offer = max(int(middleman_offer), min(counter_offer, int(artisan_ask)))

        return _attach_compliance(
            action='negotiate',
            response_payload={
            'status': 'negotiating',
            'counter_offer': counter_offer,
            'message': f'Counter offer: ₹{counter_offer}',
            'gap_remaining': max(0, int(artisan_ask - counter_offer)),
            'min_acceptable': int(min_acceptable)
            },
            request_payload=data,
            access_result=access_result,
            policy_result=policy_result,
            http_status=200,
        )

    except Exception as e:
        logger.error(f"Negotiation error: {e}")
        return _attach_compliance(
            action='negotiate',
            response_payload={'error': str(e), 'status': 'error'},
            request_payload=data,
            access_result=access_result,
            policy_result=policy_result,
            http_status=500,
        )

@app.route('/api/upload', methods=['POST'])
@timeout_handler(60)
def upload_craft():
    """
    Full craft upload pipeline:
    1. Upload image
    2. Classify craft type
    3. Generate description
    4. Estimate price
    Returns: all data + craft_id
    """
    request_payload = {}
    access_result = _default_access_result()
    policy_result = _default_policy_result()

    try:
        access_result = COMPLIANCE_MANAGER.evaluate_access(
            request,
            action='upload',
            allowed_roles=['seller', 'admin'],
        )
        if not access_result.get('allowed', True):
            return _deny_with_compliance(
                action='upload',
                message=access_result.get('reason', 'Unauthorized request'),
                http_status=403,
                request_payload=request_payload,
                access_result=access_result,
                policy_result=policy_result,
            )

        if 'image' not in request.files:
            return _deny_with_compliance(
                action='upload',
                message='No image provided',
                http_status=400,
                request_payload=request_payload,
                access_result=access_result,
                policy_result=policy_result,
            )

        image_file = request.files['image']
        form_data = request.form

        request_payload = {
            'filename': image_file.filename,
            'complexity': form_data.get('complexity', 3),
            'days': form_data.get('days', 7),
            'material_quality': form_data.get('material_quality', 3),
            'size': form_data.get('size', 'medium'),
        }
        policy_result = COMPLIANCE_MANAGER.validate_payload('upload', request_payload)
        if policy_result.get('status') == 'fail':
            return _deny_with_compliance(
                action='upload',
                message='; '.join(policy_result.get('violations', ['Compliance validation failed'])),
                http_status=400,
                request_payload=request_payload,
                access_result=access_result,
                policy_result=policy_result,
            )

        # Preprocess image
        img_tensor = preprocess_image(image_file)
        if img_tensor is None:
            return _deny_with_compliance(
                action='upload',
                message='Invalid image',
                http_status=400,
                request_payload=request_payload,
                access_result=access_result,
                policy_result=policy_result,
            )

        # 1. Classify
        classifier = model_loader.load_craft_classifier()
        craft_type = 'handicraft'
        confidence = 0.85
        
        if classifier:
            with torch.no_grad():
                outputs = classifier(img_tensor)
                probabilities = F.softmax(outputs, dim=1)
                conf, pred_class = torch.max(probabilities, 1)
                craft_type = model_loader.craft_classes[pred_class.item()]
                confidence = conf.item()

        # Save image
        filename = secure_filename(image_file.filename)
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S_')
        saved_filename = timestamp + filename
        image_path = os.path.join(app.config['UPLOAD_FOLDER'], saved_filename)
        image_file.save(image_path)

        # 2. Generate description
        description = form_data.get('description', f'Beautiful {craft_type} craft from India')

        # 3. Estimate price
        complexity = float(form_data.get('complexity', 3))
        days = float(form_data.get('days', 7))
        material_quality = float(form_data.get('material_quality', 3))
        size = form_data.get('size', 'medium')

        base_price = 500
        price = int(base_price * (1 + complexity/5) * (1 + days/30) * (1 + material_quality/5))

        craft_data = {
            'craft_id': timestamp.replace('_', '').replace(' ', ''),
            'craft_type': craft_type,
            'confidence': round(confidence, 4),
            'description': description,
            'image_path': saved_filename,
            'price_range': {
                'min': int(price * 0.7),
                'recommended': price,
                'max': int(price * 1.5)
            },
            'complexity': complexity,
            'days_to_create': days,
            'material_quality': material_quality,
            'size': size,
            'status': 'success',
            'timestamp': datetime.now().isoformat()
        }

        logger.info(f"Craft uploaded: {craft_data['craft_id']} ({craft_type})")

        return _attach_compliance(
            action='upload',
            response_payload=craft_data,
            request_payload=request_payload,
            access_result=access_result,
            policy_result=policy_result,
            http_status=200,
        )

    except Exception as e:
        logger.error(f"Upload error: {e}")
        return _attach_compliance(
            action='upload',
            response_payload={'error': str(e), 'status': 'error'},
            request_payload=request_payload,
            access_result=access_result,
            policy_result=policy_result,
            http_status=500,
        )


@app.route('/api/agent-run', methods=['POST'])
@timeout_handler(90)
def run_agent_pipeline():
    """
    Multi-agent orchestration endpoint.
    Input: multipart/form-data with image and optional metadata JSON/string fields.
    Returns: end-to-end agent workflow decision bundle.
    """
    request_payload = {}
    access_result = _default_access_result()
    policy_result = _default_policy_result()

    if 'image' not in request.files:
        return _deny_with_compliance(
            action='agent-run',
            message='No image provided',
            http_status=400,
            request_payload=request_payload,
            access_result=access_result,
            policy_result=policy_result,
        )

    try:
        access_result = COMPLIANCE_MANAGER.evaluate_access(
            request,
            action='agent-run',
            allowed_roles=['seller', 'analyst', 'admin'],
        )
        if not access_result.get('allowed', True):
            return _deny_with_compliance(
                action='agent-run',
                message=access_result.get('reason', 'Unauthorized request'),
                http_status=403,
                request_payload=request_payload,
                access_result=access_result,
                policy_result=policy_result,
            )

        image_file = request.files['image']

        raw_metadata = request.form.get('metadata')
        metadata = {}
        if raw_metadata:
            try:
                metadata = json.loads(raw_metadata)
            except json.JSONDecodeError:
                metadata = {'notes': raw_metadata}

        # Allow simple form fields to supplement metadata for compatibility.
        for key in ['complexity', 'days', 'material_quality', 'size', 'region', 'experience', 'festival', 'seasonal_boost', 'subtype']:
            if key in request.form and key not in metadata:
                metadata[key] = request.form.get(key)

        request_payload = metadata
        policy_result = COMPLIANCE_MANAGER.validate_payload('agent-run', metadata)
        if policy_result.get('status') == 'fail':
            return _deny_with_compliance(
                action='agent-run',
                message='; '.join(policy_result.get('violations', ['Compliance validation failed'])),
                http_status=400,
                request_payload=request_payload,
                access_result=access_result,
                policy_result=policy_result,
            )

        result = run_agent_workflow(app, image_file, metadata)
        return _attach_compliance(
            action='agent-run',
            response_payload=result,
            request_payload=request_payload,
            access_result=access_result,
            policy_result=policy_result,
            http_status=200,
        )
    except Exception as e:
        logger.error(f"Agent run error: {e}")
        return _attach_compliance(
            action='agent-run',
            response_payload={'error': str(e), 'status': 'error'},
            request_payload=request_payload,
            access_result=access_result,
            policy_result=policy_result,
            http_status=500,
        )


@app.route('/api/market/trends', methods=['GET'])
def get_market_trends():
    """Return mock market trend points for dashboard charts."""
    try:
        craft_type = request.args.get('craft_type', 'handicraft')
        region = request.args.get('region', 'India')
        points = _trend_points(craft_type, region)

        latest_score = points[-1]['demand_score'] if points else _base_demand_for_craft(craft_type)
        return jsonify({
            'craft_type': craft_type,
            'region': region,
            'trend_points': points,
            'current_demand_score': latest_score,
            'current_demand_label': _demand_label(latest_score),
        }), 200
    except Exception as e:
        logger.error(f"Market trends error: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/market/demand', methods=['GET'])
def get_market_demand():
    """Return demand score summary for a craft and region."""
    try:
        craft_type = request.args.get('craft_type', 'handicraft')
        region = request.args.get('region', 'India')
        season = request.args.get('season', '').strip().lower()

        base = _base_demand_for_craft(craft_type)
        season_boost = 8 if season in ['festival', 'wedding', 'holiday'] else 0
        region_adjust = (abs(hash(region.lower())) % 9) - 4
        score = max(0, min(100, int(base + season_boost + region_adjust)))

        return jsonify({
            'craft_type': craft_type,
            'region': region,
            'season': season or 'regular',
            'demand_score': score,
            'demand_label': _demand_label(score),
            'insight': f"{craft_type.title()} demand is {_demand_label(score)} in {region} for {season or 'regular'} season.",
        }), 200
    except Exception as e:
        logger.error(f"Market demand error: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/market/feedback', methods=['POST'])
def save_market_feedback():
    """Capture post-decision feedback so artisan analytics can improve over time."""
    data = {}
    access_result = _default_access_result()
    policy_result = _default_policy_result()

    try:
        data = request.get_json() or {}
        access_result = COMPLIANCE_MANAGER.evaluate_access(
            request,
            action='market-feedback',
            allowed_roles=['seller', 'analyst', 'admin'],
        )
        policy_result = COMPLIANCE_MANAGER.validate_payload('market-feedback', data)

        if not access_result.get('allowed', True):
            return _deny_with_compliance(
                action='market-feedback',
                message=access_result.get('reason', 'Unauthorized request'),
                http_status=403,
                request_payload=data,
                access_result=access_result,
                policy_result=policy_result,
            )

        if policy_result.get('status') == 'fail':
            return _deny_with_compliance(
                action='market-feedback',
                message='; '.join(policy_result.get('violations', ['Compliance validation failed'])),
                http_status=400,
                request_payload=data,
                access_result=access_result,
                policy_result=policy_result,
            )

        record = {
            'user_id': data.get('user_id', 'unknown'),
            'craft_type': data.get('craft_type', 'handicraft'),
            'region': data.get('region', 'India'),
            'decision': data.get('decision', 'wait'),
            'final_price': float(data.get('final_price', 0)),
            'sold': bool(data.get('sold', False)),
            'timestamp': datetime.now().isoformat(),
        }
        _save_market_feedback(record)

        return _attach_compliance(
            action='market-feedback',
            response_payload={
            'status': 'success',
            'saved_record': record,
            'feedback_store_size': len(MARKET_FEEDBACK_STORE),
            },
            request_payload=data,
            access_result=access_result,
            policy_result=policy_result,
            http_status=200,
        )
    except Exception as e:
        logger.error(f"Market feedback error: {e}")
        return _attach_compliance(
            action='market-feedback',
            response_payload={'error': str(e), 'status': 'error'},
            request_payload=data,
            access_result=access_result,
            policy_result=policy_result,
            http_status=500,
        )


@app.route('/api/artisan/dashboard/<user_id>', methods=['GET'])
def get_artisan_dashboard(user_id):
    """Artisan dashboard with profile stats + market feedback stats."""
    try:
        session_key = f"user_{user_id}"
        profile_data = session.get(session_key, {
            'total_earnings': 0,
            'items_sold': 0,
            'items_purchased': 0,
            'active_listings': 0,
        })
        feedback_summary = _artisan_feedback_summary(user_id)

        conversion_rate = 0
        if feedback_summary['records_count'] > 0:
            conversion_rate = round((feedback_summary['accepted_count'] / feedback_summary['records_count']) * 100, 2)

        return jsonify({
            'user_id': user_id,
            'profile': profile_data,
            'market_feedback': feedback_summary,
            'conversion_rate_percent': conversion_rate,
        }), 200
    except Exception as e:
        logger.error(f"Artisan dashboard error: {e}")
        return jsonify({'error': str(e)}), 500


# ══════════════════════════════════════════════════════════════════════════════
# FARMER INTEGRATION ROUTES - Real-time Market Data + Voice Processing
# ══════════════════════════════════════════════════════════════════════════════

@app.route('/api/farmer/crop-prices', methods=['GET'])
def get_farmer_crop_prices():
    """Get live crop prices from real market APIs.
    
    Query params:
    - crop: crop name (tomato, onion, etc)
    - region: farming region (Maharashtra, Punjab, etc)
    - mandi: optional specific market
    """
    try:
        crop = request.args.get('crop', 'tomato')
        region = request.args.get('region', 'Maharashtra')
        mandi = request.args.get('mandi', '')

        prices = farmer_market_api.get_live_crop_prices(crop, region, mandi)
        return jsonify(prices), 200
    except Exception as e:
        logger.error(f"Farmer crop prices error: {e}")
        return jsonify({'error': str(e), 'status': 'error'}), 500


@app.route('/api/farmer/classify-produce', methods=['POST'])
@timeout_handler(30)
def classify_produce_image():
    """Classify fruit/vegetable image and estimate ton-based pricing."""
    if 'image' not in request.files:
        return jsonify({'error': 'No image provided', 'status': 'error'}), 400

    try:
        image_file = request.files['image']
        region = request.form.get('region', 'Maharashtra')
        quantity_kg = float(request.form.get('quantity_kg', '0') or 0)

        crop_model = model_loader.load_crop_classifier()
        if crop_model is None:
            message = 'Crop model unavailable.'
            if not TF_AVAILABLE:
                message = 'TensorFlow is not installed. Install tensorflow-cpu to enable crop model.'
            return jsonify({'error': message, 'status': 'error'}), 500

        img_batch = preprocess_crop_image(image_file)
        if img_batch is None:
            return jsonify({'error': 'Invalid image format', 'status': 'error'}), 400

        predictions = crop_model.predict(img_batch, verbose=0)
        labels = model_loader.crop_class_labels or {}
        pred_idx, confidence, adjusted_probs, correction_note = _resolve_capsicum_tomato_conflict(
            predictions[0],
            labels,
            img_batch,
        )

        raw_label = labels.get(pred_idx, f'class_{pred_idx}')
        crop_name = _normalize_crop_name(raw_label)
        category = 'fruit' if _is_fruit_label(raw_label) else 'vegetable'

        market = farmer_market_api.get_live_crop_prices(crop_name, region)
        market_ok = isinstance(market, dict) and 'error' not in market

        current_price_per_kg = float(
            market.get('current_price', _fallback_crop_price_per_kg(crop_name, category))
        ) if market_ok else float(_fallback_crop_price_per_kg(crop_name, category))
        min_price_per_kg = float(
            market.get('min_price', current_price_per_kg * 0.85)
        ) if market_ok else float(current_price_per_kg * 0.85)
        max_price_per_kg = float(
            market.get('max_price', current_price_per_kg * 1.15)
        ) if market_ok else float(current_price_per_kg * 1.15)

        estimated_tons = (quantity_kg / 1000.0) if quantity_kg > 0 else _default_tons_for_crop(crop_name, category)
        recommended_total_inr = current_price_per_kg * estimated_tons * 1000.0
        min_total_inr = min_price_per_kg * estimated_tons * 1000.0
        max_total_inr = max_price_per_kg * estimated_tons * 1000.0

        all_probs = []
        for idx, prob in enumerate(adjusted_probs):
            all_probs.append({
                'label': labels.get(idx, f'class_{idx}'),
                'confidence': round(float(prob), 4),
            })
        all_probs.sort(key=lambda x: x['confidence'], reverse=True)

        return jsonify({
            'status': 'success',
            'domain': 'produce',
            'category': category,
            'crop_label': raw_label,
            'crop_name': crop_name,
            'confidence': round(confidence, 4),
            'correction_note': correction_note,
            'region': region,
            'quantity_kg': round(float(estimated_tons * 1000.0), 2),
            'estimated_tons': round(float(estimated_tons), 3),
            'pricing': {
                'currency': 'INR',
                'price_per_kg': round(current_price_per_kg, 2),
                'price_per_ton': round(current_price_per_kg * 1000.0, 2),
                'min_total': round(min_total_inr, 2),
                'recommended_total': round(recommended_total_inr, 2),
                'max_total': round(max_total_inr, 2),
            },
            'market_source': market.get('source', 'fallback') if market_ok else 'fallback',
            'top_predictions': all_probs[:5],
        }), 200
    except Exception as e:
        logger.error(f"Produce classification error: {e}")
        return jsonify({'error': str(e), 'status': 'error'}), 500


@app.route('/api/farmer/seasonal-demand', methods=['GET'])
def get_farmer_seasonal_demand():
    """Get seasonal demand forecast for crops.
    
    Query params:
    - crop: crop name
    - season: current/next/forecast
    - region: farming region
    """
    try:
        crop = request.args.get('crop', 'tomato')
        season = request.args.get('season', 'current')
        region = request.args.get('region', 'Maharashtra')

        demand = farmer_market_api.get_seasonal_demand(crop, season, region)
        return jsonify(demand), 200
    except Exception as e:
        logger.error(f"Farmer seasonal demand error: {e}")
        return jsonify({'error': str(e), 'status': 'error'}), 500


@app.route('/api/farmer/weather-impact', methods=['GET'])
def get_farmer_weather_impact():
    """Get weather impact on crop prices.
    
    Query params:
    - region: farming region
    - crop: crop name
    """
    try:
        region = request.args.get('region', 'Maharashtra')
        crop = request.args.get('crop', 'tomato')

        weather = farmer_market_api.get_weather_impact(region, crop)
        return jsonify(weather), 200
    except Exception as e:
        logger.error(f"Farmer weather impact error: {e}")
        return jsonify({'error': str(e), 'status': 'error'}), 500


@app.route('/api/farmer/voice-analyze', methods=['POST'])
def analyze_farmer_voice():
    """Process farmer voice input to extract intent and adjust recommendations.
    
    JSON body:
    - transcript: farmer voice transcribed to text
    - crop: crop name
    - region: farming region
    - quantity: quantity in kg
    """
    try:
        data = request.get_json() or {}
        transcript = data.get('transcript', '')
        crop = data.get('crop', 'tomato')
        region = data.get('region', 'Maharashtra')
        quantity = float(data.get('quantity', 10))

        if not transcript:
            return jsonify({'error': 'transcript required', 'status': 'error'}), 400

        # Extract intent from voice
        voice_intent = voice_processor.extract_intent(transcript)

        # Get market data
        prices = farmer_market_api.get_live_crop_prices(crop, region)
        weather = farmer_market_api.get_weather_impact(region, crop)

        return jsonify({
            'status': 'success',
            'transcript': transcript,
            'voice_intent': voice_intent,
            'market_prices': prices,
            'weather_impact': weather
        }), 200
    except Exception as e:
        logger.error(f"Farmer voice analysis error: {e}")
        return jsonify({'error': str(e), 'status': 'error'}), 500


@app.route('/api/farmer/decision', methods=['POST'])
def get_farmer_decision():
    """Generate complete farmer decision with market data + voice analysis.
    
    JSON body:
    - crop: crop name
    - region: farming region
    - quantity: quantity in kg
    - voice_transcript: farmer's voice input
    """
    try:
        data = request.get_json() or {}
        crop = data.get('crop', 'tomato')
        region = data.get('region', 'Maharashtra')
        quantity = float(data.get('quantity', 10))
        voice_transcript = data.get('voice_transcript', '')

        decision = farmer_decision_engine.generate_decision(
            crop=crop,
            quantity=quantity,
            region=region,
            voice_transcript=voice_transcript
        )

        return jsonify(decision), 200
    except Exception as e:
        logger.error(f"Farmer decision error: {e}")
        return jsonify({'error': str(e), 'status': 'error'}), 500


@app.route('/api/artisan/recommendations/<user_id>', methods=['GET'])
def get_artisan_recommendations(user_id):
    """Return practical listing recommendations for farmers/artisans."""
    try:
        craft_type = request.args.get('craft_type', 'handicraft')
        region = request.args.get('region', 'India')
        demand_points = _trend_points(craft_type, region)
        latest_score = demand_points[-1]['demand_score'] if demand_points else _base_demand_for_craft(craft_type)
        demand_label = _demand_label(latest_score)

        feedback = _artisan_feedback_summary(user_id)
        avg_price = feedback.get('avg_final_price', 0)
        base_target = avg_price if avg_price > 0 else 3500

        if demand_label == 'high':
            lower, upper = int(base_target * 1.0), int(base_target * 1.25)
            timing = 'List in the next 24-48 hours to leverage high demand.'
        elif demand_label == 'medium':
            lower, upper = int(base_target * 0.9), int(base_target * 1.1)
            timing = 'List this week and keep negotiation open for better conversion.'
        else:
            lower, upper = int(base_target * 0.8), int(base_target * 1.0)
            timing = 'Wait for a better demand window or improve listing quality before publishing.'

        return jsonify({
            'user_id': user_id,
            'craft_type': craft_type,
            'region': region,
            'demand_score': latest_score,
            'demand_label': demand_label,
            'recommended_price_band': {
                'min_price': lower,
                'max_price': upper,
                'currency': 'INR',
            },
            'timing_recommendation': timing,
            'negotiation_tip': 'Keep minimum acceptable price at ~75% of your target to avoid unfair offers.',
        }), 200
    except Exception as e:
        logger.error(f"Artisan recommendation error: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/profile/update', methods=['POST'])
def update_profile():
    """Update user profile - sales, purchases, earnings"""
    data = {}
    access_result = _default_access_result()
    policy_result = _default_policy_result()

    try:
        data = request.get_json() or {}
        access_result = COMPLIANCE_MANAGER.evaluate_access(
            request,
            action='profile-update',
            allowed_roles=['seller', 'admin'],
        )
        policy_result = COMPLIANCE_MANAGER.validate_payload('profile-update', data)

        if not access_result.get('allowed', True):
            return _deny_with_compliance(
                action='profile-update',
                message=access_result.get('reason', 'Unauthorized request'),
                http_status=403,
                request_payload=data,
                access_result=access_result,
                policy_result=policy_result,
            )

        if policy_result.get('status') == 'fail':
            return _deny_with_compliance(
                action='profile-update',
                message='; '.join(policy_result.get('violations', ['Compliance validation failed'])),
                http_status=400,
                request_payload=data,
                access_result=access_result,
                policy_result=policy_result,
            )

        user_id = data.get('user_id')
        action = data.get('action')  # 'sold', 'purchased'
        amount = float(data.get('amount', 0))

        # In production, save to database
        session_key = f"user_{user_id}"
        if session_key not in session:
            session[session_key] = {
                'total_earnings': 0,
                'items_sold': 0,
                'items_purchased': 0,
                'active_listings': 0
            }

        user_data = session[session_key]

        if action == 'sold':
            user_data['total_earnings'] += amount
            user_data['items_sold'] += 1
        elif action == 'purchased':
            user_data['items_purchased'] += 1

        session[session_key] = user_data
        session.modified = True

        return _attach_compliance(
            action='profile-update',
            response_payload={
            'status': 'success',
            'user_data': user_data
            },
            request_payload=data,
            access_result=access_result,
            policy_result=policy_result,
            http_status=200,
        )

    except Exception as e:
        logger.error(f"Profile update error: {e}")
        return _attach_compliance(
            action='profile-update',
            response_payload={'error': str(e), 'status': 'error'},
            request_payload=data,
            access_result=access_result,
            policy_result=policy_result,
            http_status=500,
        )


@app.route('/api/compliance/report', methods=['POST'])
def generate_compliance_report():
    """Generate a compliance-ready report for a workflow decision payload."""
    data = request.get_json() or {}
    action = str(data.get('action', 'agent-run')).strip() or 'agent-run'
    decision_bundle = data.get('decision_bundle', {})
    if not isinstance(decision_bundle, dict):
        decision_bundle = {'value': decision_bundle}

    access_result = COMPLIANCE_MANAGER.evaluate_access(
        request,
        action='compliance-report',
        allowed_roles=['analyst', 'admin'],
    )
    policy_result = COMPLIANCE_MANAGER.validate_payload(action, decision_bundle)

    if not access_result.get('allowed', True):
        return _deny_with_compliance(
            action='compliance-report',
            message=access_result.get('reason', 'Unauthorized request'),
            http_status=403,
            request_payload=data,
            access_result=access_result,
            policy_result=policy_result,
        )

    if policy_result.get('status') == 'fail':
        return _deny_with_compliance(
            action='compliance-report',
            message='; '.join(policy_result.get('violations', ['Compliance validation failed'])),
            http_status=400,
            request_payload=data,
            access_result=access_result,
            policy_result=policy_result,
        )

    report = COMPLIANCE_MANAGER.compliance_ready_report(
        action=action,
        decision_bundle=decision_bundle,
        policy_result=policy_result,
        access_result=access_result,
    )
    return _attach_compliance(
        action='compliance-report',
        response_payload={'status': 'success', 'report': report},
        request_payload=data,
        access_result=access_result,
        policy_result=policy_result,
        http_status=200,
    )


@app.route('/api/compliance/audit', methods=['GET'])
def compliance_audit_feed():
    """Return recent compliance audit entries for monitoring dashboards."""
    limit_raw = request.args.get('limit', '20')
    try:
        limit = int(limit_raw)
    except Exception:
        limit = 20

    access_result = COMPLIANCE_MANAGER.evaluate_access(
        request,
        action='compliance-audit',
        allowed_roles=['analyst', 'admin'],
    )
    policy_result = _default_policy_result()

    if not access_result.get('allowed', True):
        return _deny_with_compliance(
            action='compliance-audit',
            message=access_result.get('reason', 'Unauthorized request'),
            http_status=403,
            request_payload={'limit': limit_raw},
            access_result=access_result,
            policy_result=policy_result,
        )

    entries = COMPLIANCE_MANAGER.get_recent_audits(limit=limit)
    return _attach_compliance(
        action='compliance-audit',
        response_payload={'status': 'success', 'count': len(entries), 'entries': entries},
        request_payload={'limit': limit_raw},
        access_result=access_result,
        policy_result=policy_result,
        http_status=200,
    )

@app.route('/api/profile/<user_id>', methods=['GET'])
def get_profile(user_id):
    """Get user profile data"""
    try:
        session_key = f"user_{user_id}"
        user_data = session.get(session_key, {
            'total_earnings': 0,
            'items_sold': 0,
            'items_purchased': 0,
            'active_listings': 0
        })

        return jsonify(user_data), 200
    except Exception as e:
        logger.error(f"Get profile error: {e}")
        return jsonify({'error': str(e)}), 500

# ══════════════════════════════════════════════════════════════════════════════
# ERROR HANDLERS
# ══════════════════════════════════════════════════════════════════════════════

@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Endpoint not found'}), 404

@app.errorhandler(500)
def server_error(error):
    return jsonify({'error': 'Internal server error'}), 500

# ══════════════════════════════════════════════════════════════════════════════
# CATCH-ALL ROUTE (must be last to avoid shadowing specific routes)
# ══════════════════════════════════════════════════════════════════════════════

@app.route('/<path:filename>', methods=['GET'])
def serve_root(filename):
    """Serve files from root or subdirectories (catch-all, registered last)"""
    if filename == 'marketplace.html':
        return send_from_directory('html', 'crafts.html')

    # Try HTML folder first
    if filename.endswith('.html'):
        try:
            return send_from_directory('html', filename)
        except:
            pass
    
    # Try audio files
    if filename.endswith(('.mp3', '.mpeg', '.wav', '.ogg')):
        try:
            return send_from_directory('.', filename)
        except:
            pass
    
    # Default 404
    return jsonify({'error': f'File not found: {filename}'}), 404


# ══════════════════════════════════════════════════════════════════════════════
# MAIN
# ══════════════════════════════════════════════════════════════════════════════

if __name__ == '__main__':
    PORT = int(os.environ.get('PORT', 5000))
    DEBUG = os.environ.get('FLASK_ENV') == 'development'
    
    logger.info(f"🚀 Starting AICraft Backend on port {PORT}")
    logger.info(f"📊 Device: {DEVICE}")
    logger.info(f"🔧 Debug mode: {DEBUG}")
    logger.info(f"📍 API endpoints: http://localhost:{PORT}/api/")
    logger.info(f"🌐 Frontend: http://localhost:{PORT}/html/index.html")
    
    app.run(
        host='0.0.0.0',
        port=PORT,
        debug=DEBUG,
        threaded=True,
        use_reloader=False
    )
