# MCP Server — RMG Supply Chain Orchestrator (Pilot)

A real Model Context Protocol (MCP) server built with the official MCP
Python SDK (`FastMCP`), serving over **stdio** transport.

## Tools
- `get_factory_status` — pilot metrics, line states, pending approvals,
  carbon estimate, negotiation status (sample data, clearly labelled).
- `get_line_status(line_id)` — efficiency, temperature, vibration,
  speed and error rate for one of the five lines.
- `list_pending_approvals` — proposals waiting for a human decision.
- `get_carbon_summary` — estimated CO2, reduction, energy mix, intensity.
- `propose_action(agent, title, description, estimated_cost_bdt)` — the
  only write tool. It **never executes** anything: it creates a pending
  approval in the dashboard Action Center. Actions over BDT 50,000,
  stopping a line, or quarantining fabric always need human approval.

Also exposed: resource `factory://status` and prompt
`approval_first_decision`.

## Run
```bash
pip install -r backend/requirements.txt
python -m uvicorn backend.main:app --port 8000   # pilot backend
python -m backend.mcp_server                      # MCP server (stdio)
```

## Client configuration (example)
```json
{
  "mcpServers": {
    "rmg-orchestrator": {
      "command": "python",
      "args": ["-m", "backend.mcp_server"],
      "env": { "RMG_BACKEND_URL": "http://localhost:8000" }
    }
  }
}
```

## Tested
Tested on 15 Dec 2026 with the MCP Python SDK client over stdio:
tool listing, `get_factory_status`, `list_pending_approvals`, and
`propose_action` with an estimate above BDT 50,000, which correctly
returned `pending_human_approval` and appeared in the Action Center.
