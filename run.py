# Starts the server quietly: no developer mode, so no auto-restart and no debugger.
# run.bat and start-silent.vbs use this file. While you are changing code, keep using: python server.py
import os
import socket
import sys

PORT = 5050

# Always work from this file's folder, so the database, the login token and .env are
# found no matter where the program was started from (for example by Windows at login).
os.chdir(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.getcwd())  # ...and make sure Python looks for server.py in that same folder

# Is something already answering on our port? Then the server is already running.
with socket.socket() as probe:
    probe.settimeout(0.5)
    if probe.connect_ex(("127.0.0.1", PORT)) == 0:
        print(f"Something is already running on port {PORT} (probably Spotify Pins). Nothing to do.")
        sys.exit(0)

# Started with pythonw.exe (no window)? Then there is nowhere to print to.
# Write everything to server.log instead, so errors can still be read.
if sys.stdout is None or sys.stderr is None:
    log = open("server.log", "w", buffering=1, encoding="utf-8")
    if sys.stdout is None:
        sys.stdout = log
    if sys.stderr is None:
        sys.stderr = log

from server import app

app.run(host="127.0.0.1", port=PORT, debug=False)
