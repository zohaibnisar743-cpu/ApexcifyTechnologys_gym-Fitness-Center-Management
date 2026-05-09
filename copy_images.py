import shutil
import os

images = [
    r"C:\Users\madee\.gemini\antigravity\brain\bc656388-aa79-4af5-8c12-35dda0b85ce8\whey_protein_1778001990753.png",
    r"C:\Users\madee\.gemini\antigravity\brain\bc656388-aa79-4af5-8c12-35dda0b85ce8\pre_workout_1778002007544.png",
    r"C:\Users\madee\.gemini\antigravity\brain\bc656388-aa79-4af5-8c12-35dda0b85ce8\bcaa_recovery_1778002032095.png",
    r"C:\Users\madee\.gemini\antigravity\brain\bc656388-aa79-4af5-8c12-35dda0b85ce8\gym_shaker_1778006562240.png"
]

dest_dir = r"c:\Users\madee\Desktop\ApexcifyTechnologys_gym&Fitness Center Management\images"
os.makedirs(dest_dir, exist_ok=True)

for i, img in enumerate(images):
    dest = os.path.join(dest_dir, f"shop_{i+1}.png")
    try:
        shutil.copy(img, dest)
        print(f"Copied shop_{i+1}.png successfully!")
    except Exception as e:
        print(f"Failed to copy {img}: {e}")
