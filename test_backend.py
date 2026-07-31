import urllib.request
import json

# Test root endpoint
try:
    resp = urllib.request.urlopen("http://localhost:8000/")
    print("Root endpoint:", resp.read().decode())
except Exception as e:
    print("Root endpoint error:", e)

# Test command endpoint
try:
    data = json.dumps({"text": "halt line 3"}).encode()
    req = urllib.request.Request(
        "http://localhost:8000/api/command",
        data=data,
        headers={"Content-Type": "application/json"},
    )
    resp = urllib.request.urlopen(req)
    print("Command endpoint:", resp.read().decode())
except Exception as e:
    print("Command endpoint error:", e)
