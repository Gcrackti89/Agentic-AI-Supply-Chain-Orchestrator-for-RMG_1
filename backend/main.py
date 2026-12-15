from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import asyncio
import random
import time
import hashlib
import json

app = FastAPI(title="Agentic AI Supply Chain Orchestrator for RMG")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global Simulation State
STATE = {
    "digital_twin": [
        {"id": 1, "name": "Line 1 - Cutting", "status": "Running", "efficiency": 89, "temp": 36, "speed": 95, "error_rate": 0.8, "vibration": 2.4},
        {"id": 2, "name": "Line 2 - Sewing A", "status": "Running", "efficiency": 92, "temp": 38, "speed": 100, "error_rate": 1.1, "vibration": 3.1},
        {"id": 3, "name": "Line 3 - Sewing B", "status": "Running", "efficiency": 74, "temp": 46, "speed": 80, "error_rate": 4.2, "vibration": 7.8},
        {"id": 4, "name": "Line 4 - Finishing", "status": "Running", "efficiency": 95, "temp": 35, "speed": 105, "error_rate": 0.5, "vibration": 2.0},
        {"id": 5, "name": "Line 5 - Packaging", "status": "Running", "efficiency": 91, "temp": 34, "speed": 98, "error_rate": 0.7, "vibration": 2.2},
    ],
    "blockchain": [
        {
            "index": 0,
            "timestamp": "10:00",
            "event": "Genesis Block",
            "details": "RMG Orchestrator Ledger Initialized",
            "hash": "00008fa9e2a843efc",
            "prev_hash": "0"
        }
    ],
    "negotiation": {
        "status": "Idle", # Idle, Negotiating, Completed
        "item": "Premium Cotton Fabric",
        "current_bid": 224,
        "logs": [
            "Target price set by manager: 205 BDT/meter",
            "Supplier A opening offer: 232 BDT/meter",
        ]
    },
    "carbon": {
        "total_co2": 1840, # kg CO2
        "reduction_rate": 12.4, # %
        "intensity": 2.1, # kg CO2 per garment
        "energy_mix": {"solar": 35, "grid": 65}
    },
    "predictive_maintenance": [
        {"line_id": 3, "anomaly": "High Vibration & Temperature detected", "rul": 38, "recommended": "Replace belt & lubricate bearings"}
    ],
    "smart_contracts": [
        {"id": "SC-9912", "party": "Fabric Co", "terms": "Quality > 95%, On-time Delivery", "payout": "4,250 USD", "status": "Pending Verification"}
    ],
    "rl_optimization": {
        "reward_history": [10, 25, 42, 60, 85, 95, 110, 118, 125, 128],
        "optimal_action": "Rerouted Shipment from Port Dhaka to Chittagong to minimize congestion delay",
        "efficiency_gain": 6.8
    },
    "federated_learning": [
        {"node": "Dhaka Factory", "status": "Active", "weights_sent": True, "local_accuracy": 92.4},
        {"node": "Chittagong Factory", "status": "Active", "weights_sent": True, "local_accuracy": 91.1},
        {"node": "Gazipur Factory", "status": "Active", "weights_sent": False, "local_accuracy": 89.8},
    ],
    "activities": [
        {
            "id": 1,
            "agent": "Procurement Agent",
            "action": "Prepared a 5,000 m cotton purchase order for Supplier X — awaiting approval",
            "reason": "Forecast suggests a 4–6% price rise in the next 2 weeks (confidence 81%)",
            "type": "success",
            "time": "Just now"
        },
        {
            "id": 2,
            "agent": "Production Agent",
            "action": "Reduced machine speed on Line 3 by 20%",
            "reason": "Detected quality anomaly in fabric",
            "type": "warning",
            "time": "1 min ago"
        }
    ],
    "approvals": [
        {
            "id": 101,
            "agent": "Procurement Agent",
            "title": "High-Value Material Order",
            "description": "Approve an $18,400 cotton order from Supplier Z? Cost is above the BDT 50,000 approval limit. Confidence 88%: stock covers only 6 production days.",
            "impact": "High"
        },
        {
            "id": 102,
            "agent": "Production Agent",
            "title": "Slow Line 3 and Inspect",
            "description": "Line 3 defect rate is 4.2%, above the 3% limit, with high vibration. Confidence 91%. Slowing the line may delay order #ORD-8842 by about 2 hours.",
            "impact": "Critical"
        }
    ],
    "metrics": {
        "ordersProcessed": 128,
        "costSaved": 184500,
        "agentsActive": 6
    }
}

# Helper function to add a block to the mock blockchain
def add_blockchain_block(event: str, details: str):
    prev_block = STATE["blockchain"][-1]
    index = len(STATE["blockchain"])
    timestamp = time.strftime("%H:%M:%S")
    payload = f"{index}{timestamp}{event}{details}{prev_block['hash']}"
    block_hash = hashlib.sha256(payload.encode()).hexdigest()[:16]
    block = {
        "index": index,
        "timestamp": timestamp,
        "event": event,
        "details": details,
        "hash": f"0000{block_hash}",
        "prev_hash": prev_block["hash"]
    }
    STATE["blockchain"].append(block)
    if len(STATE["blockchain"]) > 10:
        STATE["blockchain"].pop(1) # Keep last 10 + genesis

class CommandRequest(BaseModel):
    text: str

@app.get("/")
def read_root():
    return {"message": "Agentic AI Supply Chain Orchestrator Backend is running"}


class ApprovalRequest(BaseModel):
    agent: str
    title: str
    description: str
    estimated_cost_bdt: float = 0

@app.get("/api/state")
def read_state():
    """Current pilot state, used by the MCP server and other clients."""
    return STATE

@app.post("/api/approvals")
def create_approval(req: ApprovalRequest):
    """Create a pending human approval. Used by the MCP propose_action
    tool: agents may propose, but only a human can approve or reject."""
    risky = (
        req.estimated_cost_bdt > 50000
        or "halt" in req.title.lower()
        or "stop" in req.title.lower()
        or "quarantine" in req.title.lower()
    )
    approval = {
        "id": int(time.time() * 1000) % 100000000,
        "agent": req.agent,
        "title": req.title,
        "description": req.description,
        "impact": "High" if risky else "Medium",
    }
    STATE["approvals"].insert(0, approval)
    if len(STATE["approvals"]) > 5:
        STATE["approvals"].pop()
    STATE["activities"].insert(0, {
        "id": int(time.time()),
        "agent": req.agent,
        "action": f"Proposed via MCP: {req.title}",
        "reason": "Waiting for human approval in the Action Center",
        "type": "warning",
        "time": "Just now",
    })
    return {
        "status": "pending_human_approval",
        "requires_human_approval": True,
        "approval_limit_bdt": 50000,
        "approval": approval,
    }

@app.post("/api/command")
def handle_command(cmd: CommandRequest):
    text = cmd.text.lower().strip()
    
    # Simple NLP Router
    if "halt line" in text or "stop line" in text:
        # Extract line number
        try:
            line_id = int([word for word in text.split() if word.isdigit()][0])
            for line in STATE["digital_twin"]:
                if line["id"] == line_id:
                    line["status"] = "Halted"
                    line["speed"] = 0
                    line["efficiency"] = 0
                    add_blockchain_block(
                        f"Line {line_id} Halted",
                        f"Manual command received to stop production on Line {line_id}."
                    )
                    # Add activity
                    new_act = {
                        "id": int(time.time()),
                        "agent": "Command Center",
                        "action": f"Halted Line {line_id} successfully via NLP",
                        "reason": "Manual operator override command",
                        "type": "alert",
                        "time": "Just now"
                    }
                    STATE["activities"].insert(0, new_act)
                    return {"response": f"Line {line_id} has been halted successfully. The status is updated in the Digital Twin."}
            return {"response": f"Line {line_id} not found."}
        except:
            return {"response": "Please specify the Line number, e.g. 'halt line 3'."}

    elif "start line" in text or "resume line" in text or "run line" in text:
        try:
            line_id = int([word for word in text.split() if word.isdigit()][0])
            for line in STATE["digital_twin"]:
                if line["id"] == line_id:
                    line["status"] = "Running"
                    line["speed"] = 100
                    line["efficiency"] = 90
                    add_blockchain_block(
                        f"Line {line_id} Resumed",
                        f"Manual command received to run production on Line {line_id}."
                    )
                    # Add activity
                    new_act = {
                        "id": int(time.time()),
                        "agent": "Command Center",
                        "action": f"Resumed Line {line_id} production",
                        "reason": "Manual operator override command",
                        "type": "success",
                        "time": "Just now"
                    }
                    STATE["activities"].insert(0, new_act)
                    return {"response": f"Line {line_id} is now Running."}
            return {"response": f"Line {line_id} not found."}
        except:
            return {"response": "Please specify the Line number, e.g. 'start line 3'."}

    elif "negotiate" in text:
        STATE["negotiation"] = {
            "status": "Negotiating",
            "item": "Premium Cotton Fabric" if "cotton" in text or "fabric" not in text else "Premium Silk Fabric",
            "current_bid": 228,
            "logs": [
                "AI Agent requested supply bids for order...",
                "Supplier A offered 232 BDT/meter",
                "Supplier B offered 229 BDT/meter",
                "AI Agent countering with 218 BDT/meter (target 205)..."
            ]
        }
        return {"response": "Negotiation initiated! You can view the live progress in the AI Agents tab."}

    elif "maintenance" in text:
        # Schedule maintenance
        for line in STATE["digital_twin"]:
            if line["id"] == 3:
                line["status"] = "Maintenance"
                line["temp"] = 37
                line["vibration"] = 2.8
                # Clear predictive maintenance warning
                STATE["predictive_maintenance"] = []
                add_blockchain_block(
                    "Maintenance Executed",
                    "Completed scheduled preventative maintenance on Line 3."
                )
                return {"response": "Preventative maintenance completed on Line 3. Temperature & vibration levels normalized."}
        return {"response": "No maintenance required."}

    elif "optimize" in text or "reinforcement" in text or "rl" in text:
        STATE["rl_optimization"]["reward_history"].append(random.randint(130, 145))
        STATE["rl_optimization"]["efficiency_gain"] = round(STATE["rl_optimization"]["efficiency_gain"] + 1.2, 1)
        return {"response": "RL Policy optimized! Grid efficiency updated."}

    elif "sync" in text or "federated" in text:
        for node in STATE["federated_learning"]:
            node["weights_sent"] = True
            node["local_accuracy"] = round(node["local_accuracy"] + random.uniform(0.1, 0.5), 1)
        add_blockchain_block("Federated Sync Complete", "Aggregated weights from Dhaka, Chittagong, and Gazipur nodes.")
        return {"response": "Federated Learning weights aggregated. Global model accuracy optimized."}

    elif "contract" in text or "smart" in text:
        contract = STATE["smart_contracts"][0]
        contract["status"] = "Released Payout ($4,250 USD)"
        add_blockchain_block(
            "Smart Contract Executed",
            "Released payout to Fabric Co. (Conditions met: Quality 96.5%, Delivered on time)"
        )
        return {"response": "Smart contract conditions checked. Payment released to Fabric Co."}

    else:
        # General Help/Conversation Response
        return {"response": "I didn't quite catch that. Try commands like: 'halt line 3', 'start line 3', 'negotiate cotton', 'schedule maintenance', 'trigger smart contract', or 'sync federated learning'."}

@app.websocket("/ws/activities")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    try:
        # Send initial payload
        initial_payload = {
            "type": "init",
            "activities": STATE["activities"],
            "chartData": [{"time": f"10:0{i}", "price": random.randint(194, 214), "efficiency": random.randint(82, 93)} for i in range(10)],
            "agentsHealth": [
                {"name": "Procurement Agent", "status": "Online", "cpu": 45, "confidence": 92},
                {"name": "Production Agent", "status": "Online", "cpu": 68, "confidence": 88},
                {"name": "Logistics Agent", "status": "Online", "cpu": 32, "confidence": 95},
                {"name": "Quality Agent", "status": "Online", "cpu": 81, "confidence": 89},
                {"name": "Negotiation Agent", "status": "Online", "cpu": 28, "confidence": 90},
                {"name": "Sustainability Agent", "status": "Online", "cpu": 22, "confidence": 87},
            ],
            "digital_twin": STATE["digital_twin"],
            "blockchain": STATE["blockchain"],
            "negotiation": STATE["negotiation"],
            "carbon": STATE["carbon"],
            "predictive_maintenance": STATE["predictive_maintenance"],
            "smart_contracts": STATE["smart_contracts"],
            "rl_optimization": STATE["rl_optimization"],
            "federated_learning": STATE["federated_learning"],
            "approvals": STATE["approvals"],
            "metrics": STATE["metrics"]
        }
        await websocket.send_json(initial_payload)
        
        counter = 10
        approval_counter = 103
        chart_time = 10
        
        while True:
            await asyncio.sleep(6)
            
            # Periodically fluctuate digital twin metrics for lines that are running
            for line in STATE["digital_twin"]:
                if line["status"] == "Running":
                    line["temp"] = max(30, min(52, line["temp"] + random.choice([-1, 0, 0, 1])))
                    line["vibration"] = round(max(1.5, min(9.5, line["vibration"] + random.choice([-0.3, -0.1, 0, 0.1, 0.3]))), 1)
                    line["efficiency"] = max(60, min(100, line["efficiency"] + random.choice([-1, 0, 1])))
                    
                    # Check for anomalies on Line 3 to feed predictive maintenance demo
                    if line["id"] == 3 and line["temp"] > 44 and not STATE["predictive_maintenance"]:
                        STATE["predictive_maintenance"].append({
                            "line_id": 3,
                            "anomaly": "High Vibration & Temperature detected",
                            "rul": round(random.uniform(24, 48), 1),
                            "recommended": "Replace belt & lubricate bearings"
                        })
            
            # Carbon updates
            STATE["carbon"]["total_co2"] += random.randint(1, 3)
            
            # Live negotiation simulation
            if STATE["negotiation"]["status"] == "Negotiating":
                cur_bid = STATE["negotiation"]["current_bid"]
                if cur_bid > 212:
                    new_bid = cur_bid - random.randint(3, 6)
                    STATE["negotiation"]["current_bid"] = new_bid
                    STATE["negotiation"]["logs"].append(f"Supplier countered: {new_bid} BDT/meter")
                    STATE["negotiation"]["logs"].append(f"AI Agent proposed: {new_bid - 5} BDT/meter")
                else:
                    STATE["negotiation"]["status"] = "Completed"
                    STATE["negotiation"]["logs"].append("Agreement reached at 212 BDT/meter (target was 205)!")
                    add_blockchain_block("Negotiation Completed", "Agreed on 212 BDT/meter with Supplier B; manager approval recorded.")
            
            # Send periodic activity or approval
            payload = {
                "type": "update",
                "digital_twin": STATE["digital_twin"],
                "blockchain": STATE["blockchain"],
                "negotiation": STATE["negotiation"],
                "carbon": STATE["carbon"],
                "predictive_maintenance": STATE["predictive_maintenance"],
                "smart_contracts": STATE["smart_contracts"],
                "rl_optimization": STATE["rl_optimization"],
                "federated_learning": STATE["federated_learning"]
            }
            
            # 1 in 3 chance of new activity event
            if random.random() < 0.4:
                # Randomly fluctuate health
                payload["agentsHealth"] = [
                    {"name": "Procurement Agent", "status": "Online", "cpu": random.randint(30, 70), "confidence": random.randint(85, 98)},
                    {"name": "Production Agent", "status": "Online", "cpu": random.randint(50, 90), "confidence": random.randint(80, 95)},
                    {"name": "Logistics Agent", "status": "Online", "cpu": random.randint(20, 60), "confidence": random.randint(90, 99)},
                    {"name": "Quality Agent", "status": "Online", "cpu": random.randint(60, 95), "confidence": random.randint(85, 96)},
                    {"name": "Negotiation Agent", "status": "Online", "cpu": random.randint(18, 45), "confidence": random.randint(84, 94)},
                    {"name": "Sustainability Agent", "status": "Online", "cpu": random.randint(15, 40), "confidence": random.randint(82, 93)},
                ]
                
                # Predict new chart data point
                chart_time += 1
                new_chart_point = {
                    "time": f"10:{chart_time if chart_time > 9 else f'0{chart_time}'}",
                    "price": random.randint(192, 218),
                    "efficiency": random.randint(70, 98)
                }
                payload["chartData"] = new_chart_point
                
                # Mock activity
                templates = [
                    {
                        "agent": "Procurement Agent",
                        "action": "Updated raw materials inventory projection based on weather forecasts",
                        "reason": "Monsoon patterns in region",
                        "type": "success"
                    },
                    {
                        "agent": "Logistics Agent",
                        "action": "Pre-booked storage space in Chittagong warehouse",
                        "reason": "Avoid port backlog spikes",
                        "type": "success"
                    },
                    {
                        "agent": "Production Agent",
                        "action": "Adjusted heating speed on Line 1 oven",
                        "reason": "Optimize thread curing time",
                        "type": "success"
                    }
                ]
                last_action = STATE["activities"][0]["action"] if STATE["activities"] else ""
                choices = [t for t in templates if t["action"] != last_action] or templates
                act = random.choice(choices)
                new_act = {**act, "id": counter, "time": "Just now"}
                STATE["activities"].insert(0, new_act)
                if len(STATE["activities"]) > 10:
                    STATE["activities"].pop()
                payload["activity"] = new_act
                counter += 1
            
            # Occasionally generate a new approval with unique ID
            if random.random() < 0.08 and len(STATE["approvals"]) < 3:
                approval_template = random.choice([
                    {
                        "agent": "Logistics Agent",
                        "title": "Expedited Shipping Request",
                        "description": "Approve $8,500 air freight for urgent order #ORD-8842? (AI Confidence: 87% due to customer escalation)",
                        "impact": "Medium"
                    },
                    {
                        "agent": "Quality Agent",
                        "title": "Raw Material Quarantine",
                        "description": "Quarantine incoming fabric lot #FL-2947? (AI Confidence: 93% - detected chemical contamination risk)",
                        "impact": "High"
                    }
                ])
                new_approval = {**approval_template, "id": approval_counter}
                approval_counter += 1
                STATE["approvals"].insert(0, new_approval)
                if len(STATE["approvals"]) > 5:
                    STATE["approvals"].pop()
                payload["approval"] = new_approval
            
            # Update metrics
            STATE["metrics"]["ordersProcessed"] += random.choice([0, 0, 0, 1])
            STATE["metrics"]["costSaved"] += random.choice([0, 0, 120, 250, 450])
            STATE["metrics"]["agentsActive"] = 6
            payload["metrics"] = STATE["metrics"]

            
            await websocket.send_json(payload)
            
    except WebSocketDisconnect:
        print("Client disconnected")
