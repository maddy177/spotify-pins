# Opens Spotify Pins in its own window, with no black window anywhere.
# If the server isn't running yet, this starts it quietly first and waits for it.
# Double-click this file, or make a shortcut to it (see the README).
import os
import subprocess
import sys
import time
import urllib.request

URL = "http://127.0.0.1:5050"
BROWSER = "chrome"      # use "msedge" for Edge
WAIT_SECONDS = 20       # how long to wait for the server to come up
HERE = os.path.dirname(os.path.abspath(__file__))

# Windows-only flags. On other systems they don't exist, so they become 0 (= no flag).
NO_WINDOW = getattr(subprocess, "CREATE_NO_WINDOW", 0)  # don't show a console window
DETACHED = getattr(subprocess, "DETACHED_PROCESS", 0)   # don't tie the new program to this one

# Ask for the page directly and never through a proxy (127.0.0.1 is this computer)
opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))


def server_is_up():
    try:
        with opener.open(URL + "/api/sync/status", timeout=1) as reply:
            return reply.status == 200
    except OSError:
        return False


def start_server():
    # Use the same Python that is running us (pythonw: no window). The server keeps
    # running after this script ends.
    subprocess.Popen([sys.executable, os.path.join(HERE, "run.py")], cwd=HERE,
                     creationflags=DETACHED, close_fds=True)


def open_window():
    # The same thing run.bat does: "start" opens the browser as an app window (no tabs)
    subprocess.Popen(f'start "" {BROWSER} --app={URL}', shell=True, creationflags=NO_WINDOW)


def show_error(message):
    # pythonw has no console to print to, so use a normal Windows message box
    import ctypes
    ctypes.windll.user32.MessageBoxW(0, message, "Spotify Pins", 0x30)


def main():
    if not server_is_up():
        start_server()
        deadline = time.time() + WAIT_SECONDS
        while time.time() < deadline and not server_is_up():
            time.sleep(0.5)

    if server_is_up():
        open_window()
    else:
        show_error("The server did not start. Open server.log in the project folder to see why.")


if __name__ == "__main__":
    main()