# HARNESS: one backend process on port 8532 for genui group pages (one port per agent group).
# /tool-rendering -> tool_rendering_main (Tool Rendering page; get_weather + TOOLS verbatim)
# /default -> quickstart agent (main.py) for Components as Tools, MCP Apps and the Threads pages.
from fastapi import FastAPI
import main, tool_rendering_main

app = FastAPI()
app.mount("/tool-rendering", tool_rendering_main.app)
app.mount("/default", main.app)
