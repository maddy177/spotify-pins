<p align="center">
  <img src="docs/logo.png" width="96" alt="Spotify Pins logo">
</p>

<h1 align="center">Spotify Pins</h1>

<p align="center">
  <b>One list of every song you've ever added to any of your Spotify playlists.</b><br>
  Search it, sort it, browse it by artist, queue from it, and play it, all in one page.
</p>

## Why

If you keep dozens of playlists, songs you saved months ago get buried in playlists you no longer listen to. Spotify's own library shows playlists one at a time, so there is no way to ask "what did I add recently, across everything?" or "where did I put that song?".

Spotify Pins pulls every playlist you own into one list. Each song appears **once**, with every playlist it lives in and the date you added it, so forgotten songs are easy to find again.

## Features

**Find things**
- **One row per song**, even if it sits in five playlists. A `+4 more` pill opens a popup with every playlist and the date you added the song to each. Click one to jump into that playlist.
- **Sort** by date added (newest or oldest first), title, artist, or how many playlists a song is in.
- **Search** across song, artist, album and playlist names.
- **Artists tab**: every artist in your library with a song count. Click an artist, or click a name under any song, to see everything you've saved by them.
- **Added by** filter: songs other people added to your playlists are stored but hidden unless you ask for them.

**Choose what counts: Playlist scope**
- Tick or untick playlists in a checklist, and *everything* follows: the song list, the artist counts, and the Play and Shuffle buttons.
- **All / None / Invert** (acting on the playlists you've searched for), a song count per playlist, and an `only` button to look at a single playlist.
- **Saved sets**: tick some playlists, give the selection a name ("Gym", "Hindi"), and restore it in one click later. This is all manual, with no guessing about genres.

**Play**
- Plays in the page itself through Spotify's Web Playback SDK. The browser tab becomes a Spotify device named "Spotify Pins".
- **Play** and **Shuffle** act on whatever the list currently shows. Shuffle shuffles the whole list, not just the first 100 songs.
- Seek bar, volume (remembered), previous / next, and a **repeat** button that cycles *repeat the list*, *repeat the song*, *off*, like Spotify.
- **Previous** works like Spotify's: it restarts the song if you're more than 3 seconds in, otherwise it goes back a song.
- Lists longer than Spotify's 100-song limit keep playing: the next batch is sent shortly before the last song of the current one ends.

**Queue**
- A `+` button on every row adds the song to your **real Spotify queue**, so it also shows up in the Spotify app on your phone or desktop.
- A queue panel docks in as a third column (same width as the left sidebar) and shows what's playing, what you queued, and what's coming from the list. It refreshes every few seconds while open.

**Keep it fresh**
- **Sync library** button in the page (with progress), or `python sync.py` in a terminal. Syncing never stops the music.
- Windows launcher (`run.bat`) that opens the app in its own window, plus an optional background mode that starts the server silently when you log in to Windows.

## How it works

```
Spotify Web API ──(sync.py)──▶ SQLite file ──▶ Flask server ──▶ web page (HTML, CSS, JavaScript)
                                                                      │
                                       Spotify Web Playback SDK ──────┘  (the music plays in the tab)
```

1. **`sync.py`** downloads your playlists once and stores them in a local SQLite file (`spotify_pins.db`). Searching and sorting never wait on Spotify.
2. **`server.py`** (Flask) serves the page, sends the page your songs as JSON, and hands the page your saved login token.
3. **The page** does all the filtering in the browser, so it responds instantly. It plays music with Spotify's Web Playback SDK and talks to Spotify directly for play, queue and repeat commands.

The page is plain HTML, CSS and JavaScript. There is no build step and nothing to install on the front end.

## What you need

- **Python 3.10 or newer**
- A **Spotify Premium** account (Spotify requires Premium for playback and for developer apps)
- **Chrome or Edge** on a computer (the player needs Widevine, the DRM module those browsers include)
- A free **Spotify developer app** (step 1 below)

It was built and tested on Windows with Chrome. The Python and web parts should work elsewhere, but `run.bat` is Windows-only.

## Setup

1. **Create a Spotify app** at <https://developer.spotify.com/dashboard>.
   - Add this Redirect URI: `http://127.0.0.1:9090/callback` (Spotify no longer accepts `localhost`).
   - Tick both **Web API** and **Web Playback SDK** under "APIs used".
   - Copy the Client ID and Client Secret.
2. **Get the code and install the packages**:
   ```
   git clone https://github.com/maddy177/spotify-pins.git
   cd spotify-pins
   python -m pip install -r requirements.txt
   ```
3. **Add your keys.** Copy `.env.example` to `.env` (on Windows: `copy .env.example .env`) and fill in the three values. Never commit `.env`.
4. **Log in once**: `python login.py`. Your browser opens, you click Agree, and it prints the permissions it received. It should end with `Playback permissions OK`.
5. **Load your library**: `python sync.py` (about 30 seconds for 50 playlists).
6. **Start it**: double-click `run.bat`, or run `python server.py` and open <http://127.0.0.1:5050>.

### Daily use

Double-click `run.bat`. If the server isn't running yet, it starts one (in a minimized window) and then opens the app in its own Chrome window (no tabs or address bar). To use Edge instead, change `set BROWSER=chrome` to `set BROWSER=msedge` inside the file. Closing the app window does **not** stop the server. After you change playlists in Spotify, press **Sync library** in the page.

### Running in the background (optional)

The server can start by itself, invisibly, every time you log in to Windows. Then the app is always ready and there is no black window.

1. Double-click `start-silent.vbs` once to start the server now. Nothing seems to happen, which is the point. Open <http://127.0.0.1:5050> to check.
2. To start it at every login, open PowerShell in the project folder and run:
   ```
   $startup = [Environment]::GetFolderPath("Startup")
   $link = (New-Object -ComObject WScript.Shell).CreateShortcut("$startup\Spotify Pins server.lnk")
   $link.TargetPath = "$env:WINDIR\System32\wscript.exe"
   $link.Arguments = '"' + (Resolve-Path .\start-silent.vbs).Path + '"'
   $link.WorkingDirectory = (Get-Location).Path
   $link.Save()
   ```
3. To stop the server, double-click `stop-server.bat`. To stop it starting at login, delete `Spotify Pins server` from the folder that opens when you press `Win + R` and type `shell:startup`.

If something goes wrong, read `server.log` in the project folder.

### Updating

After pulling new code: run `python -m pip install -r requirements.txt`, run `python login.py` again if the permissions list changed, run `python sync.py` (or press Sync library) if the database changed, then press `Ctrl + F5` in the page.

## Controls

| Do this | You get |
|---|---|
| Click a song's cover, or double-click its row | Plays it, then the rest of the list |
| **Play** / **Shuffle** under the heading | Plays everything currently shown, in order or shuffled |
| `Space` | Play / pause (works anywhere except while typing in a text box) |
| Previous button | Restarts the song after 3 seconds, otherwise goes back a song |
| Repeat button | Click once: repeat the list. Again: repeat the song. Again: off |
| `+` on a row | Adds the song to your Spotify queue |
| Queue icon (left of Previous) | Opens or closes the queue panel (`Esc` also closes it) |
| `+N more` pill | Lists every playlist the song is in, with dates |
| Click an artist's name | Shows all your songs by that artist |
| **Playlist scope** | Tick playlists on or off; save and restore named selections |

## Permissions explained

`login.py` asks Spotify for these. Your login stays on your computer (in the `.cache` file).

| Permission | Used for |
|---|---|
| `playlist-read-private`, `playlist-read-collaborative` | Reading your playlists and the songs in them |
| `streaming`, `user-read-email`, `user-read-private` | Required by Spotify for the in-browser player |
| `user-modify-playback-state` | Starting playback, adding to the queue, repeat |
| `user-read-playback-state`, `user-read-currently-playing` | Reading the queue |
| `user-library-read`, `user-read-recently-played` | **Not used yet.** Requested now so future features won't need another login |

If you remove or add permissions in `spotify_auth.py`, run `python login.py` again.

## Project structure

```
spotify-pins/
├── server.py          Flask server: the page, song data, login token, sync
├── sync.py            Downloads your playlists from Spotify into spotify_pins.db
├── spotify_auth.py    Login settings (the permissions list), shared by everything
├── login.py           One-time login helper
├── run.py             Starts the server quietly (used by run.bat and start-silent.vbs)
├── run.bat            Windows launcher: opens the app window (starts the server first if needed)
├── start-silent.vbs   Starts the server in the background, with no window
├── stop-server.bat    Stops the server, however it was started
├── requirements.txt   Python packages
├── .env.example       Template for your Spotify keys (copy it to .env)
├── static/            The web page, with no build step
│   ├── index.html     Page structure
│   ├── style.css      All styling
│   ├── scope.js       Playlist scope: checklist and saved sets
│   ├── app.js         Song list, filters, artists, the "+N more" popup
│   ├── sync.js        The Sync button
│   ├── player.js      Playback, controls, previous / repeat logic
│   ├── queue.js       "Add to queue" and the queue panel
│   └── favicon.*, icon-*.png   Logo and icons
├── docs/              Logo and the image GitHub shows when the repo is shared
└── experiments/       Earlier steps and the first Streamlit prototype
```

Created on your machine but never uploaded (they are in `.gitignore`): `.env` (your keys), `.cache` (your login token), `spotify_pins.db` (your library), `server.log` (what the background server printed).

The scripts in `static/` must load in this order: `scope.js`, `app.js`, `sync.js`, `player.js`, `queue.js`, then Spotify's player script. `index.html` already does this.

### The server's addresses

| Address | What it does |
|---|---|
| `GET /` | The page |
| `GET /api/songs` | Your whole library as JSON |
| `GET /api/token` | The saved Spotify login token, for the in-browser player |
| `POST /api/sync` | Starts a sync (the page must send an `X-Requested-With: spotify-pins` header) |
| `GET /api/sync/status` | Progress of the running sync |

### The database

`playlists`, `songs`, `appearances` (which song is in which playlist, when, and added by whom), `artists` and `song_artists` (linking each song to its artists by Spotify's artist ID, so "Drake" is never confused with "Drake Bell"). Every sync rebuilds all five tables in a single transaction, so a failed sync leaves your old data untouched.

## Data and privacy

Everything stays on your computer. The only network traffic goes to Spotify. There are no analytics and no accounts. Your library lives in `spotify_pins.db`; your saved playlist selections live in your browser's storage for `127.0.0.1:5050` (always open the app at that exact address, because `localhost` would be treated as a different site with its own empty settings).

**The server hands your Spotify access token to the page**, so keep it local. It only listens on `127.0.0.1`. Never expose it to a network or the internet.

## Limits and things to know

- **Only playlists you own are loaded.** Since February 2026, Spotify only returns the songs of playlists you own or collaborate on, and this app uses only the ones you own. Followed playlists are skipped.
- **Local files** (songs uploaded from your computer) have no Spotify ID and are skipped.
- **The queue can only be added to.** Spotify's API has no way to remove, reorder or clear the queue, or to insert a song at the front. Use the Spotify app for that.
- **The tab has to stay open** for the music to keep playing, because the page is the player.
- **Spotify limits apps in development mode**: the owner needs Premium and only a few users can be authorized. This is a personal tool, not something to host for other people.
- Spotify's player isn't supported inside embedded desktop wrappers such as Electron. Use Chrome or Edge.
- Songs you removed from a playlist disappear at the next sync, because each sync rebuilds the library.

## Troubleshooting

| What you see | What to do |
|---|---|
| "Not logged in with playback permission" | Run `python login.py` |
| The queue panel says to run `python login.py` | A permission was added since you last logged in. Run it again, then refresh |
| "This browser can't run the Spotify player" | Use Chrome or Edge in a normal window |
| "Spotify says this account can't stream here" | The account needs Premium |
| "Spotify refused to start playback (error 4xx)" | Press `F12`, open **Console**, and read the red line. Error 404 usually means Spotify can't see the player yet; wait a moment and retry |
| The Artists tab says to run `python sync.py` | Run it once, or press Sync library |
| The page looks old or unstyled after an update | Press `Ctrl + F5` |
| Sync fails right away | Run `python login.py` again, then retry |
| `WinError 10013` during login | Windows blocked the port. Pick another, and change it in both `.env` and the Spotify dashboard |
| `run.bat` opens nothing | Look at the minimized "Spotify Pins server" window for the error message |
| The app window says it can't connect | The server isn't running. Double-click `start-silent.vbs` (or `run.bat`). If it still fails, read `server.log` |
| A dialog says Windows cannot find `pythonw` | Python's folder isn't on your PATH. Reinstall Python with "Add to PATH" ticked, or put the full path to `pythonw.exe` in `start-silent.vbs` |
| `Address already in use` | A server is already running (maybe the background one). Double-click `stop-server.bat`, then start again |

## Developing

- `python server.py` runs the server in developer mode: it restarts itself when you save a Python file. `run.bat` and the background server (both run `run.py`) do not. After changing a **Python** file, restart the server. After changing a file in `static/`, just press `Ctrl + F5`.
- If the background server is running, run `stop-server.bat` before using `python server.py` (they both want port 5050), and start the background one again afterwards.
- There are no automated tests yet.
- A change that adds a database column or table needs one `python sync.py` afterwards.
- The song list only draws the rows you can see (about 20 of them), so a list of thousands of songs stays smooth. Every row is exactly 56px tall. If you change the row height in `style.css`, change `ROW_HEIGHT` in `static/app.js` to match.

## Ideas, not built yet

- A listening log, so the app can show songs you added long ago and never played again
- Keeping a history of syncs, so songs that vanish from playlists can be recovered
- Installing the page as a proper app, with media-key support
- Automated tests

## Disclaimer

An independent personal project. It is not affiliated with or endorsed by Spotify. It uses the Spotify Web API and the Spotify Web Playback SDK under Spotify's developer terms. The logo is an original design.