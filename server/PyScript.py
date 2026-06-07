import requests
import time
from datetime import datetime

# Configuration
SECURE_ENDPOINT =     "https://8002-dep-01kdav7jmzvh1pcqebve3s2g1g-d.cloudspaces.litng.ai/health"
PUBLIC_ENDPOINTS = [
    "https://8000-01kcc5enkzyvp24vk4a1n3bgyx.cloudspaces.litng.ai/health",
    "https://8080-01kcprvq408trz7ja0fw2hhegz.cloudspaces.litng.ai/health",
    "https://8100-01kdd7ptgztpn59x4c74cn0m24.cloudspaces.litng.ai/health",
    "https://8080-01kcppyv28wy0kwgtmvzz2crpm.cloudspaces.litng.ai/health",
    "https://8080-01kd8hkx749npc9k2x4sqgjc1h.cloudspaces.litng.ai/health",
    "https://8000-01kcv84av3fe2eda2jmyk2xngr.cloudspaces.litng.ai/health"
]
INTERVAL = 240  # 4 minutes in seconds
API_KEY = "02f53828-43d3-459f-92a8-7a6f0a7709d7"
def poke_endpoints():
    now = datetime.now().strftime('%H:%M:%S')
    
    # 1. Handle the protected endpoint
    try:
        # Most APIs expect "Authorization: Bearer <key>" or "X-Api-Key: <key>"
        headers = {"X-Api-Key": API_KEY} 
        res = requests.get(SECURE_ENDPOINT, headers=headers, timeout=10)
        print(f"[{now}] Protected ({res.status_code}): {SECURE_ENDPOINT}")
    except Exception as e:
        print(f"[{now}] Protected Error: {e}")

    # 2. Handle the public endpoints
    for url in PUBLIC_ENDPOINTS:
        try:
            res = requests.get(url, timeout=10)
            print(f"[{now}] Public ({res.status_code}): {url}")
        except Exception as e:
            print(f"[{now}] Public Error for {url}: {e}")

if __name__ == "__main__":
    print(f"Heartbeat active. Pinging every {INTERVAL/60} minutes...")
    while True:
        poke_endpoints()
        time.sleep(INTERVAL)