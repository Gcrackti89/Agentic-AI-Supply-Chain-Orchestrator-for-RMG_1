"""MCP server for the Agentic AI Supply Chain Orchestrator for RMG (pilot).

Exposes the pilot factory state to MCP clients (for example Claude or any
MCP-compatible agent host) over stdio, using the official MCP Python SDK.

Safety design:
- Read tools only return pilot/sample state from the running backend.
- The only write tool, ``propose_action``, can never execute a costly or
  risky action. It creates a pending approval for a human to decide.
  Actions estimated above BDT 50,000, stopping a line, or quarantining
  fabric always require human approval.

Run the backend first, then this server:
    python -m uvicorn backend.main:app --port 8000
    python -m backend.mcp_server
"""

import os

import httpx
from mcp.server.fastmcp import FastMCP

BACKEND_URL = os.environ.get("RMG_BACKEND_URL", "http://localhost:8000")
APPROVAL_LIMIT_BDT = 50_000

mcp = FastMCP("rmg-supply-chain-orchestrator")


def _get_state() -> dict:
    try:
        response = httpx.get(f"{BACKEND_URL}/api/state", timeout=5)
        response.raise_for_status()
        return response.json()
    except httpx.HTTPError as exc:
        raise RuntimeError(
            f"Pilot backend is not reachable at {BACKEND_URL}. "
            "Start it with: python -m uvicorn backend.main:app --port 8000"
        ) from exc


@mcp.tool()
def get_factory_status() -> dict:
    """Return a summary of the pilot factory: metrics, line states,
    pending approvals, carbon estimate and negotiation status.
    Data is clearly labelled sample/pilot data."""
    state = _get_state()
    return {
        "data_label": "Pilot simulation with sample factory data",
        "metrics": state["metrics"],
        "lines": [
            {
                "id": line["id"],
                "name": line["name"],
                "status": line["status"],
                "efficiency": line["efficiency"],
                "error_rate": line["error_rate"],
            }
            for line in state["digital_twin"]
        ],
        "pending_approvals": len(state["approvals"]),
        "carbon": state["carbon"],
        "negotiation": {
            "status": state["negotiation"]["status"],
            "item": state["negotiation"]["item"],
            "current_bid_bdt_per_meter": state["negotiation"]["current_bid"],
        },
    }


@mcp.tool()
def get_line_status(line_id: int) -> dict:
    """Return detailed status for one production line (1-5):
    efficiency, temperature, vibration, speed and error rate."""
    state = _get_state()
    for line in state["digital_twin"]:
        if line["id"] == line_id:
            return {"data_label": "Pilot simulation with sample factory data", **line}
    raise ValueError(f"Line {line_id} not found. Valid line ids are 1 to 5.")


@mcp.tool()
def list_pending_approvals() -> list[dict]:
    """List agent proposals waiting for a human decision, with the
    cost, confidence and reason recorded for each proposal."""
    return _get_state()["approvals"]


@mcp.tool()
def get_carbon_summary() -> dict:
    """Return the estimated carbon summary: CO2 today, reduction rate,
    solar/grid energy mix and intensity per garment."""
    return {
        "data_label": "Estimated from sample pilot data",
        **_get_state()["carbon"],
    }


@mcp.tool()
def propose_action(
    agent: str,
    title: str,
    description: str,
    estimated_cost_bdt: float = 0,
) -> dict:
    """Propose an action for human approval. This tool never executes
    the action. It adds a pending approval to the dashboard Action
    Center, where a human must approve or reject it. Any action over
    BDT 50,000, stopping a line, or quarantining fabric always
    requires human approval."""
    payload = {
        "agent": agent,
        "title": title,
        "description": description,
        "estimated_cost_bdt": estimated_cost_bdt,
    }
    try:
        response = httpx.post(f"{BACKEND_URL}/api/approvals", json=payload, timeout=5)
        response.raise_for_status()
        return response.json()
    except httpx.HTTPError as exc:
        raise RuntimeError(
            f"Pilot backend is not reachable at {BACKEND_URL}. "
            "Start it with: python -m uvicorn backend.main:app --port 8000"
        ) from exc


@mcp.resource("factory://status")
def factory_status_resource() -> str:
    """Current pilot factory status as text."""
    status = get_factory_status()
    lines = ", ".join(
        f"{line['name']}: {line['status']} ({line['efficiency']}%)"
        for line in status["lines"]
    )
    return (
        f"{status['data_label']}. "
        f"Order lines monitored this shift: {status['metrics']['ordersProcessed']}. "
        f"Estimated pilot saving: BDT {status['metrics']['costSaved']}. "
        f"Pending human approvals: {status['pending_approvals']}. Lines: {lines}."
    )


@mcp.prompt()
def approval_first_decision() -> str:
    """Prompt template for approval-first agent decisions."""
    return (
        "You are assisting an RMG factory manager in a pilot system with "
        "sample data. Check the factory status and pending approvals first. "
        "For any action costing over BDT 50,000, stopping a line, or "
        "quarantining fabric, use propose_action and wait for a human "
        "decision. Always state cost, confidence and reason, and never "
        "invent numbers that the tools did not return."
    )


if __name__ == "__main__":
    mcp.run(transport="stdio")
