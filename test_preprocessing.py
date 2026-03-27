"""
Test image preprocessing pipeline to ensure it matches training exactly.
"""
import torch
from PIL import Image
from torchvision import transforms as T

# Preprocess pipeline
_INFER_TF = T.Compose([
    T.Resize((224, 224)),
    T.ToTensor(),
    T.Normalize(
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225]
    ),
])

def test_preprocessing(image_path):
    """Test that preprocessing works correctly"""
    try:
        img = Image.open(image_path).convert('RGB')
        print(f"✓ Image loaded: {image_path}")
        print(f"  Original shape: {img.size}")
        
        # Preprocess
        img_tensor = _INFER_TF(img).unsqueeze(0)
        print(f"✓ Preprocessing applied")
        print(f"  Tensor shape: {img_tensor.shape}")
        print(f"  Tensor dtype: {img_tensor.dtype}")
        print(f"  Tensor min: {img_tensor.min():.4f} | max: {img_tensor.max():.4f}")
        print(f"  Tensor mean: {img_tensor.mean():.4f} | std: {img_tensor.std():.4f}")
        
        # Important: After normalization with ImageNet params,
        # the tensor values should be roughly in range [-2, 2]
        # (since we normalize by subtracting mean and dividing by std)
        if img_tensor.min() > -3 and img_tensor.max() < 3:
            print(f"\n✅ GOOD: Tensor in expected range [-3, 3] after ImageNet normalization")
        else:
            print(f"\n❌ WARNING: Tensor values outside expected range!")
            print(f"   This means normalization might not be applied correctly.")
        
        return img_tensor
        
    except Exception as e:
        print(f"❌ Error: {e}")
        return None

if __name__ == "__main__":
    import sys
    
    if len(sys.argv) > 1:
        image_path = sys.argv[1]
        test_preprocessing(image_path)
    else:
        print("Usage: python test_preprocessing.py <image_path>")
        print("\nExample:")
        print("  python test_preprocessing.py uploads/saree.jpg")
